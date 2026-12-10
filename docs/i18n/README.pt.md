<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>Sua IA faz menos desvios e para de reinventar a roda: 51% menos tempo, mais correta e mais segura. Troque de modo ao vivo num painel acima da caixa de mensagem.</b></p>

<p align="center">2Cmd significa “segundo console de comandos”. Um segundo console logo acima da sua caixa de mensagem.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>Tempo</sub></td>
    <td align="center"><b>+4%</b><br><sub>Correto e seguro</sub></td>
    <td align="center"><b>−64%</b><br><sub>Linhas de código</sub></td>
    <td align="center"><b>−54%</b><br><sub>Tokens de saída</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

<h3 align="center">Funciona com</h3>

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
<sub><a href="../../INSTALL.md">Mais de 20 outras →</a></sub>
</div>

2Cmd é um plugin gratuito e de código aberto para Claude Code, Codex, ZCode, DeepSeek Harness e mais de 20 ferramentas de programação com IA. Sua IA faz menos desvios e para de reinventar a roda: 51% menos tempo, todos os testes ocultos aprovados e modos que você troca ao vivo num painel acima da caixa de mensagem.

## Instalação

**Claude Code** <sub>envie os dois comandos separadamente</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[Guia de instalação completo →](../../INSTALL.md)

## Cinco modos

| Modo | Comando | O que faz |
|---|---|---|
| **Revisão** | `/2cmd hindsight` | A IA termina e depois sugere melhorias |
| **Reusar** (padrão) | `/2cmd reuse` | Reutiliza antes, código novo se preciso |
| **Objeção** | `/2cmd pushback` | Questiona o excesso e segue como Reusar |
| **Explorar** | `/2cmd scout` | Ideias externas (requer pesquisa na web) |
| **Maquete** | `/2cmd hifi` | Mostra o design final antes de codar |

`/2cmd off` desliga · `/2cmd-review` revisa uma mudança; adicione fix, commit ou push para continuar (os botões Corrigir · Commit · Push do painel os colocam na caixa) · `/2cmd-audit` revisa o projeto inteiro

## Um exemplo

> Add a date picker component to the frontend.

| Sem plugin | 2Cmd |
|---|---|
| 6 arquivos, 569 linhas: um calendário feito à mão, um popover e uma dependência nova | **1 arquivo, 10 linhas: o `Input` do próprio projeto e o campo de data do navegador** |

[Mais exemplos →](../../docs/showcase.md)

## Ferramentas compatíveis

As que têm painel o mostram acima da caixa de mensagem; as outras têm os cinco modos e os comandos de revisão.

| Ferramenta | Adicionar | Uso | Suporte |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>Desktop</sub> | `/plugin install` | Painel · /2cmd | Painel avançado |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | Painel · /2cmd | Painel avançado |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>Desktop</sub> | `codex plugin add` | /2cmd · painel avançado | Painel avançado |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>Desktop</sub> | Plugins → Adicionar marketplace | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>Desktop</sub> | `dsh plugin add` | Painel · /2cmd | Painel avançado |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | Clone o repositório e rode o iniciador | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | Clone o repositório e rode o iniciador | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | Painel · /2cmd | Painel avançado |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>Desktop</sub> | `agy plugin install` | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>Desktop</sub> | Skills → Pacotes → + | /2cmd · painel avançado | Painel avançado |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[Mais de 20 outras](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code e outras</sub> | Cada uma do seu jeito: veja o guia de instalação | /2cmd | Comandos |

[Guia de instalação completo →](../../INSTALL.md)

## Medido

| Medida | 2Cmd contra sem plugin |
|---|--:|
| Tempo | **−51%** |
| Correto e seguro | **+4%** |
| Linhas de código | **−64%** |
| Tokens de saída | **−54%** |
| Custo | **−32%** |

Mesmo modelo, 44 tarefas, contra sem plugin. Testes ocultos: o 2Cmd passou em todos nas três rodadas; sem plugin, 96%, 100% e 96%. [Ver os testes →](../../docs/showcase.md)

## Créditos

2Cmd começou como nossa versão ajustada do [Ponytail](https://github.com/DietrichGebert/ponytail). Depois de mudanças profundas, mais apps desktop, mais idiomas e um fluxo melhor, virou uma marca própria. Obrigado ao autor! Ponytail é de DietrichGebert sob a licença MIT; o aviso de copyright está mantido em [LICENSE](../../LICENSE).

[MIT](../../LICENSE)
