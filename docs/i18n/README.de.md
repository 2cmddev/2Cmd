<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <b>Deutsch</b> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">Läuft mit</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Desktop</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-desktop.svg" width="44" height="44" alt=""><br><sub>Claude</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><img src="../../assets/tools/codex.svg" width="44" height="44" alt=""><br><sub>Codex</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#zcode"><img src="../../assets/tools/zcode.svg" width="44" height="44" alt=""><br><sub>ZCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#deepseek-harness-dsh"><img src="../../assets/tools/dsh.svg" width="44" height="44" alt=""><br><sub>DeepSeek Harness</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#antigravity"><img src="../../assets/tools/antigravity.svg" width="44" height="44" alt=""><br><sub>Antigravity</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#workbuddy"><img src="../../assets/tools/workbuddy.svg" width="44" height="44" alt=""><br><sub>WorkBuddy</sub></a></td>
  </tr>
  <tr>
    <td align="center"><b>CLI</b></td>
    <td align="center"><a href="../../INSTALL.md#claude-code"><img src="../../assets/tools/claude-code.svg" width="44" height="44" alt=""><br><sub>Claude Code</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#codex"><img src="../../assets/tools/codex.svg" width="44" height="44" alt=""><br><sub>Codex CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#github-copilot-cli"><img src="../../assets/tools/copilot.svg" width="44" height="44" alt=""><br><sub>Copilot CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#gemini-cli"><img src="../../assets/tools/gemini.svg" width="44" height="44" alt=""><br><sub>Gemini CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#opencode"><img src="../../assets/tools/opencode.svg" width="44" height="44" alt=""><br><sub>OpenCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#cursor"><img src="../../assets/tools/cursor.svg" width="44" height="44" alt=""><br><sub>Cursor</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#kimi-code"><img src="../../assets/tools/kimi.svg" width="44" height="44" alt=""><br><sub>Kimi Code</sub></a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">Über 20 weitere →</a></sub>
</div>

2Cmd ist ein kostenloses Open-Source-Plugin für Claude Code, Codex, ZCode, DeepSeek Harness und über 20 KI-Coding-Tools. Vier Modi lassen die KI vorhandenen Projektcode nachnutzen: 62 % weniger Code, 54 % weniger Output-Tokens, 35 % geringere Kosten, alle versteckten Prüfungen bestanden.

## Vier Modi

| Modus | Befehl | Was er tut |
|---|---|---|
| **Rückblick** | `/2cmd lite` | KI arbeitet erst, dann kommen Vorschläge |
| **Nachnutzen** (Standard) | `/2cmd full` | Erst wiederverwenden, dann neu schreiben |
| **Einspruch** | `/2cmd ultra` | Hinterfragt Unnötiges, dann wie Nachnutzen |
| **Vorbilder** | `/2cmd scout` | Externe Ideen zur Wahl (Websuche nötig) |

`/2cmd off` schaltet es aus · `/2cmd-review` prüft eine Änderung; mit fix, commit oder push geht es weiter (die Panel-Knöpfe Fixen · Commit · Push setzen das ins Feld) · `/2cmd-audit` prüft das ganze Projekt

## Unterstützte Tools

Tools mit Panel werden voll unterstützt; die anderen haben die vier Modi und die Review-Befehle.

| Tool | Hinzufügen | Nutzung | Unterstützung |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt=""> [Claude](../../INSTALL.md#claude-code)<br><sub>Desktop</sub> | `/plugin install` | Panel · /2cmd | Voll |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt=""> [Claude Code](../../INSTALL.md#claude-code)<br><sub>CLI</sub> | `/plugin install` | Panel · /2cmd | Voll |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex](../../INSTALL.md#codex)<br><sub>Desktop</sub> | `codex plugin add` | /2cmd · erweitertes Panel | Voll<br><sub>Panel über den erweiterten Starter (macOS)</sub> |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex CLI](../../INSTALL.md#codex)<br><sub>CLI</sub> | `codex plugin add` | /2cmd | Teilweise<br><sub>Im Terminal noch kein Panel</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt=""> [ZCode](../../INSTALL.md#zcode)<br><sub>Desktop</sub> | Plugins → Marktplatz hinzufügen | /2cmd · erweitertes Panel | Voll<br><sub>Panel über den erweiterten Starter (macOS)</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt=""> [DeepSeek Harness](../../INSTALL.md#deepseek-harness-dsh)<br><sub>Desktop</sub> | `dsh plugin add` | Panel · /2cmd | Voll |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt=""> [Antigravity](../../INSTALL.md#antigravity)<br><sub>Desktop</sub> | `agy plugin install` | /2cmd | Teilweise<br><sub>Die Nutzungsbedingungen verbieten Änderungen an der Oberfläche</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy · CodeBuddy](../../INSTALL.md#workbuddy)<br><sub>Desktop</sub> | Plugins → + | /2cmd | Teilweise<br><sub>Noch kein Panel</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy AI](../../INSTALL.md#workbuddy)<br><sub>Desktop</sub> | Skills → Pakete → + | /2cmd (pro Chat) | Teilweise<br><sub>Kein Panel; Modi gelten für einen Chat</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt=""> [Über 20 weitere](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code und andere</sub> | Je Tool anders: siehe Installationsanleitung | /2cmd | Teilweise<br><sub>Noch kein Panel</sub> |

## Gemessen

| Messgröße | 2Cmd gegen ohne Plugin |
|---|--:|
| Kosten | **−35%** |
| Codezeilen | **−62%** |
| Output-Tokens | **−54%** |
| Zeit | **−48%** |
| Korrekt & sicher | **100% vs 96%** |

Gleiches Modell, 44 Aufgaben, gegen ohne Plugin; versteckte Prüfungen zu 100 % bestanden statt 96 %. [Zu den Tests →](../../docs/showcase.md)

In Entwicklung, noch nicht veröffentlicht.

## Danksagung

2Cmd begann als unsere eigene Anpassung von [Ponytail](https://github.com/DietrichGebert/ponytail). Nach tiefen Änderungen, Unterstützung für mehr Desktop-Apps und Sprachen und einem besseren Ablauf wurde daraus eine eigene Marke. Danke an den Autor! Ponytail stammt von DietrichGebert (MIT-Lizenz); der Urheberrechtshinweis steht weiter in [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
