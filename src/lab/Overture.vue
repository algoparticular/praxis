<script setup>
// The overture of Sid's world: on the first visit (memory.learned.overture, LabSid.vue), before the world, some 16 s,
// a touch skips it. Where one has arrived, told as the world sounds (score.js, docs/mundo.md), all in particles (three.js,
// useStardust.js: a `dynamic` group whose every mote is placed here each frame) under a few words and seven lights
// (animated with Motion):
// - asked first whether to listen (a touch is also what lets the browser sound): "Este mundo suena."; meanwhile a
//   particle breathes, a cloud of motes turning round a warm core;
// - a low Do and the cloud rings out: "Todo partió de una partícula.";
// - it opens into seven streams, one after another, rising as a scale: each flies on a curve to its place, turning
//   into its chakra's colour, and its note sounds as it lands, a light with its name: "Cada partícula, una nota.";
// - each stream draws its being in dots (its line, sampled from its picture, lineUrl in sidWorld.js; Particular is Sid's
//   head, from his traced silhouette; Huit, still undrawn, stays a cloud round his light): "Cada nota, un ser.";
// - the beings of the chord of the zone he starts in flare and the chord sounds, the others dim: "Juntas, un mundo.";
//   and every mote rains down into the world as the veil lifts.
// Without WebGL, or with reduced motion, the beings are their lines drawn in CSS instead.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { animate, stagger } from 'motion';
import { play, soundOn, toggleSound } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { hasWebGL } from '../composables/useLayerStage.js';
import { BEINGS, chordInfo, figure, OVERTURE } from './score.js';
import { lineUrl } from './sidWorld.js';
import SidHead from './house/SidHead.vue';
import sid from './sid/sid.json';
import { PIVOT, FRONT_EYES } from './sid/rig.js';

const props = defineProps({ chord: { type: Function, required: true } });
const emit = defineEmits(['done']);

const still = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
const gl = !still && hasWebGL();
const phase = ref('ask');               // ask, one, seven, beings, chord, out
const line = ref(-1);
const inChord = ref(new Set());
const landed = ref(new Set());          // (the lights whose stream has arrived)
const root = ref(null), canvas = ref(null);
const startedAt = performance.now();
const timers = [];
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
let finished = false, field = null;

// The timeline, ms from the first touch
const STEP = 550, FLY = 1100;
const SEVEN = 3000, NOTE = (n) => SEVEN + 300 + n * STEP;
const BEINGS_AT = NOTE(6) + FLY + 700, CHORD_AT = BEINGS_AT + 4400, OUT_AT = CHORD_AT + 3800, END = OUT_AT + 1900;
const T = { begun: null, chord: new Set() };

// where each light stands: a scale rising from left to right (fractions of the screen)
const SPOT = BEINGS.map((b, i) => ({ x: 0.12 + i * (0.76 / 6), y: 0.6 - i * 0.032 }));
const spot = (i) => ({ '--x': `${SPOT[i].x * 100}%`, '--y': `${SPOT[i].y * 100}%`, '--i': i });
// (without WebGL) a being's pieces as CSS: each its line as a mask, in its colour, where it goes in the drawing
const figOf = Object.fromEntries(BEINGS.map((b) => [b.id, figure(b)]));
// (as big as its dots are drawn, so the line lands on them: BEING_H tall, narrower where a phone has no room)
const vw = ref(typeof window !== 'undefined' ? window.innerWidth : 390);
const onResize = () => { vw.value = window.innerWidth; };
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
// (its pieces drawn where they go, figure() in score.js, and every pixel of their lines read)
function sample(fig, imgs) {
    const k = BEING_H / fig.h, h = BEING_H, w = Math.max(1, Math.round(fig.w * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    fig.parts.forEach((p, i) => g.drawImage(imgs[i], p.x * k, p.y * k, p.pw * k, p.ph * k));
    const px = g.getImageData(0, 0, w, h).data, out = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 110) out.push([x - w / 2, y - h]);
    return out;
}
function sidHead() {
    // his outline from the crown to the pinch of his neck (as SidHead.vue), and his two eyes
    const S = sid.silhouette, NECK = 372, ring = [];
    const rows = [];
    for (let i = 0; S.top + i * S.step <= NECK; i++) rows.push({ y: S.top + i * S.step, w: (S.right[i] - S.left[i]) / 2 });
    ring.push([0, S.crown[1]]);
    for (const r of rows) ring.push([r.w, r.y]);
    for (const r of [...rows].reverse()) ring.push([-r.w, r.y]);
    ring.push([0, S.crown[1]]);
    const k = (BEING_H * 0.8) / (NECK - S.crown[1]), out = [];
    for (let i = 1; i < ring.length; i++) {
        const [x0, y0] = ring[i - 1], [x1, y1] = ring[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) * k / 1.2));
        for (let j = 0; j < n; j++) out.push([(x0 + (x1 - x0) * j / n) * k, (y0 + (y1 - y0) * j / n - NECK) * k]);
    }
    for (const [ex, ey] of FRONT_EYES) for (let a = 0; a < 14; a++) {
        const r = Math.sqrt(Math.random()) * 9 * k;
        out.push([(ex - PIVOT.x) * k + Math.cos(a) * r, (ey - NECK) * k + Math.sin(a) * r]);
    }
    return out;
}
// (with how wide it is, so on a narrow screen it is drawn narrower and does not run into its neighbours)
function fitted(points) {
    let lo = Infinity, hi = -Infinity;
    for (const [x] of points) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
    return Object.assign(points, { width: hi - lo });
}
function loadShapes() {
    BEINGS.forEach((b, n) => {
        if (b.sid) { shapes[n] = fitted(sidHead()); return; }
        const fig = figure(b);
        if (!fig) return;
        Promise.all(fig.parts.map((p) => new Promise((ok, fail) => {
            const img = new Image();
            img.onload = () => ok(img); img.onerror = fail;
            img.src = lineUrl(p.name);
        }))).then((imgs) => { shapes[n] = Object.assign(fitted(sample(fig, imgs)), { line: true }); }).catch(() => {});
    });
}

function startMotes() {
    const phone = window.innerWidth < 600, count = phone ? 2100 : 2800;
    const motes = Array.from({ length: count }, (_, i) => {
        const a = Math.random() * Math.PI * 2;
        return {
            n: i % 7, r: Math.random(),
            core: { a, d: 4 + 30 * Math.random() ** 2, w: (0.3 + Math.random() * 0.6) * (Math.random() < 0.5 ? 1 : -1) },
            orbit: { a: Math.random() * Math.PI * 2, d: 6 + 22 * Math.random(), w: (0.5 + Math.random()) * (Math.random() < 0.5 ? 1 : -1) },
            bend: (Math.random() - 0.5) * 140, lift: 40 + Math.random() * 120,
            size: 1.4 + Math.random() ** 2 * 3.4, pick: Math.random(), late: Math.random() * 0.35,
        };
    });
    const update = (t, data) => {
        const w = canvas.value?.clientWidth || window.innerWidth, h = canvas.value?.clientHeight || window.innerHeight;
        const s = T.begun == null ? -1 : performance.now() - T.begun;      // (ms since the first touch)
        const cx = w / 2, cy = h / 2;
        // the particle: breathing, ringing out with the low Do
        const ring = s < 0 ? 0 : Math.max(0, Math.exp(-(s - 500) / 700) * (s > 500 ? 1 : 0));
        const breathe = 1 + 0.12 * Math.sin(t * 1.7);
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i], n = m.n;
            const ca = m.core.a + t * m.core.w, cd = m.core.d * breathe * (1 + ring * 2.2);
            let x = cx + Math.cos(ca) * cd, y = cy + Math.sin(ca) * cd * 0.9;
            let tint = CREAM, alpha = 0.85, size = m.size;
            // to its note: a curve up and over, turning into its colour
            const k1 = ease(clamp((s - NOTE(n) - m.late * 260) / FLY));
            if (k1 > 0) {
                const lx = SPOT[n].x * w, ly = SPOT[n].y * h;
                const oa = m.orbit.a + t * m.orbit.w * (n === 5 ? 0.6 : 1);
                const ox = lx + Math.cos(oa) * m.orbit.d, oy = ly + Math.sin(oa) * m.orbit.d * 0.7;
                const arc = Math.sin(Math.PI * k1);
                x = x + (ox - x) * k1 + arc * m.bend * 0.4;
                y = y + (oy - y) * k1 - arc * m.lift;
                const c = TINTS[n];
                tint = [CREAM[0] + (c[0] - CREAM[0]) * k1, CREAM[1] + (c[1] - CREAM[1]) * k1, CREAM[2] + (c[2] - CREAM[2]) * k1];
                // and then into its being, drawn in dots
                const shape = shapes[n];
                const k2 = shape?.length ? ease(clamp((s - BEINGS_AT - n * 150 - m.late * 300) / 1300)) : 0;
                if (k2 > 0) {
                    const [px, py] = shape[Math.floor(m.pick * shape.length)];
                    const f = Math.min(1, (w * 0.76 / 6 * 1.05) / shape.width);   // (as beingBox)
                    const bx = lx + px * f, by = ly - 16 + py * f;
                    x += (bx - x) * k2; y += (by - y) * k2;
                    // (once its line has come in over them, they stay as its sparkle)
                    if (shape.line) alpha *= 1 - 0.45 * clamp((s - BEINGS_AT - 1300 - n * 150) / 900);
                    size = m.size + (2 + 0.8 * m.r - m.size) * k2;
                    alpha = 0.85 + 0.15 * k2;
                }
            }
            // the chord: its beings flare, the others dim
            const kc = clamp((s - CHORD_AT) / 800);
            if (kc > 0) {
                if (T.chord.has(n)) { size *= 1 + 0.35 * kc * (0.8 + 0.2 * Math.sin(t * 5 + m.r * 6)); }
                else alpha *= 1 - 0.8 * kc;
            }
            // and every mote rains down into the world
            const k3 = ease(clamp((s - OUT_AT - m.late * 900) / 1700));
            if (k3 > 0) { y += k3 * h * (0.55 + m.r * 0.3); x += k3 * m.bend * 0.3; alpha *= 1 - k3; }
            data.positions[i * 3] = x; data.positions[i * 3 + 1] = y;
            data.sizes[i] = size; data.alphas[i] = alpha;
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    field = startStardust(canvas.value, {
        groups: [
            // the night's own stars, far and still
            { count: 170, look: 'hard', colors: [0xfff4d6, 0xf7f8f1, 0xffe9b0], size: [0.8, 2.4], twinkle: 0.7, drift: 3, reach: 0, parallax: 10 },
            // the motes of the particle
            { look: 'soft', dynamic: { count: motes.length, update }, drift: 2, jitter: 0.5, twinkle: 0.25, reach: 90, push: 18, parallax: 0 },
        ],
    });
}

// ---- the words and the lights (Motion) ----
function wordsIn(el, done) {
    if (still) { done(); return; }
    animate(el.querySelectorAll('.w'), { opacity: [0, 1], filter: ['blur(8px)', 'blur(0px)'], transform: ['translateY(10px)', 'none'] },
        { duration: 1, delay: stagger(0.13), easing: [0.2, 0.7, 0.2, 1] }).finished.then(done);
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

function begin(listen) {
    if (phase.value !== 'ask') return;
    if (listen !== soundOn.value) toggleSound();
    T.begun = performance.now();
    phase.value = 'one'; line.value = 0;
    at(500, () => { play('garden', { midi: 48, level: 1 }); field?.boost(1, 0.8); });
    at(SEVEN, () => { phase.value = 'seven'; line.value = 1; });
    // each note sounds as its stream lands
    BEINGS.forEach((b, n) => at(NOTE(n) + FLY * 0.8, () => {
        landed.value = new Set([...landed.value, b.id]);
        play('garden', { midi: b.midi, level: 0.9 });
        nextTick(() => pop(n));
    }));
    at(BEINGS_AT, () => { phase.value = 'beings'; line.value = 2; });
    at(CHORD_AT, () => {
        const info = chordInfo(props.chord());
        inChord.value = new Set(info.notes.map((n) => n.being.id));
        T.chord = new Set(info.notes.map((n) => BEINGS.indexOf(n.being)));
        phase.value = 'chord'; line.value = 3;
        play('star'); field?.boost(0, 0.9); field?.boost(1, 0.5);
        info.notes.forEach((n, i) => at(400 + i * 260, () => { play('garden', { midi: n.midi, level: 0.8 }); pop(BEINGS.indexOf(n.being), 2.4); }));
    });
    at(OUT_AT, () => { phase.value = 'out'; });
    at(END, () => finish(false));
}
function finish(skipped) {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    emit('done', { skipped, sound: soundOn.value, seconds: Math.round((performance.now() - startedAt) / 100) / 10 });
}
// a touch once it has started skips it
function skip() { if (phase.value !== 'ask') finish(true); }
function onKey(e) { if (e.key === 'Escape') { if (phase.value === 'ask') begin(soundOn.value); finish(true); } }
onMounted(() => {
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    if (gl) { loadShapes(); startMotes(); }
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); field?.destroy(); window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); });
</script>

<template>
    <div ref="root" class="overture" :class="[phase, { gl }]" role="dialog" :aria-label="OVERTURE.ask[$i18n.locale === 'en' ? 'en' : 'es']" @click="skip">
        <canvas v-if="gl" ref="canvas" class="ov-motes" aria-hidden="true"></canvas>
        <Transition appear :css="false" mode="out-in" @enter="wordsIn" @leave="wordsOut">
            <p v-if="phase === 'ask'" key="ask" class="ov-words"><span v-for="(w, k) in words($i18n.locale === 'en' ? OVERTURE.ask.en : OVERTURE.ask.es)" :key="k" class="w">{{ w }}</span></p>
            <p v-else-if="line >= 0 && phase !== 'out'" :key="line" class="ov-words"><span v-for="(w, k) in words($i18n.locale === 'en' ? OVERTURE.lines[line].en : OVERTURE.lines[line].es)" :key="k" class="w">{{ w }}</span></p>
        </Transition>
        <span v-if="!gl" class="ov-particle" aria-hidden="true"></span>
        <div v-for="(b, i) in BEINGS" :key="b.id" :ref="(el) => { lightEls[i] = el; }" class="ov-light" :class="{ chord: inChord.has(b.id), landed: landed.has(b.id) }" :style="{ ...spot(i), '--c': b.colour }" aria-hidden="true">
            <span v-if="figOf[b.id]" class="ov-being" :style="beingBox(b)"><span v-for="p in figOf[b.id].parts" :key="p.name" class="part" :style="partStyle(p)"></span></span>
            <SidHead v-else-if="b.sid && !gl" class="ov-head" :ink="b.colour" white="transparent" />
            <span class="ov-dot"></span>
            <span class="ov-note">{{ $i18n.locale === 'en' ? b.en.note : b.es.note }}</span>
        </div>
        <div v-if="phase === 'ask'" class="ov-ask" @click.stop>
            <button class="glass" @click="begin(true)">{{ $i18n.locale === 'en' ? OVERTURE.listen.en : OVERTURE.listen.es }}</button>
            <button class="ov-quiet" @click="begin(false)">{{ $i18n.locale === 'en' ? OVERTURE.silent.en : OVERTURE.silent.es }}</button>
        </div>
    </div>
</template>

<style scoped>
.overture {
    position: absolute;
    inset: 0;
    z-index: 21;
    overflow: hidden;
    background: radial-gradient(ellipse at 50% 55%, #1B4058 0%, #143246 45%, #0B1E2C 100%);
    cursor: pointer;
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
    font-size: clamp(28px, 8vw, 40px);
    line-height: 1.2;
    color: #F7F8F1;
    text-shadow: 0 0 16px rgba(255, 240, 200, 0.55);
}
.ov-words .w { display: inline-block; margin: 0 0.13em; }

/* (without WebGL) the particle: a point of warm light, breathing */
.ov-particle {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 12px;
    height: 12px;
    margin: -6px 0 0 -6px;
    border-radius: 50%;
    background: #FFF8E6;
    box-shadow: 0 0 10px 4px rgba(255, 236, 190, 0.8), 0 0 40px 16px rgba(255, 220, 160, 0.3);
    animation: ov-breathe 2.4s ease-in-out infinite alternate;
    transition: opacity 0.8s ease-out, transform 0.8s ease-out;
}
.seven .ov-particle, .beings .ov-particle, .chord .ov-particle, .out .ov-particle { opacity: 0; transform: scale(0.3); animation: none; }
@keyframes ov-breathe { from { transform: scale(0.85); opacity: 0.8; } to { transform: scale(1.15); opacity: 1; } }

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

.ov-ask {
    position: absolute;
    left: 16px;
    right: 16px;
    top: calc(50% + 64px);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    cursor: default;
}
.ov-ask button { min-width: 160px; font-family: Nunito, sans-serif; font-size: 17px; }
.ov-ask .ov-quiet {
    background: none;
    border: none;
    box-shadow: none;
    color: rgba(247, 248, 241, 0.7);
    text-decoration: underline;
    text-underline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
    .ov-particle, .chord .ov-light.chord .ov-dot { animation: none; }
    .ov-light, .ov-being, .ov-head { transition-duration: 0.01s !important; transition-delay: 0s !important; }
}
</style>
