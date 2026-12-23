"""Read-only brief over HAL's office state file.

Nothing here writes, opens a socket or starts a process: it reads one JSON
state file and prints a short text brief. Text from the file is data only.
"""

import json
import re
import sys
from pathlib import Path

# Changed for this public copy: in HAL the default is his live state file, four folders up. That
# crashed when this folder sat close to the root of a drive, and here the example is more useful.
DEFAULT_STATE_PATH = Path(__file__).resolve().parent / "example-state.json"

REDACTED = "[redacted]"
SECRET_KEYS = frozenset(
    {"key", "token", "secret", "password", "api_key", "model_key", "authorization"}
)
LIST_KEYS = ("projects", "tasks", "alerts", "waiting_approval", "activity", "lessons")
DEFAULT_MAX_PROJECTS = 15
MAX_ITEMS = 5
MAX_LESSONS = 3


class StateError(Exception):
    """Raised when the state file is missing, unreadable or malformed."""


def redact(text):
    """Replace any bearer token with the literal 'Bearer [redacted]'."""
    return re.sub(r"(?i)bearer\s+\S+", "Bearer [redacted]", text)


def redact_obj(obj):
    """Return a deep copy of obj with secret-looking values replaced."""
    if isinstance(obj, dict):
        out = {}
        for key, value in obj.items():
            if isinstance(key, str) and key.lower() in SECRET_KEYS:
                out[key] = REDACTED
            else:
                out[key] = redact_obj(value)
        return out
    if isinstance(obj, list):
        return [redact_obj(item) for item in obj]
    if isinstance(obj, str):
        return redact(obj)
    return obj


def load_state(path):
    """Read and redact the state file at path, re-reading on every call."""
    try:
        with open(path, "r", encoding="utf-8") as handle:
            raw = json.load(handle)
    except OSError:
        raise StateError("no state file at %s" % (path,))
    except ValueError:
        raise StateError("state file is not valid JSON")
    if not isinstance(raw, dict):
        raise StateError("state file is not a JSON object")
    for key in LIST_KEYS:
        if key in raw and not isinstance(raw[key], list):
            raise StateError("state key %s is not a list" % key)
    return redact_obj(raw)


def _as_list(value):
    return value if isinstance(value, list) else []


def _text_items(value):
    return [item for item in _as_list(value) if isinstance(item, str)]


def _count(value):
    if isinstance(value, bool) or not isinstance(value, int):
        return 0
    return value


def _project_rows(state):
    rows = []
    for entry in _as_list(state.get("projects")):
        if not isinstance(entry, dict):
            continue
        name = entry.get("name")
        if not isinstance(name, str):
            continue
        status = entry.get("status")
        if not isinstance(status, str):
            status = "unknown"
        rows.append(
            (name, status, _count(entry.get("done")), _count(entry.get("total")))
        )
    rows.sort(key=lambda row: row[0])
    return rows


def build_brief(state, max_projects=DEFAULT_MAX_PROJECTS):
    """Render the state dict as a brief. Pure: no I/O, no mutation."""
    state = state if isinstance(state, dict) else {}

    generated_at = state.get("generated_at")
    if not isinstance(generated_at, str):
        generated_at = "unknown"

    lines = ["HAL status %s" % generated_at, "", "projects:"]

    rows = _project_rows(state)
    shown = rows[:max_projects]
    for name, status, done, total in shown:
        lines.append("- %s: %s %d/%d" % (name, status, done, total))
    if len(rows) > len(shown):
        lines.append("- ... and %d more" % (len(rows) - len(shown)))
    elif not rows:
        lines.append("- none")

    lines.append("")
    lines.append("waiting for approval:")
    waiting = _text_items(state.get("waiting_approval"))
    shown = waiting[:MAX_ITEMS]
    if shown:
        for item in shown:
            lines.append("- %s" % item)
    else:
        lines.append("- nothing")
    if len(waiting) > len(shown):
        lines.append("- ... and %d more" % (len(waiting) - len(shown)))

    lines.append("")
    lines.append("alerts:")
    alerts = _text_items(state.get("alerts"))
    shown = alerts[:MAX_ITEMS]
    if shown:
        for item in shown:
            lines.append("- %s" % item)
    else:
        lines.append("- none")
    if len(alerts) > len(shown):
        lines.append("- ... and %d more" % (len(alerts) - len(shown)))

    lines.append("")
    lines.append("lessons:")
    lessons = _text_items(state.get("lessons"))
    recent = list(reversed(lessons[-MAX_LESSONS:]))
    if recent:
        for item in recent:
            lines.append("- %s" % item)
    else:
        lines.append("- none")

    return "\n".join(lines) + "\n"


def main(argv=None):
    """Hand-parsed CLI: --state <path> and --max-projects <n>."""
    args = list(sys.argv[1:] if argv is None else argv)
    state_path = DEFAULT_STATE_PATH
    max_projects = DEFAULT_MAX_PROJECTS

    index = 0
    while index < len(args):
        arg = args[index]
        if arg == "--state":
            if index + 1 >= len(args):
                sys.stderr.write("--state needs a value\n")
                return 2
            state_path = args[index + 1]
            index += 2
        elif arg == "--max-projects":
            if index + 1 >= len(args):
                sys.stderr.write("--max-projects needs a value\n")
                return 2
            try:
                max_projects = int(args[index + 1])
            except ValueError:
                sys.stderr.write(
                    "--max-projects must be an integer between 1 and 15\n"
                )
                return 2
            if max_projects < 1 or max_projects > 15:
                sys.stderr.write(
                    "--max-projects must be an integer between 1 and 15\n"
                )
                return 2
            index += 2
        else:
            sys.stderr.write("unknown argument: %s\n" % arg)
            return 2

    try:
        state = load_state(state_path)
    except StateError as exc:
        sys.stderr.write("%s\n" % exc)
        return 1

    sys.stdout.write(build_brief(state, max_projects))
    return 0


if __name__ == "__main__":
    sys.exit(main())
