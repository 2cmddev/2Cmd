2Cmd adds a small panel to Claude Code and Codex agents in Paseo. It works with the 2Cmd plugin for Claude Code or Codex, which you install in those tools separately.

Above each Claude Code or Codex agent's message box, a pill shows the agent's 2Cmd mode and what the session has cost so far. Press it to open the panel:

- Turn 2Cmd on or off for the agent and pick one of its five modes. A change applies from the next message.
- See the session's cost, tokens, cache hit rate and AI time, read from the agent's own session records on the daemon machine.
- Three buttons put a review command into the message box without sending it. The board button opens a page of past sessions in the default browser on the daemon machine (macOS).

Settings, under Settings → Plugins → 2Cmd or from the 2Cmd row in the sidebar, list the coding agents on the daemon machine and whether 2Cmd is in each. Install plugin opens a new Terminal window there (macOS) that runs the tool's own install commands, so you can see and answer them. The settings also choose the currency for costs, update model prices, and set what the three buttons do. Model prices come from models.dev and exchange rates from the Exchange Rate API; nothing else leaves the machine.

Other agents get no pill. Mode and stats appear after the first message in a session.
