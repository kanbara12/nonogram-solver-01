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

function parsePuzzle(text) {
  const lines = text.trim().split('\n');
  const [W, H] = lines[0].split(' ').map(Number);
  const clue = (s) => s === '0' ? [] : s.split(' ').map(Number);
  const rows = lines.slice(1, 1 + H).map(clue);
  const cols = lines.slice(1 + H, 1 + H + W).map(clue);
  return { W, H, rows, cols };
}

for (const id of readdirSync(I).sort()) {
  const puz = parsePuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const work = { n: 0 }, nodes = { n: 0 };
  const grid = new Int8Array(puz.W * puz.H);
  const N = puz.W * puz.H;
  const probeCap = N > 2500 ? 20000 : 120000;
  const dfsWork = N > 2500 ? 30000 : 120000;
  const dfsNodes = N > 2500 ? 3000 : 20000;
  const pr = probe(puz, grid, work, probeCap);
  const sol = pr === 'solved' ? grid
    : pr === 'contradiction' ? null
    : dfs(puz, grid, { n: 0 }, { work: dfsWork, nodes: dfsNodes }, nodes);
  const out = [];
  for (let y = 0; y < puz.H; y++) {
    let s = '';
    for (let x = 0; x < puz.W; x++) s += (sol ?? grid)[y * puz.W + x] === FIL ? '#' : '.';
    out.push(s);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), out.join('\n') + '\n');
}
