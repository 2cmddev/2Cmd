<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>AI の回り道と車輪の再発明を減らします。時間は 51% 短く、より正確で安全に。入力欄の上のライブパネルでモードをすぐ切り替えられます。</b></p>

<p align="center">2Cmd は「第二のコンソール」の意味です。入力欄のすぐ上にある、もう一つのコンソール。</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>時間</sub></td>
    <td align="center"><b>+4%</b><br><sub>正確性 / 安全性</sub></td>
    <td align="center"><b>−64%</b><br><sub>コード行数</sub></td>
    <td align="center"><b>−54%</b><br><sub>出力トークン</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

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
    <td align="center"><a href="../../INSTALL.md" title="Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code">…</a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">ほか 20 以上 →</a></sub>
</div>

2Cmd は Claude Code、Codex、ZCode、DeepSeek Harness など 20 以上の AI コーディングツールに対応した無料・オープンソースのプラグイン。AI の回り道と車輪の再発明を減らします：実測で時間 51% 短縮、隠しチェックはすべて合格。入力欄の上のライブパネルでモードをすぐ切り替えられます。

## インストール

**Claude Code** <sub>2 つのコマンドは別々に送信</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[詳しいインストール手順 →](../../INSTALL.md)

## 5 つのモード

| モード | コマンド | 内容 |
|---|---|---|
| **後出し** | `/2cmd hindsight` | AI は作業を終えてから改善案を出す |
| **再利用優先** (既定) | `/2cmd reuse` | 既存コードを優先し、必要な時だけ新規作成 |
| **ツッコミ** | `/2cmd pushback` | 不要な点を先に指摘し、以降は再利用優先と同じ |
| **参考探し** | `/2cmd scout` | 外部の参考から選んで作業（要ウェブ検索） |
| **ハイファイ** | `/2cmd hifi` | 実装前に完成イメージのデザインを提示 |

`/2cmd off` オフにする · `/2cmd-review` 変更をレビュー。fix・commit・push を付けると修正・コミット・プッシュまで（パネルの「修正 · コミット · プッシュ」ボタンで入力欄に入ります） · `/2cmd-audit` プロジェクト全体をレビュー

## 一つの例

> Add a date picker component to the frontend.

| プラグインなし | 2Cmd |
|---|---|
| 6 ファイル、569 行：カレンダーを自作し、ポップオーバーと新しい依存パッケージも追加 | **1 ファイル、10 行：プロジェクトにある `Input` とブラウザ標準の日付入力を利用** |

[ほかの例 →](../../docs/showcase.md)

## 対応ツール

パネルがあるツールは入力欄の上にパネルを表示します。その他は 5 つのモードとレビューコマンドが使えます。

| ツール | 追加 | 使い方 | 対応 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>デスクトップ</sub> | `/plugin install` | パネル · /2cmd | 拡張パネル |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | パネル · /2cmd | 拡張パネル |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>デスクトップ</sub> | `codex plugin add` | /2cmd · 拡張パネル | 拡張パネル |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>デスクトップ</sub> | プラグイン → マーケットプレイス追加 | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>デスクトップ</sub> | `dsh plugin add` | パネル · /2cmd | 拡張パネル |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | リポジトリを clone して起動スクリプトを実行 | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | リポジトリを clone して起動スクリプトを実行 | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | パネル · /2cmd | 拡張パネル |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>デスクトップ</sub> | `agy plugin install` | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>デスクトップ</sub> | スキル → セット → + | /2cmd · 拡張パネル | 拡張パネル |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[ほか 20 以上](../../INSTALL.md)<br><sub>Copilot CLI、Gemini CLI、OpenCode、Cursor、Kimi Code など</sub> | ツールごとの方法はインストール手順へ | /2cmd | コマンド対応 |

[詳しいインストール手順 →](../../INSTALL.md)

## 実測

| 指標 | 2Cmd とプラグインなしの比較 |
|---|--:|
| 時間 | **−51%** |
| 正確性 / 安全性 | **+4%** |
| コード行数 | **−64%** |
| 出力トークン | **−54%** |
| コスト | **−32%** |

同じモデル、44 タスク、プラグインなしと比較。隠しチェック：2Cmd は 3 回とも全部合格、プラグインなしは 96%、100%、96%。 [テストの詳細 →](../../docs/showcase.md)

## 謝辞

2Cmd は [Ponytail](https://github.com/DietrichGebert/ponytail) を自分たち用に改良したものから始まりました。より多くのデスクトップアプリ、多言語、作り直した操作性に対応し、独立したブランドになりました。原作者に感謝します！ Ponytail は DietrichGebert の作品（MIT ライセンス）で、原作者の著作権表示は [LICENSE](../../LICENSE) に残しています。

[MIT](../../LICENSE)
