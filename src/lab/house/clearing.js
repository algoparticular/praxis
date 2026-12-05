// Where the hide and seek is played (HideSeek.vue): a clearing in the wood, by night. Reached from Sad, the Sid in lilac
// who meditates in Vipassana's world (LabSid.vue), or straight with `/sid?escondidas`. The moon and the stars over a
// line of trees at the back, trunks along its sides with a way in on the left (a path out of a dewy meadow), a ring of
// little glowing mushrooms round a bed of moss in its middle, fireflies; its eight hiding places are things of the wood
// big enough for a Sid, each a piece drawn by the illustrator or by Juan for a card, taken from its layers (PIECES): a
// pink tree of Celebración, Fe's fallen log (whole, with its mushrooms and stones), Celebración's fern, Upekkha's yellow mushrooms, Belleza's bush with its
// stone and its pile of stones, Paciencia's pine cone and Juan's fan. Its dew is the room's old sand: they come in along the path with wet feet, and a
// wet foot leaves a print that glints in the moonlight on the moss, fainter each step; a few patches of dew (lying
// somewhere else each turn) wet them again; on the bed of moss nothing shows. Drawn in code as by hand (every line
// wavers a little, the same way each frame); the pieces a little darker, as by night.
//
// Its wood is Belleza's: its layers of trees behind the clearing and its canopy of leaves over it (WOOD, drawCanopy).
//
// Coordinates as in the world: x across (0 in the middle), d into the distance (0 near the front), up in px over the
// ground. A camera `cam` ({ x0, cam, groundAt(d), scaleAt(d), perDepth }) puts a point on the screen. `ROOM` is the
// clearing (its trees at x0, x1 and d1, as tall as `wall`), `BOUNDS` where they can walk.

import { assetUrl } from '../../assetUrl.js';
import shroomsUrl from '../suelo/pondShrooms-colour.webp?url';
import coneUrl from '../suelo/pacCone-colour.webp?url';
import fanUrl from '../anima/anSunFan-colour.webp?url';

export const INK = '#102A34';
// The pieces drawn for the cards, as the clearing uses them: each one or more pictures (`parts`, each with its box in
// px of its card's art, where the card's scene puts it; a picture may be stored smaller than its box) and its foot, the
// middle of where it stands on the ground in the same px; `h`: how tall it stands in the clearing (a Sid standing is
// about 700). Celebración's trees end in the crowns borrowed from Belleza (scripts/make-celebracion-crowns.mjs)
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : null);
const layer = (path) => pic(assetUrl(`/assets/${path}.webp`));
const PIECES = {
    tree: { parts: [['celebracion/crownRight', [1009, -635, 1161, 641]], ['celebracion/tipRight', [1974, -238, 345, 244]], ['celebracion/treeRight', [1538, 0, 557, 1190]]], foot: [1816, 1190], h: 1500 },
    // (Fe's log whole: its layer and, over it, its pure copy, which has the part the card's blue lies over)
    log: { parts: [['fe/log', [0, 0, 723, 305]], ['fe/log-pure', [0, 0, 723, 305]]], foot: [362, 300], h: 360 },
    fern: { parts: [['celebracion/fern', [0, 0, 620, 669]]], foot: [310, 666], h: 640 },
    shrooms: { parts: [[shroomsUrl, [0, 0, 313, 233]]], foot: [156, 231], h: 470 },
    bush: { parts: [['belleza/bush', [0, 0, 573, 277]]], foot: [290, 270], h: 330 },
    stones: { parts: [['belleza/cairn', [0, 0, 274, 203]]], foot: [137, 197], h: 470 },
    cone: { parts: [[coneUrl, [0, 0, 248, 338]]], foot: [124, 336], h: 520 },
    fan: { parts: [[fanUrl, [0, 0, 506, 465]]], foot: [253, 461], h: 540 },
    logs: { parts: [['celebracion/logs', [0, 0, 486, 191]]], foot: [243, 186], h: 170 },
    glow: { parts: [['belleza/mushrooms', [0, 0, 545, 183]]], foot: [272, 178], h: 150 },
    // Belleza's wood, its layers as its scene has them (in px of its 2160 card), each anchored on the ground at its own
    // depth behind the clearing: the far woods on the horizon, the far trees, the middle ones and the near ones
    horizon: { parts: [['belleza/horizon', [0, 700, 2160, 171]]], foot: [1080, 871] },
    treesFar: { parts: [['belleza/treesFar', [749, 648, 984, 285]]], foot: [1080, 933] },
    treesMid: { parts: [['belleza/treesMid', [0, 363, 1711, 939]]], foot: [1080, 1302] },
    treesNear: { parts: [['belleza/treesNear', [0, 71, 2160, 1807]]], foot: [1080, 1878] },
    // (and its trees by groups, for the sides of the clearing: the near ones of its left and of its right, and the
    // middle ones of each edge; each foot under its biggest trunk)
    nearL: { parts: [['belleza/treesNear', [0, 0, 2160, 1807], [0, 0, 840, 1807]]], foot: [335, 1800] },
    nearR: { parts: [['belleza/treesNear', [0, 0, 2160, 1807], [1330, 0, 830, 1807]]], foot: [1830, 1712] },
    midL: { parts: [['belleza/treesMid', [0, 0, 1711, 939], [0, 340, 260, 599]]], foot: [140, 900] },
    midR: { parts: [['belleza/treesMid', [0, 0, 1711, 939], [1230, 0, 481, 939]]], foot: [1570, 935] },
};
// (each part: its picture, its box in art px, and what of the picture to take, in its own px, if not all of it)
for (const P of Object.values(PIECES)) P.parts = P.parts.map(([src, box, crop]) => ({ img: src.includes('/') && !src.startsWith('/') && !src.includes('.') ? layer(src) : pic(src), box, crop }));
// One palette for the collage: pieces from many cards, each in its own colours, would not belong together, so each is
// mapped through the clearing's own night colours by how light it is (a gradient map: its lines to the ink, its fills
// along the night's teal to the cream of the moon), mixed with what it was (`KEEP`: how much of its own colour stays,
// more for the pine cone, a light). Made once per picture, as it loads
const MAP = [[0, [15, 38, 48]], [0.3, [38, 74, 78]], [0.55, [86, 128, 112]], [0.78, [178, 186, 170]], [1, [243, 235, 200]]];
const KEEP = { cone: 0.6, leaves: 0.55, default: 0.35 };
function mapped(L) {
    for (let i = 1; i < MAP.length; i++) {
        if (L <= MAP[i][0]) { const [l0, a] = MAP[i - 1], [l1, b] = MAP[i], t = (L - l0) / (l1 - l0); return a.map((v, k) => v + (b[k] - v) * t); }
    }
    return MAP[MAP.length - 1][1];
}
function harmonize(img, keep) {
    const cv = document.createElement('canvas');
    cv.width = img.naturalWidth; cv.height = img.naturalHeight;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0);
    try {
        const data = c.getImageData(0, 0, cv.width, cv.height), px = data.data;
        for (let i = 0; i < px.length; i += 4) {
            if (!px[i + 3]) continue;
            const L = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255, m = mapped(L);
            for (let k = 0; k < 3; k++) px[i + k] = px[i + k] * keep + m[k] * (1 - keep);
        }
        c.putImageData(data, 0, 0);
    } catch { return img; }   // (a picture that cannot be read: as it is)
    return cv;
}
const ready = (part, name) => {
    if (part.ready) return part.ready;
    if (!part.img?.complete || !part.img.naturalWidth) return null;
    part.ready = typeof document === 'undefined' ? part.img : harmonize(part.img, KEEP[name] ?? KEEP.default);
    return part.ready;
};
const NIGHT = 'none';
// A piece standing at (x, d) on the ground: `lean` (radians, about its foot), `dx` (moved across), `flip`
function piece(c, cam, name, x, d, { lean = 0, dx = 0, flip = false, filter = NIGHT, h = null, unit = null } = {}) {
    const P = PIECES[name], base = P_(cam, x + dx, d), s = cam.scaleAt(d), k = (unit ?? (h ?? P.h) / tallOf(P)) * s;
    c.save();
    c.translate(base.x, base.y); c.rotate(lean); if (flip) c.scale(-1, 1);
    c.filter = filter;
    for (const part of P.parts) {
        const img = ready(part, name), { box, crop } = part;
        if (!img) continue;
        const [bx, by, bw, bh] = box, iw = img.width, ih = img.height, ax = iw / bw, ay = ih / bh;
        const [cx, cy, cw, ch] = crop ?? [0, 0, bw, bh];
        c.drawImage(img, cx * ax, cy * ay, cw * ax, ch * ay, (bx + cx - P.foot[0]) * k, (by + cy - P.foot[1]) * k, cw * k, ch * k);
    }
    c.restore();
}
// how tall a piece is in its art (from the top of its highest part to its foot), and how wide for its height
const tallOf = (P) => P.foot[1] - Math.min(...P.parts.map((q) => q.box[1] + (q.crop?.[1] ?? 0)));
const wideOf = (P) => { const xs = P.parts.flatMap((q) => { const x0 = q.box[0] + (q.crop?.[0] ?? 0); return [x0, x0 + (q.crop?.[2] ?? q.box[2])]; }); return (Math.max(...xs) - Math.min(...xs)) / tallOf(P) * P.h; };
// The crowns of the trees: as in Belleza (whose trees reach up into a canopy of leaves) and Celebración on a phone (a
// roof of leaves over them), a roof of leaves over each side of the clearing, open in its middle to the moon and the
// stars, with Belleza's own free leaves on it (its atlas, `canopy` in bellezaScene.json: [x, y, w, h, atlas x, atlas y])
const LEAVES = [[226, 66, 249, 6], [142, 45, 6, 105], [409, 59, 481, 6], [237, 93, 6, 6], [122, 34, 490, 105], [124, 34, 360, 105], [200, 40, 154, 105], [108, 29, 680, 105], [75, 28, 794, 105]];
const leafAtlas = { parts: [{ img: layer('belleza/canopy'), box: [0, 0, 1024, 185] }] };
const P_ = (cam, x, d, up = 0) => { const s = cam.scaleAt(d); return { x: cam.x0 + (x - cam.cam) * s, y: cam.groundAt(d) - up * s }; };
const C = {
    skyTop: '#0B1A2E', skyLow: '#24435E', star: '#F7F1D6', moon: '#F3EBC8', moonDark: '#D8CFA6',
    treeFar: '#173149', treeFarLight: '#21425C', ground: '#3D6862', groundFar: '#2F5452', tick: 'rgba(16,42,52,0.35)',
    path: '#5C7E72', bark: '#6A5140', barkDark: '#4A3829', hollow: '#140E0A', crown: '#24584E', crownLight: '#2F6E5F',
    fern: '#4E9C7E', fernDark: '#2F6E5A', rock: '#8D95A3', rockDark: '#6A7180', moss: '#46735C', mossDark: '#3A6350',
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
    tree: ['el árbol', 'the tree'], fern: ['el helecho', 'the fern'], log: ['el tronco caído', 'the fallen log'],
    cone: ['la piña', 'the pine cone'], bush: ['el arbusto', 'the bush'], shrooms: ['los hongos', 'the mushrooms'],
    stones: ['la pila de piedras', 'the pile of stones'], fan: ['el abanico', 'the fan'],
};
// [id, x, d, w, dd, h, spot x, spot d] (w and dd: what it takes of the ground, in the way; h: how tall it stands, PIECES)
const LAYOUTS = {
    tall: {
        room: { x0: -1150, x1: 1150, d0: -300, d1: 2500 }, bounds: { x0: -1070, x1: 1070, d0: -230, d1: 2410 },
        door: { d: 1150 }, rug: { x: 0, d: 1050, rx: 420, rd: 360 },
        dew: [[-150, 190, 220, 130], [60, 1800, 170, 140], [-320, 2100, 180, 110]],
        spots: [['tree', -640, 2400, 300, 200, -640, 2200], ['fern', 760, 2420, 460, 220, 760, 2200],
            ['log', 700, 1650, 560, 200, 700, 1430], ['cone', -640, 1720, 300, 220, -640, 1500],
            ['bush', 720, 900, 560, 240, 720, 680], ['shrooms', -120, 620, 420, 240, -120, 380],
            ['stones', 720, 280, 380, 220, 720, 60], ['fan', -700, 180, 420, 180, -700, -50]],
        decor: [['logs', 960, 2330, 380, 140], ['glow', 280, 2380, 420, 120]],
    },
    wide: {
        room: { x0: -1750, x1: 1750, d0: -300, d1: 1700 }, bounds: { x0: -1670, x1: 1670, d0: -230, d1: 1610 },
        door: { d: 650 }, rug: { x: 200, d: 650, rx: 430, rd: 330 },
        dew: [[-650, 540, 220, 140], [480, 1300, 200, 130], [950, -90, 200, 110]],
        spots: [['tree', -1150, 1600, 300, 200, -1150, 1400], ['fern', 760, 1620, 460, 220, 760, 1400],
            ['log', 1250, 1000, 560, 200, 1250, 780], ['cone', -550, 1150, 300, 220, -550, 930],
            ['bush', 820, 560, 560, 240, 820, 340], ['shrooms', -1100, 330, 420, 240, -1100, 90],
            ['stones', 1350, 130, 380, 220, 1350, -90], ['fan', -250, 150, 420, 180, -250, -80]],
        decor: [['logs', 1500, 1500, 380, 140], ['glow', 300, 1560, 420, 120]],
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
let TICKS = [], SIDES = [], STARS = [], FLIES = [], RING = [];
export function setLayout(name) {
    if (name === layout) return false;
    layout = name;
    const L = LAYOUTS[name];
    Object.assign(ROOM, L.room); Object.assign(BOUNDS, L.bounds); Object.assign(DOOR, L.door); Object.assign(MOSS, L.rug);
    Object.assign(ENTRY.from, { x: ROOM.x0 - 60, d: DOOR.d + DOOR.w / 2 }); Object.assign(ENTRY.to, { x: ROOM.x0 + 210, d: DOOR.d + DOOR.w / 2 - 40 });
    SPOTS.length = 0;
    for (const [id, x, d, w, dd, sx, sd] of L.spots) SPOTS.push({ id, es: NAMES[id][0], en: NAMES[id][1], x, d, w, dd, h: PIECES[id].h, spot: { x: sx, d: sd } });
    DECOR.length = 0;
    for (const [id, x, d, w, dd] of L.decor) DECOR.push({ id, x, d, w, dd, h: PIECES[id].h });
    DEW.length = 0;
    DEW.push({ x: ROOM.x0 + 120, d: DOOR.d + DOOR.w / 2, rx: 170, rd: 200, mat: true });
    for (const [x, d, rx, rd] of L.dew) DEW.push({ x, d, rx, rd });
    dewDots();
    const W = ROOM.x1 - ROOM.x0 + 1200, D = ROOM.d1 - ROOM.d0;
    TICKS = Array.from({ length: Math.round(W * D / 9000) }, () => ({ x: ROOM.x0 - 600 + rand() * W, d: ROOM.d0 + rand() * D, a: (rand() - 0.5) * 0.7, l: 14 + rand() * 16 }));
    // Belleza's trees along both sides: its near groups at the edge, its middle ones further out, at their depths (none
    // where the path comes in on the left)
    SIDES = [];
    for (const side of [-1, 1]) {
        let i = 0;
        for (let d = ROOM.d0 + 250; d < ROOM.d1 + 200; d += 640 + rand() * 220, i++) {
            if (side < 0 && d > DOOR.d - 450 && d < DOOR.d + DOOR.w + 250) continue;
            const near = i % 2 === 0, edge = side < 0 ? ROOM.x0 : ROOM.x1;
            SIDES.push({ name: near ? (side < 0 ? 'nearL' : 'nearR') : (side < 0 ? 'midL' : 'midR'), x: edge + side * (near ? 40 + rand() * 80 : 260 + rand() * 120), d, unit: near ? 0.95 + rand() * 0.15 : 1.9 + rand() * 0.3 });
        }
    }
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
// A shape lying flat on the ground, an ellipse round (x, d) (rx across, rd in depth), as points
const floorEllipse = (cam, x, d, rx, rd, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return P(cam, x + Math.cos(a) * rx, d + Math.sin(a) * rd); });
function fillPts(c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fill(); }
function shadow(c, cam, x, d, rx, rd, a = 0.22) { fillPts(c, floorEllipse(cam, x, d, rx, rd, 28), `rgba(8,22,30,${a})`); }

// Belleza's wood behind the clearing (WOOD: each layer's depth behind the back of the clearing and how dark by night);
// one size for all (`unit`: world px per px of the card), as wide as the clearing and a little more
const WOOD = [['horizon', 900, 'brightness(0.45)'], ['treesFar', 650, 'brightness(0.5)'], ['treesMid', 350, 'brightness(0.62)'], ['treesNear', 60, 'brightness(0.8)']];
const woodUnit = () => (ROOM.x1 - ROOM.x0) * 1.1 / 2160;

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
        const m = { x: view.W * 0.6, y: Math.max(150, top - 20) }, r = 70;
        glow(c, m, r * 3.2, '243,235,200', 0.22);
        dot(c, m, r, C.moon);
        for (const [dx, dy, k] of [[-22, -14, 0.2], [18, 20, 0.14], [26, -26, 0.1]]) dot(c, { x: m.x + dx, y: m.y + dy }, r * k, C.moonDark);
    }
    // the ground, from the front to the trees at the back, and past its sides (the wood goes on)
    const gx0 = R.x0 - 2400, gx1 = R.x1 + 2400;
    // (back past the furthest of Belleza's wood, so every tree of it stands on the ground: none stands on the sky)
    const fl = [P(cam, gx0, R.d0 - 3000), P(cam, gx1, R.d0 - 3000), P(cam, gx1, R.d1 + 1000), P(cam, gx0, R.d1 + 1000)];
    const gg = c.createLinearGradient(0, fl[2].y, 0, fl[0].y);
    gg.addColorStop(0, C.groundFar); gg.addColorStop(1, C.ground);
    fillPts(c, fl, gg);
    // (the moonlight on it, brightest in the middle of the clearing)
    glow(c, P(cam, 0, (R.d0 + R.d1) / 2), (R.x1 - R.x0) * 0.55 * cam.scaleAt((R.d0 + R.d1) / 2), '200,230,215', 0.16);
    // the far trees, behind everything
    for (const [name, back, filter] of WOOD) piece(c, cam, name, 0, R.d1 + back, { unit: woodUnit(), filter });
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
        c.fillStyle = 'rgba(30,70,52,0.45)';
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


// The roof of leaves, over everything that stands (the trees reach up into it): on each side a mass of the night's
// teal from the top of the screen down to a wavy, scalloped edge that rises towards the middle, where the clearing is
// open to the sky; Belleza's leaves over it, swaying a little. In screen px (view.W x view.H, its top under the header)
let CANOPY_LEAVES = null;
export function drawCanopy(c, cam, view, t) {
    const R = ROOM, W = view.W;
    // (it comes down over the branches of Belleza's near trees, as in its card, so they reach up into it)
    const low = Math.max(view.H * 0.16, Math.min(view.H * 0.5, P(cam, 0, R.d1 + 60, (1878 - 420) * woodUnit()).y));
    const open = W * 0.2, mid = W * 0.55;
    // (where its leaves lie: made once, along each side's edge and over its mass)
    if (!CANOPY_LEAVES) {
        let n = 3;
        const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
        CANOPY_LEAVES = Array.from({ length: 34 }, (_, i) => ({ side: i % 2 ? 1 : -1, u: r(), v: r(), leaf: LEAVES[Math.floor(r() * LEAVES.length)], k: 0.5 + r() * 0.6, ph: r() * 6, flip: r() < 0.5 }));
    }
    const img = ready(leafAtlas.parts[0], 'leaves');
    for (const side of [-1, 1]) {
        // its edge: from the opening at the top down and out to the side, as scallops
        const x0 = side < 0 ? mid - open / 2 : mid + open / 2, x1 = side < 0 ? -40 : W + 40;
        const edge = [];
        const N = 40;
        for (let i = 0; i <= N; i++) {
            const u = i / N, x = x0 + (x1 - x0) * u, y = -20 + (low + 60 - -20) * Math.sqrt(u);
            const bump = Math.abs(Math.sin(u * Math.PI * 7 + side)) * 34 * (0.4 + u) + Math.sin(t * 0.6 + u * 5) * 4;
            edge.push({ x, y: y + bump });
        }
        const mass = [{ x: x0, y: -60 }, ...edge, { x: x1, y: -60 }];
        poly(c, mass, '#163C40', 7);
        // (a lighter rim along its edge, as the light of the moon on the leaves)
        stroke(c, edge.map((p) => ({ x: p.x, y: p.y - 10 })), 10, 'rgba(110,160,140,0.55)');
        if (!img) continue;
        const ax = img.width / 1024, ay = img.height / 185;
        for (const lf of CANOPY_LEAVES) {
            if (lf.side !== side) continue;
            const i = Math.min(N, Math.floor(lf.u * N)), e = edge[i], [w, h, sx, sy] = lf.leaf;
            const x = e.x, y = e.y - 30 - lf.v * Math.min(260, e.y + 20), k = lf.k * Math.min(1.2, W / 1000 + 0.4);
            c.save(); c.translate(x, y); c.rotate(0.04 * Math.sin(t * 0.7 + lf.ph)); if (lf.flip) c.scale(-1, 1);
            c.drawImage(img, sx * ax, sy * ay, w * ax, h * ay, -w * k / 2, -h * k / 2, w * k, h * k);
            c.restore();
        }
    }
}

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
    const all = [...spots.map((s) => ({ s, d: s.d })), ...DECOR.map((o) => ({ o, d: o.d })), ...SIDES.map((tr) => ({ tr, d: tr.d }))].sort((a, b) => b.d - a.d);
    let last = Infinity;
    for (const it of all) {
        between(it.d, last);
        last = it.d;
        if (it.s) drawSpot(c, cam, it.s, t, hider);
        else if (it.o) drawDecor(c, cam, it.o, t);
        else piece(c, cam, it.tr.name, it.tr.x, it.tr.d, { unit: it.tr.unit, filter: 'brightness(0.85)', lean: 0.006 * Math.sin(t * 0.5 + it.tr.d) });
    }
    between(-Infinity, last);
}

function drawDecor(c, cam, o, t) {
    // (the little glowing mushrooms glow, breathing)
    if (o.id === 'glow') glow(c, P(cam, o.x, o.d, 60), 320 * cam.scaleAt(o.d), '230,240,170', 0.3 * (0.6 + 0.4 * Math.sin(t * 1.1)));
    piece(c, cam, o.id, o.x, o.d);
}

// How each hiding place moves as it is looked in (`open`, 0..1): it leans aside about its foot, the way away from the
// middle of the clearing (the tree only sways: Sid goes round its trunk); the log rolls a little
const OPEN = { tree: 0.03, fern: 0.22, log: 0.06, cone: 0.2, bush: 0.16, shrooms: 0.2, stones: 0.16, fan: 0.24 };
function drawSpot(c, cam, sp, t, hider) {
    const s = cam.scaleAt(sp.d), shake = sp.shake > 0 ? Math.sin(t * 46) * 7 * Math.min(1, sp.shake * 2) : 0;
    const o = sp.open, d0 = sp.d - sp.dd / 2, h = sp.h, w = wideOf(PIECES[sp.id]), way = sp.x < 0 ? -1 : 1;
    c.save();
    // (just touched: a warm glow round it)
    if (sp.lit > 0.01) glow(c, P(cam, sp.x, d0, h * 0.45), Math.max(w, h) * 0.7 * s, '255,240,200', 0.55 * sp.lit);
    // (the pine cone glows, as in its card, breathing)
    if (sp.id === 'cone') glow(c, P(cam, sp.x, sp.d, h * 0.45), h * 0.9 * s, '250,236,120', 0.22 + 0.08 * Math.sin(t * 1.3));
    const breeze = (sp.id === 'fern' || sp.id === 'fan' || sp.id === 'tree' ? 0.015 : 0) * Math.sin(t * 0.8 + sp.x * 0.01);
    piece(c, cam, sp.id, sp.x, sp.d, { lean: way * OPEN[sp.id] * o + breeze + shake * 0.004, dx: shake + way * 40 * o });
        c.restore();
    // hidden in a hurry: a foot shows at its foot, in his colours
    if (sp.sloppy && hider && o < 0.3) {
        const f = P(cam, sp.x + sp.w * 0.18, d0 - 12, 0), fs = s;
        c.fillStyle = hider.white; c.strokeStyle = hider.ink; c.lineWidth = 9 * fs;
        c.beginPath(); c.ellipse(f.x, f.y - 12 * fs, 30 * fs, 16 * fs, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    // where it is on the screen, for a touch on it (its box from its front's foot up to its top)
    const x0 = sp.x - w / 2, x1 = sp.x + w / 2, a = P(cam, x0, sp.d, 0), b = P(cam, x1, sp.d, 0), top = P(cam, sp.x, sp.d, Math.min(h, 800));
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
