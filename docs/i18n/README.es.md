<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>Tu IA da menos rodeos y deja de reinventar la rueda: un 51 % menos de tiempo, más correcta y más segura. Cambia de modo en vivo desde un panel sobre el cuadro de mensaje.</b></p>

<p align="center">2Cmd significa «segunda consola de comandos». Una segunda consola justo encima de tu cuadro de mensaje.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Tiempo</sub></td>
    <td align="center"><b>+4%</b><br><sub>Correcto y seguro</sub></td>
    <td align="center"><b>−64%</b><br><sub>Líneas de código</sub></td>
    <td align="center"><b>−54%</b><br><sub>Tokens de salida</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <b>Español</b> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

<h3 align="center">Funciona con</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Escritorio</b></td>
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
<sub><a href="../../INSTALL.md">Más de 20 más →</a></sub>
</div>

2Cmd es un plugin gratuito y de código abierto para Claude Code, Codex, ZCode, DeepSeek Harness y más de 20 herramientas de programación con IA. Tu IA da menos rodeos y deja de reinventar la rueda: un 51 % menos de tiempo, todas las pruebas ocultas superadas y modos que cambias en vivo desde un panel sobre el cuadro de mensaje.

## Instalación

**Claude Code** <sub>envía los dos comandos por separado</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Guía de instalación completa →](../../INSTALL.md)

## Cinco modos

| Modo | Comando | Qué hace |
|---|---|---|
| **Repaso** | `/2cmd hindsight` | La IA termina y luego sugiere mejoras |
| **Reutilizar** (predeterminado) | `/2cmd reuse` | Reutiliza primero, código nuevo si hace falta |
| **Réplica** | `/2cmd pushback` | Cuestiona lo innecesario; luego, Reutilizar |
| **Explorar** | `/2cmd scout` | Busca ideas fuera (requiere búsqueda web) |
| **Maqueta** | `/2cmd hifi` | Muestra el diseño final antes de programar |

`/2cmd off` lo desactiva · `/2cmd-review` revisa un cambio; añade fix, commit o push para seguir (los botones Corregir · Commit · Push del panel los ponen en el cuadro) · `/2cmd-audit` revisa todo el proyecto

## Un ejemplo

> Add a date picker component to the frontend.

| Sin plugin | 2Cmd |
|---|---|
| 6 archivos, 569 líneas: un calendario hecho a mano, un popover y una dependencia nueva | **1 archivo, 10 líneas: el `Input` del propio proyecto y el selector de fecha del navegador** |

[Más ejemplos →](../../docs/showcase.md)

## Herramientas compatibles

Las que tienen panel lo muestran sobre el cuadro de mensaje; las demás tienen los cinco modos y los comandos de revisión.

| Herramienta | Añadir | Uso | Soporte |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Escritorio</sub> | `/plugin install` | Panel · /2cmd | Panel mejorado |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Panel · /2cmd | Panel mejorado |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Escritorio</sub> | `codex plugin add` | /2cmd · panel mejorado | Panel mejorado |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Escritorio</sub> | Plugins → Añadir marketplace | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Escritorio</sub> | `dsh plugin add` | Panel · /2cmd | Panel mejorado |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clona el repo y ejecuta su lanzador | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clona el repo y ejecuta su lanzador | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Panel · /2cmd | Panel mejorado |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Escritorio</sub> | `agy plugin install` | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Escritorio</sub> | Skills → Paquetes → + | /2cmd · panel mejorado | Panel mejorado |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Más de 20 más](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code y otras</sub> | Cada una a su manera: ver la guía de instalación | /2cmd | Comandos |

[Guía de instalación completa →](../../INSTALL.md)

## Medido

| Medida | 2Cmd frente a sin plugin |
|---|--:|
| Tiempo | **−51%** |
| Correcto y seguro | **+4%** |
| Líneas de código | **−64%** |
| Tokens de salida | **−54%** |
| Coste | **−32%** |

Mismo modelo, 44 tareas, frente a sin plugin. Pruebas ocultas: 2Cmd las superó todas en las tres rondas; sin plugin, 96 %, 100 % y 96 %. [Ver las pruebas →](../../docs/showcase.md)

## Créditos

2Cmd nació como nuestra versión ajustada de [Ponytail](https://github.com/DietrichGebert/ponytail). Tras cambios profundos, más apps de escritorio, más idiomas y un mejor flujo de trabajo, se convirtió en su propia marca. ¡Gracias a su autor! Ponytail es de DietrichGebert con licencia MIT; su aviso de copyright se conserva en [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
