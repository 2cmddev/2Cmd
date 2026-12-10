<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>ИИ меньше ходит кругами и не изобретает велосипед: на 51 % меньше времени, точнее и безопаснее. Режимы переключаются на живой панели над полем ввода.</b></p>

<p align="center">2Cmd значит «вторая командная консоль». Вторая консоль прямо над полем ввода.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Время</sub></td>
    <td align="center"><b>+4%</b><br><sub>Точность и безопасность</sub></td>
    <td align="center"><b>−64%</b><br><sub>Строк кода</sub></td>
    <td align="center"><b>−54%</b><br><sub>Выходные токены</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <b>Русский</b> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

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

2Cmd — бесплатный плагин с открытым кодом для Claude Code, Codex, ZCode, DeepSeek Harness и более 20 инструментов ИИ-программирования. ИИ меньше ходит кругами и не изобретает велосипед: на 51 % меньше времени, все скрытые проверки пройдены, а режимы переключаются на живой панели над полем ввода.

## Установка

**Claude Code** <sub>отправьте две команды по отдельности</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Подробная инструкция по установке →](../../INSTALL.md)

## Пять режимов

| Режим | Команда | Что делает |
|---|---|---|
| **Итог** | `/2cmd hindsight` | ИИ сначала делает, потом советует |
| **Готовое** (по умолчанию) | `/2cmd reuse` | Сначала готовый код, новый при нужде |
| **Спор** | `/2cmd pushback` | Сначала отметит лишнее, затем «Готовое» |
| **Примеры** | `/2cmd scout` | Внешние примеры на выбор (нужен веб-поиск) |
| **Макет** | `/2cmd hifi` | Перед кодом показывает готовый макет |

`/2cmd off` выключает · `/2cmd-review` ревью изменений; добавьте fix, commit или push, чтобы продолжить (кнопки панели Исправить · Коммит · Пуш вставляют их в поле) · `/2cmd-audit` ревью всего проекта

## Один пример

> Add a date picker component to the frontend.

| Без плагина | 2Cmd |
|---|---|
| 6 файлов, 569 строк: самописный календарь, всплывающее окно и новая зависимость | **1 файл, 10 строк: готовый `Input` проекта и встроенное поле даты браузера** |

[Ещё примеры →](../../docs/showcase.md)

## Поддерживаемые инструменты

В инструментах с панелью она стоит над полем ввода; в остальных есть пять режимов и команды ревью.

| Инструмент | Добавить | Вызов | Поддержка |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Десктоп</sub> | `/plugin install` | Панель · /2cmd | Расширенная панель |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Панель · /2cmd | Расширенная панель |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Десктоп</sub> | `codex plugin add` | /2cmd · расширенная панель | Расширенная панель |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Десктоп</sub> | Плагины → Добавить маркетплейс | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Десктоп</sub> | `dsh plugin add` | Панель · /2cmd | Расширенная панель |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Клонируйте репозиторий и запустите лаунчер | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Клонируйте репозиторий и запустите лаунчер | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Панель · /2cmd | Расширенная панель |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Десктоп</sub> | `agy plugin install` | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Десктоп</sub> | Навыки → Наборы → + | /2cmd · расширенная панель | Расширенная панель |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Ещё 20 с лишним](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code и другие</sub> | У каждого свой способ: см. инструкцию по установке | /2cmd | Команды |

[Подробная инструкция по установке →](../../INSTALL.md)

## Замеры

| Метрика | 2Cmd против работы без плагина |
|---|--:|
| Время | **−51%** |
| Точность и безопасность | **+4%** |
| Строк кода | **−64%** |
| Выходные токены | **−54%** |
| Стоимость | **−32%** |

Одна модель, 44 задачи, сравнение без плагина. Скрытые проверки: 2Cmd прошёл все во всех трёх прогонах; без плагина 96 %, 100 % и 96 %. [Подробнее о тестах →](../../docs/showcase.md)

## Благодарности

2Cmd начался как наша доработка [Ponytail](https://github.com/DietrichGebert/ponytail) для себя. После глубоких изменений, поддержки большего числа десктоп-приложений и языков и нового удобного процесса он стал отдельным брендом. Спасибо автору! Ponytail — работа DietrichGebert под лицензией MIT; его уведомление об авторских правах сохранено в [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
