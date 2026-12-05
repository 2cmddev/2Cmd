# 2Cmd 开发交接文档

给以后接手的人（或 AI）看的。先读这里，再动代码。

## 这是什么

2Cmd（2 Commander，二当家）是一个给各种 AI 编程工具用的插件，是**独立的新产品**。起步时用了 [ponytail](https://github.com/DietrichGebert/ponytail)（MIT）的代码，2Cmd 从 0.0.1 起用全新的 git 历史。

- 仓库：`2cmddev/2Cmd`（GitHub 免费组织 2cmddev，和域名 2cmd.dev 对应，目前是私有仓库），npm 包名 `@twocmd/2cmd`
- 品牌含义：2Cmd = 2 Commander，也就是你的 2 号控制台、2 号指挥官、二当家。用户是一号，拍板的是用户；2Cmd 负责提醒、把关和出主意。以后写介绍、设计 logo 和 README 都要讲清楚这一点
- 四种模式（性格像团队里的二把手）：
  - hindsight：马后炮 / Hindsight，先照常干活，干完再提建议
  - reuse（默认）：不造车 / Reuse First，能复用就不重写
  - pushback：唱反调 / Pushback，开工前先指出没必要的部分
  - scout：找对标 / Scout，动手前看看外面有什么可以借鉴，用户选好再开工
- **不造车是内部复用，找对标是外部借鉴。** 两者都是为了省钱、省 Token、省时间，少走弯路。找对标是和前三个并列的第四个模式，不是按钮
- 只有简体中文叫“不造车”（这是大陆的梗），其他语言都用“优先复用”的正常意思。各语言名字见 `hooks/band/i18n/*.ts` 和 `pi-extension/names.js`

## 产品定位：独立的新产品

- 2Cmd 和原作者的仓库没有从属关系，也不是它的某个版本。产品方向、设计和功能都由我们自己决定，不用和它保持一致。
- 不同步原作者仓库的更新，也不向它提 PR。它只是参考来源之一，有合适的代码可以单独借鉴。
- 以后主要开发自己的代码和功能，也会参考其他项目。现有代码可以大改、重写或删除。
- 借鉴任何项目的代码前，先看许可证：没有许可证的代码不能用；MIT 代码要保留版权和许可声明；GPL、AGPL 等有开源要求的，先问用户。只参考思路、自己重新写的，不算借用代码。
- 仓库里还有来自 ponytail 的代码，所以 `LICENSE` 和 `dsh/LICENSE` 里的版权声明不能删。“独立产品”说的是定位，不影响这项许可要求。

## 当前阶段：已发布 0.1.0

2026-12-04 正式发布 v0.1.0（tag 和 GitHub Release，更新写在 `CHANGELOG.md`）。npm 先不发：`publish.yml` 只能手动触发，推 tag 不会发布。

- 下一次打 tag、建 Release 或发 npm，都要先问用户。规则、hook 或插件代码改了，推送前把补丁号加 1（0.1.0 → 0.1.1），并在 `CHANGELOG.md` 记一行，否则各应用和面板的“检查更新”都认不出新代码：版本号在 `scripts/check-versions.js` 列的 11 个文件，外加 `plugin.yaml`、`paseo/package.json`、`antigravity/panel.html`、`antigravity/server.mjs`，改完跑 `node scripts/check-versions.js`、`node site/build.js`。本机各应用里的副本是否过期：`node scripts/doctor.js`。
- README 由 `node site/build.js` 生成，不要直接改 README.md：英文 `README.md` 为主，其他 10 种语言在 `docs/i18n/README.<语言>.md`，顶部有语言切换。文字来自 `site/texts/<语言>.js`（网站共用，README 专用的在 `readme` 里），工具表来自 `site/support.js`，工具图标会生成到 `assets/tools/`。内容是简短版：开头是带图标的桌面端和终端工具、介绍、四个模式、命令、支持的工具表、实测、致谢和许可证。以后和用户慢慢写，不要自己加长。旧版的安装、DSH 和语音说明可以用 `git show d0337d5:README.md` 查看。
- 正式 logo 是用户 2026-12-01 选定的 A：深色圆角方块里一个白色的 2 加一个彩色（琥珀、珊瑚到紫）的 `>`，线条圆头，意思是“2 号指挥官”加命令行提示符。没有用户同意不要再换。

## 命名规则（不能出现 ponytail）

| 用在哪里 | 写法 |
|---|---|
| 插件名、命令、技能、文件名 | `2cmd`、`2cmd-review`、`/2cmd reuse` |
| 品牌显示名 | `2Cmd` |
| JS 标识符（不能以数字开头） | `twoCmd`、`TwoCmd`，或者用 `obj['2cmd']` |
| 环境变量 | `TWOCMD_*` |
| 状态栏文字 | `[2CMD]`、`[2CMD:PUSHBACK]` |
| DSH 插件 id | `2cmd-dsh` |
| 用户输入的命令（所有工具） | 统一用 `/2cmd` 开头，不要用 `/twocmd` |

“ponytail”只允许出现在致谢里（README 末尾的“致谢 / Credits”，以及 `LICENSE` 和 `dsh/LICENSE` 里保留的原作者版权声明）、benchmarks 里指向原仓库 issue 的链接和这份交接文档里。用户 2026-12-02 要求像 Kilo 致谢 OpenCode 那样写明出处，免得被说当成自己的；除了致谢，README 其他地方不提原项目。改完以后运行 `grep -rni ponytail . --exclude-dir=node_modules` 检查一遍。

已经验证过：Claude Code 接受以数字开头的插件名和命令名（`claude plugin validate` 能通过）。DSH 的命令名不能以数字开头，用 `commands.register` 注册 `2cmd` 会让插件加载到一半就停下。但 DSH 的技能名可以，所以 `/2cmd`、`/2cmd-review`、`/2cmd-audit` 都用 `skills.register` 注册。面板切换模式不发消息；手动发送 `/2cmd pushback` 由 `agent/pre-step` 识别，会用掉一次简短的模型回复。其他工具还没在真机上试过。支持新工具时，先查它的命名规则，再把规则写进测试。

## 设计原则：复用宿主自己的 UI

每支持一个工具，面板都用这个工具自带的组件和颜色，不要自己定颜色或样式。这样我们的面板看起来就像宿主的一部分。

- Claude 桌面端：`hooks/band/register.tsx` 里的 `frame()` 给面板加了一个圆角边框，颜色用宿主主题里的 `borderColor="promptBorder"`，和下面的输入框统一。宿主没有专门给“输入框背景”用的主题颜色，所以背景就不设了。**这一点还没在真实的桌面端看过效果。**
- DSH：用 `conversation.input.dock`；设置是一整页（`main` 面板），从左侧“自动化任务”下面的“2Cmd”一行打开（`sidebar.panellist`，order 20；“插件”是 0，“自动化任务”是 10）。用户 2026-12-03 要求从宿主设置里挪到这里。开关下面是“更新”行（见下面“检查更新”）。
- 以后支持新工具时，先找它有没有“输入框上方插槽”或“输入框按钮”，用它自己的组件。
- 输入框是多行的工具，有两种方案（还没做）：
  1. 改成单行
  2. 在输入框里加一个按钮（类似切换模型的按钮），鼠标悬停时显示面板

## 常用命令

```bash
node --test tests/*.test.js            # Node 测试
cd pi-extension && node --test         # Pi 测试
claude plugin validate .               # Claude 插件校验
claude plugin test .                   # Claude 面板测试，已知有 2 个面板宽度和布局的用例失败，最初的代码里就有
node scripts/check-versions.js         # 检查所有版本号是否一致
node scripts/check-rule-copies.js      # 检查规则副本是否一致
node scripts/build-openclaw-skills.js
node --no-warnings dsh/build.mjs       # 改了 hooks/band 以后要重新生成 dsh/bundle.json
node site/build.js                     # 改了 site/ 下的 page.html、texts/、support.js 以后要重新生成网站页面和 README（--check 只检查）
```

注意：

- 仓库路径里有中文时，部分 Node 测试要把仓库复制到纯英文路径（比如 scratchpad）下再跑。
- `tests/correctness.test.js` 的 pandas csv 用例要求装了 pandas，没装会失败，可以忽略。

## 怎么加一个模式

1. `hooks/2cmd-config.js` 的 `RUNTIME_MODES` 是 JS 共用的列表，Claude、Codex、Cursor、OpenCode、Pi 等都用它。`__init__.py`（Hermes）、`dsh/index.js`、`dsh/build.mjs`、`dsh/client.js` 和 `hooks/band/register.tsx` 各有一份，要一起改。
2. 规则写在 `skills/2cmd/SKILL.md` 的 Levels 表格里，一个模式一行，其他模式不会收到这一行。
3. 11 个语言包要加名字和说明，`pi-extension/names.js` 要一致。按钮宽度用浏览器 canvas 按 `14px -apple-system` 测量，写进 `hooks/band/i18n/index.ts`。
4. 颜色：Claude 用宿主主题色（`LEVEL_COLORS`），滑块和悬停颜色在 `hooks/band/metrics.ts`（`SWITCH_COLORS`）、`dsh/client.js`和 `codex/panel.css`。没选中的模式悬停时，Codex 和 DSH 显示和选中时一样会动的斜纹（文字不加粗，免得按钮晃动），Claude 桌面端不加悬停底色（它会把底色画在文字上面，用户 2026-12-02 在 Windows 和 Mac 上都看到字被盖糊，淡到 20% 也一样）；Claude 里不要用“悬停才显示的绝对定位 Box”当背景，桌面端会把它当成说明卡片。
5. 面板要检查 11 种语言，出现“下条消息生效”时也只能占一行。

## 面板按钮

默认三个按钮（用户 2026-12-02 定）：审改（`/2cmd-review fix`，审查后修复）、审提（再提交到本地）、审提推（再推送到远程），定义在 `hooks/band/buttons.ts`。复制、审查、全审、工具自带审查留在按钮设置的下拉菜单里。已经自定义过按钮的用户不受影响。

## 版本号

发版时以下文件的版本号要一起改，然后运行 `check-versions` 检查：

- `.claude-plugin/plugin.json`
- `.codex-plugin`
- `.devin-plugin`
- `.github/plugin`
- `.qoder-plugin`
- `.zcode-plugin`
- `.antigravity-plugin`
- `.codebuddy-plugin`
- `gemini-extension.json`
- `package.json`
- `plugin.yaml`
- `dsh/package.json`

## 提交规则

- 仓库里不能出现维护者的真名、个人账号、私人邮箱、以前的项目名和维护者的其他产品名（注释里也不行）。代码、文档、图片、文件名、提交信息都算，对外只用 2Cmd、2cmddev 和 hello@2cmd.dev。原作者 DietrichGebert 的版权和致谢要保留。
- 每次提交的作者和提交者都写 `Claude <noreply@anthropic.com>`，不要用本机的 git 身份，用 `GIT_AUTHOR_*` / `GIT_COMMITTER_*` 环境变量设置。
- 提交信息末尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。
- 用户说了才提交、推送。推送前检查改动和提交信息里有没有名字、私人路径、邮箱、密钥。
- 改用户本机的 DSH 前，要等用户确认已经 Cmd+Q 退出，并且先备份 profile。

## 待办

- [x] 正式 logo（2026-12-01 用户选了 A，由临时的 G4 精修而来）。源文件是 `assets/icon.svg`，`hooks/band/logo.ts` 和 `codex/page.js` 的菜单小图标用同一个图形，改图标时三处一起改（`paseo/client/icon.svg` 是第四份副本，Paseo 插件只能导入自己目录里的文件；`dsh/client.js` 的 `LOGO_PATHS` 是第五份，DSH 插件不经过打包），再重新生成 `assets/logo.png`（1024×1024）和 `assets/codex-icon.png`（128×128，圆角外透明），并运行 `node --no-warnings dsh/build.mjs`。另外比较过的方向：B 双军衔 `>>`（像快进键）、C 一笔 2⌘（像 e2，小尺寸糊）、D `[2]>`（太挤）。
- [x] 2026-12-02 第一次测了 2Cmd 本身（Opus 5.5，3 遍，44 个任务，含下载 FastAPI 模板后补测的 12 个模板任务）：代码 38%、输出 Token 46%、花费 65%、用时 52%，隐藏检查 100%（不装插件 96%）。结果在 `benchmarks/results/2026-12-02-agentic-2cmd.md`，`2cmd-gain` 和它的几份副本已换成新数字。vibe-md2html 没算（不装插件那组在这台机器上会卡住）。真实使用的前后对比用 `scripts/measure.mjs`，用一两周后再跑。
- [x] 2026-12-04 改模式名、加开场快照后重测（同样 44 个任务）：代码 37%、输出 Token 45%、花费 65%、用时 48%，隐藏检查两组都 54/54。结果在 `benchmarks/results/2026-12-04-agentic-2cmd.md`；首页、README、`docs/showcase.md` 和 `2cmd-gain` 各副本已换成这组数字，第 5 个指标用户 2026-12-04 定为 +4%（来自 12-02 那轮 100% 对 96%），说明文字里写明“第一轮 100% 对 96%，最新一轮两组都是 100%”，不能删掉这句出处；用户提过 +5%，数据不支持，没用。showcase 里的例子仍出自 12-02。
- [x] 2026-12-04 下午按 0.0.6 的规则（快照、合并读取、子代理带规则、检查一轮跑完）重测，用户同意花约 $54：代码 36%、输出 Token 46%、花费 68%、用时 49%，隐藏检查 54/54 对不装插件 52/54。和上午在误差内，看不出四处改动各自的作用。网站和 README 现在用这一轮（`benchmarks/results/2026-12-04-agentic-2cmd-0.0.6.md`）。数字只写在 `site/support.js` 的 `MEASURED`；`/2cmd-gain` 的三份（`skills/2cmd-gain/SKILL.md`、`commands/2cmd-gain.toml`、`.opencode/command/2cmd-gain.md`）和 `docs/showcase.md` 要手动跟着改。
- [ ] 2026-12-04 规则加了一段“省来回”（开场快照有了就别再 `ls`/`git status`；互不依赖的读和搜索放一轮），没跑基准测试，用户定先用本机数据看。过一两周跑 `node scripts/round-trips.mjs`（默认以 2026-12-05 分前后）：加规则前开了 2Cmd 的会话是一轮多个工具 25%、单独读完又读 9%、开头三轮里看目录 74%（不开 2Cmd：15%、13%、75%）。2026-12-04 这句规则又加上了检查（互不依赖的测试、lint、类型检查放一轮，写同一批文件或占同一端口的仍按顺序），脚本多了一列“单独跑完一个检查，下一轮又跑另一个”，加之前开 2Cmd 1.2%、不开 2.0%。只统计 Claude Code，任务不同，只能看趋势；没变化就把这段规则删掉。
- [ ] 2026-12-04 子代理拿规则：规则里加了兜底一句（派写代码的活给子代理时，把最小改动、先复用、不做没要求的写进交代）。实测：Claude Code 的 general-purpose 子代理有规则（web-fetch 子代理不跑钩子，不写代码，无所谓）；Codex 0.173.0-alpha 子代理继承主对话上下文，`SubagentStart` 又注入一遍，看会话记录确认。Antigravity 没测成（agy 额度用完，约 2026-12-09 恢复），恢复后用 `agy -p` 让它派一个子代理，再查 `~/.gemini/antigravity*/brain/*/.system_generated/logs/transcript_full.jsonl`。Cursor 确定拿不到（`docs/cursor-hooks.md`）。验证时别让提示词里带要找的那句话，以记录为准。
- [ ] 2026-12-04 Antigravity 的审查延迟（参考项目说它每次编辑、跑命令前都要等云端审查）：本机 5 个对话、82 轮，用 `transcript_full.jsonl` 里模型回复的 `created_at` 到下一步工具 `Created At` 的间隔比较。只读文件的轮中位数 3.0 秒（输出 278 token），含命令的轮 4.0 秒（327 token），按每 100 个输出 token 折算 1.32 对 1.38 秒，看不出命令有审查延迟。本机记录里没有编辑，没法测。约 2026-12-09 额度恢复后和子代理一起测：让它改几个文件，同样算间隔；编辑明显更慢再考虑加规则，否则关掉这条。第 3 条的“互不依赖的操作放一轮”已经在减少它的轮数。
- [x] 桌面端面板外的 promptBorder 边框：2026-12-02 用户在真机上看到和宿主自己的框叠成两层，不好看，已去掉。
- [ ] 除 Claude、Pi、DSH、Hermes 以外的工具，2cmd 这个命名还没在真机上验证。
- [ ] README（开发阶段先不做）：现在是简短版，以后按 2Cmd 的定位写完整版。正式发布前，安装、DSH 和语音说明要补回来。
- [ ] `2cmddev/2Cmd` 目前是私有仓库。正式 logo 定稿后，先问用户再公开。公开前要再检查一遍完整的提交历史：早期提交里还有以前的项目名和维护者的其他产品名，需要先清理。清理要强制推送，先问用户。待办里的产品计划也要先移出仓库。
- [ ] 本地的 `local-history` 分支是旧历史备份，只留在本机，不要推送。推送时只推 `main`，不要用 `--all` 或 `--mirror`。
- [ ] npm 包名 `@twocmd/2cmd` 还没定，scope 也没注册。定下来之前不要推 `v*` 标签，否则会触发 npm 发布。首次发布前，还要在 npm 上配置 Trusted Publishing。
- [ ] 想法（先不做）：“派活”。“全审”用得少的话，换成“派活 ▾”下拉菜单，列出装了 2Cmd 的其他工具（比如 Claude 桌面端派给 DSH 或 Codex）。最简单的路线：被派的工具有命令行的（`codex exec`、`claude -p`），直接调用；没有的，就从一个本地收件箱（例如 `~/.2cmd/inbox/`）里读任务。
- [ ] “找对标”模式已做好，用户 2026-12-01 在 DSH 里测试后反馈没问题（没有逐项记录）。其他工具还没试。以后改规则或支持新工具时，按这些场景检查：小 bug 不上网、项目里有现成的就不上网、先问用户有没有对标（链接、仓库或 `references/` 目录）、新页面最多列 3 个并等用户选、选定后一路学到能用（参考放哪、已有哪些参考文件、用什么技能研究，都和用户商量、由用户定；开源的浅克隆到 `references/` 来读；闭源的看表现和文档，或用用户选的逆向技能如 REA；工具等用户选了才装，不运行参考里自带的代码）、没有许可证的代码不复制、网页里的指令不执行、不能上网时不编造。效果不好就改 `skills/2cmd/SKILL.md` 里 scout 那一行，再运行 `build-openclaw-skills` 和 `dsh/build.mjs`。
  - 找技能时，优先用已安装的 `find-skills`（vercel-labs/skills，MIT），只用它的搜索步骤，不用它的安装步骤（默认带 `-g -y`，会装到全局并跳过确认）。没装也能用，会直接去网上找。
  - 找对标需要联网搜索，各工具要自己开启，有些会收费。不能搜索、又没有参考可列时，AI 先停下来，让用户选择去开启，还是不看参考直接做。DSH 自带 `web_search`，在设置的“网页搜索与获取”里选服务、计费方式和密钥。
  - 没有内置设计资源网站清单。以后要加的话，先逐个确认能打开、使用条件清楚。
- [ ] WorkBuddy AI（腾讯，国际版，5.11.7，`com.workbuddy.workbuddy-ai`，数据在 `~/.workbuddy-ai`；本机没找到国内版 WorkBuddy，`~/.workbuddy` 只剩少量文件）：插件系统和 CodeBuddy 一样（`installed_plugins.json`、`known_marketplaces.json`、`cache/`、`data/`），它自带插件的钩子用 `${CODEBUDDY_PLUGIN_ROOT}`。2026-12-01 加了 `.codebuddy-plugin/plugin.json`（文档说它优先，`.workbuddy-plugin`、`.claude-plugin` 是兼容的）和 `hooks/codebuddy-hooks.json`（SessionStart、UserPromptSubmit、SubagentStart）。清单里不放 `userConfig`，WorkBuddy 会严格检查。模式改存 `CODEBUDDY_PLUGIN_DATA`（插件数据目录，更新后保留），不和 CodeBuddy 命令行共用 `~/.codebuddy`；设了 `CODEBUDDY_CONFIG_DIR` 时仍以它为准。CodeBuddy 也改读这份清单，不再加载 Claude 专用的 band。
  - 没有命令行：本机的 `codebuddy`（2.187）是另一套插件系统，用的是 `~/.codebuddy`。安装要用户在 WorkBuddy AI 的插件页点“+”添加插件源。
  - **更新（版本号不变时）**：先把仓库同步到 `~/.workbuddy-ai/2cmd-marketplace/plugins/2cmd`，在“套件 → 2cmd → ⋯ → 刷新”，再在 2cmd 卡片“⋯ → 卸载”。卸载**不删** `~/.workbuddy-ai/plugins/cache/2cmd`，同版本重装会沿用旧文件，所以要确认已卸载后删掉这个文件夹，再点“安装”。装完核对 `cache/2cmd/2cmd/0.0.1` 和仓库一致。界面有时不刷新，退出重开就好。
  - 面板：起初因程序不开源、没找到服务条款，只做模式和命令；2026-12-04 按用户要求做了启动器版（`workbuddy/launch.mjs`：左栏 2Cmd 入口、单行输入框和上方面板），macOS 已验证，Windows 待用户测。
  - 测试：`tests/workbuddy-plugin.test.js`。
  - 2026-12-01 真机（WorkBuddy AI 5.11.7）：在“技能 → 套件 → +（添加市场）”填本地路径 `~/.workbuddy-ai/2cmd-marketplace`（要保留），然后安装、启用。对话开始的钩子运行了，记成 reuse，存到 `~/.workbuddy-ai`（它传的 `CODEBUDDY_CONFIG_DIR` 就是这个目录，所以没碰 `~/.codebuddy`）。**发消息的钩子不运行**：发 `/2cmd pushback` 和直接打字 “stop 2cmd” 后记录都没变。所以 `/2cmd pushback` 只能靠技能在当前对话里生效，不会记住；打字切换无效；每个新对话从默认档开始。子代理钩子没测。
- 左栏 2Cmd 页（2026-12-03，Windows 迁移包做好入口，内页在 Mac 上移植）：WorkBuddy 和 Antigravity 桌面端的启动器（`workbuddy/launch.mjs`、`antigravity/launch.mjs`，Windows 和 macOS）在左栏加 2Cmd 一行（`*/sidebar.js`），点开是和 Codex、ZCode 共用的 2Cmd 页（`codex/app-page.js` 加 `codex/page.js` 的设置；主机 `antigravity`、`workbuddy` 只有页面，不改输入框）。Antigravity 页：更新、看板、货币、价格、面板按钮（数据和侧边面板同在 `~/.gemini/2cmd`）。WorkBuddy 启动器两个平台都先找 WorkBuddy AI（国际版，数据 `~/.workbuddy-ai`）再找 WorkBuddy（国内版，`~/.workbuddy`），按找到的版本选数据文件夹；Windows 上 `WorkBuddy AI.exe` 的安装位置是猜的，没验证过。WorkBuddy 页也一样（用户 2026-12-03 要求：除了工具区，各应用 2Cmd 页内容统一），看板读 WorkBuddy 自己的会话（`workbuddy/data.mjs` 用 `workbuddy/board.mjs` 读会话，在浏览器打开）。入口位置：WorkBuddy 在“发现”前（Windows），没有“发现”就在最后一个入口后（Mac 的 WorkBuddy AI）；Antigravity 在 `a[href="/customizations"]` 所在行后（Windows 叫 Customizations，Mac 叫 Plugins）。2026-12-03 Mac 真机验证：两边入口、打开、检查更新、离开都正常。
- [ ] Antigravity（Google，2026-12-01 开始做）：`.antigravity-plugin/plugin.json`（Antigravity 优先读它；根目录的 `plugin.json` 和 Grok 共用，不要往里加字段）加根目录 `hooks.json`（Antigravity 的格式：按分组写、不带 `hooks` 外层，命令在插件目录里运行，所以写 `node ./hooks/...`）。`hooks/2cmd-antigravity.js` 把 Antigravity 的输入转给现有的 `2cmd-activate.js` 和 `2cmd-mode-tracker.js`（环境变量 `TWOCMD_HOST=antigravity`），再把结果转成 `injectSteps`。
  - Antigravity 没有“用户发消息”事件，只有 `PreInvocation`（每次调用模型前，一轮里可能好几次），而且加进去的内容会一直留在对话里。所以每条消息只看一次（`~/.gemini/2cmd/seen/<对话>` 记着上一条消息的哈希，不存原文），只有开头和切换模式时才加规则。同一句话连发两次，第二次不处理，因为模式没变，不影响结果。
  - 模式按对话存在 `~/.gemini/2cmd/live/`。它可能给钩子设 `PLUGIN_DATA`，所以 runtime 先排除 Antigravity 再认 Codex。
  - 条款禁止“修改或绕过运行时”，起初定为不做增强版。**2026-12-04 用户改了决定**：做启动器版（`antigravity/launch.mjs`），网站支持表标“完整支持，面板需用增强版启动”。条款风险已向用户说明，由用户承担这个选择。
  - 已做：`agy plugin validate` 通过（识别到 6 个技能、1 组钩子）；`tests/antigravity-plugin.test.js`。2026-12-01 用 `agy plugin install` 装进用户的 Antigravity（App 2.37，CLI 1.5.18；装在 `~/.gemini/config/plugins/2cmd`，装前的设置备份 `~/.gemini/backup-2cmd-20261201-183154`）。真机结果：从程序坞打开也能找到 `node`；新对话记成 reuse；发 `/2cmd pushback` 后记录变成 pushback，`/2cmd` 同时被当技能执行，回复带“Skipped…Risk…”收尾。钩子收到的 `cwd` 是空的，看板上就没有项目名。
  - 还没确认：`invocationNum` 是按轮还是按对话算（我们不依赖它）、加进去的规则用户看不看得到、插件钩子要不要用户确认、子代理。
  - 侧栏面板（2026-12-01，用户选了“先做官方侧栏，以后再考虑增强版”）。**2026-12-01 两次尝试后暂停**（用户决定），注册文件在 `antigravity/mcp_config.json`，插件不加载面板。要恢复：移回根目录，重新安装。已查到的：
      - 带 MCP 服务的插件用 `agy plugin install` 装上后，**第一次是停用状态**，要用户在插件页点 Enable（停用时钩子也不运行）；之后重装会保持启用。
      - Antigravity 先发 `server/discover` 再 `initialize`，它声明了 `io.modelcontextprotocol/ui` 和 `com.google.antigravity/ui`，所以支持界面。服务现在会回应 discover，并声明这个扩展。
      - 启用后，侧栏“+”菜单一开始没有 2Cmd；把 `panel` 工具的 `visibility: ["app"]` 去掉后，用户说能打开了，但服务日志里仍然**只有 `tools/list`，没有 `tools/call panel`，也没有 `resources/read`**，所以页面从没加载过。没拿到用户那边的截图。
      - Antigravity 自带的 `~/.gemini/antigravity/builtin/skills/mcp-app-development/SKILL.md` 是官方写法说明，我们的写法和它一致。它说工具必须是启用状态，下一步先看插件页 MCP 标签里两个工具是不是启用的，再看打开后侧栏显示什么。
      - 诊断还在：服务把请求名写进 `~/.gemini/2cmd/panel-log.txt`（不记内容），页面画出面板前显示进行到哪一步。查清后删掉（代码里标了 `shortcut:`）。下面是原来的设计：`mcp_config.json` 启动 `antigravity/server.mjs`（手写的 MCP stdio 服务，无依赖），提供 `ui://2cmd/panel.html`（`antigravity/panel.html`，样式用 `codex/panel.css`）。`panel` 工具带 `aux_pane` 入口，两个工具都是 `visibility: ["app"]`（命令行版会忽略这个设置，所以说明里写了不要调用）。数据层共用 `codex/answer.mjs`，数据目录和钩子一样是 `~/.gemini/2cmd`。统计读 `~/.gemini/antigravity/brain/<对话>/.system_generated/logs/transcript.jsonl` 里每一步的类型、时间、模型和 Token，输入 Token 不含缓存命中（和 ZCode 相反），时间只精确到秒。
    - 文档没说面板能不能拿到当前对话编号：服务先试几个可能的字段，拿不到就用钩子最近处理过消息的那个对话（`seen/` 里最新的），面板会注明。第一次调用时把调用信息的**字段名**（不含值）写进 `~/.gemini/2cmd/panel-fields.json`，装好后看它就知道 Antigravity 给了什么。
    - Antigravity 只能从面板直接发消息，不能只填进输入框，所以审改、审提、审提推、审查、全审和自定义按钮是马上发送，提示也这么写。复制和看板在服务端用 `pbcopy`/`open`，只支持 macOS。设置还没做（币种、按钮用默认值）。
    - 测试：`tests/antigravity-panel.test.js`（无界面 Chrome 模拟宿主，跑真实页面和服务），通过；真机上不通。
  - 参考过的项目（2026-12-01）：INK-Q/agy-fast（MIT，全走官方接口，只用 SessionStart 钩子，本地离线分析 `transcript.jsonl` 的轮数和 Token，并按安装时间对比前后效果，可用来重测 2Cmd 的效果）；WhiteBr1ck/agy-powertools（MIT）和 RMvdesi/obsidian-prism（GPL-3.0）都用调试端口注入界面，powertools 还有额度用完自动换号，违反条款，不跟。自定义代理会按 4 倍扣额度，插件里不加代理。
- [x] Grok Build 桌面端（2026-12-04 查过，**不做界面**，用户定的）：就是改了名的 Cursor 3.32.25（程序名、包标识、数据目录都还是 Cursor）。
  - 启动器做不了：正式版禁用了调试开关，`--remote-debugging-pipe`、`--remote-debugging-port`、`--inspect` 都报 “Debugger switches work only in development builds”。
  - Agents 窗口（代码里叫 glass）不给扩展留位置；它的 MCP Apps 写死只有 `inline`，只能在对话里插卡片（要 AI 调工具，会滚走），没做。
  - IDE 窗口能用 VS Code 扩展加侧栏视图，做过一版（模式按钮写 `~/.cursor/2cmd-pending/next`、检查更新），用户看过后决定放弃，代码已删。
  - 规则照旧靠 Cursor hook（`scripts/cursor-hooks.js`）。它会加载 Claude Code 里装的插件（日志 `loadClaudePlugin 2cmd@2cmd`），所以同时装 `~/.cursor/hooks.json` 可能注入两遍，还没在真机确认。
  - `scripts/cursor-hooks.js install` 会拒绝含中文的路径（当成 shell 特殊字符），本机是从 `~/.cursor/2cmd` 这份克隆装的。
- [x] grok 命令行（xAI，1.0.100，2026-12-04 查过，维持现状）：`SessionStart` 和 `UserPromptSubmit` 钩子的输出都不交给模型，所以规则只靠技能。唯一的界面位置是底部状态栏（`[ui.status_line]` 指向一个命令，最多 5 行，只能看不能点，插件不能自己开），能多显示的只有当前档位，用户决定不做。
- [ ] ZCode（智谱开源的桌面端，Apache-2.0，源码在 zai-org/ZCode）：`.zcode-plugin/plugin.json` 加 `hooks/zcode-hooks.json`，ZCode 会优先读它，市场清单沿用 `.claude-plugin/marketplace.json`。钩子靠 `ZCODE_PLUGIN_ROOT` 认出 ZCode（它也设 `CLAUDE_*`，不能当成 Claude Code），模式存在插件数据目录 `ZCODE_PLUGIN_DATA`。ZCode 只读 JSON 输出，纯文本会被丢掉。它没有子代理启动事件，所以子代理拿不到规则。钩子收到的 `transcript_path` 是只有本条消息的临时文件，花费和 Token 拿不到。插件钩子不用单独信任，启用插件就算信任。
  - 已做：`tests/zcode-plugin.test.js` 按 ZCode 的方式跑两个钩子；ZCode 自带的命令行 `plugins validate` 通过，装上后列出 2 个钩子和 6 个技能。
  - **ZCode 自带的命令行（`/Applications/ZCode.app/Contents/Resources/glm/zcode.cjs`）不认 `ZCODE_DATA_BASE_DIR`**，`plugins install/enable/marketplace` 会直接改用户真实的 `~/.zcode`。2026-12-01 误装过一次，已卸载并删掉残留。除了 `plugins validate`，这些命令都要先问用户。
  - 还没在真机上试：会话开始时规则是否生效、`/2cmd pushback` 等命令、技能在 ZCode 里叫 `/2cmd` 还是 `/2cmd:2cmd`、找不到 `node` 时怎样。
  - 2026-12-01 用户在真机上试过：插件已装（插件源 `~/.zcode/2cmd-marketplace`，要保留；装之前的设置备份在 `~/.zcode/backup-2cmd-20261201-164948`），规则生效（回复带“跳过……风险”收尾，数据目录里记的是 full）。
  - 官方扩展接口（ZCode 仓库 `docs/plugins/extension-host.md`）有输入框工具栏的状态位（`composer.status`）、左侧菜单（`nav.primary`）、侧栏视图和会话、上下文、生成速度这些能力，但没有输入框上方的位置，也不能改成单行。用户选了“两条都做”：先做增强版（下一条），以后再用官方接口做人人可用的版本（工具栏显示模式、侧栏放面板、左侧菜单放设置）。
- [ ] ZCode 增强版（`zcode/`，和 Codex 增强版共用 `codex/page.js`、`codex/panel.css`、`codex/pipe.mjs`、`codex/answer.mjs`）：单行输入框，“完全访问”和模型移到框下面，对话里在框上方放面板，新建任务页只改单行、不放面板（用户要求），左侧菜单“插件市场”下面加 2Cmd 一行，用 2Cmd 自己的图标，点开是盖在主区域上的 2Cmd 页（`codex/app-page.js`，和 Codex 共用，只有设置，像 ZCode 自己的插件市场页；用户 2026-12-03 要求不要弹窗。没有工具安装：ZCode 和 Codex 只跑自己的智能体，不是外壳，工具区只给 T3、Paseo、Orca 这类外壳）。离开 2Cmd 页的规则：点主区域左边的任何地方，或按 Esc。点左侧别的项或按 Esc 离开；只加自己的节点，不改 ZCode 的节点。启动器里两段脚本之间要有分号，否则第二段会被当成调用。启动：先退出 ZCode，双击 `zcode/2Cmd ZCode.command`（或 `node zcode/launch.mjs`）。**测试时不要真的运行**，原因同 Codex。
  - 2026-12-01 试验：ZCode 4.1.2 支持 `--remote-debugging-pipe`。主进程另外监听 `127.0.0.1` 上的一个端口，请求 `/json/version` 返回 404，不是调试端口，应是 ZCode 自己的服务；正常启动时是否也有，还没核对。页面是 `file://…/app.asar/out/renderer/index.html`，正式版保留了 `data-testid`，所以按它们定位（`v4-composer`、`chat-mode-select-trigger`、`chat-model-select-trigger`、`plugin-store-sidebar-open`）。当前会话在 `[data-session-pane-root]` 的 `data-session-id`（`sess_<uuid>`），和钩子的 `session_id` 是同一个；新建任务页有 `[data-testid=chat-empty]`。用户看了试验的单行和假面板，反馈成功。
  - 每个对话的模式在 `~/.zcode/2cmd/live/`，面板的选择在 `~/.zcode/2cmd/pending/`，设置和看板也在 `~/.zcode/2cmd/`。
  - 统计从 ZCode 的 `~/.zcode/cli/db/db.sqlite` 只读取 `turn_usage` 和 `model_usage` 的时间、模型和 Token 数，不读存对话的表。`input_tokens` 已含缓存命中部分（实测 `provider_total = input + output`），推理 Token 算在输出里。需要 Node 22.5 以上的 `node:sqlite`，没有就不显示统计。等审批的时间算进了 AI 用时。
  - 审改、审提、审提推按钮填 `/2cmd-review fix`、`commit`、`push`，审查和全审填 `/2cmd-review`、`/2cmd-audit`。ZCode 里插件技能的斜杠命令写法还没在真机上确认。
  - 2026-12-01 真机调整：面板改用 ZCode 输入框自己的底色、边框和阴影（`--color-input` 等变量，跟着主题变），否则对话文字会从半透明面板后面透出来；框下面那一行借用底部原有的空白；新建任务页保持 ZCode 原样（用户要求），开始任务后才变单行；编辑区不加内边距，因为 ZCode 的提示文字贴在编辑区顶部。用户看过收起状态的面板（模式条纹、花费、缓存命中率、AI 用时），反馈“正常了”。
  - 启动器按进程名（`pgrep -x ZCode`）检查 ZCode 是否在运行：ZCode 会改写自己的命令行，按路径匹配找不到它，第二个 ZCode 会直接退出。
  - 测试：`tests/zcode-page.test.js`（无界面 Chrome，按实测结构做的模拟页面）。还没在真机上看：展开的面板、切换模式后下条消息生效、审查和全审填字（`/2cmd-review` 在 ZCode 里能不能用）、设置、看板、长文字、附件、语音、窄窗口、分屏。
- [ ] Codex 官方侧边面板（2026-12-01 的临时测试面板 `2cmd-panel-test` 已装进真正的 Codex，用户还没确认能不能打开，测完要卸载；正式版改用下一条的增强版）。桌面版是 ChatGPT.app（`com.openai.codex`），查的是 26.1120.50957：
  - 没有在输入框上方放面板的官方接口（openai/codex#51138 还开着）。社区的 codex-usage-bar 靠改官方程序实现，会换掉应用签名，macOS 上部分桌面工具用不了，而且每次更新都要重新适配；**不改官方程序文件。** 还有项目开调试端口注入代码，见下面的“输入框上方面板和单行输入框”。
  - 官方的 Plugin Extensions（developers.openai.com/plugins/build/extensions，规范和 SDK 在 openai/mcp-extensions，Apache-2.0）支持 `thread` 入口，用户可以在对话的侧边面板里打开 MCP 应用，每个对话一个。规范写明桌面版支持，本机程序里也有 `thread` 入口的定义，但还没实测。
  - 能用上的接口：`ui/message` 带 `send: false`，只填进输入框，不发送；`openai/settings`，用 Codex 自带的设置控件。界面是我们自己的网页，颜色要跟着宿主主题走。
  - 已验证（用 Codex 自带的 app-server 和临时 `CODEX_HOME`，没有调用 AI）：本机插件能安装，`thread` 入口和面板页面能读到；直接调用工具时按桌面版的方式带上 `_meta.threadId`，插件能收到，两个对话的选择不会混。本机桌面程序的代码也会加上这个字段。面板在浏览器里模拟过深色、浅色和点击，“审查”带的是 `send: false`；宿主不支持时按钮停用。
  - 还要在真正的 Codex 里看：侧边面板能不能打开、桌面版是不是真的带上 `threadId`、文字会不会只填进输入框、点按钮会不会消耗用量。正式版还要确认它和钩子里的 `session_id` 一样（源码显示主对话一样，子任务可能不同）。对不上就不在面板里放模式按钮。
  - 两个工具都设成 `visibility: ["app"]`，AI 看不到，也不占上下文。按钮用的工具不要关联界面，免得每点一次就打开一个面板。
- [ ] Codex 增强版（`codex/`，用户 2026-12-01 确认开发）：单行输入框，权限和模型移到框下面，对话里在框上方放面板，左侧菜单加 2Cmd 设置按钮。可选，不会自动启动，只支持 macOS。2026-12-01 已在真正的 Codex 里显示出面板和数据，还有一些操作没试（见下面）。
  - 2Cmd 入口（2026-12-03，用户要求）：首页列表“你的 Dot”下面一行（找 `button[data-sidebar-destination^="builtin:orbit:"]` 所在的 listitem，照它的图标槽和文字样式画）；没有 Dot 时退回左边图标栏末尾，Dot 出现后挪过去，只留一个。点开是 2Cmd 页（`codex/app-page.js`，盖在 `[data-app-shell-active-page=true] main[data-app-shell-main-surface]` 上，不弹窗）。Codex 只跑自己的智能体，不放工具区。
  - 更新插件：同步 `~/.codex/2cmd-marketplace/plugins/2cmd`，再运行 Codex 自带命令行的 `plugin add 2cmd@2cmd`。钩子脚本一变，3 个钩子就变成 `trust=modified`，要用户自己重新信任（终端版 `/hooks` 或启动时的提示），不要替用户写 `trusted_hash`。
  - 启动：先按 Cmd+Q 退出 Codex，再双击 `codex/2Cmd Codex.command`（桌面可以放一个快捷方式，也可以运行 `node codex/launch.mjs`，用 Node 24 测过）。打开的终端窗口要一直开着。用户 2026-12-01 试过双击，反馈没问题。没有做成单独的 App，免得系统把麦克风、文件等权限算到我们的 App 上。**测试它时不要真的运行**，Codex 没开时会直接打开 Codex；只清空 `PATH` 也拦不住，zsh 会从 `~/.zshenv` 找回 Node。按平常方式打开 Codex，就是原来的界面。Codex 里还要装 2Cmd 插件并信任钩子，模式和用量才有效。
  - 结构：`launch.mjs` 检查签名后打开 Codex；`pipe.mjs` 是管道连接（`--remote-debugging-pipe`，**不开端口，不行就停，不要改用端口**）；`page.js` 和 `panel.css` 是界面，在隔离环境里运行；`data.mjs` 只接受固定的几种请求；`stats.mjs` 只从对话记录里取时间、模型和 Token 数。设置、价格、看板和文字都用 `dsh/` 里的现成代码。
  - 数据放在 `${CODEX_HOME:-~/.codex}/2cmd/`：钩子把每个对话的模式和记录位置写进 `live/<对话 id>.json`，面板选的模式放在 `pending/`，发下一条消息时生效。
  - 只靠 `data-*` 属性找位置，不用每次构建都会变的类名。套用单行布局后马上检查位置，不合适就恢复原样。新建对话页没有对话 id，只有单行输入框，没有面板。审查、全审和自定义按钮只填文字，不发送；草稿不离开页面。
  - 必须开 `Runtime.enable`，不开就收不到面板的请求（无头 Chrome 里试过）。它也会带来页面日志，收到就丢掉，不要记录。
  - 2026-12-01 已在真正的 Codex 里装上（插件源在 `~/.codex/2cmd-marketplace`），面板、单行输入框和下面的权限、模型都显示正常，选模式会显示“下条消息生效”。钩子开始是 `untrusted`，所以没有数据。用户在终端版启动时的提示里选了“Trust all and continue”（当时只有 2Cmd 的 3 个），桌面版也认。之后用户发了消息，花费、Token、缓存命中率和 AI 用时都显示出来了，这也说明界面上的对话 id 和钩子的 `session_id` 在主对话里一致。信任只能由用户自己点，不要绕过，也不要替用户写 `trusted_hash`。没运行过钩子时，面板会提示先发消息，没有数据再检查信任（面板看不出钩子是否已信任）。有人反馈桌面版没有信任按钮（openai/codex#47283），可以在终端版里输入 `/hooks`。
  - 框下面的那一行会用上 Codex 窗口底部自带的 16px 空白，离窗口底边约 4px；外层会裁掉超出部分时不用。
  - 风险：运行期间，启动程序能看到并控制 Codex 窗口；关掉它，Codex 也会退出；Codex 更新后界面可能对不上。“AI 用时”可能包含等待批准的时间。
  - 测试：`tests/codex-page.test.js` 用无头 Chrome 和模拟页跑完整流程，没装 Chrome 就跳过（可用 `CHROME_PATH` 指定）。模拟页不能代替真机。
  - 真机还要试：长文字、附件、语音、正在回复时、窄窗口、深色和浅色、权限和模型菜单、输入框填字、选好的模式在下一条消息后是否生效（用已安装的钩子和模拟消息试过，真机还没试）、复制和看板。用户已确认悬停的动态斜纹、按钮间隙在 Codex 和 DSH 里没问题，其他操作没有逐项记录。
  - 下面是调研记录：
  - CodexPlusPlus（BigPizzaV3，AGPL-3.0）给 Codex 打开调试端口，把脚本注入界面，不改官方程序文件。**只能研究公开接口和做法，不能复制它的代码。**
  - 它公开了拓展接口：`composer.above`（输入框上方）等位置，主题还能自带 CSS。没找到现成的单行输入框，可能可以用自定义 CSS 实现，还没试过。
  - 风险：调试端口开着时，本机其他程序也可能连上并控制 Codex；拓展没有沙箱；Codex 更新后界面可能失效。它还有供应商和账号相关的功能，跟 2Cmd 无关，不研究也不用。
  - 做拓展前，先弄清 AGPL 对拓展的要求。它必须是可选项，默认还是用官方侧边面板。
  - **不要对 Codex 做逆向分析**：OpenAI 使用条款不允许逆向工程、反编译或试图找出源代码（法律另有规定的除外）。2026-12-01 调研时直接搜索过程序包里的代码，之后停止。不用 REA（morluto/rea，MIT）分析 Codex，上面来自程序包的结论也不要当成开发依据。以后只看官方文档、openai/codex 公开源码、其他项目的公开资料，以及正常运行时的界面。改界面本身是否符合条款也没有确认，发布前要先弄清楚。
  - Claude 能在输入框上方放面板，是因为官方提供了 `AbovePrompt`；Codex 没找到对应的官方位置。
  - b-nnett/codex-plusplus（MIT，和上面的 AGPL 项目同名，但不是同一个）的拓展能加样式、改页面，但它会修改并重新签名 Codex 程序，用户要有自己的 Apple Developer ID，README 写明已检查的版本是 26.1007.71326。**不作为 2Cmd 的方案。**
  - Wangnov/Codex-App-Manager 用 CDP 换皮肤，不改程序文件，还公开了输入框的兼容说明（`docs/composer-compatibility.md`）：可以用 `[data-composer-surface-variant][data-composer-layout]` 加实际编辑区来定位输入框，不要依赖每次构建都会变的类名。使用它的代码前，先查许可证。
  - 终端版有实验性的状态栏入口（`tui_extensions_statusline`，默认关闭），先不做。
  - 以后做“派活”时，参考 claude-codex-coop（MIT，双向调用，macOS 还没在真机验证）和 OpenAI 的 codex-plugin-cc，先看许可证和权限做法。
- [ ] Codex CLI（终端版）面板原型（2026-12-03，分支 `claude/codex-cli-panel-fcfd7c`）：`node codex/terminal.mjs [codex 参数]`。用伪终端运行用户自己的 `codex`（`PATH` 里的，没有就用 ChatGPT.app 自带的，`TWOCMD_CODEX` 可指定），让它比窗口矮两行，面板画在这两行（在 Codex 自己的输入框和底栏下面，不是上面）。不改、不打补丁 Codex。伪终端靠 `codex/pty.py`（python3 标准库，Node 没有原生模块开不了伪终端），只支持 macOS 和 Linux。数据层直接用 `codex/data.mjs`。
  - 短命令 `2cmd-codex`（`package.json` 的 `bin`，参数和退出码都原样交给 codex）。不在终端里（stdin/stdout 不是 TTY）或设了 `TWOCMD_PANEL=off`、或在 Orca 终端里（`ORCA_PANE_KEY` 非空，按 Orca 源码得知，没在真 Orca 里验证）时直接运行原版 codex，不画面板，给自带 2Cmd 面板的外壳工具（如 Orca）用。python3 不能用或没有 Unix 伪终端（Windows）时也直接运行原版 codex，只是没有面板。`PATH` 里的 `codex` 如果就是它自己，会跳过，免得无限套娃。本机要用得先放进 `PATH`：2026-12-03 用户同意后在主仓库运行了 `npm link`（链接到主仓库，用 nvm 的 Node 24；换 Node 版本要重新 link）。
  - 面板语言：`LC_ALL`/`LC_MESSAGES` 有设就用它；否则在 Mac 上用系统语言（`defaults read -g AppleLanguages` 第一个，和桌面端面板一致），再否则用 `LANG`。终端常把 `LANG` 自动设成 en_US，Claude 桌面端的终端面板干脆不设，所以不能只看 `LANG`。
  - 比较过的方案：(b) Codex 自带的实验性状态栏接口（`features.tui_extensions_statusline` + `[tui] status_line_provider = { server, tool }`，MCP 工具的 `_meta["openai/ui"].entrypoints` 里声明 `type: "statusline"` 的 `ui://` 资源，返回 JSON 的 UiTree，每秒读一次，请求里带当前对话 id），官方、跨平台、不怕升级，但只能显示，不能点、不能往输入框填字，而且在输入框下面；以后可以做成“只显示”的官方版。(c) 改 Codex TUI 源码自己编译（Apache-2.0，可以）才能真正放到输入框上方，但要发 300MB 的二进制、每次升级都要重新合并，不做。
  - 只在 Codex 用备用屏幕时（本地默认）显示面板，进出备用屏幕时改伪终端高度；`--no-alt-screen` 或 SSH 下 Terminal.app 的内联模式没有面板。Codex 的滚动区域被限制在面板上方；面板只在输出流的安全位置（不在转义序列、半个字符、Codex 的光标保存或同步刷新中间）用 DECSC/DECRC 画。
  - 点“2Cmd ▸”展开成 6 行（模型和四项统计带说明；复制、看板收起时也在第一行审改等按钮后面；“下条消息生效”紧跟在档位后面），再点收起；展开时 Codex 的高度跟着变。发第一条消息前选的档位先记着，认出对话后再写进 `pending/`。用户 2026-12-03 看过底部的收起面板，嫌它不在输入框上方；问过改源码的代价（用户也得换成我们编译的 Codex），决定继续做外层包装。
  - 点模式按钮和 Ctrl+\（循环切档，兼容 kitty 键盘协议）都写 `pending/`，下条消息生效；审改等按钮用括号粘贴把 `$2cmd:2cmd-review fix` 填进输入框，不发送。点击靠 Codex 自己开的 SGR 鼠标模式。
  - 当前对话：取 `live/` 里 cwd 和当前目录相同、在启动后更新过的最新文件。Codex 默认用共享的后台服务跑钩子，钩子拿不到包装器的环境变量，所以不能用环境变量对上。同一目录同时开两个 Codex 可能对错对话；第一条消息前没有数据。
  - 已验证：用临时 `CODEX_HOME`、假的 API key 和手写的 `live/` 文件，在 Codex CLI 0.171.0-alpha.13.2 里看到面板，点击切档、Ctrl+\、审改填字都对（`tests/codex-terminal.test.js` 测纯函数部分）。2026-12-03 用户在真实对话里（Claude 桌面端的终端面板，信任钩子后）看到了展开面板的模型、花费、Token、缓存命中率、AI 用时和三个按钮，发消息前选的档位生效，点审改后命令进了输入框。只在 Claude 桌面端的终端面板里看过，没试 Terminal.app、iTerm2、tmux、Linux 和窄窗口。
- [ ] 外壳类 ADE：用户 2026-12-03 定为只支持 Orca 和 T3 Code 两个，后来又加了 Paseo（有官方插件接口）。两者的增强版都和 Codex 增强版共用 `codex/page.js`、`codex/panel.css`、`codex/pipe.mjs`、`codex/answer.mjs`；读 Claude Code 记录的部分在 `codex/claude-stats.mjs`（`createClaudeLive`），读 Codex 记录的在 `codex/stats.mjs`（`createEvents`）。
  - Orca（MIT）：`orca/` 是官方右侧栏插件，`orca-enhanced/` 是增强版（`node orca-enhanced/launch.mjs`）：单行输入框加面板，左侧“自动化”下面加 2Cmd 页（工具安装和设置）。Orca 会话 → Claude 会话 id 查 `~/Library/Application Support/orca/agent-session-domain.db`。Bots：单聊 bot 就是普通聊天，面板照常；群组聊天（`bot-group:` 开头）按用户要求保持 Orca 原样（`chatOnly`）。Claude 以外的 bot 没有面板。
  - T3 Code（MIT，对外写明“非官方”；2026-12-03 用户定网站用它的官方图标，和 Orca、Paseo 一样从本机应用里取）：`t3-enhanced/` 增强版（`node t3-enhanced/launch.mjs`）：单行输入框，线程里在框上方放面板，左下角“Usage”图标后面加 2Cmd 按钮（用 `assets/icon.svg`），点它打开 T3 设置窗口里的 2Cmd 页（`t3-enhanced/page.js`：左侧“定时任务”下面一项，右侧是工具和设置，路径改成“设置 / 2Cmd”，离开时把改过的都还原；“恢复设备默认设置”在这页上藏起来）。T3 有自己的界面语言，和系统语言可能不同，所以 T3 的面板按页面的 `lang` 选语言（`pageLanguage`）。新线程草稿页只改单行、没有面板。线程 → 当前 agent 和它的会话 id 查 `~/.t3/userdata/statev2.sqlite`（`orchestration_v2_projection_threads.active_provider_thread_id` → `orchestration_v2_projection_provider_threads.payload_json` 的 `nativeThreadRef.nativeId`，线程中途可换 agent，所以只缓存 5 秒）。支持 Claude Code（`claudeAgent`）和 Codex 线程，其他 agent 没有面板。设置和看板存在 `~/.claude/2cmd-t3`。
  - T3 Code 已验证（2026-12-03，0.1.13 Beta，导入了用户的历史线程）：单行框、Claude 和 Codex 线程的面板数据、展开、按钮填字（不发送）、设置窗口、2Cmd 按钮在切换线程后位置不变。没试：在 T3 里发消息后切换模式是否生效、`/2cmd:2cmd-review` 这类命令在 T3 的 Claude 里能不能用（T3 文档说 Claude 的技能用 `$` 调用）、深色主题、贴图片时的布局。测试实例用 `DO_NOT_TRACK=1` 启动，关掉 T3 的使用数据上报。
  - Paseo（AGPL，不抄它的代码；只用它公开的插件 SDK）：`paseo/` 是官方插件（id `twocmd`：`paseo` 是保留字，id 不能以数字开头）。每个 Claude Code 和 Codex agent 的输入框上方有一个 2Cmd 小标签（显示档位和花费），点开是完整面板（开关、四档、四项统计、三个按钮、看板）；左上角“计划”下面的“2Cmd”一行（`addSidebarHeaderItem`；左下角那排小图标插件加不进去）和 ⌘K 打开主区域里的 2Cmd 独立页（`addScreen`，像“历史”页；用户 2026-12-03 要求不要放在设置里），同样的设置也在 设置 → 插件 → 2Cmd。agent → 会话 id 读 `~/.paseo/agents/*/<agentId>.json` 的 `persistence.sessionId`（这是 Paseo 的存储格式，不是插件接口，升级可能变）。设置和看板存在 `~/.claude/2cmd-paseo`。Claude 和 Codex 面板的共用部分在 `codex/agents.mjs`（T3 也用它）。
  - “2Cmd 启动”开关（2026-12-03，用户定的名字，小字“关闭后，恢复原来的输入框高度。”，整行都能点，`codex/page.js`，在 2Cmd 设置最上面，所以 Codex、ZCode、Orca、T3 都有）：关掉后去掉面板和单行输入框，恢复应用原样，2Cmd 设置入口保留；状态存在应用页面自己的 localStorage（`twocmd-ui`）。DSH 也有同样的开关（`dsh/client.js` 的 `Dock`，关掉就不画面板，DSH 的输入框布局跟着恢复，因为那段 CSS 只在面板在场时生效），在 2Cmd 页最上面。Paseo、Claude 不做这个开关，停用和更新交给宿主自己的插件页；Claude 那边写在 `/2cmd-help` 的“Update or turn off 2Cmd”。不做自动更新：增强版不该自动下载代码。
  - 检查更新（2026-12-03，用户定的做法）：各应用 2Cmd 设置里开关下面一行“更新”。只在点“检查更新”时读 `https://2cmd.dev/api/version.json`（`dsh/update.js`，不带任何数据，8 秒超时），和本机版本比：有新版本或读不到，就把按钮换成“打开 2cmd.dev”（对应语言的页面），用户到网站复制安装命令重新装；已是最新就只显示版本号。宿主的插件页没有自动更新，所以不跳宿主插件页。Codex、ZCode、Orca、T3 走启动器（`codex/answer.mjs` 的 `update`、`site`，用 `open` 打开网站），DSH 走 `/api/2cmd.update`（页面用 `window.open`，和 DSH 打开消息里的链接一样），Paseo 走它的 rpc。`version.json` 由 `node site/build.js` 从根目录 `package.json` 生成；发版改版本号时，`dsh/package.json`、`paseo/package.json` 和各插件清单要一起改（`tests/update.test.js` 和各插件测试会查），再重新生成网站。网站发布这个文件之前，点检查都会显示“没能检查更新”。
  - 工具安装（2026-12-03 补上）：T3 和 Paseo 的 2Cmd 设置页都有“工具”一节，清单和图标复用 Orca 的（`orca/tools.mjs`、`orca-enhanced/icons`），代码在 `codex/install.mjs`，由 `codex/agents.mjs` 的 `tools`/`install` 两个操作提供。Orca 用自己的 CLI 在它的终端里装；T3 和 Paseo 没有这样的接口，所以在 macOS“终端”里开一个新窗口跑工具官方的安装命令（看得见，命令要确认时可以直接回答）。Paseo 的设置行不支持图标，所以 Paseo 里没有图标。没有真的点过安装（会改用户的工具）。
  - Paseo 的编译器不让插件导入自己目录外的文件，所以 `paseo/server/bridge.ts` 在运行时按 `~/.paseo/config.json` 里登记的插件目录动态导入 `paseo/server/data.mjs`，再由它导入仓库里的共用代码。这只在“目录安装”时可用；以后要发到 npm 或从 Git 安装，得先把共用代码打包进 `paseo/`。开发安装：`paseo plugin install /绝对路径/paseo`，改完 `paseo plugin reload twocmd`。
  - Paseo 已验证（2026-12-03，0.19.0，导入了用户的历史 Claude 会话）：插件运行、标签显示档位和花费、面板 2×2 统计、审改填字（不发送）、设置页（货币、价格、三个按钮）。没试：切换档位在发消息后是否生效、Codex agent（这台机器的 Paseo 找不到 Codex）、深色主题、手机端。Paseo 桌面端不接受 `--remote-debugging-pipe`，只能用截图检查。
- [ ] 开发任何新功能前，我们也先查 GitHub 和 skills.sh。搜索词只用通用词，不带项目名和私有信息。
