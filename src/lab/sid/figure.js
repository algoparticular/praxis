// Sid whole, standing and turned to us, as a drawing of lines: his silhouette traced off Nekkhamma's Sid (sid.json, set
// straight about his middle, as SidHead.vue), his arms hanging at his sides and his legs straight down to the ground
// with his feet turned out (strokes as thick as his outline, as the puppet draws them, rig.js), and his two eyes. For
// the notebook's score and the overture of his world (Particular, the crown, Si, is Sid himself: score.js), in px of
// sid.json: { path, strokes: [[x0, y0, x1, y1, ...]], eyes: [[x, y]], box: [x, y, w, h], ground }.
import sid from './sid.json';
import { PIVOT, STAND, FRONT_HIP, FRONT_SHOULDER, FRONT_EYES, LEG } from './rig.js';

const S = sid.silhouette;
const rows = S.left.map((l, i) => ({ y: S.top + i * S.step, w: (S.right[i] - l) / 2 }));
const ring = [{ x: PIVOT.x, y: S.crown[1] }];
for (const r of rows) ring.push({ x: PIVOT.x + r.w, y: r.y });
ring.push({ x: PIVOT.x, y: S.base[1] + 4 });
for (const r of [...rows].reverse()) ring.push({ x: PIVOT.x - r.w, y: r.y });
// a smooth closed curve through the middles of its segments, as his body's: no corners anywhere
const mid = (a, b) => [(a.x + b.x) / 2, (a.y + b.y) / 2];
const f = (v) => v.toFixed(1);
let d = `M${mid(ring[ring.length - 1], ring[0]).map(f).join(' ')}`;
ring.forEach((p, i) => { d += `Q${f(p.x)} ${f(p.y)} ${mid(p, ring[(i + 1) % ring.length]).map(f).join(' ')}`; });

const ground = PIVOT.y + STAND;
const widest = Math.max(...rows.map((r) => r.w));
const side = (s) => {
    const hip = s > 0 ? FRONT_HIP.far : FRONT_HIP.near, sh = s > 0 ? FRONT_SHOULDER.far : FRONT_SHOULDER.near;
    const hand = PIVOT.x + s * (widest + 20);
    return [
        // the leg, all but straight, and its foot turned out
        [hip.u, hip.v, hip.u + s * 4, (hip.v + ground) / 2, hip.u + s * 2, ground, hip.u + s * (2 + LEG.foot), ground],
        // the arm, from the shoulder at the edge of him, hanging loose
        [sh.u, sh.v, PIVOT.x + s * (widest + 8), 420, hand, 520],
    ];
};

export const SID_FIGURE = {
    path: d + 'Z',
    strokes: [...side(-1), ...side(1)],
    eyes: FRONT_EYES.map(([x, y]) => [x, y]),
    box: [PIVOT.x - widest - 40, S.crown[1] - 20, 2 * (widest + 40), ground + 20 - (S.crown[1] - 20)],
    ground,
    line: 22,
};

// Points along his lines, for drawing him in dots: { x, y } with (0, 0) at his feet's middle, `k` px a unit
export function sidFigurePoints(k, spacing = 1.2) {
    const out = [], along = (pts) => {
        for (let i = 2; i < pts.length; i += 2) {
            const x0 = pts[i - 2], y0 = pts[i - 1], x1 = pts[i], y1 = pts[i + 1];
            const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) * k / spacing));
            for (let j = 0; j < n; j++) out.push([(x0 + (x1 - x0) * j / n - PIVOT.x) * k, (y0 + (y1 - y0) * j / n - ground) * k]);
        }
    };
    along(ring.flatMap((p) => [p.x, p.y]).concat([ring[0].x, ring[0].y]));
    // (the outline twice as dense: it is what he is)
    along(ring.flatMap((p) => [p.x + 3, p.y]).concat([ring[0].x + 3, ring[0].y]));
    for (const s of SID_FIGURE.strokes) along(s);
    for (const [ex, ey] of SID_FIGURE.eyes) for (let a = 0; a < 16; a++) {
        const r = Math.sqrt(Math.random()) * 12;
        out.push([(ex - PIVOT.x + Math.cos(a) * r) * k, (ey - ground + Math.sin(a) * r) * k]);
    }
    return out;
}
