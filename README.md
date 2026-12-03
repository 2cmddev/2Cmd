<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><b>English</b> · <a href="docs/i18n/README.zh-CN.md">简体中文</a> · <a href="docs/i18n/README.zh-Hant.md">繁體中文</a> · <a href="docs/i18n/README.ja.md">日本語</a> · <a href="docs/i18n/README.ko.md">한국어</a> · <a href="docs/i18n/README.es.md">Español</a> · <a href="docs/i18n/README.pt.md">Português</a> · <a href="docs/i18n/README.de.md">Deutsch</a> · <a href="docs/i18n/README.fr.md">Français</a> · <a href="docs/i18n/README.ru.md">Русский</a> · <a href="docs/i18n/README.vi.md">Tiếng Việt</a></p>

<h3 align="center">Works with</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Desktop</b></td>
    <td align="center"><a href="INSTALL.md#claude-code"><img src="assets/tools/claude-desktop.svg" width="36" height="36" alt=""><br><sub>Claude</sub></a></td>
    <td align="center"><a href="INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/codex-dark.svg"><img src="assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex</sub></a></td>
    <td align="center"><a href="INSTALL.md#zcode"><img src="assets/tools/zcode.svg" width="36" height="36" alt=""><br><sub>ZCode</sub></a></td>
    <td align="center"><a href="INSTALL.md#deepseek-harness-dsh"><img src="assets/tools/dsh.svg" width="36" height="36" alt=""><br><sub>DeepSeek Harness</sub></a></td>
    <td align="center"><a href="INSTALL.md#antigravity"><img src="assets/tools/antigravity.svg" width="36" height="36" alt=""><br><sub>Antigravity</sub></a></td>
    <td align="center"><a href="INSTALL.md#workbuddy"><img src="assets/tools/workbuddy.svg" width="36" height="36" alt=""><br><sub>WorkBuddy</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>ADE</b></td>
    <td align="center"><a href="INSTALL.md#orca"><img src="assets/tools/orca.svg" width="36" height="36" alt=""><br><sub>Orca</sub></a></td>
    <td align="center"><a href="INSTALL.md#t3-code"><img src="assets/tools/t3.svg" width="36" height="36" alt=""><br><sub>T3 Code</sub></a></td>
    <td align="center"><a href="INSTALL.md#paseo"><img src="assets/tools/paseo.svg" width="36" height="36" alt=""><br><sub>Paseo</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>CLI</b></td>
    <td align="center"><a href="INSTALL.md#claude-code"><img src="assets/tools/claude-code.svg" width="36" height="36" alt=""><br><sub>Claude Code</sub></a></td>
    <td align="center"><a href="INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/codex-dark.svg"><img src="assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex CLI</sub></a></td>
    <td align="center"><a href="INSTALL.md#github-copilot-cli"><img src="assets/tools/copilot.svg" width="36" height="36" alt=""><br><sub>Copilot CLI</sub></a></td>
    <td align="center"><a href="INSTALL.md#gemini-cli"><img src="assets/tools/gemini.svg" width="36" height="36" alt=""><br><sub>Gemini CLI</sub></a></td>
    <td align="center"><a href="INSTALL.md#opencode"><img src="assets/tools/opencode.svg" width="36" height="36" alt=""><br><sub>OpenCode</sub></a></td>
    <td align="center"><a href="INSTALL.md#cursor"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/cursor-dark.svg"><img src="assets/tools/cursor.svg" width="36" height="36" alt=""></picture><br><sub>Cursor</sub></a></td>
    <td align="center"><a href="INSTALL.md#kimi-code"><img src="assets/tools/kimi.svg" width="36" height="36" alt=""><br><sub>Kimi Code</sub></a></td>
  </tr>
</table>
<sub><a href="INSTALL.md">20-odd more →</a></sub>
</div>

2Cmd is a free, open-source plugin for Claude Code, Codex, ZCode, DeepSeek Harness and 20-odd AI coding tools. Four modes make the AI reuse your project's own code: 62% less code, 54% fewer output tokens, 35% lower cost, every hidden check passed.

## Four modes

| Mode | Command | What it does |
|---|---|---|
| **Hindsight** | `/2cmd lite` | Does the work, then suggests improvements |
| **Reuse First** (default) | `/2cmd full` | Reuses what the project has; new code only when needed |
| **Pushback** | `/2cmd ultra` | Questions needless work first, then builds |
| **Scout** | `/2cmd scout` | Finds outside references for you to pick (needs web search) |

`/2cmd off` turns it off · `/2cmd-review` reviews a change; add fix, commit or push to go on (the panel's Fix · Commit · Push buttons put these in the box) · `/2cmd-audit` reviews the whole project

## Supported tools

Tools with the panel have full support; the others get the four modes and the review commands.

| Tool | Add | Use | Support |
|---|---|---|---|
| <img src="assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](INSTALL.md#claude-code)&nbsp;<sub>Desktop</sub> | `/plugin install` | Panel · /2cmd | Full |
| <img src="assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Panel · /2cmd | Full |
| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/codex-dark.svg"><img src="assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](INSTALL.md#codex)&nbsp;<sub>Desktop</sub> | `codex plugin add` | /2cmd · enhanced panel | Full<br><sub>Panel through the enhanced launcher (macOS)</sub> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/codex-dark.svg"><img src="assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · enhanced panel | Full<br><sub>Panel through the 2cmd-codex command (macOS)</sub> |
| <img src="assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](INSTALL.md#zcode)&nbsp;<sub>Desktop</sub> | Plugins → Add marketplace | /2cmd · enhanced panel | Full<br><sub>Panel through the enhanced launcher (macOS)</sub> |
| <img src="assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Desktop</sub> | `dsh plugin add` | Panel · /2cmd | Full |
| <img src="assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clone the repo, then run its launcher | /2cmd · enhanced panel | Full<br><sub>Panel through the enhanced launcher (macOS)</sub> |
| <img src="assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clone the repo, then run its launcher | /2cmd · enhanced panel | Full<br><sub>Unofficial; panel needs the enhanced launch (macOS)</sub> |
| <img src="assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Panel · /2cmd | Full |
| <img src="assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](INSTALL.md#antigravity)&nbsp;<sub>Desktop</sub> | `agy plugin install` | /2cmd | Partial<br><sub>Its terms bar changing the interface</sub> |
| <img src="assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;·&nbsp;CodeBuddy](INSTALL.md#workbuddy)&nbsp;<sub>Desktop</sub> | Plugins → + | /2cmd | Partial<br><sub>No panel yet</sub> |
| <img src="assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;AI](INSTALL.md#workbuddy)&nbsp;<sub>Desktop</sub> | Skills → Bundles → + | /2cmd (per chat) | Partial<br><sub>No panel; modes last for one chat</sub> |
| <img src="assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="assets/tools/cursor-dark.svg"><img src="assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[20-odd more](INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code and others</sub> | Each in its own way: see the install guide | /2cmd | Partial<br><sub>No panel yet</sub> |

[Full install guide →](INSTALL.md)

## Measured

| Measure | 2Cmd vs no plugin |
|---|--:|
| Cost | **−35%** |
| Lines of code | **−62%** |
| Output tokens | **−54%** |
| Time | **−48%** |
| Correct & safe | **100% vs 96%** |

Same model, 44 tasks, against no plugin; hidden checks passed 100% vs 96%. [See the tests →](docs/showcase.md)

In development, not released yet.

## Credits

2Cmd began as our own tuning of [Ponytail](https://github.com/DietrichGebert/ponytail). After deep changes, support for more desktop apps, more languages and a better workflow, it became its own brand. Thanks to its author! Ponytail is by DietrichGebert under the MIT license; its copyright notice is kept in [LICENSE](LICENSE).

[MIT](LICENSE)
