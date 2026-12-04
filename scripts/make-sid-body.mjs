// Sid's body for his world (src/lab/sid/sid.json), reshaped as Vipassana's card draws him: his big round head, the thin
// pinch of his neck and his small round belly (December 2026; his first, from Nekkhamma's Sid, was an oval). It reads
// the light of his body on the card (public/cards/1440/31.webp) row by row, from the top of his head to his bottom, and
// writes it over his silhouette in his own units (the same rows, the same height), with his eyes and his hatching where
// the card has them. His line, his limbs and the rest of sid.json are kept (scripts/make-sid-lab.mjs made them).
// Usage: node scripts/make-sid-body.mjs (over sid.json as scripts/make-sid-lab.mjs makes it: run that first)
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'src', 'lab', 'sid', 'sid.json');
const rig = JSON.parse(await readFile(file, 'utf8'));

// Where he is on the card (px of its 1440 picture): the box round him, where his body ends (his light, at his bottom),
// and the middle of his belly across
const BOX = { left: 520, top: 620, width: 460, height: 460 }, BODY_END = 420, MID = 203;
// (his hands lie on his belly and his hatching on its left side: there the rows are not read but drawn round, as the
// card's belly is, from where they are still clear)
const ROUND_FROM = 362;
const { data } = await sharp(path.join(root, 'public', 'cards', '1440', '31.webp')).extract(BOX).raw().toBuffer({ resolveWithObject: true });
const light = (x, y) => { const i = (y * BOX.width + x) * 3; return data[i] > 170 && data[i + 1] > 190 && data[i + 2] > 150; };
const spans = [];
for (let y = 0; y < BOX.height; y++) {
    let a = -1, b = -1;
    for (let x = 40; x < 330; x++) if (light(x, y)) { if (a < 0) a = x; b = x; }
    spans[y] = a < 0 ? null : [a, b];
}
// (the belly under the hands: an ellipse through the last clear row, closing at his bottom)
const [la, lb] = spans[ROUND_FROM], cx = (la + lb) / 2, rx = (lb - la) / 2, ry = BODY_END - ROUND_FROM;
for (let y = ROUND_FROM; y <= BODY_END + 4; y++) {
    const t = Math.min(1, (y - ROUND_FROM) / ry), w = rx * Math.sqrt(Math.max(0, 1 - t * t));
    spans[y] = w > 1 ? [cx - w, cx + w] : null;
}
// (his silhouette goes out to the middle of his line, LINE px past his light all round: each row grown by a disc, so
// his crown and his bottom grow round, not flat)
const LINE = 9;
const grown = spans.map((_, y) => {
    let a = Infinity, b = -Infinity;
    for (let dy = -LINE; dy <= LINE; dy++) {
        const s = spans[y + dy];
        if (!s) continue;
        const r = Math.sqrt(LINE * LINE - dy * dy);
        a = Math.min(a, s[0] - r); b = Math.max(b, s[1] + r);
    }
    return a < b ? [a, b] : null;
});
const TOP = grown.findIndex(Boolean), BOTTOM = grown.findLastIndex(Boolean);
// From the card to his units: his height on the card is his height here, his belly's middle is his
const S0 = rig.silhouette, v0 = S0.crown[1], v1 = S0.base[1], k = (v1 - v0) / (BOTTOM - TOP), u0 = (S0.left[60] + S0.right[60]) / 2;
const yOf = (v) => TOP + (v - v0) / k, uOf = (x) => u0 + (x - MID) * k;
const at = (y) => {
    const a = Math.floor(y), t = y - a, p = grown[a], q = grown[a + 1] ?? p;
    if (!p || !q) return null;
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
};
const left = [], right = [];
S0.left.forEach((_, i) => {
    const v = S0.top + i * S0.step, s = at(yOf(v));
    if (!s) { left.push(u0); right.push(u0); return; }
    left.push(uOf(s[0])); right.push(uOf(s[1]));
});
// (his crown round as an egg's: the rows of its top CAP units drawn again as an ellipse, so it does not end flat)
const CAP = 120, ci = Math.round((v0 + CAP - S0.top) / S0.step), cw = (right[ci] - left[ci]) / 2, cc = (right[ci] + left[ci]) / 2;
for (let i = 0; i < ci; i++) {
    const v = S0.top + i * S0.step, t = (v0 + CAP - v) / CAP, w = cw * Math.sqrt(Math.max(0, 1 - t * t));
    left[i] = cc - w; right[i] = cc + w;
}
// (smoothed a little, so the steps of the picture's pixels do not show)
const smooth = (a) => a.map((_, i) => { let s = 0, n = 0; for (let j = i - 2; j <= i + 2; j++) if (a[j] != null) { s += a[j]; n++; } return s / n; });
const round = (a) => a.map((x) => Math.round(x * 10) / 10);
// (and not all the way: BLEND of the card's shape over his first one, so he is less of an alien than the card's)
// (his neck, though, is his first's: the card's pinch, thin and long, read as a stalk in his world. From NECK[0] to
// NECK[1] the rows are all his first's, fading back to the blend over NECK_FADE units above and below: longer below,
// where his belly opens out)
const NECK = [285, 345], NECK_FADE = [35, 90];
const smoothstep = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const neckOf = (v) => Math.min(smoothstep((v - NECK[0] + NECK_FADE[0]) / NECK_FADE[0]), smoothstep((NECK[1] + NECK_FADE[1] - v) / NECK_FADE[1]));
const BLEND = 0.5, toward = (a, b) => a.map((x, i) => b[i] + (x - b[i]) * BLEND * (1 - neckOf(S0.top + i * S0.step)));
rig.silhouette = { ...S0, left: round(toward(smooth(left), S0.left)), right: round(toward(smooth(right), S0.right)),
    crown: [Math.round(uOf((grown[TOP + 2][0] + grown[TOP + 2][1]) / 2) * 10) / 10, v0] };
// his eyes, where the card has them (a little arc each, closed), and his hatching down the left of his belly
const by = (a, b) => Math.round(b + (a - b) * BLEND);
rig.eyes = [[by(uOf(185), rig.eyes[0][0]), by(v0 + (215 - TOP) * k, rig.eyes[0][1]), rig.eyes[0][2]], [by(uOf(229), rig.eyes[1][0]), by(v0 + (215 - TOP) * k, rig.eyes[1][1]), rig.eyes[1][2]]];
const [h0, h1] = [rig.hatching[0][0], rig.hatching.at(-1)[0]], [n0, n1] = [by(v0 + (292 - TOP) * k, h0), by(v0 + (405 - TOP) * k, h1)];
rig.hatching = rig.hatching.map(([v, len]) => [Math.round(n0 + (v - h0) / (h1 - h0) * (n1 - n0)), len]);
await writeFile(file, JSON.stringify(rig, null, 1) + '\n');
console.log('eyes', rig.eyes, 'neck', Math.min(...rig.silhouette.right.map((r, i) => (i > 100 && i < 200 ? r - rig.silhouette.left[i] : 999))));
