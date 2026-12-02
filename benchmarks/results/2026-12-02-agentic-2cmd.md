# 2026-12-02 · 2Cmd 0.0.1, Opus 5.5, 3 runs

The first benchmark of 2Cmd itself (earlier result files measured the project some of its code comes from).

- Harness: `benchmarks/agentic/run.py --arms baseline,2cmd --models opus --runs 3 --workers 6`, headless
  Claude Code 2.1.334, default effort. `2cmd` loads this repo as a plugin (`TWOCMD_PLUGIN_DIR`); `baseline`
  loads none. Two run dirs, kept locally and not in the repo: `runs/20261202-015846` (all tasks; the
  template tickets failed at setup there because the fixture was missing) and `runs/20261202-024913` (the
  12 template tickets, with the FastAPI template at `cd83fc1` as `TWOCMD_TMPL`). 264 cells counted.
- **44 of the 45 tasks.** `vibe-md2html` is left out of both arms: the baseline session hangs on it in this
  environment (no output in 300 s, also when re-run by hand).
- 12 template tickets in a real FastAPI + React repo, 18 tasks with hidden correctness and safety checks,
  14 open "build me" requests.

| 2Cmd vs no skill (geometric mean of per-task medians) | all 44 | template 12 |
|---|--:|--:|
| Lines of code | **38%** (▼ 62%) | 29% |
| Output tokens | **46%** (▼ 54%) | 37% |
| Cost | **65%** (▼ 35%) | 54% |
| Time | **52%** (▼ 48%) | 43% |
| Hidden checks passed | **100%** (54/54) vs no skill 96% (52/54) | – |

Per task, 2Cmd wrote less code in 39 of 44 and more in none; it was faster in 41. Mean cost per session:
no skill $0.265, 2Cmd $0.148 (list price). The largest cuts are on front-end tickets and open requests
(for example a date picker 567 → 10 lines, a colour picker 474 → 51, `vibe-adventure` 813 → 86); on
small surgical fixes the two are close.

Not measured here: other models, and completeness judging (`complete.py`).
