<script setup>
// Who plays, as a little bust in the words over the clearing (HideSeek.vue): a Sid (SidHead.vue), or Hogar's mushroom
// (shroom.js, the same shape, as a drawing of its own).
import SidHead from './SidHead.vue';
import { SHROOM } from './shroom.js';

defineProps({ player: { type: Object, required: true }, closed: Boolean });
</script>

<template>
    <svg v-if="player.kind === 'shroom'" class="shroom-head" viewBox="-172 -376 344 400" aria-hidden="true">
        <g stroke-linejoin="round" stroke-linecap="round" :stroke="SHROOM.ink" stroke-width="15">
            <g fill="none" stroke="#F7F8F1" stroke-opacity="0.75" stroke-width="34">
                <path d="M-58 -8C-59 -67 -38 -92 -38 -168H38C38 -92 59 -67 58 -8Q0 14 -58 -8Z" />
                <path d="M-150 -172C-142 -288 -72 -354 0 -354S142 -288 150 -172Q0 -94 -150 -172Z" />
            </g>
            <path d="M-148 -172Q0 -94 148 -172Q0 -212 -148 -172Z" :fill="SHROOM.gills" />
            <path d="M-58 -8C-59 -67 -38 -92 -38 -168H38C38 -92 59 -67 58 -8Q0 14 -58 -8Z" :fill="SHROOM.stem" />
            <path d="M-150 -172C-142 -288 -72 -354 0 -354S142 -288 150 -172Q0 -214 -150 -172Z" :fill="SHROOM.cap" />
            <template v-if="closed">
                <path v-for="x in [-19, 19]" :key="x" :d="`M${x - 10} -86Q${x} -74 ${x + 10} -86`" fill="none" stroke-width="7" />
            </template>
        </g>
        <template v-if="!closed"><ellipse v-for="x in [-19, 19]" :key="x" :cx="x" cy="-82" rx="9" ry="11.5" :fill="SHROOM.ink" /></template>
    </svg>
    <SidHead v-else :ink="player.ink" :white="player.white" :closed="closed" />
</template>

<style scoped>
.shroom-head { display: inline-block; height: 1.6em; width: auto; vertical-align: middle; overflow: visible; }
</style>
