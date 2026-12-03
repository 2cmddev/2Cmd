<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">Funciona com</h3>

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
<sub><a href="../../INSTALL.md">Mais de 20 outras →</a></sub>
</div>

2Cmd é um plugin gratuito e de código aberto para Claude Code, Codex, ZCode, DeepSeek Harness e mais de 20 ferramentas de programação com IA. Quatro modos fazem a IA reutilizar o código do seu projeto: 62% menos código, 54% menos tokens de saída, 35% menos custo e todos os testes ocultos aprovados.

## Quatro modos

| Modo | Comando | O que faz |
|---|---|---|
| **Revisão** | `/2cmd lite` | A IA termina e depois sugere melhorias |
| **Reusar** (padrão) | `/2cmd full` | Reutiliza antes, código novo se preciso |
| **Objeção** | `/2cmd ultra` | Questiona o excesso e segue como Reusar |
| **Explorar** | `/2cmd scout` | Ideias externas (requer pesquisa na web) |

`/2cmd off` desliga · `/2cmd-review` revisa uma mudança; adicione fix, commit ou push para continuar (os botões Corrigir · Commit · Push do painel os colocam na caixa) · `/2cmd-audit` revisa o projeto inteiro

## Ferramentas compatíveis

As que têm painel têm suporte completo; as outras têm os quatro modos e os comandos de revisão.

| Ferramenta | Adicionar | Uso | Suporte |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt=""> [Claude](../../INSTALL.md#claude-code)<br><sub>Desktop</sub> | `/plugin install` | Painel · /2cmd | Completo |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt=""> [Claude Code](../../INSTALL.md#claude-code)<br><sub>CLI</sub> | `/plugin install` | Painel · /2cmd | Completo |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex](../../INSTALL.md#codex)<br><sub>Desktop</sub> | `codex plugin add` | /2cmd · painel avançado | Completo<br><sub>Painel pelo iniciador avançado (macOS)</sub> |
| <img src="../../assets/tools/codex.svg" width="20" height="20" alt=""> [Codex CLI](../../INSTALL.md#codex)<br><sub>CLI</sub> | `codex plugin add` | /2cmd | Parcial<br><sub>Ainda sem painel no terminal</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt=""> [ZCode](../../INSTALL.md#zcode)<br><sub>Desktop</sub> | Plugins → Adicionar marketplace | /2cmd · painel avançado | Completo<br><sub>Painel pelo iniciador avançado (macOS)</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt=""> [DeepSeek Harness](../../INSTALL.md#deepseek-harness-dsh)<br><sub>Desktop</sub> | `dsh plugin add` | Painel · /2cmd | Completo |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt=""> [Antigravity](../../INSTALL.md#antigravity)<br><sub>Desktop</sub> | `agy plugin install` | /2cmd | Parcial<br><sub>Os termos impedem mudar a interface</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy · CodeBuddy](../../INSTALL.md#workbuddy)<br><sub>Desktop</sub> | Plugins → + | /2cmd | Parcial<br><sub>Ainda sem painel</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt=""> [WorkBuddy AI](../../INSTALL.md#workbuddy)<br><sub>Desktop</sub> | Skills → Pacotes → + | /2cmd (por chat) | Parcial<br><sub>Sem painel; os modos valem por um chat</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt=""> [Mais de 20 outras](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code e outras</sub> | Cada uma do seu jeito: veja o guia de instalação | /2cmd | Parcial<br><sub>Ainda sem painel</sub> |

## Medido

| Medida | 2Cmd contra sem plugin |
|---|--:|
| Custo | **−35%** |
| Linhas de código | **−62%** |
| Tokens de saída | **−54%** |
| Tempo | **−48%** |
| Correto e seguro | **100% vs 96%** |

Mesmo modelo, 44 tarefas, contra sem plugin; testes ocultos aprovados 100% contra 96%. [Ver os testes →](../../docs/showcase.md)

Em desenvolvimento, ainda não lançado.

## Créditos

2Cmd começou como nossa versão ajustada do [Ponytail](https://github.com/DietrichGebert/ponytail). Depois de mudanças profundas, mais apps desktop, mais idiomas e um fluxo melhor, virou uma marca própria. Obrigado ao autor! Ponytail é de DietrichGebert sob a licença MIT; o aviso de copyright está mantido em [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
