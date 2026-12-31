<script setup>
    import { ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { play, vibrate } from '../composables/useSound.js';
    import { CONSTELLATION_TIME } from '../composables/useStarField.js';
    import { CHAKRA_WHEEL } from '../data/chakraColors.js';

    // `show` tells which mode is looked at, with its icon (so the sky can draw it as a constellation) and its colour;
    // null when none. With a mouse or the keyboard that is hover and focus. With a finger it is holding: the
    // constellation forms while the finger stays (putting the intention in first), and letting go goes in, whole or not:
    // a slow press has to work as a quick one does.
    const emit = defineEmits(['show']);

    const router = useRouter();

    //Same palette as the cards in the deck: the seven chakra colours
    const hoverColors = CHAKRA_WHEEL;
    const hovered = ref(null);
    const hoverColor = ref('');
    const whole = ref(false);              // held long enough: the constellation is complete
    const icons = { deck: ref(null), nine: ref(null) };
    const urls = { deck: '/oracle', nine: '/oracleTheNine' };

    const TAP = 300;                        // ms: shorter than this a press is a tap
    let press = null;                       // { mode, at, timer } while a finger is down
    let swallowClick = false;
    // After a long press some phones send no click at all: the next real tap must not be swallowed
    const swallowNextClick = () => {
        swallowClick = true;
        setTimeout(() => { swallowClick = false; }, 450);
    };

    const hover = (mode) => {
        if (hovered.value === mode) return;
        hovered.value = mode;
        hoverColor.value = hoverColors[Math.floor(Math.random() * hoverColors.length)];
        emit('show', { mode, icon: icons[mode].value, color: hoverColor.value });
    };
    // Only a real mouse hovers and only the keyboard focuses: after a long press a phone also sends made-up mouse
    // events and focus, which would draw the constellation again once it had been let go
    const keyboardFocus = (event, mode) => {
        if (event.target.matches(':focus-visible')) hover(mode);
    };
    const leave = () => {
        if (!hovered.value) return;
        hovered.value = null;
        whole.value = false;
        emit('show', null);
    };

    //handle navigation
    const navigate = (url) => {
        play('tap');
        router.push({ path: url });
    };

    const onClick = (mode) => {
        if (swallowClick) { swallowClick = false; return; }
        navigate(urls[mode]);
    };

    const onDown = (event, mode) => {
        if (event.pointerType !== 'touch') return;
        // No emulated mouse events after it (they would hover and focus the button)
        event.preventDefault();
        hover(mode);
        press = {
            mode,
            at: performance.now(),
            timer: setTimeout(() => {
                whole.value = true;
                play('star');
                vibrate(12);
            }, CONSTELLATION_TIME * 1000),
        };
    };
    const onIt = (event) => {
        const b = event.currentTarget.getBoundingClientRect();
        return event.clientX >= b.left && event.clientX <= b.right && event.clientY >= b.top && event.clientY <= b.bottom;
    };
    const endPress = (event, cancelled) => {
        if (!press || event.pointerType !== 'touch') return;
        clearTimeout(press.timer);
        const { mode, at } = press;
        press = null;
        const held = performance.now() - at;
        if (cancelled || !onIt(event)) {
            // The finger went off to scroll, or slid off it: nothing happens
            if (!cancelled) swallowNextClick();
            leave();
        } else if (held >= TAP) {
            swallowNextClick();
            navigate(urls[mode]);
        }
        // A quick tap: the click that follows goes in, as always
    };
</script>

<template>
    <!-- Into the oracle: the spiral, with what happens written under it (a card out of the 33), and under it, smaller, the
         shorter way, The Nine, only its words. They were two icons side by side, "Las Partículas" and "Las Nueve", which
         nobody could tell were ways in (tried with a person, 29/12/2026) -->
    <div class="modes">
        <button class="mode draw"
            :class="{ active: hovered === 'deck', whole: hovered === 'deck' && whole }"
            :style="{ '--accent': hoverColor }"
            @click="onClick('deck')"
            @pointerdown="onDown($event, 'deck')"
            @pointerup="endPress($event, false)"
            @pointercancel="endPress($event, true)"
            @contextmenu.prevent
            @pointerenter="$event.pointerType === 'mouse' && hover('deck')"
            @pointerleave="$event.pointerType === 'mouse' && leave()"
            @focus="keyboardFocus($event, 'deck')" @blur="leave">
            <svg :ref="(el) => { icons.deck.value = el; }" class="icon" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M50.0 47.0C50.4 46.9 51.7 46.2 52.6 46.4C53.5 46.6 54.8 47.2 55.5 48.2C56.2 49.2 56.9 50.8 56.8 52.2C56.8 53.7 56.2 55.7 55.1 57.0C53.9 58.3 52.0 59.6 50.0 60.0C48.0 60.4 45.3 60.2 43.3 59.2C41.3 58.2 39.0 56.2 37.8 54.0C36.7 51.7 36.0 48.4 36.5 45.6C37.0 42.8 38.6 39.5 40.8 37.4C43.1 35.3 46.7 33.4 50.0 33.0C53.3 32.6 57.7 33.3 60.8 35.1C64.0 36.9 67.3 40.3 68.8 43.9C70.4 47.5 71.1 52.5 70.2 56.6C69.2 60.6 66.6 65.4 63.3 68.3C59.9 71.2 54.7 73.6 50.0 74.0C45.3 74.4 39.3 73.2 35.1 70.5C30.8 67.9 26.5 63.2 24.5 58.3C22.5 53.4 21.8 46.7 23.2 41.3C24.5 35.9 28.1 29.8 32.6 26.1C37.1 22.3 43.9 19.4 50.0 19.0C56.1 18.6 63.7 20.4 69.0 23.8C74.4 27.2 79.7 33.4 82.1 39.6C84.6 45.7 85.2 54.2 83.5 60.9C81.7 67.6 77.1 75.1 71.5 79.6C65.9 84.1 57.4 87.6 50.0 88.0C42.6 88.4 33.3 86.1 26.8 81.9C20.4 77.6 14.0 70.1 11.2 62.6C8.4 55.1 7.7 44.9 9.9 37.0C12.1 29.0 17.7 20.1 24.4 14.7C31.1 9.4 45.7 6.6 50.0 5.0"/>
            </svg>
            <span class="name">{{ $t("landing.drawCard") }}</span>
        </button>

        <!-- The nine: no icon; its chakana is only what the sky draws when it is looked at -->
        <button class="mode nine"
            :class="{ active: hovered === 'nine', whole: hovered === 'nine' && whole }"
            :style="{ '--accent': hoverColor }"
            @click="onClick('nine')"
            @pointerdown="onDown($event, 'nine')"
            @pointerup="endPress($event, false)"
            @pointercancel="endPress($event, true)"
            @contextmenu.prevent
            @pointerenter="$event.pointerType === 'mouse' && hover('nine')"
            @pointerleave="$event.pointerType === 'mouse' && leave()"
            @focus="keyboardFocus($event, 'nine')" @blur="leave">
            <svg :ref="(el) => { icons.nine.value = el; }" class="shape" viewBox="0 0 100 100" aria-hidden="true">
                <path d="M34.8 4.5 L65.2 4.5 L65.2 19.7 L80.3 19.7 L80.3 34.8 L95.5 34.8 L95.5 65.2 L80.3 65.2 L80.3 80.3 L65.2 80.3 L65.2 95.5 L34.8 95.5 L34.8 80.3 L19.7 80.3 L19.7 65.2 L4.5 65.2 L4.5 34.8 L19.7 34.8 L19.7 19.7 L34.8 19.7Z"/>
                <circle cx="50" cy="50" r="7"/>
            </svg>
            <span class="name">{{ $t("landing.drawNine") }}</span>
        </button>
    </div>
</template>

<style scoped>
    .modes {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
    }

    /* Resets the global button look: these are a drawing and words, not buttons */
    .mode,
    .mode:hover,
    .mode:focus {
        --glow: rgba(247, 248, 241, 0.45);
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: auto;
        height: auto;
        margin: 0;
        border: 0;
        border-radius: 16px;
        background: transparent;
        box-shadow: none;
        color: #F7F8F1;
    }

    /* Held by a finger: no selection or callout on a long press */
    .mode {
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
        transition: transform 250ms ease-out;
    }

    .mode:focus-visible {
        outline: 2px solid #E6E973;
        outline-offset: 2px;
    }

    .mode.active { transform: translateY(-4px); }
    /* Held until its constellation is whole: letting go goes in */
    .mode.whole { transform: translateY(-4px) scale(1.06); }

    .draw { gap: 10px; padding: 4px 24px; }
    .nine { min-height: 44px; padding: 0 20px; }

    /* The spiral: the landing's icon size and line, as the labyrinth into the world */
    .icon {
        width: var(--icon-size, 72px);
        height: var(--icon-size, 72px);
        overflow: visible;
        fill: none;
        stroke: #F7F8F1;
        stroke-width: var(--icon-line, 2.5px);
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 6px var(--glow));
        transition: stroke 250ms ease-out, filter 250ms ease-out;
    }

    .icon path { vector-effect: non-scaling-stroke; }

    .active .icon { stroke: var(--accent); filter: drop-shadow(0 0 6px var(--accent)); }
    .whole .icon { filter: drop-shadow(0 0 10px var(--accent)) drop-shadow(0 0 3px var(--accent)); }

    /* Only its shape, for the sky to draw it (iconConstellation) */
    .shape {
        position: absolute;
        left: calc(50% - 36px);
        top: calc(50% - 36px);
        width: 72px;
        height: 72px;
        opacity: 0;
        pointer-events: none;
    }

    .name {
        font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
        font-size: 30px;
        line-height: 1.1;
        letter-spacing: 0.02em;
        white-space: nowrap;
        color: #F7F8F1;
        text-shadow: 0 0 6px var(--glow);
        transition: color 250ms ease-out, text-shadow 250ms ease-out;
    }

    /* (the shorter way, quieter: the text's own font, not the handwriting) */
    .nine .name { font-family: 'Nunito', helvetica, sans-serif; font-size: 14px; letter-spacing: 0.01em; }

    .active .name { color: var(--accent); text-shadow: 0 0 6px var(--accent); }

    @media screen and (min-width: 769px) {
        .name { font-size: 34px; }
        .nine .name { font-size: 15px; }
    }

    @media (prefers-reduced-motion: reduce) {
        .mode,
        .name,
        .icon { transition: none; }
    }
</style>
