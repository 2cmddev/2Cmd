# 2026-12-02 · 2Cmd 0.0.1, Opus 5.5, 3 runs

The first benchmark of 2Cmd itself (earlier result files measured the project some of its code comes from).

- Harness: `benchmarks/agentic/run.py --all --arms baseline,2cmd --models opus --runs 3 --workers 6`,
  headless Claude Code 2.1.334, default effort. `2cmd` loads this repo as a plugin (`TWOCMD_PLUGIN_DIR`);
  `baseline` loads none. Run dir `runs/20261202-015846` (270 cells; kept locally, not in the repo).
- **32 of the 45 tasks counted.** The 12 template tickets did not run: the FastAPI template fixture was
  not on this machine (they failed at setup and cost nothing). `vibe-md2html` is left out of both arms:
  the baseline session hangs on it in this environment (no output in 300 s, also when re-run by hand).
- 18 of the 32 have hidden correctness and safety checks; 14 are open "build me" requests.

| 2Cmd vs no skill (geometric mean of per-task medians) | |
|---|--:|
| Lines of code | **42%** (▼ 58%) |
| Output tokens | **50%** (▼ 50%) |
| Cost | **70%** (▼ 30%) |
| Time | **56%** (▼ 44%) |
| Hidden checks passed | **100%** (54/54) vs no skill 96% (52/54) |

Per task, 2Cmd wrote less code in 28 of 32 tasks and more in none; it was faster in 31. Mean cost per
session: no skill $0.228, 2Cmd $0.133 (list price). The largest cuts are on the open requests (for example
`vibe-adventure` 813 → 86 lines, `vibe-rename` 501 → 54); on small surgical fixes the two are close.

Not measured here: the template tickets, other models, and completeness judging (`complete.py`).
