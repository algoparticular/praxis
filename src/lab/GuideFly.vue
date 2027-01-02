<script setup>
// The one who shows the way on the first visit (2 January 2027, docs/mundo.md, "La mariposa de la primera partida"): a
// butterfly all of dots of light, born out of the plant he has just planted. It opens its four wings, which beat and
// glide, the seven colours of the scale running over them, and leaves a wake of motes that fall and go out. Where it goes
// is LabSid.vue's (updateFly); here it is only drawn, in real particles (three.js, useStardust.js) over the whole world.
// Its own chunk; without WebGL or with reduced motion there is none (the column of light still says where)
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { startStardust } from '../composables/useStardust.js';
import { CHAKRA_COLORS } from '../data/chakraColors.js';

// at(): { x, d, up (its place in the world), size (px of half its span), open 0..1 (its wings), a 0..1, lean -1..1 (which
// way it goes), glide 0..1, px(x, d, up): { x, y } of the screen }
const props = defineProps({ at: { type: Function, required: true } });
const canvas = ref(null);
const TAU = Math.PI * 2, CREAM = [1, 0.985, 0.92], WHEEL = CHAKRA_COLORS.map((c) => [1, 3, 5].map((i) => parseInt(c.light.slice(i, i + 2), 16) / 255));
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => u * u * (3 - 2 * u);
const hue = (v) => { const u = ((v % 1) + 1) % 1 * 7, i = Math.floor(u), f = u - i, A = WHEEL[i % 7], B = WHEEL[(i + 1) % 7]; return [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * f); };

// A wing in dots, out from the body (u) and up (v): its edge, its veins, and a few inside
const UPPER = [0.02, 1.28, (q) => 0.5 + 0.62 * Math.sin(Math.PI * q ** 0.85) ** 0.7], LOWER = [-1.3, -0.08, (q) => 0.34 + 0.46 * Math.sin(Math.PI * q) ** 0.8];
const dots = [];
for (const side of [-1, 1]) for (const [[a0, a1, r], n] of [[UPPER, 190], [LOWER, 130]]) for (let i = 0; i < n; i++) {
    const kind = i < n * 0.34 ? 'edge' : i < n * 0.54 ? 'vein' : 'in';
    const q = kind === 'edge' ? i / (n * 0.34) : kind === 'vein' ? (Math.floor(rnd(0, 4)) + 0.7) / 4.4 : Math.random();
    const far = kind === 'edge' ? 1 : kind === 'vein' ? rnd(0.12, 0.95) : Math.sqrt(Math.random()) * 0.92, a = a0 + (a1 - a0) * q, R = r(q) * far;
    dots.push({ side, u: Math.cos(a) * R, v: Math.sin(a) * R, far: R, kind, q, px: kind === 'edge' ? rnd(2, 2.9) : rnd(1.2, 2.4), tw: rnd(0, TAU), out: [rnd(-1, 1), rnd(-1, 1)] });
}
for (let i = 0; i < 9; i++) dots.push({ side: 0, u: 0, v: 0.24 - i * 0.062, far: 0, kind: 'body', q: 0, px: 2.6 - Math.abs(i - 3) * 0.2, tw: 0, out: [0, 0] });
for (const side of [-1, 1]) for (let i = 0; i < 6; i++) dots.push({ side, u: 0.03 + 0.045 * i + 0.003 * i * i, v: 0.28 + 0.075 * i - 0.004 * i * i, far: 0, kind: 'horn', q: 0, px: i === 5 ? 2.2 : 1.2, tw: 0, out: [0, 0] });
const HALOS = 3, WAKE = 200;
const wake = Array.from({ length: WAKE }, () => ({ born: -9, life: 1 }));
let field = null, last = 0, phase = 0, next = 0, owed = 0, now = null, here = { x: 0, y: 0 };

function step(t) {
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    now = props.at(); here = now.px(now.x, now.d, now.up);
    phase += dt * TAU * (2.1 - 1.3 * now.glide);               // (beating about twice a second, slower as it glides or rests)
    // its wake: motes left where it has been, more the faster it goes
    owed += dt * (14 + 62 * Math.min(1, now.speed / 320)) * now.a * now.open;
    while (owed > 1) {
        owed -= 1; next = (next + 1) % WAKE;
        Object.assign(wake[next], { born: t, life: rnd(1.3, 3), x: now.x + rnd(-26, 26), d: now.d, up: now.up + rnd(-22, 18), vx: rnd(-14, 14), px: 1.9 + Math.random() ** 2 * 3.6, h: t * 0.16 + rnd(0, 0.25), tw: rnd(0, TAU) });
    }
}
function wings(t, data) {
    step(t);
    const S = now.size, open = ease(now.open), beat = 0.5 + 0.5 * Math.sin(phase), fold = 0.16 + 0.84 * beat, lean = now.lean, c = Math.cos(lean * 0.45), s = Math.sin(lean * 0.45);
    dots.forEach((m, i) => {
        // (opened out of a point of light; the side it goes to is a little nearer us)
        const near = 1 + 0.22 * m.side * lean, u = m.side * m.u * (m.kind === 'horn' ? 1 : fold) * near, v = m.v + (m.kind === 'horn' ? 0 : Math.abs(m.u) * (1 - beat) * 0.42);
        const puff = (1 - open) * 0.5, x = (u * open + m.out[0] * puff * open) * S, y = -(v * open + m.out[1] * puff * open) * S;
        data.positions[i * 3] = here.x + x * c - y * s; data.positions[i * 3 + 1] = here.y + x * s + y * c;
        const light = m.kind === 'body' || m.kind === 'horn' ? 1 : 0.78 + 0.22 * Math.sin(t * 3.2 + m.tw);
        data.sizes[i] = m.px * (0.75 + S / 75) * (m.kind === 'edge' ? 1 : 0.9 + 0.3 * light);
        data.alphas[i] = now.a * (m.kind === 'in' ? 0.82 : 1) * light;
        const C = hue(t * 0.07 + m.far * 0.42 + m.q * 0.18), k = m.side === 0 || m.kind === 'horn' ? 1 : m.kind === 'edge' ? 0.5 : 0.22;
        for (let j = 0; j < 3; j++) data.tints[i * 3 + j] = C[j] * (1 - k) + CREAM[j] * k;
    });
}
function glow(t, data) {
    for (let i = 0; i < HALOS; i++) {
        data.positions[i * 3] = here.x; data.positions[i * 3 + 1] = here.y;
        data.sizes[i] = now.size * [4.4, 2.4, 0.7][i] * (1 + 0.06 * Math.sin(t * 2 + i)); data.alphas[i] = now.a * [0.34, 0.5, 0.95][i] * (i === 2 ? 1 - 0.4 * now.open : 1);
        const C = i === 2 ? CREAM : hue(t * 0.07 + 0.2 * i);
        for (let j = 0; j < 3; j++) data.tints[i * 3 + j] = C[j] * 0.45 + CREAM[j] * 0.55;
    }
}
function trail(t, data) {
    wake.forEach((m, i) => {
        const q = (t - m.born) / m.life;
        if (q >= 1 || q < 0) { data.alphas[i] = 0; data.sizes[i] = 0; return; }
        const age = t - m.born, p = now.px(m.x + m.vx * age, m.d, m.up - 16 * age - 10 * age * age), C = hue(m.h);
        data.positions[i * 3] = p.x; data.positions[i * 3 + 1] = p.y;
        data.sizes[i] = m.px * (1.3 - 0.7 * q); data.alphas[i] = (1 - q) * (0.65 + 0.35 * Math.sin(t * 7 + m.tw)) * clamp(age * 6);
        for (let j = 0; j < 3; j++) data.tints[i * 3 + j] = C[j] * 0.55 + CREAM[j] * 0.45;
    });
}
onMounted(() => {
    const calm = { drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 };
    field = startStardust(canvas.value, { groups: [
        { look: 'hard', dynamic: { count: dots.length, update: wings }, ...calm },
        { look: 'soft', dynamic: { count: HALOS, update: glow }, ...calm },
        { look: 'hard', dynamic: { count: WAKE, update: trail }, ...calm },
    ] });
});
onBeforeUnmount(() => field?.destroy());
</script>

<template><canvas ref="canvas" class="guide-fly" aria-hidden="true"></canvas></template>

<style scoped>
.guide-fly { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
