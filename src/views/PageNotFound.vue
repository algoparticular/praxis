<script setup>
    // The page that is not there: "Te perdiste en el universo". A night sky like the landing's, born out of the particle at
    // the bottom (useStarField's `bang`), whose stars then gather into a 404 as a constellation. A touch on the sky lets
    // the 404 go (its stars go home) and a while later they gather again, in another colour; the particle, breathing and calling with
    // rings as on the landing's way in, takes you home.
    import { onBeforeUnmount, onMounted, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import Header from '../components/Header.vue';
    import { createStarField } from '../composables/useStarField.js';
    import { play } from '../composables/useSound.js';
    import { CHAKRA_WHEEL } from '../data/chakraColors.js';

    const router = useRouter();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sky = ref(null);
    const canvas = ref(null);
    const particle = ref(null);
    let field = null;
    let timer = 0;
    let shown = false;

    // The 404 as strokes in a box of its own (each digit 0..1 wide and tall), sampled into points for the stars
    const DIGIT_W = 0.62, GAP = 0.22;
    const four = (x0) => [
        { points: [[x0 + 0.45, 1], [x0 + 0.45, 0.5], [x0 + 0.45, 0], [x0 + 0.22, 0.32], [x0, 0.64], [x0 + 0.31, 0.64], [x0 + 0.62, 0.64]], closed: false },
    ];
    const zero = (x0) => [{
        closed: true,
        points: Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            return [x0 + DIGIT_W / 2 + Math.cos(a) * DIGIT_W / 2, 0.5 + Math.sin(a) * 0.5];
        }),
    }];

    const figure = () => {
        const box = sky.value.getBoundingClientRect();
        const total = 3 * DIGIT_W + 2 * GAP;
        const height = Math.min(box.height * 0.2, (box.width * 0.78) / total);
        const width = total * height;
        const left = (box.width - width) / 2;
        const top = box.height * 0.2;
        return [...four(0), ...zero(DIGIT_W + GAP), ...four(2 * (DIGIT_W + GAP))].map(({ points, closed }) => ({
            closed,
            points: points.map(([x, y]) => [left + x * height, top + y * height]),
        }));
    };

    const gather = () => {
        shown = true;
        // each time in another of the seven chakra colours, as the landing's constellations
        field?.constellation(figure(), { color: CHAKRA_WHEEL[Math.floor(Math.random() * CHAKRA_WHEEL.length)] });
    };

    // A touch on the sky: the 404 lets go, and gathers again a while later
    const scatter = () => {
        clearTimeout(timer);
        if (shown) {
            shown = false;
            field?.constellation(null);
            play('star');
            timer = setTimeout(gather, 3500);
        } else {
            gather();
        }
    };

    const goHome = () => {
        play('tap');
        router.push('/');
    };

    onMounted(() => {
        field = createStarField(canvas.value, sky.value, { onShoot: () => play('star'), held: !reduced });
        const box = particle.value.getBoundingClientRect();
        const frame = sky.value.getBoundingClientRect();
        field.bang(box.left + box.width / 2 - frame.left, box.top + box.height / 2 - frame.top);
        timer = setTimeout(gather, reduced ? 0 : 2600);
    });

    onBeforeUnmount(() => {
        clearTimeout(timer);
        field?.destroy();
    });
</script>

<template>
    <div class="content notFound">
        <Header :hasBack="true" :hasMenu="true" />
        <main ref="sky" @click="scatter">
            <canvas class="stars" ref="canvas"></canvas>
            <!-- (the 404 is drawn with the stars; here for screen readers) -->
            <h1 class="sr">404</h1>
            <section class="words">
                <h2>{{ $t("message.notFound") }}</h2>
                <p>{{ $t("message.notFoundShort") }}</p>
            </section>
            <button class="home" @click.stop="goHome">
                <span class="particle" ref="particle">
                    <span class="ring"></span>
                    <span class="ring two"></span>
                    <span class="dot"></span>
                </span>
                <span class="label">{{ $t("message.notFoundButton") }}</span>
            </button>
        </main>
    </div>
</template>

<style scoped>
    .notFound {
        height: auto;
        background: #143246;
    }

    main {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        box-sizing: border-box;
        min-height: 100svh;
        padding: 0 24px max(40px, 6svh);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        gap: 6svh;
        background: radial-gradient(ellipse at 50% 30%, #1b3e55 0%, #143246 60%);
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        user-select: none;
        -webkit-user-select: none;
    }

    .stars {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.2s ease-out;
    }

    .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
    }

    .words {
        max-width: 340px;
        text-align: center;
        animation: rise 1.4s cubic-bezier(0.22, 1, 0.36, 1) 2.2s both;
    }

    .words h2 {
        margin: 0 0 12px;
        color: #F7F8F1;
        font-size: min(34px, 8vw);
        line-height: 1.15;
        text-shadow: 0 0 18px rgba(247, 248, 241, 0.25);
    }

    .words p {
        margin: 0;
        color: rgba(247, 248, 241, 0.8);
        font-family: 'Nunito', helvetica, sans-serif;
        font-size: 17px;
        line-height: 1.5;
        white-space: pre-line;
    }

    @keyframes rise {
        from { opacity: 0; translate: 0 18px; }
        to { opacity: 1; translate: 0 0; }
    }

    /* The way home: the landing's particle, breathing and calling with rings, and its words under it */
    .home,
    .home:hover,
    .home:focus {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        width: auto;
        height: auto;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: none;
        box-shadow: none;
        color: #F7F8F1;
        cursor: pointer;
    }

    .home:focus-visible {
        outline: 1px dashed rgba(247, 248, 241, 0.5);
        outline-offset: 8px;
        border-radius: 12px;
    }

    .particle {
        position: relative;
        width: 72px;
        height: 72px;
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
        box-shadow: 0 0 10px 3px rgba(255, 246, 192, 0.9), 0 0 36px 10px rgba(230, 233, 115, 0.45);
        animation: breathe 4s ease-in-out infinite;
    }

    @keyframes breathe {
        0%, 100% { transform: scale(0.85); }
        45% { transform: scale(1.25); }
    }

    .ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 246, 192, 0.8);
        opacity: 0;
        transform: scale(0.2);
        animation: call 7s ease-out 3s infinite;
    }

    .ring.two {
        animation-delay: 3.5s;
    }

    @keyframes call {
        0% { opacity: 0; transform: scale(0.2); }
        6% { opacity: 0.85; }
        29%, 100% { opacity: 0; transform: scale(1.6); }
    }

    .label {
        font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
        font-size: 24px;
        color: #F7F8F1;
        animation: rise 1.4s cubic-bezier(0.22, 1, 0.36, 1) 2.6s both;
    }

    .home:hover .dot,
    .home:focus-visible .dot {
        box-shadow: 0 0 14px 5px rgba(255, 246, 192, 1), 0 0 48px 16px rgba(230, 233, 115, 0.6);
    }

    @media (prefers-reduced-motion: reduce) {
        .words, .label, .dot, .ring { animation: none; }
        .ring { display: none; }
    }
</style>
