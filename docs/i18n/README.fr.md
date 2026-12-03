<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <b>Français</b> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">Fonctionne avec</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Bureau</b></td>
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
<sub><a href="../../INSTALL.md">Plus de 20 autres →</a></sub>
</div>

2Cmd est un plugin gratuit et open source pour Claude Code, Codex, ZCode, DeepSeek Harness et plus de 20 outils de code par IA. Quatre modes font réutiliser à l’IA le code de votre projet : 62 % de code en moins, 54 % de tokens de sortie en moins, 35 % de coût en moins, tous les tests cachés réussis.

## Quatre modes

| Mode | Commande | Ce qu’il fait |
|---|---|---|
| **Après-coup** | `/2cmd lite` | L’IA termine, puis suggère des idées |
| **Réutiliser** (par défaut) | `/2cmd full` | Réutilise d’abord, code neuf si besoin |
| **Objection** | `/2cmd ultra` | Questionne l’inutile, puis comme Réutiliser |
| **Repérage** | `/2cmd scout` | Des idées au choix (recherche web requise) |

`/2cmd off` le désactive · `/2cmd-review` revoit un changement ; ajoutez fix, commit ou push pour continuer (les boutons Corriger · Commit · Push du panneau les mettent dans la zone) · `/2cmd-audit` revoit tout le projet

## Outils pris en charge

Les outils avec panneau sont pris en charge complètement ; les autres ont les quatre modes et les commandes de revue.

| Outil | Ajout | Usage | Prise en charge |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt=""> [Claude](../../INSTALL.md#claude-code)<br><sub>Bureau</sub> | `/plugin install` | Panneau · /2cmd | Complète |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt=""> [Claude Code](../../INSTALL.md#claude-code)<br><sub>CLI</sub> | `/plugin install` | Panneau · /2cmd | Complète |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex](../../INSTALL.md#codex)<br><sub>Bureau</sub> | `codex plugin add` | /2cmd · panneau amélioré | Complète<br><sub>Panneau via le lanceur amélioré (macOS)</sub> |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex CLI](../../INSTALL.md#codex)<br><sub>CLI</sub> | `codex plugin add` | /2cmd | Partielle<br><sub>Pas encore de panneau dans le terminal</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt=""> [ZCode](../../INSTALL.md#zcode)<br><sub>Bureau</sub> | Plugins → Ajouter une marketplace | /2cmd · panneau amélioré | Complète<br><sub>Panneau via le lanceur amélioré (macOS)</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt=""> [DeepSeek Harness](../../INSTALL.md#deepseek-harness-dsh)<br><sub>Bureau</sub> | `dsh plugin add` | Panneau · /2cmd | Complète |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt=""> [Antigravity](../../INSTALL.md#antigravity)<br><sub>Bureau</sub> | `agy plugin install` | /2cmd | Partielle<br><sub>Ses conditions interdisent de modifier l’interface</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy · CodeBuddy](../../INSTALL.md#workbuddy)<br><sub>Bureau</sub> | Plugins → + | /2cmd | Partielle<br><sub>Pas encore de panneau</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy AI](../../INSTALL.md#workbuddy)<br><sub>Bureau</sub> | Skills → Lots → + | /2cmd (par chat) | Partielle<br><sub>Pas de panneau ; les modes durent un chat</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt=""> [Plus de 20 autres](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code et d’autres</sub> | Chacun à sa façon : voir le guide d’installation | /2cmd | Partielle<br><sub>Pas encore de panneau</sub> |

## Mesures

| Mesure | 2Cmd contre sans plugin |
|---|--:|
| Coût | **−35%** |
| Lignes de code | **−62%** |
| Tokens de sortie | **−54%** |
| Temps | **−48%** |
| Juste et sûr | **100% vs 96%** |

Même modèle, 44 tâches, contre sans plugin ; tests cachés réussis à 100 % contre 96 %. [Voir les tests →](../../docs/showcase.md)

En développement, pas encore publié.

## Remerciements

2Cmd est né de notre propre réglage de [Ponytail](https://github.com/DietrichGebert/ponytail). Après de profonds changements, plus d’apps de bureau, plus de langues et un meilleur flux de travail, il est devenu une marque à part. Merci à son auteur ! Ponytail est l’œuvre de DietrichGebert sous licence MIT ; sa mention de copyright est conservée dans [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
