<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>Deine KI macht weniger Umwege und erfindet das Rad nicht neu: 51 % weniger Zeit, korrekter und sicherer. Modi wechselst du live in einem Panel über dem Eingabefeld.</b></p>

<p align="center">2Cmd steht für „zweite Kommandokonsole“. Eine zweite Konsole direkt über deinem Eingabefeld.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Zeit</sub></td>
    <td align="center"><b>+4%</b><br><sub>Korrekt & sicher</sub></td>
    <td align="center"><b>−64%</b><br><sub>Codezeilen</sub></td>
    <td align="center"><b>−54%</b><br><sub>Output-Tokens</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <b>Deutsch</b> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

<h3 align="center">Läuft mit</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Desktop</b></td>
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
<sub><a href="../../INSTALL.md">Über 20 weitere →</a></sub>
</div>

2Cmd ist ein kostenloses Open-Source-Plugin für Claude Code, Codex, ZCode, DeepSeek Harness und über 20 KI-Coding-Tools. Deine KI macht weniger Umwege und erfindet das Rad nicht neu: 51 % weniger Zeit, alle versteckten Prüfungen bestanden, und Modi wechselst du live in einem Panel über dem Eingabefeld.

## Installation

**Claude Code** <sub>die beiden Befehle einzeln senden</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Ausführliche Installationsanleitung →](../../INSTALL.md)

## Fünf Modi

| Modus | Befehl | Was er tut |
|---|---|---|
| **Rückblick** | `/2cmd hindsight` | KI arbeitet erst, dann kommen Vorschläge |
| **Nachnutzen** (Standard) | `/2cmd reuse` | Erst wiederverwenden, dann neu schreiben |
| **Einspruch** | `/2cmd pushback` | Hinterfragt Unnötiges, dann wie Nachnutzen |
| **Vorbilder** | `/2cmd scout` | Externe Ideen zur Wahl (Websuche nötig) |
| **Entwurf** | `/2cmd hifi` | Zeigt vor dem Code das fertige Design |

`/2cmd off` schaltet es aus · `/2cmd-review` prüft eine Änderung; mit fix, commit oder push geht es weiter (die Panel-Knöpfe Fixen · Commit · Push setzen das ins Feld) · `/2cmd-audit` prüft das ganze Projekt

## Ein Beispiel

> Add a date picker component to the frontend.

| Ohne Plugin | 2Cmd |
|---|---|
| 6 Dateien, 569 Zeilen: ein selbst gezeichneter Kalender, ein Popover und eine neue Abhängigkeit | **1 Datei, 10 Zeilen: das vorhandene `Input` des Projekts und das Datumsfeld des Browsers** |

[Weitere Beispiele →](../../docs/showcase.md)

## Unterstützte Tools

Tools mit Panel zeigen es über dem Eingabefeld; die anderen haben die fünf Modi und die Review-Befehle.

| Tool | Hinzufügen | Nutzung | Unterstützung |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Desktop</sub> | `/plugin install` | Panel · /2cmd | Erweitertes Panel |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Panel · /2cmd | Erweitertes Panel |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Desktop</sub> | `codex plugin add` | /2cmd · erweitertes Panel | Erweitertes Panel |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Desktop</sub> | Plugins → Marktplatz hinzufügen | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Desktop</sub> | `dsh plugin add` | Panel · /2cmd | Erweitertes Panel |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Repo klonen, dann den Starter ausführen | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Repo klonen, dann den Starter ausführen | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Panel · /2cmd | Erweitertes Panel |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Desktop</sub> | `agy plugin install` | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Desktop</sub> | Skills → Pakete → + | /2cmd · erweitertes Panel | Erweitertes Panel |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Über 20 weitere](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code und andere</sub> | Je Tool anders: siehe Installationsanleitung | /2cmd | Befehle |

[Ausführliche Installationsanleitung →](../../INSTALL.md)

## Gemessen

| Messgröße | 2Cmd gegen ohne Plugin |
|---|--:|
| Zeit | **−51%** |
| Korrekt & sicher | **+4%** |
| Codezeilen | **−64%** |
| Output-Tokens | **−54%** |
| Kosten | **−32%** |

Gleiches Modell, 44 Aufgaben, gegen ohne Plugin. Versteckte Prüfungen: 2Cmd bestand in allen drei Läufen alle; ohne Plugin 96 %, 100 % und 96 %. [Zu den Tests →](../../docs/showcase.md)

## Danksagung

2Cmd begann als unsere eigene Anpassung von [Ponytail](https://github.com/DietrichGebert/ponytail). Nach tiefen Änderungen, Unterstützung für mehr Desktop-Apps und Sprachen und einem besseren Ablauf wurde daraus eine eigene Marke. Danke an den Autor! Ponytail stammt von DietrichGebert (MIT-Lizenz); der Urheberrechtshinweis steht weiter in [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
