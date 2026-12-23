import sys; sys.dont_write_bytecode = True
# Read-only MCP server over stdio (JSON-RPC 2.0) for HAL's office state file.
# stdout carries JSON-RPC lines and nothing else; diagnostics go to stderr and
# only with --verbose. Nothing is ever written to disk.

import json

import brief
from brief import StateError, build_brief, load_state, redact

DEFAULT_PROTOCOL_VERSION = "2024-11-05"
SERVER_INFO = {"name": "hal-mcp", "version": "0.1.0"}
SERVER_VERSION = "0.1.0"

MAX_TEXT = 8000
TRUNCATION = "... [truncated]"
MAX_ITEMS = 5

PARSE_ERROR = -32700
INVALID_REQUEST = -32600
METHOD_NOT_FOUND = -32601

TOOLS = [
    {
        "name": "hal_status",
        "description": "The full HAL status brief: projects, waiting approvals, alerts and recent lessons.",
        "inputSchema": {"type": "object", "properties": {}},
        "annotations": {"readOnlyHint": True},
    },
    {
        "name": "hal_project",
        "description": "One project by name: its status and counts, plus every task in that project.",
        "inputSchema": {
            "type": "object",
            "properties": {"name": {"type": "string"}},
            "required": ["name"],
        },
        "annotations": {"readOnlyHint": True},
    },
    {
        "name": "hal_waiting",
        "description": "Items waiting for approval and current alerts, compactly listed.",
        "inputSchema": {"type": "object", "properties": {}},
        "annotations": {"readOnlyHint": True},
    },
]

NOTIFICATIONS = ("notifications/initialized", "notifications/cancelled")


def _send(payload):
    sys.stdout.write(json.dumps(payload) + "\n")
    sys.stdout.flush()


def _send_error(msg_id, code, message):
    _send({"jsonrpc": "2.0", "id": msg_id, "error": {"code": code, "message": message}})


def _send_result(msg_id, result):
    _send({"jsonrpc": "2.0", "id": msg_id, "result": result})


def _log(verbose, text):
    if verbose:
        sys.stderr.write("hal-mcp: %s\n" % text)


def _count(value):
    if isinstance(value, bool) or not isinstance(value, int):
        return 0
    return value


def _string_list(value):
    if not isinstance(value, list):
        return []
    return [item for item in value if isinstance(item, str)]


def _finish_text(text):
    text = redact(text)
    if len(text) > MAX_TEXT:
        text = text[: MAX_TEXT - len(TRUNCATION)] + TRUNCATION
    return text


def _text_result(text):
    return {"content": [{"type": "text", "text": _finish_text(text)}]}


def _error_result(text):
    return {"isError": True, "content": [{"type": "text", "text": _finish_text(text)}]}


def _tool_status(state):
    return _text_result(build_brief(state))


def _tool_project(state, arguments):
    name = arguments.get("name")
    if not isinstance(name, str):
        return _error_result("name is required")

    projects = state.get("projects")
    match = None
    if isinstance(projects, list):
        for entry in projects:
            if (
                isinstance(entry, dict)
                and isinstance(entry.get("name"), str)
                and entry["name"] == name
            ):
                match = entry
                break
    if match is None:
        return _error_result("no project named %s" % name)

    status = match.get("status")
    if not isinstance(status, str):
        status = "unknown"
    lines = ["%s: %s %d/%d" % (name, status, _count(match.get("done")), _count(match.get("total")))]

    tasks = state.get("tasks")
    found = False
    if isinstance(tasks, list):
        for task in tasks:
            if (
                isinstance(task, dict)
                and isinstance(task.get("id"), str)
                and task.get("project") == name
            ):
                task_status = task.get("status")
                if not isinstance(task_status, str):
                    task_status = "unknown"
                lines.append("- %s: %s" % (task["id"], task_status))
                found = True
    if not found:
        lines.append("- no tasks")
    return _text_result("\n".join(lines))


def _tool_waiting(state):
    waiting = _string_list(state.get("waiting_approval"))
    alerts = _string_list(state.get("alerts"))
    if not waiting and not alerts:
        return _text_result("nothing")

    lines = []
    if waiting:
        lines.append("waiting:")
        shown = waiting[:MAX_ITEMS]
        for item in shown:
            lines.append("- %s" % item)
        if len(waiting) > len(shown):
            lines.append("- ... and %d more" % (len(waiting) - len(shown)))
    if alerts:
        lines.append("alerts:")
        shown = alerts[:MAX_ITEMS]
        for item in shown:
            lines.append("- %s" % item)
        if len(alerts) > len(shown):
            lines.append("- ... and %d more" % (len(alerts) - len(shown)))
    return _text_result("\n".join(lines))


def _call_tool(state_path, params):
    name = params.get("name")
    arguments = params.get("arguments")
    if not isinstance(arguments, dict):
        arguments = {}
    if not isinstance(name, str):
        return _error_result("unknown tool: %s" % (name,))

    if name not in ("hal_status", "hal_project", "hal_waiting"):
        return _error_result("unknown tool: %s" % name)

    try:
        state = load_state(state_path)
    except StateError as exc:
        return _error_result(str(exc))

    if name == "hal_status":
        return _tool_status(state)
    if name == "hal_project":
        return _tool_project(state, arguments)
    return _tool_waiting(state)


def _dispatch(msg_id, method, params, state_path):
    if method == "ping":
        return _send_result(msg_id, {})
    if method == "initialize":
        version = params.get("protocolVersion")
        if not isinstance(version, str) or not version:
            version = DEFAULT_PROTOCOL_VERSION
        return _send_result(
            msg_id,
            {
                "protocolVersion": version,
                "serverInfo": {"name": SERVER_INFO["name"], "version": SERVER_INFO["version"]},
                "capabilities": {"tools": {}},
            },
        )
    if method == "tools/list":
        return _send_result(msg_id, {"tools": TOOLS})
    if method == "tools/call":
        return _send_result(msg_id, _call_tool(state_path, params))
    return _send_error(msg_id, METHOD_NOT_FOUND, "Method not found: %s" % method)


def handle_line(line, state_path, verbose):
    text = line.strip()
    if not text:
        return
    _log(verbose, "in: %s" % text)
    try:
        message = json.loads(text)
    except ValueError:
        _send_error(None, PARSE_ERROR, "Parse error")
        return

    if isinstance(message, list):
        _send_error(None, INVALID_REQUEST, "Batch requests are not supported")
        return
    if not isinstance(message, dict):
        _send_error(None, INVALID_REQUEST, "Invalid Request")
        return

    has_id = "id" in message
    msg_id = message.get("id") if has_id else None

    method = message.get("method")
    if not isinstance(method, str):
        if "result" in message or "error" in message:
            _log(verbose, "client response ignored")
            return
        _send_error(msg_id if has_id else None, INVALID_REQUEST, "Invalid Request")
        return

    if not has_id:
        _log(verbose, "notification: %s" % method)
        return

    params = message.get("params")
    if not isinstance(params, dict):
        params = {}
    _dispatch(msg_id, method, params, state_path)


def parse_args(argv):
    """Hand-parsed argv: --state <path> and --verbose. Returns (path, verbose) or None."""
    state_path = brief.DEFAULT_STATE_PATH
    verbose = False
    index = 0
    while index < len(argv):
        arg = argv[index]
        if arg == "--state":
            if index + 1 >= len(argv):
                sys.stderr.write("--state needs a value\n")
                return None
            state_path = argv[index + 1]
            index += 2
        elif arg == "--verbose":
            verbose = True
            index += 1
        else:
            sys.stderr.write("unknown argument: %s\n" % arg)
            return None
    return state_path, verbose


def main(argv=None):
    parsed = parse_args(list(sys.argv[1:] if argv is None else argv))
    if parsed is None:
        return 2
    state_path, verbose = parsed
    _log(verbose, "hal-mcp %s listening on stdio" % SERVER_VERSION)
    for line in sys.stdin:
        try:
            handle_line(line, state_path, verbose)
        except Exception as exc:  # keep serving; never leak a traceback on stdout
            _log(verbose, "internal error: %s" % exc)
    sys.stdout.flush()
    return 0


if __name__ == "__main__":
    sys.exit(main())
