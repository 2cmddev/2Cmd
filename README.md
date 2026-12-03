<p align="center">
  <img src="assets/icon.svg" width="160" alt="2Cmd">
</p>

<h1 align="center">2Cmd</h1>

<p align="center">
  <strong>AI 编程工具的 2 号控制台、2 号指挥官，你的二当家。</strong><br>
  Your second in command for AI coding tools.
</p>

| 模式 / Mode | 命令 / Command | 做什么 / What it does |
|---|---|---|
| **马后炮** / Hindsight | `/2cmd lite` | 先做，再提建议 / Does the work, then suggests improvements |
| **不造车** / Reuse First（默认 / default） | `/2cmd full` | 内部复用 / Reuses what the project already has |
| **唱反调** / Pushback | `/2cmd ultra` | 先质疑，再动手 / Questions needless work first |
| **找对标** / Scout | `/2cmd scout` | 外部借鉴，你选好再开工，需联网搜索 / Finds outside references for you to choose from. Needs web search |

`/2cmd off` 停用 / turns it off · `/2cmd-review` 审查改动 / reviews a change（加 `fix` 修复、`commit` 再提交、`push` 再推送 / add `fix`, `commit` or `push` to go on） · `/2cmd-audit` 全项目审查 / reviews the whole project

## 支持的工具 / Supported tools

| 工具 / Tool | 添加 / Add | 入口 / Use |
|---|---|---|
| [Claude Code](INSTALL.md#claude-code)<br><sub>终端 · 桌面 / CLI · desktop</sub> | `/plugin install` | 面板 · `/2cmd` |
| [Codex](INSTALL.md#codex)<br><sub>终端 · 桌面 / CLI · desktop</sub> | `codex plugin add` | `/2cmd` · 增强版面板 ✦ |
| [ZCode](INSTALL.md#zcode) | 插件 → 添加插件市场 | `/2cmd` · 增强版面板 ✦ |
| [Antigravity](INSTALL.md#antigravity)<br><sub>应用 · CLI · IDE</sub> | `agy plugin install` | `/2cmd` |
| [WorkBuddy · CodeBuddy](INSTALL.md#workbuddy) | 插件 → + | `/2cmd` |
| [WorkBuddy AI](INSTALL.md#workbuddy) | 技能 → 套件 → + | `/2cmd`（单个对话 / per chat） |
| [DeepSeek Harness](INSTALL.md#deepseek-harness-dsh) | `dsh plugin add` | 面板 · `/2cmd` |

✦ 增强版（macOS）：退出应用，双击 `codex/2Cmd Codex.command` 或 `zcode/2Cmd ZCode.command`，得到单行输入框和上方的 2Cmd 面板。<br>
✦ Enhanced (macOS): quit the app and double-click the `.command` file for a one-line box with the 2Cmd panel above it.

点工具名看完整步骤。还支持 Copilot CLI、Gemini CLI、OpenCode、Cursor 等 20 多个工具，见 [INSTALL.md](INSTALL.md)。<br>
Click a tool for the full steps. Copilot CLI, Gemini CLI, OpenCode, Cursor and 20-odd more: [INSTALL.md](INSTALL.md).

## 实测 / Measured

同一个模型（Opus 5.5），每个任务跑 3 遍，2Cmd 和不装插件相比 / Same model (Opus 5.5), 3 runs per task, 2Cmd as a share of no plugin:

| 2Cmd ÷ 不装插件 / 2Cmd ÷ no plugin | 全部 44 个任务 / All 44 tasks | 只看 12 个模板任务 / 12 template tasks |
|---|--:|--:|
| 代码行数 / Lines of code | **38%**（少 62% / −62%） | 29% |
| 输出 Token / Output tokens | **46%**（少 54% / −54%） | 37% |
| 花费 / Cost | **65%**（少 35% / −35%） | 54% |
| 用时 / Time | **52%**（少 48% / −48%） | 43% |
| 隐藏检查（代码对不对、安不安全）/ Hidden checks (correct and safe) | **100%**（不装插件 96% / no plugin 96%） | – |

模板任务是在一个真实的 FastAPI + React 项目里加功能。 / The template tasks add features to a real FastAPI + React repo.

例子和测法 / Examples and method：[docs/showcase.md](docs/showcase.md)

正在开发，还没有正式发布。 / In development, not released yet.

## 致谢 / Credits

2Cmd 最初基于 DietrichGebert 的 [ponytail](https://github.com/DietrichGebert/ponytail)（MIT）开发，感谢原作者。原作者的版权声明保留在 [LICENSE](LICENSE) 里。<br>
2Cmd started from [ponytail](https://github.com/DietrichGebert/ponytail) by DietrichGebert (MIT). Thanks to its author; the original copyright notice is kept in [LICENSE](LICENSE).

[MIT](LICENSE)
