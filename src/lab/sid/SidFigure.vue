<script setup>
// Sid whole, standing and turned to us, as lines in one colour (sid/figure.js): Particular in the notebook's score and
// in the overture without WebGL
import { SID_FIGURE } from './figure.js';

defineProps({ colour: { type: String, default: '#F7F8F1' } });
const box = SID_FIGURE.box.map((v) => v.toFixed(0)).join(' ');
const strokes = SID_FIGURE.strokes.map((p) => `M${p[0]} ${p[1]}` + (p.length === 8 ? `Q${p[2]} ${p[3]} ${p[4]} ${p[5]}L${p[6]} ${p[7]}` : `Q${p[2]} ${p[3]} ${p[4]} ${p[5]}`));
</script>

<template>
    <svg class="sid-figure" :viewBox="box" aria-hidden="true">
        <path v-for="(s, i) in strokes" :key="i" :d="s" fill="none" :stroke="colour" :stroke-width="SID_FIGURE.line" stroke-linecap="round" stroke-linejoin="round" />
        <path :d="SID_FIGURE.path" fill="none" :stroke="colour" :stroke-width="SID_FIGURE.line" stroke-linejoin="round" />
        <circle v-for="(e, i) in SID_FIGURE.eyes" :key="`e${i}`" :cx="e[0]" :cy="e[1]" r="13" :fill="colour" />
    </svg>
</template>

<style scoped>
.sid-figure { display: block; height: 100%; width: auto; overflow: visible; }
</style>
