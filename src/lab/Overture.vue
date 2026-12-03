<script setup>
// The overture of Sid's world: on the first visit (memory.learned.overture, LabSid.vue), before the world, some 15 s,
// a touch skips it. Where one has arrived, told as the world sounds (score.js, docs/mundo.md):
// - asked first whether to listen (a touch is also what lets the browser sound): "Este mundo suena.";
// - a particle of light, a low Do: "Todo partió de una partícula.";
// - it opens into seven lights, one a note, rising as a scale, each in its chakra's colour: "Cada partícula, una nota.";
// - over each its being (its line in that colour; Huit, still undrawn, only his light): "Cada nota, un ser.";
// - the lights of the chord of the zone he starts in grow and the chord sounds, the others dim: "Juntas, un mundo.";
//   and they all go down into the world as the veil lifts.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { play, soundOn, toggleSound } from '../composables/useSound.js';
import { BEINGS, chordInfo, OVERTURE } from './score.js';
import { lineUrl } from './sidWorld.js';
import SidHead from './house/SidHead.vue';

const props = defineProps({ chord: { type: Function, required: true } });
const emit = defineEmits(['done']);

const phase = ref('ask');               // ask, one, seven, beings, chord, out
const line = ref(-1);
const inChord = ref(new Set());
const startedAt = performance.now();
const timers = [];
const at = (ms, fn) => timers.push(setTimeout(fn, ms));
let finished = false;

const STEP = 550;                         // (between the notes of the scale, ms)
// where each light stands: a scale rising from left to right
const spot = (i) => ({ '--x': `${12 + i * (76 / 6)}%`, '--y': `${60 - i * 3.2}%`, '--i': i });
const mask = (b) => (b.piece ? { '--line': `url(${lineUrl(b.piece)})` } : {});

function begin(listen) {
    if (phase.value !== 'ask') return;
    if (listen !== soundOn.value) toggleSound();
    phase.value = 'one'; line.value = 0;
    at(500, () => play('garden', { midi: 48, level: 1 }));
    at(3000, () => {
        phase.value = 'seven'; line.value = 1;
        BEINGS.forEach((b, i) => at(300 + i * STEP, () => play('garden', { midi: b.midi, level: 0.9 })));
    });
    const beings = 3000 + 300 + 7 * STEP + 900;
    at(beings, () => { phase.value = 'beings'; line.value = 2; });
    at(beings + 3000, () => {
        const info = chordInfo(props.chord());
        inChord.value = new Set(info.notes.map((n) => n.being.id));
        phase.value = 'chord'; line.value = 3;
        play('star');
        info.notes.forEach((n, i) => at(400 + i * 260, () => play('garden', { midi: n.midi, level: 0.8 })));
    });
    at(beings + 6800, () => { phase.value = 'out'; });
    at(beings + 8600, () => finish(false));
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
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => { timers.forEach(clearTimeout); window.removeEventListener('keydown', onKey); });
</script>

<template>
    <div class="overture" :class="phase" role="dialog" :aria-label="OVERTURE.ask[$i18n.locale === 'en' ? 'en' : 'es']" @click="skip">
        <Transition name="ov-words" mode="out-in">
            <p v-if="phase === 'ask'" key="ask" class="ov-words">{{ $i18n.locale === 'en' ? OVERTURE.ask.en : OVERTURE.ask.es }}</p>
            <p v-else-if="line >= 0 && phase !== 'out'" :key="line" class="ov-words">{{ $i18n.locale === 'en' ? OVERTURE.lines[line].en : OVERTURE.lines[line].es }}</p>
        </Transition>
        <span class="ov-particle" aria-hidden="true"></span>
        <div v-for="(b, i) in BEINGS" :key="b.id" class="ov-light" :class="{ chord: inChord.has(b.id) }" :style="{ ...spot(i), '--c': b.colour, ...mask(b) }" aria-hidden="true">
            <span v-if="b.piece" class="ov-being"></span>
            <SidHead v-else-if="b.sid" class="ov-head" :ink="b.colour" white="transparent" />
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
    transition: opacity 1.8s ease-in;
}
.overture.out { opacity: 0; pointer-events: none; }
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
.ov-words-enter-active { transition: opacity 1.1s ease-out, transform 1.1s ease-out; }
.ov-words-leave-active { transition: opacity 0.6s ease-in; }
.ov-words-enter-from { opacity: 0; transform: translateY(8px); }
.ov-words-leave-to { opacity: 0; }

/* the particle: a point of warm light, breathing */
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
.one .ov-particle { animation: ov-ring 2.6s ease-out 0.5s both; }
.seven .ov-particle, .beings .ov-particle, .chord .ov-particle, .out .ov-particle { opacity: 0; transform: scale(0.3); animation: none; }
@keyframes ov-breathe { from { transform: scale(0.85); opacity: 0.8; } to { transform: scale(1.15); opacity: 1; } }
@keyframes ov-ring { 0% { transform: scale(1); } 15% { transform: scale(2.2); } 100% { transform: scale(1.1); } }

/* the seven: born from the particle, flying out one after another to their place on the scale */
.ov-light {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0;
    height: 0;
    opacity: 0;
    transition: left 0.9s cubic-bezier(.3,.1,.3,1), top 0.9s cubic-bezier(.3,.1,.3,1), opacity 0.6s ease-out, transform 1.2s ease-out;
}
.seven .ov-light, .beings .ov-light, .chord .ov-light { left: var(--x); top: var(--y); opacity: 1; }
.seven .ov-light { transition-delay: calc(0.3s + var(--i) * 0.55s); }
.chord .ov-light:not(.chord) { opacity: 0.18; }
.chord .ov-light.chord { transform: scale(1.35); }
/* and they go down into the world */
.out .ov-light { left: var(--x); top: 115%; opacity: 0; transition-duration: 1.6s; transition-delay: calc(var(--i) * 0.06s); }
.ov-dot {
    position: absolute;
    left: -7px;
    top: -7px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: radial-gradient(circle, #FFF8E6 0 25%, var(--c) 60%);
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
/* its being, over its light: its line drawn in its colour (Sid's own head for Particular) */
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
    background: var(--c);
    -webkit-mask: var(--line) center bottom / contain no-repeat;
    mask: var(--line) center bottom / contain no-repeat;
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 60%, transparent));
}
.ov-head { height: 40px; }
.beings .ov-being, .beings .ov-head, .chord .ov-being, .chord .ov-head { opacity: 0.95; transition-delay: calc(var(--i) * 0.18s); }
.chord .ov-light:not(.chord) .ov-being, .chord .ov-light:not(.chord) .ov-head { transition-delay: 0s; }

.ov-ask {
    position: absolute;
    left: 16px;
    right: 16px;
    top: calc(50% + 48px);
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
