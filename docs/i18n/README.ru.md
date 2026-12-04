<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center">2Cmd значит «вторая командная консоль».<br>Вторая консоль прямо над полем ввода.</p>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <b>Русский</b> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">Работает с</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Десктоп</b></td>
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
<sub><a href="../../INSTALL.md">Ещё 20 с лишним →</a></sub>
</div>

2Cmd — бесплатный плагин с открытым кодом для Claude Code, Codex, ZCode, DeepSeek Harness и ещё 20 с лишним ИИ-инструментов для программирования. Четыре режима заставляют ИИ брать готовый код проекта: на 63 % меньше кода, на 55 % меньше выходных токенов, на 35 % дешевле, все скрытые проверки пройдены.

## Четыре режима

| Режим | Команда | Что делает |
|---|---|---|
| **Итог** | `/2cmd hindsight` | ИИ сначала делает, потом советует |
| **Готовое** (по умолчанию) | `/2cmd reuse` | Сначала готовый код, новый при нужде |
| **Спор** | `/2cmd pushback` | Сначала отметит лишнее, затем «Готовое» |
| **Примеры** | `/2cmd scout` | Внешние примеры на выбор (нужен веб-поиск) |

`/2cmd off` выключает · `/2cmd-review` ревью изменений; добавьте fix, commit или push, чтобы продолжить (кнопки панели Исправить · Коммит · Пуш вставляют их в поле) · `/2cmd-audit` ревью всего проекта

## Поддерживаемые инструменты

Инструменты с панелью поддерживаются полностью; в остальных есть четыре режима и команды ревью.

| Инструмент | Добавить | Вызов | Поддержка |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Десктоп</sub> | `/plugin install` | Панель · /2cmd | Полная |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Панель · /2cmd | Полная |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Десктоп</sub> | `codex plugin add` | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · расширенная панель | Полная<br><sub>Панель через команду 2cmd-codex</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Десктоп</sub> | Плагины → Добавить маркетплейс | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Десктоп</sub> | `dsh plugin add` | Панель · /2cmd | Полная |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Клонируйте репозиторий и запустите лаунчер | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Клонируйте репозиторий и запустите лаунчер | /2cmd · расширенная панель | Полная<br><sub>Неофициально; панель только при расширенном запуске</sub> |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Панель · /2cmd | Полная |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Десктоп</sub> | `agy plugin install` | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;·&nbsp;CodeBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Десктоп</sub> | Плагины → + | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;AI](../../INSTALL.md#workbuddy)&nbsp;<sub>Десктоп</sub> | Навыки → Наборы → + | /2cmd · расширенная панель | Полная<br><sub>Панель через расширенный запуск</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Ещё 20 с лишним](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code и другие</sub> | У каждого свой способ: см. инструкцию по установке | /2cmd | Частичная<br><sub>Панели пока нет</sub> |

[Подробная инструкция по установке →](../../INSTALL.md)

## Замеры

| Метрика | 2Cmd против работы без плагина |
|---|--:|
| Стоимость | **−35%** |
| Строк кода | **−63%** |
| Выходные токены | **−55%** |
| Время | **−52%** |
| Точность и безопасность | **+4%** |

Одна модель, 44 задачи, сравнение без плагина. Скрытые проверки: в первом прогоне 100 % против 96 %, в последнем у обоих 100 %. [Подробнее о тестах →](../../docs/showcase.md)

В разработке, ещё не выпущен.

## Благодарности

2Cmd начался как наша доработка [Ponytail](https://github.com/DietrichGebert/ponytail) для себя. После глубоких изменений, поддержки большего числа десктоп-приложений и языков и нового удобного процесса он стал отдельным брендом. Спасибо автору! Ponytail — работа DietrichGebert под лицензией MIT; его уведомление об авторских правах сохранено в [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
