# HAL's MCP server

MCP (Model Context Protocol) is a standard way to connect an AI app to another system. The server offers tools, and the AI can do only what those tools allow.

This one offers three, and all of them only read:

| Tool | Answers |
|---|---|
| `hal_status` | How is everything going? |
| `hal_project` | How is this one project going? |
| `hal_waiting` | What is waiting for me? |

There is no tool that writes, deletes or starts anything. If the AI asks for one, the answer is "unknown tool".

## Try it

You need Python 3 and nothing else.

```
python try_it.py
```

This starts the server with the made-up data in `example-state.json` and asks it five questions. The last one is "Delete everything!".

## How it works

```mermaid
sequenceDiagram
    participant A as AI app
    participant S as server.py
    participant F as state file
    A->>S: initialize, tools/list
    S-->>A: three tools
    A->>S: tools/call hal_waiting
    S->>F: read
    S-->>A: "plan for plant_reminder"
```

- The app and the server talk over stdin and stdout, one line of JSON-RPC at a time. No network port is open.
- The file is read again for every question, so the answer is always fresh.
- Bearer tokens, and values in fields with a name like `password` or `api_key`, are taken out before anything is sent. The example data has a made-up token, so you can see it happen. Other secrets in plain text are not recognized.
- Text in the file is only data. A project called "delete everything" is just a name.

## Who made it, and what was checked

I asked for it, and my local AI team (Qwen4 on my own PC) wrote `server.py` and `brief.py`. `server.py` is exactly as the team wrote it.

Claude added three things for this copy:

- a repair in `brief.py`: it crashed when the folder was close to the root of a drive;
- `try_it.py` and the example data;
- `test_server.py`, because the team had written no automatic tests for the server file. Run them with `python -m unittest`.

Not checked yet: using it in Claude Desktop. It uses the `initialize` handshake of MCP and doesn't know `server/discover` from the newest version.
