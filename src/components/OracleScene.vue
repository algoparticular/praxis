<script setup>
    // The illustration of the oracle block of the landing, alive: Sid meditating on his rug, with his deck spread in
    // front of him, a bowl where a hand lets fall grains of light, a candle and, floating behind him, a bonsai in its pot.
    // It is drawn in WebGL on the common stage of the card scenes (useLayerStage): the rug, Sid, the bonsai and the things
    // on the rug are planes at their own depths, moved by the pointer or the tilt (useParallax). Sid breathes in a soft
    // light; the bonsai floats and its crown sways; a band of light runs over the cards now and then; the candle's
    // stippled flame is particles that tremble and flicker in a warm glow drawn in code, and the grains rising from the
    // bowl are particles too, some where the drawing has them and more that keep rising and fading. The deck is a way
    // into the oracle, as the button under it (`deck`), and calls a touch with rings of light, as the landing's particle
    // does. Two more things answer a touch: the candle is blown out (its flame leans away and goes, a wisp of smoke rises from the wick) and lights again
    // by itself after RELIGHT, or at once when it is touched again; the incense in the bowl lets out a puff of golden smoke. The sky is not part
    // of it: the block has its own live stars (useStarField.js). From oracleScene.json and public/assets/oracle (made by
    // scripts/convert-oracle.mjs). Without WebGL it is the flat drawing (still.webp); with reduced motion it is still.
    import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
    import art from '../composables/oracleScene.json';
    import { assetUrl } from '../assetUrl.js';
    import { play } from '../composables/useSound.js';

    // Checked here, so the landing does not load the stage's code unless it is used
    const hasWebGL = () => {
        try {
            const test = document.createElement('canvas');
            return !!(test.getContext('webgl2') || test.getContext('webgl'));
        } catch (e) {
            return false;
        }
    };

    // `wait`: the landing's way in (LandingIntro) is still over it, so his entrance waits for it to go
    const props = defineProps({ wait: { type: Boolean, default: false } });

    const emit = defineEmits(['deck']);

    const root = ref(null);
    const canvas = ref(null);
    const flat = ref(!hasWebGL());
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stage = null;
    let parallax = null;
    let dust = null;
    let seen = null;
    let gone = false;
    let started = false;
    const L = {};

    // ---- Layout: the drawing (its box without the sky) fitted in the block's frame, with room round it on the canvas
    // for the bonsai's float, the glows and the parallax
    const B = art.boxes;
    const [AX, AY, AW, AH] = B.still;
    const ROOM = 0.14;                      // the canvas is this much bigger than the frame on every side (see the style)
    let F = { x: 0, y: 0, k: 1 };
    const sx = (x) => F.x + x * F.k;
    const sy = (y) => F.y + y * F.k;
    const rectOf = ([left, top, w, h]) => ({ left: sx(left), top: sy(top), w: w * F.k, h: h * F.k });
    const layout = (w, h) => {
        const iw = w / (1 + 2 * ROOM), ih = h / (1 + 2 * ROOM);
        const k = Math.min(iw / AW, ih / AH);
        F = { k, x: w / 2 - (AX + AW / 2) * k, y: h / 2 + ih / 2 - (AY + AH) * k };
    };

    const SLIDE = 26;
    const zFor = (amp) => amp / (SLIDE + amp);
    const DEPTH = { tree: 4, rug: 12, sid: 14, front: 20 };
    const GOLD = 0xe6e973;
    const FLAME = art.flame;
    const BOWL = [630, 1392];               // where the grains leave the bowl (art px)

    // ---- Touch: the candle is blown out and lights again by itself; the incense lets out a puff of smoke
    const RELIGHT = 7;                      // s the candle stays out
    const WICK = [1485, 1162];              // where the flame stands on the wick (art px)
    const hit = ref({ candle: null, bowl: null, cards: null });
    const calling = ref(false);             // (the deck calls once he is in)
    const candle = { out: null, lit: null };    // when it was blown and when it lit again (performance.now, s)
    const clock = () => performance.now() / 1000;
    const ease = (k) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };

    // Smoke: particles born at a point that rise, slowing, along one plume that sways as a whole (so they read as smoke,
    // not as sparks), spreading, growing softer and fading as they go. Each puff is a handful born over a moment.
    const smoke = ({ count, from, rise, life, spread, sway, size, color }) => {
        const p = Array.from({ length: count }, () => ({ born: -99, life: 1, side: 0, wave: 0, size: 1, rise: 1 }));
        let next = 0;
        let now = 0;
        const queue = [];
        return {
            puff(n, over = 0.6) { for (let i = 0; i < n; i++) queue.push(over * Math.random()); },
            group: {
                count,
                update(t, data) {
                    now = t;
                    while (queue.length) {
                        const q = p[next];
                        next = (next + 1) % count;
                        Object.assign(q, { born: t + queue.pop(), life: life * (0.75 + Math.random() * 0.5), side: Math.random() * 2 - 1,
                            wave: Math.random() * 6.28, size: 0.7 + Math.random() * 0.7, rise: 0.8 + Math.random() * 0.4 });
                    }
                    const drift = stage.drift(L.front.z);
                    p.forEach((q, i) => {
                        const age = (now - q.born) / q.life;
                        if (age < 0 || age > 1) { data.alphas[i] = 0; data.sizes[i] = 0; return; }
                        const up = rise * q.rise * (1 - (1 - age) ** 2.2);            // fast at first, then it lingers
                        // the plume sways as one, more the higher it is; each particle spreads out from it and curls
                        const plume = (Math.sin(t * 0.9 - up * 0.012) * 0.6 + Math.sin(t * 0.43 - up * 0.02 + 1.7) * 0.4) * sway * (up / rise);
                        const curl = Math.sin(t * 1.7 + q.wave + age * 6) * spread * 0.35 * age;
                        const x = from[0] + plume + q.side * spread * age ** 1.3 + curl;
                        const y = from[1] - up;
                        data.positions[i * 3] = sx(x) + drift.x;
                        data.positions[i * 3 + 1] = sy(y) + drift.y + L.front.y;
                        data.sizes[i] = Math.max(1.6, size * q.size * (1 + 1.6 * age) * F.k * 2.4);
                        data.alphas[i] = Math.min(1, age * 10) * (1 - age) ** 1.4;
                        if (data.tints && color) {
                            const c = color(age);
                            data.tints[i * 3] = c[0]; data.tints[i * 3 + 1] = c[1]; data.tints[i * 3 + 2] = c[2];
                        }
                    });
                },
            },
        };
    };
    const gold = [0xe6 / 255, 0xe9 / 255, 0x73 / 255];
    const incense = smoke({ count: 220, from: [BOWL[0], BOWL[1] - 24], rise: 560, life: 4.6, spread: 80, sway: 64, size: 3.4,
        color: (k) => gold.map((c) => c + (1 - c) * 0.35 * k) });
    const wisp = smoke({ count: 80, from: [WICK[0], WICK[1] - 6], rise: 400, life: 3.4, spread: 30, sway: 36, size: 9,
        color: (k) => [0.86 - 0.1 * k, 0.87 - 0.1 * k, 0.8 - 0.06 * k] });

    // Lights again: by itself after RELIGHT, or at once when it is touched while out
    const lightCandle = () => {
        candle.out = null;
        candle.lit = clock();
        dust?.boost(0, 1.2);
        play('tap');
    };
    // A touch blows it out, and a touch while it is out lights it again
    const touchCandle = () => {
        if (!stage) return;
        if (candle.out !== null) { lightCandle(); return; }
        candle.out = clock();
        candle.lit = null;
        play('blow');
        // the wisp keeps coming off the wick for a moment after the flame has gone
        wisp.puff(30, 0.5);
        setTimeout(() => wisp.puff(26, 1.6), 500);
    };
    const burnIncense = () => {
        if (!stage) return;
        incense.puff(70, 1.1);
        dust?.boost(1, 0.8);
        play('tap');
    };

    // The flame: blown (leaning away, smaller, gone in half a second), out, and back after RELIGHT with a little flare
    const flame = () => {
        const base = [sx(WICK[0]), sy(WICK[1])];
        let on = 1, lean = 0, size = 0;
        const now = clock();
        if (candle.out !== null) {
            const s = now - candle.out;
            if (s < RELIGHT) {
                const k = ease(s / 0.45);
                on = 1 - k;
                lean = -28 * Math.sin(Math.min(1, s / 0.45) * Math.PI * 0.6);
                size = -0.55 * k;
            } else {
                lightCandle();
            }
        }
        if (candle.lit !== null) {
            const k = ease((now - candle.lit) / 0.8);
            on = k;
            size = -0.7 * (1 - k);
            if (k >= 1) candle.lit = null;
        }
        dust?.fade(0, on);
        dust?.grow(0, size, base[0], base[1]);
        dust?.turn(0, lean, base[0], base[1]);
        return on;
    };

    // The touch targets are on the frame, not the canvas (which is bigger by ROOM on every side): from stage px to the frame's
    const targetOf = ([left, top, w, h], ww, hh) => {
        const ox = ww * ROOM / (1 + 2 * ROOM), oy = hh * ROOM / (1 + 2 * ROOM);
        const r = rectOf([left, top, w, h]);
        const pad = Math.max(0, (44 - Math.min(r.w, r.h)) / 2);           // never smaller than a finger
        return { left: `${r.left - ox - pad}px`, top: `${r.top - oy - pad}px`, width: `${r.w + 2 * pad}px`, height: `${r.h + 2 * pad}px` };
    };

    // The grains that keep rising from the bowl: each its own cycle, drifting apart as they rise and fading at the top
    const GRAINS = 46;
    const grains = Array.from({ length: GRAINS }, () => ({ phase: Math.random(), speed: 0.12 + Math.random() * 0.1, side: Math.random() * 2 - 1, wave: Math.random() * 6.28, size: 1.6 + Math.random() * 1.8 }));
    const grainGroup = {
        count: GRAINS,
        update(t, data) {
            const drift = stage.drift(L.front.z);
            grains.forEach((g, i) => {
                const p = (t * g.speed + g.phase) % 1;
                const x = BOWL[0] + g.side * (8 + 50 * p) + Math.sin(t * 1.3 + g.wave + p * 5) * 10 * p;
                const y = BOWL[1] - 20 - p * 330;
                data.positions[i * 3] = sx(x) + drift.x;
                data.positions[i * 3 + 1] = sy(y) + drift.y + L.front.y;
                data.sizes[i] = Math.max(1.2, g.size * F.k * 2.4);
                data.alphas[i] = Math.min(1, p * 8) * (1 - p) ** 1.4 * 0.9;
            });
        },
    };

    const build = (s) => {
        // Behind Sid, floating: the bonsai in its pot
        const back = s.depth(zFor(DEPTH.tree));
        L.backNode = back;
        L.bonsai = back.group();
        L.tree = L.bonsai.image('/assets/oracle/tree.webp', { wind: { amp: 5, speed: 0.7, root: 'bottom' } });
        L.pot = L.bonsai.image('/assets/oracle/pot.webp');
        back.enter({ y: 20, scale: 0.55, delay: 600, duration: 1400 });
        // The rug, and Sid on it in his light
        const rug = s.depth(zFor(DEPTH.rug));
        L.rug = rug.image('/assets/oracle/rug.webp');
        rug.enter({ y: 48, scale: 0.94, duration: 1200 });
        const sid = s.depth(zFor(DEPTH.sid));
        L.sidNode = sid;
        L.aura = sid.glow({ rect: { left: 0, top: 0, w: 1, h: 1 }, color: 0xeef5c8, stops: [[0, 0.4], [0.4, 0.14], [0.72, 0]] });
        L.sid = sid.image('/assets/oracle/sid.webp');
        sid.enter({ y: 48, scale: 0.94, delay: 80, duration: 1200 });
        // On the rug, in front of him: the bowl, the deck and the candle with its warm light
        const front = s.depth(zFor(DEPTH.front));
        L.front = front;
        L.warm = front.glow({ rect: { left: 0, top: 0, w: 1, h: 1 }, color: 0xffe9a0, stops: [[0, 0.5], [0.3, 0.2], [0.65, 0]], bloom: true });
        L.bowl = front.image('/assets/oracle/bowl.webp');
        L.cards = front.image('/assets/oracle/cards.webp', { sheen: 0.7 });
        L.candle = front.image('/assets/oracle/candle.webp');
        front.enter({ y: 30, delay: 250, duration: 1200 });
    };

    const place = (w, h) => {
        layout(w, h);
        const tree = rectOf(B.tree), pot = rectOf(B.pot);
        L.tree.place(tree, { x: tree.left + tree.w / 2, y: tree.top + tree.h });
        L.pot.place(pot);
        L.bonsai.pivot = { x: pot.left + pot.w / 2, y: pot.top + pot.h / 2 };
        L.rug.place(rectOf(B.rug));
        const sid = rectOf(B.sid);
        L.sid.place(sid, { x: sid.left + sid.w / 2, y: sid.top + sid.h * 0.92 });
        const ad = sid.h * 1.15;
        L.aura.place({ left: sid.left + sid.w / 2 - ad / 2, top: sid.top + sid.h * 0.42 - ad / 2, w: ad, h: ad });
        L.bowl.place(rectOf(B.bowl));
        L.cards.place(rectOf(B.cards));
        L.candle.place(rectOf(B.candle));
        const wd = FLAME.h * 4.5 * F.k;
        L.warm.place({ left: sx(FLAME.x) - wd / 2, top: sy(FLAME.y) - wd / 2, w: wd, h: wd });
        // the candle with its flame over it; the bowl with the smoke over it
        hit.value = {
            candle: targetOf([B.candle[0], FLAME.y - FLAME.h / 2 - 10, B.candle[2], B.candle[1] + B.candle[3] - (FLAME.y - FLAME.h / 2 - 10)], w, h),
            bowl: targetOf([B.bowl[0], B.bowl[1] - 90, B.bowl[2], B.bowl[3] + 90], w, h),
            cards: targetOf(B.cards, w, h),
        };
    };

    const frame = ({ x, y, t, ramp }) => {
        if (!stage) return;
        stage.look(x * SLIDE, y * SLIDE * 0.6);
        // Sid breathes, slowly; his light with him
        const breath = Math.sin(t * 0.9);
        L.sid.sy = 1 + 0.014 * breath * ramp;
        L.sid.sx = 1 - 0.005 * breath * ramp;
        L.aura.opacity = 0.75 + 0.25 * breath;
        L.aura.scale = 1 + 0.04 * breath;
        // The bonsai floats
        L.bonsai.y = Math.sin(t * 0.75) * 7 * ramp;
        L.bonsai.rotate = Math.sin(t * 0.5) * 2 * ramp;
        // The candle's light flickers with its flame, and goes with it when it is blown out
        const lit = flame();
        const flicker = 0.5 * Math.sin(t * 9.3) + 0.3 * Math.sin(t * 13.7 + 1) + 0.2 * Math.sin(t * 4.1);
        L.warm.opacity = (0.8 + 0.12 * flicker) * lit;
        L.warm.scale = 1 + 0.04 * flicker;
        const front = stage.drift(L.front.z);
        dust?.shift(0, front.x, front.y + L.front.y);
        dust?.shift(1, front.x, front.y + L.front.y);
        stage.render(t);
    };

    // The entrances begin once the drawing is in view, and the particles with them (on a phone only his head peeks
    // at the bottom of the first screen: a little in view is enough, so he rises into it)
    let inView = false;
    watch(() => props.wait, (waiting) => { if (!waiting && inView) { begin(); seen?.disconnect(); } });

    const begin = () => {
        if (started || !stage) return;
        started = true;
        stage.ready().then(() => { if (!gone) { stage.start(); dust?.reveal(); calling.value = true; } });
    };

    onMounted(async () => {
        if (flat.value) return;
        let made;
        try {
            const { createLayerStage } = await import('../composables/useLayerStage.js');
            made = await createLayerStage(canvas.value);
        } catch (e) {
            console.warn('The WebGL stage is not available', e);
            flat.value = true;
            return;
        }
        if (gone) { made.destroy(); return; }
        stage = made;
        build(stage);
        stage.onResize((w, h) => place(w, h));
        const { startStardust } = await import('../composables/useStardust.js');
        const { createParallax } = await import('../composables/useParallax.js');
        if (gone) return;
        const after = (node) => node.mesh.renderOrder + 0.5;
        dust = startStardust(null, {
            stage,
            manual: true,
            groups: [
                // 0: the flame, stippled: it trembles and flickers
                { colors: [GOLD, 0xfff6c0], parallax: 0, drift: 1.2, jitter: 0.8, twinkle: 0.6, reach: 0, bloom: true, order: after(L.candle),
                    points: () => FLAME.dots.map(([x, y, r]) => [sx(x), sy(y), Math.max(1.2, 2 * r * F.k * 1.6), GOLD]) },
                // 1: the grains over the bowl, where the drawing has them (the pointer does not push them: they kept their shape)
                { colors: [GOLD], parallax: 0, drift: 2.5, jitter: 0.3, twinkle: 0.5, reach: 0, order: after(L.bowl),
                    points: () => art.sand.map(([x, y, r]) => [sx(x), sy(y), Math.max(1.2, 2 * r * F.k * 1.3), GOLD]) },
                // 2: and the ones that keep rising
                { colors: [GOLD], dynamic: grainGroup, parallax: 0, drift: 0, twinkle: 0.3, reach: 0, order: after(L.bowl) + 0.1 },
                // 3: the incense's smoke, when the bowl is touched
                { colors: [GOLD], dynamic: incense.group, parallax: 0, drift: 0, twinkle: 0.3, reach: 0, order: after(L.bowl) + 0.2 },
                // 4: the wisp off the wick, when the candle is blown out
                { colors: [0xdfe2d4], look: 'soft', dynamic: wisp.group, parallax: 0, drift: 0, twinkle: 0.1, reach: 0, order: after(L.candle) + 0.1 },
            ],
        });
        if (reduced) { stage.start(); dust?.reveal(); }
        parallax = createParallax(root.value, frame);
        seen = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            inView = true;
            if (!props.wait) { begin(); seen?.disconnect(); }
        }, { threshold: 0.12 });
        seen.observe(root.value);
    });

    onBeforeUnmount(() => {
        gone = true;
        seen?.disconnect();
        parallax?.destroy();
        dust?.destroy();
        stage?.destroy();
    });
</script>

<template>
    <div class="oracleScene" ref="root">
        <img v-if="flat" class="still" :src="assetUrl('/assets/oracle/still.webp')" alt="" loading="lazy" draggable="false">
        <canvas v-else ref="canvas"></canvas>
        <button v-if="!flat && hit.cards" class="touch deck" :class="{ calling }" :style="hit.cards" :aria-label="$t('landing.deck')" @click="emit('deck')">
            <span class="ring"></span><span class="ring two"></span>
        </button>
        <template v-if="!flat && !reduced && hit.candle">
            <button class="touch" :style="hit.candle" :aria-label="$t('landing.candle')" @click="touchCandle"></button>
            <button class="touch" :style="hit.bowl" :aria-label="$t('landing.incense')" @click="burnIncense"></button>
        </template>
    </div>
</template>

<style scoped>
    .oracleScene {
        position: absolute;
        inset: 0;
        pointer-events: none;
    }

    /* Bigger than the frame by ROOM on every side (14% of the frame's size, so 14 / 128 of the canvas) */
    canvas {
        position: absolute;
        left: -14%;
        top: -14%;
        width: 128%;
        height: 128%;
        display: block;
    }

    /* Over the candle and the bowl: unseen, only there to be touched */
    .touch,
    .touch:hover,
    .touch:focus {
        position: absolute;
        pointer-events: auto;
        padding: 0;
        margin: 0;
        border: 0;
        border-radius: 0;
        background: none;
        box-shadow: none;
        transition: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
    }

    .touch:focus-visible {
        outline: 1px dashed rgba(247, 248, 241, 0.5);
        outline-offset: 2px;
        border-radius: 12px;
    }

    /* The deck's call: two rings, then a rest (as the labyrinth's under the night, Landing.vue) */
    .deck .ring {
        position: absolute;
        left: 50%;
        top: 50%;
        width: 130px;
        height: 130px;
        margin: -65px 0 0 -65px;
        border-radius: 50%;
        border: 1.5px solid rgba(255, 246, 192, 0.9);
        box-shadow: 0 0 14px rgba(255, 246, 192, 0.45);
        box-sizing: border-box;
        opacity: 0;
        transform: scale(0.3);
        pointer-events: none;
    }

    .deck.calling .ring { animation: deck-call 6s ease-out 3.5s infinite; }
    .deck.calling .ring.two { animation-delay: 4s; }

    @keyframes deck-call {
        0% { opacity: 0; transform: scale(0.3); }
        8% { opacity: 0.95; }
        34%, 100% { opacity: 0; transform: scale(1.15); }
    }

    @media (prefers-reduced-motion: reduce) {
        .deck .ring { display: none; }
    }

    .still {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        object-position: center bottom;
    }
</style>
