<p align="center">
  <img src="assets/icon.svg" width="160" alt="2Cmd">
</p>

<h1 align="center">2Cmd</h1>

<p align="center">
  <strong>Your AI's second in command: it reuses before it builds, and says so when work is not needed.</strong><br>
  Four modes, a panel in your agent app, 11 languages.
</p>

<p align="center">
  <strong>AI 的二当家：能复用就不重写，没必要的活直接说。</strong><br>
  马后炮、不造车、唱反调、找对标，四种性格，一个面板，11 种语言。
</p>

> 2Cmd (two commander) is an independent product. Parts of its code come from [ponytail](https://github.com/DietrichGebert/ponytail) by DietrichGebert (MIT). Thank you. 2Cmd 是独立的产品，部分代码来自 ponytail（MIT 许可），向原作者致谢。

<p align="center"><a href="#english">English</a> · <a href="#中文">中文</a> · <a href="#languages--语言">11 Languages / 11 种语言</a></p>

## Languages / 语言

The panel and board come in **11 languages**. Pick yours when you install: replace `en` in the last install command with a code from this table.

面板和看板支持 **11 种语言**。安装时就能选择：把最后一条安装命令里的 `en` 换成下表中的代码。

| Language | Code | Modes: `lite` / `full` / `ultra` / `scout` |
|---|---|---|
| English (default) | `en` | Hindsight / Reuse First / Pushback / Scout |
| 简体中文 | `zh-Hans` | 马后炮 / 不造车 / 唱反调 / 找对标 |
| 繁體中文 | `zh-Hant` | 馬後炮 / 不造輪子 / 唱反調 / 找參考 |
| 日本語 | `ja` | 後出し / 再利用優先 / ツッコミ / 参考探し |
| 한국어 | `ko` | 뒷북 / 재사용 우선 / 딴지 / 참고 찾기 |
| Español | `es` | Repaso / Reutilizar / Réplica / Explorar |
| Français | `fr` | Après-coup / Réutiliser / Objection / Repérage |
| Deutsch | `de` | Rückblick / Nachnutzen / Einspruch / Vorbilder |
| Português | `pt` | Revisão / Reusar / Objeção / Explorar |
| Русский | `ru` | Итог / Готовое / Спор / Примеры |
| Tiếng Việt | `vi` | Góp ý sau / Tái sử dụng / Phản biện / Tham khảo |

**Change it later / 以后想换语言：** run the install command again with another code, then fully quit and reopen Claude. You don't need to uninstall. 换一个代码，再运行一次安装命令，然后完全退出 Claude 再打开，不用卸载。

```bash
claude plugin install 2cmd@2cmd --config language=zh-Hans
```

The AI rules are in English and ask the AI to **reply in your language**. Plugin and skill descriptions also stay in English. Found a translation that could be better? Edit the files in [`hooks/band/i18n`](hooks/band/i18n) and open a pull request.

AI 规则使用英文，并要求 AI **用你的语言回答**。插件和技能的介绍也是英文。如果有翻译可以改进，欢迎修改 [`hooks/band/i18n`](hooks/band/i18n) 里的文件并提交 PR。

### Other tools / 其他工具

| Tool / 工具 | Panel / 面板 | Languages / 语言 |
|---|---|---|
| **Claude Code** | Full panel and board / 完整面板和看板 | 11 |
| **Pi** (tested on 1.6.0 / 已在 1.6.0 测试) | Mode in the status bar / 状态栏显示档位 | 11, for mode names / 档位名支持 11 种 |
| **DeepSeek Harness** (0.2.2-rc.5: web tested; panel and macOS voice also checked in the Mac app / 0.2.2-rc.5：网页版已测试，Mac 桌面版已确认面板和系统语音可用) | Panel, board, one-line input and optional voice input / 面板、看板、单行输入框和可选的语音输入 | 11; follows DSH's language / 11，跟随 DSH 的语言 |
| Codex, Cursor, Gemini, OpenCode and others / 等其他工具 | None / 无 | Rules ask the AI to reply in your language; not tested in each tool / 规则要求 AI 用你的语言回答，尚未逐个实测 |

If you have ponytail in Pi, remove it first so the rules don't load twice. 如果在 Pi 里装过 ponytail，请先卸载，避免规则重复加载。

Install in Pi / 在 Pi 中安装：

```bash
pi install git:github.com/2cmddev/2Cmd
```

Set the Pi status bar's language with a code from the table above, then restart Pi. 用上面的语言代码设置 Pi 状态栏的语言，然后重启 Pi：

```bash
TWOCMD_LANGUAGE=zh-Hans pi
```

To keep it, add `"language": "zh-Hans"` to `~/.config/2cmd/config.json` (Windows: `%APPDATA%\2cmd\config.json`) next to any settings already there. This does not change Claude Code's language. 想一直使用，就把 `"language": "zh-Hans"` 加到这个文件里，并保留原有设置。它不会改变 Claude Code 的语言。

### DeepSeek Harness (DSH)

The panel and the one-line input appear once you send the first message. The new-session page stays as it is. If DSH changes and the new layout no longer fits, DSH's own layout comes back. 发出第一条消息后，才会显示面板和单行输入框，新会话页面不变。如果 DSH 更新后新布局不再适用，会自动恢复 DSH 原来的布局。

Needs DSH 0.2.2-rc.5 or a later 0.2 version. 需要 DSH 0.2.2-rc.5 或更新的 0.2 版本。

**Desktop app on macOS / macOS 桌面版：** pnpm is included. Open DSH once, quit it fully (Cmd+Q), run this, then reopen it. 已自带 pnpm。先打开一次 DSH，按 Cmd+Q 完全退出，运行下面的命令，再重新打开：

```bash
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop add "git+https://github.com/2cmddev/2Cmd.git#main&path:/dsh"
```

Remove, after quitting DSH / 退出 DSH 后卸载：

```bash
"/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh" plugin --profile desktop remove 2cmd-dsh
```

**Web version / 网页版：** install [pnpm](https://pnpm.io/installation), run this, then restart DSH. If you use another profile, replace `web` with its name. 先安装 [pnpm](https://pnpm.io/installation)，运行下面的命令，然后重启 DSH。如果用的是其他配置，把 `web` 换成它的名称：

```bash
dsh plugin --profile web add "git+https://github.com/2cmddev/2Cmd.git#main&path:/dsh"
```

Remove / 卸载：

```bash
dsh plugin --profile web remove 2cmd-dsh
```

- **Modes / 档位：** click a mode in the panel: no message is sent, and your choice takes effect with the next one. You can also send `/2cmd off`, `/2cmd lite`, `/2cmd full`, `/2cmd ultra` or `/2cmd scout`: it takes effect at once, but uses a little of your quota for a one-line reply. 点击面板切换不会发消息，选择随下一条消息生效。也可以发送 `/2cmd off`、`/2cmd lite`、`/2cmd full`、`/2cmd ultra` 或 `/2cmd scout`，会立即生效，但 AI 会回复一句，消耗少量用量。
- **Cost / 花费：** an estimate, not a bill, based on public API prices from [models.dev](https://models.dev). While you use the panel, prices refresh every 3 days; if that fails, the latest saved prices are used. `–` means a price is unknown. `≥` means a reply was stopped, so the real cost may be higher. 花费是估算，不是账单，按 [models.dev](https://models.dev) 的公开 API 价格计算。使用面板时，价格每 3 天更新一次；更新失败时，使用已有的最新价格。`–` 表示查不到价格；`≥` 表示有回复被停止，实际花费可能更高。
- **Settings / 设置：** open DSH settings, then **2Cmd**, to choose one of 11 currencies or update prices now. Other currencies are converted from US dollars at the latest rate, including past costs. Rates update daily while in use: [Rates By Exchange Rate API](https://www.exchangerate-api.com). Price and rate downloads send no chats, model usage or account data. 在 DSH 设置里打开 **2Cmd**，可以选择 11 种货币，也可以立即更新价格。其他货币（包括以前的花费）都按最近的汇率从美元换算，使用时每天更新汇率。下载价格和汇率时，不会发送对话、模型用量或账号信息。
- **Stats / 统计：** main chat only, without subagents. AI time leaves out time spent waiting for your answer or approval. 只算主对话，不含子任务。AI 用时不包括等你回答或确认权限的时间。
- **Board / 看板：** data stays on this computer, in `~/.dsh/2cmd` (or your `DSH_HOME`). It keeps each session's title, folder name, model and stats, but no messages. Removing the plugin keeps this data. 数据只保存在本机的 `~/.dsh/2cmd`（或你设置的 `DSH_HOME`），只记录会话标题、文件夹名、模型和统计，不记录聊天内容。卸载后这些数据会保留。
- **Not tested yet / 尚未测试：** recognition with DSH's own voice model, the Windows app, and other plugins that change the input box. DSH 官方语音模型的识别效果、Windows 桌面版，以及其他会改动输入框的插件。

- **Panel buttons / 面板按钮：** choose them in DSH settings under **2Cmd**. Review and Audit put `/2cmd-review` or `/2cmd-audit` in the message box; add what to look at, then send. 在 DSH 设置的 **2Cmd** 页面选择。“审查”和“全审”会把 `/2cmd-review` 或 `/2cmd-audit` 放进输入框，补充要查什么后再发送。

#### Voice input / 语音输入

In DSH, open **Plugins** and turn on **Voice Input**. The microphone is left of the send button. Click it, wait for the sound, speak, then click again. The text goes into the message box and is **never sent for you**. Press Esc to cancel. Text appears after you stop, not while you speak. 在 DSH 的**插件**页面打开**语音输入**，麦克风在发送按钮左边。点击后，听到开始音再说话，说完再点一次。文字会放进输入框，**不会自动发送**。按 Esc 可以取消。停止后才会出文字，不会边说边出字。

Choose a channel in DSH settings under **2Cmd** / 在 DSH 设置的 **2Cmd** 页面选择渠道：

| Channel / 渠道 | Setup / 准备 | Audio / 声音 |
|---|---|---|
| **DSH** | Download its model in DSH / 在 DSH 里下载模型 | Recognized on the computer running DSH / 在运行 DSH 的电脑上识别 |
| **macOS** (optional, macOS 13 or later / 可选，macOS 13 或更高版本) | Build the helper below / 编译下面的小助手 | Recognized on that Mac only, never by Apple's servers. The temporary recording is deleted afterwards / 只在那台 Mac 上识别，不会传给苹果服务器，用完删除临时录音 |

The macOS channel works only for languages your Mac can recognize on its own. Chinese has been tested. Mixed Chinese and English is often inaccurate. macOS 渠道只支持 Mac 能在本机识别的语言，中文已经测试过，中英文混说常常不准。

**Build the macOS helper / 编译 macOS 小助手：** needs Apple's command line tools (`xcode-select --install`). Run these on the Mac that runs DSH. If you set `DSH_HOME`, use it instead of `~/.dsh`. Then restart DSH; on first use, allow speech recognition for **2Cmd Voice**. 需要先安装苹果命令行工具（`xcode-select --install`），并在运行 DSH 的 Mac 上执行下面的命令。如果设置了 `DSH_HOME`，用它代替 `~/.dsh`。完成后重启 DSH，第一次使用时允许 **2Cmd Voice** 使用语音识别。

```bash
git clone https://github.com/2cmddev/2Cmd.git
```

```bash
./2cmd/dsh/voice-helper/build.sh ~/.dsh/2cmd/voice
```

The helper you build is for **your own Mac only**. It is not signed or notarized for sharing. 自己编译的小助手**只适合在自己的 Mac 上使用**，没有用于分发的签名，也没有经过苹果公证，请不要发给别人。

## English

A full plugin that gives your AI agent a set of written rules. They are guidance, so the AI may not always follow them.

### What's different

- **Pick a mode without sending a message.** Your choice takes effect with your next message. Still stripes mean it is waiting, moving stripes mean it is active.
- **A sliding mode switch** with one color per mode, and a separate on/off button that restores your last mode.
- **One-line tooltips** on every button.
- **Buttons you choose, that never send.** Review and Audit put their command in the message box, so you can add what to look at before you send it. The three buttons before Board and Less can be Copy, 2Cmd review or audit, Claude Code's own `/code-review`, your own sentence, or hidden. Set them on the board's **Panel buttons** page: it makes a `/2cmd-buttons` command to paste into Claude Code, which goes to no AI and uses no tokens.
- **11 languages** for the panel and board.
- **The cache hit rate is always shown**, so you can see how many of your input tokens were read from cache. It covers the main chat only and does not measure 2Cmd's effect. The reuse rate, an estimate based on names, appears once the AI has reused at least one existing function.

| Mode | Command | What the AI does |
|---|---|---|
| **Hindsight** | `/2cmd lite` | Works as usual, then suggests improvements |
| **Reuse First** (default) | `/2cmd full` | Reuses existing code first and writes new code only when needed |
| **Pushback** | `/2cmd ultra` | Questions needless work before starting, then works as Reuse First. You decide what to cut. |
| **Scout** | `/2cmd scout` | For new features, pages and technology choices: shows up to 3 outside references, and builds after you choose. Needs web search: turn it on in your tool. Some tools charge for it. |
| **Off** | `/2cmd off` | Works as usual, without the rules, in this chat |

A mode picked in the panel takes effect with your next message. A typed command is sent and takes effect right away.

### Install

The panel needs **Claude Code 2.1.290 or later** and works best in the desktop app. The terminal version has no slider or animation and has not been fully tested. See [other tools](#other-tools--其他工具) for DeepSeek Harness, Pi and the rest.

This is a **full plugin, not an add-on**. Do not enable it together with ponytail, or the rules load twice: disable it first. Then run these two commands. Replace `en` with your [language code](#languages--语言):

```bash
claude plugin marketplace add 2cmddev/2Cmd
```

```bash
claude plugin install 2cmd@2cmd --config language=en
```

Fully quit and reopen Claude. The plugin and its commands are called `2cmd`.

**Update:**

```bash
claude plugin marketplace update 2cmd
```

```bash
claude plugin update 2cmd@2cmd
```

### Good to know

- The benchmark figures in this repository were measured on the original ponytail and **do not apply to 2Cmd**, which has not been benchmarked.
- Cost is Claude Code's estimate at API prices, not a bill.
- Board data stays on your computer unless you set up a webhook.
- The slider is sized for the desktop app's default font. It may be slightly off with other fonts or sizes.

## 中文

这是完整插件，给 AI 一套文字规则。规则不是强制限制，AI 不一定每次都会照做。

### 有什么不同

- **先换档，下句生效：** 点击档位不会自动发消息，选择会随你的下一条消息生效。斜纹静止表示等待生效，流动表示已生效。
- **滑动切换：** 四个档位四种颜色，“停用 / 启用”是独立开关，启用时恢复停用前的档位。
- **一句话说明：** 鼠标停在按钮上，就能看懂它的作用。
- **按钮自己选，点了不发送：** “审查”和“全审”会把命令放进输入框，你可以补充要查什么，再自己发送。看板和收起前面的三个按钮，可以设为复制、2Cmd 审查或全审、Claude Code 自带的 `/code-review`、自己写的一句话，也可以不显示。在看板的**面板按钮**页面设置，它会生成一条 `/2cmd-buttons` 命令，粘贴到 Claude Code 里发送即可，不会发给 AI，也不用 Token。
- **11 种语言：** 面板和看板都支持。
- **缓存命中率固定显示：** 看看输入的 Token 有多少来自缓存。它只算主对话，不代表 2Cmd 的效果。复用率按名称估算，AI 至少复用过一个现有函数时才显示。

| 档位 | 命令 | 作用 |
|---|---|---|
| **马后炮** | `/2cmd lite` | AI 执行完工作后，再提建议 |
| **不造车**（默认） | `/2cmd full` | 优先复用现成代码，必要时才会写新代码 |
| **唱反调** | `/2cmd ultra` | 开工前，先指出没必要的，其余同不造车。砍不砍由你决定 |
| **找对标** | `/2cmd scout` | 外部借鉴：做新功能、新页面或选技术前，最多列 3 个参考，你选好再开工。需要先在所用的工具里开启联网搜索，有些工具会另外收费 |
| **停用** | `/2cmd off` | 本对话停用规则，AI 照常写代码 |

在面板上选择档位，会随下一条消息生效；直接输入命令，会立即发送并生效。

### 安装

面板需要 **Claude Code 2.1.290 或更高版本**，推荐使用桌面端。终端版没有滑块和动画，还没有完整测试。DeepSeek Harness、Pi 等工具请看[其他工具](#other-tools--其他工具)。

这是**完整插件，不是附加组件**。请不要和 ponytail 同时启用，否则规则会重复加载，请先停用它。然后依次运行下面两条命令。简体中文用 `zh-Hans`，其他语言请换成[对应的代码](#languages--语言)：

```bash
claude plugin marketplace add 2cmddev/2Cmd
```

```bash
claude plugin install 2cmd@2cmd --config language=zh-Hans
```

最后完全退出 Claude 再打开。插件名和命令都是 `2cmd`。

**更新：**

```bash
claude plugin marketplace update 2cmd
```

```bash
claude plugin update 2cmd@2cmd
```

### 说明

- 仓库里的测试数据是在原版 ponytail 上测的，**不代表 2Cmd 的效果**。2Cmd 还没有做过同样的测试。
- 花费是 Claude Code 按 API 价格估算的金额，不是账单。
- 看板数据默认只保存在本机，只有你设置了 Webhook 才会发送到指定地址。
- 滑块按桌面端默认字体设计，换了字体或字号后可能会有一点偏差。

## License

[MIT](LICENSE). Copyright (c) 2026 DietrichGebert and 2Cmd contributors. 2Cmd is an independent product. Parts of its code come from [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) — thank you. 2Cmd 是独立的产品，部分代码来自 [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)，向原作者致谢。Benchmark figures in this repository were measured on the original project, not on 2Cmd.
