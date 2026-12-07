<script setup>
	import { onMounted, onBeforeUnmount, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { inView, scroll } from "motion";

    import Header  from '../components/Header.vue';
    import Footer  from '../components/Footer.vue';

    import { createStarField } from '../composables/useStarField.js';
    import ModeSelector from '../components/ModeSelector.vue';
    import OracleScene from '../components/OracleScene.vue';
    import LandingIntro, { wantsIntro } from '../components/LandingIntro.vue';
    import { iconConstellation } from '../composables/iconConstellation.js';
    import { play } from '../composables/useSound.js';
    import MAZE_RUN from '../data/mazeRun.json';

    // The landing is one night: the first time, a particle of light opens into it (LandingIntro); then the sky with its
    // stars, Sid on his rug in the middle of it, and under him the two ways into the oracle (the full deck and The Nine),
    // each drawn in the sky as a constellation when looked at. Under the night, the dawn, with
    // the way into Sid's world (Algo Particular's truth went down to the footer, December 2026).

    const router = useRouter();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleNavigate = (url) => {
        router.push({ path: url });
    };

    // Into Sid's world: a light runs along the labyrinth's line from its entrance (scripts/make-maze-run.mjs,
    // mazeRun.json: its first stroke to the T, then its three branches, which reach their ends together), a particle of
    // light gathers at its middle as they arrive, then it rises and goes, and the world opens
    const going = ref(false);
    const away = ref(false);
    const runs = ref([]);
    const heads = ref([]);
    const core = ref(null);
    const TO_T = 800, BRANCHES = 480, GATHER = 260, RISE = 700;
    const enterWorld = () => {
        if (going.value) return;
        if (reducedMotion) return handleNavigate('/sid');
        going.value = true;
        play('sprout');
        const lengths = runs.value.map((el) => el?.getTotalLength?.() ?? 0);
        const start = performance.now();
        const ease = (t) => t * t * (3 - 2 * t);
        const step = (now) => {
            const ms = now - start;
            MAZE_RUN.forEach((run, i) => {
                // (the first stroke at its own pace, then the branches each over the same time, whatever their length)
                const t = run.from ? (ms - TO_T) / BRANCHES : ms / TO_T;
                const k = ease(Math.max(0, Math.min(1, t))), lit = lengths[i] * k;
                runs.value[i]?.setAttribute('stroke-dasharray', `${lit.toFixed(2)} ${(lengths[i] + 1).toFixed(2)}`);
                // (hidden until it starts: a dash of no length with a round cap is still a dot)
                runs.value[i]?.setAttribute('visibility', lit > 0.05 ? 'visible' : 'hidden');
                const head = heads.value[i];
                if (!head) return;
                const on = t > 0 && t < 1;
                head.setAttribute('opacity', on ? '1' : '0');
                if (on) { const p = runs.value[i].getPointAtLength(lit); head.setAttribute('cx', p.x.toFixed(2)); head.setAttribute('cy', p.y.toFixed(2)); }
            });
            const g = Math.max(0, Math.min(1, (ms - TO_T - BRANCHES * 0.6) / GATHER));
            core.value?.setAttribute('r', (2.6 * Math.sin(Math.PI * 0.5 * g)).toFixed(2));
            if (ms < TO_T + BRANCHES + GATHER) requestAnimationFrame(step);
            else away.value = true;
        };
        requestAnimationFrame(step);
        setTimeout(() => handleNavigate('/sid'), TO_T + BRANCHES + GATHER + RISE);
    };

    // The way in, the first time (or with ?intro); Sid's entrance waits for the sky to be born
    const intro = ref(wantsIntro());
    const sidWaits = ref(intro.value);

    //Night sky of the oracle block: twinkling stars and the odd shooting star
    const starCanvas = ref(null);
    let starField = null;

    // Constellations: the mode looked at (hover or focus, or held by a finger) is drawn in the sky with its stars
    const drawMode = (shown) => {
        const oracle = document.getElementById('oracle');
        const size = Math.min(oracle.clientWidth * 0.74, 340);
        starField?.constellation(shown ? iconConstellation(shown.icon, oracle, { size }) : null, { color: shown?.color });
    };

    const stops = [];

    // The night shows itself: the title rises, then the ways in one after the other, each with a star's sound,
    // and the frame's corners come in clockwise
    let revealed = false;
    const reveal = () => {
        if (revealed) return;
        revealed = true;
        document.querySelector('#oracle')?.classList.add('shown');
        if (reducedMotion) return;
        const enter = (el, { y = 24, delay = 0, duration = 1100, scale = 1 } = {}) => el?.animate(
            { opacity: [0, 1], translate: [`0 ${y}px`, '0 0'], scale: [scale, 1] },
            { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
        );
        enter(document.querySelector('#oracle h1'), { y: 20, delay: 200 });
        document.querySelectorAll('#oracle .mode').forEach((el, i) => {
            enter(el, { y: 18, scale: 0.9, delay: 900 + i * 260 });
            setTimeout(() => play('star'), 900 + i * 260);
        });
    };

    // The big bang: the sky's stars are thrown out of the particle (where it is on the screen); Sid comes in as they
    // settle, then the title and the ways in
    const bang = ({ x, y }) => {
        const box = document.getElementById('oracle').getBoundingClientRect();
        starField?.bang(x - box.left, y - box.top);
        setTimeout(() => { sidWaits.value = false; }, 700);
        setTimeout(reveal, 1300);
    };

    const endIntro = () => {
        intro.value = false;
        sidWaits.value = false;
        reveal();
    };

    onBeforeUnmount(() => {
        starField?.destroy();
        stops.forEach((stop) => stop());
    });

	onMounted (() => {
        starField = createStarField(starCanvas.value, document.getElementById('oracle'), { onShoot: () => play('star'), held: intro.value });
        if (!intro.value) reveal();

        if (!reducedMotion) {
            //Dawn: the navy of the night becomes coral while the way into the world rises
            const landing = document.querySelector('.landing');
            stops.push(scroll(({ y }) => {
                landing.style.setProperty('--dawn', Math.min(1, Math.max(0, y.progress)).toFixed(3));
            }, { target: document.querySelector('#uno h2'), offset: ['start 95%', 'start 30%'] }));

            //Its words come up (the labyrinth under them only calls)
            const lines = [...document.querySelectorAll('#uno .line')];
            lines.forEach((el) => { el.style.opacity = 0; });
            stops.push(inView('#uno h2', () => {
                lines.forEach((el, i) => {
                    el.style.opacity = '';
                    el.animate(
                        { opacity: [0, 1], translate: ['0 32px', '0 0'] },
                        { duration: 1300, delay: i * 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
                    );
                });
            }, { amount: 0.6 }));
        }
    });
</script>

<template>
	<div class="landing">
        <LandingIntro v-if="intro" @bang="bang" @done="endIntro" />

        <Header :hasMenu="true">
            <template v-slot:logo>
                <img alt="Algo Particular" src="../assets/SeedWhite.svg" loading="lazy">
            </template>
        </Header>

        <section id="oracle" data-cursor="yellow">
            <canvas class="star-field" ref="starCanvas"></canvas>
            <h1>{{ $t("landing.oracleTitle") }}</h1>

            <div class="gfx">
                <OracleScene :wait="sidWaits" />
                <!-- the frame's four corners, round Sid and his rug -->
                <div class="corner topLeft"></div>
                <div class="corner topRight"></div>
                <div class="corner bottomRight"></div>
                <div class="corner bottomLeft"></div>
            </div>

            <ModeSelector @show="drawMode" />
        </section>

        <div id="colorMe">
            <section id="uno">
                <h2><span class="line">{{ $t('landing.worldTitle') }}</span></h2>
                <!-- the labyrinth of the menu: the way into Sid's world. Touched, a light runs along its line from its
                     entrance to its ends and its middle, and it rises and goes, as the little labyrinths of the world do when found -->
                <a class="world" :class="{ going, away }" href="/sid" :aria-label="$t('landing.worldEnter')" :title="$t('landing.worldEnter')" @click.prevent="enterWorld">
                    <svg viewBox="0 0 40 40" aria-hidden="true">
                        <path class="maze" fill-rule="evenodd" clip-rule="evenodd" d="M3.25 20.7531C3.25 11.6495 10.7274 4.25 20 4.25C29.2726 4.25 36.75 11.6495 36.75 20.7531C36.75 24.542 35.8392 27.2447 34.5482 29.1894C33.2539 31.139 31.5225 32.4089 29.7552 33.239C27.981 34.0724 26.1898 34.4524 24.8297 34.6213C24.1529 34.7053 23.5916 34.736 23.2044 34.7459C23.011 34.7508 22.8618 34.7505 22.7641 34.7491C22.7153 34.7484 22.6794 34.7475 22.6574 34.7468L22.634 34.746L22.6329 34.7459L22.6317 34.7459L22.6037 34.7445H22.5733C20.4074 34.7445 18.6767 33.0129 18.6767 30.9184V27.1256H22.6027C26.1438 27.1256 29.0581 24.2967 29.0581 20.7645C29.0581 15.8155 24.9841 11.8479 20 11.8479C15.0159 11.8479 10.9419 15.8155 10.9419 20.7645C10.9419 21.4549 11.5016 22.0145 12.1919 22.0145C12.8823 22.0145 13.4419 21.4549 13.4419 20.7645C13.4419 17.2391 16.3534 14.3479 20 14.3479C23.6466 14.3479 26.5581 17.2391 26.5581 20.7645C26.5581 22.8731 24.8064 24.6256 22.6027 24.6256H18.6767V20.7531C18.6767 20.0568 19.2564 19.4651 20 19.4651C20.7526 19.4651 21.3233 20.0526 21.3233 20.7531C21.3233 21.4435 21.883 22.0031 22.5733 22.0031C23.2637 22.0031 23.8233 21.4435 23.8233 20.7531C23.8233 18.6394 22.1007 16.9651 20 16.9651C17.9169 16.9651 16.1767 18.6353 16.1767 20.7531V24.6256H12.2054C10.0017 24.6256 8.25 22.8731 8.25 20.7645C8.25 14.432 13.4944 9.25 20 9.25C26.5064 9.25 31.75 14.4196 31.75 20.7645C31.75 23.3847 31.1478 25.182 30.3304 26.4276C29.5125 27.6739 28.4211 28.4563 27.2979 28.9504C26.165 29.4489 25.013 29.6472 24.1291 29.7168C23.6908 29.7513 23.3281 29.7534 23.08 29.7473C22.9562 29.7443 22.8617 29.7393 22.8015 29.7353C22.7714 29.7333 22.7499 29.7316 22.7377 29.7306L22.7282 29.7298L22.7261 29.7296C22.0407 29.6615 21.429 30.1611 21.3591 30.8468C21.2892 31.5336 21.7892 32.1471 22.476 32.217L22.6027 30.9735C22.476 32.217 22.4767 32.2171 22.4774 32.2172L22.4832 32.2177L22.4941 32.2188L22.5274 32.2217C22.5545 32.224 22.5914 32.2269 22.6374 32.2299C22.7295 32.236 22.8584 32.2427 23.0189 32.2466C23.3394 32.2544 23.789 32.2513 24.3254 32.2091C25.3911 32.1251 26.8384 31.8839 28.3048 31.2387C29.781 30.5892 31.2889 29.5236 32.4205 27.7993C33.5525 26.0743 34.25 23.7784 34.25 20.7645C34.25 12.9943 27.8421 6.75 20 6.75C12.157 6.75 5.75 13.0084 5.75 20.7645C5.75 24.2967 8.66427 27.1256 12.2054 27.1256H16.1767V30.9184C16.1767 34.4175 19.0453 37.2307 22.5476 37.2444L22.5778 37.2455C22.6141 37.2467 22.6649 37.248 22.729 37.2489C22.8573 37.2507 23.0395 37.2509 23.268 37.2451C23.7245 37.2334 24.3684 37.1978 25.1378 37.1022C26.6702 36.9119 28.7357 36.4799 30.8181 35.5018C32.9075 34.5204 35.0328 32.9795 36.631 30.5721C38.2324 28.1599 39.25 24.9597 39.25 20.7531C39.25 10.2363 30.6207 1.75 20 1.75C9.37931 1.75 0.75 10.2363 0.75 20.7531C0.75 27.0618 5.92598 32.1421 12.28 32.1421C12.9704 32.1421 13.53 31.5825 13.53 30.8921C13.53 30.2018 12.9704 29.6421 12.28 29.6421C7.27402 29.6421 3.25 25.6486 3.25 20.7531Z" />
                        <g class="run">
                            <path v-for="(run, i) in MAZE_RUN" :key="i" :ref="(el) => (runs[i] = el)" :d="run.d" stroke-dasharray="0 999" visibility="hidden" />
                        </g>
                        <circle v-for="(run, i) in MAZE_RUN" :key="'h' + i" :ref="(el) => (heads[i] = el)" class="head" r="1.9" opacity="0" />
                        <circle ref="core" class="core" cx="20" cy="20.75" r="0" />
                    </svg>
                    <span class="ring"></span><span class="ring two"></span>
                </a>
            </section>
        </div>

        <Footer />
	</div>
</template>

<!-- The night -->
<style scoped>
    #oracle {
        /* Room for the header over it */
        --top: max(92px, calc(env(safe-area-inset-top) + 84px));
        position: relative;
        isolation: isolate;
        overflow-x: clip;
        box-sizing: border-box;
        width: 100vw;
        /* One screen: the title, Sid and the ways in; a short phone lets it grow instead of squeezing Sid */
        min-height: 100svh;
        padding: var(--top) 0 max(28px, 4svh);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        background-color: #143246;
    }

    /* The sky: its own live stars, fading into the dawn at the bottom of the block */
    .star-field {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.2s ease-out;
    }

    /* Until the night is shown, its words and its ways in wait (they come in with reveal) */
    #oracle:not(.shown) h1,
    #oracle:not(.shown) :deep(.modes) {
        opacity: 0;
    }

    h1 {
        margin: 0;
        padding: 0 20px;
        color: #F7F8F1;
        font-size: min(34px, 7.6vw);
        line-height: 1.15;
        text-align: center;
        text-wrap: balance;
        letter-spacing: 0.01em;
        text-shadow: 0 0 18px rgba(247, 248, 241, 0.25);
    }

    /* Sid and his rug, whole, in the middle: the drawing is wider than tall (OracleScene's canvas reaches past it) */
    .gfx {
        position: relative;
        flex-shrink: 0;
        /* How far the corners stand out of the drawing: on a phone they stay on the screen */
        --side: -3%;
        width: min(86vw, 600px);
        aspect-ratio: 1.2;
        max-height: 58svh;
        margin: auto 0;
    }

    /* The frame's four corners round Sid and his rug, a little outside his drawing. They come in clockwise once the
       night is shown */
    .corner {
        background-image: url('../assets/oracle/corner.webp');
        background-size: contain;
        background-repeat: no-repeat;
        /* Their dark outlines would vanish into the navy */
        filter: drop-shadow(0 0 8px rgba(164, 218, 217, 0.45));
        position: absolute;
        z-index: 1;
        width: 24%;
        aspect-ratio: 1;
        pointer-events: none;
        opacity: 0;
        scale: 0.8;
        transition: opacity 900ms ease-out, translate 1200ms cubic-bezier(0.22, 1, 0.36, 1), scale 1200ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .corner.topLeft { top: -2%; left: var(--side); translate: -30px -30px; }
    .corner.topRight { top: -2%; right: var(--side); transform: scaleX(-1); translate: 30px -30px; transition-delay: 150ms; }
    .corner.bottomRight { bottom: -4%; right: var(--side); transform: scale(-1, -1); translate: 30px 30px; transition-delay: 300ms; }
    .corner.bottomLeft { bottom: -4%; left: var(--side); transform: scaleY(-1); translate: -30px 30px; transition-delay: 450ms; }

    #oracle.shown .corner {
        opacity: 1;
        scale: 1;
        translate: 0 0;
    }

    /* DESKTOP */
    @media screen and (min-width: 769px) {
        #oracle {
            gap: 20px;
            padding-bottom: 5vh;
        }

        h1 {
            font-size: 46px;
        }

        .gfx {
            --side: -8%;
            width: min(70vh, 46vw);
            max-height: 52vh;
        }

    }

    @media (prefers-reduced-motion: reduce) {
        .corner {
            transition: none;
        }
    }
</style>

<!-- The dawn: the way into Sid's world -->
<style scoped>
    /* From the navy of the night into the coral of the dawn, as the scroll goes on, and into the cream of the footer */
    #colorMe {
        background-color: #143246;
    }

    #uno {
        position: relative;
        isolation: isolate;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        gap: 12px;
        width: 100vw;
        height: 150vh;
        padding-top: 20vh;
        box-sizing: border-box;
        background: linear-gradient(180deg, #143246 0%, #6A428D 30%, #FF6F61 60%, #FF6F61 82%, #F7F8F1 100%);
    }

    /* Dawn: the whole screen turns from the navy of the night to coral as the world's title comes up (--dawn goes 0..1, set
       from the script). Mixed in oklch so it passes through violet and rose, not mud. */
    @supports (color: color-mix(in oklch, red 50%, blue)) {
        .landing {
            --dawn: 0;
            --sunrise: color-mix(in oklch, #FF6F61 calc(var(--dawn) * 100%), #143246);
        }

        #uno {
            background: linear-gradient(180deg, #143246 0%, var(--sunrise) 22%, var(--sunrise) 82%, #F7F8F1 100%);
        }
    }

    /* The labyrinth into Sid's world, under its title: the icon of the menu, whole in cream, drawn inline (Lab.svg's
       path) so it can be gone through when touched. Now and then rings of light go out of it, as out of the particle
       that opens the landing, so it reads as something to touch; touched or hovered it lights up */
    #uno .world {
        position: relative;
        display: block;
        flex: 0 0 auto;
        width: 48px;
        min-width: 48px;
        height: 48px;
        margin-top: 40px;
        filter: drop-shadow(0 0 6px rgba(247, 248, 241, 0.45));
        transition: filter 250ms ease-out, transform 250ms ease-out;
        -webkit-tap-highlight-color: transparent;
    }

    #uno .world svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
    }

    #uno .world .maze {
        fill: #F7F8F1;
    }

    #uno .world .core {
        fill: #FFF6C0;
        filter: drop-shadow(0 0 3px #FFF6C0);
    }

    /* The light that runs along its line (the script draws it on, `enterWorld`), with a brighter head where it is */
    #uno .world .run path {
        fill: none;
        stroke: #FFF6C0;
        stroke-width: 2.7;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 1.2px #FFF6C0);
    }

    #uno .world .head {
        fill: #FFFFFF;
        filter: drop-shadow(0 0 2px #FFF6C0) drop-shadow(0 0 4px rgba(255, 246, 192, 0.8));
    }

    /* Touched, it glows while the light runs; then it rises away */
    #uno .world.going {
        pointer-events: none;
        filter: drop-shadow(0 0 8px rgba(255, 246, 192, 0.55));
        transform: scale(1.12);
    }

    /* (its line goes faint, so the light is seen running along it) */
    #uno .world .maze {
        transition: fill-opacity 220ms ease-out;
    }

    #uno .world.going .maze {
        fill-opacity: 0.32;
    }

    #uno .world.going .ring {
        animation: none;
    }

    #uno .world.away {
        animation: world-go 700ms cubic-bezier(0.55, 0, 0.45, 1) forwards;
    }

    @keyframes world-go {
        0% { filter: drop-shadow(0 0 16px rgba(255, 246, 192, 1)); transform: scale(1.12); opacity: 1; }
        100% { filter: drop-shadow(0 0 22px rgba(255, 246, 192, 0)); transform: translateY(-64px) scale(0.6); opacity: 0; }
    }

    /* Two rings, one after the other, then a rest: the particle's call (LandingIntro), every 7 s */
    #uno .world .ring {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 96px;
        height: 96px;
        margin: -48px 0 0 -48px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 246, 192, 0.85);
        box-sizing: border-box;      /* (its border inside its 96 px, so it rings round the labyrinth's very middle) */
        opacity: 0;
        transform: scale(0.3);
        pointer-events: none;
        animation: world-call 7s ease-out 1.2s infinite;
    }

    #uno .world .ring.two {
        animation-delay: 1.7s;
    }

    @keyframes world-call {
        0% { opacity: 0; transform: scale(0.3); }
        6% { opacity: 0.85; }
        29%, 100% { opacity: 0; transform: scale(1.5); }
    }

    #uno .world:not(.going):hover,
    #uno .world:not(.going):focus-visible,
    #uno .world:not(.going):active {
        filter: drop-shadow(0 0 12px rgba(247, 248, 241, 0.95));
        transform: scale(1.08);
    }

    @media (prefers-reduced-motion: reduce) {
        #uno .world .ring {
            display: none;
        }
    }

    #uno h2 .line {
        display: block;
        /* The global span rule paints spans grey */
        color: inherit;
    }

    #uno h2 {
        color: #F7F8F1;
        letter-spacing: 0.01em;
        margin: 0;
        padding: 0;
        white-space: pre-line;
        text-align: center;
        line-height: 1.15;
        /* As the night's title, over the oracle */
        font-size: min(34px, 7.6vw);
        padding: 0 20px;
        text-wrap: balance;
        white-space: normal;
    }

    /* DESKTOP */
    @media screen and (min-width: 769px) {
        #uno h2 {
            font-size: 46px;
        }

        #uno .world {
            width: 56px;
            min-width: 56px;
            height: 56px;
            margin-top: 56px;
        }
    }
</style>
