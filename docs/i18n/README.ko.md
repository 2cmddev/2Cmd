<!-- Built by site/build.js from site/texts/ and site/support.js. Edit those, then run: node site/build.js -->
<p align="center"><img src="../../assets/icon.svg" width="120" alt="2Cmd"></p>

<h1 align="center">2Cmd</h1>

<p align="center"><b>AI가 돌아가지 않고 바퀴를 다시 만들지 않습니다. 시간은 51% 줄고, 더 정확하고 안전합니다. 입력창 위 실시간 패널에서 모드를 바로 바꿉니다.</b></p>

<p align="center">2Cmd는 “두 번째 콘솔”이라는 뜻입니다. 입력창 바로 위에 있는 두 번째 콘솔입니다.</p>

<div align="center">
<table>
  <tr>
    <td align="center"><b>−51%</b><br><sub>시간</sub></td>
    <td align="center"><b>+4%</b><br><sub>정확성 / 안전성</sub></td>
    <td align="center"><b>−64%</b><br><sub>코드 줄 수</sub></td>
    <td align="center"><b>−54%</b><br><sub>출력 토큰</sub></td>
  </tr>
</table>
</div>

<p align="center"><a href="https://2cmd.dev">2cmd.dev</a></p>

<p align="center"><a href="../../README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b> · <a href="README.es.md">Español</a> · <a href="README.pt.md">Português</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <a href="README.ru.md">Русский</a> · <a href="README.vi.md">Tiếng Việt</a></p>

<p align="center"><img src="../../assets/screenshot-en.png" width="800" alt="2Cmd"></p>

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
    <td align="center"><a href="../../INSTALL.md" title="Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code">…</a></td>
  </tr>
</table>
<sub><a href="../../INSTALL.md">그 밖에 20여 개 →</a></sub>
</div>

2Cmd는 Claude Code, Codex, ZCode, DeepSeek Harness 등 20개가 넘는 AI 코딩 도구를 지원하는 무료 오픈소스 플러그인입니다. AI가 돌아가지 않고 바퀴를 다시 만들지 않습니다: 실측 시간 51% 단축, 숨은 검사 모두 통과. 입력창 위 실시간 패널에서 모드를 바로 바꿉니다.

## 설치

**Claude Code** <sub>두 명령은 따로 보내세요</sub>

```
/plugin marketplace add 2cmddev/2Cmd
/plugin install 2cmd@2cmd
```

**Codex**

```
codex plugin marketplace add 2cmddev/2Cmd
codex plugin add 2cmd@2cmd
```

[자세한 설치 안내 →](../../INSTALL.md)

## 다섯 가지 모드

| 모드 | 명령 | 하는 일 |
|---|---|---|
| **뒷북** | `/2cmd hindsight` | AI가 작업을 마친 뒤 개선점을 제안 |
| **재사용 우선** (기본) | `/2cmd reuse` | 기존 코드를 먼저 쓰고 필요할 때만 새로 작성 |
| **딴지** | `/2cmd pushback` | 불필요한 점 먼저 지적, 이후 재사용 우선과 동일 |
| **참고 찾기** | `/2cmd scout` | 외부 사례 중에서 직접 선택 (웹 검색 필요) |
| **하이파이** | `/2cmd hifi` | 코딩 전에 완성 디자인 시안을 먼저 보여 줌 |

`/2cmd off` 끄기 · `/2cmd-review` 변경을 리뷰합니다. fix, commit, push를 붙이면 수정·커밋·푸시까지 (패널의 「수정 · 커밋 · 푸시」 버튼이 입력창에 넣어 줍니다) · `/2cmd-audit` 프로젝트 전체 리뷰

## 예시 하나

> Add a date picker component to the frontend.

| 플러그인 없음 | 2Cmd |
|---|---|
| 파일 6개, 569줄: 달력을 직접 그리고 팝오버와 새 의존성까지 추가 | **파일 1개, 10줄: 프로젝트에 있던 `Input`과 브라우저 기본 날짜 입력을 사용** |

[더 많은 예시 →](../../docs/showcase.md)

## 지원 도구

패널이 있는 도구는 입력창 위에 패널을 보여 주고, 나머지는 다섯 가지 모드와 리뷰 명령을 쓸 수 있습니다.

| 도구 | 추가 | 사용 | 지원 |
|---|---|---|---|
| <img src="../../assets/tools/claude-desktop.svg" width="20" height="20" alt="">&nbsp;[Claude](../../INSTALL.md#claude-code)&nbsp;<sub>데스크톱</sub> | `/plugin install` | 패널 · /2cmd | 확장 패널 |
| <img src="../../assets/tools/claude-code.svg" width="20" height="20" alt="">&nbsp;[Claude&nbsp;Code](../../INSTALL.md#claude-code)&nbsp;<sub>CLI</sub> | `/plugin install` | 패널 · /2cmd | 확장 패널 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex](../../INSTALL.md#codex)&nbsp;<sub>데스크톱</sub> | `codex plugin add` | /2cmd · 확장 패널 | 확장 패널 |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/codex-dark.svg"><img src="../../assets/tools/codex.svg" width="20" height="20" alt=""></picture>&nbsp;[Codex&nbsp;CLI](../../INSTALL.md#codex)&nbsp;<sub>CLI</sub> | `codex plugin add` | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/zcode.svg" width="20" height="20" alt="">&nbsp;[ZCode](../../INSTALL.md#zcode)&nbsp;<sub>데스크톱</sub> | 플러그인 → 마켓플레이스 추가 | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/dsh.svg" width="20" height="20" alt="">&nbsp;[DeepSeek&nbsp;Harness](../../INSTALL.md#deepseek-harness-dsh)&nbsp;<sub>데스크톱</sub> | `dsh plugin add` | 패널 · /2cmd | 확장 패널 |
| <img src="../../assets/tools/orca.svg" width="20" height="20" alt="">&nbsp;[Orca](../../INSTALL.md#orca)&nbsp;<sub>ADE</sub> | 저장소를 clone한 뒤 런처 실행 | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/t3.svg" width="20" height="20" alt="">&nbsp;[T3&nbsp;Code](../../INSTALL.md#t3-code)&nbsp;<sub>ADE</sub> | 저장소를 clone한 뒤 런처 실행 | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/paseo.svg" width="20" height="20" alt="">&nbsp;[Paseo](../../INSTALL.md#paseo)&nbsp;<sub>ADE</sub> | `paseo plugin install` | 패널 · /2cmd | 확장 패널 |
| <img src="../../assets/tools/antigravity.svg" width="20" height="20" alt="">&nbsp;[Antigravity](../../INSTALL.md#antigravity)&nbsp;<sub>데스크톱</sub> | `agy plugin install` | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/workbuddy.svg" width="20" height="20" alt="">&nbsp;[WorkBuddy](../../INSTALL.md#workbuddy)&nbsp;<sub>데스크톱</sub> | 스킬 → 묶음 → + | /2cmd · 확장 패널 | 확장 패널 |
| <img src="../../assets/tools/copilot.svg" width="20" height="20" alt=""> <img src="../../assets/tools/gemini.svg" width="20" height="20" alt=""> <img src="../../assets/tools/opencode.svg" width="20" height="20" alt=""> <picture><source media="(prefers-color-scheme: dark)" srcset="../../assets/tools/cursor-dark.svg"><img src="../../assets/tools/cursor.svg" width="20" height="20" alt=""></picture> <img src="../../assets/tools/kimi.svg" width="20" height="20" alt="">&nbsp;[그 밖에 20여 개](../../INSTALL.md)<br><sub>Copilot CLI, Gemini CLI, OpenCode, Cursor, Kimi Code 등</sub> | 도구마다 방식이 다름: 설치 안내 참고 | /2cmd | 명령 지원 |

[자세한 설치 안내 →](../../INSTALL.md)

## 실측

| 항목 | 2Cmd vs 플러그인 없음 |
|---|--:|
| 시간 | **−51%** |
| 정확성 / 안전성 | **+4%** |
| 코드 줄 수 | **−64%** |
| 출력 토큰 | **−54%** |
| 비용 | **−32%** |

같은 모델, 44개 작업, 플러그인 없음과 비교. 숨은 검사: 2Cmd는 세 번 모두 전부 통과, 플러그인 없음은 96%, 100%, 96%. [테스트 자세히 →](../../docs/showcase.md)

## 감사의 말

2Cmd는 [Ponytail](https://github.com/DietrichGebert/ponytail)을 저희가 쓰려고 다듬은 버전에서 시작했습니다. 더 많은 데스크톱 앱과 언어를 지원하고 사용 흐름을 새로 만들면서 독립 브랜드가 되었습니다. 원작자에게 감사드립니다! Ponytail은 DietrichGebert의 작품(MIT 라이선스)이며, 원작자의 저작권 고지는 [LICENSE](../../LICENSE)에 남아 있습니다.

[MIT](../../LICENSE)
