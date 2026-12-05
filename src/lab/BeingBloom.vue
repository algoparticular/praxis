<script setup>
// A being met (December 2026): the same gesture as the overture's (Overture.vue) and the chord of a place's
// (ChordBloom.vue), small, over the character itself the first time it speaks to him, so what the overture told is
// recognised in the world: an atom is a note not met yet, a being is a note met.
// - motes of light gather over it into its atom, its shells opening one after another, taking its chakra's colour,
//   and its note sounds (`garden`);
// - the atom opens into the being, drawn in dots (beingShapes.js), and glows a moment;
// - then it is over (`done`, with where it is): LabSid.vue sends its motes into the notebook, whose score now has it,
//   as these fade.
// All in particles (three.js, useStardust.js), in its own chunk, over a soft dusk round it so it reads on any ground.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { play } from '../composables/useSound.js';
import { startStardust } from '../composables/useStardust.js';
import { loadShape } from './beingShapes.js';

const props = defineProps({
    being: { type: Object, required: true },        // (an entry of BEINGS, score.js)
    at: { type: Function, required: true },         // where its head is now (CSS px of the world's canvas)
});
const emit = defineEmits(['done']);
const canvas = ref(null), dusk = ref(null);

const GATHER = 900, ATOM = 1500, FORM_AT = 1900, FORM = 1200, DONE = 5000, FADE = 500;
const BEING_H = 96;
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (k) => Math.max(0, Math.min(1, k));
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const CREAM = [1, 0.97, 0.88], TINT = rgb(props.being.colour);
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

let shape = null, field = null, begun = 0, ended = false;
const timers = [];
loadShape(props.being, BEING_H).then((points) => { shape = points; });
const SHELLS = [1, 2, 3].map((j) => ({ r: 5 + 7 * j, w: (2.4 / j) * (Math.random() < 0.5 ? 1 : -1), tilt: Math.random() * Math.PI, flat: 0.28 + Math.random() * 0.25 }));

// (where the atom sits: a little over its head, and the being stands with its feet there)
const centre = () => { const p = props.at(); return { x: p.x, y: p.y - 34 }; };

function start() {
    const count = 950;
    const motes = Array.from({ length: count }, () => {
        const r = Math.random();
        return {
            r, a: Math.random() * Math.PI * 2, far: 40 + Math.random() * 70, late: Math.random(), pick: Math.random(),
            shell: r < 0.34 ? 0 : r < 0.56 ? 1 : r < 0.78 ? 2 : 3, core: Math.sqrt(Math.random()), size: 2 + Math.random() ** 2 * 3,
        };
    });
    const update = (t, data) => {
        const s = begun ? performance.now() - begun : -1, C = centre();
        if (dusk.value) dusk.value.style.transform = `translate(${C.x}px, ${C.y - 20}px) translate(-50%, -50%)`;
        const fade = ended ? 1 - clamp((s - DONE) / FADE) : 1;
        for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            if (s < 0) { data.alphas[i] = 0; continue; }
            // gathering out of the air round it into the nucleus
            const g = ease(clamp((s - m.late * 500) / GATHER));
            let x = C.x + Math.cos(m.a + t * 0.3) * m.far, y = C.y + Math.sin(m.a + t * 0.3) * m.far * 0.8;
            const u = clamp((s - GATHER * 0.6) / (ATOM - GATHER * 0.6));
            const S = m.shell ? SHELLS[m.shell - 1] : null;
            const opened = m.shell ? ease(clamp((u - (m.shell - 1) * 0.28) / 0.3)) : 0;
            let px = Math.cos(m.a + t * 0.8) * 4 * m.core, py = Math.sin(m.a + t * 0.8) * 4 * m.core;
            if (S && opened > 0) {
                const oa = m.a + t * S.w, rx = Math.cos(oa) * S.r, ry = Math.sin(oa) * S.r * S.flat, c = Math.cos(S.tilt), sn = Math.sin(S.tilt);
                px += (rx * c - ry * sn - px) * opened; py += (rx * sn + ry * c - py) * opened;
            }
            x += (C.x + px - x) * g; y += (C.y + py - y) * g;
            let size = m.size + (2.6 + (m.shell ? 0.8 : 2.4) * m.r - m.size) * g;
            let tint = mix(CREAM, TINT, g * Math.min(1, 0.3 + u)), alpha = Math.min(1, s / 300);
            // and the atom opens into the being, in dots, its feet where the atom was
            const k2 = shape?.length ? ease(clamp((s - FORM_AT - m.late * 300) / FORM)) : 0;
            if (k2 > 0) {
                const [bx, by] = shape[Math.floor(m.pick * shape.length)];
                x += (C.x + bx - x) * k2; y += (C.y + 30 + by - y) * k2;
                size = size + (2.8 + 1.1 * m.r - size) * k2;
                tint = mix(tint, mix(TINT, CREAM, 0.12), k2);
            }
            data.positions[i * 3] = x; data.positions[i * 3 + 1] = y;
            data.sizes[i] = size; data.alphas[i] = alpha * fade;
            data.tints[i * 3] = tint[0]; data.tints[i * 3 + 1] = tint[1]; data.tints[i * 3 + 2] = tint[2];
        }
    };
    field = startStardust(canvas.value, {
        groups: [{ look: 'soft', dynamic: { count, update }, drift: 1, jitter: 0.4, twinkle: 0.2, reach: 0, parallax: 0 }],
    });
}

onMounted(() => {
    start();
    begun = performance.now();
    timers.push(setTimeout(() => { play('garden', { midi: props.being.midi, level: 0.9 }); field?.boost(0, 0.5); }, ATOM));
    timers.push(setTimeout(() => { field?.boost(0, 0.8); }, FORM_AT + FORM));
    timers.push(setTimeout(() => { ended = true; const C = centre(); emit('done', { x: C.x, y: C.y - BEING_H / 2 + 30 }); }, DONE));
});
onBeforeUnmount(() => { timers.forEach(clearTimeout); field?.destroy(); });
</script>

<template>
    <div class="being-bloom" aria-hidden="true">
        <div ref="dusk" class="dusk"></div>
        <canvas ref="canvas"></canvas>
    </div>
</template>

<style scoped>
.being-bloom {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 2;
    overflow: hidden;
}
.being-bloom canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
/* (a soft dusk round it, so its colour reads on any ground) */
.dusk {
    position: absolute;
    left: 0;
    top: 0;
    width: 300px;
    height: 260px;
    background: radial-gradient(closest-side, rgba(13, 35, 51, 0.62), rgba(13, 35, 51, 0.35) 55%, rgba(13, 35, 51, 0));
    opacity: 0;
    animation: dusk 5.5s ease-in-out forwards;
}
@keyframes dusk { 0% { opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { opacity: 0; } }
</style>
