import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const UNK = 0, FIL = 1, EMP = 2;

const SC = {
  pf: new Int32Array(71), pe: new Int32Array(71),
  fwd: new Uint8Array(71 * 71), bwd: new Uint8Array(71 * 71),
  canE: new Uint8Array(70), cov: new Int32Array(71),
};

function solveLine(line, clue, out, work) {
  work.n++;
  const L = line.length, k = clue.length;
  const { pf, pe, fwd, bwd, canE, cov } = SC;
  for (let i = 0; i < L; i++) {
    pf[i + 1] = pf[i] + (line[i] === FIL ? 1 : 0);
    pe[i + 1] = pe[i] + (line[i] === EMP ? 1 : 0);
  }
  const noFil = (a, b) => pf[b] - pf[a] === 0;
  const noEmp = (a, b) => pe[b] - pe[a] === 0;
  const W = L + 1;
  for (let i = 0; i <= L; i++) fwd[i] = noFil(0, i) ? 1 : 0;
  for (let j = 1; j <= k; j++) fwd[j * W] = 0;
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1], base = j * W, prev = (j - 1) * W;
    for (let i = 1; i <= L; i++) {
      let ok = line[i - 1] !== FIL && fwd[base + i - 1] === 1;
      const s = i - len;
      if (!ok && s >= 0 && noEmp(s, i)) {
        if (j === 1) ok = fwd[s] === 1;
        else ok = s >= 1 && line[s - 1] !== FIL && fwd[prev + s - 1] === 1;
      }
      fwd[base + i] = ok ? 1 : 0;
    }
  }
  if (fwd[k * W + L] !== 1) return false;
  for (let i = 0; i <= L; i++) bwd[k * W + i] = noFil(i, L) ? 1 : 0;
  for (let j = 0; j < k; j++) bwd[j * W + L] = 0;
  for (let j = k - 1; j >= 0; j--) {
    const len = clue[j], base = j * W, next = (j + 1) * W;
    for (let i = L - 1; i >= 0; i--) {
      let ok = line[i] !== FIL && bwd[base + i + 1] === 1;
      const e = i + len;
      if (!ok && e <= L && noEmp(i, e)) {
        if (j === k - 1) ok = bwd[k * W + e] === 1;
        else ok = e < L && line[e] !== FIL && bwd[next + e + 1] === 1;
      }
      bwd[base + i] = ok ? 1 : 0;
    }
  }
  for (let c = 0; c < L; c++) {
    canE[c] = 0;
    if (line[c] === FIL) continue;
    for (let j = 0; j <= k; j++) {
      if (fwd[j * W + c] === 1 && bwd[j * W + c + 1] === 1) { canE[c] = 1; break; }
    }
  }
  for (let c = 0; c <= L; c++) cov[c] = 0;
  for (let j = 0; j < k; j++) {
    const len = clue[j], prev = j * W, next = (j + 1) * W;
    for (let s = 0; s + len <= L; s++) {
      if (!noEmp(s, s + len)) continue;
      const left = j === 0 ? fwd[s] === 1 : s >= 1 && line[s - 1] !== FIL && fwd[prev + s - 1] === 1;
      if (!left) continue;
      const e = s + len;
      const right = j === k - 1 ? bwd[k * W + e] === 1 : e < L && line[e] !== FIL && bwd[next + e + 1] === 1;
      if (!right) continue;
      cov[s]++; cov[e]--;
    }
  }
  let run = 0;
  for (let c = 0; c < L; c++) {
    run += cov[c];
    const f = run > 0, e = canE[c] === 1;
    if (!f && !e) return false;
    out[c] = f && e ? UNK : f ? FIL : EMP;
  }
  return true;
}

function propagate(puz, grid, work, budget, dirtyR = null, dirtyC = null) {
  const { W, H, rows, cols } = puz;
  const rDirty = dirtyR ? dirtyR.slice() : new Uint8Array(H).fill(1);
  const cDirty = dirtyC ? dirtyC.slice() : new Uint8Array(W).fill(1);
  const rBuf = new Int8Array(W), rOut = new Int8Array(W);
  const cBuf = new Int8Array(H), cOut = new Int8Array(H);
  for (let more = true; more;) {
    more = false;
    for (let y = 0; y < H; y++) {
      if (!rDirty[y]) continue;
      rDirty[y] = 0;
      let unk = 0;
      for (let x = 0; x < W; x++) { rBuf[x] = grid[y * W + x]; if (rBuf[x] === UNK) unk++; }
      if (!unk) continue;
      if (work.n > budget) return 'stuck';
      if (!solveLine(rBuf, rows[y], rOut, work)) return 'contradiction';
      for (let x = 0; x < W; x++) {
        if (rOut[x] !== rBuf[x]) { grid[y * W + x] = rOut[x]; cDirty[x] = 1; more = true; }
      }
    }
    for (let x = 0; x < W; x++) {
      if (!cDirty[x]) continue;
      cDirty[x] = 0;
      let unk = 0;
      for (let y = 0; y < H; y++) { cBuf[y] = grid[y * W + x]; if (cBuf[y] === UNK) unk++; }
      if (!unk) continue;
      if (work.n > budget) return 'stuck';
      if (!solveLine(cBuf, cols[x], cOut, work)) return 'contradiction';
      for (let y = 0; y < H; y++) {
        if (cOut[y] !== cBuf[y]) { grid[y * W + x] = cOut[y]; rDirty[y] = 1; more = true; }
      }
    }
  }
  for (let i = 0; i < grid.length; i++) if (grid[i] === UNK) return 'stuck';
  return verifyGrid(puz, grid) ? 'solved' : 'contradiction';
}

function verifyGrid(puz, grid) {
  const { W, H, rows, cols } = puz;
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const clue = (cells) => {
    const out = [];
    let run = 0;
    for (const c of cells) {
      if (c === FIL) run++;
      else if (run > 0) { out.push(run); run = 0; }
    }
    if (run > 0) out.push(run);
    return out;
  };
  for (let y = 0; y < H; y++) if (!same(clue(grid.subarray(y * W, (y + 1) * W)), rows[y])) return false;
  for (let x = 0; x < W; x++) {
    const col = [];
    for (let y = 0; y < H; y++) col.push(grid[y * W + x]);
    if (!same(clue(col), cols[x])) return false;
  }
  return true;
}

function probe(puz, grid, work, budget) {
  let r = propagate(puz, grid, work, budget);
  if (r !== 'stuck' || work.n > budget) return r;
  const { W, H } = puz;
  for (let moved = true; moved;) {
    moved = false;
    for (let cell = 0; cell < grid.length; cell++) {
      if (grid[cell] !== UNK) continue;
      const cy = (cell / W) | 0, cx = cell % W;
      const dr = new Uint8Array(H), dc = new Uint8Array(W);
      dr[cy] = 1; dc[cx] = 1;
      const gA = grid.slice(); gA[cell] = FIL;
      const a = propagate(puz, gA, work, budget, dr, dc);
      if (a === 'solved') { grid.set(gA); return 'solved'; }
      const gB = grid.slice(); gB[cell] = EMP;
      const b = propagate(puz, gB, work, budget, dr, dc);
      if (b === 'solved' && a !== 'contradiction') { grid.set(gB); return 'solved'; }
      if (work.n > budget) return 'stuck';
      if (a === 'contradiction' && b === 'contradiction') return 'contradiction';
      let changed = false;
      if (a === 'contradiction') { grid.set(gB); changed = true; }
      else if (b === 'contradiction') { grid.set(gA); changed = true; }
      else {
        for (let i = 0; i < grid.length; i++) {
          if (grid[i] === UNK && gA[i] !== UNK && gA[i] === gB[i]) { grid[i] = gA[i]; changed = true; }
        }
        if (changed) {
          r = propagate(puz, grid, work, budget);
          if (r !== 'stuck') return r;
        }
      }
      if (changed) moved = true;
      if (work.n > budget) return 'stuck';
    }
  }
  return 'stuck';
}

function branchCell(puz, grid) {
  const { W, H } = puz;
  let best = -1, bestN = Infinity;
  for (let y = 0; y < H; y++) {
    let n = 0, first = -1;
    for (let x = 0; x < W; x++) if (grid[y * W + x] === UNK) { n++; if (first < 0) first = y * W + x; }
    if (n > 0 && n < bestN) { bestN = n; best = first; }
  }
  for (let x = 0; x < W; x++) {
    let n = 0, first = -1;
    for (let y = 0; y < H; y++) if (grid[y * W + x] === UNK) { n++; if (first < 0) first = y * W + x; }
    if (n > 0 && n < bestN) { bestN = n; best = first; }
  }
  return best;
}

function dfs(puz, grid, work, budget, nodes, cell = -1) {
  if (nodes.n > budget.nodes) return null;
  nodes.n++;
  let st;
  if (cell < 0) {
    st = propagate(puz, grid, work, budget.work);
  } else {
    const { W, H } = puz;
    const dr = new Uint8Array(H), dc = new Uint8Array(W);
    dr[(cell / W) | 0] = 1; dc[cell % W] = 1;
    st = propagate(puz, grid, work, budget.work, dr, dc);
  }
  if (st === 'contradiction' || work.n > budget.work) return null;
  if (st === 'solved') return grid;
  const branch = branchCell(puz, grid);
  if (branch < 0) return null;
  for (const v of [FIL, EMP]) {
    const g = grid.slice();
    g[branch] = v;
    const r = dfs(puz, g, work, budget, nodes, branch);
    if (r) return r;
    if (work.n > budget.work || nodes.n > budget.nodes) return null;
  }
  return null;
}

// ---- v4: banded RRR (relaxed-reflect-reflect) fallback for large puzzles ----
// Deterministic: seeded PRNG, fixed iteration budgets, no wall clock.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const RRR = {
  line: new Float64Array(70), out: new Float64Array(70),
  E: new Float64Array(71), F: new Float64Array(71),
  dp: new Float64Array(71 * 71), ch: new Uint8Array(71 * 71),
  lo: new Int32Array(71), hi: new Int32Array(71),
  x: new Float64Array(70 * 70), b: new Float64Array(70 * 70), a: new Float64Array(70 * 70),
};
function bandProject(xv, L, clue, out) {
  const { E, F, dp, ch, lo, hi } = RRR;
  const k = clue.length;
  let total = 0;
  for (let j = 0; j < k; j++) total += clue[j];
  const bandW = L - (total + (k > 0 ? k - 1 : 0)) + 2;
  let s = 0;
  for (let j = 0; j <= k; j++) { lo[j] = j === 0 ? 0 : s + (j - 1); if (j < k) s += clue[j]; }
  {
    let suf = 0;
    for (let j = k; j >= 0; j--) { hi[j] = j === k ? L : L - (suf + (k - j - 1)); if (j > 0) suf += clue[j - 1]; }
  }
  for (let i = 0; i < L; i++) { const v = xv[i]; E[i + 1] = E[i] + v * v; const d = 1 - v; F[i + 1] = F[i] + d * d; }
  for (let i = 0; i <= hi[0]; i++) { dp[i] = E[i]; ch[i] = 0; }
  for (let j = 1; j <= k; j++) {
    const len = clue[j - 1], base = j * bandW, prev = (j - 1) * bandW, lj = lo[j], lprev = lo[j - 1];
    for (let i = lj; i <= hi[j]; i++) {
      let best = Infinity, c = 0;
      if (i > lj) best = dp[base + (i - 1 - lj)] + xv[i - 1] * xv[i - 1];
      const st = i - len;
      if (st >= 0) {
        let cc;
        if (j === 1) cc = E[st] + (F[i] - F[st]);
        else if (st >= 1) cc = dp[prev + (st - 1 - lprev)] + xv[st - 1] * xv[st - 1] + (F[i] - F[st]);
        else cc = Infinity;
        if (cc < best) { best = cc; c = 1; }
      }
      dp[base + (i - lj)] = best; ch[base + (i - lj)] = c;
    }
  }
  for (let i = 0; i < L; i++) out[i] = 0;
  let j = k, i = L;
  while (j > 0) {
    const lj = lo[j];
    if (i < lj || i > hi[j]) { i--; continue; }
    if (ch[j * bandW + (i - lj)] === 1) {
      const len = clue[j - 1], st = i - len;
      for (let t = st; t < i; t++) out[t] = 1;
      i = j === 1 ? st : st - 1; j--;
    } else i--;
  }
}
// RRR: returns true if it found a verified solution and wrote it into grid (FIL/EMP).
// On failure the grid is restored to its input contents.
function rrrSolve(puz, grid, maxIter, seed) {
  const { W, H, rows, cols } = puz;
  RRR.used = 0;
  const N = W * H;
  const { line, out, x, b, a } = RRR;
  const rnd = mulberry32(seed);
  for (let i = 0; i < N; i++) x[i] = rnd();
  const beta = 0.5;
  const keep = grid.slice();
  for (let it = 0; it < maxIter; it++) {
    for (let cx = 0; cx < W; cx++) {
      for (let y = 0; y < H; y++) line[y] = x[y * W + cx];
      bandProject(line.subarray(0, H), H, cols[cx], out);
      for (let y = 0; y < H; y++) b[y * W + cx] = out[y];
    }
    for (let y = 0; y < H; y++) {
      for (let xx = 0; xx < W; xx++) line[xx] = 2 * b[y * W + xx] - x[y * W + xx];
      bandProject(line.subarray(0, W), W, rows[y], out);
      for (let xx = 0; xx < W; xx++) a[y * W + xx] = out[xx];
    }
    let same = true;
    for (let i = 0; i < N; i++) if (a[i] !== b[i]) { same = false; break; }
    if (same) {
      RRR.used = it + 1;
      for (let i = 0; i < N; i++) grid[i] = a[i] === 1 ? FIL : EMP;
      if (verifyGrid(puz, grid)) return true;
      grid.set(keep);
      return false;
    }
    for (let i = 0; i < N; i++) x[i] += beta * (a[i] - b[i]);
  }
  RRR.used = maxIter;
  return false;
}

function parsePuzzle(text) {
  const lines = text.trim().split('\n');
  const [W, H] = lines[0].split(' ').map(Number);
  const clue = (s) => s === '0' ? [] : s.split(' ').map(Number);
  const rows = lines.slice(1, 1 + H).map(clue);
  const cols = lines.slice(1 + H, 1 + H + W).map(clue);
  return { W, H, rows, cols };
}

let rrrLeft = 20000;
let idx = 0;
for (const id of readdirSync(I).sort()) {
  const puz = parsePuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const work = { n: 0 }, nodes = { n: 0 };
  const grid = new Int8Array(puz.W * puz.H);
  const N = puz.W * puz.H;
  idx++;
  let sol = null;
  if (N > 2500) {
    // Big tier: exact probe+DFS measured futile here (probe fixes ~1 cell per
    // 20k work; DFS explores ~85k nodes without solving). Go straight to RRR.
    const pr0 = propagate(puz, grid, work, 1000000);
    if (pr0 === 'solved') sol = grid;
    else if (rrrLeft > 0) {
      const it = Math.min(rrrLeft, 2000);
      if (rrrSolve(puz, grid, it, 12345 + puz.W * 1000 + puz.H * 37 + idx)) sol = grid;
      rrrLeft -= RRR.used;
    }
  } else {
    const probeCap = 120000;
    const dfsWork = 120000;
    const dfsNodes = 20000;
    const pr = probe(puz, grid, work, probeCap);
    sol = pr === 'solved' ? grid
      : pr === 'contradiction' ? null
      : dfs(puz, grid, { n: 0 }, { work: dfsWork, nodes: dfsNodes }, nodes);
    if (!sol && rrrLeft > 0) {
      const it = Math.min(rrrLeft, 8000);
      if (rrrSolve(puz, grid, it, 12345 + puz.W * 1000 + puz.H * 37 + idx)) sol = grid;
      rrrLeft -= RRR.used;
    }
  }
  const out = [];
  for (let y = 0; y < puz.H; y++) {
    let s = '';
    for (let x = 0; x < puz.W; x++) s += (sol ?? grid)[y * puz.W + x] === FIL ? '#' : '.';
    out.push(s);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), out.join('\n') + '\n');
}
