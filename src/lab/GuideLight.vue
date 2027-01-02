<script setup>
// The one who shows the way on the first visit (2 January 2027, docs/mundo.md, "La partícula de la primera partida"): a
// particle of light, as the one the overture starts from, born out of the plant he has just planted. It is only light (a
// butterfly with its wings was tried, and it was not it): a cream heart that breathes in a halo through which the seven
// colours of the scale pass slowly, one after another, fluttering as the world's little lights do, with a thin tail that
// follows its way and a dust that falls off it and goes out. Where it goes is LabSid.vue's (updateSpark); here it is only
// drawn, in real particles (three.js, useStardust.js) over the whole world. Its own chunk; without WebGL or with reduced
// motion there is none (the column of light still says where)
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { startStardust } from '../composables/useStardust.js';
import { CHAKRA_COLORS } from '../data/chakraColors.js';

// at(): { x, d, up (its place in the world), size (px, about its halo's radius), open 0..1 (how much it has lit), a 0..1,
// speed, rgb (0..1 each: the colour of the note it leads to; null, all the seven), px(x, d, up): { x, y } of the screen }
const props = defineProps({ at: { type: Function, required: true } });
const canvas = ref(null);
const TAU = Math.PI * 2, CREAM = [1, 0.985, 0.92], WHEEL = CHAKRA_COLORS.map((c) => [1, 3, 5].map((i) => parseInt(c.light.slice(i, i + 2), 16) / 255));
let now = null;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v) => Math.max(0, Math.min(1, v));
const hue = (v) => { if (now?.rgb) return now.rgb; const u = ((v % 1) + 1) % 1 * 7, i = Math.floor(u), f = u - i, A = WHEEL[i % 7], B = WHEEL[(i + 1) % 7]; return [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * f); };
const tint = (data, i, C, k) => { for (let j = 0; j < 3; j++) data.tints[i * 3 + j] = C[j] * (1 - k) + CREAM[j] * k; };
const put = (data, i, p, size, alpha) => { data.positions[i * 3] = p.x; data.positions[i * 3 + 1] = p.y; data.sizes[i] = size; data.alphas[i] = clamp(alpha); };

// its light: three halos, its heart, and the heart's own white
const LIGHT = [[5.4, 0.42, 0.25], [2.6, 0.75, 0.45], [1.1, 1, 0.85]];
const TAIL = 110, LONG = 1.25, WAKE = 150;
const way = [];                                      // (where it has been, in the world, for LONG s)
const wake = Array.from({ length: WAKE }, () => ({ born: -9, life: 1 }));
let field = null, last = 0, next = 0, owed = 0, here = { x: 0, y: 0 };
function step(t) {
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    now = props.at(); here = now.px(now.x, now.d, now.up);
    way.unshift({ x: now.x, d: now.d, up: now.up, t });
    while (way.length > 2 && t - way[way.length - 1].t > LONG) way.pop();
    // its dust: more the faster it goes
    owed += dt * (7 + 34 * Math.min(1, now.speed / 320)) * now.a * now.open;
    while (owed > 1) {
        owed -= 1; next = (next + 1) % WAKE;
        Object.assign(wake[next], { born: t, life: rnd(1.2, 2.8), x: now.x + rnd(-14, 14), d: now.d, up: now.up + rnd(-14, 14), vx: rnd(-16, 16), px: 1.5 + Math.random() ** 2 * 3.2, h: t * 0.06 + rnd(-0.06, 0.06), tw: rnd(0, TAU) });
    }
}
function light(t, data) {
    step(t);
    const breath = 1 + 0.09 * Math.sin(t * TAU / 3) + 0.03 * Math.sin(t * 11), C = hue(t * 0.06);
    LIGHT.forEach(([size, alpha, cream], i) => { put(data, i, here, now.size * size * breath * (0.35 + 0.65 * now.open), now.a * alpha); tint(data, i, C, cream); });
}
function heart(t, data) {
    put(data, 0, here, now.size * 0.36 * (0.5 + 0.5 * now.open) * (1 + 0.06 * Math.sin(t * TAU / 3)), now.a); tint(data, 0, CREAM, 1);
    // its tail: fine dots one after another along its way, thinner and fainter
    let k = 0;
    for (let i = 1; i <= TAIL; i++) {
        const age = (i / TAIL) * LONG, at = t - age;
        while (k < way.length - 2 && way[k + 1].t > at) k++;
        const A = way[k], B = way[Math.min(k + 1, way.length - 1)], f = A.t === B.t ? 0 : clamp((A.t - at) / (A.t - B.t)), q = i / TAIL;
        const p = now.px(A.x + (B.x - A.x) * f, A.d + (B.d - A.d) * f, A.up + (B.up - A.up) * f);
        // (still, it has none: it would only be a knot over its heart)
        const off = clamp((Math.hypot(p.x - here.x, p.y - here.y) - now.size * 0.15) / (now.size * 0.5));
        put(data, i, p, now.size * 0.24 * (1 - q) ** 1.3 + 0.7, now.a * now.open * off * 0.8 * (1 - q) ** 1.5); tint(data, i, hue((t - age * 1.5) * 0.06), 0.55 * (1 - q) + 0.15);
    }
}
function dust(t, data) {
    wake.forEach((m, i) => {
        const age = t - m.born, q = age / m.life;
        if (q >= 1 || q < 0) { data.alphas[i] = 0; data.sizes[i] = 0; return; }
        put(data, i, now.px(m.x + m.vx * age, m.d, m.up - 14 * age - 9 * age * age), m.px * (1.3 - 0.7 * q), (1 - q) * (0.65 + 0.35 * Math.sin(t * 7 + m.tw)) * clamp(age * 6));
        tint(data, i, hue(m.h), 0.5);
    });
}
onMounted(() => {
    const calm = { drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 };
    field = startStardust(canvas.value, { groups: [
        { look: 'soft', dynamic: { count: LIGHT.length, update: light }, ...calm },
        { look: 'hard', dynamic: { count: TAIL + 1, update: heart }, ...calm },
        { look: 'hard', dynamic: { count: WAKE, update: dust }, ...calm },
    ] });
});
onBeforeUnmount(() => field?.destroy());
</script>

<template><canvas ref="canvas" class="guide-light" aria-hidden="true"></canvas></template>

<style scoped>
.guide-light { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
