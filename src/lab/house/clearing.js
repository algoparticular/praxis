// Where the hide and seek is played (HideSeek.vue): a clearing in Belleza's wood, by night. Reached from Sad, the Sid in
// lilac who meditates in Vipassana's world (LabSid.vue), or straight with `/sid?escondidas`. Its ambience is Belleza's
// scene as its card is, without the two in their embrace (drawBelleza); in it a path out of a dewy meadow on the left
// and fireflies; its eight hiding places are things big enough for a Sid, each a piece drawn by the illustrator or by Juan for a card, taken from its layers (PIECES):
// Fe's lotus and its fallen log (each whole), Celebración's fern, Upekkha's yellow mushrooms, Belleza's bush with its
// stone and its pile of stones, Paciencia's pine cone and Juan's fan; everything through one set of night colours
// (harmonize), a collage in one palette. Its dew is the room's old sand: they come in along the path with wet feet, and
// a wet foot leaves a print that glints, fainter each step; a few patches of dew (lying somewhere else each turn) wet
// them again.
//
// Coordinates as in the world: x across (0 in the middle), d into the distance (0 near the front), up in px over the
// ground. A camera `cam` ({ x0, cam, groundAt(d), scaleAt(d), perDepth }) puts a point on the screen. `ROOM` is the
// clearing (its trees at x0, x1 and d1, as tall as `wall`), `BOUNDS` where they can walk.

import { drawShroom } from './shroom.js';
import { assetUrl } from '../../assetUrl.js';
import shroomsUrl from '../suelo/pondShrooms-colour.webp?url';
import coneUrl from '../suelo/pacCone-colour.webp?url';
import fanUrl from '../anima/anSunFan-colour.webp?url';

export const INK = '#102A34';
// (how far to the side of its hiding place Hogar's mushroom leans out as it peeks, `peek`, 0..1)
const PEEK_OUT = 150;
// The pieces drawn for the cards, as the clearing uses them: each one or more pictures (`parts`, each with its box in
// px of its card's art, where the card's scene puts it; a picture may be stored smaller than its box) and its foot, the
// middle of where it stands on the ground in the same px; `h`: how tall it stands in the clearing (a Sid standing is
// about 700). Celebración's trees end in the crowns borrowed from Belleza (scripts/make-celebracion-crowns.mjs)
const pic = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src }) : null);
const layer = (path) => pic(assetUrl(`/assets/${path}.webp`));
const PIECES = {
    // (Fe's lotus whole: its layer and its pure copy, as the log)
    lotus: { parts: [['fe/lotus', [0, 0, 572, 541]], ['fe/lotus-pure', [0, 0, 572, 541]]], foot: [300, 536], h: 560 },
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
    // depth behind the clearing: the far woods on the horizon, the far trees, the middle ones and the near ones
};
// (each part: its picture, its box in art px, and what of the picture to take, in its own px, if not all of it)
for (const P of Object.values(PIECES)) P.parts = P.parts.map(([src, box, crop]) => ({ img: src.includes('/') && !src.startsWith('/') && !src.includes('.') ? layer(src) : pic(src), box, crop }));
// One palette for the collage: pieces from many cards, each in its own colours, would not belong together, so each is
// mapped through the clearing's own night colours by how light it is (a gradient map: its lines to the ink, its fills
// along the night's teal to the cream of the moon), mixed with what it was (`KEEP`: how much of its own colour stays,
// more for the pine cone, a light). Made once per picture, as it loads
let MAP = [[0, [15, 38, 48]], [0.3, [38, 74, 78]], [0.55, [86, 128, 112]], [0.78, [178, 186, 170]], [1, [243, 235, 200]]];
const KEEP = { cone: 0.6, default: 0.35 };
// The clearing in a world of its own (`setTheme`, by the world's card; null: as above, Vipassana's Sad's): its night
// colours, and which of the pieces are something else there. In Hogar: the plums and roses of its ground, and clumps of
// its common mushrooms for the pine cone, the yellow mushrooms, the fan and the little glowing ones, drawn as the one
// that hides among them (shroom.js), without its eyes; each [across, how big, lean], back to front
const WOOD = MAP;
const THEMES = {
    hogar: {
        sky: 'rgb(74, 54, 96)', ground: 'rgb(142, 104, 134)',
        map: [[0, [38, 18, 42]], [0.3, [74, 46, 78]], [0.55, [132, 98, 124]], [0.78, [206, 164, 170]], [1, [252, 228, 206]]],
        clumps: {
            shrooms: [[-120, 1.05, -0.08], [130, 1.3, 0.05], [-10, 0.8, 0]], cone: [[40, 1.5, 0.03], [-110, 0.85, -0.12]],
            fan: [[-90, 1.25, -0.05], [100, 1.45, 0.06], [10, 0.7, 0]], glow: [[-150, 0.45, -0.1], [-40, 0.6, 0.04], [70, 0.42, 0], [160, 0.52, 0.12]],
        },
    },
};
let theme = null;
export function setTheme(name) {
    theme = THEMES[name] ?? null;
    MAP = theme?.map ?? WOOD;
    // (each picture is mapped through these colours again as it is next drawn)
    for (const part of [...Object.values(PIECES).flatMap((q) => q.parts), ...bellezaParts, bellezaLeaves]) part.ready = null;
}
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
    const clump = theme?.clumps[name];
    if (clump) {
        for (const [ax, size, bent] of clump) {
            c.save();
            c.translate(base.x + ax * s, base.y); c.scale(size * s, size * s);
            drawShroom(c, { lean: bent + lean * 1.4 });
            c.restore();
        }
        return;
    }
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
// (from d to d + w), the hiding places (each: its middle on
// the ground, how wide, how deep, how high; where a Sid stands to go into it or to look in it, `spot`), and what only
// stands there (a stump, a few glowing mushrooms: in the way, not a hiding place)
const NAMES = {
    lotus: ['el loto', 'the lotus'], fern: ['el helecho', 'the fern'], log: ['el tronco caído', 'the fallen log'],
    cone: ['la piña', 'the pine cone'], bush: ['el arbusto', 'the bush'], shrooms: ['los hongos', 'the mushrooms'],
    stones: ['la pila de piedras', 'the pile of stones'], fan: ['el abanico', 'the fan'],
};
// [id, x, d, w, dd, h, spot x, spot d] (w and dd: what it takes of the ground, in the way; h: how tall it stands, PIECES)
const LAYOUTS = {
    tall: {
        // (on a phone held upright nothing is far at the back: what is far is small on a narrow screen)
        room: { x0: -1150, x1: 1150, d0: -300, d1: 1900 }, bounds: { x0: -1070, x1: 1070, d0: -230, d1: 1810 },
        // (they come in from behind the big tree on the left, into the open between the pine cone and the mushrooms)
        door: { d: 760, in: 420 },
        dew: [[-150, 190, 220, 130], [60, 1350, 170, 140], [-320, 1600, 180, 110]],
        spots: [['lotus', -640, 1720, 340, 220, -640, 1500], ['fern', 700, 1740, 460, 220, 700, 1520],
            ['log', 700, 1230, 560, 200, 700, 1010], ['cone', -640, 1270, 300, 220, -640, 1050],
            ['bush', 720, 700, 560, 240, 720, 480], ['shrooms', -120, 500, 420, 240, -120, 270],
            ['stones', 720, 180, 380, 220, 720, -40], ['fan', -700, 140, 420, 180, -700, -80]],
        decor: [['logs', 980, 1820, 380, 140], ['glow', 150, 1830, 420, 120]],
    },
    wide: {
        room: { x0: -1750, x1: 1750, d0: -300, d1: 1700 }, bounds: { x0: -1670, x1: 1670, d0: -230, d1: 1610 },
        door: { d: 650, in: 210 },
        dew: [[-650, 540, 220, 140], [480, 1300, 200, 130], [950, -90, 200, 110]],
        spots: [['lotus', -1050, 1600, 340, 220, -1050, 1400], ['fern', 760, 1620, 460, 220, 760, 1400],
            ['log', 1050, 1000, 560, 200, 1050, 780], ['cone', -550, 1150, 300, 220, -550, 930],
            ['bush', 820, 560, 560, 240, 820, 340], ['shrooms', -1000, 330, 420, 240, -1000, 90],
            ['stones', 1100, 130, 380, 220, 1100, -90], ['fan', -250, 150, 420, 180, -250, -80]],
        decor: [['logs', 1350, 1500, 380, 140], ['glow', 300, 1560, 420, 120]],
    },
};
export const ROOM = { wall: 1150 };
export const BOUNDS = {};
export const DOOR = { w: 330 };
export const ENTRY = { from: {}, to: {} };
export const SPOTS = [];
const DECOR = [];
// The dew: a meadow of it on the path in (they come in from it with wet feet) and a few patches in the clearing,
// where stepping wets the feet again (HideSeek.vue: a wet foot leaves a print, fainter each step, and is dry again
// after a few)
export const DEW = [];
export const onDew = (x, d) => DEW.some((p) => ((x - p.x) / p.rx) ** 2 + ((d - p.d) / p.rd) ** 2 < 1);
let DEW_DOTS = [];
export let layout = null;
const rand = (() => { let n = 7; return () => { n = (n * 16807) % 2147483647; return n / 2147483647; }; })();
// (what is made again for each shape: the fireflies and the ring of mushrooms)
let FLIES = [];
export function setLayout(name) {
    if (name === layout) return false;
    layout = name;
    const L = LAYOUTS[name];
    Object.assign(ROOM, L.room); Object.assign(BOUNDS, L.bounds); Object.assign(DOOR, L.door);
    Object.assign(ENTRY.from, { x: ROOM.x0 - 60, d: DOOR.d + DOOR.w / 2 }); Object.assign(ENTRY.to, { x: ROOM.x0 + (DOOR.in ?? 210), d: DOOR.d + DOOR.w / 2 - 40 });
    SPOTS.length = 0;
    for (const [id, x, d, w, dd, sx, sd] of L.spots) SPOTS.push({ id, es: NAMES[id][0], en: NAMES[id][1], x, d, w, dd, h: PIECES[id].h, spot: { x: sx, d: sd } });
    DECOR.length = 0;
    for (const [id, x, d, w, dd] of L.decor) DECOR.push({ id, x, d, w, dd, h: PIECES[id].h });
    DEW.length = 0;
    DEW.push({ x: ROOM.x0 + 120, d: DOOR.d + DOOR.w / 2, rx: 170, rd: 200, mat: true });
    for (const [x, d, rx, rd] of L.dew) DEW.push({ x, d, rx, rd });
    dewDots();
    FLIES = Array.from({ length: 9 }, () => ({ x: ROOM.x0 + rand() * (ROOM.x1 - ROOM.x0), d: ROOM.d0 + 200 + rand() * (ROOM.d1 - ROOM.d0 - 300), up: 120 + rand() * 380, ph: rand() * 10 }));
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
// many patches as the layout has, on the open ground (off the things, the meadow and the place where one
// stands to hide in each thing, apart from each other and in sight); a patch that finds no room keeps the layout's
export function scatterDew(random = Math.random) {
    const L = LAYOUTS[layout], mat = DEW[0], keep = [mat];
    const clear = (x, d, rx, rd) =>
        [...SPOTS, ...DECOR].every((o) => ((x - o.x) / (o.w / 2 + rx + 40)) ** 2 + ((d - o.d) / (o.dd / 2 + rd + 40)) ** 2 >= 1)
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
    return SPOTS.map((s) => ({ ...s, open: 0, openTo: 0, shake: 0, seen: false, lit: 0, peek: 0, peekT: 0, sloppy: null, box: null }));
}

// --- Drawing ---
// (each frame starts here: nothing to reset now that nothing is drawn as by hand; kept for HideSeek.vue)
export function beginFrame() {}
const P = (cam, x, d, up = 0) => { const s = cam.scaleAt(d); return { x: cam.x0 + (x - cam.cam) * s, y: cam.groundAt(d) - up * s }; };
const dot = (c, p, r, fill = INK) => { c.fillStyle = fill; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill(); };
function glow(c, p, r, rgb, a) {
    const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
}
// A shape lying flat on the ground, an ellipse round (x, d) (rx across, rd in depth), as points
const floorEllipse = (cam, x, d, rx, rd, n = 40) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return P(cam, x + Math.cos(a) * rx, d + Math.sin(a) * rd); });
function fillPts(c, pts, fill) { c.fillStyle = fill; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fill(); }
// A soft shape lying on the ground: an ellipse round (x, d), rx across and rd in depth, as it is seen there (narrower
// and flatter into the distance), dark or light in its middle and nothing at its edge
function floorGlow(c, cam, x, d, rx, rd, rgb, a, core = 0.35) {
    const p = P(cam, x, d), w = rx * cam.scaleAt(d), h = Math.max(1, (cam.groundAt(d - rd) - cam.groundAt(d + rd)) / 2);
    c.save();
    c.translate(p.x, p.y); c.scale(1, h / w);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(core, `rgba(${rgb},${a * 0.8})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, Math.PI * 2); c.fill();
    c.restore();
}
// (under what stands: a soft shadow round its foot, as the moon is high, flat on the ground)
const shadow = (c, cam, x, d, rx, rd, a = 0.42) => floorGlow(c, cam, x, d, rx, rd, '8,22,30', a, 0.25);

// Belleza's scene, as its card is, without the two in their embrace: the clearing lies in its wood. Its sky (the teal
// of its canopy, with its free leaves) and its meadow are its flat colours; its far woods, its trees in three planes
// and the marks of its meadow are its layers, where its scene puts them (in px of its 2160 card: bellezaScene.json),
// each through the same night colours as everything here. The card covers the screen, its horizon at the back of the
// clearing; its bush, its stones and its mushrooms are hiding places and little lights of the clearing, not drawn here
const BELLEZA = {
    horizon: 893, sky: [73, 175, 176], ground: [139, 205, 167],
    layers: [['groundFar', [59, 822, 2080, 142]], ['horizon', [0, 700, 2160, 171]], ['treesFar', [749, 648, 984, 285]], ['groundMid', [3, 939, 2157, 443]],
        ['treesMid', [0, 363, 1711, 939]], ['groundNear', [38, 1316, 2002, 792]], ['treesNear', [0, 71, 2160, 1807]]],
    // its free leaves: [x, y, w, h, x and y in its atlas, canopy.webp]
    leaves: [[58, 97, 226, 66, 249, 6], [331, 163, 142, 45, 6, 105], [560, 85, 409, 59, 481, 6], [623, 441, 50, 26, 875, 105], [767, 360, 237, 93, 6, 6],
        [888, 565, 75, 28, 794, 105], [920, 659, 108, 29, 680, 105], [1005, 610, 122, 34, 490, 105], [1089, 672, 70, 23, 6, 156], [1129, 547, 124, 34, 360, 105],
        [1194, 126, 200, 40, 154, 105], [2064, 259, 49, 24, 931, 105], [2072, 582, 56, 31, 618, 105]],
};
const bellezaParts = BELLEZA.layers.map(([name, box]) => ({ img: layer(`belleza/${name}`), box, near: name === 'treesNear' }));
const bellezaLeaves = { img: layer('belleza/canopy'), box: [0, 0, 1024, 185] };
const night = (rgb, keep = KEEP.default) => { const m = mapped((0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]) / 255); return `rgb(${rgb.map((v, k) => Math.round(v * keep + m[k] * (1 - keep))).join(',')})`; };
// Belleza's card cut in three upright strips: its big trees on the left with their branches (EDGE[0]), its big trees on
// the right (EDGE[1]), each at its own edge of the screen, and between them a strip of its middle, where there are only
// its far woods and its meadow (MIDDLE), again and again, every other one mirrored so no seam shows: the clearing lies
// between its trees, not in front of them. Its horizon at the back of the clearing
// (each cut where no tree is: the left strip ends past its big tree's branches and the little tree beside it, the right
// one starts before the branch its trees reach out to the left with, and the middle lies between two of its middle
// trees and the leaves of the right one, 1020 and 1240: only far woods and meadow)
const EDGE = [[0, 840], [1240, 2160]], MIDDLE = [1030, 1230], EDGE_MOST = 0.26;
function drawBelleza(c, cam, view, t) {
    const hy = cam.groundAt(ROOM.d1), k = Math.max(hy / BELLEZA.horizon, view.H / 2700), y0 = hy - BELLEZA.horizon * k;
    // (by night: a little darker than the hiding places, so they stand out of it)
    c.save(); c.filter = 'brightness(0.72)';
    c.fillStyle = theme?.sky ?? night(BELLEZA.sky); c.fillRect(0, 0, view.W, hy + 1);
    c.fillStyle = theme?.ground ?? night(BELLEZA.ground); c.fillRect(0, hy, view.W, view.H - hy);
    const atlas = ready(bellezaLeaves, 'belleza');
    // a strip of the card, from x a to b in its px, drawn from `at` on the screen (mirrored: `flip`)
    const strip = (a, b, at, flip = false, middle = false) => {
        c.save();
        c.beginPath(); c.rect(at, 0, (b - a) * k, view.H); c.clip();
        if (flip) { c.translate(at * 2 + (b - a) * k, 0); c.scale(-1, 1); }
        const ox = at - a * k;
        for (const part of bellezaParts) {
            const img = ready(part, 'belleza');
            if (!img) continue;
            const [x, y, w, h] = part.box;
            // (the middle has no near trees: their lines of leaves, cut and mirrored, showed as Vs at every seam)
            if (x + w < a || x > b || (middle && part.near)) continue;
            c.drawImage(img, ox + x * k, y0 + y * k, w * k, h * k);
        }
        if (atlas && !middle) {
            const ax = atlas.width / 1024, ay = atlas.height / 185;
            BELLEZA.leaves.forEach(([x, y, w, h, sx, sy], i) => {
                if (x + w < a || x > b) return;
                c.drawImage(atlas, sx * ax, sy * ay, w * ax, h * ay, ox + x * k + Math.sin(t * 0.5 + i * 1.7) * 6 * k, y0 + y * k, w * k, h * k);
            });
        }
        c.restore();
    };
    const left = (EDGE[0][1] - EDGE[0][0]) * k, right = (EDGE[1][1] - EDGE[1][0]) * k, mw = (MIDDLE[1] - MIDDLE[0]) * k;
    // (each tree takes at most EDGE_MOST of the screen's width at its edge: on a narrow screen only its inner side shows,
    // its trunk going off the screen)
    const most = view.W * EDGE_MOST, lx = Math.min(0, most - left), rx = Math.max(view.W - right, view.W - most);
    // the middle first, from the left tree to the right one (a little under each, so no gap shows)
    for (let x = lx + left - 2, n = 0; x < rx + 2; x += mw, n++) strip(MIDDLE[0], MIDDLE[1], x, n % 2 === 1, true);
    // over the middle, its free leaves whole (not cut, not mirrored): one high and one lower over each strip, in turn
    if (atlas) {
        const ax = atlas.width / 1024, ay = atlas.height / 185, high = BELLEZA.leaves.filter(([, y]) => y < 200), low = BELLEZA.leaves.filter(([, y]) => y >= 300 && y < 700);
        for (let x = lx + left, n = 0; x < rx; x += mw, n++) {
            for (const [set, j] of [[high, n], [low, n * 3 + 1]]) {
                const [, y, w, h, sx, sy] = set[j % set.length], cx = x + mw / 2 + Math.sin(n * 2.3 + j) * mw * 0.2;
                c.drawImage(atlas, sx * ax, sy * ay, w * ax, h * ay, cx - w * k / 2 + Math.sin(t * 0.5 + n * 1.7) * 6 * k, y0 + y * k, w * k, h * k);
            }
        }
    }
    strip(EDGE[0][0], EDGE[0][1], lx);
    strip(EDGE[1][0], EDGE[1][1], rx);
    c.restore();
    // its trunks, where they stand on the meadow: drawn again over whatever is behind them (drawThings), so the Sids and
    // what is in the clearing pass behind the trees rather than over them
    TRUNKS.length = 0;
    const near = bellezaParts.find((part) => part.near);
    for (const [side, at] of [[0, lx], [1, rx]]) {
        const [a, b] = EDGE[side], ox = at - a * k, [bx, by] = near.box;
        for (const shape of TRUNK_SHAPES[side]) {
            const pts = shape.map(([x, y]) => ({ x: ox + (x + bx) * k, y: y0 + (y + by) * k }));
            const foot = Math.max(...pts.map((q) => q.y));
            TRUNKS.push({ pts, clip: [at, (b - a) * k], k, y0, ox, d: depthAt(cam, foot) });
        }
    }
}
// The trunks of Belleza's big trees, each its outline in px of treesNear.webp (traced on it: from where its branches
// part down to its foot), on the left strip (EDGE[0]) and the right one (EDGE[1])
const TRUNK_SHAPES = [
    [[[265, 760], [480, 760], [440, 900], [490, 1000], [490, 1550], [566, 1790], [225, 1790], [275, 1550], [270, 1000]],
        [[560, 780], [700, 780], [701, 1100], [759, 1306], [550, 1306], [592, 1100]],
        [[505, 850], [560, 850], [566, 1049], [491, 1049]]],
    [[[1700, 520], [1900, 520], [1885, 1000], [1890, 1500], [2000, 1704], [1599, 1704], [1705, 1500], [1709, 1000]],
        [[1950, 600], [2055, 600], [2050, 1000], [2078, 1397], [1896, 1397], [1945, 1000]]],
];
const TRUNKS = [];
// the depth of the clearing whose floor is at y on the screen (in front of its front: nearer than anything in it)
function depthAt(cam, y) {
    let lo = ROOM.d0 - 4000, hi = ROOM.d1 + 40000;
    if (y >= cam.groundAt(lo)) return lo;
    if (y <= cam.groundAt(hi)) return hi;
    for (let n = 0; n < 40; n++) { const m = (lo + hi) / 2; if (cam.groundAt(m) > y) lo = m; else hi = m; }
    return (lo + hi) / 2;
}
function drawTrunk(c, tr) {
    const near = bellezaParts.find((part) => part.near), img = ready(near, 'belleza');
    if (!img) return;
    const [x, y, w, h] = near.box;
    c.save(); c.filter = 'brightness(0.72)';
    c.beginPath(); c.rect(tr.clip[0], 0, tr.clip[1], 1e5); c.clip();
    c.beginPath(); tr.pts.forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.closePath(); c.clip();
    c.drawImage(img, tr.ox + x * tr.k, tr.y0 + y * tr.k, w * tr.k, h * tr.k);
    c.restore();
}

// The clearing itself: Belleza's wood round it, the moonlight on its meadow, the path and its dewy meadow, the patches
// of dew, and the shadows of what stands on it
export function drawGround(c, cam, view, t) {
    const R = ROOM;
    drawBelleza(c, cam, view, t);
    // (the moonlight on the meadow, brightest in the middle of the clearing)
    glow(c, P(cam, 0, (R.d0 + R.d1) / 2), (R.x1 - R.x0) * 0.55 * cam.scaleAt((R.d0 + R.d1) / 2), '200,230,215', 0.12);
    // the path coming in from the left, out of the wood, a little paler
    {
        const d0 = DOOR.d, d1 = DOOR.d + DOOR.w;
        fillPts(c, [P(cam, R.x0 - 900, d0 - 40), P(cam, R.x0 + 260, d0 + 40), P(cam, R.x0 + 260, d1 - 40), P(cam, R.x0 - 900, d1 + 40)], 'rgba(150,185,165,0.13)');
    }
    // the dew: each patch a silver haze with its drops glinting now and then (the meadow on the path too)
    for (const p of DEW) floorGlow(c, cam, p.x, p.d, p.rx * 1.15, p.rd * 1.15, '205,240,234', 0.22, 0.4);
    for (const g of DEW_DOTS) {
        const q = P(cam, g.x, g.d), s = cam.scaleAt(g.d), tw = Math.max(0, Math.sin(t * 1.7 + g.ph)) ** 4;
        dot(c, q, g.r * s * (0.8 + 0.4 * tw), `rgba(225,250,246,${0.45 + 0.5 * tw})`);
    }
    // what stands on the ground casts a soft shadow (the moon is high)
    for (const o of [...SPOTS, ...DECOR]) shadow(c, cam, o.x, o.d + o.dd * 0.1, o.w * 0.5, o.dd * 0.42);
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

// The footprints of the one hiding (HideSeek.vue): wet, as drops of dew that glint in the moonlight, in the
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
        // (the mushroom's: the ring of its foot where it landed)
        if (p.round) {
            const sc = cam.scaleAt(p.d);
            for (let i = 0; i < 16; i++) {
                if (i / 16 * 0.9 > p.alpha) continue;
                const b = i * 2.4, r = i % 3 ? 74 : 40, tw = Math.max(0, Math.sin(t * 2.2 + i + p.x)) ** 6;
                dot(c, P(cam, p.x + Math.cos(b) * r, p.d + Math.sin(b) * r), (8 + 3 * tw) * sc, `rgba(232,250,246,${Math.min(0.95, 0.4 + p.alpha * 0.55)})`);
            }
            continue;
        }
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
    const all = [...spots.map((s) => ({ s, d: s.d })), ...DECOR.map((o) => ({ o, d: o.d })),
        ...TRUNKS.filter((tr) => tr.d < ROOM.d1 + 2000).map((tr) => ({ tr, d: tr.d }))].sort((a, b) => b.d - a.d);
    let last = Infinity;
    for (const it of all) {
        between(it.d, last);
        last = it.d;
        if (it.s) drawSpot(c, cam, it.s, t, hider);
        else if (it.tr) drawTrunk(c, it.tr);
        else drawDecor(c, cam, it.o, t);
    }
    between(-Infinity, last);
}

function drawDecor(c, cam, o, t) {
    // (the little glowing mushrooms glow, breathing)
    if (o.id === 'glow' && !theme) glow(c, P(cam, o.x, o.d, 60), 320 * cam.scaleAt(o.d), '230,240,170', 0.3 * (0.6 + 0.4 * Math.sin(t * 1.1)));
    piece(c, cam, o.id, o.x, o.d);
}

// How each hiding place moves as it is looked in (`open`, 0..1): it leans aside about its foot, the way away from the
// middle of the clearing (the tree only sways: Sid goes round its trunk); the log rolls a little
const OPEN = { lotus: 0.2, fern: 0.22, log: 0.06, cone: 0.2, bush: 0.16, shrooms: 0.2, stones: 0.16, fan: 0.24 };
function drawSpot(c, cam, sp, t, hider) {
    const s = cam.scaleAt(sp.d), shake = sp.shake > 0 ? Math.sin(t * 46) * 7 * Math.min(1, sp.shake * 2) : 0;
    const o = sp.open, d0 = sp.d - sp.dd / 2, h = sp.h, w = wideOf(PIECES[sp.id]), way = sp.x < 0 ? -1 : 1;
    c.save();
    // (just touched: a warm glow round it)
    if (sp.lit > 0.01) glow(c, P(cam, sp.x, d0, h * 0.45), Math.max(w, h) * 0.7 * s, '255,240,200', 0.55 * sp.lit);
    // (the pine cone glows, as in its card, breathing)
    if (sp.id === 'cone' && !theme) glow(c, P(cam, sp.x, sp.d, h * 0.45), h * 0.9 * s, '250,236,120', 0.22 + 0.08 * Math.sin(t * 1.3));
    // Hogar's mushroom hidden here: now and then it cannot help it and leans out to one side to spy, its eyes over the
    // edge, and back in at once; hidden in a hurry, the edge of its cap is left showing
    const out = Math.max(sp.peek ?? 0, sp.sloppy ? 0.42 : 0);
    if (hider?.kind === 'shroom' && out > 0.02 && o < 0.3) {
        const side = sp.x < 0 ? 1 : -1, at = P(cam, sp.x + side * (Math.min(w, 460) / 2 - 90 + PEEK_OUT * out), sp.d + 6);
        c.save(); c.translate(at.x, at.y); c.scale(s * 1.3, s * 1.3);
        drawShroom(c, { lean: side * 0.14 * out, cap: { rot: side * 0.12 * out, dy: 0, sq: 1 }, eyes: { open: sp.peek > 0.5 ? [1.1, 1.1] : [0, 0], x: side * 10 * Math.sin(t * 3), y: 0, show: 1 } });
        c.restore();
    }
    const breeze = (sp.id === 'fern' || sp.id === 'fan' || sp.id === 'lotus' ? 0.015 : 0) * Math.sin(t * 0.8 + sp.x * 0.01);
    piece(c, cam, sp.id, sp.x, sp.d, { lean: way * OPEN[sp.id] * o + breeze + shake * 0.004, dx: shake + way * 40 * o });
        c.restore();
    // hidden in a hurry: a foot shows at its foot, in his colours
    if (sp.sloppy && hider && hider.kind !== 'shroom' && o < 0.3) {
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
