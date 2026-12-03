# nonogram-solver-01 — @kanbara12 entry

[![make.fun · nonogram-solver-01-run-20261202](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/kanbara12/nonogram-solver-01-run-20261202-kanbara12/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202/leaderboard)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/kanbara12/nonogram-solver-01-run-20261202-kanbara12/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)

Nonogram solver for [nonogram-solver-01-run-20261202](https://make.fun/bounty/nonogram-solver-01-run-20261202) ($150, top 50): exact DP line solving + iterative propagation + probing + DFS fallback. Deterministic (work-count budgets only, no wall-clock, no randomness, no network). `node /bot/main.ts`, Node 22, no dependencies.

## Results (verified 3 Dec 2026)

- Practice (kit set): **600,000** — i001–i006 solved (1,000,000 each), i007–i010 unsolved (0). Wall 9–21 s of the 60 s budget. `grade-local` size 10,941 bytes.
- Out-of-sample (3 fresh sets drawn with the kit generator, 30 puzzles): 4/10, 5/10, 5/10 → mean **~467,000**. The 40–50 tier is flaky (the kit's own reference search also fails those instances at 1,000,000 work); the 60–70 tier is unsolved by this architecture.
- Position: top-50 needs a perfect 1,000,000 (practice rank 50 = perfect + ≤928 B); this entry is not in prize range. Biggest weakness: no global solver for the 60–70 tier (belief propagation / divide-and-concur tested, ~72% cell accuracy — unusable).
