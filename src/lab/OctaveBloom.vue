<script setup>
// The octave closed (Sid's world, December 2026): once the chord of each of the seven worlds has formed over him at its
// place (`memory.heard`, LabSid.vue), sitting in lotus under Sporá's tree, in Hogar, the world zooms in on his body
// (LabSid.vue, `zoom`) and the scale settles in him as his chakras, all in particles (three.js, useStardust.js), in their
// colours (docs/mundo.md, "La octava"):
// - Do is born out of the ground under him and rises into his root; each note after it is born out of the one below and
//   climbs to its own chakra, sacral, plexus, heart, throat, third eye and crown, as a small atom turning there, sounding
//   its note as it lands (`garden`, one note at a time) with a ring of its light;
// - then a breath held: the step si-do of the law of octaves (docs/musica.md), the one with no half step to carry it. A
//   light runs up the seven, root to crown, each lighting as it passes;
// - out of the crown, the eighth: the Do above is the rulito of the octave, born over his head in the seven colours
//   (`born`: LabSid.vue starts it and sounds the octave alone, the two Do together); the seven stay a moment, then sink
//   into him, and the world zooms out (`done`).
// No words, no beings: what is seen is the leap. His sitting is all it waits for: getting up takes it away.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { play } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { BEINGS } from './score.js';

const props = defineProps({
    // where his chakras (root to crown), the ground under him and his crown are on the screen now (CSS px, the zoom in)
    at: { type: Function, required: true },
});
const emit = defineEmits(['born', 'done']);
const canvas = ref(null);
const N = BEINGS.length;

// ---- the timeline, ms from the start (the world zooms in meanwhile, OCTAVE_ZOOM in LabSid.vue) ----
const FIRST = 2000, STEP = 720, TRAVEL = 900;
const LAND = (i) => FIRST + TRAVEL + i * STEP;               // Do lands at 2.9 s, Si at 7.2 s
const BORNS = (i) => LAND(i) - TRAVEL;                       // (each leaves the one below as it starts its climb)
const CLIMB_AT = LAND(N - 1) + 700, CLIMB = 1400;            // the breath held, then the light up the seven
const BORN = CLIMB_AT + CLIMB + 100;                         // the rulito of the octave
const SINK_AT = BORN + 3600, SINK = 1200;
const END = SINK_AT + SINK;

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k) => Math.max(0, Math.min(1, k));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const CREAM = [1, 0.97, 0.88];
const TINTS = BEINGS.map((b) => rgb(b.colour));
const tintOf = (i) => TINTS[Math.max(0, Math.min(N - 1, Math.floor(i) || 0))];

let begun = 0, field = null;
const timers = [];
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
// (each frame: where things are, and how big an atom is for his body on the screen now)
const frame = { s: -1, P: null };
function where() {
    const { chakras, base, crown, foot } = props.at();
    const body = Math.max(40, base.y - crown.y);
    return { chakras, base, crown, foot: foot ?? crown, r: Math.max(5, Math.min(26, body * 0.05)) };
}
// an atom on its way: from where it is born to its chakra, curving a little
const BEND = BEINGS.map((_, i) => (i % 2 ? 1 : -1) * (0.25 + Math.random() * 0.15));
function atomAt(P, i, s) {
    const to = P.chakras[i], from = i ? P.chakras[i - 1] : { x: P.base.x, y: P.base.y + P.r * 3 };
    const u = ease(clamp((s - BORNS(i)) / TRAVEL));
    const dx = to.x - from.x, dy = to.y - from.y, mx = (from.x + to.x) / 2 - BEND[i] * dy * 0.5, my = (from.y + to.y) / 2 + BEND[i] * dx * 0.5;
    const q = 1 - u;
    return { x: q * q * from.x + 2 * q * u * mx + u * u * to.x, y: q * q * from.y + 2 * q * u * my + u * u * to.y, u, from, mx, my, to };
}

// ---- the light: a halo for each, the ring as it lands, its trail, the light climbing, the ring of the eighth ----
const RING = 30, TRAIL = 24, CROWN_RING = 70, THREAD = 64, THREAD_MS = 2600;
const GLOW_COUNT = N * (1 + RING + TRAIL) + 2 + CROWN_RING + THREAD;
function glows(t, data) {
    const s = frame.s, P = frame.P;
    let i = 0;
    const put = (x, y, size, alpha, c) => {
        data.positions[i * 3] = x; data.positions[i * 3 + 1] = y; data.sizes[i] = size; data.alphas[i] = Math.max(0, alpha);
        data.tints[i * 3] = c[0]; data.tints[i * 3 + 1] = c[1]; data.tints[i * 3 + 2] = c[2];
        i++;
    };
    if (s < 0 || !P) { for (; i < GLOW_COUNT; i++) data.alphas[i] = 0; return; }
    const sink = ease(clamp((s - SINK_AT) / SINK));
    const climb = clamp((s - CLIMB_AT) / CLIMB), climbing = climb > 0 && climb < 1 ? 1 : 0;
    for (let v = 0; v < N; v++) {
        const A = atomAt(P, v, s), colour = TINTS[v];
        const here = (s >= BORNS(v) ? clamp((s - BORNS(v)) / 300) : 0) * (1 - sink);
        const land = s - LAND(v), flash = land > 0 ? Math.exp(-land / 600) : 0;
        // (the light climbing lights each as it passes)
        const lit = climbing * Math.exp(-((climb * (N - 1) - v) ** 2) * 3);
        put(A.x, A.y, P.r * (5 + 3 * flash + 3 * lit) * (1 + 0.06 * Math.sin(t * 1.7 + v)), here * (0.45 + 0.35 * flash + 0.4 * lit), mix(colour, CREAM, 0.05 + 0.4 * lit));
        const k = clamp(land / 1100);
        for (let j = 0; j < RING; j++) {
            const a = (j / RING) * Math.PI * 2 + v, rr = P.r * (1.2 + 4 * ease(k));
            put(A.to.x + Math.cos(a) * rr, A.to.y + Math.sin(a) * rr * 0.8, 3.4, land > 0 && k < 1 ? (1 - k) ** 1.5 : 0, mix(colour, CREAM, 0.3));
        }
        const left = 1 - clamp((s - LAND(v)) / 700);
        for (let j = 0; j < TRAIL; j++) {
            const u = A.u * (j / TRAIL), q = 1 - u;
            const x = q * q * A.from.x + 2 * q * u * A.mx + u * u * A.to.x, y = q * q * A.from.y + 2 * q * u * A.my + u * u * A.to.y;
            put(x, y, 1.8 + 2.4 * (j / TRAIL), A.u > 0.01 ? left * (j / TRAIL) ** 1.5 * 0.85 : 0, mix(CREAM, colour, j / TRAIL));
        }
    }
    // the light climbing: a bead of cream going up through the seven, root to crown
    const along = ease(climb) * (N - 1), lo = Math.min(N - 2, Math.floor(along)), f = along - lo;
    const a0 = P.chakras[lo], a1 = P.chakras[lo + 1];
    const bx = a0.x + (a1.x - a0.x) * f, by = a0.y + (a1.y - a0.y) * f;
    put(bx, by, P.r * 7, climbing * 0.35, mix(CREAM, tintOf(Math.round(along)), 0.3));
    put(bx, by, P.r * 2.4, climbing * 0.9, CREAM);
    // the eighth: out of the crown, a ring of the seven colours as the rulito is born
    const kb = clamp((s - BORN) / 1400);
    for (let j = 0; j < CROWN_RING; j++) {
        const a = (j / CROWN_RING) * Math.PI * 2, rr = P.r * (1 + 9 * ease(kb));
        put(P.crown.x + Math.cos(a) * rr, P.crown.y + Math.sin(a) * rr * 0.55, 3.4, s > BORN && kb < 1 ? (1 - kb) ** 1.6 : 0, mix(TINTS[j % N], CREAM, 0.2));
    }
    // and a thread of light rising out of the crown to the rulito's foot while it is born, in the seven colours
    const kt = (s - BORN) / THREAD_MS, thread = kt > 0 && kt < 1 ? Math.sin(Math.PI * Math.min(1, kt * 1.6)) ** 0.7 * (1 - kt) ** 0.5 : 0;
    for (let j = 0; j < THREAD; j++) {
        const u = (j / THREAD + t * 0.6) % 1, reach = clamp(kt * 3);
        const x = P.crown.x + (P.foot.x - P.crown.x) * u * reach + Math.sin(u * 9 + t * 3) * P.r * 0.25, y = P.crown.y + (P.foot.y - P.crown.y) * u * reach;
        put(x, y, P.r * (0.35 + 0.25 * (1 - u)), thread * (0.6 + 0.4 * Math.sin(Math.PI * u)), mix(tintOf(u * N), CREAM, 0.1));
    }
}

// ---- the atoms: a nucleus and two shells turning on their own tilts, in its colour ----
const SHELLS = BEINGS.map(() => [1, 2].map((j) => ({ r: 1 + 0.9 * j, w: (2.6 / j) * (Math.random() < 0.5 ? 1 : -1), tilt: Math.random() * Math.PI, flat: 0.3 + Math.random() * 0.25 })));
function startMotes() {
    const per = 170, count = per * N;
    const motes = Array.from({ length: count }, (_, i) => {
        const r = Math.random();
        return { v: Math.floor(i / per), shell: r < 0.4 ? 0 : r < 0.72 ? 1 : 2, a: Math.random() * Math.PI * 2, core: Math.sqrt(Math.random()), size: 2.4 + Math.random() ** 2 * 3, late: Math.random() };
    });
    const update = (t, data) => {
        const s = begun ? performance.now() - begun : -1;
        const P = s >= 0 ? where() : null;
        frame.s = s; frame.P = P;
        const sink = ease(clamp((s - SINK_AT) / SINK));
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            if (!P || s < BORNS(m.v)) { data.alphas[i] = 0; continue; }
            const A = atomAt(P, m.v, s), S = m.shell ? SHELLS[m.v][m.shell - 1] : null;
            const born = clamp((s - BORNS(m.v) - m.late * 250) / 350);
            let px = Math.cos(m.a + t * 0.9) * P.r * 0.5 * m.core, py = Math.sin(m.a + t * 0.9) * P.r * 0.5 * m.core;
            if (S) {
                const opened = clamp(A.u * 1.3), oa = m.a + t * S.w;
                const rx = Math.cos(oa) * S.r * P.r * opened, ry = Math.sin(oa) * S.r * P.r * S.flat * opened, c = Math.cos(S.tilt), sn = Math.sin(S.tilt);
                px = rx * c - ry * sn; py = rx * sn + ry * c;
            }
            // (they sink into him at the end: smaller and fainter)
            const k = 1 - 0.8 * sink;
            data.positions[i * 3] = A.x + px * k * born; data.positions[i * 3 + 1] = A.y + py * k * born;
            data.sizes[i] = m.size * (S ? 1 : 1.5) * (1 - 0.5 * sink);
            data.alphas[i] = born * (1 - sink);
            const tint = mix(CREAM, TINTS[m.v], Math.min(1, 0.6 + A.u));
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    field = startStardust(canvas.value, {
        waves: true,
        groups: [
            { look: 'soft', dynamic: { count: GLOW_COUNT, update: glows }, drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 },
            { look: 'soft', dynamic: { count: motes.length, update }, drift: 0.6, jitter: 0.2, twinkle: 0.2, reach: 0, parallax: 0 },
        ],
    });
}

onMounted(() => {
    startMotes();
    begun = performance.now();
    BEINGS.forEach((b, i) => after(LAND(i), () => { play('garden', { midi: b.midi, level: 0.9 }); field?.boost(1, 0.3); }));
    after(BORN, () => {
        emit('born');
        const P = where();
        field?.boost(0, 0.9);
        field?.ripple(P.crown.x, P.crown.y, { strength: 1, speed: 300, length: 26, life: 2.2 });
    });
    after(END, () => emit('done'));
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); field?.destroy(); });
</script>

<template>
    <div class="octave-bloom" aria-hidden="true">
        <div class="dusk"></div>
        <canvas ref="canvas"></canvas>
    </div>
</template>

<style scoped>
.octave-bloom {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
}
.octave-bloom canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
/* (only the edges darken: his body stays seen, it is where it all happens) */
.dusk {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse 70% 60% at 50% 50%, rgba(13, 35, 51, 0) 35%, rgba(13, 35, 51, 0.6) 100%);
    opacity: 0;
    animation: dusk-in 2s ease-out forwards, dusk-out 1.4s ease-in 13s forwards;
}
@keyframes dusk-in { to { opacity: 1; } }
@keyframes dusk-out { from { opacity: 1; } to { opacity: 0; } }
</style>
