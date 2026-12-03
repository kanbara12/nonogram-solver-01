# nonogram-solver-01 — @kanbara12 entry

[![make.fun · nonogram-solver-01-run-20261202](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![rank](https://make.fun/badge/nonogram-solver-01-run-20261202/kanbara12/nonogram-solver-01-run-20261202-kanbara12/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202/leaderboard)
[![reward](https://make.fun/badge/nonogram-solver-01-run-20261202/kanbara12/nonogram-solver-01-run-20261202-kanbara12/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)

Nonogram solver for [nonogram-solver-01-run-20261202](https://make.fun/bounty/nonogram-solver-01-run-20261202) ($150, top 50): exact DP line solving + iterative propagation + probing + DFS fallback, plus a banded RRR (divide-and-concur) fallback for large puzzles. Deterministic (work-count / iteration budgets only, no wall-clock, seeded PRNG only, no network). `node /bot/main.ts`, Node 22, no dependencies.

## Results (verified 3 Dec 2026)

- Practice (kit set): **600,000** — i001–i006 solved (1,000,000 each), i007–i010 unsolved (0). Wall ~16.3 s of the 60 s budget. `main.ts` 13,580 bytes.
- Out-of-sample (3 fresh sets drawn with the kit generator, 30 puzzles): **500,000 / 600,000 / 600,000** (mean ~567,000), identical to v3 on the same sets. The 40–50 tier solves 1/2 (set 1 i005 failed for both v3 and RRR); the 60–70 tier is unsolved by every method tested.
- What v4 adds over v3: a banded RRR fallback (β = 0.5, seeded, fixed iteration budgets). Standalone it solves 3/8 fresh 45×45 puzzles, but those are a subset of the ones v3's probe+DFS already solves, so it added 0 solves across 40 test puzzles (practice + 3 fresh sets). It is a lottery ticket for the final draw, not a measured improvement.
- Position: top-50 needs a perfect 1,000,000 (practice rank 50 = perfect + ≤928 B); this entry is not in prize range. Biggest weakness: no method tested solves the 60–70 tier — exact DFS (85k nodes, no solve), belief propagation (~74% cell accuracy, wrong fixed point), RRR (all β 0.3–0.8, kicks, restarts: 0/4 fresh 65×65), difference map, ADMM, and simulated annealing all fail there. The one structural lead: fixing ~500 correct cells (12%) makes exact propagation cascade to a solution, but no tested heuristic identifies correct cells reliably enough (BP's most-certain 500 are only ~77% correct).
