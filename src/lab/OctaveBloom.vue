<script setup>
// The octave closed (Sid's world, December 2026): once the chord of each of the seven worlds has formed over him at its
// place (`memory.heard`, LabSid.vue), sitting in lotus under Sporá's tree, in Hogar, the scale forms over him, in the
// language of the chord of a place (ChordBloom.vue) and of the overture (Overture.vue), all in particles (three.js,
// useStardust.js), in the colours of the chakras:
// - motes of light come out of his heart and gather into seven atoms, one a note, Do to Si, each rising to its step of
//   the scale with a trail of light and sounding its note as it lands (`garden`, one note at a time), a ring of its
//   light going out of it; the atoms of the beings he has met become them, in dots;
// - then the eighth: the Do above, over Si, the step si-do of the law of octaves (docs/musica.md), born in a flash and a
//   wave of light, Sporá again, an octave higher; and its sound is the octave alone, the two Do together (`octave` in
//   synth.js), nothing stacked: it was the lightest moment of the world's sound on purpose (scripts/sound-levels.mjs);
// - everything goes back into his heart on a spiral, the highest first, his heart beating as each arrives, and then
//   (LabSid.vue) the rulito of the octave is born over his head, in the seven colours.
// No words. His sitting is all it waits for: getting up takes it away (LabSid.vue unmounts it).
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { play } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { BEINGS } from './score.js';
import { loadShape } from './beingShapes.js';

const props = defineProps({
    // where his heart and his crown are on the screen (CSS px of the world's canvas)
    at: { type: Function, required: true },
    // the beings he has met (ids in score.js)
    known: { type: Object, default: () => new Set() },
});
const emit = defineEmits(['done']);
const canvas = ref(null);
const veil = ref({});

// ---- the scale: Do to Si, each its being, and the Do above (Sporá again) ----
const voices = [...BEINGS.map((b, n) => ({ n, midi: b.midi })), { n: 0, midi: BEINGS[0].midi + 12, high: true }];
const N = voices.length;
const lowest = voices[0].midi, range = voices[N - 1].midi - lowest;

// ---- the timeline, ms from the start ----
const GATHER = 800;
const NOTE = (i) => (i < N - 1 ? 1500 + i * 600 : 1500 + (N - 2) * 600 + 1100);      // (the Do above waits a breath)
const HIGH = NOTE(N - 1);
const BEINGS_AT = NOTE(N - 2) + 500, FORM = 1100;
const GO_AT = HIGH + 3200, GO = 1300;
const RETURN_STEP = 220;
const RETURN = voices.map((_, v) => (N - 1 - v) * RETURN_STEP);
const HOME = (v) => GO_AT + RETURN[v] + GO * 0.8, LAST = Math.max(...voices.map((_, v) => HOME(v)));
const END = LAST + 900;

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k) => Math.max(0, Math.min(1, k));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const CREAM = [1, 0.97, 0.88];
const TINTS = BEINGS.map((b) => rgb(b.colour));

// ---- the beings, as points (only those he has met) ----
const BEING_H = 180;
const shapes = BEINGS.map(() => null);
BEINGS.forEach((b, n) => { if (props.known.has(b.id)) loadShape(b, BEING_H).then((points) => { shapes[n] = points; }); });

// ---- where things are ----
let begun = 0, field = null;
const timers = [];
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
function layout(w) {
    const { heart, crown } = props.at();
    const h = canvas.value?.clientHeight || window.innerHeight;
    // (eight steps need more height than a chord: the world is veiled behind it, so the scale may come down past his
    // head, to under his heart's height at most)
    const base = Math.min(Math.max(crown.y - 60, h * 0.72), heart.y - 40), top = 104;
    // a wide screen: a row climbing from left to right, as a scale is written
    if (w > h * 0.9) {
        const gap = Math.min(200, (w - 64) / N), size = Math.max(70, Math.min(160, gap * 0.9, (base - top) * 0.6));
        const rise = Math.max(0, Math.min(260, base - top - size));
        const cx = w / 2;
        return { heart, base, rise, size, gap, cx, row: true };
    }
    // upright: one column, Do at the bottom and the Do above at the top, so it reads as a scale climbing (a stack
    // alternating sides read as two columns on a phone, December 2026); it may come down past him, the world is veiled
    const low = Math.max(base, Math.min(h * 0.8, h - 150));
    const rise = Math.max(160, low - top - 30);
    const size = Math.max(56, Math.min(120, w * 0.3, rise / (N - 1)));
    return { heart, base: low, rise, size, cx: w / 2 };
}
const spotOf = (L, v) => ({
    x: L.row ? L.cx + (v - (N - 1) / 2) * L.gap : L.cx,
    // (in a column, one step a note, so none covers the next; in a row, as high as its pitch)
    y: L.base - (L.row ? (voices[v].midi - lowest) / range : v / (N - 1)) * L.rise,
});
const BIRTH = voices.map((v, i) => ({ a: Math.PI * (1.1 + 0.8 * (i + 0.5) / N), r: 70, bend: (Math.random() - 0.5) * 0.6 }));
const SHELLS = voices.map(() => [1, 2, 3].map((j) => ({ r: 4 + 6 * j, w: (2.4 / j) * (Math.random() < 0.5 ? 1 : -1), tilt: Math.random() * Math.PI, flat: 0.28 + Math.random() * 0.25 })));
const centres = voices.map(() => ({ x: 0, y: 0, u: 0, formed: 0 }));
const frame = { s: -1, L: null };

// ---- the light: halos, the ring as each lands (wider for the Do above), the trails, his heart, far stars ----
const RING = 40, RISE = 30, STARS = 110, HEART_RING = 56;
const GLOW_COUNT = N * (1 + RING + RISE) + 2 + HEART_RING + STARS;
const SKY = Array.from({ length: STARS }, () => ({ x: Math.random(), y: Math.random() ** 1.3, size: 1 + Math.random() ** 3 * 2.4, tw: Math.random() * 6.3 }));
function glows(t, data) {
    const s = frame.s, L = frame.L;
    let i = 0;
    const put = (x, y, size, alpha, c) => {
        data.positions[i * 3] = x; data.positions[i * 3 + 1] = y; data.sizes[i] = size; data.alphas[i] = Math.max(0, alpha);
        data.tints[i * 3] = c[0]; data.tints[i * 3 + 1] = c[1]; data.tints[i * 3 + 2] = c[2];
        i++;
    };
    if (s < 0 || !L) { for (; i < GLOW_COUNT; i++) data.alphas[i] = 0; return; }
    const w = canvas.value?.clientWidth || window.innerWidth, h = canvas.value?.clientHeight || window.innerHeight;
    const dusk = clamp((s - 200) / 1200) * (1 - clamp((s - LAST + 500) / 1200));
    voices.forEach((V, v) => {
        const C = centres[v], colour = TINTS[V.n], here = clamp(C.u * 1.4 - 0.2) * (1 - clamp((s - GO_AT - RETURN[v]) / (GO * 0.7)));
        const land = s - NOTE(v), flash = land > 0 ? Math.exp(-land / (V.high ? 900 : 500)) : 0;
        const big = 40 + (L.size * 1.2 - 40) * Math.max(0.35, C.formed);
        put(C.x, C.y - (L.size / 2 - 10) * C.formed, big * (1 + 0.05 * Math.sin(t * 1.6 + v * 1.9)) * (1 + (V.high ? 0.6 : 0.25) * flash),
            here * (0.16 + (V.high ? 0.4 : 0.22) * flash), mix(colour, CREAM, 0.15));
        const k = clamp(land / (V.high ? 1600 : 1100));
        for (let j = 0; j < RING; j++) {
            const a = (j / RING) * Math.PI * 2 + v, r = 14 + L.size * (V.high ? 2.2 : 0.75) * ease(k);
            put(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r * 0.9, V.high ? 5 : 4.4, land > 0 && k < 1 ? (1 - k) ** 1.5 : 0,
                V.high ? mix(TINTS[j % 7], CREAM, 0.2) : mix(colour, CREAM, 0.3));
        }
        const left = 1 - clamp((s - NOTE(v)) / 900);
        for (let j = 0; j < RISE; j++) {
            const u = C.u * (j / RISE), q = 1 - u;
            const x = q * q * C.bx + 2 * q * u * C.mx + u * u * C.sx, y = q * q * C.by + 2 * q * u * C.my + u * u * C.sy;
            put(x, y, 2.2 + 2.6 * (j / RISE), C.u > 0.01 ? left * (j / RISE) ** 1.5 * 0.85 : 0, mix(CREAM, colour, j / RISE));
        }
    });
    const hx = L.heart.x, hy = L.heart.y;
    let beat = 0;
    voices.forEach((_, v) => { const d = s - HOME(v); if (d > 0) beat = Math.max(beat, Math.exp(-d / 260)); });
    const out = clamp(s / 600) * (1 - clamp((s - LAST - 300) / 600));
    put(hx, hy, 60 + 70 * beat, out * (0.22 + 0.5 * beat), mix(CREAM, [1, 0.85, 0.7], 0.4));
    put(hx, hy, 18 + 20 * beat, out * (0.5 + 0.5 * beat), CREAM);
    const kr = clamp((s - LAST) / 1000);
    for (let j = 0; j < HEART_RING; j++) {
        const a = (j / HEART_RING) * Math.PI * 2, r = 10 + 150 * ease(kr);
        put(hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.8, 3, s > LAST && kr < 1 ? (1 - kr) ** 1.6 : 0, TINTS[j % 7]);
    }
    for (const st of SKY) put(st.x * w, st.y * h, st.size, dusk * (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.3 + st.tw))), CREAM);
}

function startMotes() {
    const phone = window.innerWidth < 600, count = phone ? 2400 : 2800;
    const motes = Array.from({ length: count }, (_, i) => {
        const r = Math.random();
        return {
            v: i % N, r, dir: Math.random() * Math.PI * 2, far: 0.3 + 0.7 * Math.random() ** 0.7, swirl: (Math.random() - 0.5) * 0.8,
            dust: Math.random() < 0.12,
            shell: r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.78 ? 2 : 3, a: Math.random() * Math.PI * 2, core: Math.sqrt(Math.random()),
            size: 2 + Math.random() ** 2 * 3.6, pick: Math.random(), late: Math.random(),
        };
    });
    const update = (t, data) => {
        const w = canvas.value?.clientWidth || window.innerWidth;
        const s = begun ? performance.now() - begun : -1;
        const L = layout(w), hx = L.heart.x, hy = L.heart.y;
        const back = (m) => ease(clamp((s - GO_AT - RETURN[m.v] - m.late * 260) / GO));
        frame.s = s; frame.L = L;
        for (let v = 0; v < N; v++) {
            const V = voices[v];
            const u = ease(clamp((s - GATHER) / (NOTE(v) - GATHER)));
            const spot = spotOf(L, v);
            const B = BIRTH[v], bx = hx + Math.cos(B.a) * B.r, by = hy + Math.sin(B.a) * B.r * 0.8;
            const mx = (bx + spot.x) / 2 + B.bend * (spot.y - by), my = (by + spot.y) / 2 - B.bend * (spot.x - bx), q = 1 - u;
            const ax = q * q * bx + 2 * q * u * mx + u * u * spot.x, ay = q * q * by + 2 * q * u * my + u * u * spot.y;
            const own = shapes[V.n];
            const formed = own?.length ? clamp((s - (V.high ? HIGH + 300 : BEINGS_AT)) / FORM) : 0;
            Object.assign(centres[v], { x: ax, y: ay, u, formed, bx, by, mx, my, sx: spot.x, sy: spot.y });
        }
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i], V = voices[m.v];
            if (s < 0) { data.alphas[i] = 0; data.positions[i * 3] = hx; data.positions[i * 3 + 1] = hy; continue; }
            const k0 = 1 - (1 - clamp(s / 1100)) ** 3;
            const ang = m.dir + m.swirl * k0 + t * 0.05 * m.swirl;
            let x = hx + Math.cos(ang) * m.far * 110 * k0, y = hy + Math.sin(ang) * m.far * 95 * k0;
            let tint = CREAM, alpha = Math.min(1, s / 250) * 0.85, size = m.size;
            if (m.dust) {
                alpha *= 0.7 * (1 - clamp((s - BEINGS_AT) / 1500));
            } else {
                const g = ease(clamp((s - GATHER - m.late * 900 - (V.high ? NOTE(N - 1) - NOTE(N - 2) : 0)) / 1100));
                if (g > 0) {
                    const C = centres[m.v], u = C.u;
                    const sh = m.shell, S = sh ? SHELLS[m.v][sh - 1] : null;
                    const opened = sh ? ease(clamp((u - (sh - 1) * 0.28) / 0.25)) : 0;
                    const wide = Math.max(1, Math.min(1.6, L.size / 100));
                    const nr = (2 + 3.5 * u) * m.core;
                    let px = Math.cos(m.a + t * 0.8) * nr, py = Math.sin(m.a + t * 0.8) * nr;
                    if (S && opened > 0) {
                        const oa = m.a + t * S.w, rx = Math.cos(oa) * S.r * wide, ry = Math.sin(oa) * S.r * S.flat * wide;
                        const c = Math.cos(S.tilt), sn = Math.sin(S.tilt);
                        px += (rx * c - ry * sn - px) * opened; py += (rx * sn + ry * c - py) * opened;
                    }
                    x += (C.x + px - x) * g; y += (C.y + py - y) * g;
                    size = size + (2.8 + (sh ? 1 : 2.4) * m.r - size) * g;
                    tint = mix(CREAM, TINTS[V.n], g * Math.min(1, 0.3 + u));
                    alpha = 1;
                    const shape = shapes[V.n];
                    const k2 = shape?.length ? ease(clamp((s - (V.high ? HIGH + 300 : BEINGS_AT + m.v * 140) - m.late * 250) / FORM)) : 0;
                    if (k2 > 0) {
                        const [px0, py0] = shape[Math.floor(m.pick * shape.length)];
                        const breathe = 1 + 0.035 * Math.sin(t * 1.6 + m.v * 1.9);
                        const f = Math.min(L.size / BEING_H, (L.size * 1.1) / shape.width) * breathe;
                        x += (C.x + px0 * f - x) * k2; y += (C.y + L.size / 2 + py0 * f - y) * k2;
                        size = size + (3 + 1.4 * m.r - size) * k2;
                    }
                }
            }
            const k3 = back(m);
            if (k3 > 0) {
                const a = k3 * Math.PI * (m.v % 2 ? -1.1 : 1.1), c = Math.cos(a), sn = Math.sin(a), dx = (x - hx) * (1 - k3), dy = (y - hy) * (1 - k3);
                x = hx + dx * c - dy * sn; y = hy + dx * sn + dy * c;
                alpha *= 1 - k3 ** 4; size *= 1 - 0.45 * k3;
            }
            data.positions[i * 3] = x; data.positions[i * 3 + 1] = y;
            data.sizes[i] = size; data.alphas[i] = alpha;
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    field = startStardust(canvas.value, {
        waves: true,
        groups: [
            { look: 'soft', dynamic: { count: GLOW_COUNT, update: glows }, drift: 0, jitter: 0, twinkle: 0, reach: 0, parallax: 0 },
            { look: 'soft', dynamic: { count: motes.length, update }, drift: 1.5, jitter: 0.4, twinkle: 0.2, reach: 0, parallax: 0 },
        ],
    });
}

onMounted(() => {
    veil.value = { '--hold': `${LAST - 500}ms` };
    startMotes();
    begun = performance.now();
    // each note as its atom lands, Do to Si, one at a time; the Do above is the octave itself, the two Do together
    voices.forEach((v, i) => after(NOTE(i), () => {
        if (v.high) {
            play('octave');
            const C = centres[i];
            field?.boost(1, 0.9);
            field?.ripple(C.x, C.y, { strength: 1.2, speed: 380, length: 30, life: 2.4 });
        } else { play('garden', { midi: v.midi, level: 0.9 }); field?.boost(1, 0.35); }
    }));
    after(END, () => emit('done'));
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); field?.destroy(); });
</script>

<template>
    <div class="octave-bloom" aria-hidden="true">
        <div class="dusk" :style="veil"></div>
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
.dusk {
    position: absolute;
    inset: 0;
    background: rgba(13, 35, 51, 0.8);
    -webkit-backdrop-filter: blur(5px);
    backdrop-filter: blur(5px);
    opacity: 0;
    animation: dusk-in 1.2s ease-out 0.2s forwards, dusk-out 1.2s ease-in var(--hold) forwards;
}
@keyframes dusk-in { to { opacity: 1; } }
@keyframes dusk-out { from { opacity: 1; } to { opacity: 0; } }
</style>
