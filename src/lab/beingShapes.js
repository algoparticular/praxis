// A being of the score (score.js) as points: every pixel of its line, its pieces put together where Juan drew them
// (figure() in score.js), so particles can gather into its drawing; Particular is Sid whole (sid/figure.js). Used by the
// overture (Overture.vue) and by the chord that forms when he sits at a place (ChordBloom.vue).
import { figure } from './score.js';
import { lineUrl } from './sidWorld.js';
import { SID_FIGURE, sidFigurePoints } from './sid/figure.js';

// (Sid whole: as tall as the others, from his crown to his feet)
export const SID_H = SID_FIGURE.box[3] - 40;

// its pieces drawn where they go, `height` px tall, and every pixel of their lines read: points round (0, 0) at the
// middle of its feet
function sample(fig, imgs, height) {
    const k = height / fig.h, h = Math.round(height), w = Math.max(1, Math.round(fig.w * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    fig.parts.forEach((p, i) => g.drawImage(imgs[i], p.x * k, p.y * k, p.pw * k, p.ph * k));
    const px = g.getImageData(0, 0, w, h).data, out = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 110) out.push([x - w / 2, y - h]);
    return out;
}
// (with how wide it is, so where there is little room it is drawn narrower)
function fitted(points) {
    let lo = Infinity, hi = -Infinity;
    for (const [x] of points) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    return Object.assign(points, { width: hi - lo, line: true });
}
// A being's points, `height` px tall (a promise; null for one not drawn yet, as Huit)
export function loadShape(b, height) {
    if (b.sid) return Promise.resolve(fitted(sidFigurePoints(height / SID_H)));
    const fig = figure(b);
    if (!fig) return Promise.resolve(null);
    return Promise.all(fig.parts.map((p) => new Promise((ok, fail) => {
        const img = new Image();
        img.onload = () => ok(img); img.onerror = fail;
        img.src = lineUrl(p.name);
    }))).then((imgs) => fitted(sample(fig, imgs, height))).catch(() => null);
}
