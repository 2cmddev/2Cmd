<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <b>Español</b> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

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
    <td align="center"><a href="../../INSTALL.md#github-copilot-cli"><img src="../../assets/tools/copilot.svg" width="36" height="36" alt=""><br><sub>Copilot CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#gemini-cli"><img src="../../assets/tools/gemini.svg" width="36" height="36" alt=""><br><sub>Gemini CLI</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#opencode"><img src="../../assets/tools/opencode.svg" width="36" height="36" alt=""><br><sub>OpenCode</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#cursor"><picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="36" height="36" alt=""></picture><br><sub>Cursor</sub></a></td>
    <td align="center"><a href="../../INSTALL.md#kimi-code"><img src="../../assets/tools/kimi.svg" width="36" height="36" alt=""><br><sub>Kimi Code</sub></a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">Más de 20 más →</a></sub>
</div>

2Cmd es un plugin gratuito y de código abierto para Claude Code, Codex, ZCode, DeepSeek Harness y más de 20 herramientas de programación con IA. Cuatro modos hacen que la IA reutilice el código de tu proyecto: 62 % menos código, 54 % menos tokens de salida, 35 % menos coste y todas las pruebas ocultas superadas.

## Cuatro modos

| Modo | Comando | Qué hace |
|---|---|---|
| **Repaso** | `/2cmd lite` | La IA termina y luego sugiere mejoras |
| **Reutilizar** (predeterminado) | `/2cmd full` | Reutiliza primero, código nuevo si hace falta |
| **Réplica** | `/2cmd ultra` | Cuestiona lo innecesario; luego, Reutilizar |
| **Explorar** | `/2cmd scout` | Busca ideas fuera (requiere búsqueda web) |

`/2cmd off` lo desactiva · `/2cmd-review` revisa un cambio; añade fix, commit o push para seguir (los botones Corregir · Commit · Push del panel los ponen en el cuadro) · `/2cmd-audit` revisa todo el proyecto

## Herramientas compatibles

Las que tienen panel son compatibles del todo; las demás tienen los cuatro modos y los comandos de revisión.

| Herramienta | Añadir | Uso | Soporte |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Escritorio</sub> | `/plugin install` | Panel · /2cmd | Completo |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Panel · /2cmd | Completo |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Escritorio</sub> | `codex plugin add` | /2cmd · panel mejorado | Completo<br><sub>Panel con el lanzador mejorado (macOS)</sub> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · panel mejorado | Completo<br><sub>Panel con el comando 2cmd-codex (macOS)</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Escritorio</sub> | Plugins → Añadir marketplace | /2cmd · panel mejorado | Completo<br><sub>Panel con el lanzador mejorado (macOS)</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Escritorio</sub> | `dsh plugin add` | Panel · /2cmd | Completo |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clona el repo y ejecuta su lanzador | /2cmd · panel mejorado | Completo<br><sub>Panel con el lanzador mejorado (macOS)</sub> |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clona el repo y ejecuta su lanzador | /2cmd · panel mejorado | Completo<br><sub>No oficial; el panel requiere el inicio mejorado (macOS)</sub> |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Panel · /2cmd | Completo |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Escritorio</sub> | `agy plugin install` | /2cmd | Parcial<br><sub>Sus términos impiden cambiar la interfaz</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;·&nbsp;CodeBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Escritorio</sub> | Plugins → + | /2cmd | Parcial<br><sub>Aún sin panel</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;AI](../../INSTALL.md#workbuddy)&nbsp;<sub>Escritorio</sub> | Skills → Paquetes → + | /2cmd (por chat) | Parcial<br><sub>Sin panel; los modos duran un chat</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Más de 20 más](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code y otras</sub> | Cada una a su manera: ver la guía de instalación | /2cmd | Parcial<br><sub>Aún sin panel</sub> |

[Guía de instalación completa →](../../INSTALL.md)

## Medido

| Medida | 2Cmd frente a sin plugin |
|---|--:|
| Coste | **−35%** |
| Líneas de código | **−62%** |
| Tokens de salida | **−54%** |
| Tiempo | **−48%** |
| Correcto y seguro | **100% vs 96%** |

Mismo modelo, 44 tareas, frente a sin plugin; pruebas ocultas superadas 100 % frente a 96 %. [Ver las pruebas →](../../docs/showcase.md)

En desarrollo, aún sin publicar.

## Créditos

2Cmd nació como nuestra versión ajustada de [Ponytail](https://github.com/DietrichGebert/ponytail). Tras cambios profundos, más apps de escritorio, más idiomas y un mejor flujo de trabajo, se convirtió en su propia marca. ¡Gracias a su autor! Ponytail es de DietrichGebert con licencia MIT; su aviso de copyright se conserva en [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
