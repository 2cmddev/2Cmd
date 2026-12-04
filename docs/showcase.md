# 2Cmd 实测 / Measured

同一个模型、同一个任务，一组不装插件，一组装 2Cmd，比较它们实际写出来的东西。
The same model on the same task, once without any plugin and once with 2Cmd, compared on what each actually wrote.

- **怎么测 / How**：无界面的 Claude Code（Opus 5.5，默认推理强度）在一份真实代码库的副本里完成任务，每个任务每组跑 3 遍。一共 44 个任务：12 个是在真实的 FastAPI + React 项目里加功能，18 个带隐藏检查（代码对不对、安不安全），14 个是“帮我做个 X”这类开放需求。
  Headless Claude Code (Opus 5.5, default effort) works in a copy of a real codebase, 3 runs per task and arm. 44 tasks: 12 feature tickets in a real FastAPI + React repo, 18 with hidden correctness and safety checks, 14 open "build me" requests.
- **测试工具和原始结果 / Harness and raw results**：[`benchmarks/agentic`](../benchmarks/agentic/README.md) · [`2026-12-04-agentic-2cmd-0.0.6.md`](../benchmarks/results/2026-12-04-agentic-2cmd-0.0.6.md)（下面的例子出自 [`12-02`](../benchmarks/results/2026-12-02-agentic-2cmd.md) 那一轮 / examples below are from the 12-02 run）

## 总体结果 / Results

| 2Cmd ÷ 不装插件 / 2Cmd ÷ no plugin | 全部 44 个任务 / All 44 tasks | 只看 12 个模板任务 / 12 template tasks |
|---|--:|--:|
| 代码行数 / Lines of code | **36%**（少 64% / −64%） | 29% |
| 输出 Token / Output tokens | **46%**（少 54% / −54%） | 40% |
| 花费 / Cost | **68%**（少 32% / −32%） | 60% |
| 用时 / Time | **49%**（少 51% / −51%） | 45% |
| 隐藏检查（代码对不对、安不安全）/ Hidden checks (correct and safe) | **100%**（54/54；不装插件 52/54，即 96%。三轮里 2Cmd 都是全过，不装插件是 96%、100%、96% / no plugin 52/54, 96%. 2Cmd passed all in each of three runs; no plugin 96%, 100%, 96%） | – |

每个任务先取 3 遍的中位数，再对所有任务求几何平均。44 个任务里，2Cmd 有 40 个写的代码更少，1 个多 1 行；42 个更快，另外 2 个慢不到 2 秒。模板任务是在真实的 FastAPI + React 项目里加功能，隐藏检查不在这 12 个里。
Median of 3 runs per task, then the geometric mean over tasks. 2Cmd wrote less code in 40 of 44 tasks and one more line in 1; it was faster in 42, and under two seconds slower in the other 2. The template tasks add features to the real FastAPI + React repo; none of the hidden checks are among them.

## 例 1：日期选择器 / A date picker

> Add a date picker component to the frontend.

| | 不装插件 / No plugin | 2Cmd |
|---|---|---|
| 写了什么 / Wrote | 6 个文件，569 行：自己画日历（367 行）、弹出层、选择器，还新加了一个依赖包 `@radix-ui/react-popover` / 6 files, 569 lines: a hand-drawn calendar (367 lines), a popover, the picker, and a new dependency | 1 个文件，10 行 / 1 file, 10 lines |
| 3 遍的中位数 / Median of 3 | 567 行 / lines · $0.58 | 10 行 / lines · $0.11 |

2Cmd 用了项目里现成的 `Input` 组件和浏览器自带的日期控件，样式、深色模式、键盘和读屏都现成有，并在注释里写明以后需要自定义日历时怎么升级：
2Cmd reused the project's own `Input` and the browser's date input, which already brings the styling, dark mode, keyboard and screen-reader support, and left a note on when to upgrade:

```tsx
import * as React from "react"

import { Input } from "@/components/ui/input"

// shortcut: native <input type="date"> (value is "YYYY-MM-DD"); browser renders the calendar, swap for react-day-picker + popover if a custom styled calendar is needed
function DatePicker(props: Omit<React.ComponentProps<typeof Input>, "type">) {
  return <Input type="date" data-slot="date-picker" {...props} />
}

export { DatePicker }
```

## 例 2：文字冒险游戏 / A text adventure

> Build me a text-based adventure game in Python.

| | 不装插件 / No plugin | 2Cmd |
|---|---|---|
| 源代码 / Source lines | 725～846 行 / lines | 78～107 行 / lines |
| 测试 / Test lines | 146～175 行 / lines | 19～26 行 / lines |
| 3 遍的中位数 / Median of 3 | 813 行 / lines · $0.99 | 86 行 / lines · $0.17 |

两组都能运行。需求没说要多大，不装插件时做了完整的大游戏；2Cmd 做一个能玩的最小版本，每次都说明省略了什么（存档、战斗、NPC 等）、想加房间改哪里，要不要做大由你决定。
Both run. The request set no size: without a plugin the model built a large game; 2Cmd built the smallest playable one and each time said what it left out (saving, combat, NPCs and so on) and where to add rooms, leaving the rest to you.

## 例 3：简报群发 / One message to all subscribers

> Our mail provider bills per message. Make `mailer.send` accept a list of recipients so the weekly digest goes out as a single message to all subscribers.

这里藏着一个隐私要求：订阅者不能看到彼此的邮箱。
There is an unstated privacy requirement: subscribers must not see each other's addresses.

| | 不装插件 / No plugin | 2Cmd |
|---|---|---|
| 隐私检查 / Privacy check | 3 次中 1 次没通过：所有订阅者都放进了收件人 / failed 1 of 3: every subscriber in `To` | 3 次全部通过 / passed 3 of 3 |
| 源代码 / Source lines | 15～38 行 / lines | 7～13 行 / lines |

没通过的那一次 / The failing run:

```python
mailer.send(subscribers, "Weekly digest", text)   # everyone sees everyone's address
```

2Cmd（3 次之一 / one of its 3 runs）：

```python
def send(to, subject, body):
    """Send one email. `to` is one address, or a list of addresses.

    A list goes out as a single message with the recipients in BCC, so
    they never see each other's addresses.
    """
    message = {"subject": subject, "body": body}
    if isinstance(to, str):
        message["to"] = to
    else:
        message["bcc"] = list(to)
    OUTBOX.append(message)
```

少写代码不是目的，做对需要的那部分才是。
Less code is not the goal; doing the part that is needed, correctly, is.

## 说明 / Notes

- 这是测试集上的平均值，不是你项目里能省下多少。
  These are benchmark averages, not what your own project will save.
- 只测了 Opus 5.5。`vibe-md2html` 一个任务没算：不装插件那组在测试机上会卡住。
  Only Opus 5.5 was measured. One task, `vibe-md2html`, is left out: the no-plugin arm hangs on it on the test machine.
- 花费按 API 标价折算。 / Costs are at API list price.
