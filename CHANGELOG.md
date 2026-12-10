# Changelog

## 0.1.7 · 2026-12-09

- **New mode, Hi-Fi (`/2cmd hifi`):** before writing code for a new feature, a new page or a visible UI change, the agent makes a high-fidelity HTML design of the result, opens it full screen in your browser and waits for your approval. It saves designs in `designs/` by default and then builds to match. Fixes, small edits and work with nothing to see skip the design.

## 0.1.6 · 2026-12-06

- **Copilot plugin list:** the skills-only edition in `directory/2cmd/` now has a standard `plugin.json` (Agent Plugins 1.0.0), so it can be submitted to the awesome-copilot plugin list.
- **Desktop panel:** the mode buttons use the app's own text and hover colours; the mode colour stays on the slider.

## 0.1.5 · 2026-12-05

- **Scout looks in the app first:** before searching outside, Scout now checks the app's own plugin, skill or connector marketplace when it has one. Something ready to install may mean nothing needs building; the user installs it.

## 0.1.4 · 2026-12-05

- **New description:** every listing (Claude, Codex, Copilot, Gemini, Grok, Kimi, Qoder, Devin, Hermes, npm and the Chinese-market hosts) now says what 2Cmd is for: your AI coding agent takes fewer detours and stops reinventing the wheel, so it is faster, more correct and safer.
- **README and site:** the headline leads with the same idea and the live panel; the measured numbers now start with time and correctness.

## 0.1.3 · 2026-12-05

- **One description everywhere:** the Copilot, Codex, Gemini, Kimi, Qoder and Devin listings and the npm package now use the same description as the Claude listing.
- **npm:** the package is [`@2cmddev/2cmd`](https://www.npmjs.com/package/@2cmddev/2cmd).
- **OpenClaw:** install by copying `.openclaw/skills/` until the ClawHub listing is up.

## 0.1.2 · 2026-12-05

- **Claude plugin listing:** the plugin now shows as "2Cmd" with a one-line English description, ready for the Claude plugin directory.

## 0.1.1 · 2026-12-05

- **Shorter rules:** four rule lines that no longer changed the result are gone (finish every part the task needs, grep every caller before a bug fix, moved code keeps its checks, pick the option correct on edge cases). Measured on 12 tasks, 5 runs each, against the full rules: no hidden check failed, code 8% smaller, cost and time the same. The "Before you write" step still asks for every place a change must reach.

## 0.1.0 · 2026-12-04

The first release.

- **Four modes:** Hindsight, Reuse First (default), Pushback and Scout. `/2cmd <mode>` switches; the mode stays for the session.
- **Commands:** `2cmd-review` (with `fix`, `commit`, `push`), `2cmd-audit`, `2cmd-debt`, `2cmd-gain`, `2cmd-help`.
- **The panel above the prompt** in Claude, Claude Code, DeepSeek Harness and Paseo, and an enhanced panel in Codex, Codex CLI, ZCode, Antigravity, WorkBuddy, Orca and T3 Code: modes, live numbers, quick buttons, a board and settings.
- **11 languages** for the panel, site and README, with a language setting that can differ from the app's.
- **Commands only** in Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code and others: see [INSTALL.md](INSTALL.md).
- **Measured** with the same model on 44 tasks against no plugin: 64% less code, 54% fewer output tokens, 32% lower cost, 51% less time, and hidden checks 54/54 against 52/54. Details in [docs/showcase.md](docs/showcase.md).
