# Install

Pick your agent below. Not listed? Most agents read [`AGENTS.md`](AGENTS.md): copy it into your project, or ask your agent to install [`skills/2cmd/SKILL.md`](skills/2cmd/SKILL.md) as a skill. Which files map to which agent: [Agent portability](docs/agent-portability.md).

The Claude Code and Codex plugins (and the Cursor hooks) run two tiny Node.js lifecycle hooks, so `node` needs to be on your PATH (note for Nix/nvm users: it must be on the non-interactive shell's PATH). If it isn't, the skills still work, but every hook call shows a harmless `node: command not found` error; installing Node (or putting it on that PATH) makes it go away.

## Claude Code

```
/plugin marketplace add 2cmddev/2Cmd
```
```
/plugin install 2cmd@2cmd
```
(You have to send two separate prompts for the install to work) 

Same steps in the Claude Code Desktop app's Code tab: type the two `/plugin` commands above into the prompt box, or click the **+** button next to it, choose **Plugins** → **Add plugin** to browse your configured marketplaces, and manage marketplaces from **Customize** in the sidebar. In a local Code session, 2Cmd draws a panel directly above the prompt through the Mods API. Click **Board** there to open the task board.

On Windows, run `node claude-desktop/board.mjs` from the checkout to open the 2Cmd dashboard in your browser. It reads local Claude Code session statistics from `~/.claude/projects` (or `$CLAUDE_CONFIG_DIR/projects`) and refreshes each time it opens.

CodeBuddy installs the same plugin with the same two `/plugin` commands and switches levels with `/2cmd pushback` and so on. It reads [`.codebuddy-plugin/plugin.json`](.codebuddy-plugin/plugin.json) first, so it gets the skills and three hooks (start, level switch, subagents), and keeps the level in the plugin's own data folder.

## WorkBuddy

WorkBuddy and WorkBuddy AI use the same plugin system as CodeBuddy. In the app, open **Plugins**, click **+**, add `2cmddev/2Cmd` (or the path of a local checkout) as a marketplace, then install **2cmd** and start a new conversation. In WorkBuddy AI the marketplace is added under **Skills → Bundles → +**. It loads [`.codebuddy-plugin/plugin.json`](.codebuddy-plugin/plugin.json): the six skills and the hook that starts each conversation at the default level. WorkBuddy AI's desktop app (tested with 5.11.7) does not run the prompt hook, so `/2cmd pushback` works through the skill for that conversation only, and typed switches such as `stop 2cmd` do nothing. `node` must be on PATH.

For the desktop dashboard on Windows, run `node workbuddy/install.mjs` from the checkout, then fully quit and reopen WorkBuddy. Open **Discover → 2Cmd**. The script builds a snapshot of tokens, turns, and elapsed time from local WorkBuddy sessions. Run the same command to refresh it.

For a **2Cmd** entry in the left list, fully quit WorkBuddy from the tray and run `node workbuddy/launch.mjs "D:\WorkBuddy\WorkBuddy.exe"`, using the path to your installation; without a path it looks for WorkBuddy and WorkBuddy AI in the usual places (on macOS, quit the app and run `node workbuddy/launch.mjs`). Keep the launcher running. The entry sits above **Discover** (on macOS, below **Experts · Skills · Connectors**) and opens the 2Cmd page: check for updates, a live board of local WorkBuddy sessions opened in your browser, currency, model prices and panel buttons. In a chat that has a message, the message box becomes one line with the 2Cmd panel above it: switch the mode for this conversation (it takes effect with your next message), see tokens and time, and put the review commands in the box. A new task keeps WorkBuddy's own box. It uses a private pipe; on Windows it also finds WorkBuddy 5.12, which keeps each version in its own folder. Tested on WorkBuddy 5.11.3 (Windows) and WorkBuddy AI 5.11.7 (macOS); the one-line box and panel so far on macOS only.

## DeepSeek Harness (DSH)

Needs DSH 0.2.2-rc.5 or a later 0.2 version, and Node 24.9+.

**Desktop app on macOS:** pnpm is included. Open DSH once, quit it fully (Cmd+Q), run this, then reopen it:

```bash
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add "git+https://github.com/2cmddev/2Cmd.git#main&path:/dsh"
```

**Web version:** install [pnpm](https://pnpm.io/installation), run this, then restart DSH (for another profile, replace `web` with its name):

```bash
dsh plugin --profile web add "git+https://github.com/2cmddev/2Cmd.git#main&path:/dsh"
```

The panel and a one-line message box appear after the first message; the new-session page keeps DSH's own look. Click a mode in the panel to switch without sending a message, or send `/2cmd pushback` and so on. Settings (currency, panel buttons, voice channel) are in DSH settings under **2Cmd**. The board keeps each session's title, folder, model and stats in `~/.dsh/2cmd` (or `DSH_HOME`), never the messages.

Optional voice input: turn on **Voice Input** under DSH's **Plugins**; the microphone sits left of the send button and the text is never sent for you. For recognition on the Mac itself (macOS 13+), build the helper with Apple's command line tools, then restart DSH:

```bash
./dsh/voice-helper/build.sh ~/.dsh/2cmd/voice
```

The helper you build is for your own Mac only; it is not signed for sharing.

## Codex

```bash
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

Run `codex` and open `/hooks`, review and trust its two lifecycle hooks, and start a new thread.

This same install also covers the Codex desktop app: restart the app after installing and it picks up the plugin.

Optional, the terminal panel (macOS, python3): from a checkout of this repo run `npm link` once, then start Codex CLI with `2cmd-codex` instead of `codex` (same arguments). The 2Cmd panel sits in the bottom two rows: click a mode or press `Ctrl+\` to switch it for the next message, and the review buttons fill the message box. Without a terminal, or on Windows, `2cmd-codex` runs plain `codex`.

Optional, macOS: quit Codex and double-click `codex/2Cmd Codex.command` to open it with a one-line message box and the 2Cmd panel above it. Keep the Terminal window open; open Codex the usual way to go back to its own look.

## GitHub Copilot CLI

```bash
copilot plugin marketplace add 2cmddev/2Cmd
copilot plugin install 2cmd@2cmd
```

In an interactive Copilot CLI session, use the slash equivalents:

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

Copilot CLI namespaces plugin commands by plugin name. For example:

```text
/2cmd:2cmd pushback
/2cmd:2cmd-review
```

## Pi agent harness

```
pi install git:github.com/2cmddev/2Cmd
```

## Kimi Code

In Kimi Code, run `/plugins install https://github.com/2cmddev/2Cmd`, then `/reload` or start a new session. The plugin puts [`AGENTS.md`](AGENTS.md) into the system prompt every turn and adds the six skills, which Kimi also offers as `/2cmd`, `/2cmd-review`, `/2cmd-audit`, `/2cmd-debt`, `/2cmd-gain` and `/2cmd-help`. Level switching (`/2cmd hindsight`) loads the skill for that turn; there is no persistent mode flag in Kimi.

## Oh My Pi (omp)

```bash
omp plugin marketplace add 2cmddev/2Cmd
omp plugin install 2cmd@2cmd
```

omp runs 2cmd's Pi extension unchanged, so the ruleset is injected every turn as in Pi (verified with omp 18.6.1). Start a new session after installing.

## OpenCode

```bash
opencode plugin add @2cmddev/2cmd
```

Or add it to a project's `opencode.json`:

```json
{ "plugins": ["@2cmddev/2cmd"] }
```

Run from a checkout instead (the plugin reuses `hooks/` and `skills/`):

```json
{ "plugins": ["./.opencode/plugins"] }
```

Injects the ruleset every turn at the active level; adds the `/2cmd` commands (see [Commands](skills/2cmd-help/SKILL.md)). OpenCode also auto-loads this repo's `AGENTS.md`, so the rules hold even without the plugin. The plugin adds the `hindsight/reuse/pushback/scout/off` levels.

The `./` path resolves against your project's `opencode.json`; to share one checkout across projects, point it at the absolute path of the checkout's `.opencode/plugins` directory. A `plugins` entry must name a **directory**, not a file: OpenCode 2 rejects a path to `2cmd.mjs` with `configured plugin path must be a directory`. Opening this repo in OpenCode 2 needs no entry at all: it loads `.opencode/plugins/index.js` on its own.

Kilo Code is built on OpenCode and runs the same plugin through its `plugin` key: add `{ "plugin": ["@2cmddev/2cmd"] }` to `kilo.jsonc` (or `~/.config/kilo/kilo.jsonc` for every project).

OpenCode 1 has no `plugin add` and uses the older `plugin` key: `{ "plugin": ["@2cmddev/2cmd"] }`, or from a checkout the file path: `{ "plugin": ["./.opencode/plugins/2cmd.mjs"] }`.

## Gemini CLI

```bash
gemini extensions install https://github.com/2cmddev/2Cmd
```

Loads the ruleset as always-on context every session and registers the `/2cmd` commands; the `skills/` ship too, activated when a task needs them.
The Gemini adapter intentionally does not ship a root `hooks/hooks.json`: Gemini auto-loads that path, while 2Cmd's lifecycle hooks use Claude/Codex event names.

Qwen Code installs the same extension: `qwen extensions install 2cmddev/2Cmd:2cmd`. It loads `AGENTS.md` as always-on context and registers the `/2cmd` commands and the skills; levels don't persist across sessions, since the lifecycle hooks are not used.

## ZCode

In ZCode, open **Plugins → Add → Add plugin marketplace**, enter `2cmddev/2Cmd` (or the path of a local checkout), then install and enable **2cmd** and start a new session. ZCode loads [`.zcode-plugin/plugin.json`](.zcode-plugin/plugin.json): the six skills and two hooks (`SessionStart`, `UserPromptSubmit`) that set the mode and switch it with `/2cmd pushback` and so on. The mode is kept in the plugin's own data folder. ZCode has no subagent-start hook, so subagents do not get the rules. `node` must be on PATH.

Optional, macOS: quit ZCode and double-click `zcode/2Cmd ZCode.command` to open it with a one-line message box and the 2Cmd panel above it (Node 22.5+ for the usage stats). Keep the Terminal window open; open ZCode the usual way to go back to its own look.

## Orca

macOS. Clone this repo, quit Orca, then run the launcher from the checkout (Node 22.5+):

```bash
git clone https://github.com/2cmddev/2Cmd.git
node 2Cmd/orca-enhanced/launch.mjs
```

Orca opens with a one-line message box and the 2Cmd panel above it in Claude Code and Codex sessions. **2Cmd** under Automations in the left sidebar has the settings and installs coding agents in Orca's own terminal. Keep the Terminal window open; open Orca the usual way to go back to its own look.

## T3 Code

Unofficial: 2Cmd is not made by or affiliated with T3. macOS. Clone this repo, quit T3 Code, then run the launcher from the checkout (Node 22.5+):

```bash
git clone https://github.com/2cmddev/2Cmd.git
node 2Cmd/t3-enhanced/launch.mjs
```

T3 Code opens with a one-line message box and the 2Cmd panel above it in Claude Code and Codex threads. The **2Cmd** button next to Usage at the bottom left opens 2Cmd's page in T3's settings: settings and coding-agent installs (in a new macOS Terminal window). Keep the launcher's Terminal window open; open T3 Code the usual way to go back to its own look.

## Paseo

```bash
git clone https://github.com/2cmddev/2Cmd.git
paseo plugin install "$PWD/2Cmd/paseo"
```

Paseo installs the plugin from that folder, so keep the checkout. Each Claude Code and Codex agent gets a small 2Cmd tag above its message box (mode and cost); click it for the full panel. Settings are in **Settings → Plugins → 2Cmd**, the **2Cmd** row under Plans in the sidebar, or ⌘K. To update, `git pull` in the checkout, then `paseo plugin reload twocmd`.

## Qoder

Qoder auto-loads `AGENTS.md` from the repo root as always-on context, so running 2cmd from a checkout works with zero setup. For per-project rules, copy [`.qoder/rules/2cmd.md`](.qoder/rules/2cmd.md) into your project's `.qoder/rules/`. The six 2cmd skills (`/2cmd`, `/2cmd-review`, `/2cmd-audit`, `/2cmd-debt`, `/2cmd-gain`, `/2cmd-help`) are available via Qoder's Skill system; the plugin manifest at [`.qoder-plugin/plugin.json`](.qoder-plugin/plugin.json) points at the `skills/` directory.

For full plugin-tier support (automatic mode activation + ruleset injection on every prompt), install 2cmd as a Qoder plugin (`qodercli plugins install <path-to-2cmd>`): the manifest loads [`hooks/qoder-hooks.json`](hooks/qoder-hooks.json) and Qoder fills in `${QODER_PLUGIN_ROOT}`. Without the plugin, copy those hooks into your `.qoder/settings.json` and replace `${QODER_PLUGIN_ROOT}` with the path to your 2cmd checkout. Qoder's `UserPromptSubmit` hook activates the default mode on first prompt and injects the ruleset every turn; `PreToolUse` with `task|Task` matcher injects the ruleset into subagents. Level switches (`/2cmd hindsight|reuse|pushback|scout|off`) work automatically.

## Antigravity

```bash
agy plugin install https://github.com/2cmddev/2Cmd
```

The same install covers the Antigravity app, CLI and IDE. It reads [`.antigravity-plugin/plugin.json`](.antigravity-plugin/plugin.json): the six skills, called as slash commands such as `/2cmd-review`, and two hooks from [`hooks.json`](hooks.json) (`SessionStart` and `PreInvocation`, through `hooks/2cmd-antigravity.js`). They start each conversation at the default level and switch it with `/2cmd pushback`, `/2cmd off` and so on. Antigravity keeps every added rule in the conversation, so the rules go in only at the start and when the level changes. The level is kept per conversation in `~/.gemini/2cmd`. No hook reaches subagents, so they do not get the rules. `node` must be on PATH.

In the Antigravity desktop app (2.34.0+, Node 24.9+), open **Plugins → 2Cmd** in the left sidebar for the workspace board and panel settings. From a conversation's side panel, choose **+ → 2Cmd** for its mode and usage. Review buttons send their text when clicked. The desktop pages use MCP Apps. The CLI and IDE use the skills and hooks.

Install the plugin, fully quit Antigravity, and run `node antigravity/launch.mjs` from the checkout (Windows or macOS) to put **2Cmd** directly below **Customizations** (**Plugins** on macOS). It opens the 2Cmd page over the main area: check for updates, the board, currency, model prices and the panel's buttons. In a conversation that has a message, the message box becomes one line with the 2Cmd panel above it: the mode for this conversation (from your next message), tokens and time, and the review commands. Keep the launcher's terminal open. Opening Antigravity normally restores the stock sidebar. The launcher uses a private debugging pipe to the app it starts.

## Hermes Agent

```bash
hermes plugins install 2cmddev/2Cmd --enable
```

If that stops with `plugin.json declares an unsupported or missing Agent Plugins schema`, it is Hermes' install check (fix pending in [NousResearch/hermes-agent#125937](https://github.com/NousResearch/hermes-agent/pull/125937)). Until it lands, clone the plugin in by hand; Hermes loads it from `plugin.yaml` as usual (verified with Hermes Agent v0.21.7):

```bash
git clone https://github.com/2cmddev/2Cmd.git ~/.hermes/plugins/2cmd
hermes plugins enable 2cmd
```

Restart Hermes after installing. The plugin injects the active 2Cmd mode before each LLM turn, registers the bundled skills as `2cmd:<skill>`, and adds `/2cmd`, `/2cmd-review`, `/2cmd-audit`, `/2cmd-debt`, `/2cmd-gain`, and `/2cmd-help`. In shared gateways, restrict `/2cmd` to trusted users with Hermes slash-command access controls; runtime mode is process-local.

## CodeWhale

Reads `AGENTS.md` from the project root, zero setup. Copy [`AGENTS.md`](AGENTS.md) to your project, or run `codewhale` from a checkout of this repo. That's it.

## Devin CLI

```bash
devin plugins install 2cmddev/2Cmd
```

Installs 2cmd as a Devin plugin; skills are available as `/2cmd:2cmd`, `/2cmd:2cmd-review`, and so on.

## OpenClaw

```bash
clawhub install 2cmd
```

Installs 2cmd as an OpenClaw skill from [ClawHub](https://clawhub.ai/2cmd/2cmd), published by `@2cmd`; the review, audit, debt, gain, and help skills install the same way (`clawhub install 2cmd-review`, and so on). OpenClaw applies it on coding tasks and also exposes it as a `/2cmd` command. Without ClawHub, copy [`.openclaw/skills/`](.openclaw/skills/) into `~/.openclaw/skills/`.

## Grok Build

```bash
grok plugin install 2cmddev/2Cmd --trust
```

Enable the plugin (off by default): `/plugins` → Plugins → Space on `2cmd`, or in `~/.grok/config.toml`:

```toml
[plugins]
enabled = ["2cmd"]
```

Start a new session (or reload plugins). Skills show as `/2cmd`, `/2cmd-review`, `/2cmd-audit`, `/2cmd-debt`, `/2cmd-gain`, `/2cmd-help`. Verify with `grok inspect`. Grok can auto-invoke 2cmd for coding tasks from its skill description; use `/2cmd` (or `/2cmd hindsight`, `/2cmd reuse`, `/2cmd pushback`, `/2cmd scout`) when activation needs to be explicit. Grok lifecycle hooks are not used because their SessionStart output cannot inject instructions.

`AGENTS.md` still works instruction-only from a checkout without the plugin.

## Goose

```bash
goose plugin install https://github.com/2cmddev/2Cmd.git
```

That imports the six skills as `2cmd:2cmd`, `2cmd:2cmd-review` and so on. For the always-on rules, copy [`AGENTS.md`](AGENTS.md) to `~/.agents/AGENTS.md` (or into your project; `~/.config/goose/.goosehints` works too). Goose has no lifecycle hooks, so the levels don't persist.

## Cursor

```bash
git clone https://github.com/2cmddev/2Cmd
node 2cmd/scripts/cursor-hooks.js install
```

Merges two native hooks into `~/.cursor/hooks.json` (add `--project` to write `<project>/.cursor/hooks.json` instead) and keeps any hooks you already have there. The entries run `node` from that checkout, so leave it where it is or re-run the install after moving it. Cursor reloads the file on save; open a new chat and the ruleset for your default level arrives through `sessionStart`. Send `/2cmd hindsight`, `/2cmd reuse`, `/2cmd pushback` or `/2cmd off` as a plain message to switch the level for the rest of the conversation; `/2cmd` reports it. Cursor's `subagentStart` cannot inject context, so subagents run without the ruleset, and cloud agents never fire `sessionStart`. The always-on rule (`.cursor/rules/2cmd.mdc`) and the hooks are alternatives: while the rule is in a workspace the hooks inject nothing and the mode commands answer with a notice, so delete the rule to let the hooks manage the level. Contract, verification record and limitations: [docs/cursor-hooks.md](docs/cursor-hooks.md). Uninstall: `node 2cmd/scripts/cursor-hooks.js uninstall`.

## Settings

Set the level for every new session with the `TWOCMD_DEFAULT_MODE` env var (`hindsight`/`reuse`/`pushback`/`scout`/`off`), or a `defaultMode` field in `~/.config/2cmd/config.json` (`%APPDATA%\2cmd\config.json` on Windows). The default is `reuse`.

Your own rules go in `rules.md` next to that `config.json` (`~/.config/2cmd/rules.md`, or `%APPDATA%\2cmd\rules.md` on Windows). Each session start adds them after 2Cmd's rules, up to 16 KB, in the apps that run 2Cmd's session-start hook (Claude Code, Codex, Copilot CLI, CodeBuddy, WorkBuddy, ZCode, Antigravity, and Cursor without the always-on rule file). The file sits outside the plugin folder, so updates never overwrite it.

While active, the ruleset is also injected into every subagent spawned via the Agent tool. To scope that to specific agent types (say, keep it off read-only search agents), set the `TWOCMD_SUBAGENT_MATCHER` env var to a regex tested against the subagent's `agent_type`. It is unanchored and case-insensitive: `explore|general` matches either, `^general$` is exact, and plugin agent types look like `plugin:name`. Unset means inject into every subagent (the default); an invalid regex, or a subagent whose type the platform doesn't report, also falls back to injecting.

## Skills CLI

The [skills CLI](https://skills.sh) copies the six 2cmd skills into the skills folder of many agents:

```bash
npx skills add 2cmddev/2Cmd
```

Pick the agent with `--agent` (for IBM Bob: `--agent bob`), take all six without asking with `--skill '*'`, and add `--global` to install for your user instead of the project. This installs the skills only; for the always-on ruleset, also add [`AGENTS.md`](AGENTS.md) or use one of the plugins above.

## Other agents (rules file only)

Cursor (rule-only alternative to the [hooks install](#cursor)), Windsurf, Cline, GitHub Copilot Chat (the VS Code, JetBrains, and Visual Studio editor extension, not the standalone [Copilot CLI](#github-copilot-cli)), Aider, Kiro, Zed, CodeWhale, Qoder: copy the matching rules file from this repo ([`.cursor/rules/`](.cursor/rules/), [`.windsurf/rules/`](.windsurf/rules/), [`.clinerules/`](.clinerules/), [`.github/copilot-instructions.md`](.github/copilot-instructions.md), [`AGENTS.md`](AGENTS.md), [`.kiro/steering/`](.kiro/steering/), [`.qoder/rules/`](.qoder/rules/)).

Kiro: copy `.kiro/steering/2cmd.md` to `~/.kiro/steering/` (global) or `.kiro/steering/` in your project.

GitHub Copilot CLI fallback (instruction-only mode): it reads `AGENTS.md` and `.github/copilot-instructions.md` in a project, or copy the rules into `~/.copilot/copilot-instructions.md` to run 2cmd in every project. This path keeps always-on guidance, but does not add plugin mode switches or hooks.

VS Code with the Codex extension reads `AGENTS.md`, which this repo ships, so it works from the repo root with no setup (`~/.codex/AGENTS.md` makes Codex global).

JetBrains Junie can read `AGENTS.md` once you point it there in Settings → Tools → Junie → Project Settings → Guidelines Path (it is not automatic yet). This repo ships `AGENTS.md`; `.junie/guidelines.md` is Junie's legacy path.

Amp (Sourcegraph) reads `AGENTS.md` from the working directory and parent directories up to `$HOME`, which this repo ships, so it works with no setup (`~/.config/amp/AGENTS.md` works globally).

Jules (Google) reads `AGENTS.md` from the repository root, which this repo ships, so it picks up the ruleset with no setup.

## Updating and self-check

Each change to the rules or hooks raises the version (0.0.1, 0.0.2, …), so the app's own plugin update and the panel's **Check for updates** see it. In Claude Code run `/plugin marketplace update 2cmd`, then `/plugin update 2cmd@2cmd`; in other apps use their plugin page or install command again.

To see which apps on this machine hold a copy of 2Cmd and whether each copy is current, run `node scripts/doctor.js` from a checkout. It checks the node version, lists every copy with its version, marks copies whose rules differ from the checkout, and reads files only.

## Uninstall

| Host | Command |
|------|---------|
| Claude Code | `/plugin remove 2cmd` |
| Codex | `codex plugin remove 2cmd` |
| Devin CLI | `devin plugins remove 2cmd` |
| DSH (quit it first) | `dsh plugin --profile desktop remove 2cmd-dsh` (`web` for the web version) |
| Grok Build | `grok plugin uninstall 2cmd` |
| Pi agent | `pi uninstall 2cmd` |
| Kimi Code | `/plugins` in Kimi Code, then remove 2cmd |
| Skills CLI | `npx skills remove 2cmd 2cmd-audit 2cmd-debt 2cmd-gain 2cmd-help 2cmd-review` (same `--agent` / `--global` flags as the install) |
| Oh My Pi (omp) | `omp plugin uninstall 2cmd@2cmd`, then `omp plugin marketplace remove 2cmd` |
| OpenCode | `opencode plugin remove @2cmddev/2cmd` |
| Cursor hooks | `node scripts/cursor-hooks.js uninstall` (add `--project` for a project-level install); removes only 2cmd's entries from `hooks.json` |
| Cursor rule / Windsurf / Cline / Qoder / etc. | Delete the copied rule file |

These remove the plugin's own files. They leave behind a small amount of state 2cmd writes outside the plugin folder: the mode flag (`~/.claude/.2cmd-active`, or `~/.cursor/.2cmd-active` for Cursor), `~/.config/2cmd/config.json`, the statusline script copy (`~/.claude/2cmd-statusline.sh` or `.ps1`), 2cmd's entries in `~/.cursor/hooks.json`, and (if you accepted the setup nudge) a `statusLine` entry in `~/.claude/settings.json`. Until they are removed, the statusline badge keeps showing the last mode. Run `node scripts/uninstall.js` to clean those up too. **Run it before the host remove command above**: the script is itself a plugin file, so removing the plugin first deletes it (or run it from a separate clone of this repo). It only removes the statusLine entry if it points at 2cmd's own script, so a statusline you set up yourself is left untouched.
