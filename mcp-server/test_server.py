"""Checks on the server as an AI app sees it. Run: python -m unittest (in this folder)."""

import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent


def talk(*lines, state=None, folder=HERE):
    """Send lines to a fresh server; give back the parsed answers."""
    args = [sys.executable, str(Path(folder) / "server.py")] + (["--state", str(state)] if state else [])
    text = "".join((x if isinstance(x, str) else json.dumps(x)) + "\n" for x in lines)
    done = subprocess.run(args, input=text, capture_output=True, text=True, encoding="utf-8", timeout=20)
    assert done.returncode == 0 and done.stderr == "", done.stderr
    return [json.loads(x) for x in done.stdout.splitlines()]


def call(tool, **arguments):
    return {"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": tool, "arguments": arguments}}


class Server(unittest.TestCase):
    def test_handshake(self):
        first = {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}}
        answers = talk(first, {"jsonrpc": "2.0", "method": "notifications/initialized"})
        self.assertEqual(len(answers), 1)
        self.assertEqual(answers[0]["result"]["protocolVersion"], "2025-06-18")
        self.assertEqual(answers[0]["result"]["capabilities"], {"tools": {}})

    def test_only_three_tools_and_all_read_only(self):
        tools = talk({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})[0]["result"]["tools"]
        self.assertEqual([t["name"] for t in tools], ["hal_status", "hal_project", "hal_waiting"])
        self.assertTrue(all(t["annotations"]["readOnlyHint"] for t in tools))

    def test_project_and_waiting(self):
        project, waiting = talk(call("hal_project", name="split_bill"), call("hal_waiting"))
        self.assertIn("- BILL-02: stuck", project["result"]["content"][0]["text"])
        self.assertIn("- plan for plant_reminder", waiting["result"]["content"][0]["text"])

    def test_a_key_in_the_data_never_gets_out(self):
        answers = json.dumps(talk(call("hal_status"), call("hal_waiting")))
        self.assertNotIn("abc123", answers)
        self.assertIn("Bearer [redacted]", answers)

    def test_unknown_tool_and_unknown_project_are_refused(self):
        for request in (call("delete_all"), call("hal_project", name="nope"), call("hal_project")):
            self.assertTrue(talk(request)[0]["result"]["isError"])

    def test_bad_lines_do_not_stop_it(self):
        answers = talk("not json", "", "[]", {"jsonrpc": "2.0", "id": 9, "method": "no/such"}, {"jsonrpc": "2.0", "id": 10, "method": "ping"})
        self.assertEqual([a.get("error", {}).get("code") for a in answers], [-32700, -32600, -32601, None])

    def test_missing_state_file_is_an_answer_not_a_crash(self):
        answer = talk(call("hal_status"), state="no-such-file.json")[0]["result"]
        self.assertTrue(answer["isError"])
        self.assertIn("no state file at", answer["content"][0]["text"])

    def test_works_in_a_folder_close_to_the_root(self):
        with tempfile.TemporaryDirectory() as folder:
            for name in ("server.py", "brief.py", "example-state.json"):
                shutil.copy(HERE / name, folder)
            self.assertNotIn("isError", talk(call("hal_status"), folder=folder)[0]["result"])
            self.assertEqual(sorted(p.name for p in Path(folder).iterdir()), ["brief.py", "example-state.json", "server.py"])


if __name__ == "__main__":
    unittest.main()
