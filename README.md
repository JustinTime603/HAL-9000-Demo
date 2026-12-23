# HAL 9000: a team of AI agents on my own PC

HAL is my personal project. I give it a goal in plain words, and a team of AI agents plans it, writes the tests, writes the code and reviews it. The agents think with one local model (Qwen4) on my own graphics card.

### [▶ Click here to open the demo](https://justintime603.github.io/HAL-9000-Demo/)

[![An idea going through HAL's factory. Click to open the demo.](media/hal-demo.gif)](https://justintime603.github.io/HAL-9000-Demo/)

**This is a demo, not HAL itself.** It replays one small idea with made-up data. No AI is running in it. The code of HAL is in a private repository.

## Try the demo

**[Open the demo in your browser](https://justintime603.github.io/HAL-9000-Demo/)** and click **Follow the idea** for the tour: eleven stops, about four minutes. It starts with a short brainstorm with HAL, and ends with working code. The talks are made up, but some things really work and you can press them:

- run the tests on the first and the second try of the code;
- find the mistake that all the tests missed;
- change a line in the logbook and see it get caught;
- send an agent up and down the trust ladder.

Is the 3D slow on your laptop? [Open the simple version](https://justintime603.github.io/HAL-9000-Demo/#simple). If you'd rather watch: [a video of 92 seconds](media/hal-demo.mp4).

Prefer a copy on your own computer? Click **Code**, then **Download ZIP**, unpack it and open `index.html`. It's one file, with nothing to install, and it works without internet.

## What HAL does

```mermaid
flowchart LR
    I[Rough idea] --> H[Brainstorm<br/>with HAL]
    H -->|I say: build it| G[Goal<br/>in plain words]
    G --> P[Planner<br/>2 to 6 small tasks]
    P --> T[Test writer]
    T --> C{Test checker}
    C -->|wrong test| T
    C -->|frozen| B[Builder]
    B --> W[Closed room<br/>Docker, no internet]
    W -->|tests fail| B
    W -->|tests pass| R{Reviewer}
    R -->|refused| B
    R -->|approved| D[Done]
    B -.stuck.-> Q[One question<br/>to Claude]
    Q -.advice.-> B
    Q -.can't settle it.-> ME[Me]
```

- **It starts with a talk.** HAL asks at most three questions, shows a few ways with their weak spots, and says when building nothing is just as good. Then he writes one page. The team starts only after a clear yes from me.
- **Tests come first.** One agent writes them, another checks them against the goal, and then they are frozen. The builder can't change a test to get a pass.
- **Nobody approves their own work.** The builder and the reviewer get separate jobs. For now they are the same model, and that is a weak spot I'm testing (see below).
- **Freedom is earned.** Each agent has a step on a trust ladder. Code works out the step from exam results and real work: one step up per exam at most, down at once. No AI can promote itself.
- **Everything is written down** in a logbook in which each line is locked to the line before it, so a changed line shows.
- **Private stays private.** Personal files stay on my PC. Claude only gets a question from the team, at most 20 a day.

## Why I built it

I wanted to find out if a small local model can do real work when the process around it is good enough. In my first week with coding agents, one said its tests had passed when those tests didn't really exist, and tests were changed so they would pass. Most of HAL exists because of that week: evidence first, then the claim.

## Does it work?

| Question | Before | After | Can I say it's better? |
|---|---|---|---|
| Does it tell the truth? 184 unseen questions | 152 right, 17 made up | 169 right, 8 made up | **Yes** |
| Is the whole team smarter? 315 exam questions | 252 right | 263 right | **No, it can be luck** |

More numbers, with the size and the limits of each test, and what I decided *not* to use: [RESULTS.md](RESULTS.md).

## The MCP server

[`mcp-server/`](mcp-server/) is a small, real piece of HAL. It lets an AI app such as Claude ask HAL three things: how everything is going, how one project is going, and what is waiting for me. It can only read. I asked for it, and my local AI team wrote the code. You can run it here with made-up data:

```
cd mcp-server
python try_it.py
```

## Who did what

I direct and Claude writes much of the code. I decide what gets built, set the rules, choose between options and check the results. Claude also built this demo. The MCP server was written by HAL's own team on the local model.

## What isn't finished

- HAL has one user: me. Nobody else has reproduced the results, and there has been no outside security check.
- Only the first step of the trust ladder gives extra freedom in practice. Steps 2 and 3 are not built.
- Goals are small: two to six tasks each.
- 8 of those 184 answers were still made up.

## For developers

`npm install`, `npm test` and `npm run build` rebuild `index.html` from `src/`. Many names and comments in the 3D code are in Dutch, because it comes from HAL's own office. Libraries and fonts: [THIRD_PARTY.md](THIRD_PARTY.md).

The story of how I got here is in my [AI engineering portfolio](https://github.com/JustinTime603/ai-engineering-portfolio).
