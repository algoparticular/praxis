// Where the hide and seek is played (HideSeek.vue): a clearing in the wood, by night. Reached from Sad, the Sid in lilac
// who meditates in Vipassana's world (LabSid.vue), or straight with `/sid?escondidas`. The moon and the stars over a
// line of trees at the back, trunks along its sides with a way in on the left (a path out of a dewy meadow), a ring of
// little glowing mushrooms round a bed of moss in its middle, fireflies; its eight hiding places are things of the wood
// big enough for a Sid: the hollow of a great tree, a fallen log, a big fern, a rock, a clump of great mushrooms, tall
// grass, a bush and a pile of stones. Its dew is the room's old sand: they come in along the path with wet feet, and a
// wet foot leaves a print that glints in the moonlight on the moss, fainter each step; a few patches of dew (lying
// somewhere else each turn) wet them again; on the bed of moss nothing shows. Drawn in code as by hand (every line
// wavers a little, the same way each frame), a sketch to draw over.
//
// Coordinates as in the world: x across (0 in the middle), d into the distance (0 near the front), up in px over the
// ground. A camera `cam` ({ x0, cam, groundAt(d), scaleAt(d), perDepth }) puts a point on the screen. `ROOM` is the
// clearing (its trees at x0, x1 and d1, as tall as `wall`), `BOUNDS` where they can walk.

export const INK = '#102A34';
const C = {
    skyTop: '#0B1A2E', skyLow: '#24435E', star: '#F7F1D6', moon: '#F3EBC8', moonDark: '#D8CFA6',
    treeFar: '#173149', treeFarLight: '#21425C', ground: '#3D6862', groundFar: '#2F5452', tick: 'rgba(16,42,52,0.35)',
    path: '#5C7E72', bark: '#6A5140', barkDark: '#4A3829', hollow: '#140E0A', crown: '#24584E', crownLight: '#2F6E5F',
    fern: '#4E9C7E', fernDark: '#2F6E5A', rock: '#8D95A3', rockDark: '#6A7180', moss: '#5E9C74', mossDark: '#477E5C',
    cap: '#E86A6A', capPink: '#F2A0B4', capDark: '#B94A55', stem: '#F4EAD6', grass: '#5E9A6E', grassDark: '#3E7454',
    bush: '#3C8063', bushDark: '#2B634C', berry: '#FF6F61', glow: '#BFF3E2', firefly: '255,236,150', stone: '#A7AA9E', stoneDark: '#7F8378',
};

// The clearing comes in two shapes, so it fills the screen it is played on: long, going back from us, on a phone held
// upright (`tall`), and wide on a computer or a phone on its side (`wide`); the same eight hiding places, put where
// each shape has room. `setLayout` chooses one (HideSeek.vue does it only between turns, so nothing moves while
// someone is hidden). Each: the clearing, where they can walk (a little in from its trees), the way in on the left
// (from d to d + w), the bed of moss (soft: nobody leaves a footprint on it), the hiding places (each: its middle on
// the ground, how wide, how deep, how high; where a Sid stands to go into it or to look in it, `spot`), and what only
// stands there (a stump, a few glowing mushrooms: in the way, not a hiding place)
const NAMES = {
    tree: ['el hueco del árbol', 'the hollow tree'], fern: ['el helecho', 'the fern'], log: ['el tronco caído', 'the fallen log'],
    rock: ['la roca', 'the rock'], bush: ['el arbusto', 'the bush'], shrooms: ['los hongos', 'the mushrooms'],
    stones: ['la pila de piedras', 'the pile of stones'], grass: ['el pastizal', 'the tall grass'],
};
// [id, x, d, w, dd, h, spot x, spot d]
const LAYOUTS = {
    tall: {
        room: { x0: -1150, x1: 1150, d0: -300, d1: 2500 }, bounds: { x0: -1070, x1: 1070, d0: -230, d1: 2410 },
        door: { d: 1150 }, rug: { x: 0, d: 1050, rx: 420, rd: 360 },
        dew: [[-150, 190, 220, 130], [60, 1800, 170, 140], [-320, 2100, 180, 110]],
        spots: [['tree', -680, 2420, 380, 280, 1150, -680, 2180], ['fern', 760, 2420, 460, 200, 600, 760, 2200],
            ['log', 720, 1650, 560, 260, 230, 720, 1400], ['rock', -640, 1720, 380, 280, 440, -640, 1460],
            ['bush', 760, 900, 380, 300, 400, 760, 670], ['shrooms', -120, 620, 440, 300, 480, -120, 360],
            ['stones', 720, 280, 340, 240, 380, 720, 60], ['grass', -720, 180, 440, 160, 520, -720, -50]],
        decor: [['stump', 1010, 2300, 170, 150, 170], ['glow', 300, 2350, 200, 140, 120]],
    },
    wide: {
        room: { x0: -1750, x1: 1750, d0: -300, d1: 1700 }, bounds: { x0: -1670, x1: 1670, d0: -230, d1: 1610 },
        door: { d: 650 }, rug: { x: 200, d: 650, rx: 430, rd: 330 },
        dew: [[-650, 540, 220, 140], [480, 1300, 200, 130], [950, -90, 200, 110]],
        spots: [['tree', -1150, 1620, 380, 280, 1150, -1150, 1380], ['fern', 760, 1620, 460, 200, 600, 760, 1400],
            ['log', 1250, 1000, 560, 260, 230, 1250, 750], ['rock', -550, 1150, 380, 280, 440, -550, 890],
            ['bush', 820, 560, 380, 300, 400, 820, 330], ['shrooms', -1100, 330, 440, 300, 480, -1100, 70],
            ['stones', 1350, 130, 340, 240, 380, 1350, -90], ['grass', -250, 150, 440, 160, 520, -250, -90]],
        decor: [['stump', 1560, 1500, 170, 150, 170], ['glow', 300, 1560, 200, 140, 120]],
    },
};
export const ROOM = { wall: 1150 };
export const BOUNDS = {};
export const DOOR = { w: 330 };
export const ENTRY = { from: {}, to: {} };
export const MOSS = {};
export const SPOTS = [];
const DECOR = [];
export const onMoss = (x, d) => ((x - MOSS.x) / MOSS.rx) ** 2 + ((d - MOSS.d) / MOSS.rd) ** 2 < 1;
// The dew: a meadow of it on the path in (they come in from it with wet feet) and a few patches in the clearing,
// where stepping wets the feet again (HideSeek.vue: a wet foot leaves a print, fainter each step, and is dry again
// after a few)
export const DEW = [];
export const onDew = (x, d) => DEW.some((p) => ((x - p.x) / p.rx) ** 2 + ((d - p.d) / p.rd) ** 2 < 1);
let DEW_DOTS = [];
export let layout = null;
const rand = (() => { let n = 7; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; })();
// (what is made again for each shape: the grass's ticks, the trees round the clearing, the stars and the fireflies)
let TICKS = [], TREES = [], STARS = [], FLIES = [], RING = [];
export function setLayout(name) {
    if (name === layout) return false;
    layout = name;
    const L = LAYOUTS[name];
    Object.assign(ROOM, L.room); Object.assign(BOUNDS, L.bounds); Object.assign(DOOR, L.door); Object.assign(MOSS, L.rug);
    Object.assign(ENTRY.from, { x: ROOM.x0 - 60, d: DOOR.d + DOOR.w / 2 }); Object.assign(ENTRY.to, { x: ROOM.x0 + 210, d: DOOR.d + DOOR.w / 2 - 40 });
    SPOTS.length = 0;
    for (const [id, x, d, w, dd, h, sx, sd] of L.spots) SPOTS.push({ id, es: NAMES[id][0], en: NAMES[id][1], x, d, w, dd, h, spot: { x: sx, d: sd } });
    DECOR.length = 0;
    for (const [id, x, d, w, dd, h] of L.decor) DECOR.push({ id, x, d, w, dd, h });
    DEW.length = 0;
    DEW.push({ x: ROOM.x0 + 120, d: DOOR.d + DOOR.w / 2, rx: 170, rd: 200, mat: true });
    for (const [x, d, rx, rd] of L.dew) DEW.push({ x, d, rx, rd });
    dewDots();
    const W = ROOM.x1 - ROOM.x0 + 1200, D = ROOM.d1 - ROOM.d0;
    TICKS = Array.from({ length: Math.round(W * D / 9000) }, () => ({ x: ROOM.x0 - 600 + rand() * W, d: ROOM.d0 + rand() * D, a: (rand() - 0.5) * 0.7, l: 14 + rand() * 16 }));
    // the trees round it: a line of them at the back, and trunks along both sides (none where the path comes in)
    TREES = [];
    for (let x = ROOM.x0 - 700; x < ROOM.x1 + 700; x += 260 + rand() * 160) TREES.push({ x, d: ROOM.d1 + 60 + rand() * 120, h: ROOM.wall * (0.75 + rand() * 0.35), r: 230 + rand() * 120, far: true });
    for (const side of [-1, 1]) {
        for (let d = ROOM.d0 + 350; d < ROOM.d1; d += 420 + rand() * 160) {
            if (side < 0 && d > DOOR.d - 160 && d < DOOR.d + DOOR.w + 160) continue;
            TREES.push({ x: (side < 0 ? ROOM.x0 : ROOM.x1) + side * (40 + rand() * 80), d, h: ROOM.wall * (0.9 + rand() * 0.3), r: 200 + rand() * 90, side });
        }
    }
    TREES.sort((a, b) => b.d - a.d);
    STARS = Array.from({ length: 70 }, () => ({ u: rand(), v: rand(), r: 1 + rand() * 2.2, ph: rand() * 6 }));
    FLIES = Array.from({ length: 9 }, () => ({ x: ROOM.x0 + rand() * (ROOM.x1 - ROOM.x0), d: ROOM.d0 + 200 + rand() * (ROOM.d1 - ROOM.d0 - 300), up: 120 + rand() * 380, ph: rand() * 10 }));
    RING = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * Math.PI * 2 + rand() * 0.2, k: 0.7 + rand() * 0.5 }));
    return true;
}
setLayout('tall');

// (each patch of dew a stipple of drops, thicker in its middle, its edge ragged)
function dewDots() {
    DEW_DOTS = DEW.flatMap((p) => Array.from({ length: Math.round(p.rx * p.rd / 520) }, () => {
        const a = rand() * Math.PI * 2, r = Math.pow(rand(), 0.7) * (0.85 + 0.25 * Math.sin(a * 3 + p.x));
        return { x: p.x + Math.cos(a) * r * p.rx, d: p.d + Math.sin(a) * r * p.rd, r: 4 + rand() * 5, ph: rand() * 6 };
    }));
}

// The dew lies somewhere else each turn (HideSeek.vue, startTurn), so where to wet the feet is not learnt by heart: as
// many patches as the layout has, on the open ground (off the things, the moss, the meadow and the place where one
// stands to hide in each thing, apart from each other and in sight); a patch that finds no room keeps the layout's
export function scatterDew(random = Math.random) {
    const L = LAYOUTS[layout], mat = DEW[0], keep = [mat];
    const clear = (x, d, rx, rd) =>
        [...SPOTS, ...DECOR].every((o) => ((x - o.x) / (o.w / 2 + rx + 40)) ** 2 + ((d - o.d) / (o.dd / 2 + rd + 40)) ** 2 >= 1)
        && ((x - MOSS.x) / (MOSS.rx + rx)) ** 2 + ((d - MOSS.d) / (MOSS.rd + rd)) ** 2 >= 1
        && SPOTS.every((o) => Math.hypot(x - o.spot.x, d - o.spot.d) > Math.max(rx, rd) + 120)
        && keep.every((p) => Math.hypot(x - p.x, d - p.d) > (p.mat ? 520 : 620))
        // (and in sight: not behind a thing nearer to us that stands tall enough to hide it)
        && [...SPOTS, ...DECOR].every((o) => d < o.d || d - rd > o.d + o.h / 0.75 || Math.abs(x - o.x) > o.w / 2 + rx * 0.5);
    L.dew.forEach(([fx, fd, frx, frd]) => {
        for (let i = 0; i < 300; i++) {
            const rx = 170 + random() * 50, rd = 110 + random() * 30;
            const x = BOUNDS.x0 + rx + random() * (BOUNDS.x1 - BOUNDS.x0 - 2 * rx), d = BOUNDS.d0 + rd + random() * (BOUNDS.d1 - BOUNDS.d0 - 2 * rd);
            if (clear(x, d, rx, rd)) { keep.push({ x, d, rx, rd }); return; }
        }
        keep.push({ x: fx, d: fd, rx: frx, rd: frd });
    });
    DEW.length = 0;
    DEW.push(...keep);
    dewDots();
}

// What stands in the way, for the puppets: an ellipse round each thing
export function obstacles() {
    return [...SPOTS, ...DECOR].map((o) => ({ x: o.x, d: o.d, r: o.w / 2 + 40, rd: o.dd / 2 + 40 }));
}

// The live state of each hiding place: open (looking in it, 0..1), a tremble (the one hiding moves a little), seen
// (looked in and empty), lit (just touched), sloppy (hidden in a hurry: a foot shows)
export function createSpots() {
    return SPOTS.map((s) => ({ ...s, open: 0, openTo: 0, shake: 0, seen: false, lit: 0, sloppy: null, box: null }));
}

// --- Drawing by hand ---
// Every line wavers a little, the same way each frame: each shape drawn takes the next number of a sequence that starts
// again every frame (beginFrame), so as the drawing does not change, neither does its wavering
let seq = 0;
export function beginFrame() { seq = 0; }
const wob = (n, i) => Math.sin(n * 12.9898 + i * 78.233) * 0.6 + Math.sin(n * 4.1 + i * 2.7) * 0.4;
function handPath(c, pts, closed, amount) {
    const n = ++seq;
    c.beginPath();
    const count = closed ? pts.length : pts.length - 1;
    c.moveTo(pts[0].x, pts[0].y);
    let k = 0;
    for (let e = 0; e < count; e++) {
        const a = pts[e], b = pts[(e + 1) % pts.length], len = Math.hypot(b.x - a.x, b.y - a.y), steps = Math.max(1, Math.round(len / 34));
        const nx = -(b.y - a.y) / (len || 1), ny = (b.x - a.x) / (len || 1);
        for (let j = 1; j <= steps; j++) {
            const t = j / steps, off = j === steps ? 0 : wob(n, k++) * amount;
            c.lineTo(a.x + (b.x - a.x) * t + nx * off, a.y + (b.y - a.y) * t + ny * off);
        }
    }
    if (closed) c.closePath();
}
const P = (cam, x, d, up = 0) => { const s = cam.scaleAt(d); return { x: cam.x0 + (x - cam.cam) * s, y: cam.groundAt(d) - up * s }; };
function poly(c, pts, fill, line = 9, stroke = INK) {
    handPath(c, pts, true, Math.min(2.6, 0.9 + line * 0.18));
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = stroke; c.lineWidth = line; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
function stroke(c, pts, w, colour = INK) {
    handPath(c, pts, false, Math.min(2, 0.6 + w * 0.15));
    c.strokeStyle = colour; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
const dot = (c, p, r, fill = INK) => { c.fillStyle = fill; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); };
function glow(c, p, r, rgb, a) {
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
}
// A shape standing up at depth d, facing us: its points [u across, up] about x
const flat = (cam, x, d, pts) => pts.map(([u, up]) => P(cam, x + u, d, up));
// a round shape standing up at depth d (rx across, ry up, its middle `cy` up), a little lumpy (`lump`)
const lumpy = (cam, x, d, rx, ry, cy, lump = 0.08, n = 22, seed = 0) => Array.from({ length: n }, (_, i) => {
    const a = i / n * Math.PI * 2, k = 1 + lump * Math.sin(a * 5 + seed) + lump * 0.6 * Math.sin(a * 9 + seed * 2);
    return P(cam, x + Math.cos(a) * rx * k, d, cy + Math.sin(a) * ry * k);
});
// her hatching: a few short strokes from a point down and in
function hatch(c, pts, way, s, n = 4) {
    c.strokeStyle = INK; c.lineCap = 'round';
    pts.slice(0, n).forEach((p, i) => { c.lineWidth = (5 - i * 0.6) * s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + way * 20 * s, p.y + 8 * s); c.stroke(); });
}
// A shape lying flat on the ground, an ellipse round (x, d) (rx across, rd in depth), as points
const floorEllipse = (cam, x, d, rx, rd, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return P(cam, x + Math.cos(a) * rx, d + Math.sin(a) * rd); });
function fillPts(c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fill(); }
function shadow(c, cam, x, d, rx, rd, a = 0.22) { fillPts(c, floorEllipse(cam, x, d, rx, rd, 28), `rgba(8,22,30,${a})`); }

// A tree: its trunk (flaring at its roots) and its crown, a few lumps of leaves; `hollow`: the dark hollow at its foot
function tree(c, cam, x, d, h, r, s, far) {
    const tw = r * 0.28;
    poly(c, flat(cam, x, d, [[-tw * 1.6, 0], [-tw, 60], [-tw * 0.9, h * 0.7], [tw * 0.9, h * 0.7], [tw, 60], [tw * 1.6, 0]]), far ? C.treeFar : C.bark, (far ? 5 : 8) * s);
    for (const [dx, dy, k] of [[-0.45, 0.72, 0.7], [0.45, 0.74, 0.7], [0, 0.9, 0.85]]) {
        poly(c, lumpy(cam, x + dx * r, d, r * k, r * k * 0.8, h * dy, 0.1, 20, x * 0.01 + dx), far ? C.treeFarLight : C.crown, (far ? 5 : 8) * s);
    }
}

// The clearing itself: the night sky, the moon and the stars, the line of trees at the back, the ground in the
// moonlight with its grass, the path and its dewy meadow, the patches of dew, the bed of moss in its ring of glowing
// mushrooms, the trees along its sides, and the shadows of what stands on it
export function drawGround(c, cam, view, t) {
    const R = ROOM, s1 = cam.scaleAt(R.d1);
    const sky = c.createLinearGradient(0, 0, 0, cam.groundAt(R.d1));
    sky.addColorStop(0, C.skyTop); sky.addColorStop(1, C.skyLow);
    c.fillStyle = sky; c.fillRect(0, 0, view.W, view.H);
    const top = cam.groundAt(R.d1) - R.wall * 1.1 * s1;
    for (const st of STARS) {
        const p = { x: st.u * view.W, y: st.v * Math.max(80, top + 120) };
        c.globalAlpha = 0.45 + 0.55 * Math.max(0, Math.sin(t * 1.3 + st.ph)); dot(c, p, st.r, C.star);
    }
    c.globalAlpha = 1;
    // the moon, over the trees on the right, with a soft halo
    {
        const m = { x: view.W * 0.74, y: Math.max(130, top - 40) }, r = 70;
        glow(c, m, r * 3.2, '243,235,200', 0.22);
        dot(c, m, r, C.moon);
        for (const [dx, dy, k] of [[-22, -14, 0.2], [18, 20, 0.14], [26, -26, 0.1]]) dot(c, { x: m.x + dx, y: m.y + dy }, r * k, C.moonDark);
    }
    // the ground, from the front to the trees at the back, and past its sides (the wood goes on)
    const gx0 = R.x0 - 2400, gx1 = R.x1 + 2400;
    const fl = [P(cam, gx0, R.d0 - 3000), P(cam, gx1, R.d0 - 3000), P(cam, gx1, R.d1 + 300), P(cam, gx0, R.d1 + 300)];
    const gg = c.createLinearGradient(0, fl[2].y, 0, fl[0].y);
    gg.addColorStop(0, C.groundFar); gg.addColorStop(1, C.ground);
    fillPts(c, fl, gg);
    // (the moonlight on it, brightest in the middle of the clearing)
    glow(c, P(cam, 0, (R.d0 + R.d1) / 2), (R.x1 - R.x0) * 0.55 * cam.scaleAt((R.d0 + R.d1) / 2), '200,230,215', 0.16);
    // the far trees, behind everything
    for (const tr of TREES) if (tr.far) tree(c, cam, tr.x, tr.d, tr.h, tr.r, cam.scaleAt(tr.d), true);
    // the grass: short ticks of ink
    c.strokeStyle = C.tick; c.lineCap = 'round';
    for (const g of TICKS) {
        const s = cam.scaleAt(g.d), p = P(cam, g.x, g.d);
        c.lineWidth = 3 * s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.sin(g.a) * g.l * s, p.y - Math.cos(g.a) * g.l * s); c.stroke();
    }
    // the path coming in from the left, out of the wood, a little paler
    {
        const d0 = DOOR.d, d1 = DOOR.d + DOOR.w;
        fillPts(c, [P(cam, R.x0 - 900, d0 - 40), P(cam, R.x0 + 260, d0 + 40), P(cam, R.x0 + 260, d1 - 40), P(cam, R.x0 - 900, d1 + 40)], 'rgba(150,185,165,0.13)');
    }
    // the dew: each patch a silver haze with its drops glinting now and then (the meadow on the path too)
    for (const p of DEW) {
        const pts = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, r = 0.92 + 0.12 * Math.sin(a * 5 + p.x) + 0.06 * Math.sin(a * 11 + p.d); return P(cam, p.x + Math.cos(a) * p.rx * r, p.d + Math.sin(a) * p.rd * r); });
        fillPts(c, pts, 'rgba(200,238,232,0.2)');
    }
    for (const g of DEW_DOTS) {
        const q = P(cam, g.x, g.d), s = cam.scaleAt(g.d), tw = Math.max(0, Math.sin(t * 1.7 + g.ph)) ** 4;
        dot(c, q, g.r * s * (0.8 + 0.4 * tw), `rgba(225,250,246,${0.45 + 0.5 * tw})`);
    }
    // the bed of moss in the middle, round, and its ring of little glowing mushrooms
    {
        const s = cam.scaleAt(MOSS.d);
        poly(c, floorEllipse(cam, MOSS.x, MOSS.d, MOSS.rx, MOSS.rd), C.moss, 7 * s);
        c.fillStyle = 'rgba(46,96,70,0.5)';
        for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46) * 0.9, q = P(cam, MOSS.x + Math.cos(a) * MOSS.rx * r, MOSS.d + Math.sin(a) * MOSS.rd * r); c.beginPath(); c.arc(q.x, q.y, 9 * s, 0, Math.PI * 2); c.fill(); }
        for (const m of RING) {
            const x = MOSS.x + Math.cos(m.a) * (MOSS.rx + 50), d = MOSS.d + Math.sin(m.a) * (MOSS.rd + 40), sm = cam.scaleAt(d), b = P(cam, x, d), breathe = 0.6 + 0.4 * Math.sin(t * 1.2 + m.a * 3);
            glow(c, P(cam, x, d, 24 * m.k), 60 * sm, '191,243,226', 0.35 * breathe);
            stroke(c, [b, P(cam, x, d, 26 * m.k)], 6 * sm, C.stem);
            const cap = P(cam, x, d, 28 * m.k);
            c.fillStyle = C.glow; c.strokeStyle = INK; c.lineWidth = 4 * sm;
            c.beginPath(); c.ellipse(cap.x, cap.y, 18 * m.k * sm, 12 * m.k * sm, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
        }
    }
    // what stands on the ground casts a soft shadow (the moon is high)
    for (const o of [...SPOTS, ...DECOR]) shadow(c, cam, o.x + 20, o.d - 10, o.w / 2 + 30, o.dd / 2 + 40);
}

// The trees along its sides: drawn among the things, at their depth (so who walks behind one is hidden by it)
const sideTrees = () => TREES.filter((tr) => !tr.far);

// The fireflies, last, over everything: drifting and blinking
export function drawAir(c, cam, t) {
    for (const f of FLIES) {
        const x = f.x + Math.sin(t * 0.4 + f.ph) * 160, d = f.d + Math.sin(t * 0.3 + f.ph * 2) * 120, up = f.up + Math.sin(t * 0.7 + f.ph * 3) * 50;
        const p = P(cam, x, d, up), s = cam.scaleAt(d), blink = Math.max(0, Math.sin(t * 1.6 + f.ph)) ** 2;
        glow(c, p, 40 * s, C.firefly, 0.5 * blink);
        dot(c, p, 5 * s, `rgba(255,250,214,${0.3 + 0.7 * blink})`);
    }
}

// The footprints of the one hiding (HideSeek.vue): wet, as drops of dew that glint in the moonlight on the moss, in the
// shape of his little sole and heel, the right foot and the left mirrored; as a print dries (`alpha`, 0..1: how wet his
// foot still was, and how long ago) its drops go one by one, not all of it at once
const SOLE = (() => {
    const out = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.3, r = i % 2 ? 0.55 : 0.95; out.push([16 + Math.cos(a) * 20 * r, Math.sin(a) * 13 * r]); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = i % 2 ? 0.4 : 0.9; out.push([-26 + Math.cos(a) * 11 * r, Math.sin(a) * 10 * r]); }
    out.push([16, 0], [-26, 0]);
    return out.map(([u, v], i) => ({ u, v, r: 6 + 3 * Math.abs(Math.sin(i * 2.3)), at: (Math.sin(i * 7.7) * 0.5 + 0.5) * 0.9, ph: i * 1.7 }));
})();
export function drawPrints(c, cam, prints, t = 0) {
    for (const p of prints) {
        if (p.alpha <= 0.01) continue;
        const ca = Math.cos(p.a), sa = Math.sin(p.a), s = cam.scaleAt(p.d), K = 1.9;
        for (const g of SOLE) {
            if (g.at > p.alpha) continue;
            const v = g.v * p.side, q = P(cam, p.x + (ca * g.u - sa * v) * K, p.d + (sa * g.u + ca * v) * K);
            const tw = Math.max(0, Math.sin(t * 2.2 + g.ph + p.x)) ** 6;
            dot(c, q, g.r * s, `rgba(220,248,244,${Math.min(0.95, 0.35 + p.alpha * 0.55)})`);
            if (tw > 0.2) dot(c, q, g.r * s * 0.5, `rgba(255,255,255,${tw * p.alpha})`);
        }
    }
}

// Each thing of the clearing, back to front, with whatever stands among them (the puppets) put in at its depth:
// `between(d0, d1)` draws what stands between two depths
export function drawThings(c, cam, spots, t, between, hider = null) {
    const all = [...spots.map((s) => ({ s, d: s.d })), ...DECOR.map((o) => ({ o, d: o.d })), ...sideTrees().map((tr) => ({ tr, d: tr.d }))].sort((a, b) => b.d - a.d);
    let last = Infinity;
    for (const it of all) {
        between(it.d, last);
        last = it.d;
        if (it.s) drawSpot(c, cam, it.s, t, hider);
        else if (it.o) drawDecor(c, cam, it.o, t);
        else tree(c, cam, it.tr.x, it.tr.d, it.tr.h, it.tr.r, cam.scaleAt(it.tr.d), false);
    }
    between(-Infinity, last);
}

function drawDecor(c, cam, o, t) {
    const s = cam.scaleAt(o.d);
    if (o.id === 'stump') {
        // a stump, its top cut flat with its rings
        poly(c, flat(cam, o.x, o.d, [[-o.w / 2 - 20, 0], [-o.w / 2, o.h], [o.w / 2, o.h], [o.w / 2 + 20, 0]]), C.bark, 8 * s);
        poly(c, floorEllipse(cam, o.x, o.d, o.w / 2, o.dd / 2, 20).map((p) => ({ x: p.x, y: p.y - o.h * s })), '#B08A62', 6 * s);
        c.strokeStyle = 'rgba(16,42,52,0.5)'; c.lineWidth = 3 * s;
        for (const k of [0.6, 0.3]) { const q = P(cam, o.x, o.d, o.h); c.beginPath(); c.ellipse(q.x, q.y, o.w / 2 * k * s, o.dd / 2 * k * s * 0.55, 0, 0, Math.PI * 2); c.stroke(); }
    } else if (o.id === 'glow') {
        // a few little mushrooms that glow, breathing their light
        const b = 0.6 + 0.4 * Math.sin(t * 1.1);
        glow(c, P(cam, o.x, o.d, 60), 300 * s, '191,243,226', 0.35 * b);
        for (const [dx, dd, h] of [[-50, 10, 90], [20, -20, 120], [70, 20, 70]]) {
            const x = o.x + dx, d = o.d + dd, sm = cam.scaleAt(d);
            stroke(c, [P(cam, x, d), P(cam, x + 6, d, h)], 12 * sm, C.stem);
            const cap = P(cam, x + 6, d, h);
            c.fillStyle = C.glow; c.strokeStyle = INK; c.lineWidth = 6 * sm;
            c.beginPath(); c.ellipse(cap.x, cap.y, 42 * sm, 30 * sm, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
        }
    }
}

function drawSpot(c, cam, sp, t, hider) {
    const s = cam.scaleAt(sp.d), shake = sp.shake > 0 ? Math.sin(t * 46) * 7 * Math.min(1, sp.shake * 2) : 0;
    const o = sp.open, x = sp.x + shake, d0 = sp.d - sp.dd / 2, w = sp.w, h = sp.h, sway = Math.sin(t * 0.9 + sp.x * 0.01);
    c.save();
    // (just touched: a warm glow round it)
    if (sp.lit > 0.01) glow(c, P(cam, sp.x, d0, h * 0.5), Math.max(w, h) * 0.75 * s, '255,240,200', 0.55 * sp.lit);
    if (sp.id === 'tree') {
        // a great old tree with a hollow at its foot, big enough for a Sid; looked in, a little light comes on in it
        const d = sp.d, tw = w * 0.42;
        poly(c, flat(cam, x, d, [[-tw - 90, 0], [-tw, 90], [-tw * 0.85, h * 0.78], [tw * 0.85, h * 0.78], [tw, 90], [tw + 90, 0]]), C.bark, 10 * s);
        for (const [u, a, b] of [[-0.5, 120, 520], [0.1, 300, 760], [0.55, 80, 420]]) stroke(c, flat(cam, x, d, [[tw * u, a], [tw * u + 10, (a + b) / 2], [tw * u - 6, b]]), 4 * s);
        const mouth = flat(cam, x, d, [[-110, 0], [-115, 160], [-80, 290], [0, 340], [80, 290], [115, 160], [110, 0]]);
        poly(c, mouth, C.hollow, 8 * s);
        if (o > 0.02) glow(c, P(cam, x, d, 150), 140 * s, '255,214,150', 0.6 * o);
        for (const [dx, dy, k] of [[-0.55, 0.78, 0.62], [0.55, 0.8, 0.62], [0, 0.98, 0.8], [-0.2, 0.9, 0.5]]) {
            poly(c, lumpy(cam, x + dx * w * 1.1 + sway * 6, d, w * k, w * k * 0.75, h * dy, 0.1, 22, dx * 3), dy > 0.9 ? C.crownLight : C.crown, 9 * s);
        }
    } else if (sp.id === 'fern') {
        // a big fern: its fronds arching out of one root; looked behind, they part to the sides
        const d = sp.d, n = 11;
        for (let i = 0; i < n; i++) {
            const k = (i / (n - 1)) * 2 - 1, open = k * (1 + 0.9 * o), len = h * (0.75 + 0.25 * (1 - Math.abs(k)));
            const tip = [open * w * 0.85 + sway * 10, len * (0.95 - 0.35 * Math.abs(open))], mid = [open * w * 0.35, len * 0.8];
            const spine = flat(cam, x, d, [[0, 0], mid, tip]);
            stroke(c, spine, 9 * s, C.fernDark);
            // (its leaflets, short strokes on both sides)
            for (let j = 1; j < 7; j++) {
                const u = j / 7, bz = (k) => (1 - u) ** 2 * spine[0][k] + 2 * u * (1 - u) * spine[1][k] + u * u * spine[2][k], q = { x: bz('x'), y: bz('y') };
                const l = (1 - u * 0.7) * 80 * s;
                stroke(c, [q, { x: q.x - l, y: q.y - l * 0.4 }], 15 * s, C.fern);
                stroke(c, [q, { x: q.x + l, y: q.y - l * 0.4 }], 15 * s, C.fern);
            }
        }
    } else if (sp.id === 'log') {
        // a fallen log, hollow: its end, a dark mouth, towards us; looked in, a little light in it
        const d = d0 + 20, x0 = x - w / 2, x1 = x + w / 2;
        poly(c, flat(cam, 0, d + sp.dd * 0.4, [[x0 + 60, 0], [x0 + 60, h], [x1, h * 0.92], [x1 + 20, 0]]), C.barkDark, 9 * s);
        poly(c, flat(cam, 0, d, [[x0, 0], [x0, h], [x1 - 40, h * 0.95], [x1 - 30, 0]]), C.bark, 9 * s);
        for (const u of [0.35, 0.55, 0.75]) stroke(c, flat(cam, 0, d, [[x0 + w * u, 20], [x0 + w * u + 30, h * 0.5], [x0 + w * u + 10, h - 20]]), 4 * s);
        // (moss on its back)
        poly(c, lumpy(cam, x + 30, d, w * 0.3, 30, h + 6, 0.2, 16, 2), C.moss, 6 * s);
        const end = lumpy(cam, x0, d - 10, h * 0.55, h * 0.5, h * 0.5, 0.05, 20, 1);
        poly(c, end, '#B08A62', 8 * s);
        poly(c, lumpy(cam, x0, d - 12, h * 0.38, h * 0.34, h * 0.48, 0.06, 18, 4), C.hollow, 6 * s);
        if (o > 0.02) glow(c, P(cam, x0, d - 12, h * 0.48), 100 * s, '255,214,150', 0.55 * o);
    } else if (sp.id === 'rock') {
        // a big rock, rounded, with her hatching on its shaded side and a cap of moss; looked behind, it leans a touch
        const d = sp.d, pivot = P(cam, x + w / 2, d, 0);
        c.translate(pivot.x, pivot.y); c.rotate(0.08 * o); c.translate(-pivot.x, -pivot.y);
        const pts = flat(cam, x, d, [[-w / 2 - 20, 0], [-w / 2, h * 0.55], [-w * 0.25, h * 0.95], [w * 0.1, h], [w * 0.4, h * 0.8], [w / 2 + 10, h * 0.35], [w / 2 + 30, 0]]);
        poly(c, pts, C.rock, 10 * s);
        hatch(c, flat(cam, x, d, [[w * 0.38, h * 0.7], [w * 0.42, h * 0.55], [w * 0.44, h * 0.4], [w * 0.45, h * 0.25]]), -1, s);
        poly(c, lumpy(cam, x - w * 0.12, d, w * 0.3, 34, h * 0.93, 0.25, 16, 3), C.moss, 6 * s);
    } else if (sp.id === 'bush') {
        // a round bush with coral berries; looked in, its two halves part
        const d = sp.d, part = 60 * o;
        for (const [dx, dy, k, side] of [[-0.25, 0.45, 0.55, -1], [0.25, 0.45, 0.55, 1], [-0.15, 0.72, 0.45, -1], [0.18, 0.75, 0.42, 1]]) {
            const cx = x + dx * w + side * part + sway * 4;
            poly(c, lumpy(cam, cx, d, w * k * 0.9, h * k * 0.75, h * dy, 0.14, 22, dx * 5), dy > 0.6 ? C.bush : C.bushDark, 8 * s);
        }
        for (let i = 0; i < 7; i++) dot(c, P(cam, x + Math.sin(i * 2.4) * w * 0.35 + (Math.sin(i * 2.4) > 0 ? part : -part), d, h * (0.35 + 0.45 * ((i * 0.37) % 1))), 11 * s, C.berry);
    } else if (sp.id === 'shrooms') {
        // a clump of great mushrooms, coral and pink caps on cream stems; looked behind, they lean apart
        const d = sp.d;
        for (const [dx, hk, rk, col, way] of [[-0.3, 0.75, 0.42, C.capPink, -1], [0.3, 0.62, 0.36, C.capPink, 1], [0, 1, 0.55, C.cap, 0]]) {
            const lean = way * 0.25 * o + 0.03 * Math.sin(t * 0.8 + dx * 4), base = P(cam, x + dx * w, d, 0);
            c.save(); c.translate(base.x, base.y); c.rotate(lean); c.translate(-base.x, -base.y);
            const hh = h * hk, sw = w * 0.09;
            poly(c, flat(cam, x + dx * w, d, [[-sw * 1.3, 0], [-sw, hh * 0.9], [sw, hh * 0.9], [sw * 1.3, 0]]), C.stem, 8 * s);
            const r = w * rk;
            poly(c, flat(cam, x + dx * w, d, [[-r, hh * 0.86], [-r * 0.85, hh * 1.02], [-r * 0.4, hh * 1.14], [0, hh * 1.17], [r * 0.4, hh * 1.14], [r * 0.85, hh * 1.02], [r, hh * 0.86]]), col, 9 * s);
            for (const [u, v] of [[-0.45, 1.02], [0.1, 1.1], [0.5, 0.98]]) dot(c, P(cam, x + dx * w + u * r, d, hh * v), 10 * s, C.stem);
            c.restore();
        }
    } else if (sp.id === 'grass') {
        // tall grass, many blades swaying; looked in, they part down the middle
        const d = sp.d, n = 26;
        for (let i = 0; i < n; i++) {
            const k = (i / (n - 1)) * 2 - 1, away = Math.sign(k) * o * (1 - Math.abs(k)) * 140, bh = h * (0.7 + 0.3 * Math.abs(Math.sin(i * 1.7)));
            const b0 = [k * w * 0.5, 0], tip = [k * w * 0.55 + away + Math.sin(t * 1.3 + i) * 14, bh];
            stroke(c, flat(cam, x, d + (i % 3) * 20 - 20, [b0, [k * w * 0.5 + away * 0.4, bh * 0.5], tip]), (i % 2 ? 9 : 7) * s, i % 3 ? C.grass : C.grassDark);
        }
    } else if (sp.id === 'stones') {
        // a pile of big round stones; looked behind, the top one tips aside
        const d = sp.d;
        const stones = [[-0.25, 0, 0.32, 0.3], [0.22, 0, 0.3, 0.28], [0, 0.42, 0.34, 0.26], [0, 0.78, 0.22, 0.18]];
        stones.forEach(([dx, up, rk, hk], i) => {
            const top = i === stones.length - 1, tip = top ? o : 0;
            const cx = x + dx * w + tip * 90, cy = h * up + h * hk * 0.5 - tip * 20;
            poly(c, lumpy(cam, cx, d, w * rk, h * hk * 0.8, cy, 0.06, 20, i * 2), i % 2 ? C.stone : C.stoneDark, 9 * s);
        });
    }
    c.restore();
    // hidden in a hurry: a foot shows at its foot, in his colours
    if (sp.sloppy && hider && o < 0.3) {
        const f = P(cam, sp.x + sp.w * 0.18, d0 - 12, 0), fs = s;
        c.fillStyle = hider.white; c.strokeStyle = hider.ink; c.lineWidth = 9 * fs;
        c.beginPath(); c.ellipse(f.x, f.y - 12 * fs, 30 * fs, 16 * fs, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    // where it is on the screen, for a touch on it (its box from its front's foot up to its top)
    const x0 = sp.x - w / 2, x1 = sp.x + w / 2, a = P(cam, x0, d0, 0), b = P(cam, x1, d0, 0), top = P(cam, sp.x, sp.d, Math.min(h, 700));
    sp.box = { x0: Math.min(a.x, b.x) - 14, x1: Math.max(a.x, b.x) + 14, y0: top.y - 14, y1: Math.max(a.y, b.y) + 24 };
    // looked in and found empty: a ring of faint dots on the ground where one stands to look
    if (sp.seen) {
        const pts = floorEllipse(cam, sp.spot.x, sp.spot.d, 70, 50, 12);
        for (const p of pts) dot(c, p, 6 * cam.scaleAt(sp.spot.d), 'rgba(230,245,240,0.5)');
    }
}

// The hiding place under a touch (the nearest to us, if two overlap)
export function spotAt(spots, p) {
    let best = null;
    for (const s of spots) {
        if (!s.box) continue;
        if (p.x > s.box.x0 && p.x < s.box.x1 && p.y > s.box.y0 && p.y < s.box.y1 && (!best || s.d < best.d)) best = s;
    }
    return best;
}
