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

    // The landing is one night: the first time, a particle of light opens into it (LandingIntro); then the sky with its
    // stars, Sid on his rug in the middle of it, and under him the two ways into the oracle (the full deck and The Nine),
    // each drawn in the sky as a constellation when looked at. Under the night, the dawn of the quote, and under it,
    // hidden, the way into Sid's world.

    const router = useRouter();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleNavigate = (url) => {
        router.push({ path: url });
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
            //Dawn: the navy of the night becomes coral while the quote rises
            const landing = document.querySelector('.landing');
            stops.push(scroll(({ y }) => {
                landing.style.setProperty('--dawn', Math.min(1, Math.max(0, y.progress)).toFixed(3));
            }, { target: document.querySelector('#uno h2'), offset: ['start 95%', 'start 30%'] }));

            //The quote comes up line by line (the labyrinth under it is left alone: hidden, it only breathes)
            const quote = [...document.querySelectorAll('#uno h2 .line')];
            quote.forEach((el) => { el.style.opacity = 0; });
            stops.push(inView('#uno h2', () => {
                quote.forEach((el, i) => {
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
                <h2><span class="line" v-for="(line, i) in $t('landing.uno').split('\n')" :key="i">{{ line }}</span></h2>
                <!-- the labyrinth of the footer and the menu: the way into Sid's world -->
                <a class="world" href="/sid" :aria-label="$t('nav.lab')" :title="$t('nav.lab')" @click.prevent="handleNavigate('/sid')"><span class="ring"></span><span class="ring two"></span></a>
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

<!-- UNO Quote -->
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
        gap: 16px;
        width: 100vw;
        height: 150vh;
        padding-top: 20vh;
        box-sizing: border-box;
        background: linear-gradient(180deg, #143246 0%, #6A428D 30%, #FF6F61 60%, #FF6F61 82%, #F7F8F1 100%);
    }

    /* Dawn: the whole screen turns from the navy of the night to coral as the quote comes up (--dawn goes 0..1, set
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

    /* The labyrinth into Sid's world, under the quote: the icon of the footer and the menu, whole in cream. Now and
       then rings of light go out of it, as out of the particle that opens the landing, so it reads as something to
       touch; touched or hovered it lights up. The icon is a mask on ::before (a mask clips its own shadow, so the glow
       is on the link) */
    #uno .world {
        position: relative;
        display: block;
        flex: 0 0 auto;
        width: 48px;
        min-width: 48px;
        height: 48px;
        margin-top: 56px;
        filter: drop-shadow(0 0 6px rgba(247, 248, 241, 0.45));
        transition: filter 250ms ease-out, transform 250ms ease-out;
        -webkit-tap-highlight-color: transparent;
    }

    #uno .world::before {
        content: '';
        position: absolute;
        inset: 0;
        background-color: #F7F8F1;
        -webkit-mask: url('../assets/icon/Lab.svg') center / contain no-repeat;
        mask: url('../assets/icon/Lab.svg') center / contain no-repeat;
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

    #uno .world:hover,
    #uno .world:focus-visible,
    #uno .world:active {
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
        line-height: 130%;
        font-size: 32px;
    }

    /* DESKTOP */
    @media screen and (min-width: 769px) {
        #uno h2 {
            font-size: 48px;
        }

        #uno .world {
            width: 56px;
            min-width: 56px;
            height: 56px;
            margin-top: 72px;
        }
    }
</style>
