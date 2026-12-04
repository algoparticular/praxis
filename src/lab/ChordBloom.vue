<script setup>
// The chord of a place, formed as he sits there (a trial, December 2026: Hogar and Sacca, CHORD_BLOOM in LabSid.vue).
// As the overture told it (Overture.vue), every world is a chord standing on its being (score.js, cardChords.js); here
// it forms over him before the card opens, all in particles (three.js, useStardust.js), in the colours of the chakras
// (the score's language, the same in every world; not the card's palette):
// - motes of light come out of his heart and gather into one atom a note, each opening its shells as it goes, rising
//   to its place over him, from the root up; each sounds its note as it lands (`garden`), the root first;
// - the atoms of beings he has met (`known`: Particular is Sid, always) become their beings, drawn in dots;
// - and then the chord does what its kind does, with no words:
//   major (Hogar, C): the beings open outwards and the chord climbs (`converge`): it opens;
//   dominant seventh (Sacca, G7): they come undone into atoms that tremble, the seventh and the leading note most (the
//   tension), and the chord resolves a fifth below (`resolve`): each voice moves to its nearest note of C major (B up to
//   C, the octave's step; F down to E; D down to C, so two voices become one; G stays), taking its being's colour, and
//   the beings of C come out of them;
// - everything goes back into his heart and the card opens (`done`).
// His sitting is all it waits for: getting up takes it away (LabSid.vue unmounts it).
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { play } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { chordFor } from '../data/cardChords.js';
import { BEINGS, chordInfo } from './score.js';
import { loadShape } from './beingShapes.js';

const props = defineProps({
    card: { type: Number, required: true },
    // where his heart and his crown are on the screen (CSS px of the world's canvas)
    at: { type: Function, required: true },
    // the beings he has met (ids in score.js)
    known: { type: Object, default: () => new Set() },
});
const emit = defineEmits(['done']);
const canvas = ref(null);
// (a soft dusk round him while the chord is there, so its colours read on any ground, by day too)
const veil = ref({});

// ---- the chord ----
const name = chordFor(props.card);
const kind = /^[A-G][#b]?(maj7|m7|m|7)?$/.exec(name)?.[1] ?? '';
const dominant = kind === '7';
const info = chordInfo(name);
// its voices, from the root up, each a being (the index in BEINGS), its note and its column over him
const voices = info.notes.map((n, i) => ({ n: BEINGS.indexOf(n.being), midi: n.midi, col: i }));
// a dominant seventh resolves a fifth below: each voice to the nearest note of that major chord (as `resolve` in synth.js
// sounds it), and so to its being; voices that land on the same note go to the same place
if (dominant) {
    const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], NATURAL = [0, 2, 4, 5, 7, 9, 11];
    const start = LETTERS.indexOf(name[0]), home = (start + 3) % 7;           // (a fifth below: four letters up)
    const homePc = NATURAL[home];
    const triad = [[0, 0], [2, 4], [4, 7]].map(([j, step]) => ({ letter: (home + j) % 7, pc: (homePc + step) % 12 }));
    const near = (midi) => {
        for (let d = 0; d <= 6; d++) {
            if (triad.some((t) => t.pc === (midi - d + 120) % 12)) return midi - d;
            if (triad.some((t) => t.pc === (midi + d) % 12)) return midi + d;
        }
        return midi;
    };
    for (const v of voices) {
        v.to = near(v.midi);
        v.toN = triad.find((t) => t.pc === v.to % 12).letter;
    }
    for (const v of voices) {
        const same = voices.filter((o) => o.to === v.to);
        v.toCol = same.reduce((sum, o) => sum + o.col, 0) / same.length;
    }
}
const N = voices.length;
const lowest = Math.min(...voices.map((v) => v.midi), ...voices.map((v) => v.to ?? Infinity));

// ---- the timeline, ms from the start ----
const GATHER = 800;
const NOTE = (i) => 1500 + i * 520;
const BEINGS_AT = NOTE(N - 1) + 800, FORM = 1100;
// major: it opens
const OPEN_AT = BEINGS_AT + 1300, OPEN = 1200;
// dominant: the tension, then the resolution
const TENSE_AT = BEINGS_AT + 1300, RESOLVE_AT = TENSE_AT + 1500, MOVE_AT = RESOLVE_AT + 750, MOVE = 900, REFORM_AT = RESOLVE_AT + 1700;
const GO_AT = dominant ? RESOLVE_AT + 3600 : OPEN_AT + 2600, GO = 1100, END = GO_AT + 1500;

const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k) => Math.max(0, Math.min(1, k));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const CREAM = [1, 0.97, 0.88];
const TINTS = BEINGS.map((b) => rgb(b.colour));

// ---- the beings, as points ----
const BEING_H = 74;
const shapes = BEINGS.map(() => null);
const want = new Set(voices.flatMap((v) => [v.n, v.toN]).filter((n) => n != null && props.known.has(BEINGS[n].id)));
for (const n of want) loadShape(BEINGS[n], BEING_H).then((points) => { shapes[n] = points; });

// ---- where things are, each frame ----
let begun = 0, field = null;
const timers = [];
const after = (ms, fn) => timers.push(setTimeout(fn, ms));
function layout(w) {
    const { heart, crown } = props.at();
    const gap = Math.min(92, (w * 0.86) / N);
    const base = crown.y - 34;
    return { heart, gap, base, cx: heart.x };
}
// a column and a note's place over him (higher notes higher)
const spotOf = (L, col, midi, open = 0) => ({
    x: L.cx + (col - (N - 1) / 2) * L.gap * (1 + 0.4 * open),
    y: L.base - (midi - lowest) * 4.2 - 22 * open,
});
// an atom: from where it was born, round his heart, to its place, on a curve, slowing as it arrives
const BIRTH = voices.map((v, i) => ({ a: Math.PI * (1.15 + 0.7 * (i + 0.5) / N), r: 70, bend: (Math.random() - 0.5) * 0.6 }));
const SHELLS = voices.map(() => [1, 2, 3].map((j) => ({ r: 4 + 6 * j, w: (2.4 / j) * (Math.random() < 0.5 ? 1 : -1), tilt: Math.random() * Math.PI, flat: 0.28 + Math.random() * 0.25 })));

function startMotes() {
    const phone = window.innerWidth < 600, count = phone ? 1150 : 1400;
    const motes = Array.from({ length: count }, (_, i) => {
        const r = Math.random();
        return {
            v: i % N, r, dir: Math.random() * Math.PI * 2, far: 0.3 + 0.7 * Math.random() ** 0.7, swirl: (Math.random() - 0.5) * 0.8,
            dust: Math.random() < 0.12,
            shell: r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.78 ? 2 : 3, a: Math.random() * Math.PI * 2, core: Math.sqrt(Math.random()),
            size: 1.6 + Math.random() ** 2 * 3.2, pick: Math.random(), late: Math.random(),
        };
    });
    const update = (t, data) => {
        const w = canvas.value?.clientWidth || window.innerWidth;
        const s = begun ? performance.now() - begun : -1;
        const L = layout(w), hx = L.heart.x, hy = L.heart.y;
        const open = dominant ? 0 : ease(clamp((s - OPEN_AT) / OPEN));
        const move = dominant ? ease(clamp((s - MOVE_AT) / MOVE)) : 0;
        // the tension: from the start of it to the resolution, and gone as they move
        const tension = dominant ? clamp((s - TENSE_AT) / (RESOLVE_AT - TENSE_AT)) * (1 - move) : 0;
        const back = (m) => ease(clamp((s - GO_AT - m.late * 400) / GO));
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i], V = voices[m.v];
            if (s < 0) { data.alphas[i] = 0; data.positions[i * 3] = hx; data.positions[i * 3 + 1] = hy; continue; }
            // out of his heart, slowing, a little cloud of light round him
            const k0 = 1 - (1 - clamp(s / 1100)) ** 3;
            const ang = m.dir + m.swirl * k0 + t * 0.05 * m.swirl;
            let x = hx + Math.cos(ang) * m.far * 110 * k0, y = hy + Math.sin(ang) * m.far * 95 * k0;
            let tint = CREAM, alpha = Math.min(1, s / 250) * 0.85, size = m.size;
            if (m.dust) {
                alpha *= 0.7 * (1 - clamp((s - BEINGS_AT) / 1500));
            } else {
                const g = ease(clamp((s - GATHER - m.late * 900) / 1100));
                if (g > 0) {
                    // its atom, rising to its place, more complex as it goes
                    const u = ease(clamp((s - GATHER) / (NOTE(m.v) - GATHER)));
                    const from = spotOf(L, V.col, V.midi, open);
                    const spot = V.to != null ? spotOf(L, V.col + (V.toCol - V.col) * move, V.midi + (V.to - V.midi) * move) : from;
                    const B = BIRTH[m.v], bx = hx + Math.cos(B.a) * B.r, by = hy + Math.sin(B.a) * B.r * 0.8;
                    const mx = (bx + spot.x) / 2 + B.bend * (spot.y - by), my = (by + spot.y) / 2 - B.bend * (spot.x - bx), q = 1 - u;
                    let ax = q * q * bx + 2 * q * u * mx + u * u * spot.x, ay = q * q * by + 2 * q * u * my + u * u * spot.y;
                    // (the tension trembles it: the seventh and the leading note most)
                    if (tension > 0) {
                        const amp = tension * (V.col === 3 ? 4.5 : V.col === 1 ? 3.4 : 2.2);
                        ax += Math.sin(t * 38 + m.v * 2.1) * amp; ay += Math.cos(t * 31 + m.v * 1.7) * amp * 0.6;
                    }
                    const sh = m.shell, S = sh ? SHELLS[m.v][sh - 1] : null;
                    const opened = sh ? ease(clamp((u - (sh - 1) * 0.28) / 0.25)) : 0;
                    // (the shells widen as the chord opens, and spin faster with the tension)
                    const wide = 1 + 0.35 * open + 0.25 * tension;
                    const nr = (2 + 3.5 * u) * m.core;
                    let px = Math.cos(m.a + t * 0.8) * nr, py = Math.sin(m.a + t * 0.8) * nr;
                    if (S && opened > 0) {
                        const oa = m.a + t * S.w * (1 + 2 * tension), rx = Math.cos(oa) * S.r * wide, ry = Math.sin(oa) * S.r * S.flat * wide;
                        const c = Math.cos(S.tilt), sn = Math.sin(S.tilt);
                        px += (rx * c - ry * sn - px) * opened; py += (rx * sn + ry * c - py) * opened;
                    }
                    x += (ax + px - x) * g; y += (ay + py - y) * g;
                    size = size + (2 + (sh ? 0.7 : 2) * m.r - size) * g;
                    const colour = V.toN != null ? mix(TINTS[V.n], TINTS[V.toN], move) : TINTS[V.n];
                    tint = mix(CREAM, colour, g * Math.min(1, 0.3 + u));
                    alpha = 1;
                    // and into its being, drawn in dots (only the beings he has met): the chord's, and, once it has
                    // resolved, the new one's; with the tension they come undone again
                    let shape = null, k2 = 0;
                    if (move < 0.5) {
                        shape = shapes[V.n];
                        k2 = ease(clamp((s - BEINGS_AT - m.v * 140 - m.late * 250) / FORM)) * (1 - ease(clamp((s - TENSE_AT - m.late * 300) / 600)) * (dominant ? 1 : 0));
                    } else if (V.toN != null) {
                        shape = shapes[V.toN];
                        k2 = ease(clamp((s - REFORM_AT - m.late * 250) / FORM));
                    }
                    if (shape?.length && k2 > 0) {
                        const [px0, py0] = shape[Math.floor(m.pick * shape.length)];
                        const f = Math.min(1, (L.gap * 0.98) / shape.width) * (1 + 0.15 * open);
                        const tx = ax + px0 * f, ty = ay + 14 + py0 * f;
                        x += (tx - x) * k2; y += (ty - y) * k2;
                        size = size + (2.3 + 0.9 * m.r - size) * k2;
                    }
                    if (open > 0) size *= 1 + 0.25 * open * (0.8 + 0.2 * Math.sin(t * 5 + m.r * 6));
                }
            }
            // back into his heart
            const k3 = back(m);
            if (k3 > 0) { x += (hx - x) * k3; y += (hy - y) * k3; alpha *= 1 - k3 * k3; size *= 1 - 0.5 * k3; }
            data.positions[i * 3] = x; data.positions[i * 3 + 1] = y;
            data.sizes[i] = size; data.alphas[i] = alpha;
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    field = startStardust(canvas.value, {
        groups: [{ look: 'soft', dynamic: { count: motes.length, update }, drift: 1.5, jitter: 0.4, twinkle: 0.2, reach: 0, parallax: 0 }],
    });
}

onMounted(() => {
    const { crown } = props.at();
    veil.value = { left: `${crown.x}px`, top: `${crown.y - 110}px`, '--hold': `${GO_AT}ms` };
    startMotes();
    begun = performance.now();
    play('sprout');
    // each note sounds as its atom lands, from the root up
    voices.forEach((v, i) => after(NOTE(i), () => { play('garden', { midi: v.midi, level: 0.9 }); field?.boost(0, 0.35); }));
    if (dominant) {
        after(RESOLVE_AT, () => play('resolve'));
        after(MOVE_AT, () => field?.boost(0, 0.8));
    } else after(OPEN_AT, () => { play('converge'); field?.boost(0, 0.8); });
    after(END, () => emit('done'));
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); field?.destroy(); });
</script>

<template>
    <div class="chord-bloom" aria-hidden="true">
        <div class="dusk" :style="veil"></div>
        <canvas ref="canvas"></canvas>
    </div>
</template>

<style scoped>
.chord-bloom {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
}
.chord-bloom canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.dusk {
    position: absolute;
    width: 640px;
    height: 460px;
    transform: translate(-50%, -50%);
    background: radial-gradient(closest-side, rgba(13, 35, 51, 0.58), rgba(13, 35, 51, 0.3) 50%, rgba(13, 35, 51, 0));
    opacity: 0;
    animation: dusk-in 1.4s ease-out 0.4s forwards, dusk-out 1.2s ease-in var(--hold) forwards;
}
@keyframes dusk-in { to { opacity: 1; } }
@keyframes dusk-out { from { opacity: 1; } to { opacity: 0; } }
</style>
