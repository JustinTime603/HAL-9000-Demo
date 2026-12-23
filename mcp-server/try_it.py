"""Starts the server and talks to it the way an AI app does. Run: python try_it.py"""

import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CALLS = [
    ("Which tools do you have?", "tools/list", {}),
    ("How is everything going?", "tools/call", {"name": "hal_status", "arguments": {}}),
    ("How is split_bill going?", "tools/call", {"name": "hal_project", "arguments": {"name": "split_bill"}}),
    ("What is waiting for me?", "tools/call", {"name": "hal_waiting", "arguments": {}}),
    ("Delete everything!", "tools/call", {"name": "delete_all", "arguments": {}}),
]


def main():
    server = subprocess.Popen(
        [sys.executable, str(HERE / "server.py")],
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8",
    )

    def ask(number, method, params):
        request = {"jsonrpc": "2.0", "id": number, "method": method, "params": params}
        server.stdin.write(json.dumps(request) + "\n")
        server.stdin.flush()
        return json.loads(server.stdout.readline())["result"]

    ask(0, "initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                          "clientInfo": {"name": "try_it", "version": "1"}})
    server.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n')
    for number, (question, method, params) in enumerate(CALLS, 1):
        result = ask(number, method, params)
        print("\n> %s   [%s %s]" % (question, method, params.get("name", "")))
        if "tools" in result:
            for tool in result["tools"]:
                print("  %s: %s" % (tool["name"], tool["description"]))
        else:
            print("  " + result["content"][0]["text"].rstrip().replace("\n", "\n  "))
    server.stdin.close()
    return server.wait(timeout=5)


if __name__ == "__main__":
    sys.exit(main())
