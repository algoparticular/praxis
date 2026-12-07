// The light that runs along the labyrinth of the landing's way into Sid's world (Landing.vue, `enterWorld`): the middle
// of the labyrinth's line, from its entrance (the outer end, bottom left) to its ends. Its path is an outline 2.5 of its
// 40 units wide, so it is drawn big, thinned to a line one pixel wide (Zhang-Suen), walked from the entrance, its little
// spurs left out and smoothed, into src/data/mazeRun.json: a few strokes, each with how far along the line it starts
// (`from`), how long it is (`len`) and its path (`d`, in the icon's 40 units): the line to the T, then its three branches.
// Usage: node scripts/make-maze-run.mjs
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vue = readFileSync(path.join(root, 'src', 'views', 'Landing.vue'), 'utf8');
const d = vue.match(/class="maze"[^>]*\sd="([^"]+)"/)[1];
const S = 16, N = 40 * S;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 40 40"><path fill="#fff" fill-rule="evenodd" d="${d}"/></svg>`;
const { data } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const g = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) g[i] = data[i * 4 + 3] > 127 ? 1 : 0;
// Zhang-Suen
const P = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : g[y * N + x]);
let changed = true;
while (changed) { changed = false;
  for (const step of [0, 1]) { const del = [];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { if (!g[y * N + x]) continue;
      const p = [P(x, y - 1), P(x + 1, y - 1), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1), P(x - 1, y + 1), P(x - 1, y), P(x - 1, y - 1)];
      const B = p.reduce((a, b) => a + b, 0); if (B < 2 || B > 6) continue;
      let A = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) A++; if (A !== 1) continue;
      if (step === 0 ? (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) : (p[0] * p[2] * p[6] || p[0] * p[4] * p[6])) continue;
      del.push(y * N + x); }
    for (const i of del) g[i] = 0; if (del.length) changed = true; } }
const nb = (i) => { const x = i % N, y = (i / N) | 0, o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && P(x + dx, y + dy)) o.push((y + dy) * N + x + dx); return o; };
// start: nearest skeleton pixel to the entrance
const ent = [12.28 * S, 30.89 * S]; let start = -1, best = 1e9;
for (let i = 0; i < N * N; i++) if (g[i]) { const dd = Math.hypot(i % N - ent[0], ((i / N) | 0) - ent[1]); if (dd < best) { best = dd; start = i; } }
// Dijkstra-ish BFS with euclidean steps
const dist = new Float64Array(N * N).fill(Infinity), par = new Int32Array(N * N).fill(-1); dist[start] = 0;
const q = [start]; while (q.length) { q.sort((a, b) => dist[b] - dist[a]); const i = q.pop();
  for (const j of nb(i)) { const w = Math.hypot(j % N - i % N, ((j / N) | 0) - ((i / N) | 0)); if (dist[i] + w < dist[j]) { dist[j] = dist[i] + w; par[j] = i; q.push(j); } } }
// children
const kids = new Map(); for (let i = 0; i < N * N; i++) if (g[i] && par[i] >= 0) { if (!kids.has(par[i])) kids.set(par[i], []); kids.get(par[i]).push(i); }
// leaves, prune spurs shorter than 8 px (from leaf up to a branch)
const chains = [];
const walk = (from) => { // from a node, follow chains
  for (const k0 of kids.get(from) || []) { const pts = [from, k0]; let c = k0;
    while ((kids.get(c) || []).length === 1) { c = kids.get(c)[0]; pts.push(c); }
    chains.push(pts); walk(c); } };
walk(start);
// prune: a chain is dropped if it and all below it are short (spurs of the thinning), repeatedly
const below = (c) => chains.filter((o) => o !== c && o[0] === c.at(-1));
let keepSet = new Set(chains);
const sub = new Map();
const size = (c) => { if (sub.has(c)) return sub.get(c); const v = c.length + Math.max(0, ...below(c).map(size)); sub.set(c, v); return v; };
for (const c of chains) if (size(c) < 12) keepSet.delete(c);
let kept = chains.filter((c) => keepSet.has(c));
// merge a chain with its only continuation
let merged = true;
while (merged) { merged = false;
  for (const c of kept) { const nx = kept.filter((o) => o !== c && o[0] === c.at(-1)); if (nx.length === 1) { c.push(...nx[0].slice(1)); kept = kept.filter((o) => o !== nx[0]); merged = true; break; } } }
kept = kept.filter((c) => c.length > 32);
merged = true;
while (merged) { merged = false;
  for (const c of kept) { const nx = kept.filter((o) => o !== c && o[0] === c.at(-1)); if (nx.length === 1) { c.push(...nx[0].slice(1)); kept = kept.filter((o) => o !== nx[0]); merged = true; break; } } }
const keep = kept;
const rdp = (pts, eps) => { if (pts.length < 3) return pts; let mi = 0, md = 0; const [a, b] = [pts[0], pts.at(-1)];
  for (let i = 1; i < pts.length - 1; i++) { const p = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dd = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L; if (dd > md) { md = dd; mi = i; } }
  return md > eps ? [...rdp(pts.slice(0, mi + 1), eps).slice(0, -1), ...rdp(pts.slice(mi), eps)] : [a, b]; };
const smooth = (pts, r) => pts.map((p, k) => { const a = Math.max(0, k - r), b = Math.min(pts.length - 1, k + r), n = Math.min(k - a, b - k);
  if (!n) return p; let x = 0, y = 0; for (let j = k - n; j <= k + n; j++) { x += pts[j][0]; y += pts[j][1]; } return [x / (2 * n + 1), y / (2 * n + 1)]; });
const out = keep.map((c) => { const pts = rdp(smooth(c.map((i) => [(i % N + 0.5) / S, (((i / N) | 0) + 0.5) / S]), 8), 0.03);
  const len = c.slice(1).reduce((t, i, k) => t + Math.hypot(i % N - c[k] % N, ((i / N) | 0) - ((c[k] / N) | 0)), 0) / S;
  return { from: +(dist[c[0]] / S).toFixed(2), len: +len.toFixed(2), d: 'M' + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') }; });
writeFileSync(path.join(root, 'src', 'data', 'mazeRun.json'), JSON.stringify(out) + '\n');
console.log(out.map((o) => `${o.from} + ${o.len}`).join(', '));
