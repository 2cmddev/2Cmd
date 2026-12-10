<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>让 AI 少走弯路、少绕圈子、不重复造车：省 51% 的时间，更正确，更安全。输入框上方的实时面板，一键切换模式。</b></p>

<p align="center">2Cmd 就是“二当家”。在你输入框上方的第二个控制台。</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>用时</sub></td>
    <td align="center"><b>+4%</b><br><sub>准确率 / 安全性</sub></td>
    <td align="center"><b>−64%</b><br><sub>代码行数</sub></td>
    <td align="center"><b>−54%</b><br><sub>输出 Token</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <b>简体中文</b> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-zh.png" width="800" alt="2Cmd"></p>

<h3 align="center">适用于</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>桌面端</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-desktop.svg" width="36" height="36" alt=""><br><sub>Claude</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#zcode"><img src="../../assets/tools/zcode.svg" width="36" height="36" alt=""><br><sub>ZCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#deepseek-harness-dsh"><img src="../../assets/tools/dsh.svg" width="36" height="36" alt=""><br><sub>DeepSeek Harness</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#antigravity"><img src="../../assets/tools/antigravity.svg" width="36" height="36" alt=""><br><sub>Antigravity</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#workbuddy"><img src="../../assets/tools/workbuddy.svg" width="36" height="36" alt=""><br><sub>WorkBuddy</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>ADE</b></td>
    <td align="center"><a href="../../INSTALL.md#orca"><img src="../../assets/tools/orca.svg" width="36" height="36" alt=""><br><sub>Orca</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#t3-code"><img src="../../assets/tools/t3.svg" width="36" height="36" alt=""><br><sub>T3 Code</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#paseo"><img src="../../assets/tools/paseo.svg" width="36" height="36" alt=""><br><sub>Paseo</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>CLI</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-code.svg" width="36" height="36" alt=""><br><sub>Claude Code</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="36" height="36" alt=""></picture><br><sub>Codex CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md" title="Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code">…</a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">其他 20 多个 →</a></sub>
</div>

2Cmd 是免费开源的 AI 编程插件，支持 Claude Code、Codex、ZCode、DeepSeek Harness 等 20 多个工具。让 AI 少走弯路、少绕圈子、不重复造车：实测省 51% 的时间，隐藏检查全部通过；输入框上方的实时面板，一键切换模式。

## 安装

**Claude Code** <sub>两条命令分开发送</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[详细安装教程 →](../../INSTALL.md)

## 五个模式

| 模式 | 命令 | 做什么 |
|---|---|---|
| **马后炮** | `/2cmd hindsight` | AI 执行完工作后，再提建议 |
| **不造车** (默认) | `/2cmd reuse` | 优先复用现成代码，必要时才会写新代码 |
| **唱反调** | `/2cmd pushback` | 开工前，先指出没必要的，其余同不造车 |
| **找对标** | `/2cmd scout` | 先找外部借鉴，你选好再开工（需联网搜索） |
| **高保真** | `/2cmd hifi` | 动手前先出高保真设计稿，你确认再开工 |

`/2cmd off` 停用 · `/2cmd-review` 审查改动；加 fix、commit 或 push 接着修复、提交、推送（面板上的「审改 · 审提 · 审提推」按钮会把它们放进输入框） · `/2cmd-audit` 审查整个项目

## 一个例子

> Add a date picker component to the frontend.

| 不装插件 | 2Cmd |
|---|---|
| 6 个文件，569 行：自己画日历、弹出层，还加了一个依赖包 | **1 个文件，10 行：用项目里现成的 `Input` 和浏览器自带的日期控件** |

[更多例子 →](../../docs/showcase.md)

## 支持的工具

有面板的工具，面板在输入框上方；其他工具可用五个模式和审查命令。

| 工具 | 添加 | 入口 | 支持程度 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>桌面端</sub> | `/plugin install` | 面板 · /2cmd | 面板增强 |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | 面板 · /2cmd | 面板增强 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>桌面端</sub> | `codex plugin add` | /2cmd · 增强版面板 | 面板增强 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>桌面端</sub> | 插件 → 添加插件市场 | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>桌面端</sub> | `dsh plugin add` | 面板 · /2cmd | 面板增强 |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | 克隆仓库后运行启动器 | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | 克隆仓库后运行启动器 | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | 面板 · /2cmd | 面板增强 |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>桌面端</sub> | `agy plugin install` | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>桌面端</sub> | 技能 → 套件 → + | /2cmd · 增强版面板 | 面板增强 |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[其他 20 多个](../../INSTALL.md)<br><sub>Copilot CLI、Gemini CLI、OpenCode、Cursor、Kimi Code 等</sub> | 按各工具的方式，见安装说明 | /2cmd | 命令支持 |

[详细安装教程 →](../../INSTALL.md)

## 实测

| 指标 | 2Cmd 对比不装插件 |
|---|--:|
| 用时 | **−51%** |
| 准确率 / 安全性 | **+4%** |
| 代码行数 | **−64%** |
| 输出 Token | **−54%** |
| 花费 | **−32%** |

同一模型，44 个任务，对比不装插件。隐藏检查：2Cmd 三轮全部通过；不装插件三轮分别是 96%、100%、96%。 [实测详情 →](../../docs/showcase.md)

## 致谢

2Cmd 源自 [Ponytail](https://github.com/DietrichGebert/ponytail) 的自用改版，因支持更多桌面端、多语言并重做操作体验，独立成新品牌。感谢原作者！ Ponytail 是 DietrichGebert 的作品，采用 MIT 许可，原作者的版权声明保留在 [LICENSE](../../LICENSE) 里。

[MIT](../../LICENSE)
