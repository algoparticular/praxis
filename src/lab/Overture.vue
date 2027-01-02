<script setup>
// The overture of Sid's world: on the first visit (memory.learned.overture, LabSid.vue), before the world, some 29 s.
// It begins as the landing's way in does (LandingIntro.vue): the dark, one particle of light breathing, rings of its
// light calling a touch, and "¿Dónde terminas tú y empieza el mundo?". No buttons: a touch on it (anywhere) is also what lets
// the browser sound, so the sound comes on with it (it can be turned off in the header). Then, all in particles
// (three.js, useStardust.js: `dynamic` groups whose every mote is placed here each frame) under a few words and seven
// lights (animated with Motion):
// - the particle gathers itself and bursts (`sprout`, the chord climbing an octave, as the landing's): the stars are
//   thrown out of it to their places and its motes fly out on every side, slowing, a universe opening;
// - out in it, the motes gather into seven nuclei, each a little cloud that wanders through the dark towards its place,
//   and as it goes it becomes a more and more complex atom: shells open round its nucleus one after another, the motes
//   on each turning on its own tilted orbit, and it takes on its chakra's colour; some motes stay out as the universe's
//   dust: "Cada partícula, una nota.";
// - they arrive one after another, rising as a scale: as each lands its note sounds and its light pops with its name;
// - each atom becomes its being, drawn in dots, and its line comes in crisp over them (all its pieces put together,
//   figure() in score.js; Particular is Sid whole, sid/figure.js; Huit as Juan drew him, 5/12/2026): "Cada nota, un ser.";
// - the beings of the chord of the zone he starts in flare and the chord sounds, the others dim: "Juntas, un mundo.";
//   and every mote rains down into the world as the veil lifts.
// Once it has burst, a touch lets a ring of light go where it lands and sounds the next note of the scale (2 January
// 2027: people kept pressing the screen, and a "Saltar" that came up under any touch was hit by the next one, so the
// overture was cut without meaning to; pressing now has its answer). "Saltar" is a small quiet mark in a corner, there
// once the seven notes have landed, and Escape skips too (tried with a person, 29/12/2026, who also found it too fast:
// each line now stays at least some 5 s). Without WebGL, or with reduced motion, the lights fly out of
// the middle and the beings are their lines in CSS.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { animate, stagger } from 'motion';
import { play, soundOn, toggleSound, vibrate } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { hasWebGL } from '../composables/useLayerStage.js';
import { BEINGS, chordInfo, figure, OVERTURE } from './score.js';
import { lineUrl } from './sidWorld.js';
import SidFigure from './sid/SidFigure.vue';
import { SID_FIGURE } from './sid/figure.js';
import { loadShape, SID_H } from './beingShapes.js';

const props = defineProps({ chord: { type: Function, required: true } });
const emit = defineEmits(['done']);

const still = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
const gl = !still && hasWebGL();
const phase = ref('wait');              // wait, bang, seven, beings, chord, out
const calling = ref(false);             // (rings of its light calling a touch, as the landing's)
const line = ref(0);
const inChord = ref(new Set());
const landed = ref(new Set());          // (the lights whose atom has arrived)
const root = ref(null), canvas = ref(null), dotEl = ref(null);
const startedAt = performance.now();
const timers = [];
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
let finished = false, field = null, callTimer = 0;

// The timeline, ms from the burst: the universe opens, the atoms gather and wander to their notes, arriving as a scale
const OPEN = 2600, GATHER = 1500, WORDS1 = 4300;
const NOTE = (n) => 5400 + n * 800;
const HOLD_SPLIT = NOTE(6) + 500;     // (the colours apart until the scale stands, a moment after its last note)
const BEINGS_AT = NOTE(6) + 1300, CHORD_AT = BEINGS_AT + 5600, VIBRATION_AT = CHORD_AT + 5000, OUT_AT = VIBRATION_AT + 4800, END = OUT_AT + 1900;
const T = { begun: null, from: { x: 0, y: 0 }, chord: new Set(), split: false };

// where each light stands: a scale rising from left to right (fractions of the screen)
const SPOT = BEINGS.map((b, i) => ({ x: 0.12 + i * (0.76 / 6), y: 0.6 - i * 0.032 }));
const spot = (i) => ({ '--x': `${SPOT[i].x * 100}%`, '--y': `${SPOT[i].y * 100}%`, '--i': i });
// (without WebGL) a being's pieces as CSS: each its line as a mask, in its colour, where it goes in the drawing
const figOf = Object.fromEntries(BEINGS.map((b) => [b.id, figure(b)]));
// (as big as its dots are drawn, so the line lands on them: BEING_H tall, narrower where a phone has no room)
const vw = ref(typeof window !== 'undefined' ? window.innerWidth : 390);
const onResize = () => { vw.value = window.innerWidth; };
function sidBox() {
    const k = BEING_H / SID_H, wide = SID_FIGURE.box[2] * k, f = Math.min(1, (vw.value * 0.76 / 6 * 1.05) / ((SID_FIGURE.box[2] - 80) * k));
    return { width: `${wide * f}px`, height: `${(SID_FIGURE.box[3]) * BEING_H / SID_H * f}px`, bottom: `${16 - 20 * BEING_H / SID_H * f}px` };
}
function beingBox(b) {
    const fig = figOf[b.id], wide = fig.w * BEING_H / fig.h, f = Math.min(1, (vw.value * 0.76 / 6 * 1.05) / wide);
    return { width: `${wide * f}px`, height: `${BEING_H * f}px` };
}
const partStyle = (p) => ({ left: `${p.left * 100}%`, top: `${p.top * 100}%`, width: `${p.width * 100}%`, height: `${p.height * 100}%`, '--line': `url(${lineUrl(p.name)})` });

// ---- the motes ----
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k) => Math.max(0, Math.min(1, k));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const CREAM = [1, 0.96, 0.86];
const TINTS = BEINGS.map((b) => rgb(b.colour));
// each being's shape, as points round (0, 0) at the middle of its feet, in px of a being BEING_H tall
const BEING_H = 92;
const shapes = BEINGS.map(() => null);
function loadShapes() {
    BEINGS.forEach((b, n) => loadShape(b, BEING_H).then((points) => { if (points) shapes[n] = points; }));
}


// ---- the motes ----
// where each atom is born, out in the dark (fractions of the screen), and the bend of its way to its place
const BIRTH = BEINGS.map((b, n) => {
    const a = (n / 7) * Math.PI * 2 + 0.6 + Math.random() * 0.5, r = 0.22 + Math.random() * 0.14;
    return { x: 0.5 + Math.cos(a) * r, y: 0.46 + Math.sin(a) * r * 1.1, bend: (Math.random() - 0.5) * 0.5 };
});
// an atom's shells: how far out, how fast they turn and how they lean (each atom its own)
const SHELLS = BEINGS.map(() => [1, 2, 3].map((j) => ({ r: 5 + 7 * j, w: (2.4 / j) * (Math.random() < 0.5 ? 1 : -1), tilt: Math.random() * Math.PI, flat: 0.28 + Math.random() * 0.25 })));
function atomAt(n, s, w, h) {
    // from where it was born to its place on the scale, on a curve, slowing as it arrives
    const u = ease(clamp((s - GATHER) / (NOTE(n) - GATHER)));
    const b = BIRTH[n], sx = SPOT[n].x, sy = SPOT[n].y;
    const mx = (b.x + sx) / 2 + b.bend * (sy - b.y), my = (b.y + sy) / 2 - b.bend * (sx - b.x);
    const q = 1 - u;
    return { x: (q * q * b.x + 2 * q * u * mx + u * u * sx) * w, y: (q * q * b.y + 2 * q * u * my + u * u * sy) * h, u };
}

function startMotes() {
    const phone = window.innerWidth < 600, count = phone ? 2100 : 2800;
    const motes = Array.from({ length: count }, (_, i) => {
        const r = Math.random();
        return {
            n: i % 7, r,
            // (thrown out of the particle: which way, how far, how fast it slows)
            dir: Math.random() * Math.PI * 2, far: 0.12 + 0.88 * Math.random() ** 0.8, swirl: (Math.random() - 0.5) * 0.6,
            // (one in six stays out as the universe's dust)
            dust: Math.random() < 0.16,
            // (in its atom: the nucleus or one of its three shells, and where on it)
            shell: r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.78 ? 2 : 3, a: Math.random() * Math.PI * 2, core: Math.sqrt(Math.random()),
            size: 1.4 + Math.random() ** 2 * 3.4, pick: Math.random(), late: Math.random(),
        };
    });
    const update = (t, data) => {
        const w = canvas.value?.clientWidth || window.innerWidth, h = canvas.value?.clientHeight || window.innerHeight;
        const s = T.begun == null ? -1 : performance.now() - T.begun;      // (ms since the burst)
        const diag = Math.hypot(w, h) * 0.55, ox = T.from.x, oy = T.from.y;
        // the one visual gesture of the overture (chromatic aberration: colours apart, out of tune; in focus, in tune): the
        // colours are thrown apart by the burst and stay apart while the atoms wander, coming into focus a little with
        // each note that finds its place (a flicker as it lands), sharp once the scale stands in a row
        if (s >= 0 && s < HOLD_SPLIT) {
            const left = 1 - clamp((s - NOTE(0) + 300) / (NOTE(6) - NOTE(0) + 300));
            const landing = BEINGS.reduce((most, b, n) => { const d = s - NOTE(n); return d > 0 ? Math.max(most, Math.exp(-d / 280)) : most; }, 0);
            const amount = 22 * Math.exp(-s / 1100) + 10 * ease(left) * clamp(s / 900) + 4 * landing * left
                - 10 * clamp((s - NOTE(6)) / (HOLD_SPLIT - NOTE(6)));
            field?.aberrate(Math.max(0, amount), w / 2, h * 0.46);
        } else if (s >= HOLD_SPLIT && !T.split) { T.split = true; field?.aberrate(0, w / 2, h * 0.46); }
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i], n = m.n;
            if (s < 0) { data.alphas[i] = 0; data.positions[i * 3] = ox; data.positions[i * 3 + 1] = oy; continue; }
            // thrown out of the particle, slowing, the universe opening and turning a little
            const k0 = 1 - (1 - clamp(s / OPEN)) ** 3;
            const ang = m.dir + m.swirl * k0 + t * 0.02 * m.swirl;
            let x = ox + Math.cos(ang) * m.far * diag * k0, y = oy + Math.sin(ang) * m.far * diag * k0;
            let tint = CREAM, alpha = Math.min(1, s / 200) * 0.9, size = m.size * (1 - 0.3 * k0);
            if (m.dust) {
                // (the dust stays out, drifting, and fades as the beings come)
                alpha *= 0.6 * (1 - clamp((s - BEINGS_AT) / 2000));
            } else {
                // gathered into its atom, which wanders to its place, more complex as it goes
                const g = ease(clamp((s - GATHER - m.late * 1800) / 1700));
                if (g > 0) {
                    const A = atomAt(n, s, w, h), u = A.u;
                    let px, py;
                    const sh = m.shell, S = sh ? SHELLS[n][sh - 1] : null;
                    // (a shell opens once the atom is that far along its way; until then its motes are in the nucleus)
                    const open = sh ? ease(clamp((u - (sh - 1) * 0.28) / 0.25)) : 0;
                    const nr = (2 + 4 * u) * m.core;
                    const na = m.a + t * 0.8;
                    px = Math.cos(na) * nr; py = Math.sin(na) * nr;
                    if (S && open > 0) {
                        const oa = m.a + t * S.w, rx = Math.cos(oa) * S.r, ry = Math.sin(oa) * S.r * S.flat;
                        const c = Math.cos(S.tilt), sn = Math.sin(S.tilt);
                        px += (rx * c - ry * sn - px) * open; py += (rx * sn + ry * c - py) * open;
                    }
                    x += (A.x + px - x) * g; y += (A.y + py - y) * g;
                    size = size + (2.2 + (sh ? 0.8 : 2.2) * m.r - size) * g;
                    const c = TINTS[n], k = g * Math.min(1, 0.3 + u);
                    tint = [CREAM[0] + (c[0] - CREAM[0]) * k, CREAM[1] + (c[1] - CREAM[1]) * k, CREAM[2] + (c[2] - CREAM[2]) * k];
                    alpha = 1;
                    // and then into its being, drawn in dots
                    const shape = shapes[n];
                    const k2 = shape?.length ? ease(clamp((s - BEINGS_AT - n * 150 - m.late * 300) / 1300)) : 0;
                    if (k2 > 0) {
                        const [bx0, by0] = shape[Math.floor(m.pick * shape.length)];
                        const f = Math.min(1, (w * 0.76 / 6 * 1.05) / shape.width);   // (as beingBox)
                        const bx = SPOT[n].x * w + bx0 * f, by = SPOT[n].y * h - 16 + by0 * f;
                        x += (bx - x) * k2; y += (by - y) * k2;
                        size = size + (2 + 0.8 * m.r - size) * k2;
                        alpha = 0.85 + 0.15 * k2;
                        // (once its line has come in over them, they stay as its sparkle)
                        if (shape.line) alpha *= 1 - 0.45 * clamp((s - BEINGS_AT - 1300 - n * 150) / 900);
                    }
                }
            }
            // the chord: its beings flare, the others dim
            const kc = clamp((s - CHORD_AT) / 800);
            if (kc > 0) {
                if (T.chord.has(n) && !m.dust) size *= 1 + 0.35 * kc * (0.8 + 0.2 * Math.sin(t * 5 + m.r * 6));
                else alpha *= 1 - 0.8 * kc;
            }
            // and every mote rains down into the world
            const k3 = ease(clamp((s - OUT_AT - m.late * 900) / 1700));
            if (k3 > 0) { y += k3 * h * (0.55 + m.r * 0.3); alpha *= 1 - k3; }
            data.positions[i * 3] = x; data.positions[i * 3 + 1] = y;
            data.sizes[i] = size; data.alphas[i] = alpha;
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    // the stars: none before the burst, then thrown out of the particle to their places (as the landing's sky is born)
    const starCount = phone ? 130 : 190;
    const stars = Array.from({ length: starCount }, () => ({ x: Math.random(), y: Math.random(), late: Math.random() * 700, size: 0.8 + Math.random() ** 2 * 1.8, tw: Math.random() * 6 }));
    const sky = (t, data) => {
        const w = canvas.value?.clientWidth || window.innerWidth, h = canvas.value?.clientHeight || window.innerHeight;
        const s = T.begun == null ? -1 : performance.now() - T.begun;
        for (let i = 0; i < stars.length; i++) {
            const st = stars[i], k = s < 0 ? 0 : 1 - (1 - clamp((s - st.late) / 1800)) ** 3;
            data.positions[i * 3] = T.from.x + (st.x * w - T.from.x) * k;
            data.positions[i * 3 + 1] = T.from.y + (st.y * h - T.from.y) * k;
            data.sizes[i] = st.size; data.alphas[i] = s < 0 ? 0 : Math.min(1, k * 1.5) * (0.6 + 0.4 * Math.sin(t * 1.3 + st.tw));
            data.tints[i * 3] = 1; data.tints[i * 3 + 1] = 0.96; data.tints[i * 3 + 2] = 0.86;
        }
    };
    field = startStardust(canvas.value, {
        waves: true,
        groups: [
            { look: 'hard', dynamic: { count: stars.length, update: sky }, drift: 2, twinkle: 0, reach: 0, parallax: 0 },
            { look: 'soft', dynamic: { count: motes.length, update }, drift: 2, jitter: 0.5, twinkle: 0.25, reach: 90, push: 18, parallax: 0 },
        ],
    });
}

// ---- the words and the lights (Motion) ----
function wordsIn(el, done) {
    if (still) { done(); return; }
    animate(el.querySelectorAll('.w'), { opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)'], transform: ['translateY(10px)', 'none'] },
        { duration: 1.2, delay: stagger(0.28, { start: phase.value === 'wait' ? 1 : 0 }), easing: [0.2, 0.7, 0.2, 1] }).finished.then(done);
}
function wordsOut(el, done) {
    if (still) { done(); return; }
    animate(el, { opacity: [1, 0], filter: ['blur(0px)', 'blur(6px)'] }, { duration: 0.5, easing: 'ease-in' }).finished.then(done);
}
const words = (text) => text.split(' ');
const lightEls = [];
function pop(n, scale = 1.9) {
    const el = lightEls[n];
    if (!el || still) return;
    animate(el.querySelector('.ov-dot'), { transform: ['scale(0.2)', `scale(${scale})`, 'scale(1)'] }, { duration: 0.8, easing: [0.3, 1.4, 0.4, 1] });
    animate(el.querySelector('.ov-note'), { opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 0.7, easing: 'ease-out' });
}

// A touch on the particle (anywhere): the sound comes on with it, the particle gathers itself and bursts
function open() {
    if (phase.value !== 'wait') return;
    phase.value = 'bang'; calling.value = false; line.value = -1;
    clearTimeout(callTimer);
    vibrate(14);
    // (as the landing: the touch is the gesture the browser needs, so it is asked for here, in the touch itself)
    const ring = () => play('sprout');
    const sound = soundOn.value ? Promise.resolve(true) : toggleSound();
    const box = dotEl.value?.getBoundingClientRect(), rootBox = root.value?.getBoundingClientRect();
    T.from = box && rootBox ? { x: box.left + box.width / 2 - rootBox.left, y: box.top + box.height / 2 - rootBox.top } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    at(still ? 0 : 160, () => {
        T.begun = performance.now(); sound.then((on) => on && ring());
        // (the burst: a shock of rings out of the particle, with the colours it throws apart, update())
        field?.ripple(T.from.x, T.from.y, { colour: 0xFFF6C0, strength: 1.6, speed: 620, length: 46, life: 2.6 });
    });
    at(160 + WORDS1, () => { phase.value = 'seven'; line.value = 1; });
    // each note sounds as its atom lands
    BEINGS.forEach((b, n) => at(160 + NOTE(n), () => {
        landed.value = new Set([...landed.value, b.id]);
        play('garden', { midi: b.midi, level: 0.9 });
        nextTick(() => pop(n));
    }));
    at(160 + HOLD_SPLIT, () => { skip.value = true; });
    at(160 + BEINGS_AT, () => { phase.value = 'beings'; line.value = 2; });
    at(160 + CHORD_AT, () => {
        const info = chordInfo(props.chord());
        inChord.value = new Set(info.notes.map((n) => n.being.id));
        T.chord = new Set(info.notes.map((n) => BEINGS.indexOf(n.being)));
        phase.value = 'chord'; line.value = 3;
        play('star'); field?.boost(0, 0.9); field?.boost(1, 0.5);
        info.notes.forEach((n, i) => at(400 + i * 260, () => { play('garden', { midi: n.midi, level: 0.8 }); pop(BEINGS.indexOf(n.being), 2.4); }));
    });
    // the last words, the first question's answer: we are all vibration
    at(160 + VIBRATION_AT, () => { line.value = 4; });
    at(160 + OUT_AT, () => { phase.value = 'out'; });
    at(160 + END, () => finish(false));
}
function finish(skipped) {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout); clearTimeout(callTimer);
    emit('done', { skipped, sound: soundOn.value, seconds: Math.round((performance.now() - startedAt) / 100) / 10 });
}
// before it bursts a touch opens it; after, a touch lets a ring of light go where it lands and sounds the scale's next
// note, and the way to skip is a quiet mark in a corner, once the seven notes have landed
const skip = ref(false);
let tapN = 0, tapAt = 0;
function tapRing(e) {
    if (!T.begun || phase.value === 'out') return;
    const now = performance.now();
    if (now - tapAt < 140) return;          // (a hand drumming on the glass is not a hundred notes)
    tapAt = now;
    const b = BEINGS[tapN % BEINGS.length];
    tapN += 1;
    const box = root.value?.getBoundingClientRect();
    const x = e.clientX - (box?.left ?? 0), y = e.clientY - (box?.top ?? 0);
    field?.ripple(x, y, { colour: parseInt(b.colour.slice(1), 16), strength: 0.9, speed: 420, length: 32, life: 1.8 });
    play('garden', { midi: b.midi, level: 0.5 });
    vibrate(6);
}
function skipRest() { finish(true); }
function touch(e) { if (phase.value === 'wait') open(); else tapRing(e); }
function onKey(e) {
    if (phase.value === 'wait' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); }
    else if (e.key === 'Escape') { if (phase.value === 'wait') open(); finish(true); }
}
onMounted(() => {
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    callTimer = setTimeout(() => { if (phase.value === 'wait') calling.value = true; }, 3200);
    if (gl) { loadShapes(); startMotes(); }
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); clearTimeout(callTimer); field?.destroy(); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); });
</script>

<template>
    <div ref="root" class="overture" :class="[phase, { gl, calling }]" role="dialog" :aria-label="OVERTURE.lines[0][$i18n.locale === 'en' ? 'en' : 'es']" @pointerdown="touch">
        <canvas v-if="gl" ref="canvas" class="ov-motes" aria-hidden="true"></canvas>
        <!-- the particle, as the landing's: breathing, calling a touch with rings of its light -->
        <button class="ov-particle" :aria-label="$i18n.locale === 'en' ? 'Enter' : 'Entrar'" @click.stop="open">
            <span class="ring"></span>
            <span class="ring two"></span>
            <span ref="dotEl" class="dot"></span>
        </button>
        <Transition appear :css="false" mode="out-in" @enter="wordsIn" @leave="wordsOut">
            <p v-if="line >= 0 && phase !== 'out'" :key="line" class="ov-words" :class="{ under: line === 0 }"><span v-for="(w, k) in words($i18n.locale === 'en' ? OVERTURE.lines[line].en : OVERTURE.lines[line].es)" :key="k" class="w">{{ w }}</span></p>
        </Transition>
        <div v-for="(b, i) in BEINGS" :key="b.id" :ref="(el) => { lightEls[i] = el; }" class="ov-light" :class="{ chord: inChord.has(b.id), landed: landed.has(b.id) }" :style="{ ...spot(i), '--c': b.colour }" aria-hidden="true">
            <span v-if="figOf[b.id]" class="ov-being" :style="beingBox(b)"><span v-for="p in figOf[b.id].parts" :key="p.name" class="part" :style="partStyle(p)"></span></span>
            <span v-else-if="b.sid" class="ov-being" :style="sidBox()"><SidFigure :colour="b.colour" /></span>
            <span class="ov-dot"></span>
            <span class="ov-note">{{ $i18n.locale === 'en' ? b.en.note : b.es.note }}</span>
        </div>
        <Transition name="ov-skip">
            <button v-if="skip && phase !== 'out'" class="ov-skip" @pointerdown.stop @click.stop="skipRest">{{ $i18n.locale === 'en' ? 'Skip' : 'Saltar' }}</button>
        </Transition>
    </div>
</template>

<style scoped>
.overture {
    position: absolute;
    inset: 0;
    z-index: 21;
    overflow: hidden;
    background: #0d2333;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 1.9s ease-in;
}
.overture.out { opacity: 0; pointer-events: none; }
.ov-motes {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
}
.ov-words {
    position: absolute;
    left: 16px;
    right: 16px;
    top: 24%;
    margin: 0;
    text-align: center;
    font-family: Caveat, cursive;
    font-size: clamp(28px, 7.4vw, 36px);
    line-height: 1.2;
    color: #F7F8F1;
    text-shadow: 0 0 14px rgba(247, 248, 241, 0.35);
    pointer-events: none;
}
/* (the first words, under the particle, as the landing's) */
.ov-words.under { top: calc(58% + 72px); }
.ov-words .w { display: inline-block; margin: 0 0.13em; }

/* The particle, as the landing's (LandingIntro.vue): under the middle of the screen, breathing */
.ov-particle, .ov-particle:hover, .ov-particle:focus {
    position: absolute;
    left: 50%;
    top: 58%;
    width: 96px;
    height: 96px;
    margin: -48px 0 0 -48px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    box-shadow: none;
    cursor: pointer;
}
.ov-particle:focus-visible { outline: 1px dashed rgba(247, 248, 241, 0.5); outline-offset: 10px; }
.ov-particle .dot {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 12px;
    height: 12px;
    margin: -6px 0 0 -6px;
    border-radius: 50%;
    background: #FFFBE0;
    box-shadow: 0 0 10px 3px rgba(255, 246, 192, 0.9), 0 0 36px 10px rgba(230, 233, 115, 0.45), 0 0 90px 30px rgba(230, 233, 115, 0.12);
    animation: ov-breathe 4s ease-in-out infinite, ov-arrive 2.4s ease-out backwards;   /* (no filter left once in: it cut its glow into a box) */
}
@keyframes ov-breathe { 0%, 100% { transform: scale(0.85); } 45% { transform: scale(1.25); } }
@keyframes ov-arrive { from { opacity: 0; filter: blur(6px); } to { opacity: 1; filter: blur(0); } }
/* calling a touch, with no words: rings of its light go out of it */
.ov-particle .ring {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 96px;
    height: 96px;
    margin: -48px 0 0 -48px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 246, 192, 0.7);
    box-sizing: border-box;      /* (its border inside its 96 px, so it rings round the particle's very middle) */
    opacity: 0;
    transform: scale(0.15);
}
.calling .ov-particle .ring { animation: ov-call 2.6s ease-out infinite; }
.calling .ov-particle .ring.two { animation-delay: 0.5s; }
@keyframes ov-call { 0% { opacity: 0; transform: scale(0.15); } 15% { opacity: 0.8; } 70%, 100% { opacity: 0; transform: scale(1.6); } }
/* the burst: it gathers itself, small and bright, swells and is gone (its motes and the stars take over) */
.overture:not(.wait) .ov-particle { pointer-events: none; }
.overture:not(.wait) .ov-particle .dot { animation: ov-burst 700ms cubic-bezier(0.4, 0, 0.2, 1) forwards; }
.overture:not(.wait) .ov-particle .ring { animation: none; opacity: 0; }
@keyframes ov-burst {
    0% { transform: scale(1); }
    22% { transform: scale(0.45); filter: brightness(1.6); }
    40% { transform: scale(3.2); opacity: 1; }
    100% { transform: scale(0.4); opacity: 0; }
}

/* the way to skip the rest: a small quiet mark in a corner, there once the seven notes have landed (a touch anywhere else
   sends a ring of light and a note, so the mark is not under a finger that is only pressing) */
.ov-skip, .ov-skip:hover, .ov-skip:focus {
    position: absolute;
    right: 14px;
    bottom: calc(14px + env(safe-area-inset-bottom));
    width: auto;
    height: 40px;
    margin: 0;
    padding: 0 14px;
    border: none;
    border-radius: 20px;
    background: transparent;
    box-shadow: none;
    color: rgba(247, 248, 241, 0.5);
    font-family: Nunito, helvetica, sans-serif;
    font-size: 14px;
    cursor: pointer;
}
.ov-skip:hover { color: rgba(247, 248, 241, 0.85); }
.ov-skip:focus-visible { outline: 2px solid #E6E973; outline-offset: 4px; }
.ov-skip-enter-active, .ov-skip-leave-active { transition: opacity 0.35s ease-out; }
.ov-skip-enter-from, .ov-skip-leave-to { opacity: 0; }

/* the seven lights, each where its stream lands (with WebGL they appear as it lands; without, they fly from the middle) */
.ov-light {
    position: absolute;
    left: var(--x);
    top: var(--y);
    width: 0;
    height: 0;
    opacity: 0;
    transition: opacity 0.4s ease-out, transform 1.2s ease-out;
}
.ov-light.landed { opacity: 1; }
.overture:not(.gl) .ov-light { left: 50%; top: 50%; transition: left 0.9s cubic-bezier(.3,.1,.3,1), top 0.9s cubic-bezier(.3,.1,.3,1), opacity 0.6s ease-out, transform 1.2s ease-out; }
.overture:not(.gl).seven .ov-light, .overture:not(.gl).beings .ov-light, .overture:not(.gl).chord .ov-light { left: var(--x); top: var(--y); opacity: 1; }
.overture:not(.gl).seven .ov-light { transition-delay: calc(0.3s + var(--i) * 0.55s); }
.chord .ov-light:not(.chord) { opacity: 0.22; }
.chord .ov-light.chord { transform: scale(1.25); }
.out .ov-light { opacity: 0; transition-duration: 1.2s; }
.ov-dot {
    position: absolute;
    left: -6px;
    top: -6px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: radial-gradient(circle, #FFF8E6 0 28%, var(--c) 62%);
    box-shadow: 0 0 12px 4px color-mix(in srgb, var(--c) 70%, transparent), 0 0 30px 10px color-mix(in srgb, var(--c) 25%, transparent);
}
.chord .ov-light.chord .ov-dot { animation: ov-glow 1.6s ease-in-out infinite alternate; }
@keyframes ov-glow { to { box-shadow: 0 0 18px 7px color-mix(in srgb, var(--c) 90%, transparent), 0 0 46px 18px color-mix(in srgb, var(--c) 35%, transparent); } }
.ov-note {
    position: absolute;
    left: -30px;
    width: 60px;
    top: 14px;
    text-align: center;
    font-family: Caveat, cursive;
    font-size: 22px;
    color: #F7F8F1;
    text-shadow: 0 0 10px color-mix(in srgb, var(--c) 80%, transparent);
}
/* (without WebGL) its being, over its light: its line drawn in its colour (Sid's own head for Particular) */
.ov-being, .ov-head {
    position: absolute;
    left: -22px;
    bottom: 14px;
    width: 44px;
    height: 56px;
    opacity: 0;
    transition: opacity 1.2s ease-out;
}
.ov-being {
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 60%, transparent));
}
.ov-being .part {
    position: absolute;
    background: var(--c);
    -webkit-mask: var(--line) center / 100% 100% no-repeat;
    mask: var(--line) center / 100% 100% no-repeat;
}
.ov-head { height: 40px; }
.beings .ov-being, .beings .ov-head, .chord .ov-being, .chord .ov-head { opacity: 0.95; transition-delay: calc(var(--i) * 0.18s); }
.chord .ov-light:not(.chord) .ov-being, .chord .ov-light:not(.chord) .ov-head { transition-delay: 0s; }
/* (with the motes: its line comes in over the dots once they have drawn it) */
.gl.beings .ov-being { opacity: 0.9; transition: opacity 1.4s ease-out; transition-delay: calc(1.3s + var(--i) * 0.15s); }
.gl.chord .ov-being { opacity: 0.9; }


@media (prefers-reduced-motion: reduce) {
    .ov-particle .dot, .calling .ov-particle .ring, .chord .ov-light.chord .ov-dot { animation: none; }
    .ov-particle .ring { display: none; }
    .overture:not(.wait) .ov-particle .dot { animation: none; opacity: 0; }
    .ov-light, .ov-being { transition-duration: 0.01s !important; transition-delay: 0s !important; }
}
</style>
