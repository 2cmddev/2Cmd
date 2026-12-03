<p align="center">
  <img src="assets/icon.svg" width="160" alt="2Cmd">
</p>

<h1 align="center">2Cmd</h1>

<p align="center">官网 / Website：<a href="https://2cmd.dev">2cmd.dev</a></p>

| 模式 / Mode | 命令 / Command | 做什么 / What it does |
|---|---|---|
| **马后炮** / Hindsight | `/2cmd lite` | AI 执行完工作后，再提建议 / Does the work, then suggests improvements |
| **不造车** / Reuse First（默认 / default） | `/2cmd full` | 优先复用现成代码，必要时才会写新代码 / Reuses what the project has; new code only when needed |
| **唱反调** / Pushback | `/2cmd ultra` | 开工前，先指出没必要的，其余同不造车 / Questions needless work first, then builds |
| **找对标** / Scout | `/2cmd scout` | 先找外部借鉴，你选好再开工（需联网搜索） / Finds outside references for you to pick (needs web search) |

`/2cmd off` 停用 / turns it off · `/2cmd-review` 审查改动 / reviews a change（加 `fix` 修复、`commit` 再提交、`push` 再推送；面板上的「审改 · 审提 · 审提推」按钮会把这三条放进输入框 / add `fix`, `commit` or `push` to go on; the panel's Fix · Commit · Push buttons put them in the box） · `/2cmd-audit` 全项目审查 / reviews the whole project

## 支持的工具 / Supported tools

有面板的是完整支持；其他工具可用四个模式和审查命令。<br>
Tools with the panel have full support; the others get the four modes and the review commands.

| 工具 / Tool | 添加 / Add | 入口 / Use | 支持 / Support |
|---|---|---|---|
| [Claude](INSTALL.md#claude-code)<br><sub>桌面端 / desktop</sub> | `/plugin install` | 面板 · `/2cmd` | 完整 / Full |
| [Claude Code](INSTALL.md#claude-code)<br><sub>CLI</sub> | `/plugin install` | 面板 · `/2cmd` | 完整 / Full |
| [Codex](INSTALL.md#codex)<br><sub>桌面端 / desktop</sub> | `codex plugin add` | `/2cmd` · 增强版面板 ✦ | 完整 ✦ / Full ✦ |
| [Codex CLI](INSTALL.md#codex)<br><sub>CLI</sub> | `codex plugin add` | `/2cmd` | 部分：终端里暂无面板 / Partial: no panel in the terminal yet |
| [ZCode](INSTALL.md#zcode)<br><sub>桌面端 / desktop</sub> | 插件 → 添加插件市场 | `/2cmd` · 增强版面板 ✦ | 完整 ✦ / Full ✦ |
| [DeepSeek Harness](INSTALL.md#deepseek-harness-dsh)<br><sub>桌面端 / desktop</sub> | `dsh plugin add` | 面板 · `/2cmd` | 完整 / Full |
| [Antigravity](INSTALL.md#antigravity)<br><sub>应用 · CLI · IDE</sub> | `agy plugin install` | `/2cmd` | 部分：因条款无法修改界面 / Partial: its terms bar changing the interface |
| [WorkBuddy · CodeBuddy](INSTALL.md#workbuddy)<br><sub>桌面端 / desktop</sub> | 插件 → + | `/2cmd` | 部分：暂无面板 / Partial: no panel yet |
| [WorkBuddy AI](INSTALL.md#workbuddy)<br><sub>桌面端 / desktop</sub> | 技能 → 套件 → + | `/2cmd`（单个对话 / per chat） | 部分：暂无面板，模式只在当前对话生效 / Partial: no panel; modes last for one chat |

✦ 面板需用增强版启动（macOS）：退出应用，双击 `codex/2Cmd Codex.command` 或 `zcode/2Cmd ZCode.command`，得到单行输入框和上方的 2Cmd 面板。<br>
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

2Cmd 源自 [Ponytail](https://github.com/DietrichGebert/ponytail)（DietrichGebert 作品，MIT）的自用改版，因支持更多桌面端、多语言并重做操作体验，独立成新品牌。感谢原作者！原作者的版权声明保留在 [LICENSE](LICENSE) 里。<br>
2Cmd began as our own tuning of [Ponytail](https://github.com/DietrichGebert/ponytail) by DietrichGebert (MIT). After deep changes, support for more desktop apps, more languages and a better workflow, it became its own brand. Thanks to its author! The original copyright notice is kept in [LICENSE](LICENSE).

[MIT](LICENSE)
