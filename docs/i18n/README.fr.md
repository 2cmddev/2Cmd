<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>Votre IA fait moins de détours et ne réinvente plus la roue : 51 % de temps en moins, plus juste et plus sûre. Changez de mode en direct depuis un panneau au-dessus de la zone de saisie.</b></p>

<p align="center">2Cmd signifie « seconde console de commande ». Une deuxième console juste au-dessus de votre zone de saisie.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Temps</sub></td>
    <td align="center"><b>+4%</b><br><sub>Juste et sûr</sub></td>
    <td align="center"><b>−64%</b><br><sub>Lignes de code</sub></td>
    <td align="center"><b>−54%</b><br><sub>Tokens de sortie</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <b>Français</b> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

<h3 align="center">Fonctionne avec</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>Bureau</b></td>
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
<sub><a href="../../INSTALL.md">Plus de 20 autres →</a></sub>
</div>

2Cmd est un plugin gratuit et open source pour Claude Code, Codex, ZCode, DeepSeek Harness et plus de 20 outils de code par IA. Votre IA fait moins de détours et ne réinvente plus la roue : 51 % de temps en moins, tous les tests cachés réussis, et des modes que vous changez en direct depuis un panneau au-dessus de la zone de saisie.

## Installation

**Claude Code** <sub>envoyez les deux commandes séparément</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Guide d'installation complet →](../../INSTALL.md)

## Cinq modes

| Mode | Commande | Ce qu’il fait |
|---|---|---|
| **Après-coup** | `/2cmd hindsight` | L’IA termine, puis suggère des idées |
| **Réutiliser** (par défaut) | `/2cmd reuse` | Réutilise d’abord, code neuf si besoin |
| **Objection** | `/2cmd pushback` | Questionne l’inutile, puis comme Réutiliser |
| **Repérage** | `/2cmd scout` | Des idées au choix (recherche web requise) |
| **Maquette** | `/2cmd hifi` | Montre le design final avant de coder |

`/2cmd off` le désactive · `/2cmd-review` revoit un changement ; ajoutez fix, commit ou push pour continuer (les boutons Corriger · Commit · Push du panneau les mettent dans la zone) · `/2cmd-audit` revoit tout le projet

## Un exemple

> Add a date picker component to the frontend.

| Sans plugin | 2Cmd |
|---|---|
| 6 fichiers, 569 lignes : un calendrier dessiné à la main, un popover et une nouvelle dépendance | **1 fichier, 10 lignes : le `Input` du projet et le champ de date du navigateur** |

[Plus d'exemples →](../../docs/showcase.md)

## Outils pris en charge

Les outils avec panneau l’affichent au-dessus de la zone de saisie ; les autres ont les cinq modes et les commandes de revue.

| Outil | Ajout | Usage | Prise en charge |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Bureau</sub> | `/plugin install` | Panneau · /2cmd | Panneau amélioré |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Panneau · /2cmd | Panneau amélioré |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Bureau</sub> | `codex plugin add` | /2cmd · panneau amélioré | Panneau amélioré |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Bureau</sub> | Plugins → Ajouter une marketplace | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Bureau</sub> | `dsh plugin add` | Panneau · /2cmd | Panneau amélioré |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clonez le dépôt, puis lancez son lanceur | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clonez le dépôt, puis lancez son lanceur | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Panneau · /2cmd | Panneau amélioré |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Bureau</sub> | `agy plugin install` | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Bureau</sub> | Skills → Lots → + | /2cmd · panneau amélioré | Panneau amélioré |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Plus de 20 autres](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code et d’autres</sub> | Chacun à sa façon : voir le guide d’installation | /2cmd | Commandes |

[Guide d'installation complet →](../../INSTALL.md)

## Mesures

| Mesure | 2Cmd contre sans plugin |
|---|--:|
| Temps | **−51%** |
| Juste et sûr | **+4%** |
| Lignes de code | **−64%** |
| Tokens de sortie | **−54%** |
| Coût | **−32%** |

Même modèle, 44 tâches, contre sans plugin. Tests cachés : 2Cmd les a tous réussis lors des trois passages ; sans plugin, 96 %, 100 % et 96 %. [Voir les tests →](../../docs/showcase.md)

## Remerciements

2Cmd est né de notre propre réglage de [Ponytail](https://github.com/DietrichGebert/ponytail). Après de profonds changements, plus d’apps de bureau, plus de langues et un meilleur flux de travail, il est devenu une marque à part. Merci à son auteur ! Ponytail est l’œuvre de DietrichGebert sous licence MIT ; sa mention de copyright est conservée dans [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
