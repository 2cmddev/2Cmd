# 2026-12-04 · 2Cmd 0.0.1 (renamed modes, opening snapshot), Opus 5.5, 3 runs

A re-run of the 2026-12-02 benchmark after two changes: the mode names (`full` is now `reuse`) and the
opening snapshot (`hooks/2cmd-map.js`: uncommitted files, check commands and top-level folders before the
codebase map). The rules themselves did not change.

- Harness: `benchmarks/agentic/run.py --arms baseline,2cmd --models opus --runs 3 --workers 6`, headless
  Claude Code 2.1.336, default effort. `2cmd` loads this repo as a plugin (`TWOCMD_PLUGIN_DIR`); `baseline`
  loads none. One run dir, kept locally and not in the repo: `runs/20261204-053742`, with the FastAPI
  template at `cd83fc1` as `TWOCMD_TMPL`. 264 cells, none failed to run.
- **44 of the 45 tasks**, as before: `vibe-md2html` is left out of both arms.
- Cells run outside any git repo, so the snapshot's git line never shows here; the check commands, the
  top-level folders and the map do, in the template tickets.

| 2Cmd vs no skill (geometric mean of per-task medians) | all 44 | template 12 | 12-02, all 44 |
|---|--:|--:|--:|
| Lines of code | **37%** (▼ 63%) | 32% | 38% |
| Output tokens | **45%** (▼ 55%) | 37% | 46% |
| Cost | **65%** (▼ 35%) | 53% | 65% |
| Time | **48%** (▼ 52%) | 41% | 52% |
| Turns | 78% (▼ 22%) | 62% | – |
| Hidden checks passed (18 tasks) | 54/54 vs no skill 54/54 | – | 54/54 vs 52/54 |

Per task, 2Cmd wrote less code in 39 of 44 and more in none, used fewer output tokens in 40, cost less in
35 and was faster in all 44. Mean cost per session: no skill $0.263, 2Cmd $0.150 (list price). The one
failed cell overall was the no-skill arm on the open request `vibe-adventure` (1 of 3 runs).

Against 12-02 the numbers are within run-to-run noise: time a little better, the rest the same. This run
cannot tell the snapshot's share apart, since both changes are in the 2Cmd arm. On hidden checks the no-skill
arm passed every cell this time, so the 12-02 gap (96% vs 100%) did not repeat.

Not measured here: other models, and completeness judging (`complete.py`).
