<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">使えるツール</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>デスクトップ</b></td>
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
    <td align="center"><a href="../../INSTALL.md#github-copilot-cli"><img src="../../assets/tools/copilot.svg" width="36" height="36" alt=""><br><sub>Copilot CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#gemini-cli"><img src="../../assets/tools/gemini.svg" width="36" height="36" alt=""><br><sub>Gemini CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#opencode"><img src="../../assets/tools/opencode.svg" width="36" height="36" alt=""><br><sub>OpenCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#cursor"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="36" height="36" alt=""></picture><br><sub>Cursor</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#kimi-code"><img src="../../assets/tools/kimi.svg" width="36" height="36" alt=""><br><sub>Kimi Code</sub></a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">ほか 20 以上 →</a></sub>
</div>

2Cmd は Claude Code、Codex、ZCode、DeepSeek Harness など 20 以上の AI コーディングツールに対応した無料・オープンソースのプラグイン。4 つのモードで AI がプロジェクトの既存コードを再利用：実測でコード 62% 減、出力トークン 54% 減、コスト 35% 減、隠しチェックはすべて合格。

## 4 つのモード

| モード | コマンド | 内容 |
|---|---|---|
| **後出し** | `/2cmd lite` | AI は作業を終えてから改善案を出す |
| **再利用優先** (既定) | `/2cmd full` | 既存コードを優先し、必要な時だけ新規作成 |
| **ツッコミ** | `/2cmd ultra` | 不要な点を先に指摘し、以降は再利用優先と同じ |
| **参考探し** | `/2cmd scout` | 外部の参考から選んで作業（要ウェブ検索） |

`/2cmd off` オフにする · `/2cmd-review` 変更をレビュー。fix・commit・push を付けると修正・コミット・プッシュまで（パネルの「修正 · コミット · プッシュ」ボタンで入力欄に入ります） · `/2cmd-audit` プロジェクト全体をレビュー

## 対応ツール

パネルがあるツールは完全対応。その他は 4 つのモードとレビューコマンドが使えます。

| ツール | 追加 | 使い方 | 対応 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>デスクトップ</sub> | `/plugin install` | パネル · /2cmd | 完全対応 |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | パネル · /2cmd | 完全対応 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>デスクトップ</sub> | `codex plugin add` | /2cmd · 拡張パネル | 完全対応<br><sub>パネルは拡張ランチャーから（macOS）</sub> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 拡張パネル | 完全対応<br><sub>パネルは 2cmd-codex コマンドで起動（macOS）</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>デスクトップ</sub> | プラグイン → マーケットプレイス追加 | /2cmd · 拡張パネル | 完全対応<br><sub>パネルは拡張ランチャーから（macOS）</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>デスクトップ</sub> | `dsh plugin add` | パネル · /2cmd | 完全対応 |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | リポジトリを clone して起動スクリプトを実行 | /2cmd · 拡張パネル | 完全対応<br><sub>パネルは拡張ランチャーから（macOS）</sub> |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | リポジトリを clone して起動スクリプトを実行 | /2cmd · 拡張パネル | 完全対応<br><sub>非公式。パネルは拡張版での起動が必要（macOS）</sub> |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | パネル · /2cmd | 完全対応 |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>デスクトップ</sub> | `agy plugin install` | /2cmd | 一部対応<br><sub>規約により画面を変更できない</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;·&nbsp;CodeBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>デスクトップ</sub> | プラグイン → + | /2cmd | 一部対応<br><sub>まだパネルなし</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;AI](../../INSTALL.md#workbuddy)&nbsp;<sub>デスクトップ</sub> | スキル → セット → + | /2cmd（会話ごと） | 一部対応<br><sub>パネルなし、モードはその会話だけ有効</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[ほか 20 以上](../../INSTALL.md)<br><sub>Copilot CLI、Gemini CLI、OpenCode、Cursor、Kimi Code など</sub> | ツールごとの方法はインストール手順へ | /2cmd | 一部対応<br><sub>まだパネルなし</sub> |

[詳しいインストール手順 →](../../INSTALL.md)

## 実測

| 指標 | 2Cmd とプラグインなしの比較 |
|---|--:|
| コスト | **−35%** |
| コード行数 | **−62%** |
| 出力トークン | **−54%** |
| 時間 | **−48%** |
| 正確性 / 安全性 | **100% vs 96%** |

同じモデル、44 タスク、プラグインなしと比較。隠しチェック合格率 100%（なしは 96%）。 [テストの詳細 →](../../docs/showcase.md)

開発中で、まだ正式リリースしていません。

## 謝辞

2Cmd は [Ponytail](https://github.com/DietrichGebert/ponytail) を自分たち用に改良したものから始まりました。より多くのデスクトップアプリ、多言語、作り直した操作性に対応し、独立したブランドになりました。原作者に感謝します！ Ponytail は DietrichGebert の作品（MIT ライセンス）で、原作者の著作権表示は [LICENSE](../../LICENSE) に残しています。

[MIT](../../LICENSE)
