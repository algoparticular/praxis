// The tree and its plants for the puppet lab's world (/sid): originales/arbol/Ilustración_sin_título-N.png (3240 x
// 4050, black line on an opaque white ground, each piece on its own layer) -> src/lab/arbol/NAME.webp (the line: the
// ink as transparency, so the lab can tint it) and NAME-fill.webp (what is inside the line, white over transparent, so
// the lab can paint it in code: a cream at first, a colour of Ciclos once it is coloured), NAME-PART-fill.webp (a part
// of what is inside with a colour of its own: the caps and the stems of the mushrooms at the foot of the trunk), and src/lab/arbol/arbol.json:
// the box of every piece in the 3240 x 4050 drawing (scaled by SCALE), so the lab can set the tree down as she drew it,
// and spread the small plants and stones over the world.
// What is inside: the white that cannot be reached from outside the piece without crossing its line (the line a little
// thickened first, so small gaps in it do not let the outside in), except for the trunk, whose top is open (it goes
// into the crown: the top of its box counts as line) and the crown, round and with gaps under it, filled row by row
// between its outermost lines. Bits of white too small to be a shape (between the strokes of a fern) stay empty.
// The originals are not kept in the repo once converted (they are in its history, commit 520b737: git checkout 520b737
// -- originales/arbol).
// Usage: git checkout 520b737 -- originales/arbol && node scripts/convert-lab-arbol.mjs [crown trunk ...]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'originales', 'arbol');
const target = path.join(root, 'src', 'lab', 'arbol');
const SCALE = 0.8;            // the drawing at 2592 x 3240: sharp even big on a dense phone screen (the lab draws
                              // with its sizes in units of 0.4 of the drawing, so this only changes how sharp it is)
const THICKER = 2.6;          // px (scaled) her line is thickened by
const GAP = 4;                // px (scaled) the line is thickened by before finding what is inside
const SMALLEST = 160;         // px (scaled) of white inside, below which it is not a shape (a gap between strokes)

// (ground: a point, in px of the 3240 x 4050 drawing, in a bit of ground between two roots, taken for tree by what is round it)
// Each layer, what it is and how its inside is found (the names given on the command line, or all)
const PIECES = [
    { n: 5, name: 'crown', inside: 'rows' },
    // the mushrooms at the foot of the trunk (in the 3240 x 4050 drawing): their caps (a seed in each: the big one and
    // the two small ones under it) go to trunk-cap-fill.webp and their stem and the underside of the big cap to
    // trunk-stem-fill.webp, so the lab can give them colours of their own
    { n: 6, name: 'trunk', inside: 'open-top', tidy: true, ground: [[2309, 3657]], parts: {
        cap: { box: [1375, 2968, 1814, 3393], seeds: [[1570, 3105], [1720, 3300], [1476, 3305]], rows: [[1425, 2975, 1775, 3200]] },
        stem: { box: [1375, 2968, 1814, 3393], rows: [[1429, 3224, 1761, 3270], [1554, 3271, 1628, 3300], [1554, 3301, 1636, 3325], [1554, 3326, 1650, 3345], [1554, 3346, 1660, 3384]] },
    } },
    { n: 7, name: 'bark', inside: 'none' },
    { n: 2, name: 'sprout', inside: 'closed' },
    { n: 3, name: 'fern', inside: 'none' },
    { n: 4, name: 'fernSmall', inside: 'none' },
    { n: 8, name: 'fernLow', inside: 'none' },
    { n: 9, name: 'pebble', inside: 'closed' },
    { n: 10, name: 'pebbles', inside: 'closed' },
    { n: 11, name: 'pebbleGrass', inside: 'closed' },
    { n: 12, name: 'pebbleFlat', inside: 'closed' },
    { n: 13, name: 'cairn', inside: 'closed' },
];

// Grows a shape (`from`) under the line round it into `into`: through `wall`, at most UNDER px, stopping where the other
// side (`other(i)`) comes from
const UNDER = GAP + 9;
function spread(from, wall, other, bw, bh, into) {
    const owner = new Uint8Array(bw * bh);
    let edge = [];
    for (let i = 0; i < bw * bh; i++) if (from[i]) { owner[i] = 1; edge.push(i); } else if (other(i)) { owner[i] = 2; edge.push(i); }
    for (let n = 0; n < UNDER; n++) {
        const next = [];
        for (const i of edge) {
            const x = i % bw, y = (i / bw) | 0;
            // (straight and slanting steps in turn: the growth stays round)
            const around = n % 2 ? [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]] : [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
            for (const [X, Y] of around) {
                if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
                const k = Y * bw + X;
                if (owner[k] || !wall[k]) continue;
                owner[k] = owner[i]; next.push(k);
                if (owner[k] === 1) into[k] = 1;
            }
        }
        edge = next;
    }
}

// The white her lines leave, one patch at a time (a patch: white closed in by line, as it is seen): each is one colour
// only. A big one is what most of it is (one that is really both, open somewhere, stays as it is); a small one, a gap
// between two strokes or between the grass and a root, is as what lies round it across the line, tree or ground
const PATCH = 4000;             // px (scaled): under this a patch is small
function tidy(fill, inkAt, bw, bh, ground = []) {
    const N = bw * bh, line = new Uint8Array(N), patch = new Int32Array(N).fill(-1), all = [];
    for (let i = 0; i < N; i++) line[i] = inkAt(i) > 0.35 ? 1 : 0;
    const around = (i) => { const x = i % bw, r = []; if (x > 0) r.push(i - 1); if (x < bw - 1) r.push(i + 1); if (i >= bw) r.push(i - bw); if (i < N - bw) r.push(i + bw); return r; };
    for (let s = 0; s < N; s++) {
        if (line[s] || patch[s] >= 0) continue;
        const part = [s]; patch[s] = all.length;
        for (let k = 0; k < part.length; k++) for (const j of around(part[k])) if (!line[j] && patch[j] < 0) { patch[j] = all.length; part.push(j); }
        let tree = 0; for (const i of part) tree += fill[i];
        all.push({ part, big: part.length >= PATCH, share: tree / part.length });
    }
    for (const p of all) if (p.big && p.share > 0 && p.share < 1) {
        if (p.share < 0.04 || p.share > 0.96) for (const i of p.part) fill[i] = p.share > 0.5 ? 1 : 0;
        else console.warn(`tidy: a big patch is ${Math.round(p.share * 100)}% tree at ${p.part[0] % bw},${(p.part[0] / bw) | 0}`);
    }
    for (const i of ground) for (const j of all[patch[i]]?.part ?? []) fill[j] = 0;
    for (const p of all) if (!p.big && !ground.some((i) => patch[i] === patch[p.part[0]])) {
        // out from it across the line, till the first big patches: which it meets more of
        const seen = new Set(p.part); let edge = p.part, tree = 0, ground = 0;
        for (let n = 0; n < 60 && tree + ground < 60; n++) {
            const next = [];
            for (const i of edge) for (const j of around(i)) {
                if (seen.has(j)) continue;
                seen.add(j);
                if (!line[j] && all[patch[j]].big) { if (fill[j]) tree++; else ground++; } else next.push(j);
            }
            edge = next;
        }
        for (const i of p.part) fill[i] = tree > ground ? 1 : 0;
    }
    // and again under the line, from both sides
    const seeds = new Uint8Array(N);
    for (let i = 0; i < N; i++) { seeds[i] = fill[i] && !line[i] ? 1 : 0; fill[i] = seeds[i]; }
    spread(seeds, line, (i) => !line[i] && !seeds[i], bw, bh, fill);
}

await mkdir(target, { recursive: true });
const only = process.argv.slice(2);
const art = only.length ? JSON.parse(await readFile(path.join(target, 'arbol.json'), 'utf8')) : { size: [Math.round(3240 * SCALE), Math.round(4050 * SCALE)], scale: SCALE, pieces: {} };

for (const piece of PIECES) {
    if (only.length && !only.includes(piece.name)) continue;
    const file = path.join(source, `Ilustración_sin_título-${piece.n}.png`);
    const { data, info } = await sharp(file).resize(Math.round(3240 * SCALE)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const W = info.width, H = info.height, N = W * H;
    // the ink: how dark each pixel is
    const raw = new Float32Array(N);
    for (let i = 0; i < N; i++) raw[i] = Math.max(0, Math.min(1, (235 - (data[i * 3] + data[i * 3 + 1] + data[i * 3 + 2]) / 3) / 200));
    // her line thickened by THICKER px all round (softly at its edge), so beside Sid's outline it does not look thin
    const ink = new Float32Array(N), reach = Math.ceil(THICKER + 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let v = raw[y * W + x];
        if (v < 0.99) {
            for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
                const X = x + dx, Y = y + dy;
                if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                const k = Math.max(0, Math.min(1, THICKER + 0.5 - Math.hypot(dx, dy)));
                if (k > 0) v = Math.max(v, raw[Y * W + X] * k);
            }
        }
        ink[y * W + x] = v;
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let i = 0; i < N; i++) {
        if (ink[i] > 0.05) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    const PAD = 4;
    x0 = Math.max(0, x0 - PAD); y0 = Math.max(0, y0 - PAD); x1 = Math.min(W - 1, x1 + PAD); y1 = Math.min(H - 1, y1 + PAD);
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    const at = (x, y) => (y + y0) * W + (x + x0);

    // what is inside
    const fill = new Uint8Array(bw * bh);
    const wall = new Uint8Array(bw * bh);
    // (the stones and the sprout are closed by their own line: filled up to it, with no gap to allow for)
    const gap = piece.inside === 'closed' ? 0 : GAP, smallest = gap ? SMALLEST : 24;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (ink[at(x, y)] > 0.35) {
        for (let dy = -gap; dy <= gap; dy++) for (let dx = -gap; dx <= gap; dx++) {
            const X = x + dx, Y = y + dy;
            if (X >= 0 && Y >= 0 && X < bw && Y < bh && dx * dx + dy * dy <= gap * gap) wall[Y * bw + X] = 1;
        }
    }
    if (piece.inside === 'rows') {
        for (let y = 0; y < bh; y++) {
            let a = -1, b = -1;
            for (let x = 0; x < bw; x++) if (ink[at(x, y)] > 0.75) { if (a < 0) a = x; b = x; }   // (the line itself, not thickened)
            for (let x = a; a >= 0 && x <= b; x++) fill[y * bw + x] = 1;
        }
        // (and, under it, down to its lowest line in each column: its bottom edge is bumpy, and a row alone went past it)
        const low = Math.round(bh * 0.86);
        for (let x = 0; x < bw; x++) {
            let b = -1;
            for (let y = bh - 1; y >= 0 && b < 0; y--) if (ink[at(x, y)] > 0.75) b = y;
            if (b >= low) for (let y = low; y < bh; y++) fill[y * bw + x] = y <= b ? 1 : 0;   // (over the trunk it has no lower line: as it was)
        }
    } else if (piece.inside !== 'none') {
        // flood from the edges of the box (not its top, for the trunk) through what is not line: that is outside
        const out = new Uint8Array(bw * bh), stack = [];
        const seed = (x, y) => { const i = y * bw + x; if (!wall[i] && !out[i]) { out[i] = 1; stack.push(i); } };
        for (let x = 0; x < bw; x++) { if (piece.inside !== 'open-top') seed(x, 0); seed(x, bh - 1); }
        for (let y = 0; y < bh; y++) { seed(0, y); seed(bw - 1, y); }
        while (stack.length) {
            const i = stack.pop(), x = i % bw, y = (i / bw) | 0;
            for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
                const j = Y * bw + X;
                if (!wall[j] && !out[j]) { out[j] = 1; stack.push(j); }
            }
        }
        for (let i = 0; i < bw * bh; i++) fill[i] = !out[i] ? 1 : 0;
        // shapes too small to be one go
        const seen = new Uint8Array(bw * bh);
        for (let s = 0; s < bw * bh; s++) {
            if (!fill[s] || wall[s] || seen[s]) continue;
            const part = [s]; seen[s] = 1;
            for (let k = 0; k < part.length; k++) {
                const i = part[k], x = i % bw, y = (i / bw) | 0;
                for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                    if (X < 0 || Y < 0 || X >= bw || Y >= bh) continue;
                    const j = Y * bw + X;
                    if (fill[j] && !wall[j] && !seen[j]) { seen[j] = 1; part.push(j); }
                }
            }
            if (part.length < smallest) for (const i of part) fill[i] = 0;
        }
        // under the line, up to its middle: from the shapes and from the outside at once, each pixel of the line (and of
        // the thin white band beside it) goes to the side that reaches it first, so the colour meets the line with no gap
        // and never shows past it
        const open = new Uint8Array(bw * bh);
        for (let i = 0; i < bw * bh; i++) { open[i] = fill[i] && !wall[i] ? 1 : 0; fill[i] = open[i]; }
        spread(open, wall, (i) => !wall[i] && !open[i], bw, bh, fill);
        if (piece.tidy) tidy(fill, (i) => ink[at(i % bw, (i / bw) | 0)], bw, bh,
            (piece.ground ?? []).map(([X, Y]) => (Math.round(Y * SCALE) - y0) * bw + Math.round(X * SCALE) - x0));
    }

    // its parts, each out of the piece's fill into its own (as big as the piece, so it is drawn at the same place): the
    // shapes inside the line round each seed (kept within the part's box), and between the outermost lines of each row
    // of a box (a shape open at one side, as the stem of a mushroom, that ends on the ground), with the line round them
    const parts = {};
    const local = (v, axis) => Math.round(v * SCALE) - (axis ? y0 : x0);
    for (const [part, spec] of Object.entries(piece.parts ?? {})) {
        const mine = new Uint8Array(bw * bh);
        const [bx0, by0, bx1, by1] = spec.box.map((v, k) => local(v, k % 2));
        for (const [sx, sy] of spec.seeds ?? []) {
            const s = local(sy, 1) * bw + local(sx, 0);
            if (wall[s]) { console.warn(`${piece.name} ${part}: seed ${sx},${sy} is on the line`); continue; }
            const stack = [s]; mine[s] = 1;
            while (stack.length) {
                const i = stack.pop(), x = i % bw, y = (i / bw) | 0;
                for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                    if (X < bx0 || Y < by0 || X > bx1 || Y > by1) continue;
                    const j = Y * bw + X;
                    if (!wall[j] && !mine[j]) { mine[j] = 1; stack.push(j); }
                }
            }
        }
        for (const r of spec.rows ?? []) {
            const [rx0, ry0, rx1, ry1] = r.map((v, k) => local(v, k % 2));
            for (let y = ry0; y <= ry1; y++) {
                let a = -1, b = -1;
                for (let x = rx0; x <= rx1; x++) if (ink[at(x, y)] > 0.75) { if (a < 0) a = x; b = x; }
                for (let x = a; a >= 0 && x <= b; x++) mine[y * bw + x] = 1;
            }
        }
        // under the line round it, as the piece's own
        const grown = mine.slice();
        if (piece.tidy) {
            // (each patch of white whole, its own or not, and then under the line itself: nothing shows past it)
            const line = new Uint8Array(bw * bh), seen = new Uint8Array(bw * bh);
            for (let i = 0; i < bw * bh; i++) line[i] = ink[at(i % bw, (i / bw) | 0)] > 0.35 ? 1 : 0;
            for (let s = 0; s < bw * bh; s++) {
                if (line[s] || seen[s] || !mine[s]) continue;
                const patch = [s]; seen[s] = 1; let own = 0;
                for (let k = 0; k < patch.length; k++) {
                    const i = patch[k]; own += mine[i];
                    for (const j of [i + 1, i - 1, i + bw, i - bw]) if (j >= 0 && j < bw * bh && !line[j] && !seen[j]) { seen[j] = 1; patch.push(j); }
                }
                if (own > patch.length * (patch.length < PATCH ? 0.15 : 0.5)) for (const i of patch) mine[i] = 1;
                else if (patch.length < PATCH) for (const i of patch) mine[i] = 0;
            }
            for (let i = 0; i < bw * bh; i++) { if (line[i]) mine[i] = 0; grown[i] = mine[i]; }
            spread(mine, line, (i) => !line[i] && !mine[i], bw, bh, grown);
        } else spread(mine, wall, (i) => !wall[i] && !mine[i], bw, bh, grown);
        for (let i = 0; i < bw * bh; i++) if (grown[i]) fill[i] = 0;
        parts[part] = grown;
    }

    for (const [part, grown] of Object.entries(parts)) {
        const out = Buffer.alloc(bw * bh * 4);
        for (let i = 0; i < bw * bh; i++) if (grown[i]) out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = out[i * 4 + 3] = 255;
        await sharp(out, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 60, alphaQuality: 80 }).toFile(path.join(target, `${piece.name}-${part}-fill.webp`));
    }

    const line = Buffer.alloc(bw * bh * 4), inside = Buffer.alloc(bw * bh * 4);
    let filled = 0;
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const i = y * bw + x;
        line[i * 4 + 3] = Math.round(ink[at(x, y)] * 255);
        if (fill[i]) { inside[i * 4] = inside[i * 4 + 1] = inside[i * 4 + 2] = inside[i * 4 + 3] = 255; filled++; }
    }
    await sharp(line, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 90, alphaQuality: 90 }).toFile(path.join(target, `${piece.name}.webp`));
    if (filled) await sharp(inside, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 60, alphaQuality: 80 }).toFile(path.join(target, `${piece.name}-fill.webp`));
    art.pieces[piece.name] = { box: [x0, y0, bw, bh], fill: filled > 0, ...(piece.parts ? { parts: Object.keys(piece.parts) } : {}) };
    console.log(piece.name, [x0, y0, bw, bh].join(' '), filled ? `${filled} px filled` : 'no fill');
}

await writeFile(path.join(target, 'arbol.json'), JSON.stringify(art, null, 1) + '\n');
