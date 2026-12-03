<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<h3 align="center">함께 쓰는 도구</h3>

<div align="center">
<table>
  <tr>
    <td align="center"><b>데스크톱</b></td>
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
<sub><a href="../../INSTALL.md">그 밖에 20여 개 →</a></sub>
</div>

2Cmd는 Claude Code, Codex, ZCode, DeepSeek Harness 등 20개 이상의 AI 코딩 도구를 지원하는 무료 오픈소스 플러그인입니다. 네 가지 모드로 AI가 프로젝트의 기존 코드를 재사용합니다: 실측 코드 62% 감소, 출력 토큰 54% 감소, 비용 35% 절감, 숨은 검사 모두 통과.

## 네 가지 모드

| 모드 | 명령 | 하는 일 |
|---|---|---|
| **뒷북** | `/2cmd lite` | AI가 작업을 마친 뒤 개선점을 제안 |
| **재사용 우선** (기본) | `/2cmd full` | 기존 코드를 먼저 쓰고 필요할 때만 새로 작성 |
| **딴지** | `/2cmd ultra` | 불필요한 점 먼저 지적, 이후 재사용 우선과 동일 |
| **참고 찾기** | `/2cmd scout` | 외부 사례 중에서 직접 선택 (웹 검색 필요) |

`/2cmd off` 끄기 · `/2cmd-review` 변경을 리뷰합니다. fix, commit, push를 붙이면 수정·커밋·푸시까지 (패널의 「수정 · 커밋 · 푸시」 버튼이 입력창에 넣어 줍니다) · `/2cmd-audit` 프로젝트 전체 리뷰

## 지원 도구

패널이 있는 도구는 완전 지원, 나머지는 네 가지 모드와 리뷰 명령을 쓸 수 있습니다.

| 도구 | 추가 | 사용 | 지원 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>데스크톱</sub> | `/plugin install` | 패널 · /2cmd | 완전 지원 |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | 패널 · /2cmd | 완전 지원 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>데스크톱</sub> | `codex plugin add` | /2cmd · 확장 패널 | 완전 지원<br><sub>확장 실행기로 패널 사용 (macOS)</sub> |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 확장 패널 | 완전 지원<br><sub>패널은 2cmd-codex 명령으로 실행 (macOS)</sub> |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>데스크톱</sub> | 플러그인 → 마켓플레이스 추가 | /2cmd · 확장 패널 | 완전 지원<br><sub>확장 실행기로 패널 사용 (macOS)</sub> |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>데스크톱</sub> | `dsh plugin add` | 패널 · /2cmd | 완전 지원 |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | 저장소를 clone한 뒤 런처 실행 | /2cmd · 확장 패널 | 완전 지원<br><sub>확장 실행기로 패널 사용 (macOS)</sub> |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | 저장소를 clone한 뒤 런처 실행 | /2cmd · 확장 패널 | 완전 지원<br><sub>비공식, 패널은 확장판으로 실행해야 함 (macOS)</sub> |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | 패널 · /2cmd | 완전 지원 |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>데스크톱</sub> | `agy plugin install` | /2cmd | 일부 지원<br><sub>약관상 화면을 바꿀 수 없음</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;·&nbsp;CodeBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>데스크톱</sub> | 플러그인 → + | /2cmd | 일부 지원<br><sub>아직 패널 없음</sub> |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy&nbsp;AI](../../INSTALL.md#workbuddy)&nbsp;<sub>데스크톱</sub> | 스킬 → 묶음 → + | /2cmd (대화별) | 일부 지원<br><sub>패널 없음, 모드는 해당 대화에서만 유지</sub> |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[그 밖에 20여 개](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code 등</sub> | 도구마다 방식이 다름: 설치 안내 참고 | /2cmd | 일부 지원<br><sub>아직 패널 없음</sub> |

[자세한 설치 안내 →](../../INSTALL.md)

## 실측

| 항목 | 2Cmd vs 플러그인 없음 |
|---|--:|
| 비용 | **−35%** |
| 코드 줄 수 | **−62%** |
| 출력 토큰 | **−54%** |
| 시간 | **−48%** |
| 정확성 / 안전성 | **100% vs 96%** |

같은 모델, 44개 작업, 플러그인 없음과 비교. 숨은 검사 통과율 100% (없음 96%). [테스트 자세히 →](../../docs/showcase.md)

개발 중이며 아직 정식 출시 전입니다.

## 감사의 말

2Cmd는 [Ponytail](https://github.com/DietrichGebert/ponytail)을 저희가 쓰려고 다듬은 버전에서 시작했습니다. 더 많은 데스크톱 앱과 언어를 지원하고 사용 흐름을 새로 만들면서 독립 브랜드가 되었습니다. 원작자에게 감사드립니다! Ponytail은 DietrichGebert의 작품(MIT 라이선스)이며, 원작자의 저작권 고지는 [LICENSE](../../LICENSE)에 남아 있습니다.

[MIT](../../LICENSE)
