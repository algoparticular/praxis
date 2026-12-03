<script setup>
    // The way in to the landing, the first time: the dark, one particle of light breathing and a few words written by
    // hand ("Todo partió de una partícula."). A touch on it opens it: it swells into light (with sound, the chord
    // climbing an octave, as a seed sprouting in Sid's world) and the night it held is left: the stars, Sid and the
    // ways in. The stars are not here: `bang` tells the landing where the particle is, and its sky throws every star out
    // of it (useStarField's `bang`) while this dark clears. Seen once, later visits go straight to the night (`?intro`
    // shows it again).
    import { onMounted, onBeforeUnmount, ref } from 'vue';
    import { play, soundOn, toggleSound, vibrate } from '../composables/useSound.js';

    const emit = defineEmits(['bang', 'done']);
    const dot = ref(null);

    const KEY = 'landingIntro';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const phase = ref('wait');      // wait: breathing; call: it calls a touch; open: swelling into light; gone
    let callTimer = 0;
    let doneTimer = 0;

    const open = () => {
        if (phase.value === 'open' || phase.value === 'gone') return;
        phase.value = 'open';
        clearTimeout(callTimer);
        try { localStorage.setItem(KEY, 'seen'); } catch { /* storage can be blocked */ }
        vibrate(14);
        // The touch is the gesture the browser needs: the sound comes on with it (it can be turned off in the header)
        const ring = () => play('sprout');
        soundOn.value ? ring() : toggleSound().then((on) => on && ring());
        // The particle gathers itself for a moment, then bursts: the sky is born out of it
        const box = dot.value?.getBoundingClientRect();
        const at = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 };
        setTimeout(() => emit('bang', at), reduced ? 0 : 160);
        doneTimer = setTimeout(() => { phase.value = 'gone'; emit('done'); }, reduced ? 200 : 1600);
    };

    const onKey = (event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') { event.preventDefault(); open(); }
    };

    onMounted(() => {
        callTimer = setTimeout(() => { if (phase.value === 'wait') phase.value = 'call'; }, 3200);
        window.addEventListener('keydown', onKey);
        document.body.classList.add('landing-intro');
    });
    onBeforeUnmount(() => {
        clearTimeout(callTimer);
        clearTimeout(doneTimer);
        window.removeEventListener('keydown', onKey);
        document.body.classList.remove('landing-intro');
    });
</script>

<script>
    // Whether to show it at all: once per device, unless asked for
    export const wantsIntro = () => {
        if (new URLSearchParams(location.search).has('intro')) return true;
        try { return localStorage.getItem('landingIntro') !== 'seen'; } catch { return false; }
    };
</script>

<template>
    <div v-if="phase !== 'gone'" class="intro" :class="phase" @pointerdown="open">
        <button class="particle" :aria-label="$t('landing.begin')" @click.stop="open">
            <span class="ring"></span>
            <span class="ring two"></span>
            <span class="dot" ref="dot"></span>
        </button>
        <p class="words">
            <span v-for="(word, i) in $t('landing.origin').split(' ')" :key="i" :style="{ '--i': i }">{{ word }}&nbsp;</span>
        </p>
    </div>
</template>

<style scoped>
    .intro {
        position: fixed;
        inset: 0;
        z-index: 40;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 56px;
        background: #0d2333;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        user-select: none;
        -webkit-user-select: none;
        transition: background-color 700ms ease-out 120ms;
    }

    /* Opening: the dark clears at once, so the sky being born behind it is seen (its stars come out of the particle) */
    .intro.open {
        pointer-events: none;
        background-color: rgba(13, 35, 51, 0);
    }

    .particle,
    .particle:hover,
    .particle:focus {
        position: relative;
        width: 96px;
        height: 96px;
        padding: 0;
        border: 0;
        border-radius: 50%;
        background: none;
        box-shadow: none;
        cursor: pointer;
        /* Under the middle of the screen: the words go under it, a little above the bottom */
        margin-top: 8vh;
    }

    .particle:focus-visible {
        outline: 1px dashed rgba(247, 248, 241, 0.5);
        outline-offset: 10px;
    }

    .dot {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 12px;
        height: 12px;
        margin: -6px 0 0 -6px;
        border-radius: 50%;
        background: #FFFBE0;
        box-shadow: 0 0 10px 3px rgba(255, 246, 192, 0.9), 0 0 36px 10px rgba(230, 233, 115, 0.45), 0 0 90px 30px rgba(230, 233, 115, 0.12);
        animation: breathe 4s ease-in-out infinite, arrive 2.4s ease-out backwards;   /* (no filter left once in: it cut its glow into a box) */
    }

    @keyframes breathe {
        0%, 100% { transform: scale(0.85); }
        45% { transform: scale(1.25); }
    }

    @keyframes arrive {
        from { opacity: 0; filter: blur(6px); }
        to { opacity: 1; filter: blur(0); }
    }

    /* Calling a touch, with no words: rings of its light go out of it, as the seed's button calls in Sid's world */
    .ring {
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

    .call .ring {
        animation: call 2.6s ease-out infinite;
    }

    .call .ring.two {
        animation-delay: 0.5s;
    }

    @keyframes call {
        0% { opacity: 0; transform: scale(0.15); }
        15% { opacity: 0.8; }
        70%, 100% { opacity: 0; transform: scale(1.6); }
    }

    /* Opening: the particle gathers itself, small and bright, then bursts and is gone (the sky's flash takes over) */
    .open .dot {
        animation: burst 700ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }

    @keyframes burst {
        0% { transform: scale(1); }
        22% { transform: scale(0.45); filter: brightness(1.6); }
        40% { transform: scale(3.2); opacity: 1; }
        100% { transform: scale(0.4); opacity: 0; }
    }

    .open .ring {
        animation: none;
        opacity: 0;
    }

    /* The words come out of the dark one after the other, as if written */
    .words {
        margin: 0;
        padding: 0 24px;
        font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
        font-size: min(32px, 7.4vw);
        white-space: nowrap;
        line-height: 1.2;
        color: #F7F8F1;
        text-align: center;
        text-shadow: 0 0 14px rgba(247, 248, 241, 0.35);
    }

    .words span {
        display: inline-block;
        color: inherit;
        opacity: 0;
        animation: word 1.4s ease-out forwards;
        animation-delay: calc(1s + var(--i) * 0.32s);
    }

    @keyframes word {
        from { opacity: 0; filter: blur(5px); transform: translateY(6px); }
        to { opacity: 1; filter: blur(0); transform: none; }
    }

    .open .words {
        transition: opacity 500ms ease-out;
        opacity: 0;
    }

    @media (prefers-reduced-motion: reduce) {
        .dot, .words span, .call .ring, .open .dot {
            animation: none;
            opacity: 1;
        }
        .ring { display: none; }
        .open .dot { opacity: 0; }
    }
</style>

<!-- While it is on, the header waits too: it comes in with the night -->
<style>
    body header {
        transition: opacity 900ms ease-out;
    }

    body.landing-intro header {
        opacity: 0;
        pointer-events: none;
    }
</style>
