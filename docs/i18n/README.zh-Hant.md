<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>讓 AI 少走彎路、少繞圈子、不重複造車：省 51% 的時間，更正確，更安全。輸入框上方的即時面板，一鍵切換模式。</b></p>

<p align="center">2Cmd 就是「二當家」。在你輸入框上方的第二個控制台。</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>用時</sub></td>
    <td align="center"><b>+4%</b><br><sub>準確率 / 安全性</sub></td>
    <td align="center"><b>−64%</b><br><sub>程式碼行數</sub></td>
    <td align="center"><b>−54%</b><br><sub>輸出 Token</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <b>繁體中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-zh.png" width="800" alt="2Cmd"></p>

<h3 align="center">適用於</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>桌面版</b></td>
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
<sub><a href="../../INSTALL.md">其他 20 多個 →</a></sub>
</div>

2Cmd 是免費開源的 AI 程式設計外掛，支援 Claude Code、Codex、ZCode、DeepSeek Harness 等 20 多個工具。讓 AI 少走彎路、少繞圈子、不重複造車：實測省 51% 的時間，隱藏檢查全部通過；輸入框上方的即時面板，一鍵切換模式。

## 安裝

**Claude Code** <sub>兩條指令分開傳送</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[詳細安裝教學 →](../../INSTALL.md)

## 五個模式

| 模式 | 指令 | 做什麼 |
|---|---|---|
| **馬後炮** | `/2cmd hindsight` | AI 完成工作後，再提建議 |
| **不造輪子** (預設) | `/2cmd reuse` | 優先重用現有程式碼，必要時才寫新的 |
| **唱反調** | `/2cmd pushback` | 開工前先指出沒必要的，其餘同不造輪子 |
| **找參考** | `/2cmd scout` | 先找外部參考，你選好再開工（需網路搜尋） |
| **高保真** | `/2cmd hifi` | 動手前先出高保真設計稿，你確認再開工 |

`/2cmd off` 停用 · `/2cmd-review` 審查改動；加 fix、commit 或 push 接著修復、提交、推送（面板上的「審改 · 審提 · 審提推」按鈕會把它們放進輸入框） · `/2cmd-audit` 審查整個專案

## 一個例子

> Add a date picker component to the frontend.

| 不裝外掛 | 2Cmd |
|---|---|
| 6 個檔案，569 行：自己畫日曆、彈出層，還加了一個相依套件 | **1 個檔案，10 行：用專案裡現成的 `Input` 和瀏覽器內建的日期控制項** |

[更多例子 →](../../docs/showcase.md)

## 支援的工具

有面板的工具，面板在輸入框上方；其他工具可用五個模式和審查指令。

| 工具 | 新增 | 入口 | 支援程度 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>桌面版</sub> | `/plugin install` | 面板 · /2cmd | 面板增強 |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | 面板 · /2cmd | 面板增強 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>桌面版</sub> | `codex plugin add` | /2cmd · 增強版面板 | 面板增強 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>桌面版</sub> | 外掛 → 新增外掛市集 | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>桌面版</sub> | `dsh plugin add` | 面板 · /2cmd | 面板增強 |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | 複製儲存庫後執行啟動器 | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | 複製儲存庫後執行啟動器 | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | 面板 · /2cmd | 面板增強 |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>桌面版</sub> | `agy plugin install` | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>桌面版</sub> | 技能 → 套件 → + | /2cmd · 增強版面板 | 面板增強 |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[其他 20 多個](../../INSTALL.md)<br><sub>Copilot CLI、Gemini CLI、OpenCode、Cursor、Kimi Code 等</sub> | 依各工具的方式，見安裝說明 | /2cmd | 命令支援 |

[詳細安裝教學 →](../../INSTALL.md)

## 實測

| 指標 | 2Cmd 對比不裝外掛 |
|---|--:|
| 用時 | **−51%** |
| 準確率 / 安全性 | **+4%** |
| 程式碼行數 | **−64%** |
| 輸出 Token | **−54%** |
| 花費 | **−32%** |

同一模型，44 個任務，對比不裝外掛。隱藏檢查：2Cmd 三輪全部通過；不裝外掛三輪分別是 96%、100%、96%。 [實測詳情 →](../../docs/showcase.md)

## 致謝

2Cmd 源自 [Ponytail](https://github.com/DietrichGebert/ponytail) 的自用改版，因支援更多桌面版、多語言並重做操作體驗，獨立成新品牌。感謝原作者！ Ponytail 是 DietrichGebert 的作品，採用 MIT 授權，原作者的版權聲明保留在 [LICENSE](../../LICENSE) 裡。

[MIT](../../LICENSE)
