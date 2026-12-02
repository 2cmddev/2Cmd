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

`/2cmd off` 停用 / turns it off · `/2cmd-review` 审查改动 / reviews a change · `/2cmd-audit` 全项目审查 / reviews the whole project

## 支持的工具 / Supported tools

| 工具 / Tool | 怎么添加 / How to add | 入口 / Where to use it |
|---|---|---|
| Claude Code（终端和桌面端 Code 标签 / terminal and desktop Code tab） | 先发 `/plugin marketplace add 2cmddev/2Cmd`，再发 `/plugin install 2cmd@2cmd` / send these two commands one at a time | 输入框上方的 2Cmd 面板，或输入 `/2cmd ultra` 等命令 / the 2Cmd band above the prompt, or type `/2cmd ultra` and so on |
| Codex（终端和桌面端 / CLI and desktop） | `codex plugin marketplace add 2cmddev/2Cmd`，再 `codex plugin add 2cmd@2cmd`；运行 `codex`，在 `/hooks` 里信任钩子 / then trust the hooks in `/hooks` | 输入 `/2cmd ultra` 等命令；增强版：退出 Codex，双击 `codex/2Cmd Codex.command`，得到单行输入框和上方面板 / enhanced: quit Codex and double-click it for a one-line box with the panel above |
| ZCode | 插件 → 添加 → 添加插件市场，填 `2cmddev/2Cmd`，安装并启用 **2cmd** / Plugins → Add → Add plugin marketplace | 输入 `/2cmd ultra` 等命令；增强版：退出 ZCode，双击 `zcode/2Cmd ZCode.command` / enhanced: quit ZCode and double-click it |
| Antigravity（应用、CLI、IDE / app, CLI, IDE） | `agy plugin install https://github.com/2cmddev/2Cmd` | 输入 `/2cmd ultra`、`/2cmd-review` 等命令 / type the commands |
| WorkBuddy / CodeBuddy | 插件 → + → 添加 `2cmddev/2Cmd` 市场，安装 **2cmd** / Plugins → + → add the marketplace | 输入 `/2cmd ultra` 等命令 / type the commands |
| WorkBuddy AI | 技能 → 套件 → +，添加 `2cmddev/2Cmd`，安装 **2cmd** / Skills → Bundles → + | `/2cmd ultra` 只对当前对话有效 / applies to that conversation only |
| DeepSeek Harness (DSH) | 按 Cmd+Q 退出 DSH，运行 `dsh plugin --profile desktop add "git+https://github.com/2cmddev/2Cmd.git#main&path:/dsh"`（桌面版的 `dsh` 在 `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/`；网页版把 `desktop` 换成 `web`）/ quit DSH first; for the web version use `web` | 发出第一条消息后，输入框上方出现面板，输入框变成单行 / after the first message: the panel above a one-line box |

装好后开一个新对话。另外还支持 Copilot CLI、Gemini CLI、OpenCode、Cursor 等 20 多个工具，见 [INSTALL.md](INSTALL.md)。需要 `node`。
Start a new conversation after installing. Copilot CLI, Gemini CLI, OpenCode, Cursor and 20-odd more: [INSTALL.md](INSTALL.md). Needs `node`.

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

[MIT](LICENSE)
