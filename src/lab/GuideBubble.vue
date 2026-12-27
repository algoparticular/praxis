<script setup>
// What to do now in Sid's world, one thing at a time, always in the same place under the header: a little drawing, a few
// words written by hand and, breathing with Sid, a dot for each breath (LabSid.vue, `guide`; docs/plan-sid-progresivo.md)
import PlayerHead from './house/PlayerHead.vue';

defineProps({ icon: { type: String, default: null }, words: { type: String, required: true }, dots: { type: Number, default: 0 }, done: { type: Number, default: 0 }, cheer: Boolean });
const SID = { ink: '#102A34', white: '#FBF4E4' };
</script>

<template>
    <div class="guide-bubble" :class="{ cheer }" role="status">
        <PlayerHead v-if="icon === 'shroom'" class="pic" :player="{ kind: 'shroom' }" />
        <span v-else-if="icon === 'sid'" class="pic sid"><PlayerHead :player="SID" /><i></i></span>
        <svg v-else-if="icon === 'seed'" class="pic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#143246" /><path d="M20 11v18M11 20h18" stroke="#F7F8F1" stroke-width="3" stroke-linecap="round" /><g fill="#F7F8F1"><circle cx="12.5" cy="12.5" r="1.8" /><circle cx="27.5" cy="12.5" r="1.8" /><circle cx="12.5" cy="27.5" r="1.8" /><circle cx="27.5" cy="27.5" r="1.8" /></g></svg>
        <span class="words">{{ words }}<span v-if="dots" class="dots" aria-hidden="true"><b v-for="n in dots" :key="n" :class="{ on: n <= done }"></b></span></span>
    </div>
</template>

<style scoped>
.guide-bubble {
    position: absolute;
    z-index: 9;
    left: 50%;
    top: calc(92px + env(safe-area-inset-top, 0px));
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 14px;
    box-sizing: border-box;
    width: max-content;
    max-width: calc(100% - 24px);
    padding: 12px 24px 12px 16px;
    border-radius: 34px;
    background: #F7F8F1;
    color: #143246;
    box-shadow: 0 8px 28px rgba(20, 50, 70, 0.28);
    font-family: 'Caveat', 'Nunito', sans-serif;
    font-size: clamp(25px, 6.6vw, 34px);
    line-height: 1.08;
    pointer-events: none;
}
.guide-bubble.cheer { background: #FF6F61; color: #143246; padding: 12px 28px; animation: cheer 0.5s cubic-bezier(0.3, 1.8, 0.5, 1); }
@keyframes cheer { from { transform: translateX(-50%) scale(0.6); } to { transform: translateX(-50%) scale(1); } }
.pic { flex: none; height: 52px !important; width: auto; }
.pic.sid { position: relative; display: block; }
.pic.sid :deep(svg) { height: 52px; }
/* a fingertip pressing on him */
.pic.sid i { position: absolute; left: 50%; top: 62%; width: 18px; height: 18px; margin: -9px; border-radius: 50%; background: #FF6F61; animation: press 1.4s ease-in-out infinite; }
@keyframes press { 50% { transform: scale(0.65); box-shadow: 0 0 0 9px rgba(255, 111, 97, 0.28); } }
.dots { display: inline-flex; gap: 6px; margin-left: 10px; vertical-align: middle; }
.dots b { width: 13px; height: 13px; border-radius: 50%; border: 2px solid #143246; box-sizing: border-box; }
.dots b.on { background: #FF6F61; border-color: #FF6F61; }
@media (prefers-reduced-motion: reduce) { .guide-bubble.cheer, .pic.sid i { animation: none; } }
</style>
