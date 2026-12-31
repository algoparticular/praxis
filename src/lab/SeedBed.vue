<script setup>
// Where a seed is going to be born, while he sits: a little galaxy of light lying on the ground in front of him, in real
// particles (three.js, useStardust.js). With the seconds, motes come out of the ground and the air round it, one after
// another, and spiral in to a ring that turns, so it fills, shines more and turns faster until the seed is ready: how full
// it is says how long is left. With each of his breaths out a wave of light runs over it. As the seed's light arrives
// under the ground everything falls into the middle (`close`), and out of there it bursts up as the plant is born.
// Only this patch of the screen is a canvas (WIDE x HIGH px), moved with the ground. Its own chunk; without WebGL or with
// reduced motion LabSid.vue draws a plain ring instead (drawBed)
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { startStardust } from '../composables/useStardust.js';

// at(): { x, y, size, ready 0..1, close 0..1 (1 all in the middle), born, breath (radians, sin 1: full), light [r, g, b] }, px of the screen
const props = defineProps({ at: { type: Function, required: true } });
const canvas = ref(null), box = ref(null);
const WIDE = 340, HIGH = 280, CX = WIDE / 2, CY = 190;
const N = 460, HALOS = 26, FLAT = 0.36, TAU = Math.PI * 2, CREAM = [1, 0.98, 0.9];
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => u * u * (3 - 2 * u);

// each mote: when it comes (in order), where from, and its place in the ring (most near its line, some inside and out)
const motes = Array.from({ length: N + HALOS }, (_, i) => {
    const halo = i >= N, k = halo ? (i - N) / HALOS : i / N, spread = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
    return {
        halo, when: k ** 1.5 * 0.9, a: Math.random() * TAU, r: halo ? 1 + spread * 0.15 : Math.random() < 0.2 ? rnd(0.1, 0.85) : 1 + spread * 0.3,
        from: rnd(1.7, 2.7), up: rnd(0, 1.3), lift: rnd(0, 0.1), pace: rnd(0.85, 1.15), px: halo ? rnd(16, 30) : 1.3 + Math.random() ** 2 * 2.6,
        cream: Math.random() < 0.45, burst: [rnd(-1, 1), rnd(0.5, 2.1)], tw: Math.random() * TAU,
    };
});
let field = null, last = 0, spin = 0, bornAt = null, full = 0;
const step = (t) => {
    const at = props.at(), dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    if (box.value) box.value.style.transform = `translate(${(at.x - CX).toFixed(1)}px, ${(at.y - CY).toFixed(1)}px)`;
    if (at.born && bornAt == null) bornAt = t;
    full = at.born ? 1 : at.ready;
    spin += dt * (0.5 + 1.5 * full + 5 * at.close);
    return at;
};
const fill = (first, count) => (t, data) => {
    const at = first === 0 ? step(t) : props.at();
    const breath = Math.sin(at.breath), R = 165 * at.size * (1 + 0.05 * breath) * (1 - 0.94 * ease(at.close)), out = bornAt == null ? 0 : t - bornAt;
    const wave = ((at.breath / TAU) % 1 + 1) % 1 * 2.2;                      // (how far the wave of this breath is, in radii)
    for (let i = 0; i < count; i++) {
        const m = motes[first + i], u = clamp((full - m.when) / 0.11), e = ease(u);
        // it comes in on a spiral, from farther out and higher, and joins the ring as it turns
        const far = m.r + (m.from - m.r) * (1 - e), a = m.a + spin * m.pace / Math.max(0.55, m.r) - (1 - e) * 2.6;
        let x = Math.cos(a) * R * far, y = Math.sin(a) * R * far * FLAT - R * ((1 - e) * m.up * e * 1.6 + m.lift * (1 + breath));
        const near = 0.8 + 0.2 * Math.sin(a), crest = Math.exp(-(((far - wave) / 0.22) ** 2));   // (behind, smaller; lit as the wave passes)
        let alpha = Math.min(1, u * 5) * (0.55 + 0.25 * full + 0.2 * Math.sin(t * 3 + m.tw)) * near + (u > 0 ? crest * 0.4 : 0), px = m.px * near * (1 + 0.35 * full + 0.7 * crest);
        if (m.halo) alpha *= 0.3 + 0.35 * full;
        if (bornAt != null) {
            const v = 1 - Math.exp(-out * 3.2);
            x += m.burst[0] * 70 * v; y += -m.burst[1] * 55 * v + 40 * out * out;
            alpha *= clamp(1.15 - out / 1.1);
        }
        data.positions[i * 3] = CX + x; data.positions[i * 3 + 1] = CY + y;
        data.sizes[i] = px; data.alphas[i] = clamp(alpha);
        const c = m.cream && !m.halo ? CREAM : null;
        for (let k = 0; k < 3; k++) data.tints[i * 3 + k] = c ? c[k] : (at.light[k] / 255) * 0.75 + CREAM[k] * 0.25;
    }
};
onMounted(() => {
    field = startStardust(canvas.value, { groups: [
        { look: 'hard', dynamic: { count: N, update: fill(0, N) }, drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 },
        { look: 'soft', dynamic: { count: HALOS, update: fill(N, HALOS) }, drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 },
    ] });
});
onBeforeUnmount(() => field?.destroy());
</script>

<template>
    <div ref="box" class="seed-bed" :style="{ width: `${WIDE}px`, height: `${HIGH}px` }" aria-hidden="true"><canvas ref="canvas"></canvas></div>
</template>

<style scoped>
.seed-bed { position: absolute; left: 0; top: 0; pointer-events: none; }
.seed-bed canvas { display: block; width: 100%; height: 100%; }
</style>
