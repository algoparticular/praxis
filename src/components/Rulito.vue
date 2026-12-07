<script setup>
    // The rulito: the squiggle of connection that floats over a character's head (in Algo Particular's words, what
    // happens "when it Sees, when it is both a whole and a part"). It is not a picture: it is one stroke that travels.
    // A dot is born at the foot of the stem, the line stretches up, curls into the loop, goes back up the stem and
    // lengthens; later the tail catches up with the head, the loop opens, and what is left shrinks back into a dot.
    // The shape was traced from the artwork of Paciencia (the centre lines of its stem and loop, and the width along
    // them), but it does not have to be exact and it is never the same twice: `reshape()` warps it a little, and while
    // it is alive it keeps breathing.
    // The parent drives it from its own loop: `frame({ head, tail, flare, t })`, head and tail being how far along
    // the stroke (0..1) the front and the back of the visible part are. It is drawn on a small 2D canvas.
    import { onMounted, ref } from 'vue';
    import { LINE_AT, LINE_W, LOOP_AT, LOOP_W } from '../data/rulitoShape.js';
    import { cardGame } from '../composables/useCardGame.js';

    const props = defineProps({
        color: { type: String, default: '#f37b85' },
        // several colours at once, from its foot up (the rulito of the octave in Sid's world: the seven chakras, the
        // root at the bottom): in place of `color`
        colors: { type: Array, default: null },
    });

    const W = 32;                    // the glyph's box, in the units of the traced points
    const H = 86;
    const PAD = 14;                  // room around it for the glow and the wobble

    const TAU = Math.PI * 2;
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v) => Math.min(1, Math.max(0, v));
    const ease = (v) => v * v * (3 - 2 * v);

    const root = ref(null);
    const canvas = ref(null);
    let ctx = null;

    // The path of the stroke, resampled at equal steps: x, y, half-width and the normal at each point
    const N = 140;
    let P = [];
    let L = 1;
    let ds = 1;

    const nearest = (list, p) => list.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(list[best][0] - p[0], list[best][1] - p[1]) ? i : best), 0);

    const reshape = () => {
        // One continuous stroke, from the foot of the stem: up to where the loop leaves it, round the loop, back up
        // the stem (over itself) to its top
        const foot = [...LINE_AT].reverse(), footW = [...LINE_W].reverse();
        const j1 = nearest(foot, LOOP_AT[0]), j2 = nearest(foot, LOOP_AT[LOOP_AT.length - 1]);

        // This time's variation: a smooth warp of the whole shape (the stem passed twice stays on itself), a lean from
        // its foot, a stretch and a thickness
        const a1 = rand(0, TAU), a2 = rand(0, TAU), ax = rand(0.5, 1.5), ay = rand(0.4, 1.2), k1 = rand(0.05, 0.11), k2 = rand(0.05, 0.11);
        const lean = rand(-0.1, 0.1), stretch = rand(0.92, 1.1), thick = rand(0.88, 1.16);
        const cx = W / 2, cy = H;
        const move = ([x, y]) => {
            const wx = x + ax * Math.sin(y * k1 + a1), wy = y + ay * Math.sin(x * k2 * 2 + a2);
            const px = (wx - cx) * stretch, py = wy - cy;
            return [cx + px * Math.cos(lean) - py * Math.sin(lean), cy + px * Math.sin(lean) + py * Math.cos(lean)];
        };
        // A smooth curve (Catmull-Rom) through points, with the width along it
        const spline = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
        const curve = (pts, wid) => {
            const out = [];
            for (let i = 0; i < pts.length - 1; i++) {
                const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
                for (let s = 0; s < 8; s++) {
                    const t = s / 8;
                    out.push([spline(a[0], b[0], c[0], d[0], t), spline(a[1], b[1], c[1], d[1], t), (wid[i] * (1 - t) + wid[i + 1] * t) * thick]);
                }
            }
            out.push([pts[pts.length - 1][0], pts[pts.length - 1][1], wid[wid.length - 1] * thick]);
            return out;
        };
        // The stem is one curve, from its foot to its top; the stroke goes up it to the loop, round the loop (which
        // starts and ends on the stem) and up the same curve again, so the two passes lie exactly on each other
        const stemC = foot.map(move);
        const stem = curve(stemC, footW);
        const loopC = [stemC[j1], ...LOOP_AT.slice(1, -1).map(move), stemC[j2]];
        const loop = curve(loopC, [footW[j1], ...LOOP_W.slice(1, -1), footW[j2]]);
        const dense = [...stem.slice(0, j1 * 8 + 1), ...loop, ...stem.slice(j2 * 8)];
        const cum = [0];
        for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
        L = cum[cum.length - 1];
        ds = L / (N - 1);
        P = [];
        let j = 0;
        for (let i = 0; i < N; i++) {
            const u = i * ds;
            while (j < dense.length - 2 && cum[j + 1] < u) j++;
            const f = (u - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
            P.push({ x: dense[j][0] + (dense[j + 1][0] - dense[j][0]) * f, y: dense[j][1] + (dense[j + 1][1] - dense[j][1]) * f, w: dense[j][2] + (dense[j + 1][2] - dense[j][2]) * f });
        }
        P.forEach((p, i) => {
            const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
            const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
            p.nx = -(b.y - a.y) / d;
            p.ny = (b.x - a.x) / d;
        });
    };
    reshape();

    // The point of the stroke at distance u from its foot
    const at = (u) => {
        const f = Math.min(N - 1.0001, Math.max(0, u / ds)), i = Math.floor(f), t = f - i, a = P[i], b = P[i + 1];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, nx: a.nx + (b.nx - a.nx) * t, ny: a.ny + (b.ny - a.ny) * t, u };
    };

    // head, tail: 0..1 along the stroke (the visible part is between them); flare: 0..1, a surge of glow;
    // t: seconds, for the breathing; fade: 0..1, to let the last dot go; width: the glyph's width in CSS px, when it
    // is not laid out on the page (a WebGL scene uses the canvas as a texture)
    const frame = ({ head = 0, tail = 0, flare = 0, t = 0, fade = 1, width = null }) => {
        const cv = canvas.value;
        const css = width ?? root.value?.offsetWidth;
        if (!cv || !css) return;
        const unit = css / W * Math.min(window.devicePixelRatio || 1, 3);    // canvas pixels per unit
        const cw = Math.round((W + 2 * PAD) * unit), ch = Math.round((H + 2 * PAD) * unit);
        if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
        ctx = ctx || cv.getContext('2d');
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (head <= 0 || fade <= 0 || !cardGame.value) return;   // a card with no game has no rulito (useCardGame.js)
        ctx.setTransform(unit, 0, 0, unit, PAD * unit, PAD * unit);

        const a = tail * L, b = head * L;
        const S = [at(a)];
        for (let i = Math.ceil(a / ds); i <= Math.floor(b / ds); i++) if (i * ds > a + 0.01 && i * ds < b - 0.01) S.push(at(i * ds));
        S.push(at(b));
        // The back end is pointed once the tail has started to go; the front end is always a little pointed
        const tailBite = clamp(tail * L / 1.5);
        S.forEach((s) => {
            const behind = ease(clamp((s.u - a) / 16)), ahead = ease(clamp((b - s.u) / 12));
            s.k = (1 - tailBite * (1 - (0.05 + 0.95 * behind))) * (0.22 + 0.78 * ahead);
            const breath = (Math.sin(t * 2.6 + s.u * 0.11) * 0.7 + Math.sin(t * 1.5 + s.u * 0.05) * 0.5) * clamp(head * 2);
            s.px = s.x + s.nx * breath;
            s.py = s.y + s.ny * breath;
        });
        const stroke = (mul) => {
            ctx.beginPath();
            S.forEach((s, i) => ctx[i ? 'lineTo' : 'moveTo'](s.px + s.nx * s.w * s.k * mul, s.py + s.ny * s.w * s.k * mul));
            for (let i = S.length - 1; i >= 0; i--) ctx.lineTo(S[i].px - S[i].nx * S[i].w * S[i].k * mul, S[i].py - S[i].ny * S[i].w * S[i].k * mul);
            ctx.closePath();
            ctx.fill();
            // Round ends (a dot when it is only being born)
            [S[0], S[S.length - 1]].forEach((s) => {
                ctx.beginPath();
                ctx.arc(s.px, s.py, Math.max(s.w * s.k * mul, 0.15 * mul), 0, TAU);
                ctx.fill();
            });
        };
        // the rulito of the octave: its light split as the world's colours split as he sits (chromatic aberration):
        // a red, a green and a blue copy of the stroke, added, each a little apart and turning slowly round the others,
        // so it is white where they meet and its edges open into colour; they part and close as it breathes. Under them
        // a soft glow in the seven colours, from its foot up
        if (props.colors?.length > 1) {
            const glow = clamp((head - tail) * 0.7 + flare * 0.6);
            const g = ctx.createLinearGradient(0, H, 0, 0);
            props.colors.forEach((c, i) => g.addColorStop(i / (props.colors.length - 1), c));
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = g;
            ctx.globalAlpha = (0.05 + glow * 0.05) * fade; stroke(2.6);
            ctx.globalAlpha = (0.07 + glow * 0.07) * fade; stroke(1.6);
            const apart = 1.5 + 0.6 * Math.sin(t * 1.3) + flare * 1.2, turn = t * 0.7;
            ['#ff2a4a', '#2aff7a', '#3a6aff'].forEach((c, i) => {
                const a = turn + i * TAU / 3;
                ctx.save();
                ctx.translate(Math.cos(a) * apart, Math.sin(a) * apart * 0.8);
                ctx.fillStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 1.6 * unit;
                ctx.globalAlpha = 0.95 * fade;
                stroke(0.7);
                ctx.restore();
            });
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
            return;
        }
        ctx.fillStyle = props.color;
        const glow = clamp((head - tail) * 0.7 + flare * 0.6);
        if (glow > 0.02) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = glow * 0.05 * fade;
            stroke(2.8);
            ctx.globalAlpha = glow * 0.1 * fade;
            stroke(1.7);
            ctx.globalCompositeOperation = 'source-over';
        }
        ctx.globalAlpha = fade;
        stroke(1);
        ctx.globalAlpha = 1;
    };

    onMounted(() => frame({}));
    defineExpose({ frame, reshape, root, canvas });
</script>

<template>
    <div ref="root" class="rulito">
        <canvas ref="canvas"></canvas>
    </div>
</template>

<style scoped>
    /* The box is the glyph's (32 x 86); the canvas is bigger, for the glow */
    .rulito {
        position: relative;
        aspect-ratio: 32 / 86;
        pointer-events: none;
    }

    .rulito canvas {
        position: absolute;
        left: -43.75%;
        top: -16.28%;
        width: 187.5%;
        height: 132.56%;
        pointer-events: none;
    }
</style>
