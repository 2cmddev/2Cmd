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

## 实测 / Measured

同一个模型（Opus 5.5）、同样 44 个编程任务，和不装插件相比 / Same model, same 44 coding tasks, against no plugin:

| 代码行数 / Code | 输出 Token / Output tokens | 花费 / Cost | 用时 / Time | 隐藏检查 / Hidden checks |
|--:|--:|--:|--:|--:|
| **−62%** | **−54%** | **−35%** | **−48%** | **100%**（不装插件 96% / no plugin 96%） |

例子和测法 / Examples and method：[docs/showcase.md](docs/showcase.md)

正在开发，还没有正式发布。 / In development, not released yet.

[MIT](LICENSE)
