<script setup>
	import { onMounted, onBeforeUnmount, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { inView, scroll } from "motion";

    import Header  from '../components/Header.vue';
    import Footer  from '../components/Footer.vue';

    import { KinesisContainer, KinesisElement} from 'vue-kinesis';
    import { createStarField } from '../composables/useStarField.js';
    import { createHeroSpiral } from '../composables/useHeroSpiral.js';
    import { createCharacterLife } from '../composables/useCharacterLife.js';
    import ModeSelector from '../components/ModeSelector.vue';
    import OracleScene from '../components/OracleScene.vue';
    import { iconConstellation } from '../composables/iconConstellation.js';
    import { play } from '../composables/useSound.js';
    import { assetUrl } from '../assetUrl.js';
    
    const router = useRouter();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    //handle navigation
    const handleNavigate = (url) => {
        router.push({ path: url }); //, replace: true
    };


    //Cells and particles in three.js; the static cells come back if WebGL is not available
    const cellCanvas = ref(null);
    const cellsFallback = ref(false);
    let cellField = null;

    //Dotted spiral of the hero character, drawn on a canvas over his picture
    const spiralCanvas = ref(null);
    let spiral = null;

    //Night sky of the oracle block: twinkling stars and the odd shooting star
    const starCanvas = ref(null);
    let starField = null;
    let unmounted = false;

    // Constellations: the mode looked at (hover or focus, or held by a finger) is drawn in the sky with its stars
    const drawMode = (shown) => {
        const oracle = document.getElementById('oracle');
        const size = Math.min(oracle.clientWidth * 0.74, 340);
        starField?.constellation(shown ? iconConstellation(shown.icon, oracle, { size }) : null, { color: shown?.color });
    };

    const stopCorners = [];
    const stopReveals = [];

    onBeforeUnmount(() => {
        unmounted = true;
        cellField?.destroy();
        spiral?.destroy();
        starField?.destroy();
        stopCorners.forEach((stop) => stop());
        stopReveals.forEach((stop) => stop());
    });

    // //ON MOUNTED
	onMounted (() => {         
        spiral = createHeroSpiral(spiralCanvas.value, { animate: !reducedMotion });
        starField = createStarField(starCanvas.value, document.getElementById('oracle'), { onShoot: () => play('star') });

        import('../composables/useCellField.js')
            .then(({ createCellField }) => createCellField(cellCanvas.value, document.getElementById('hero')))
            .then((field) => { unmounted ? field.destroy() : (cellField = field); })
            .catch((error) => {
                console.warn('Cell field unavailable, using static cells', error);
                cellsFallback.value = true;
            });

        if (!reducedMotion) {
            //Entrance, once the violet block comes into view (it follows the oracle): the title rises first, then the
            //particle settles in. translate/scale are independent properties so they do not fight the parallax, which owns transform.
            const enter = (el, { y = 24, scale = 1, delay = 0, duration = 1100 }) => el.animate(
                { opacity: [0, 1], translate: [`0 ${y}px`, '0 0'], scale: [scale, 1] },
                { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }
            );
            //Once settled, the character lives (see useCharacterLife): floats, breathes and reacts to the pointer.
            //The kinesis parallax keeps the vertical transform; everything there goes through independent properties.
            let scrollLift = 0;                                     //set by the scroll handler below
            const heroTitle = document.querySelector('#hero h1');
            const particle = document.querySelector('#hero .splash.particle');
            const life = createCharacterLife(particle, document.getElementById('hero'), { spiral, getLift: () => scrollLift });
            stopReveals.push(() => life.destroy());
            heroTitle.style.opacity = 0;
            particle.style.opacity = 0;
            stopReveals.push(inView('#hero', () => {
                heroTitle.style.opacity = particle.style.opacity = '';
                enter(heroTitle, { y: 28, delay: 150 });
                enter(particle, { y: 40, scale: 0.88, delay: 350, duration: 1600 }).finished.then(life.start).catch(() => {});
            }, { amount: 0.35 }));

            //Leaving the hero: the title lifts and fades while the particle drifts up slower, before the dawn of the quote
            const heroTitleBox = document.querySelector('#hero > .title');
            stopCorners.push(scroll(({ y }) => {
                const p = Math.min(1, Math.max(0, y.progress));
                heroTitleBox.style.opacity = 1 - p * 1.4;
                heroTitleBox.style.translate = `0 ${-p * 60}px`;
                scrollLift = -p * 110;
            }, { target: document.getElementById('hero'), offset: ['start start', 'end 40%'] }));

            //The navy of the oracle turns into the violet of the hero while the seam between them rises through the screen
            //(--mix: 0 is the violet, so it stays violet without motion; 1 is the navy)
            const landing = document.querySelector('.landing');
            stopCorners.push(scroll(({ y }) => {
                landing.style.setProperty('--mix', (1 - Math.min(1, Math.max(0, y.progress))).toFixed(3));
            }, { target: document.getElementById('hero'), offset: ['start end', 'start 45%'] }));

            //Dawn: the violet becomes orange while the quote rises, after the seam with the hero has left the screen
            stopCorners.push(scroll(({ y }) => {
                landing.style.setProperty('--dawn', Math.min(1, Math.max(0, y.progress)).toFixed(3));
            }, { target: document.querySelector('#uno h2'), offset: ['start 62%', 'start 18%'] }));

            //Leaving the oracle block: the copy and the illustration sink into the dark before the sky turns violet
            const oracleCopy = document.querySelector('#oracle .copy');
            const oracleGfx = document.querySelector('#oracle .gfx');
            stopCorners.push(scroll(({ y }) => {
                const p = Math.min(1, Math.max(0, y.progress));
                oracleCopy.style.opacity = oracleGfx.style.opacity = 1 - p;
                oracleCopy.style.translate = `0 ${-p * 40}px`;
                oracleGfx.style.translate = `0 ${-p * 70}px`;
            }, { target: document.getElementById('oracle'), offset: ['end 85%', 'end 35%'] }));

        }

        //The oracle block frames itself while scrolling: its four corners appear one by one, clockwise.
        //The corners are mirrored with transform, so they animate through the independent scale/translate properties.
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            [
                ['.corner.topLeft', -1, -1, ['start 55%', 'start 30%']],
                ['.corner.topRight', 1, -1, ['start 38%', 'start 14%']],
                ['.corner.bottomRight', 1, 1, ['start 92%', 'start 62%']],
                ['.corner.bottomLeft', -1, 1, ['start 80%', 'start 52%']],
            ].forEach(([selector, dx, dy, offset]) => {
                //On a phone the top two sit over Sid (inside .gfx) and the frame's own are hidden: each animates on its own
                document.querySelectorAll(selector).forEach((corner) => {
                corner.style.opacity = 0;
                stopCorners.push(scroll(({ y }) => {
                    const eased = 1 - (1 - Math.min(1, Math.max(0, y.progress))) ** 3;
                    corner.style.opacity = eased;
                    corner.style.scale = 0.75 + 0.25 * eased;
                    corner.style.translate = `${dx * 40 * (1 - eased)}px ${dy * 40 * (1 - eased)}px`;
                }, { target: corner, offset }));
                });
            });
        }

        //The text of the oracle block arrives one after the other when it comes into view.
        //Independent translate/scale/rotate are used so they do not fight the parallax, which owns transform.
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const pick = (selector) => document.querySelector('#oracle ' + selector);
            const copy = ['.copy .heading h3', '.copy > p', '.copy .modes'].map(pick);
            copy.forEach((el) => { el.style.opacity = 0; });

            const reveal = ({ el, y = 24, scale = 1, delay = 0, duration = 900, origin, composite = 'replace' }) => {
                if (origin) el.style.transformOrigin = origin;
                const animation = el.animate(
                    { opacity: [0, 1], translate: [`0 ${y}px`, '0 0'], scale: [scale, 1] },
                    { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards', composite }
                );
                el.style.opacity = '';
                return animation.finished;
            };
            //The quote comes up line by line, and the labyrinth into Sid's world after it
            const quote = [...document.querySelectorAll('#uno h2 .line'), document.querySelector('#uno .world')];
            quote.forEach((el) => { el.style.opacity = 0; });
            stopReveals.push(inView('#uno h2', () => {
                quote.forEach((el, i) => reveal({ el, y: 32, delay: i * 450, duration: 1300 }));
            }, { amount: 0.6 }));

            stopReveals.push(inView('#oracle .copy', () => {
                copy.forEach((el, i) => reveal({ el, delay: i * 140 }));
            }, { amount: 0.5 }));

        }
    });
</script>

<template>
	<div class="landing">
        <Header :hasMenu="true">
            <template v-slot:logo>
                <img alt="Algo Particular" src="../assets/SeedWhite.svg" loading="lazy">
            </template>
        </Header>
       
        <kinesis-container id="oracle" data-cursor="yellow" tag="section" easing="cubic-bezier(0.23, 1, 0.32, 1)" event="scroll" :active="!reducedMotion">
            <canvas class="star-field" ref="starCanvas"></canvas>
            <div class="corner topLeft"></div>
            <div class="corner bottomLeft"></div>
            <div class="corner topRight"></div>
            <div class="corner bottomRight"></div>
            <div class="copy">
                <div class="heading">
                    <h3>{{ $t("landing.oracleTitle") }}</h3>
                </div>
                <p>{{ $t("praxis.praxisIntro") }}</p>
                <ModeSelector @show="drawMode" />
            </div>
        
            <div class="gfx">
                <OracleScene />
                <!-- on a phone the four corners are here, framing Sid and his rug, under the ways in -->
                <div class="corner topLeft overSid"></div>
                <div class="corner topRight overSid"></div>
                <div class="corner bottomLeft overSid"></div>
                <div class="corner bottomRight overSid"></div>
            </div>
        </kinesis-container>

        <kinesis-container id="hero" tag="section" easing="cubic-bezier(0.23, 1, 0.32, 1)" :perspective="100" :active="!reducedMotion">
            <div class="title">
                <kinesis-element
                    tag="h1">
                    {{ $t("landing.intro") }}
                </kinesis-element>
            </div>
            
            <!-- The character and his spiral are separate layers: the picture is just him, the dots are drawn and animated on the canvas -->
            <kinesis-element
                class="splash particle"
                tag="div"
                :strength="30"
                axis="y"
                type="translate">
                <img class="character" :src="assetUrl('/assets/hero/character.webp')" alt="" draggable="false">
                <canvas class="spiral" ref="spiralCanvas"></canvas>
            </kinesis-element>
            <canvas class="cell-field" ref="cellCanvas"></canvas>

            <template v-if="cellsFallback">
            <kinesis-element 
                class="splash cell one"
                tag="img"
                :src="assetUrl('/assets/hero/cell-one.webp')"
                loading=”lazy”
                :strength="20"   
                axis="x"
                transformOrigin="top left"
                type="translate"/>
            <kinesis-element 
                class="splash cell two"
                tag="img"
                :src="assetUrl('/assets/hero/cell-two.webp')"
                loading=”lazy”
                :strength="40"
                transformOrigin="bottom right"
                type="translate"/>
            <kinesis-element 
                class="splash cell three"
                tag="img"
                :src="assetUrl('/assets/hero/cell-three.webp')"
                loading=”lazy”
                :strength="10"
                transformOrigin="bottom left"
                type="translate"/>
            </template>

            <kinesis-element 
                class="splash background"
                :strength="1"
                type="depth"/>        
        </kinesis-container>

        <div id="colorMe">
            <section id="uno">
                <h2><span class="line" v-for="(line, i) in $t('landing.uno').split('\n')" :key="i">{{ line }}</span></h2>
                <!-- the labyrinth of the footer and the menu: the way into Sid's world -->
                <a class="world" href="/sid" :aria-label="$t('nav.lab')" :title="$t('nav.lab')" @click.prevent="handleNavigate('/sid')"></a>
            </section>
        </div>

        <Footer />
	</div>
</template>

<!-- Hero -->
<style scoped>
    section {
        height: 100vh;
        width: 100vw;
        position: relative;
    }

    /* HERO */
    /* It follows the oracle block: as its top comes up, the navy of the oracle turns into its violet (--mix goes 1..0, set
       from the script; 0, the violet, without motion). The hero and the bottom of the oracle block share --tint, so the
       seam between them never shows a different color. */
    .landing {
        --mix: 0;
        --tint: #6A428D;
    }

    @supports (color: color-mix(in srgb, red 50%, blue)) {
        .landing {
            --tint: color-mix(in srgb, #143246 calc(var(--mix) * 100%), #6A428D);
        }
    }

    #hero {
        background-color: var(--tint);
        height: 115vh;
        min-height: 667px;
        padding: 5vh 0;
        /* The background layer overflows on purpose (see .splash.background): that must not make the page scroll sideways */
        overflow-x: clip;
    }

    h1 {
        color: #F7F8F1;
        position: absolute;
        z-index: 10;
        top: 23vh;
        left: 7vw; 
        
        text-align: center;
        width: 86vw;        
        font-size: 36px;
        letter-spacing: 1px;
        line-height: 120%;
    }

    .splash {        
        position: absolute;
        z-index: 3;
        height: auto;
        
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;        
    }

.cell-field {
        position: absolute;
        inset: 0;
        z-index: 3;
        width: 100%;
        height: 100%;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.4s ease-out;
    }

    .splash.particle .character {
        display: block;
        width: 100%;
        height: auto;
        user-select: none;
    }

    .splash.particle .spiral {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }

    .splash.particle {
        /* The picture covers the title's area: clicks must go through to the hero's link */
        pointer-events: none;
        z-index: 9;        
        width: 80vw;
        aspect-ratio: 868 / 1027;

        top: 36vh;
        left: 10vw;
    }

    .splash.cell.one {
        width: 27vw;

        top: 69vh;
        right: 9vw;            
    }

    .splash.cell.two {
        width: 23vw;

        top: 7vh;
        right: 18vw;
    }
    .splash.cell.three {
        width: 27vw;

        top: 88vh;
        left: 9vw;
    }    

    /* The hero's content fades in out of the oracle's dusk and out into its own violet, where the dawn of the quote begins */
    .splash.background,
    .cell-field {
        -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 60%, transparent 100%);
        mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 60%, transparent 100%);
    }

    .splash.background {
        /* Only decoration: it must not take the clicks meant for the title */
        pointer-events: none;
        background-image: url('../assets/hero/background.webp');
        background-size: cover;
        
        /* Bigger than the hero on every side: this layer is tilted in 3D by the pointer (kinesis "depth"), and a layer
           exactly the size of the screen shows its own edge as a hard vertical cut when it turns */
        top: -8%;
        left: -12vw;
        z-index: 0;
        width: 124vw;
        height: 116%;
    }

    /* DESKTOP */
    @media screen and (min-width: 769px) {
        h1 {
            top: 50vh;
            left: 42vw; 
            
            width: 36vw;        
            font-size: 40px;
            letter-spacing: 3px;
            line-height: 130%;
        }

        .splash.particle {
            width: 36vw;

            top: 20vh;
            left: 11vw;
        }

        .splash.cell.one {
            width: 13vw;

            top: 63vh;
            right: 9vw;
        }

        .splash.cell.two {
            width: 12vw;

            top: 13vh;
            left: auto;
            right: 20vw;
        }

        .splash.cell.three {
            width: 15vw;

            top: 73vh;
            left: 3vw;
        }

    }
</style>

<!-- Oracle -->
<style scoped>
    /* ORACLE */
    /* The tint at several opacities, for the soft bottom of the block */
    .landing {
        --tint-82: rgba(106, 66, 141, 0.82);
        --tint-55: rgba(106, 66, 141, 0.55);
        --tint-28: rgba(106, 66, 141, 0.28);
        --tint-10: rgba(106, 66, 141, 0.1);
        --tint-0: rgba(106, 66, 141, 0);
    }

    @supports (color: color-mix(in srgb, red 50%, blue)) {
        .landing {
            --tint-82: color-mix(in srgb, var(--tint) 82%, transparent);
            --tint-55: color-mix(in srgb, var(--tint) 55%, transparent);
            --tint-28: color-mix(in srgb, var(--tint) 28%, transparent);
            --tint-10: color-mix(in srgb, var(--tint) 10%, transparent);
            --tint-0: color-mix(in srgb, var(--tint) 0%, transparent);
        }
    }

    #oracle {
        /* It opens the page: room for the header over it, and some air */
        --top: 120px;
        /* Height of the zone at its bottom where the navy rises into the violet of the hero, under the content, which is all on the dark */
        --dusk: 36vh;
        box-sizing: border-box;
        padding-top: var(--top);
        /* on a phone the bottom corners hang under the drawing (.overSid), over the navy, before the dusk */
        padding-bottom: calc(var(--dusk) + 24vw);
        background-color: #143246;
        /* The bottom of the block is the violet of the hero, eased up into the navy */
        background-image: linear-gradient(0deg,
            var(--tint) 0%,
            var(--tint-82) 14%,
            var(--tint-55) 32%,
            var(--tint-28) 52%,
            var(--tint-10) 74%,
            var(--tint-0) 100%);
        background-size: 100% var(--dusk);
        background-position: bottom;
        background-repeat: no-repeat;
        isolation: isolate;
        overflow-x: clip;

        display: flex;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        /* On a phone the top corners hang over Sid in this gap (see .overSid), with air above them */
        gap: calc(16vw + 40px);
        width: 100vw;
        min-height: calc(115vh + var(--dusk));
        /* Every section is 100vh tall (above): this one grows with what it holds, so a short phone never squeezes it */
        height: auto;
    }

    /* The sky fades out at the bottom, as the navy turns violet */
    .star-field {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: -1;
        pointer-events: none;
        opacity: 0;
        transition: opacity 1.2s ease-out;
        -webkit-mask-image: linear-gradient(to top, transparent 0, transparent calc(var(--dusk) * 0.15), #000 calc(var(--dusk) * 0.95));
        mask-image: linear-gradient(to top, transparent 0, transparent calc(var(--dusk) * 0.15), #000 calc(var(--dusk) * 0.95));
    }

    .copy {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 20px;
    }

    /* Centred with auto margins, not justify-content: when the block is taller than a short phone, centring pushed the
       title up under the header; auto margins never go below zero */
    #oracle .copy {
        width: 90vw;
        margin-top: auto;
        /* On a phone the invitation and the ways in fill the first screen, centred in what is left of it, and Sid's
           head peeks at its bottom edge, the same on every phone (it used to be cut anywhere, at the rug or the neck):
           his head is at the top of .gfx, so the copy ends a gap (16vw + 40px) and a head (--peek) above the screen's
           bottom. A phone too short for the copy just shows less of him. */
        --peek: 30vw;
        box-sizing: border-box;
        min-height: calc(100svh - var(--top) - 16vw - 40px - var(--peek));
        padding-bottom: 4vh;
    }

    #oracle .gfx {
        margin-bottom: auto;
    }

    .copy .heading {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 16px;
    }

    .copy .heading h3 {
        color: #F7F8F1;
        /* One line on phones too (it left "guíe" alone on a second line under 390px); if it still wraps, evenly */
        font-size: min(32px, 8vw);
        text-wrap: balance;
        text-align: center;
    }

    /* The ways in apart from the words, so they read as the choice and not as more text */
    .copy .modes {
        margin-top: 24px;
    }

    /* A short phone (an SE): the copy a little tighter, so Sid's head still peeks under the ways in */
    @media screen and (max-width: 768px) and (max-height: 620px) {
        #oracle {
            --top: 96px;
        }

        .copy {
            gap: 14px;
        }

        .copy .modes {
            margin-top: 10px;
        }

        .copy .modes :deep(.mode) {
            --size: 72px;
            gap: 10px;
        }
    }

    /* Under the title, quieter than it: a little smaller and not quite cream, so the title and the ways in lead */
    .copy p {
        font-family: 'Nunito', helvetica, sans-serif;
        color: rgba(247, 248, 241, 0.8);
        font-size: 17px;
        line-height: 155%;
        text-align: center;
        max-width: 300px;
        margin: 0;
        text-wrap: pretty;
    }

    .corner {        
        background-image: url('../assets/oracle/corner.webp');
        background-size: contain;
        background-repeat: no-repeat;
        /* Their dark outlines would vanish into the navy */
        filter: drop-shadow(0 0 8px rgba(164, 218, 217, 0.45));

        position: absolute;
        z-index: 3;
        top: calc(var(--top) + 2vw);
        left: 2vw;
        width: 30vw;
        height: 30vw;
    }

    .corner.bottomLeft {
        top: auto;
        bottom: calc(var(--dusk) + 2vw);
        transform: scaleY(-1);
    }

    .corner.topRight {
        left: auto;
        right: 2vw;
        transform: scaleX(-1);
    }

    /* On a phone the frame's corners are round Sid instead, at the screen's sides (.gfx starts at 10vw): the top two just
       above the drawing, the bottom two just under it, so Sid and his rug sit in the middle of them; on a computer the
       frame's own stay */
    #oracle > .corner {
        display: none;
    }

    /* A little smaller than the frame's, and close round him: the top of the drawing is empty sky, so the top two come
       down into it */
    .corner.overSid {
        pointer-events: none;
        top: auto;
        bottom: calc(100% - 6vw);
        width: 24vw;
        height: 24vw;
    }

    .corner.bottomLeft.overSid,
    .corner.bottomRight.overSid {
        top: calc(100% - 8vw);
        bottom: auto;
    }

    .corner.topLeft.overSid,
    .corner.bottomLeft.overSid {
        left: -8vw;
    }

    .corner.topRight.overSid,
    .corner.bottomRight.overSid {
        left: auto;
        right: -8vw;
    }

    .corner.bottomRight {
        top: auto;
        left: auto;
        bottom: calc(var(--dusk) + 2vw);
        right: 2vw;
        transform: scale(-1, -1);
    }

    /* The frame of the illustration (OracleScene: Sid on his rug, alive); its canvas reaches past it for the glows */
    .gfx {
        /* Never so short on a small phone that Sid shrinks between the corners */
        height: max(32vh, 66vw);
        /* A short screen squeezed it to a sliver: the block grows instead */
        flex-shrink: 0;
        width: 80vw;
        position: relative;
    }

    /* DESKTOP */
    @media screen and (min-width: 769px) {
        #oracle {
            flex-direction: row;
            align-items: center;
            justify-content: center;
            gap: 100px;
            --dusk: 46vh;
            padding-bottom: var(--dusk);
            min-height: calc(100vh + var(--dusk));
        }

        #oracle .copy {
            width: auto;
            margin-top: 0;
            min-height: 0;
            padding-bottom: 0;
        }

        /* Beside Sid the copy was small for him: a title and words that hold their side */
        .copy .heading h3 {
            font-size: 42px;
        }

        .copy p {
            font-size: 19px;
            max-width: 380px;
        }

        #oracle .gfx {
            margin-bottom: 0;
        }

        .corner {
            width: 15vw;
            height: 15vw;
        }

        #oracle > .corner {
            display: block;
        }

        .corner.overSid {
            display: none;
        }

        .gfx {
            height: 52vh;
            width: 36vw;
        }

    }
</style>

<!-- UNO Quote -->
<style scoped>
    /* UNO */
    /* From the violet of the hero into the orange, as the scroll goes on */
    #colorMe {
        background-color: #6A428D;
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
        height: 240vh;
        padding-top: 72vh;
        box-sizing: border-box;
        /* A wide band of orange holds behind the quote, with room around it, and then clears into the cream of the footer */
        background: linear-gradient(180deg, #6A428D 0%, #a8547a 24%, #FF6F61 48%, #FF6F61 82%, #F7F8F1 100%);
    }

    /* Dawn: once the seam with the hero is out of sight, the whole screen turns from violet to orange as the quote
       comes up (--dawn goes 0..1, set from the script). Mixed in oklch so it passes through rose, not mud. */
    @supports (color: color-mix(in oklch, red 50%, blue)) {
        .landing {
            --dawn: 0;
            --sunrise: color-mix(in oklch, #FF6F61 calc(var(--dawn) * 100%), #6A428D);
        }

        #uno {
            background: linear-gradient(180deg, var(--sunrise) 0%, var(--sunrise) 82%, #F7F8F1 100%);
        }
    }

    /* The labyrinth into Sid's world, centred under the quote: the icon of the footer and the menu, in cream, glowing
       when touched or hovered. The icon is a mask on ::before and the glow a filter on the link: a mask clips its own shadow */
    #uno .world {
        position: relative;
        display: block;
        flex: 0 0 auto;
        width: 56px;
        min-width: 56px;
        height: 56px;
        margin-top: 48px;
        filter: drop-shadow(0 0 6px rgba(247, 248, 241, 0.35));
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

    #uno .world:hover,
    #uno .world:focus-visible {
        filter: drop-shadow(0 0 10px rgba(247, 248, 241, 0.95));
        transform: scale(1.08);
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
            width: 64px;
            min-width: 64px;
            height: 64px;
            margin-top: 72px;
        }
    }
</style>