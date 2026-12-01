# 2Cmd 开发交接文档

给以后接手的人（或 AI）看的。先读这里，再动代码。

## 这是什么

2Cmd（2 Commander，二当家）是一个给各种 AI 编程工具用的插件，从 [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) fork 而来。2Cmd 从 0.0.1 起用全新的 git 历史。

- 仓库：`2cmddev/2Cmd`（GitHub 免费组织 2cmddev，和域名 2cmd.dev 对应，目前是私有仓库），npm 包名 `@twocmd/2cmd`
- 三种模式（性格像团队里的二把手）：
  - lite：马后炮 / Hindsight，先照常干活，干完再提建议
  - full（默认）：不造车 / Reuse First，能复用就不重写
  - ultra：唱反调 / Pushback，开工前先指出没必要的部分
- 只有简体中文叫“不造车”（这是大陆的梗），其他语言都用“优先复用”的正常意思。各语言名字见 `hooks/band/i18n/*.ts` 和 `pi-extension/names.js`

## 命名规则（不能出现 ponytail）

| 用在哪里 | 写法 |
|---|---|
| 插件名、命令、技能、文件名 | `2cmd`、`2cmd-review`、`/2cmd full` |
| 品牌显示名 | `2Cmd` |
| JS 标识符（不能以数字开头） | `twoCmd`、`TwoCmd`，或者用 `obj['2cmd']` |
| 环境变量 | `TWOCMD_*` |
| DSH 插件 id | `2cmd-dsh` |

“ponytail”只允许出现在致谢里（README 顶部和末尾、LICENSE、帮助里的 original 链接、benchmarks 里指向原仓库 issue 的链接），以及“如果装过 ponytail 请先停用”这类说明里。改完以后运行 `grep -rni ponytail . --exclude-dir=node_modules` 检查一遍。

已经验证过：Claude Code 接受以数字开头的插件名和命令名（`claude plugin validate` 能通过）。其他工具还没在真机上试过。

## 设计原则：复用宿主自己的 UI

每支持一个工具，面板都用这个工具自带的组件和颜色，不要自己定颜色或样式。这样我们的面板看起来就像宿主的一部分。

- Claude 桌面端：`hooks/band/register.tsx` 里的 `frame()` 给面板加了一个圆角边框，颜色用宿主主题里的 `borderColor="promptBorder"`，和下面的输入框统一。宿主没有专门给“输入框背景”用的主题颜色，所以背景就不设了。**这一点还没在真实的桌面端看过效果。**
- DSH：用 `conversation.input.dock` 和宿主的 settings.section。
- 以后支持新工具时，先找它有没有“输入框上方插槽”或“输入框按钮”，用它自己的组件。
- 输入框是多行的工具，有两种方案（还没做）：
  1. 改成单行
  2. 在输入框里加一个按钮（类似切换模型的按钮），鼠标悬停时显示面板

## 常用命令

```bash
node --test tests/*.test.js            # Node 测试
cd pi-extension && node --test         # Pi 测试
claude plugin validate .               # Claude 插件校验
claude plugin test .                   # Claude 面板测试，已知有 2 个布局用例失败，原版就有
node scripts/check-versions.js         # 检查所有版本号是否一致
node scripts/check-rule-copies.js      # 检查规则副本是否一致
node scripts/build-openclaw-skills.js
node --no-warnings dsh/build.mjs       # 改了 hooks/band 以后要重新生成 dsh/bundle.json
```

注意：

- 仓库路径里有中文时，部分 Node 测试要把仓库复制到纯英文路径（比如 scratchpad）下再跑。
- `tests/correctness.test.js` 的 pandas csv 用例要求装了 pandas，没装会失败，可以忽略。

## 版本号

发版时以下文件的版本号要一起改，然后运行 `check-versions` 检查：

- `.claude-plugin/plugin.json`
- `.codex-plugin`
- `.devin-plugin`
- `.github/plugin`
- `.qoder-plugin`
- `gemini-extension.json`
- `package.json`
- `plugin.yaml`
- `dsh/package.json`

## 提交规则

- 作者和提交者都写 `Claude <noreply@anthropic.com>`，不要写个人账号，用 `GIT_AUTHOR_*` / `GIT_COMMITTER_*` 环境变量设置。
- 提交信息末尾加 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。
- 用户说了才提交、推送。推送前检查改动里有没有私人路径、邮箱、密钥。
- 改用户本机的 DSH 前，要等用户确认已经 Cmd+Q 退出，并且先备份 profile。

## 待办

- [ ] 新 logo：面板里的 `LOGO_PATHS` 还是 ponytail 的形象。
- [ ] `2cmd-gain` 技能和 benchmarks 里的数据是在原版 ponytail 上测的，需要重新测，或者把它们去掉。
- [ ] 在真实的 Claude 桌面端看一下 promptBorder 边框的效果。
- [ ] 除 Claude、Pi、DSH、Hermes 以外的工具，2cmd 这个命名还没在真机上验证。
- [ ] README 的正文还基本是原版的结构，需要按 2Cmd 的定位重写。
- [ ] `2cmddev/2Cmd` 目前是私有仓库。换好 logo 后，先问用户再公开。公开前要再检查一遍完整的提交历史。
- [ ] 本地的 `local-history` 分支是旧历史备份，只留在本机，不要推送。推送时只推 `main`，不要用 `--all` 或 `--mirror`。
- [ ] npm 包名 `@twocmd/2cmd` 还没定，scope 也没注册。定下来之前不要推 `v*` 标签，否则会触发 npm 发布。首次发布前，还要在 npm 上配置 Trusted Publishing。
- [ ] 想法（先不做）：“派活”。“全审”用得少的话，换成“派活 ▾”下拉菜单，列出装了 2Cmd 的其他工具（比如 Claude 桌面端派给 DSH 或 Codex）。最简单的路线：被派的工具有命令行的（`codex exec`、`claude -p`），直接调用；没有的，就从一个本地收件箱（例如 `~/.2cmd/inbox/`）里读任务。
- [ ] 想法（先不做）：第四个模式“找对标”。干活前先去 GitHub 或免费资源站找参考，找不到就退回唱反调，最后执行不造车。
