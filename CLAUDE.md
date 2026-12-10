# 2Cmd 开发交接文档

只写测试和检查管不到的事。动到某个工具（Codex、ZCode、WorkBuddy、Antigravity、Orca、T3、Paseo、Grok……）之前，先读 `docs/dev-notes.md` 里对应的一节。

## 这是什么

2Cmd（2 Commander，二当家）是给各种 AI 编程工具用的插件，独立的新产品。仓库 `2cmddev/2Cmd`（公开），网站 2cmd.dev，npm 包名 `@2cmddev/2cmd`（不带前缀的 `2cmd` 被 npm 拒绝：和 `cmdk` 太像；组织 `2cmddev` 2026-12-05 建）。用户是一号、拍板；2Cmd 负责提醒、把关和出主意，写介绍时要讲清这一点。

五种模式：hindsight（马后炮，先干完再提建议）、reuse（默认；简体中文叫“不造车”，其他语言是“优先复用”）、pushback（唱反调）、scout（找对标：动手前看外面的参考，用户选好再开工）。hifi（高保真：动手写代码前先做一份高保真 HTML 设计稿，在浏览器全屏打开，用户确认再开工）。不造车是内部复用，找对标是外部借鉴。

## 产品定位

- 和原作者的仓库没有从属关系，不同步它的更新，不向它提 PR。
- 借鉴代码前先看许可证：没有许可证的不能用；MIT 要保留版权声明；GPL、AGPL 先问用户。只参考思路、自己重写的不算借用。
- `LICENSE` 和 `dsh/LICENSE` 里原作者的版权声明不能删。
- 原项目名只出现在致谢里（用户 2026-12-02 定），README 其他地方不提。
- 开发新功能前先查 GitHub 和 skills.sh，搜索词只用通用词，不带项目名和私有信息。

## 发布和版本

- v0.1.0 于 2026-12-04 发布。再打 tag、建 Release 或发 npm，都先问用户。`publish.yml` 只能手动触发。
- 规则、hook 或插件代码改了，推送前把补丁号加 1，并在 `CHANGELOG.md` 加 `## <版本> · <日期>` 一节，否则各应用的“检查更新”认不出新代码。改完跑 `node scripts/check-versions.js`（15 个文件和更新日志都查）和 `node site/build.js`。
- 只改网站或文档不用加版本号。

## 命名

| 用在哪里 | 写法 |
|---|---|
| 插件名、命令、技能、文件名 | `2cmd`、`2cmd-review`、`/2cmd reuse` |
| 品牌显示名 | `2Cmd` |
| JS 标识符（不能以数字开头） | `twoCmd`、`TwoCmd`、`obj['2cmd']` |
| 环境变量 | `TWOCMD_*` |
| 状态栏 | `[2CMD]`、`[2CMD:PUSHBACK]` |
| 用户输入的命令（所有工具） | `/2cmd` 开头，不用 `/twocmd` |

DSH 的命令名不能以数字开头，所以 `/2cmd` 这些用 `skills.register` 注册。支持新工具时，先查它的命名规则，再写进测试。

## 设计

- 面板用宿主自带的组件和颜色，不自己定样式，看起来像宿主的一部分。新工具先找“输入框上方插槽”或“输入框按钮”。
- Claude 桌面端：不加悬停底色（会盖住文字），不要用悬停才显示的绝对定位 Box（会被当成说明卡片）。
- 面板文字 11 种语言都要检查，窄窗口也只占一行。
- 默认三个按钮：审改、审提、审提推（`hooks/band/buttons.ts`，用户 2026-12-02 定）。
- 正式 logo 是用户 2026-12-01 选的 A，没有用户同意不要换。源文件 `assets/icon.svg`，副本由测试核对；改了要重新生成 `assets/logo.png`（1024）、`assets/codex-icon.png`（128）和 `dsh/bundle.json`。
- README 和网站都由 `node site/build.js` 生成，不要直接改 README。文字在 `site/texts/<语言>.js`，工具表和实测数字在 `site/support.js`。README 保持简短，不要自己加长。
- 新的实测数字只改 `site/support.js` 的 `MEASURED`，再改 `/2cmd-gain` 的三份和 `docs/showcase.md`（测试会核对），然后跑 `node scripts/build-openclaw-skills.js`。

## 怎么加一个模式

1. 模式列表：`hooks/2cmd-config.js` 的 `RUNTIME_MODES`，另有副本在 `__init__.py`、`dsh/index.js`、`dsh/build.mjs`、`dsh/client.js`、`hooks/band/register.tsx`、`pi-extension/names.js`（测试会核对）。
2. 规则：`skills/2cmd/SKILL.md` 的 Levels 表格，一个模式一行。
3. 11 个语言包加名字和说明。按钮宽度用浏览器 canvas 按 `14px -apple-system` 测，写进 `hooks/band/i18n/index.ts`。
4. 颜色：Claude 用宿主主题色（`LEVEL_COLORS`），其他在 `hooks/band/metrics.ts`、`dsh/client.js`、`codex/panel.css`。

## 常用命令

```bash
node --test tests/*.test.js          # 已知 4 个失败：pandas csv 用例（要装 pandas）和 3 个 cursor 安装用例（路径含中文）
cd pi-extension && node --test
claude plugin validate .
claude plugin test .                 # 已知 2 个面板宽度用例失败
node scripts/check-versions.js
node scripts/check-rule-copies.js
node scripts/build-openclaw-skills.js
node --no-warnings dsh/build.mjs     # 改了 hooks/band 以后重新生成 dsh/bundle.json
node site/build.js                   # 改了 site/ 以后重新生成网站和 README（--check 只检查）
node scripts/doctor.js               # 本机各应用里的副本是否过期
```

## 提交

- 仓库里不能出现维护者的真名、个人账号、私人邮箱、私人路径、以前的项目名和维护者的其他产品名，注释、文件名、提交信息都算。对外只用 2Cmd、2cmddev 和 hello@2cmd.dev。私人路径和邮箱有测试扫，名字靠人看。
- 作者和提交者都是 `Claude <noreply@anthropic.com>`（用 `GIT_AUTHOR_*` / `GIT_COMMITTER_*` 或 `-c user.*`），不用本机身份。提交信息末尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。
- 用户说了才提交、推送。只推 `main`（本机的 `local-history` 分支不推，不用 `--all`、`--mirror`）。
- 改用户本机的应用前：DSH 要等用户 Cmd+Q 退出并先备份；ZCode 自带命令行的 `plugins install/enable/marketplace` 会改真实的 `~/.zcode`，先问；Codex 钩子的信任只能用户自己点，不要替用户写 `trusted_hash`。
- 不要对 Codex 做逆向分析（OpenAI 条款禁止）。启动器（`*/launch.mjs`、`*.command`）测试时不要真的运行，会打开用户的应用。
