// The two Samas, the kitten, the stones and the plants Juan drew for Sid's world (/sid): originales/anima/
// Ilustración_sin_título-N.png (3840 x 2160, black line on a transparent ground, each part on its own layer, drawn at
// Sid's own scale: the size of docs/referencias/sid-de-pie-3840.png, where he stands 1100 px tall) -> src/lab/anima:
// NAME.webp (the line: the ink as transparency, so the world can tint it: always in Sid's ink of the zone, never in a
// colour, as Juan wants it), NAME-fill.webp (what is inside the line, white over transparent, so the world can paint
// it in code), NAME-paint.webp (what is inside, in its own colours: the world lays it under the line once Sid comes)
// and NAME-colour.webp (the piece in its own colours with its line in black: the herbarium's page), and
// src/lab/anima/anima.json: every piece's box in the 3840 x 2160 drawing (scaled by SCALE), so the parts
// of a character are put together as drawn, and its unit (world px a pixel of it: Sid is 708 px tall in his world).
// What is inside: the transparency that cannot be reached from the edge of the piece's box without crossing its line
// (the line a little thickened first, so small gaps do not let the outside in); bits too small to be a shape (between
// the hairs of the Samas) stay empty. The colours are not hers: chosen here (Samas's orange, the cards' colours of the
// plants), to change here.
// The originals are not kept in the repo once converted (they are in its history: the first set in commit 5888fc7,
// the second, originales/anima/anima 2, in 6afde88, the third, originales/anima 3, in 83ad898; Aura and Vulpes, in the
// same uploads, were in originales/aura and originales/vulpes until converted; Huit, the bird, was uploaded at the root of
// originales in 72b5052 and moved to originales/huit to convert it: put it back there to run it again).
// Usage: git checkout 5888fc7 -- originales/anima && git checkout 6afde88 -- 'originales/anima/anima 2' &&
// git checkout 83ad898 -- 'originales/anima 3' && node scripts/convert-lab-anima.mjs
// Only some pieces, merged into the anima.json already there: node scripts/convert-lab-anima.mjs auraBell foxTail ...
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'originales', 'anima');
const sourceOf = (from) => (['anima 3', 'aura', 'vulpes', 'huit'].includes(from) ? path.join(root, 'originales', from) : path.join(source, from ?? ''));
const target = path.join(root, 'src', 'lab', 'anima');
const SCALE = 0.75;           // the drawing at 2880 x 1620: a pixel of it is 0.86 px of the world, sharp up to 1.5 times
const UNIT = 708 / (1100 * SCALE);   // world px a pixel of the pictures (Sid: 1100 px in the drawing, 708 in his world)
const SMALLEST = 260;         // px (scaled) of inside below which it is not a shape
const LINE = '#1B1B1B';       // the line of the coloured version (the herbarium's page): black, as Juan wants it

// The pieces: which layers, and the colours of their own version (pale, as the cards print them: Juan chose them on
// 29/11/2026 from a sheet of options, against a photo of a print): `fill` (what is inside), or `fills`, a colour per layer; `caps`: points (px of the piece's picture) inside the shapes
// that take another colour, `capFill` (a mushroom's caps; its stems and the underside `fill`); `lids`: segments, by layer (px
// of the piece's picture), that close a shape her line leaves open (the foot of a mushroom's stem), only to find what is
// inside (they are not drawn); `gap`, `smallest`: for a piece of thin shapes (the frond's leaflets), a thinner
// thickening of the line and smaller shapes kept; `only`: points (px of the piece's picture) inside the only shapes to paint (the rest stay
// empty: the gaps between a mushroom's stems); `shade`: a soft band of a colour inside the shape along its left edge,
// the side of its hatching (the Samas, as the print has them); `own: false`: no colours of its own (the stones: the
// world paints them in its zone's)
const SAMA = { fill: '#F9D5C2', shade: { colour: '#F2A08C', width: 0.3 } };
const SAMITA = { fill: '#FBE1D8', shade: { colour: '#F2A08C', width: 0.3 } };
const CAT = { fill: '#F5E7AE' };
// Aura (the jellyfish) and Vulpes (the fox), in originales/aura and originales/vulpes (30/11/2026): pale versions of their
// chakras' colours (throat, heart), as the Samas' peach and the kitten's yellow are of theirs, to be checked with Juan
const AURA = { fill: '#B8E7EB', shade: { colour: '#7FD3DB', width: 0.3 } };
const FOX = { fill: '#CBEBD2', shade: { colour: '#93D2A3', width: 0.3 } };
// Huit, the bird (the third eye, La), in originales/huit (5/12/2026): a pale version of its chakra's blue, as the others'
const HUIT = { fill: '#D2E1FD', shade: { colour: '#A6C3FB', width: 0.3 } };
const PIECES = {
    // the big Sama: its furry body with its antennae, its closed eyes, the mark on its forehead, its feet, its arms and its staff
    samaBody: { layers: [15], ...SAMA },
    samaEyes: { layers: [16], ...SAMA },
    samaMark: { layers: [17], ...SAMA },
    samaFeet: { layers: [18], ...SAMA },
    samaArms: { layers: [19], ...SAMA },
    samaStaff: { layers: [20], ...SAMA },
    // the small one: body, eyes, feet
    samitaBody: { layers: [21], ...SAMITA },
    samitaEyes: { layers: [22], ...SAMITA },
    samitaFeet: { layers: [23], ...SAMITA },
    // the kitten: body, tail, eyes
    catBody: { layers: [24], ...CAT },
    catTail: { layers: [25], ...CAT },
    catEyes: { layers: [26], ...CAT },
    // Aura: her bell, her closed eyes and her six tentacles, each its own piece so each can wave on its own
    auraBell: { from: 'aura', layers: [3], ...AURA },
    auraEyes: { from: 'aura', layers: [4], ...AURA },
    auraT1: { from: 'aura', layers: [5], smallest: Infinity },
    auraT2: { from: 'aura', layers: [6], smallest: Infinity },
    auraT3: { from: 'aura', layers: [7], smallest: Infinity },
    auraT4: { from: 'aura', layers: [8], smallest: Infinity },
    auraT5: { from: 'aura', layers: [9], smallest: Infinity },
    auraT6: { from: 'aura', layers: [10], smallest: Infinity },
    // Vulpes: his body and head, his eyes, his curled tail
    foxBody: { from: 'vulpes', layers: [1], ...FOX },
    foxEyes: { from: 'vulpes', layers: [2], ...FOX },
    foxTail: { from: 'vulpes', layers: [3], ...FOX },
    // Huit: his body with his wing's hatching and his curled tail, and his eyes
    huitBody: { from: 'huit', layers: [1], ...HUIT, gap: 1, smallest: 8 },   // (thin: the band of its curled tail, pinched by a thicker line, was left unpainted)
    huitEyes: { from: 'huit', layers: [2], ...HUIT },
    // the stones (a cairn of three on two big ones, with grass): the world paints them in its zone's stones
    anStones: { layers: [10], fill: '#D9D4C7', own: false },
    // the plants, for the herbarium (sidWorld.js SEED_PLANTS: Celebración's mushrooms, Metta's fan, Paciencia's frond)
    anShrooms: { layers: [6, 7, 8, 9], fill: '#FBF4E4', capFill: '#E8968E', gap: 1, smallest: 8,
        caps: [[120, 60], [69, 197], [190, 177]],
        lids: { 6: [[93, 220, 169, 216]] } },
    anFan: { layers: [11, 12, 13, 14], gap: 1, smallest: 10, fills: { 11: '#F6C3CF', 12: '#A3DCE2', 13: '#A3DCE2' } },
    // Juan's second set (originales/anima/anima 2, `from`), drawn to take the place of the plants cut out of the cards'
    // scenes that looked poor in the herbarium: Upekkha's pond mushrooms, Metta's little lantern, Paciencia's curling
    // grass, Gratitud's turquoise fan and, for Celebración, a snake plant in place of the fire's mushrooms
    anPondShrooms: { from: 'anima 2', layers: [1, 2], fill: '#F8EBA6', gap: 1, smallest: 8,
        only: [[155, 63], [35, 106], [98, 162], [26, 185], [161, 182]] },   // (only its caps: the gaps between its stems stay empty)
    anLantern: { from: 'anima 2', layers: [17, 18, 19], fill: '#FCE49C', gap: 1, smallest: 8 },
    anCurls: { from: 'anima 2', layers: [11, 12, 13, 14, 15, 16], smallest: Infinity },   // (only line: its curls are not to be painted)
    anTurq: { from: 'anima 2', layers: [20, 21], fills: { 20: '#9EE0DA' }, gap: 1, smallest: 10 },
    anTongue: { from: 'anima 2', layers: [22, 23], fill: '#D3CFF0', gap: 1, smallest: 10, lids: { 22: [[12, 436, 228, 436]] } },
    // Juan's third set (originales/anima 3, `from`): Ciclos's little tree (a second plant for its card), and, in place of
    // the ones still cut out of the cards, Ciclos's dusk fan, Upekkha's light flower and Gratitud's palm with its light
    anTree: { from: 'anima 3', layers: [4, 5], fills: { 5: '#BFE0C4', 4: '#EBD3AE' }, gap: 1, smallest: 10,
        lids: { 5: [[270, 476, 396, 468]], 4: [[283, 438, 390, 438], [230, 830, 480, 834]] } },   // (its crown closed over the trunk, its trunk at both ends)
    anSunFan: { from: 'anima 3', layers: [6, 7], fill: '#F6B9A4', gap: 1, smallest: 10 },
    anLightFlower: { from: 'anima 3', layers: [8, 9], fill: '#FCE49C', gap: 1, smallest: 8, only: [[183, 31]] },   // (only its light)
    // (its trunk, closed at both ends where her line leaves it open, under the crown and over the grass, and its little
    // light; the crown's leaves stay line)
    anPalm: { from: 'anima 3', layers: [10, 11, 12], fills: { 10: '#EBD3AE', 12: '#FCE49C' }, fill: '#FCE49C', gap: 1, smallest: 8,
        only: [[269, 57], [330, 800]], lids: { 10: [[278, 566, 356, 566], [212, 1036, 393, 1036]] } },
    anFrond: { layers: [1, 2, 3, 4, 5], fill: '#F5B1AC', gap: 1, smallest: 10 },
};

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const W = Math.round(3840 * SCALE), H = Math.round(2160 * SCALE);

// a layer: its ink (0..1) over the whole scaled drawing
async function layer(n, from = '') {
    const { data } = await sharp(path.join(sourceOf(from), `Ilustración_sin_título-${n}.png`)).resize(W, H).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const ink = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
        const dark = 1 - (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 / 255;
        ink[i] = (data[i * 4 + 3] / 255) * Math.min(1, dark * 1.15);
    }
    return ink;
}
const boxOfInk = (ink) => {
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let i = 0; i < W * H; i++) if (ink[i] > 0.05) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [x0, y0, x1, y1];
};
// what is inside a layer's line, within the box [x0, y0, x1, y1] (Uint8Array over the box)
function inside(ink, [x0, y0, x1, y1], { smallest = SMALLEST, gap: GAP = 4, lids = [] } = {}) {
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, at = (x, y) => (y + y0) * W + (x + x0);
    const wall = new Uint8Array(bw * bh), fill = new Uint8Array(bw * bh);
    // (the lids, in the drawing's px: walls 3 px thick)
    for (const [ax, ay, bx, by] of lids) {
        const n = Math.ceil(Math.hypot(bx - ax, by - ay));
        for (let k = 0; k <= n; k++) {
            const cx = Math.round(ax + (bx - ax) * k / n) - x0, cy = Math.round(ay + (by - ay) * k / n) - y0;
            for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
                const X = cx + dx, Y = cy + dy;
                if (X >= 0 && Y >= 0 && X < bw && Y < bh) wall[Y * bw + X] = 1;
            }
        }
    }
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (ink[at(x, y)] > 0.35) {
        for (let dy = -GAP; dy <= GAP; dy++) for (let dx = -GAP; dx <= GAP; dx++) {
            const X = x + dx, Y = y + dy;
            if (X >= 0 && Y >= 0 && X < bw && Y < bh && dx * dx + dy * dy <= GAP * GAP) wall[Y * bw + X] = 1;
        }
    }
    const out = new Uint8Array(bw * bh), stack = [];
    const seed = (x, y) => { const i = y * bw + x; if (!wall[i] && !out[i]) { out[i] = 1; stack.push(i); } };
    for (let x = 0; x < bw; x++) { seed(x, 0); seed(x, bh - 1); }
    for (let y = 0; y < bh; y++) { seed(0, y); seed(bw - 1, y); }
    while (stack.length) {
        const i = stack.pop(), x = i % bw, y = (i / bw) | 0;
        for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
            const j = Y * bw + X;
            if (!wall[j] && !out[j]) { out[j] = 1; stack.push(j); }
        }
    }
    for (let i = 0; i < bw * bh; i++) fill[i] = !out[i] && !wall[i] ? 1 : 0;
    // the shapes (each its own number, so a mushroom's cap and stem can take different colours), too small ones gone
    const shape = new Int32Array(bw * bh).fill(-1), shapes = [];
    for (let s = 0; s < bw * bh; s++) {
        if (!fill[s] || shape[s] >= 0) continue;
        const part = [s]; shape[s] = shapes.length;
        for (let k = 0; k < part.length; k++) {
            const i = part[k], x = i % bw, y = (i / bw) | 0;
            for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
                const j = Y * bw + X;
                if (fill[j] && shape[j] < 0) { shape[j] = shapes.length; part.push(j); }
            }
        }
        if (part.length < smallest) { for (const i of part) { fill[i] = 0; shape[i] = -1; } continue; }
        let top = bh;
        for (const i of part) top = Math.min(top, (i / bw) | 0);
        shapes.push({ top });
    }
    // what is inside goes on under the line, up to its solid middle and no further (so no gap shows between them, and
    // no fill past the line on the outside): from each shape, through the thickened line, stopping once the ink is solid
    const grow = [];
    for (let i = 0; i < bw * bh; i++) if (fill[i]) grow.push(i);
    for (let k = 0; k < grow.length; k++) {
        const i = grow[k], x = i % bw, y = (i / bw) | 0;
        if (ink[at(x, y)] > 0.6) continue;
        for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
            const j = Y * bw + X;
            if (!fill[j] && wall[j]) { fill[j] = 1; shape[j] = shape[i]; grow.push(j); }
        }
    }
    return { fill, shape, shapes, bw, bh };
}

await mkdir(target, { recursive: true });
// (pieces named on the command line are the only ones made, merged into the anima.json already there: so a new set does
// not need the old originals back. With none named, all of them, from scratch)
const ONLY = process.argv.slice(2);
let art = { size: [W, H], scale: SCALE, unit: UNIT, pieces: {} };
if (ONLY.length) { try { art = JSON.parse(await readFile(path.join(target, 'anima.json'), 'utf8')); } catch { /* (none yet) */ } }
const cache = new Map();
for (const [name, spec] of Object.entries(PIECES)) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const inks = [];
    for (const n of spec.layers) { const key = `${spec.from ?? ''}/${n}`; if (!cache.has(key)) cache.set(key, await layer(n, spec.from)); inks.push([n, cache.get(key)]); }
    // the piece's box: round all its layers, with a little room
    let [x0, y0, x1, y1] = [W, H, -1, -1];
    for (const [, ink] of inks) { const b = boxOfInk(ink); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    const PAD = 6;
    x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD); x1 = Math.min(W - 1, x1 + PAD); y1 = Math.min(H - 1, y1 + PAD);
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, N = bw * bh;
    const line = new Float32Array(N), fill = new Uint8Array(N), paint = new Array(N).fill(null);
    for (const [n, ink] of inks) {
        // each layer's own inside, in the piece's box (its shapes painted in their colour)
        const lb = boxOfInk(ink), box = [Math.max(x0, lb[0] - PAD), Math.max(y0, lb[1] - PAD), Math.min(x1, lb[2] + PAD), Math.min(y1, lb[3] + PAD)];
        const piece0 = [x0, y0];
        const got = inside(ink, box, { smallest: spec.smallest, gap: spec.gap, lids: (spec.lids?.[n] ?? []).map(([a, b, c, d]) => [a + x0, b + y0, c + x0, d + y0]) });
        // (the shapes holding a cap's point take the cap's colour)
        const capShapes = new Set(), keep = new Set();
        for (const [cx, cy] of spec.only ?? []) {
            const lx = cx + piece0[0] - box[0], ly = cy + piece0[1] - box[1];
            if (lx >= 0 && ly >= 0 && lx < got.bw && ly < got.bh && got.shape[ly * got.bw + lx] >= 0) keep.add(got.shape[ly * got.bw + lx]);
        }
        for (const [cx, cy] of spec.caps ?? []) {
            const lx = cx + piece0[0] - box[0], ly = cy + piece0[1] - box[1];
            if (lx >= 0 && ly >= 0 && lx < got.bw && ly < got.bh && got.shape[ly * got.bw + lx] >= 0) capShapes.add(got.shape[ly * got.bw + lx]);
        }
        for (let y = 0; y < got.bh; y++) for (let x = 0; x < got.bw; x++) {
            const k = y * got.bw + x;
            if (!got.fill[k] || (spec.only && !keep.has(got.shape[k]))) continue;
            const i = (y + box[1] - y0) * bw + (x + box[0] - x0);
            fill[i] = 1;
            paint[i] = capShapes.has(got.shape[k]) ? spec.capFill : spec.fills?.[n] ?? spec.fill ?? null;
        }
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) line[y * bw + x] = Math.max(line[y * bw + x], ink[(y + y0) * W + x + x0]);
    }
    const lineImg = Buffer.alloc(N * 4), fillImg = Buffer.alloc(N * 4), colourImg = Buffer.alloc(N * 4);
    // the shade: along the left edge of what is inside (the side of the hatching), fading out over `width` of each row
    const shade = new Float32Array(N);
    if (spec.shade) for (let y = 0; y < bh; y++) {
        let a = -1, b = -1;
        for (let x = 0; x < bw; x++) if (fill[y * bw + x]) { if (a < 0) a = x; b = x; }
        if (a < 0 || b <= a) continue;
        for (let x = a; x <= b; x++) { const t = (x - a) / ((b - a) * spec.shade.width); if (t < 1) shade[y * bw + x] = (1 - t) ** 1.6; }
    }
    const L = hex(LINE), Sh = spec.shade && hex(spec.shade.colour);
    const paintImg = Buffer.alloc(N * 4);
    let filled = 0;
    for (let i = 0; i < N; i++) {
        const a = line[i];
        lineImg[i * 4 + 3] = Math.round(a * 255);
        if (fill[i]) { fillImg[i * 4] = fillImg[i * 4 + 1] = fillImg[i * 4 + 2] = fillImg[i * 4 + 3] = 255; filled++; }
        // its own colours: the line over what is inside, painted
        let F = fill[i] && paint[i] ? hex(paint[i]) : null;
        if (F && shade[i] > 0) F = F.map((v, k) => v + (Sh[k] - v) * shade[i]);
        const under = F ? 1 : 0;
        if (F) { for (let k = 0; k < 3; k++) paintImg[i * 4 + k] = Math.round(F[k]); paintImg[i * 4 + 3] = 255; }
        const alpha = a + under * (1 - a);
        if (alpha > 0) {
            for (let k = 0; k < 3; k++) colourImg[i * 4 + k] = Math.round((L[k] * a + (F ? F[k] : 0) * under * (1 - a)) / alpha);
            colourImg[i * 4 + 3] = Math.round(alpha * 255);
        }
    }
    const save = (buf, file, q) => sharp(buf, { raw: { width: bw, height: bh, channels: 4 } }).webp(q).toFile(path.join(target, file));
    await save(lineImg, `${name}.webp`, { quality: 90, alphaQuality: 90 });
    if (filled) await save(fillImg, `${name}-fill.webp`, { quality: 60, alphaQuality: 80 });
    const own = spec.own !== false && filled > 0;
    if (spec.own !== false) await save(colourImg, `${name}-colour.webp`, { quality: 88, alphaQuality: 90 });
    if (own) await save(paintImg, `${name}-paint.webp`, { quality: 80, alphaQuality: 80 });
    art.pieces[name] = { box: [x0, y0, bw, bh], unit: +UNIT.toFixed(4), fill: filled > 0, ...(own ? { paint: true } : {}) };
    console.log(name, [x0, y0, bw, bh].join(' '), filled ? `${filled} px filled` : 'no fill');
}
await writeFile(path.join(target, 'anima.json'), JSON.stringify(art, null, 1) + '\n');
