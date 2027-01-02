<script setup>
// The puppet lab: Sid (who is also Particular) as a puppet, to try how much more he can move than breathe; the
// world he walks is Sid's world, at /sid (see the router). He is all drawn in code: his body from his silhouette
// traced off Nekkhamma's Sid (scripts/make-sid-lab.mjs -> sid.json), bent, squashed and stretched as a soft body; his
// eyes (they look, blink and close); his arms and legs, strokes with his ink and line that bend freely. Canvas 2D on purpose: it shows the movement;
// if it is what we want, the same rig goes into the WebGL stage (useLayerStage.js). Plan: docs/sid-en-piezas.md.
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import Header from '../components/Header.vue';
import rig from './sid/sid.json';
import { PIVOT, TALL, LEG, ARM, STAND, HIP, FRONT_HIP, SHOULDER, REST_HAND, spread, EYES, FRONT_EYES, FRONT_SHOULDER, FRONT_HAND, mix,
    standsOn, lowest, gaitLegs, cycleLength, spring, step, local, map, bend, turnPace, wrap, codeBody, LOTUS, SIT } from './sid/rig.js';
import { CICLOS, createWorld, EDGE, inLine, STAR_SEED, STAR_LIGHT, FERN_LIGHT, pieceUrl, lineUrl, plantsOf } from './sidWorld.js';
import { createStarField, CONSTELLATION_TIME } from '../composables/useStarField.js';
import { FRAME_MIN } from '../composables/frameMin.js';
import { WORLD_RESUME } from '../composables/worldResume.js';
import { THOUGHTS, SPEAKS } from './thoughts.js';
import { FRAGMENTS, PARAGRAPHS } from './story.js';
import { HERBARIUM, kindOf } from './herbarium.js';
import { CONSTELLATIONS, CLOUD_FIGURES } from './constellations.js';
import { CHAKRA_COLORS } from '../data/chakraColors.js';
import { BEINGS, beingOfCritter, chordInfo, figure } from './score.js';
import { loadShape } from './beingShapes.js';
import Overture from './Overture.vue';
import Rulito from '../components/Rulito.vue';
import SidHead from './house/SidHead.vue';
import SidFigure from './sid/SidFigure.vue';
import { play, setCardChord, setHush, setPulse, vibrate } from '../composables/useSound.js';
import { chordFor } from '../data/cardChords.js';
import { chordColors } from '../data/chordColors.js';
import { gardenNote } from '../audio/synth.js';
import { createPulse, turnOf } from '../audio/pulse.js';
import { getCard } from '../data/cards.js';
import { loadMemory, saveMemory } from './worldMemory.js';
import CardTemplate from '../components/CardTemplate.vue';
import { hasWebGL } from '../composables/useLayerStage.js';
import { seedSvg } from './seedShape.js';
import { startWorldVisit } from '../analytics.js';
import { assetUrl } from '../assetUrl.js';

const ui = reactive({ bones: false, sitting: false, touch: false, hint: false, seeds: 0, row: [], choose: false, peek: false, guide: null, press: false, pop: 0, hover: null });

// The hints, with no words (as the ghost hand in the scenes): the seed button calls (it swells and glows and rings of
// light go out of it, twice), and what the person has done once (memory.learned) is never hinted again:
// - left a while without being pressed (HINT_FIRST on the first visit, when everything is new; HINT_AFTER later), until
//   he has sat once in this visit;
// - when the first seed he finds has flown into it (the seeds are kept in it, and sitting plants them), until one has
//   been planted, and again every SEED_CALL s while he carries seeds and has never planted one;
// - standing at a place, where a ring of light under his feet says where to sit (always), every HINT_AT_PLACE s,
//   until he has sat at a place once.
// The first visit also opens with a few words written by hand, and the first seed with a few more (STORY)
const HINT_AFTER = 7000, HINT_FIRST = 4000, HINT_SHOW = 4400, HINT_AT_PLACE = 5;
let satThisVisit = false, hintTimer = 0, callTimer = 0, firstSeedCalled = false;
// Each reason calls at most CALL_MAX times a visit (2 January 2027, docs/avisos-del-mundo.md: the button looked the same for
// five reasons and called on and on); one ignored three times goes quiet. `why` counts them apart; the Samas' (forced) has no end
const CALL_MAX = 3;
const calls = {};
function callButton(force = false, why = 'idle') {
    if ((ui.sitting && !force) || portal.card != null || overture.on) return;
    if (!force && (note.hint || (calls[why] ?? 0) >= CALL_MAX)) return;       // (never both buttons at once: the notebook's, note.hint)
    calls[why] = (calls[why] ?? 0) + 1;
    ui.hint = false;
    clearTimeout(callTimer);
    // (off and on again on the next frame, so the animation starts over)
    requestAnimationFrame(() => { ui.hint = true; callTimer = setTimeout(() => { ui.hint = false; }, HINT_SHOW); });
}
function scheduleHint() {
    clearTimeout(hintTimer);
    // (only whoever has never sat: later the column of light says where to go, and the button calls only where sitting
    // does something, with a seed to sow or at a place; 2 January 2027, docs/avisos-del-mundo.md, one sign one meaning)
    if (satThisVisit || memory.learned.sat) return;
    hintTimer = setTimeout(() => {
        if (satThisVisit) return;
        // (on the first visit the seed near him calls first: the button waits until it is picked up)
        if (seedWaiting || !free()) { hintTimer = setTimeout(scheduleHint, HINT_SHOW); return; }
        callButton();
        hintTimer = setTimeout(scheduleHint, HINT_SHOW);
    }, memory.visits <= 1 ? HINT_FIRST : HINT_AFTER);
}
function learn(what) {
    if (memory.learned[what]) return;
    memory.learned[what] = true;
    saveMemory(memory);
}
// One thing at a time (31 December 2026: on the first visit words, the plant being born, its spark, the notebook opening by
// itself, a being met and what the places think all came by their own clocks, one over another, and none was seen whole).
// Whatever comes by itself waits its turn: `onStage(run, ms, when)` runs it once nothing else is on, and keeps the stage
// `ms` for it; `hold(ms)` keeps it for something already begun; `free()`: nothing is on and nothing waits (what only comes
// now and then, a thought, a gift of the sky, a hint, starts only then). What the person does is never made to wait
const stage = { until: 0, queue: [] };
const hold = (ms) => { stage.until = Math.max(stage.until, performance.now() + ms); };
const busy = () => performance.now() < stage.until || !!state.sowing || (teaching.on && teaching.story) || story.open || meeting() || overture.on
    || portal.card != null || bloom.card != null || house.open || octave.on || !!state.butterfly || (state.lookUp && !state.skyGiven);
const free = () => !stage.queue.length && !busy();
function onStage(run, ms = 0, when = null) { stage.queue.push({ run, ms, when }); }
function runStage() {
    if (!stage.queue.length || busy()) return;
    const i = stage.queue.findIndex((q) => !q.when || q.when());
    if (i < 0) return;
    const [next] = stage.queue.splice(i, 1);
    hold(next.ms);
    next.run();
}
// A few words written by hand on the teaching's card, once ever each (memory.learned): the story of the world, which
// is also how it is played. Opening the first visit, the answer to the overture's question (our limits are not where
// we think, docs/mundo.md); with the first seed in the button, what to do with it
const STORY = {
    intro: { es: 'Tus bordes no están donde crees.', en: 'Your edges are not where you think.' },
    // (said plainly: "Lo que se siembra en calma, florece." was not understood as something to do, 29/12/2026)
    seed: { es: 'Encontraste una semilla. Siéntate y espera: va a brotar.', en: 'You found a seed. Sit down and wait: it will sprout.' },
    // (having stayed as long as Si's seed asks, with the minutes to meditate coming out of the button: offerGuide)
    stay: { es: 'Siete respiraciones. ¿Te quedas un rato más?', en: 'Seven breaths. Will you stay a little longer?' },
};
const STORY_SHOW = 6500;
let storyTimer = 0, gone = false;
const told = new Set();                     // (said, or waiting to be said, in this visit)
function tell(what, after = 0) {
    if (memory.learned[`words_${what}`] || told.has(what)) return;
    told.add(what);
    // (never over a card's affirmation)
    setTimeout(() => onStage(() => {
        if (thought.on) { thought.on = false; thinkKey = null; }
        learn(`words_${what}`);
        if (what === 'seed') callButton(false, 'seed');
        Object.assign(teaching, { ...STORY[what], on: true, story: true });
        clearTimeout(storyTimer);
        storyTimer = setTimeout(() => { if (teaching.story) { teaching.on = false; hold(1000); } }, STORY_SHOW);
    }, 0, () => !teaching.on), after);
}

// The fragments of the story (story.js), each written when a mark of it is found, in order (waiting, as the words
// above, for what is written to go); a little longer on the card: they are read, not glanced at
function readFragment(i) {
    const f = FRAGMENTS[i];
    if (!f) return;
    play('star'); visit?.secret('fragment');
    // (the first time, the notebook's button waits for the words to come into it)
    if (!story.shown) holdNotebook();
    refreshStory();
    hold(900);
    onStage(() => {
        if (thought.on) { thought.on = false; thinkKey = null; }
        Object.assign(teaching, { es: f.es, en: f.en, on: true, story: true });
        clearTimeout(storyTimer);
        storyTimer = setTimeout(() => {
            if (!teaching.story) return;
            // read, its words come undone into motes of light that fly into the notebook, where it is kept
            const r = teachingEl.value?.getBoundingClientRect(), root = labEl.value?.getBoundingClientRect();
            teaching.on = false;
            hold(INTO_NOTEBOOK);
            // (as light, whatever the colour its words were written in: the world's dark ink by day did not read as
            // something flying anywhere)
            if (r && root) intoNotebook({ x: r.left - root.left, y: r.top - root.top, w: r.width, h: r.height }, '#FFF4D6', 46, () => firstOpen('bitacora'));
            else { releaseNotebook(); firstOpen('bitacora'); }
        }, STORY_SHOW * 1.4);
    }, 0, () => !teaching.on);
}

// Sid's notebook, written in the sky (its icon, a notebook, on a small round button to the right of the seed's, shows once there is something in it and
// glows while there is something new to see; it opens on the page that has it; a touch anywhere round it (its left corner too, with no icon) or Escape closes it;
// the header's icons go cream over it, `body.lab-story`). Three pages:
// - Bitácora: the fragments of the story found, in order, in paragraphs by theme (PARAGRAPHS in story.js), those still hidden as faint stars the
//   length of their words; those found since it was last seen (memory.storySeen) are painted in, one after another, in
//   the order they were found (each mark gives one still hidden, at random);
// - Herbario: every plant a seed can grow into (herbarium.js) as a dark silhouette, and in its colours with its name
//   once one of its kind has been planted (those planted since it was last seen, memory.herbSeen, come in out of a
//   warm light)
// - Partitura: what sounds behind the world (score.js). The seven notes rising as a scale, each a being in its chakra's
//   colour, those not met yet as their atoms (Sporá once something is planted or her tree speaks to him, the Samas,
//   Kätus, Vulpes, Aura and Huit the first time each speaks to him, `memory.met`; Particular, Sid himself, from the start); a touch on one sings its note and tells its chakra and its motto. Under them the chord of every zone he has
//   walked in (`memory.chords`): its notes and what it is for; a touch plays it note by note and, as each sounds, writes
//   what that note gives it (its chakra's purpose, the root facing its demon), then where it goes or why its card sounds
//   in it (`chordInfo` in score.js, from the GDD); one chord open at a time. What came in
//   since it was last seen (`memory.scoreSeen`) comes in out of a warm light
const story = reactive({ dir: '', hold: false, open: false, tab: 'bitacora', herbSing: new Map(), found: 0, fresh: false, shown: false, have: new Set(), order: new Map(), herb: new Set(), herbNew: new Map(),
    known: new Set(), chords: [], heard: new Set(), octave: 0, due: false, scoreNew: new Map(), being: 'particular', beingSing: new Map(), chordSing: new Map() });
const TABS = ['bitacora', 'herbarium', 'score'];
// the beings known (Particular is Sid: always), and what the score holds, as keys
function knownBeings() {
    const known = new Set(['particular']);
    if (memory.planted.length) known.add('spora');
    for (const b of BEINGS) if (b.critter && memory.met.includes(b.critter)) known.add(b.id);
    return known;
}
const scoreKeys = () => [...[...knownBeings()].map((b) => `b:${b}`), ...memory.chords.map((c) => `c:${c}`),
    ...Array.from({ length: memory.octave }, (_, n) => `o:${n + 1}`)];
const herbPlanted = () => new Set(memory.planted.map((g) => kindOf(g.name)).filter(Boolean));
function storyNews() {
    const bitacora = memory.fragments.some((i) => !memory.storySeen.includes(i));
    const herb = [...herbPlanted()].some((h) => !memory.herbSeen.includes(h));
    const score = scoreKeys().some((k) => !memory.scoreSeen.includes(k));
    return { bitacora, herb, score };
}
function refreshStory() {
    story.found = memory.fragments.length;
    story.shown = story.found > 0 || herbPlanted().size > 0 || memory.met.length > 0;
    const news = storyNews();
    story.fresh = news.bitacora || news.herb || news.score;
}
// What goes into the notebook is seen going in (its only lesson, with no words): a fragment read comes undone into
// motes of light, a plant of a new kind sends a spark of its colour, and they fly into the notebook's button, which takes
// them in, lighting up with rings of light going out of it as the seed's button calls (`note.got`). The motes are always
// light: a hot cream core with a glow of their colour, and a few sparkle as they go. The first time, the button itself
// appears as they arrive (`story.hold`).
// And while something new waits in it and it has never been opened, it calls now and then, as the seed's button does
// (NOTE_CALL s, `note.hint`), until it is opened once (memory.learned.notebook)
const note = reactive({ got: false, hint: false });
const NOTE_CALL = 9, NOTE_FLY = 1100, INTO_NOTEBOOK = 4200;      // (INTO_NOTEBOOK: the motes' way and the button's glow, seen whole)
let noteHold = 0;
function holdNotebook() {
    story.hold = true;
    clearTimeout(noteHold);
    noteHold = setTimeout(releaseNotebook, 60000);          // (never left hidden, whatever covers the words)
}
function releaseNotebook() { clearTimeout(noteHold); story.hold = false; }
// where the notebook's button is (or will be, when it is still hidden): to the right of the seed's, its middle level with
// it, as the style puts it (.story-icon: 18 px from the seed's button, 52 px round)
const storyIconEl = ref(null);
function notebookMiddle() {
    const own = storyIconEl.value?.getBoundingClientRect();
    if (own?.width) return { x: own.left + own.width / 2, y: own.top + own.height / 2 };
    const b = buttonMiddle(), r = lotusEl.value?.getBoundingClientRect();
    return { x: b.x + (r ? r.width / 2 : 42) + 18 + 26, y: b.y };
}
// `from`: a box on the screen (the motes start spread over it) or a point; `light`: their colour ([r, g, b] or CSS)
function intoNotebook(from, light, count, then = null) {
    // (several colours, as CSS: each mote takes one of them, as the notes of a chord)
    const many = Array.isArray(light) && typeof light[0] === 'string';
    const root = labEl.value, to = notebookMiddle(), colour = many ? light[0] : Array.isArray(light) ? `rgb(${light.map(Math.round).join(',')})` : light;
    const arrive = () => {
        releaseNotebook(); play('gather');
        then?.();
        note.got = false;
        requestAnimationFrame(() => { note.got = true; setTimeout(() => { note.got = false; }, 2300); });
    };
    if (!root || still) { arrive(); return; }
    let last = 0;
    for (let n = 0; n < count; n++) {
        const x0 = from.w ? from.x + Math.random() * from.w : from.x + (Math.random() - 0.5) * 24;
        const y0 = from.h ? from.y + from.h * (0.25 + Math.random() * 0.5) : from.y + (Math.random() - 0.5) * 24;
        const dot = document.createElement('span'), size = 3.5 + Math.random() * 4.5, spark = Math.random() < 0.3;
        dot.className = 'mote into';
        Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, left: '0px', top: '0px' });
        dot.style.setProperty('--glow', many ? light[n % light.length] : colour);
        root.appendChild(dot);
        // (each on its own curve, up and over, a little apart in time, so they stream in as a thread of light)
        const lift = 40 + Math.random() * 90, side = (Math.random() - 0.5) * 120;
        const mid = { x: (x0 + to.x) / 2 + side, y: Math.min(y0, to.y) - lift }, frames = [];
        for (let k = 0; k <= 12; k++) {
            const e = k / 12, q = 1 - e;
            const x = q * q * x0 + 2 * q * e * mid.x + e * e * to.x, y = q * q * y0 + 2 * q * e * mid.y + e * e * to.y;
            // (a few sparkle on the way: they flare and dim)
            const flare = spark ? 1 + 0.6 * Math.max(0, Math.sin(e * Math.PI * 4)) : 1;
            frames.push({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${(1.2 - 0.6 * e) * flare})`, opacity: k === 0 ? 0 : k === 12 ? 0.6 : 1 });
        }
        const delay = Math.random() * 500, ms = NOTE_FLY + Math.random() * 400;
        last = Math.max(last, delay + ms);
        const anim = dot.animate(frames, { duration: ms, delay, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'both' });
        anim.onfinish = () => dot.remove();
    }
    setTimeout(() => { if (!gone) arrive(); }, last - 150);
}
let noteCallT = 0, noteCallTimer = 0;
function callNotebook(dt) {
    const waiting = story.shown && !story.hold && story.fresh && !story.open && !memory.learned.notebook
        && !ui.guide && !ui.hint && !teaching.on && !guided() && state.ring < 0.1 && free();
    noteCallT = waiting ? noteCallT + dt : 0;
    if (noteCallT < NOTE_CALL) return;
    noteCallT = 0;
    if ((calls.notebook ?? 0) >= CALL_MAX) return;
    calls.notebook = (calls.notebook ?? 0) + 1;
    note.hint = false;
    clearTimeout(noteCallTimer);
    requestAnimationFrame(() => { note.hint = true; noteCallTimer = setTimeout(() => { note.hint = false; }, HINT_SHOW); });
}

// the herbarium's drawings are small (72 to 290 px): each is shown at most at its own size over 1.5, so a phone's
// screen does not blow it up into blurred pixels (until the illustrator's own, bigger ones come)
const HERB_SCALE = 1 / 1.5;
function fitHerb(e) {
    const img = e.target;
    img.style.maxWidth = `min(120px, 100%, ${Math.round(img.naturalWidth * HERB_SCALE)}px)`;
    img.style.maxHeight = `${Math.min(84, Math.round(img.naturalHeight * HERB_SCALE))}px`;
}

// A touch on a plant of the herbarium that has been planted makes it sing its note (gardenNote, as it sings in the
// garden: of its own card's chord, fitted to the world where he is; each kind of a card its own note of the chord,
// grown) and wiggle with a glow, as a plant of the garden touched; one still a silhouette only trembles, silent
const herbLight = {
    left: `${FERN_LIGHT.x * 100}%`, top: `${FERN_LIGHT.y * 100}%`, width: `${FERN_LIGHT.r * 200}%`,
    '--rgb': FERN_LIGHT.rgb.join(','),
};
function singHerb(h) {
    story.herbSing.set(h.id, (story.herbSing.get(h.id) ?? 0) + 1);     // (a new key starts its wiggle again)
    if (!story.herb.has(h.id)) return;
    const kin = HERBARIUM.filter((o) => o.card === h.card), n = kin.indexOf(h);
    const pick = kin.length > 1 ? (n + 0.5) / kin.length : 0.5;
    const midi = gardenNote(chordFor(world.cardIdOf(h.card)), chordFor(world.zoneCard()), pick, 1.2);
    play('garden', { midi, level: 1 });
}

// The score's beings and chords (score.js): a touch on a being met sings its note and shows what it is (one not met
// only trembles, silent); a touch on a chord plays its notes one after another, from the one that leads
function singBeing(b) {
    story.beingSing.set(b.id, (story.beingSing.get(b.id) ?? 0) + 1);
    if (!story.known.has(b.id)) return;
    story.being = b.id;
    play('garden', { midi: b.midi, level: 1 });
}
// each being's drawing put together from its pieces (figure in score.js), each piece its line in the being's colour
const figOf = Object.fromEntries(BEINGS.map((b) => [b.id, figure(b)]));
const partStyle = (p) => ({ left: `${p.left * 100}%`, top: `${p.top * 100}%`, width: `${p.width * 100}%`, height: `${p.height * 100}%`, '--line': `url(${lineUrl(p.name)})` });
let chordTimers = [];
function playChord(id) {
    // (only the one touched stays open: its count keys the notes and the lines, so they are written again each touch)
    const n = (story.chordSing.get(id) ?? 0) + 1;
    story.chordSing.clear(); story.chordSing.set(id, n);
    chordTimers.forEach(clearTimeout);
    chordTimers = chordInfo(chordFor(id)).notes.map((n, i) => setTimeout(() => play('garden', { midi: n.midi, level: 0.9 }), i * 260));
}
// "5 de 18 fragmentos": how many have been found of how many there are, in words (in place of a row of dots, which read as the
// dots of a slideshow)
const NOUNS = { fragment: ['fragmento', 'fragmentos', 'fragment', 'fragments'], plant: ['planta', 'plantas', 'plant', 'plants'],
    being: ['ser', 'seres', 'being', 'beings'], world: ['mundo', 'mundos', 'world', 'worlds'], note: ['nota', 'notas', 'note', 'notes'],
    chord: ['acorde', 'acordes', 'chord', 'chords'] };
const count = (n, of, lang, what) => {
    const w = NOUNS[what], en = lang === 'en';
    return en ? `${n} of ${of} ${of === 1 ? w[2] : w[3]}` : `${n} de ${of} ${of === 1 ? w[0] : w[1]}`;
};
const cardName = (id, lang) => getCard(id)?.[`name_${lang === 'en' ? 'en' : 'es'}`] ?? '';
const scoreChords = computed(() => story.chords.map((id) => {
    return { id, info: chordInfo(chordFor(id), id) };
}));

// Juan's characters, each a note (score.js): as one speaks to him it sings its note, and the first time one of a kind
// does, it is met, as the overture told it (one language for the overture, this, the score and the chord of a place:
// an atom is a note not met yet, a being a note met): over it its atom gathers, sounds its note and opens into its
// being in dots (BeingBloom.vue), whose motes then fly into the notebook (which appears with them, the first time),
// whose score now has it. The notebook does not open by itself: it glows until it is opened
const BeingBloom = defineAsyncComponent(() => import('./BeingBloom.vue'));
const met = reactive({ being: null, at: null });
// Met for the first time, one thing after another: its atom gathers and opens into its being, and only then are its
// words written (`then`); met before, its note sounds with its words. Returns whether its words wait
function meet(item, then = null) {
    const who = item.who ?? item.critter, b = beingOfCritter(who);
    if (!b) { then?.(); return false; }
    const first = !memory.met.includes(who);
    // (met before: its note, and its words a moment after it)
    if (!first) { play('garden', { midi: b.midi, level: 0.7 }); if (then) setTimeout(() => { if (!gone) then(); }, 700); return true; }
    memory.met.push(who); saveMemory(memory);
    visit?.beingMet(b.id, memory.met.length);
    if (!story.shown) holdNotebook();
    const into = (at) => { refreshStory(); if (!gone) intoNotebook(at, b.colour, 18); };
    // (one at a time; without WebGL or with reduced motion, its note and a spark of its colour, as before)
    if (still || !webgl || met.being) {
        play('garden', { midi: b.midi, level: 0.7 });
        setTimeout(() => { into(toScreen(item.x, item.d, item.up ?? 140)); then?.(); }, 900);
        return true;
    }
    Object.assign(met, { being: b, at: () => toScreen(item.x, item.d, (item.up ?? 140) + 460), into, then });
    return true;
}
function beingFormed(at) {
    const into = met.into, then = met.then;
    into?.(at);
    // (its words once its motes have gone into the notebook)
    setTimeout(() => { met.being = null; met.into = null; met.then = null; if (!gone) then?.(); }, 2200);
}
// (a being being met, or its words just written: nothing else starts over it, as the hide and seek or the Samas)
const meeting = () => met.being != null || speechWaits || (thought.on && /^(samas|cat|fox|aura|huit|spora|particular):/.test(thinkKey ?? '') && performance.now() - thinkAt < 4500);
let speechWaits = false;
// The chord of a world is kept in the score once it has really been heard: when it forms over him at its place
// (ChordBloom.vue, bloomDone), or, where it cannot form (reduced motion, no WebGL), when its card opens or its rulito
// is born there. Then motes in its notes' colours fly from him into the notebook (only once the notebook is there:
// before that it is kept quietly), after its card, if one opened over the world
let chordToFly = null;
function heardChord(zone) {
    // (a note of this octave: its world's chord heard at its place; with the seven, Sporá's tree calls)
    if (zone != null && OCTAVE_WORLDS.includes(zone) && !memory.heard.includes(zone)) {
        memory.heard.push(zone); saveMemory(memory); refreshStory();
    }
    if (zone == null || memory.chords.includes(zone)) return;
    memory.chords.push(zone); saveMemory(memory);
    const shown = story.shown;
    refreshStory();
    if (!shown || overture.on) return;
    if (portal.card != null) { chordToFly = zone; return; }
    flyChord(zone);
}
function flyChord(zone) {
    onStage(() => intoNotebook(toScreen(state.x, state.d, 150), chordColors(chordFor(zone)), 18), INTO_NOTEBOOK);
}

// The first time something goes into each page of the notebook (the first fragment, the first kind of plant, the first
// being met), once it has flown in the notebook opens by itself on that page, showing it, so it is seen what the
// notebook keeps and where (memory.learned.opened_<page>); it waits for a card, the house or the words on the card
function firstOpen(tab) {
    if (memory.learned[`opened_${tab}`]) return;
    onStage(() => {
        if (!story.shown || memory.learned[`opened_${tab}`]) return;
        learn(`opened_${tab}`);
        openStory(tab);
    }, 0, () => !teaching.on && !ui.choose);
}
function openStory(tab = null) {
    if (!story.shown) return;
    release();                    // (he stops where he was: the keys are the notebook's while it is open)
    story.dir = '';
    const news = storyNews();
    showTab(typeof tab === 'string' ? tab : news.bitacora ? 'bitacora' : news.herb ? 'herbarium' : news.score ? 'score' : story.found ? story.tab : 'herbarium');
    story.open = true; story.herbSing.clear(); story.beingSing.clear(); story.chordSing.clear(); ui.choose = false; note.hint = false;
    if (!memory.learned.notebook) learn('notebook');
    document.body.classList.add('lab-story');
    visit?.notebook(story.tab, news.bitacora || news.herb || news.score, memory.fragments.length, herbPlanted().size);
    play('tap');
}
function closeStory() {
    // (a swipe that turned the page is not a touch to close it)
    if (swiped) { swiped = false; return; }
    if (story.open) hold(1500);
    story.open = false; document.body.classList.remove('lab-story');
}
// A finger swiped across turns its page, as a book's: to the left, the next (Bitácora, Herbario, Partitura); to the right, back;
// the page comes in from the side it was turned to (`story.dir`)
const SWIPE = 50;
let swipeAt = null, swiped = false;
function swipeStart(e) { swipeAt = { x: e.clientX, y: e.clientY }; swiped = false; }
function swipeEnd(e) {
    if (!swipeAt) return;
    const dx = e.clientX - swipeAt.x, dy = e.clientY - swipeAt.y;
    swipeAt = null;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swiped = true;
    setTimeout(() => { swiped = false; }, 400);       // (if no click follows, the next touch still closes it)
    const tab = TABS[Math.max(0, Math.min(TABS.length - 1, TABS.indexOf(story.tab) + (dx < 0 ? 1 : -1)))];
    if (tab === story.tab) return;
    story.dir = dx < 0 ? 'from-right' : 'from-left';
    showTab(tab);
    play('tap');
}
// (each page, as it is shown, paints in what is new on it and remembers it as seen)
function showTab(tab) {
    story.tab = tab;
    if (tab === 'bitacora') {
        const seen = new Set(memory.storySeen);
        story.have = new Set(memory.fragments);
        story.order = new Map(memory.fragments.filter((i) => !seen.has(i)).map((i, n) => [i, n]));
        if (story.order.size) { memory.storySeen = [...memory.fragments]; saveMemory(memory); }
    } else if (tab === 'score') {
        const seen = new Set(memory.scoreSeen), keys = scoreKeys();
        story.known = knownBeings();
        story.chords = [...memory.chords];
        story.heard = new Set(memory.heard); story.octave = memory.octave; story.due = octaveDue();
        story.scoreNew = new Map(keys.filter((k) => !seen.has(k)).map((k, n) => [k, n]));
        // (the being shown: the last one met, if new, else the one shown before)
        const fresh = BEINGS.filter((b) => story.scoreNew.has(`b:${b.id}`) && b.id !== 'particular').pop();
        if (fresh) story.being = fresh.id;
        if (story.scoreNew.size) { memory.scoreSeen = keys; saveMemory(memory); }
    } else {
        const seen = new Set(memory.herbSeen), planted = herbPlanted();
        story.herb = planted;
        story.herbNew = new Map([...planted].filter((h) => !seen.has(h)).map((h, n) => [h, n]));
        if (story.herbNew.size) { memory.herbSeen = [...planted]; saveMemory(memory); }
    }
    refreshStory();
}

// What the places think, as the things of Everything do (thoughts.js): coming near one of the seven places, one of
// its card's own sentences is written by hand in the sky over it, softly, with no card under it, and goes as he walks
// away (or sits, or something else is written); the next time, the next sentence (memory.thoughts)
const THOUGHT_NEAR = 700, THOUGHT_KEEP = 1500, THOUGHT_SHOW = 9000, SAMAS_NEAR = 600, SAMAS_FAR = 1000, SAID_KEEP = 30000;
const said = new Map();
const thought = reactive({ es: '', en: '', on: false });
const thoughtEl = ref(null);
let thinkKey = null, thinkAt = 0, thinkPlace = null, thinkIn = 0.5;
function think(dt) {
    thinkIn -= dt;
    if (thinkIn > 0) return;
    thinkIn = 0.25;
    // (never before the words that open the world have been read, nor on the first visit until he has sat at his first place, `guided`)
    const waiting = guided() || [...told].some((w) => !memory.learned[`words_${w}`]);
    // (Juan's characters out in the world (the Samas, the kitten, the fox, Aura) say something as he comes near them:
    // one of the sentences of the cards of their chakra at random, over them as they go, once each time he comes)
    // (a few steps away it keeps its words, SAMAS_FAR, so walking about by it does not cut them off; and coming back
    // within SAID_KEEP it says the same again, said: what each said and when)
    const speaking = /^(samas|cat|fox|aura|huit|spora|particular):/.test(thinkKey ?? '');
    let samas = portal.card == null && !waiting ? world.speakerNear(state.x, state.d, speaking ? SAMAS_FAR : SAMAS_NEAR) : null;
    if (samas && samas.key !== thinkKey && Math.hypot(samas.x - state.x, (samas.d - state.d) * 1.6) > SAMAS_NEAR) samas = null;
    if (samas) {
        thinkPlace = samas;
        if (thought.on && (ui.sitting || teaching.on)) thought.on = false;
        if (performance.now() - thinkAt > THOUGHT_SHOW) thought.on = false;
        if (samas.key === thinkKey || ui.sitting || teaching.on || !free()) return;
        thinkKey = samas.key; thinkAt = performance.now();
        const says = SPEAKS[samas.who], before = said.get(samas.key);
        const line = before && thinkAt - before.at < SAID_KEEP ? before.line : says[Math.floor(Math.random() * says.length)];
        said.set(samas.key, { line, at: before?.line === line ? before.at : thinkAt });
        // (met for the first time its words wait for its being to form; then they are written, if he is still there)
        const key = samas.key;
        let shown = false;
        const show = () => {
            if (shown) return;
            shown = true; speechWaits = false;
            if (thinkKey !== key || ui.sitting || portal.card != null) return;
            thinkAt = performance.now(); Object.assign(thought, line, { on: true });
        };
        speechWaits = true; thought.on = false;
        if (!meet(samas, show)) show();
        else setTimeout(show, 12000);       // (in case its being never formed)
        return;
    }
    if (/^(samas|cat|fox|aura|huit|spora|particular):/.test(thinkKey ?? '')) { thinkKey = null; thought.on = false; }
    const near = portal.card == null && !waiting ? world.placeNear(state.x, state.d, THOUGHT_KEEP) : null;
    if (!near) { thinkKey = null; thought.on = false; return; }
    thinkPlace = near;
    const key = `${near.id}:${Math.round(near.x)}:${Math.round(near.d)}`, list = THOUGHTS[near.id];
    // (covered before it could be read, by words written on the card or by his sitting, it is written again later)
    if (thought.on && (ui.sitting || teaching.on)) {
        thought.on = false;
        if (performance.now() - thinkAt < THOUGHT_SHOW / 2) { thinkKey = null; memory.thoughts[near.id] = Math.max(0, (memory.thoughts[near.id] ?? 1) - 1); }
    }
    if (performance.now() - thinkAt > THOUGHT_SHOW) thought.on = false;
    // (nor over a being being met, or over its words)
    if (key === thinkKey || !list || ui.sitting || teaching.on || !free() || near.dist > near.reach + THOUGHT_NEAR) return;
    thinkKey = key; thinkAt = performance.now();
    const n = memory.thoughts[near.id] ?? 0;
    Object.assign(thought, list[n % list.length], { on: true });
    hold(3500);
    memory.thoughts[near.id] = n + 1; saveMemory(memory);
}
// (over its place, in the sky, kept whole on the screen)
function placeThought() {
    const el = thoughtEl.value;
    if (!el || !thinkPlace) return;
    const half = Math.min(el.offsetWidth / 2, view.w / 2 - 16), x = Math.max(16 + half, Math.min(view.w - 16 - half, toScreen(thinkPlace.x, thinkPlace.d).x));
    let y = Math.max(84, horizon() * view.k * 0.42);
    // (a place that reaches high, as Sacca's floating boat: its thought goes higher, over it, as far as the screen lets it)
    // (as her tree, or Particular meditating: what speaks from up high has its words over its head)
    const top = thinkPlace.top ?? (thinkPlace.speaker ? thinkPlace.up : null);
    if (top) y = Math.max(60, Math.min(y, toScreen(thinkPlace.x, thinkPlace.d, top).y - el.offsetHeight - 10));
    el.style.transform = `translate(${(x - half).toFixed(1)}px, ${y.toFixed(1)}px)`;
}

// A meditation, for real, if one wants it: a long press on the seed (or M) opens a menu as an iPhone does with a long
// press (the seed sinks as it is held, pops with a tick of vibration, the world dims behind a veil and the menu grows
// out of the seed on a spring): 1, 3 and 5 minutes; one can slide the finger onto one and let go, or tap it. One of them
// sits him in lotus and a bowl sounds; he breathes slowly, BREATH_IN s in and BREATH_OUT s out; round the seed the time
// goes by as a line of light that closes; at the end the bowl again, and he stays sitting. Getting up ends it, with no
// bowl. While it lasts it is silence and the world lets him be (`ui.guide`): the music fades out (setHush), only a soft
// breath is heard, in and out with him (guideBreath in synth.js); nothing is planted or grows, the plants do not sing,
// no place's card opens and no rulito is born, the night keeps its secrets (no constellation, no star sent, no seed of
// light; a shooting star of the sky passes without a sound). It is the step after the seeds, which teach to stay a breath
// more in each world: once a visit, whoever has stayed the seven breaths of Si's seed (GUIDE_STAY s, in any world), with
// nothing else going on, sees the minutes come out of the button by themselves, their lights calling one after another, for
// GUIDE_SHOW s; the first time ever with a few words (STORY.stay)
const BREATH_IN = 4, BREATH_OUT = 6, GUIDE_MINUTES = [1, 3, 5], GUIDE_STAY = 42, GUIDE_REST = 3, GUIDE_SHOW = 14, LONG_PRESS = 450;
let pressTimer = 0, longPressed = false, peeked = false, peekTimer = 0, restT = 0;
const guideLeft = computed(() => (ui.guide ? Math.max(0, 1 - ui.guide.t / ui.guide.total) : 0));
function offerGuide(dt, meditating) {
    if (ui.peek && ui.choose && !ui.sitting) ui.choose = false;           // (he got up)
    const quiet = meditating && !peeked && !ui.guide && !ui.choose && state.sitT > GUIDE_STAY && !seedPending() && !state.sowing && !state.lookUp
        && !teaching.on && free() && samas.phase === 'off' && !zoom.on && !world.placeCard(state.x, state.d);
    restT = quiet ? restT + dt : 0;
    if (restT < GUIDE_REST) return;
    peeked = true; ui.choose = true; ui.peek = true;                      // (offered, the world is not dimmed)
    tell('stay');
    clearTimeout(peekTimer);
    peekTimer = setTimeout(() => { if (ui.peek) ui.choose = false; }, GUIDE_SHOW * 1000);
}
function openChoose() { ui.choose = true; ui.peek = false; ui.hint = false; ui.press = false; ui.pop += 1; vibrate(10); }
function seedDown() {
    longPressed = false; ui.press = true; ui.hover = null;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => { if (samas.phase !== 'off') return; longPressed = true; openChoose(); }, LONG_PRESS);
}
// (still held after the menu opened: the finger slides over it, and letting go on a row chooses it)
function seedMove(e) {
    if (!ui.choose || !longPressed) return;
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-minutes]');
    const m = row ? Number(row.dataset.minutes) : null;
    if (m !== ui.hover && m) vibrate(4);
    ui.hover = m;
}
function seedUp(e) {
    clearTimeout(pressTimer); ui.press = false;
    // (only a finger lifted chooses: a cancelled touch never does)
    if (e?.type === 'pointerup' && ui.choose && longPressed && ui.hover) meditate(ui.hover);
    ui.hover = null;
}
function seedClick() {
    if (longPressed) { longPressed = false; return; }
    ui.choose = false;
    seedPressed();
}
function meditate(minutes) {
    ui.choose = false; peeked = true; clearTimeout(peekTimer);      // (not offered again in this visit)
    if (teaching.story) teaching.on = false;      // (the words that offered it go: it is silence now)
    learn('guided');
    if (!ui.sitting) sit(true, minutes);
    ui.guide = { minutes, total: minutes * 60, t: 0, started: false, breaths: 0 };
    setHush(true);
    visit?.guideChosen(minutes);
}
function endGuide(done) {
    if (!ui.guide) return;
    const g = ui.guide;
    if (g.started) visit?.guided(g.minutes, done, Math.round(g.t));
    if (done) play('bowl');
    ui.guide = null;
    setHush(false);
    if (done && ui.sitting) { hold(1900); onStage(guideGives, 5200, () => ui.sitting); }
}
// While it lasts the world breathes with him (31 December 2026: nothing changed on the screen but the line of the time, a
// clock to look at instead of a breath to follow): the camera comes slowly nearer (`near` in zoomStyle), he breathes
// deeper, with the breath in it all grows light and the plants open, and with the breath out it grows dark round him and
// they close, those farther from him a little later (`air` in sidWorld.js; drawAir). `state.inward`: how much of it is on
const GUIDE_NEAR = 1.3, GUIDE_NEAR_MS = 12000, GUIDE_AIR_SPEED = 900;
const air = { on: 0, of: (dist) => breathAt(Math.max(0, state.guideT - dist / GUIDE_AIR_SPEED)) };
function drawAir(c) {
    const on = state.inward;
    if (on < 0.01) return;
    const b = breathAt(state.guideT), { x, y } = sowAt.heart, far = Math.hypot(view.w, view.h) * 0.75, dark = (0.14 + 0.5 * (1 - b)) * on;
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    const g = c.createRadialGradient(x, y, view.w * 0.16, x, y, far);
    g.addColorStop(0, 'rgba(14,30,48,0)'); g.addColorStop(0.45, `rgba(14,30,48,${dark * 0.6})`); g.addColorStop(1, `rgba(14,30,48,${dark})`);
    c.fillStyle = g; c.fillRect(0, 0, view.w, view.h);
    // (his light, soft and with no edge)
    const r = view.w * (0.35 + 0.35 * b), a = (0.06 + 0.3 * b) * on, l = c.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, `rgba(255,240,200,${a})`); l.addColorStop(0.5, `rgba(255,236,190,${a * 0.4})`); l.addColorStop(1, 'rgba(255,236,190,0)');
    c.fillStyle = l; c.fillRect(0, 0, view.w, view.h);
    c.restore();
}
// Stayed to the end, it leaves something: what he planted round him grows a step (up to all it grows) and a light goes up
// to the sky from each plant and from his heart; with no plants, only his
const GUIDE_LIGHTS = 6;
function guideGives() {
    const seen = new Set(), round = world.plantsNear(state.x, state.d, GARDEN.reach)
        .filter((p) => Math.hypot(p.x - state.x, (p.d - state.d) * 1.6) < GARDEN.reach && !seen.has(p.key) && seen.add(p.key));
    round.forEach((p) => world.growStep(p.key));
    if (round.length) saveMemory(memory);
    play('star');
    const up = (from, light, wait) => setTimeout(() => {
        if (gone) return;
        const to = { x: Math.max(24, Math.min(view.w - 24, from.x + (Math.random() - 0.5) * 60)), y: 84 + Math.random() * 50 };
        fly(from, to, light, () => burstAt(to, `rgb(${light.map(Math.round).join(',')})`), 2600, false, 'light');
    }, wait);
    up({ ...sowAt.heart }, STAR_LIGHT, 0);
    round.slice(0, GUIDE_LIGHTS).forEach((p, i) => {
        const from = toScreen(p.x, p.d, p.h);
        if (from.x > 0 && from.x < view.w && from.y < view.h) up(from, world.seedLight(p.card), 350 + i * 220);
    });
}
const breathAt = (t) => {
    const u = t % (BREATH_IN + BREATH_OUT), e = (k) => 0.5 - 0.5 * Math.cos(Math.PI * k);
    return u < BREATH_IN ? e(u / BREATH_IN) : 1 - e((u - BREATH_IN) / BREATH_OUT);
};

// The secrets of the night (nothing says they are there):
// - sitting in lotus by night a while (CONSTELLATION_AFTER s), now and then (CONSTELLATION_ODDS, at most once a visit)
//   the camera looks up to the sky (`state.look`: the horizon comes down, LOOK_HORIZON, and the sky fills much of the
//   screen over him) and, once it has, the stars come together into the constellation of the world he is in
//   (constellations.js: a figure of its card, in the colour of its rulito, with threads of dots, as the landing's sky
//   draws its icons), and it shines once whole; it goes, and the camera looks down again, when he gets up or the day comes;
// - sitting by night, now and then the sky sends a shooting star near (SHOOT_EVERY s, SHOOT_ODDS), and a near one
//   passing while he sits leaves a seed of light at his feet (STAR_SEED: of no card, it grows any card's plant, which
//   twinkles by night), once each time he sits
const CONSTELLATION_AFTER = 8, CONSTELLATION_ODDS = 0.5, SHOOT_EVERY = 18, SHOOT_ODDS = 0.45;
// The figures of the sky are only drawn at certain hours of the person's own day (the world's clock, world.hour(); see
// SUN in sidWorld.js): the constellation from 20 to midnight and from 4 to 6:30, the clouds' figure in the golden hours,
// after sunrise and before sunset; outside them sitting brings none (December 2026)
const CONSTELLATION_HOURS = [[20, 24], [4, 6.5]], CLOUD_HOURS = [[6.5, 8], [18, 19.5]];
const inHours = (spans) => { const h = world.hour(); return spans.some(([a, b]) => h >= a && h < b); };
const LOOK_TIME = 2.6;          // (s the camera takes to look up, or down again)
let figureShown = false;        // (a constellation already seen on this visit)
// the figure of the card, in the sky over him, in the biggest stretch of sky nothing covers: by night the drawing's sky
// is all but clear, so whatever shows in it over the horizon (her tree's crown, a palm, the clouds, the moon) covers the
// stars; the world's canvas is read once, in cells (SKY_CELL px), and the biggest free square is taken (the nearest to
// him of the biggest), from under the header down to his head or the horizon. With no room for it anywhere
// (FIGURE_LEAST), it is over him all the same
const SKY_CELL = 10, FIGURE_LEAST = 110, FIGURE_MOST = 340;
function constellationFigure(card) {
    const strokes = CONSTELLATIONS[card] ?? CONSTELLATIONS[8];
    const top = 92, bottom = Math.min(horizon() * view.k, sidCrown.y) - 24;
    const fallback = () => {
        const size = Math.max(120, Math.min(bottom - top, view.w - 48, FIGURE_MOST));
        return place(strokes, Math.max(size / 2 + 20, Math.min(view.w - size / 2 - 20, sidOnScreen.x)), top + Math.max(0, bottom - top) / 2, size);
    };
    const free = freeSky(top, bottom);
    if (!free) return fallback();
    const { size, x, y } = free;
    const s = Math.min(size - SKY_CELL, FIGURE_MOST);
    return s >= FIGURE_LEAST ? place(strokes, x, y, s) : fallback();
}
function freeSky(top, bottom) {
    const el = canvas.value, d = view.dpr, cols = Math.floor((view.w - 32) / SKY_CELL), rows = Math.floor((bottom - top) / SKY_CELL);
    if (cols < 2 || rows < 2) return null;
    let px;
    try { px = el.getContext('2d').getImageData(Math.round(16 * d), Math.round(top * d), Math.round(cols * SKY_CELL * d), Math.round(rows * SKY_CELL * d)); } catch { return null; }
    const W = px.width, step = Math.max(1, Math.round(SKY_CELL * d / 3));
    // (the sky itself is drawn a little by dusk: only what is clearly more than it covers)
    const clear = Math.max(140, (1 - world.night()) * 255 + 50);
    const blocked = (r, c) => {
        const x0 = Math.round(c * SKY_CELL * d), y0 = Math.round(r * SKY_CELL * d), n = Math.round(SKY_CELL * d);
        for (let y = y0; y < y0 + n; y += step) for (let x = x0; x < x0 + n; x += step) if (px.data[((y * W) + x) * 4 + 3] > clear) return true;
        return false;
    };
    // the biggest free square: for each cell, how big a free square ends there (from the cells above and to its left)
    const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
    let best = null;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (blocked(r, c)) continue;
        dp[r][c] = r && c ? Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]) + 1 : 1;
        const n = dp[r][c], x = 16 + (c + 1 - n / 2) * SKY_CELL, y = top + (r + 1 - n / 2) * SKY_CELL;
        const far = Math.abs(x - sidOnScreen.x);
        if (!best || n > best.n || (n === best.n && far < best.far)) best = { n, x, y, far };
    }
    return best && { size: best.n * SKY_CELL, x: best.x, y: best.y };
}
// (each figure fills its box the same, its longer side `size`, centred on its middle: all the same size)
function place(strokes, cx, cy, size) {
    const all = strokes.flatMap((s) => s.points), xs = all.map(([x]) => x), ys = all.map(([, y]) => y);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const k = size / Math.max(0.2, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    return strokes.map(({ points, closed, thick }) => ({ closed, thick, points: points.map(([x, y]) => [cx + (x - mx) * k, cy + (y - my) * k]) }));
}
function nightSecrets(dt, seated) {
    const dark = world.night();
    const starry = seated && dark > 0.6 && portal.card == null && !ui.guide;
    const before = state.starT ?? 0;
    state.starT = !starry ? 0 : seedPending() || !free() ? Math.min(before + dt, CONSTELLATION_AFTER - FIGURE_REST) : before + dt;
    // (once a sitting, a while into it: whether the sky shows its figure this time)
    if (starry && before <= CONSTELLATION_AFTER && state.starT > CONSTELLATION_AFTER && !figureShown && !state.lookUp && !giftedThisSitting() && inHours(CONSTELLATION_HOURS) && Math.random() < CONSTELLATION_ODDS) {
        figureShown = true; state.lookUp = true; state.lookBy = 'stars';
    }
    if (state.lookBy === 'stars' && (!starry || dark < 0.45)) state.lookUp = false;
    state.look = Math.max(0, Math.min(1, (state.look ?? 0) + (state.lookUp ? dt : -dt) / LOOK_TIME));
    if (state.lookUp && state.lookBy === 'stars' && !state.figure && state.look >= 1 && stars) {
        const card = world.placeCard(state.x, state.d) ?? world.zoneCard();
        const figure = constellationFigure(card), all = figure.flatMap((st) => st.points);
        stars.constellation(figure, { color: RULITO_COLOURS[card] ?? RULITO_COLOURS[15] });
        // (whole, it gives him something, falling from its middle)
        const middle = { x: all.reduce((a, [x]) => a + x, 0) / all.length, y: all.reduce((a, [, y]) => a + y, 0) / all.length };
        state.figure = setTimeout(() => {
            if (!state.figure) return;
            play('star');
            state.figure = setTimeout(() => skyGift('constellation', middle), FIGURE_SEEN);       // (seen whole a moment, then it gives)
        }, CONSTELLATION_TIME * 1000);
        if (!memory.learned.constellation) learn('constellation');
        visit?.secret('constellation', { card_id: card });
    }
    if (state.figure && !state.lookUp) { clearTimeout(state.figure); state.figure = null; stars?.constellation(null); }
    // (the sky answers his stillness with a shooting star near, now and then)
    if (starry && !state.starGiven && !state.lookUp && !seedPending() && free()) {
        state.shootT = (state.shootT ?? 0) + dt;
        if (state.shootT > SHOOT_EVERY) { state.shootT = 0; if (Math.random() < SHOOT_ODDS) stars?.shoot(true); }
    } else state.shootT = 0;
    if (!ui.sitting) state.starGiven = state.skyGiven = false;
}

// The secrets of the day, the night's mirror (December 2026: the world's day is the person's own, so whoever only comes
// by day may never see its night):
// - sitting in lotus by day a while (CONSTELLATION_AFTER s), now and then (CONSTELLATION_ODDS, at most once a visit)
//   the camera looks up as by night and the clouds come together into the figure of the world's card (the same figure
//   as its constellation, constellations.js, made of puffs of white cloud, `cloudFigure`); whole, it strums the chord,
//   drifts slowly, and comes apart when he gets up or the evening comes (CLOUD_GATHER, CLOUD_PART s);
// - sitting by day, now and then (BUTTERFLY_EVERY s, BUTTERFLY_ODDS) one of the world's butterflies of light comes down
//   and settles on his head, breathes with him a while (BUTTERFLY_STAY s) and, flying off, leaves a seed of light at
//   his feet (STAR_SEED, as the shooting star's), once each time he sits; getting up, it flies off with nothing
const BUTTERFLY_EVERY = 18, BUTTERFLY_ODDS = 0.45, BUTTERFLY_STAY = 5, BUTTERFLY_IN = 4, BUTTERFLY_OUT = 3;
// (soft: a few wisps that gather slowly, small and half seen through, as a shape one finds in the clouds, not a drawing)
const CLOUD_GATHER = 10, CLOUD_PART = 6, CLOUD_MOST = 190;
let cloudShown = false;        // (a figure of clouds already seen on this visit)
// By day the clouds take a figure of the world's place, never its constellation (CLOUD_FIGURES in constellations.js);
// Hogar's is her tree, Sporá, its line read from Juan's drawing (CLOUD_BEING; the same drawing the overture gathers,
// beingShapes.js) and drawn in puffs; a world with none (those resting) takes its constellation's figure. Every figure is as big (its longer side `size`), and it
// stands in the stretch of sky farthest from the sun, so it never covers it
const CLOUD_BEING = { 25: 'spora' };
const beingClouds = new Map();          // (each being's silhouette, read once: a promise of its points)
function beingCloud(card) {
    const b = BEINGS.find((x) => x.id === CLOUD_BEING[card]);
    if (!b) return null;
    if (!beingClouds.has(b.id)) beingClouds.set(b.id, loadShape(b, 240).catch(() => null));
    return beingClouds.get(b.id);
}
// where it stands: the candidate farthest from the sun, keeping clear of the header and of his head
function cloudBox() {
    const top = Math.max(92, view.top + 40), bottom = Math.min(horizon() * view.k, sidCrown.y) - 24;
    const size = Math.max(110, Math.min((bottom - top) * 0.7, view.w * 0.5, CLOUD_MOST));
    const sky = world.skyLight(), sun = sky && { x: sky.x * view.k, y: sky.y * view.k };
    const xs = [size / 2 + 16, view.w / 2, view.w - size / 2 - 16], ys = [top + size / 2, Math.max(top + size / 2, bottom - size / 2)];
    let best = { x: Math.max(size / 2 + 24, Math.min(view.w - size / 2 - 24, sidOnScreen.x)), y: (top + bottom) / 2, far: -1 };
    if (sun) for (const x of xs) for (const y of ys) {
        const far = Math.hypot(x - sun.x, y - sun.y) - Math.abs(x - sidOnScreen.x) * 0.05;
        if (far > best.far) best = { x, y, far };
    }
    return { size, cx: best.x, cy: best.y, top, bottom, sunX: sun?.x ?? null };
}
// its drawing's line in puffs of cloud: the line's pixels on a grid (CLOUD_CELL of its size a cell), a puff on every
// cell the line goes through, so it reads as his drawing done in cloud, eyes and all, not as a blob
const CLOUD_CELL = 1 / 30;
function cloudPuffs(points, { size, cx, cy }) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of points) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const k = size / Math.max(1, x1 - x0, y1 - y0), g = size * CLOUD_CELL, seen = new Set(), puffs = [];
    const ox = cx - ((x1 - x0) * k) / 2, oy = cy - ((y1 - y0) * k) / 2;
    for (const [px, py] of points) {
        const i = Math.floor((px - x0) * k / g), j = Math.floor((py - y0) * k / g), key = i * 4096 + j;
        if (seen.has(key)) continue;
        seen.add(key);
        const x = ox + (i + 0.5) * g, y = oy + (j + 0.5) * g;
        puffs.push({ x, y, r: g * (0.75 + Math.random() * 0.35), ph: Math.random() * 6.3, delay: Math.random() * 3,
            from: { x: x + (Math.random() - 0.5) * size * 1.2, y: y + (Math.random() - 0.5) * size * 0.5 } });
    }
    return puffs;
}
function cloudFigure(card, points = null) {
    const box = cloudBox(), { size, cx, cy, sunX } = box;
    const puffs = [], gap = size * 0.07, puff = (x, y, r) => puffs.push({
        x, y, r, ph: Math.random() * 6.3, delay: Math.random() * 3,
        // (each comes from a little way off, drifting in, not from across the sky)
        from: { x: x + (Math.random() - 0.5) * size * 1.2, y: y + (Math.random() - 0.5) * size * 0.5 },
    });
    if (points?.length) puffs.push(...cloudPuffs(points, box));
    else for (const { points: line, closed, thick = 1 } of place(CLOUD_FIGURES[card] ?? CONSTELLATIONS[card] ?? CONSTELLATIONS[8], cx, cy, size)) {
        if (line.length === 1) { puff(line[0][0], line[0][1], size * 0.08); continue; }
        const path = closed ? [...line, line[0]] : line;
        for (let i = 1; i < path.length; i++) {
            const [ax, ay] = path[i - 1], [bx, by] = path[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / gap));
            for (let k = i === 1 ? 0 : 1; k <= n; k++) puff(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, size * (0.05 + Math.random() * 0.025) * thick);
        }
    }
    // (it drifts slowly away from the sun, as far as the edge of the screen lets it, never over the sun nor off the screen)
    const way = sunX == null ? (cx > view.w / 2 ? -1 : 1) : (cx >= sunX ? 1 : -1);
    const room = Math.max(0, way > 0 ? view.w - 16 - (cx + size / 2) : cx - size / 2 - 16);
    return { puffs, cx, cy, t: 0, part: 0, rang: false, way, room };
}
function drawCloudFigure(c) {
    const f = state.cloud;
    if (!f) return;
    const ease = (u) => u * u * (3 - 2 * u), apart = ease(Math.min(1, f.part / CLOUD_PART)), drift = Math.min(f.t * 1.5, f.room) * f.way;
    const shapes = f.puffs.map((p) => {
        const u = Math.max(0, Math.min(1, (f.t - p.delay) / (CLOUD_GATHER - 3))), e = ease(u);
        let x = p.from.x + (p.x - p.from.x) * e + drift, y = p.from.y + (p.y - p.from.y) * e;
        x += (x - f.cx) * apart * 0.3 + Math.sin(f.t * 0.3 + p.ph) * 3; y += (y - f.cy) * apart * 0.15 + Math.cos(f.t * 0.25 + p.ph) * 2;
        return { x, y, r: p.r * (0.6 + 0.4 * e) * (1 + 0.06 * Math.sin(f.t * 0.5 + p.ph)) * (1 + 0.5 * apart), a: e };
    });
    const alpha = 1 - apart;
    if (alpha <= 0) return;
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    // while it gathers each puff is a soft white light with no edge, wisps half seen through; as it comes whole it
    // turns solid, opaque white with its edge, as the world's own clouds (`sharp`), and soft again as it comes apart
    const sharp = ease(Math.max(0, Math.min(1, (f.t - (CLOUD_GATHER - 2.5)) / 2.5))) * (1 - ease(Math.min(1, f.part / (CLOUD_PART * 0.4))));
    if (sharp < 1) for (const p of shapes) {
        if (p.a < 0.02) continue;
        const r = p.r * 1.6, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.globalAlpha = p.a * alpha * (1 - sharp); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
    }
    if (sharp > 0) {
        c.beginPath();
        for (const p of shapes) { const r = p.r * 1.1 * p.a; if (r > 0.5) { c.moveTo(p.x + r, p.y); c.arc(p.x, p.y, r, 0, Math.PI * 2); } }
        c.globalAlpha = sharp * alpha; c.fillStyle = '#FFFFFF'; c.fill();
    }
    c.restore();
}
// where the butterfly is, `t` s into its flight: coming down to his head fluttering, settled on it, and flying off
function buttersparkAt(b, t) {
    const head = { x: sidCrown.x, y: sidCrown.y - 4 };
    if (t < BUTTERFLY_IN) {
        const u = t / BUTTERFLY_IN, e = 1 - (1 - u) ** 3, from = { x: b.side < 0 ? -40 : view.w + 40, y: Math.max(60, horizon() * view.k * 0.3) };
        return { x: from.x + (head.x - from.x) * e + Math.sin(t * 1.4 + b.ph) * 60 * (1 - e),
            y: from.y + (head.y - from.y) * e - Math.sin(t * 2.1 + b.ph) * 40 * (1 - e) - Math.abs(Math.sin(t * 8.5)) * 10 * (1 - e) };
    }
    if (t < BUTTERFLY_IN + b.stay) return head;
    const u = (t - BUTTERFLY_IN - b.stay) / BUTTERFLY_OUT, e = u * u;
    return { x: head.x - b.side * (e * view.w * 0.7 + Math.sin(u * 7 + b.ph) * 30), y: head.y - e * view.h * 0.6 - Math.abs(Math.sin(t * 8.5)) * 10 };
}
function drawButterfly(c) {
    const b = state.butterfly;
    if (!b) return;
    const r = Math.max(5, 13 * sowAt.size), rgb = b.rgb, landed = b.t >= BUTTERFLY_IN && b.t < BUTTERFLY_IN + b.stay;
    const dot = (x, y, rr, a) => {
        const g = c.createRadialGradient(x, y, 0, x, y, rr * 5);
        g.addColorStop(0, `rgba(${rgb},${0.45 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, rr * 5, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(${rgb},${a})`; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(255,255,250,${0.85 * a})`; c.beginPath(); c.arc(x, y, rr * 0.45, 0, Math.PI * 2); c.fill();
    };
    const fade = Math.min(1, b.t * 2, Math.max(0, BUTTERFLY_IN + b.stay + BUTTERFLY_OUT - b.t) * 2);
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    if (!landed) for (let k = 4; k >= 1; k--) { const p = buttersparkAt(b, b.t - k * 0.09); dot(p.x, p.y, r * 0.6, 0.35 * (1 - k / 5) * fade); }
    const p = buttersparkAt(b, b.t);
    // its two wings, beating fast as it flies and slow, with his breath, as it rests on him
    const beat = landed ? 0.35 + 0.5 * breathAt(b.t) : Math.abs(Math.sin(b.t * 9));
    c.fillStyle = `rgba(${rgb},${0.55 * fade})`;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(p.x + s * r * 1.3 * beat, p.y - r * 0.4, r * 1.3 * beat + 0.5, r * 1.5, s * 0.5, 0, Math.PI * 2); c.fill(); }
    dot(p.x, p.y, r, fade);
    c.restore();
}
function sendButterfly() {
    const hex = RULITO_COLOURS[world.zoneCard()] ?? RULITO_COLOURS[15];
    const rgb = hexRgb(hex).split(',').map((v) => Math.round(Number(v) * 0.45 + 255 * 0.55)).join(',');
    state.butterfly = { t: 0, side: Math.random() < 0.5 ? -1 : 1, ph: Math.random() * 6.3, rgb, stay: BUTTERFLY_STAY, gives: true, landed: false };
    state.dayGiven = true;
}
function daySecrets(dt, seated) {
    const bright = 1 - world.night();
    const sunny = seated && bright > 0.6 && portal.card == null && !ui.guide;
    const before = state.dayT ?? 0;
    state.dayT = !sunny ? 0 : seedPending() || !free() ? Math.min(before + dt, CONSTELLATION_AFTER - FIGURE_REST) : before + dt;
    // the clouds' figure: once a visit, a while into a sitting
    if (sunny && before <= CONSTELLATION_AFTER && state.dayT > CONSTELLATION_AFTER && !cloudShown && !state.lookUp && !giftedThisSitting() && inHours(CLOUD_HOURS) && Math.random() < CONSTELLATION_ODDS) {
        cloudShown = true; state.lookUp = true; state.lookBy = 'clouds';
        const card = world.placeCard(state.x, state.d) ?? world.zoneCard();
        state.cloudOf = { card, points: undefined };
        const shape = beingCloud(card);
        if (shape) shape.then((points) => { if (state.cloudOf?.card === card) state.cloudOf.points = points; });
        else state.cloudOf.points = null;
    }
    if (state.lookBy === 'clouds' && (!sunny || bright < 0.55)) state.lookUp = false;
    if (state.lookUp && state.lookBy === 'clouds' && !state.cloud && (state.look ?? 0) >= 1 && state.cloudOf && state.cloudOf.points !== undefined) {
        const { card, points } = state.cloudOf;
        state.cloud = cloudFigure(card, points);
        learn('clouds');
        visit?.secret('clouds', { card_id: card });
    }
    if (state.cloud) {
        const f = state.cloud;
        f.t += dt;
        if (!state.lookUp || state.lookBy !== 'clouds') f.part += dt;
        if (f.part > CLOUD_PART) state.cloud = null;
        else if (!f.rang && !f.part && f.t > CLOUD_GATHER) {
            f.rang = true; play('star');
            setTimeout(() => skyGift('clouds', { x: f.cx + Math.min(f.t * 1.5, f.room) * f.way, y: f.cy }), FIGURE_SEEN);
        }
    }
    // the butterfly: once a sitting
    const b = state.butterfly;
    if (!b) {
        if (sunny && !state.dayGiven && !state.lookUp && !seedPending() && free()) {
            state.flyT = (state.flyT ?? 0) + dt;
            if (state.flyT > BUTTERFLY_EVERY) {
                state.flyT = 0;
                if (Math.random() < BUTTERFLY_ODDS) sendButterfly();
            }
        } else state.flyT = 0;
    } else {
        b.t += dt;
        // (he got up, or a card opened, before it left: it flies off now, with nothing)
        if ((!ui.sitting || portal.card != null || ui.guide) && b.t < BUTTERFLY_IN + b.stay) {
            b.gives = false;
            const p = buttersparkAt(b, b.t);
            Object.assign(b, { t: BUTTERFLY_IN, stay: 0 });
            b.side = p.x < view.w / 2 ? 1 : -1;
        }
        if (!b.landed && b.t >= BUTTERFLY_IN && b.stay > 0) { b.landed = true; play('tap'); }
        if (b.gives && b.t >= BUTTERFLY_IN + b.stay - 1.2) {      // (while it is still on him)
            b.gives = false;
            visit?.secret('butterfly_seed');
            learn('butterflySeed');
            seedFalls(buttersparkAt(b, b.t), 1900);
        }
        if (b.t > BUTTERFLY_IN + b.stay + BUTTERFLY_OUT) state.butterfly = null;
    }
    if (!ui.sitting) state.dayGiven = false;
}
// One gift a sitting: a shooting star's seed, a butterfly's or the sky's figure's, never two (the figure does not come
// once a star or a butterfly has given, or while a butterfly is about; while the figure is up no star or butterfly is sent)
const giftedThisSitting = () => !!(state.starGiven || state.dayGiven || state.skyGiven || state.butterfly);
// a fragment of the story still hidden, at random (false with the eighteen found)
function giveFragment() {
    const left = FRAGMENTS.map((f, i) => i).filter((i) => !memory.fragments.includes(i));
    if (!left.length) return false;
    const i = left[Math.floor(Math.random() * left.length)];
    memory.fragments.push(i); saveMemory(memory); readFragment(i);
    visit?.fragment(memory.fragments.length);
    return true;
}
// The sky's figure whole (the constellation by night, the clouds' by day): it gives him something, drawn by lot, half
// the times a seed of light falling from it to his feet, half a fragment of the story still hidden (a seed once the
// eighteen are found). `from`: where on the screen it falls from
const FIGURE_SEEN = 1600;
function skyGift(kind, from) {
    if (!ui.sitting || ui.guide || portal.card != null || gone) return;
    if (giftedThisSitting()) { state.skyGiven = true; return; }
    state.skyGiven = state.starGiven = state.dayGiven = true;
    if (Math.random() < 0.5 && memory.fragments.length < FRAGMENTS.length) {
        // (its light falls to him, and what it says is written)
        visit?.secret(`${kind}_fragment`);
        hold(FALL + 900);
        fly(from, { ...sowAt.heart }, STAR_LIGHT, () => { if (!gone) giveFragment(); }, FALL, false, 'light');
        return;
    }
    visit?.secret(`${kind}_seed`);
    seedFalls(from);
}
// A seed of light given by the sky (a shooting star, its figure) or by a butterfly comes out of what gives it, where it is
// seen, falls slowly to his feet leaving a trail of light, lies there a moment, and only then flies into the button. It is
// kept, not planted where it fell. (Until 31 December 2026 the star's came out of a place of the sky drawn by lot, a
// second later: nobody could tell where it came from)
const FALL = 2400, LIES = 1300;
function seedFalls(from, ms = FALL) {
    if (!memory.seeds.length) state.planted = true;
    const feet = toScreen(state.x, state.d - 110);
    hold(ms + LIES + 2600);
    fly(from, feet, STAR_LIGHT, () => {
        burstAt(feet, `rgb(${STAR_LIGHT.join(',')})`); play('star');
        fly(feet, feet, STAR_LIGHT, () => addSeed(STAR_SEED, feet, STAR_LIGHT), LIES, false, 'lies');
    }, ms, false, 'falls');
}
// a near shooting star while he sits by night, with nothing else going on: it lets go of a seed of light on its way
// (what is returned: called with where the star is as it lets go, useStarField.js)
function starFell() {
    if (!ui.sitting || ui.guide || giftedThisSitting() || state.lookUp || seedPending() || !free() || samas.phase !== 'off' || world.night() < 0.5) return null;
    state.starGiven = true;
    hold(4000);
    return (at) => {
        if (gone || portal.card != null || !ui.sitting) return;
        visit?.secret('star_seed'); learn('starSeed');
        seedFalls(at);
    };
}

// A seed flying, over the world, from where it lay into the button (picked up), or from the button to the ground in
// front of him (planted): the seed (seedShape.js) with its germ in the seed's light, along a soft arc (none with reduced
// motion); `burst`: landing, the seed opens in a little burst of particles of its light (everything started from a
// particle), and only then the plant sprouts
const labEl = ref(null), lotusEl = ref(null);
let pageTop = '';                                          // (the colour last given to the page's background)
const still = typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
function fly(from, to, rgb, done, ms = 900, burst = false, how = '') {
    const root = labEl.value;
    if (!root || still) { done?.(); return; }
    const el = document.createElement('span'), colour = `rgb(${rgb.map(Math.round).join(',')})`;
    // (`how`: 'falls', straight down with a trail of light, 'light' the same with no seed, 'lies' still where it is, glowing)
    el.className = `flyer ${how}`;
    const falls = how === 'falls' || how === 'light';
    let trailAt = 0;
    el.style.setProperty('--seed', colour);
    if (how !== 'light') el.innerHTML = seedSvg({ fill: FILL, germ: colour, line: INK });
    root.appendChild(el);
    const lift = how ? 0 : Math.min(180, 60 + Math.hypot(to.x - from.x, to.y - from.y) * 0.3);
    const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
    const t0 = performance.now();
    const step = (now) => {
        const u = Math.min(1, (now - t0) / ms), e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2, q = 1 - e;
        const x = q * q * from.x + 2 * q * e * mid.x + e * e * to.x, y = q * q * from.y + 2 * q * e * mid.y + e * e * to.y;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${how === 'lies' ? 1.15 + 0.15 * Math.sin(u * Math.PI * 3) : 1 + 0.35 * Math.sin(Math.PI * e) - (how ? 0 : 0.3 * e)}) rotate(${how ? 14 * Math.sin(u * 9) * (1 - u) : e * 200}deg)`;
        if (falls && now - trailAt > 28) { trailAt = now; leaveMote(x, y, colour); }
        el.style.opacity = String(Math.min(1, u * 8));
        if (u < 1) requestAnimationFrame(step); else { el.remove(); if (burst) burstAt(to, colour); done?.(); }
    };
    requestAnimationFrame(step);
}
// (one mote of the trail of what falls: it hangs where it was left, sinks a little and goes out)
function leaveMote(x, y, colour) {
    const dot = document.createElement('span'), size = 3 + Math.random() * 5, dx = (Math.random() - 0.5) * 14;
    dot.className = 'mote';
    Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, background: Math.random() < 0.6 ? '#FFF8E2' : colour, left: `${x + dx * 0.5}px`, top: `${y}px`, boxShadow: `0 0 8px 2px ${colour}` });
    labEl.value?.appendChild(dot);
    dot.animate([{ transform: 'translate(-50%, -50%) scale(1)', opacity: 0.95 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + 12px)) scale(0.2)`, opacity: 0 }], { duration: 1100 + Math.random() * 700, easing: 'ease-out' }).onfinish = () => dot.remove();
}
function burstAt(at, colour) {
    const root = labEl.value;
    if (!root) return;
    for (let n = 0; n < 22; n++) {
        const dot = document.createElement('span'), a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 70, size = 3 + Math.random() * 5;
        dot.className = 'mote';
        Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, background: n % 3 ? colour : '#FFF8E2', left: `${at.x}px`, top: `${at.y}px` });
        root.appendChild(dot);
        const anim = dot.animate([
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r * 0.6 - 20}px)) scale(0.3)`, opacity: 0 },
        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' });
        anim.onfinish = () => dot.remove();
    }
}
// where a point of his world (x, depth, up over the floor) is on the screen, and the middle of the button
const toScreen = (x, d, up = 0) => ({ x: (view.w / view.k / 2 + (x - state.cam) * scaleAt(d)) * view.k, y: (groundAt(d) - up * scaleAt(d)) * view.k });
function buttonMiddle() {
    const r = lotusEl.value?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: view.w - 62, y: view.h - 86 };
}
// A seed he gets flies into the button, which counts it as it arrives (and, the first time, calls: sitting plants it).
// Seeds are found (a few on the ground, a spore of light caught on the wind: sidWorld.js) and, above all, won: the
// rulito born at a place (its card's game, or the place's own without WebGL) gives a seed of that card, which he can
// plant in another world
function addSeed(card, from, light) {
    memory.seeds.push(card); saveMemory(memory); play('gather'); hold(1800);
    fly(from, buttonMiddle(), light ?? world.seedLight(card), () => {
        showSeeds(!!state.sowing);
        if (seedWaiting) visit?.firstSeed('picked');
        seedWaiting = false;
        if (!firstSeedCalled && !memory.learned.planted) { firstSeedCalled = true; tell('seed', 300); }
    });
}
// The seeds he carries, drawn round the button's rim, over it, the next to be planted on the left (each in its card's light), so they are seen as seeds: a number on
// it was taken for a coin's (tried with a person, 29/12/2026). `leaving`: without the first, on its way to the ground
const SEEDS_SHOWN = 7;
function showSeeds(leaving = false) {
    const carried = leaving ? memory.seeds.slice(1) : memory.seeds;
    ui.seeds = carried.length;
    ui.row = carried.slice(0, SEEDS_SHOWN).map((card, i, all) => ({
        svg: seedSvg({ germ: `rgb(${world.seedLight(card).map(Math.round).join(',')})` }),
        turn: `${(i - (all.length - 1) / 2) * 24}deg`,
    }));
}
const seedFound = ({ card, x, d, light, up = 90 }) => addSeed(card, toScreen(x, d, up), light);
// the card's name in the world (sidWorld.js PLACES) of each place's card id
const PLACE_SEED = { 25: 'hogar', 5: 'khanti', 4: 'viriya', 8: 'metta', 6: 'sacca', 3: 'panna', 31: 'vipassana',
    15: 'ciclos', 9: 'upekkha', 14: 'celebracion', 27: 'paciencia', 24: 'gratitud', 32: 'transformacion' };
// (one seed a place a visit: the herbarium is filled over several visits, not by playing the same card again and
// again; its rulito and its affirmation are still given every time)
const wonHere = new Set();
function winSeed(id) {
    const card = PLACE_SEED[id];
    if (!card || gone || wonHere.has(id)) return;
    wonHere.add(id);
    addSeed(card, { x: sidOnScreen.x, y: sidOnScreen.y - 60 });
}
// What a seed grows into fills the herbarium first: of the plants it can grow into, those of a kind never planted (a seed
// of a card, of its card's kinds; a seed of light, of anyone's: the gift of meditating by night); with none left, any
function newPlants(seed, kinds) {
    const names = plantsOf(seed === STAR_SEED ? null : seed).filter((name) => !kinds.has(kindOf(name)));
    return names.length ? names : null;
}
const canvas = ref(null);
let nightShown = true;   // (the starry night can be seen: by day it is faded out and does not draw, useStarField's `shown`)
const nightSky = ref(null), starBox = ref(null), starCanvas = ref(null);   // the cards' starry night, behind the drawing (useStarField.js)
let stars = null;
// Sitting in lotus at a zone's special place (under the crown of her tree, by the two embracing, the pond, the
// the fire), after a moment (RULITO_AFTER) the rulito is born over his head, as in the cards (Rulito.vue, in
// the red of Ciclos's), and stays while he sits; when he gets up its tail catches up with it. Once it is whole the
// affirmation of that place's card is written in the sky, by hand (teaching), and goes when he gets up
const rulito = ref(null);
const RULITO_AFTER = 3, RULITO_GROW = 2.2, RULITO_GO = 3.4;
const teachingEl = ref(null);
const teaching = reactive({ es: '', en: '', on: false, story: false, light: false, ink: CICLOS.ink });
// the rulito is born in the colour its card gives it (as in the card's own scene)
const RULITO_COLOURS = { 25: '#ffd29a', 5: '#f37b85', 4: '#00b4d7', 8: '#f595b6', 6: '#f4b893', 3: '#ffe47d', 31: '#ffc2de',
    15: '#fc747c', 9: '#b3539a', 14: '#ffe285', 27: '#f37b85', 24: '#fff6c2', 32: '#f5d35a' };     // (the worlds of the scale; then those resting)
const rulitoColour = ref(RULITO_COLOURS[15]);
const rulitoColours = ref(null);     // (the rulito of the octave: the seven colours, from its foot up)
const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');
// A door to the card, at every place (her tree, Metta's nest, Upekkha's pond, Celebración's fire, Paciencia's boat,
// Gratitud's house, Transformación's seed): sitting in lotus at its place, after PORTAL_AFTER s (230 ms, once his
// legs are crossed) the world zooms in on him at his place (`zoom`, the world's canvases scaled about him) while it
// gives way to the card's scene, alone (CardTemplate.vue with `sceneOnly`: one screen that does not scroll, without the
// reading of its page, which took the place of the game: tried with a person, 29/12/2026), over the world (the lab stays
// where it was, paused, under it). Its game is played there as on the card's page; nothing takes him back by itself: the labyrinth in the header's corner (`hasWorld`, where a card's page has
// the deck) or Escape goes back into the world, where he is still sitting, and if its rulito was born (the scene's
// `rulito` event) it comes back with him, whole, over his head, with the card's affirmation. Without WebGL the scene
// would be flat (no game), so there the place keeps its own rulito.
const PORTALS = new Set([25, 5, 4, 8, 6, 3, 31, 15, 9, 14, 27, 24, 32]);
const PORTAL_AFTER = 0.23, PORTAL_FADE = 900, PORTAL_ZOOM = 2.6;
const portal = reactive({ card: null, won: false });
// where he is on the screen (in CSS px, drawn each frame) and the zoom of the world's canvases towards it
const sidOnScreen = { x: 0, y: 0 }, sidCrown = { x: 0, y: 0 };
// (his third eye, between his eyes and a little above, in px of the canvas: Pañña's thread comes down to it)
const thirdEye = { x: 0, y: 0 }, THIRD_EYE = 150;
// (into a card it scales about him and speeds up as it goes; into his body, for the octave, it is slower and smooth
// and brings him to the middle: `k`, `dx`, `dy`, `ms`, `curve`)
const ZOOM_IN = 'cubic-bezier(0.55, 0, 0.75, 0.2)';
const zoom = reactive({ on: false, x: 0, y: 0, k: PORTAL_ZOOM, dx: 0, dy: 0, ms: PORTAL_FADE, curve: ZOOM_IN });
// (in a meditation the camera comes nearer to him, about where he is on the screen; zoom.x and zoom.y, set as it starts)
const near = computed(() => !!ui.guide?.started && !still);
const zoomStyle = computed(() => ({
    transformOrigin: `${zoom.x}px ${zoom.y}px`,
    transform: zoom.on ? `translate(${zoom.dx}px, ${zoom.dy}px) scale(${zoom.k})` : near.value ? `scale(${GUIDE_NEAR})` : 'none',
    transition: `transform ${zoom.on ? zoom.ms : near.value ? GUIDE_NEAR_MS : 1400}ms ${zoom.on ? zoom.curve : near.value ? 'cubic-bezier(0.4, 0, 0.3, 1)' : 'ease-out'}`,
}));
const zoomInto = (more = {}) => Object.assign(zoom, { on: true, x: sidOnScreen.x, y: sidOnScreen.y, k: PORTAL_ZOOM, dx: 0, dy: 0, ms: PORTAL_FADE, curve: ZOOM_IN }, more);
const webgl = hasWebGL();
let portalTimer = 0;
// The visit, told to the analytics (startWorldVisit in analytics.js): started when the world is mounted
let visit = null;
function openPortal(card) {
    portal.card = card; portal.won = false;
    heardChord(card);
    visit?.meditated(card); visit?.cardOpened(card);
    zoomInto();
    release(); state.target = null; state.guide = null;
    document.body.classList.add('lab-portal');
    window.scrollTo(0, 0);
    // (once the card's colour covers the world, the world stops drawing)
    portalTimer = setTimeout(() => { if (portal.card === card) paused = true; }, PORTAL_FADE);
}
function portalWon() { portal.won = true; }

// The chord of the place, formed over him as he sits there before its card opens (ChordBloom.vue, its own chunk): at
// each of the seven places of the scale (first tried at Hogar, Sacca, Khanti and Pañña, December 2026); once formed it
// goes into the score (heardChord). Once at each place
// (`memory.blooms`, kept once it has formed whole): getting up before takes it away, and it forms again next time.
const ChordBloom = defineAsyncComponent(() => import('./ChordBloom.vue'));
// The octave closed under Sporá's tree (OctaveBloom.vue, its own chunk)
const OctaveBloom = defineAsyncComponent(() => import('./OctaveBloom.vue'));
const CHORD_BLOOM = new Set([25, 5, 4, 8, 6, 3, 31]);
const bloom = reactive({ card: null, done: false });
const bloomAt = () => ({ heart: sowAt.heart, crown: sidCrown });
// `/sid?acorde` forms it every time he sits at a place, to try it
const BLOOM_ALWAYS = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('acorde');
function bloomDue(card) {
    if (BLOOM_ALWAYS || !memory.blooms.includes(card)) return true;
    // (an octave on, each place's chord forms again the first time he sits there in this one: its note)
    return memory.octave > 0 && !memory.heard.includes(card);
}
function bloomDone() {
    const card = bloom.card;
    bloom.card = null; bloom.done = true;
    if (card != null) {
        if (!memory.blooms.includes(card)) memory.blooms.push(card);
        saveMemory(memory);
    }
    if (card != null && ui.sitting && world.placeCard(state.x, state.d) === card && portal.card == null) openPortal(card);
    heardChord(card);       // (kept; its motes fly once the card that opened is closed)
}

// The octave (December 2026): a goal for the world with no words, in the language of its music. Each world is a note of
// the scale, Do Hogar to Si Vipassana (OCTAVE_WORLDS, in the order of BEINGS), and its note sounds once its chord has
// formed over him at its place (`heardChord`: `memory.heard`, the notes of this octave; in any order, the world is open).
// With the seven, Sporá's tree in Hogar calls from afar (a column of light in the seven colours over it, sidWorld.js);
// sitting in lotus under it (not at Hogar's own place: the tree stands apart, `quiet`) the octave closes: the world
// zooms in on his body and the seven notes settle in him as his chakras, root to crown, and the Do above comes out of
// his crown as the rulito of the octave, in the seven colours (OctaveBloom.vue; without WebGL or with reduced motion
// only its sound and the rulito). Then it starts again an octave up:
// `memory.octave` counts the octaves closed, the notes are heard again (each place's chord forms again the first time,
// bloomDue), and, sitting, he wears a faint halo of the seven colours (drawn with the rulito). Nothing of the sound
// rises: the leap is heard once, the octave alone (`octave` in synth.js), and then seen (docs/mundo.md, "La octava")
const OCTAVE_WORLDS = [25, 5, 4, 8, 6, 3, 31];
const OCTAVE_AFTER = 1.2;            // s sitting under the tree before the scale forms (once his legs are crossed)
const TREE_SIT = 700;                // how near her tree counts as under it (as her tree's reach, sidWorld.js)
const OCTAVE_COLOURS = BEINGS.map((b) => b.colour);
const octave = reactive({ on: false, t: 0, done: false });
const octaveDue = () => OCTAVE_WORLDS.every((c) => memory.heard.includes(c));
// (under her crown and in front of her trunk, where he is seen: sitting behind it, hidden, does not count)
const underSpora = () => {
    const s = world.speakerNear(state.x, state.d, TREE_SIT);
    return s?.who === 'spora' && state.d < s.d - 40 && Math.abs(state.x - s.x) < 520;
};
// (his chakras, root to crown, along his body: y in his drawing, from his hips to his crown, as `heart` is; drawn each
// frame into `chakrasAt`, in CSS px of the world's canvas)
const CHAKRA_Y = [500, 450, 392, null, 296, THIRD_EYE, 28];
const chakrasAt = CHAKRA_Y.map(() => ({ x: 0, y: 0 }));
// the zoom into his body: his body as tall as OCTAVE_BODY of the screen, his middle brought to the middle, over OCTAVE_ZOOM
const OCTAVE_ZOOM = 2200, OCTAVE_BODY = 0.52;
function zoomIntoBody() {
    const el = canvas.value, w = el?.clientWidth || window.innerWidth, h = el?.clientHeight || window.innerHeight;
    const body = Math.max(20, sowAt.base.y - sidCrown.y);
    const k = Math.max(1.4, Math.min(4, (h * OCTAVE_BODY) / body));
    zoomInto({ k, dx: w / 2 - sidOnScreen.x, dy: h * 0.55 - sidOnScreen.y, ms: OCTAVE_ZOOM, curve: 'cubic-bezier(0.45, 0, 0.25, 1)' });
}
// where a point of the world's canvas is seen now, with the zoom as it is this instant (read off the canvas, so it follows
// the transition)
function seen(p) {
    const t = canvas.value && zoom.on ? getComputedStyle(canvas.value).transform : 'none';
    if (!t || t === 'none') return { x: p.x, y: p.y };
    const m = new DOMMatrix(t);
    return { x: zoom.x + m.a * (p.x - zoom.x) + m.c * (p.y - zoom.y) + m.e, y: zoom.y + m.b * (p.x - zoom.x) + m.d * (p.y - zoom.y) + m.f };
}
const rulFoot = { x: 0, y: 0 };      // (where the rulito over his head starts, drawn each frame)
const octaveAt = () => ({ chakras: chakrasAt.map(seen), base: seen(sowAt.base), crown: seen(sidCrown), foot: seen(rulFoot) });
function closeOctave() {
    octave.done = true; octave.t = 0;
    if (state.rul?.keep) state.rul = null;      // (the one of an octave before goes: this one comes out of his crown)
    if (webgl && !still) { octave.on = true; zoomIntoBody(); return; }
    // (without its particles: only its sound, the scale a note at a time and the octave, and then its rulito)
    BEINGS.forEach((b, i) => setTimeout(() => { if (!gone && ui.sitting) play('garden', { midi: b.midi, level: 0.9 }); }, 300 + i * 600));
    setTimeout(() => { if (!gone && ui.sitting) octaveDone(); }, 300 + 7 * 600 + 500);
}
// (the eighth, out of his crown: the rulito of the octave, and the octave alone, the two Do together)
function octaveBorn() {
    play('octave');
    if (!ui.sitting) return;
    state.rul = { age: 0, head: 0, tail: 0, pop: 0, full: false, card: null, octave: true };
    rulitoColours.value = OCTAVE_COLOURS;
    rulito.value?.reshape();
}
function octaveDone() {
    if (octave.on) zoom.on = false;
    octave.on = false;
    memory.octave += 1; memory.heard = [];
    saveMemory(memory);
    refreshStory();
    visit?.octave(memory.octave);
    if (ui.sitting && !state.rul?.octave) octaveBorn();
}

// Gratitud's house has a door (`door` of its place in sidWorld.js, a warm light breathing in it): touched, he walks to
// it; standing at it, sent there or pushing towards it with the keys, after a moment (HOUSE_AFTER) the world zooms in on
// him as for a card, and the house opens over it: the hide and seek, two Sids by turns on one phone (house/HideSeek.vue,
// its own chunk, loaded only when he goes in). Its "back to the world" (or Escape, or the labyrinth in the header's
// corner) brings him out at its door. `/sid?escondidas` goes straight in (to try it)
const HideSeek = defineAsyncComponent(() => import('./house/HideSeek.vue'));
// The hide and seek's way in now (December 2026; Gratitud, whose house had it, rests): sitting in lotus beside Sad, who
// meditates in Vipassana's world, for `after` s once he has spoken to him (memory.met), he opens his eyes and looks at
// Sid (`wakeSad` in sidWorld.js), and `wake` s later the world zooms in and the game opens; once a sitting
// (`state.sadTried`). Coming back, Sid is still sitting beside him, and Sad closes his eyes again
const SAD_JOIN = { near: 650, after: 3, wake: 1.4 };
let sadItem = null;
const house = reactive({ open: false, played: false });
const HOUSE_AFTER = 0.3, DOOR_REACH = 90;
let houseTimer = 0, doorT = 0;
function enterHouse(direct = false) {
    if (house.open) return;
    release(); state.target = null; state.guide = null; state.toDoor = false; doorT = 0;
    play('flip');
    learn('house');
    if (direct) { house.open = true; paused = true; return; }
    zoomInto();
    houseTimer = setTimeout(() => { house.open = true; paused = true; }, PORTAL_FADE * 0.7);
}
function closeHouse() {
    clearTimeout(houseTimer);
    if (!house.open && !zoom.on) return;
    house.open = false; paused = false; last = 0; zoom.on = false;
    // (he comes out at its door, facing us, a step in front of it: not straight back in)
    const door = world.doorNear(state.x, state.d, 2000);
    if (door) { state.x = door.x; state.d = door.d - 120; state.heading = -Math.PI / 2; state.feet = [null, null]; }
    state.toDoor = false; doorT = 0;
    if (sadItem) { world.wakeSad(sadItem, false); sadItem = null; }
    // a game played gives a seed of Vipassana, Sad's world, as he comes back (once a visit)
    if (house.played && !wonHere.has('house')) {
        wonHere.add('house');
        setTimeout(() => { if (!gone) addSeed(PLACE_SEED[31], { x: sidOnScreen.x, y: sidOnScreen.y - 60 }); }, 1200);
    }
    house.played = false;
}
// A touch on the door of a house on the screen (in px / k): it, or null
function doorAt(screen) {
    const door = world.doorNear(state.x, state.d, 2600);
    if (!door) return null;
    const s = scaleAt(door.foot.d), x = view.w / view.k / 2 + (door.x - state.cam) * s, y = groundAt(door.foot.d) - door.up * s;
    return Math.abs(screen.x - x) < 120 * s && Math.abs(screen.y - y) < 160 * s ? door : null;
}
function closePortal() {
    if (portal.card == null) return;
    const card = portal.card, won = portal.won;
    visit?.cardClosed(won);
    if (won) visit?.rulito(card, 'card');
    clearTimeout(portalTimer);
    paused = false; last = 0;
    state.portalDone = true;      // (not again until he gets up)
    if (chordToFly != null) { const z = chordToFly; chordToFly = null; flyChord(z); }
    hold(won ? 5000 : 1500);      // (what he won and the card's words first)
    document.body.classList.remove('lab-portal');
    window.scrollTo(0, 0);
    zoom.on = false;            // (the world comes back out as the card fades)
    if (won) {
        // the rulito he won comes back with him, whole, and the card's affirmation is written over the world
        state.rul = { age: RULITO_GROW, head: 1, tail: 0, pop: 1, full: true, card };
        rulitoColour.value = RULITO_COLOURS[card] ?? RULITO_COLOURS[15]; rulitoColours.value = null;
        rulito.value?.reshape();
        const c = getCard(card);
        if (c) Object.assign(teaching, { es: c.affirmation_es.trim(), en: c.affirmation_en.trim(), on: true, story: false });
        // (and its seed, once the world is back round him)
        setTimeout(() => winSeed(card), 1600);
    }
    portal.card = null;
}

let INK = CICLOS.ink;                            // his line and his white: those of the zone he is in (sidWorld.js)
// His proportions as Nekkhamma's Sid standing (the drawing he is cut from): head 306 px of the source (to the pinch of
// his waist), torso 181, legs 187 from his body to the floor: his legs as long as his torso, about 0.6 of his head
// (Viriya's walker has them a little longer, 0.8). Limbs as thick as his outline.
const SMALL = 0.48;                            // (seen from further away, as from a high camera: the world big round him)
// (his legs crossed in lotus, LOTUS, and his hips over the ground sitting so, SIT: in sid/rig.js)
// Turned to us his near side is the one away from where he faces; with his back to us it is the one on that side (as
// when one really turns: walking away three quarters on, the arm nearer us is on the side he goes to). `lateral()` is
// 1 facing us, -1 with his back to us (soft through his profile, where it does not show), and `side(u)` puts a point
// of the FRONT_ poses on its side
const lateral = () => Math.max(-1, Math.min(1, -Math.sin(state.heading) * 4));
const side = (u) => PIVOT.x + (u - PIVOT.x) * lateral();
const hipsOf = (f) => ['far', 'near'].map((s) => ({ u: mix(HIP[s].u, side(FRONT_HIP[s].u), spread(f.front)), v: mix(HIP[s].v, FRONT_HIP[s].v, f.front) }));
const JUMP = { crouch: 0.34, speed: 560, gravity: 1700 };
// (a cycle of his walk is about 390 px of his world: an easy pace is about two steps a second, as a short-legged
// little one walks, and the trot nearly three)
const PACE = 420, TROT = 680;                 // his easy pace and a trot (world px a second)
const STILLNESS = 0.05;                       // the world's pace while he meditates

// The world round him (sidWorld.js): endless, in ink, taking its colour as he goes
const picture = (src) => (typeof Image !== 'undefined' ? Object.assign(new Image(), { src: assetUrl(src) }) : null);
// What the world remembers on this phone (worldMemory.js): the visits, the seeds he carries and what he has planted.
// A seed he walks over is picked up (counted on the seed button); sitting in lotus away from the places, after a moment
// (plantAfter, a breath more in each world) he plants the first he found in front of him, one each time he sits: it does not go straight there. It
// flies out of the button to his heart (fly(), SOW.fly), goes down through him as a light only (SOW.through), on under
// the ground to where it is planted, a glow under the earth (SOW.under; drawSowing), and is born out of the ground
// there with its burst (burstAt, world.plant). What he planted grows a step each time he comes back to it (onGrow)
const memory = loadMemory();
memory.visits += 1;
// (kept before there was an octave: its notes are the chords heard of the seven worlds of today, not of those resting)
memory.heard ??= memory.chords.filter((c) => OCTAVE_WORLDS.includes(c));
// `/sid?octava`: the seven notes heard, to try the octave closing under Sporá's tree
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('octava')) memory.heard = [...OCTAVE_WORLDS];
// The overture (Overture.vue): once ever, before the world (it asks a question the words that open the first visit
// answer, written once it is over); `/sid?obertura` shows it again, to try it
const overture = reactive({ on: !memory.learned.overture || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('obertura')) });
if (overture.on && typeof document !== 'undefined') document.body.classList.add('lab-story');
function overtureDone({ skipped, sound, seconds }) {
    overture.on = false;
    document.body.classList.remove('lab-story');
    learn('overture');
    visit?.overture(skipped, sound, seconds);
    scheduleHint();
    tell('intro', 1400);
}
saveMemory(memory);
refreshStory();
// The very first visit teaches the world's one thing, in order: the words that open it, then a seed lying near him that
// calls (rings of light on the ground; the button does not call meanwhile), then, picked up, the words of the seed and
// the button calling (sitting plants it). Until it is planted the places do not think aloud and the marks of the story
// stay hidden, so nothing comes before (`firstVisit`; the seed: firstSeed in sidWorld.js)
let firstVisit = memory.visits === 1 && !memory.learned.planted && !memory.seeds.length && !memory.planted.length;
let seedWaiting = firstVisit;
// On the way to his first place, led by the particle of light (updateSpark), nothing else calls him: the places do not
// think aloud, the story's marks are not out and the notebook is quiet; they come once he has sat there, or if he goes his
// own way for GUIDED s
const GUIDED = 90;
const guided = () => firstVisit || (!memory.learned.place && !memory.heard.length && memory.visits <= 4 && webgl && !still && sparkNow.t < GUIDED);
const START_X = 0;                           // (where he starts across: some 2000 px before the place of the first zone, so it is
                                             // reached after a short walk to the side, not sat at from the start)
const FIRST_SEED = { x: START_X + 420, d: -40 };     // (a little ahead of him, nearer the front)
const FIRST_MARK = { x: START_X + 3300, d: 850 };     // (the first mark of the story: on his way on from the first place (START_X before 2 January 2027), in sight;
                                                     // not nearer: Paciencia's boat stands there when it comes first)
// (after a few of his breaths, not at once: calm comes first and the planting comes of staying; meanwhile the seed shows in
// the button, its glow growing in its own light with his breath (`--ready`), and getting up before it leaves keeps it)
// How long depends on the world, in whole breaths of his (six beats, 6 s): one in Do (Hogar), 6 s from sitting to its
// birth (PLANT_FIRST and the 3.3 s of sitting down and of its way under the ground), up to seven in Si (Vipassana), 42 s, so the worlds teach to stay a little
// longer each. The very first is born as in Do wherever it is planted, so whoever does not know what a seed is for sees it.
// PLANT_AFTER is the moment by a plant of his (tending it), the same in every world
const PLANT_AFTER = 9, PLANT_FIRST = 2.7, PLANT_BREATH = 6;
const plantAfter = () => PLANT_FIRST + (memory.learned.planted ? PLANT_BREATH * Math.max(0, OCTAVE_WORLDS.indexOf(world.zoneCard())) : 0);
// (sitting, a seed still to be born: the sky's figures and the three lights wait for it, so the camera does not look up
// and miss it)
const seedPending = () => ui.sitting && !ui.guide && !state.planted && !state.tending && memory.seeds.length > 0
    && !world.placeCard(state.x, state.d) && world.speakerNear(state.x, state.d, TREE_SIT)?.who !== 'spora';
const FIGURE_REST = 3;                     // (s between the seed being born and the sky's figure)
// Carrying seeds and never having planted one, the button calls again every SEED_CALL s while he is up, away from the places
const SEED_CALL = 20;
let seedCallT = 0;
function callSeed(dt) {
    const waiting = memory.seeds.length > 0 && !memory.learned.planted && !ui.sitting && !world.placeCard(state.x, state.d)
        && !teaching.on && !thought.on && free();
    seedCallT = waiting ? seedCallT + dt : 0;
    if (seedCallT < SEED_CALL) return;
    seedCallT = 0;
    callButton(false, 'carry');
}
const SOW = { fly: 0.9, through: 1.3, under: 0.8 };    // (seconds of each part of its way)
const world = createWorld({
    clouds: picture('/assets/ciclos/clouds.webp'), moon: picture('/assets/ciclos/moon.webp'),
    planted: memory.planted, visit: memory.visits,
    onSeed: (seed) => { visit?.seedPicked(); seedFound(seed); },
    // the marks of the story (story.js), out once the first seed is planted, and still out once the eighteen are found:
    // found, the next one is written. The first is near where he starts, in sight (FIRST_MARK), until one is found
    marks: { found: memory.marks, open: () => !guided(), first: memory.fragments.length ? null : FIRST_MARK },
    // (it calls once the words that open the world have been read)
    firstSeed: firstVisit ? { ...FIRST_SEED, calls: () => memory.learned.words_intro && !teaching.on } : null,
    // (each mark gives a fragment still hidden, at random: the story is found out of order)
    onMark: () => {
        // (with the eighteen found, a mark gives one of them again, at random, for now)
        if (!giveFragment()) { saveMemory(memory); readFragment(Math.floor(Math.random() * FRAGMENTS.length)); }
    },
    onGrow: () => { saveMemory(memory); play('star'); },
    onSing: (p) => sing(p),
    // the octave's seven notes heard: her tree calls with a column in their colours (until the octave closes there)
    octaveCall: () => (octaveDue() && !octave.done ? OCTAVE_COLOURS : null),
});
showSeeds();
// The garden sings (as in Proteus): each plant his note, of its own card's chord, moved to the nearest that fits if it
// clashes with the world where it grows (gardenNote in synth.js); it sings as he passes near it (sidWorld.js) and, while
// he meditates among his plants (GARDEN.reach), they sing in turn from left to right, slowly, each swaying as it sings;
// then they rest a long while (GARDEN.rest s) before singing again, so a plant does not keep ringing by him
// (each on a beat of the world's pulse, one after another: `step` is only less than a beat; asked for GARDEN_LEAD of a
// beat before, as its note waits for the next quarter, `garden` in synth.js)
const GARDEN = { reach: 900, first: 2.6, step: 0.5, rest: 7 }, GARDEN_LEAD = 0.2;
// The pulse, for his breath and for the garden's round (his own: it does not slow as he meditates)
const pulse = createPulse();
function sing(p, level = 1) {
    if (ui.guide) return;                           // (a meditation is silence)
    const midi = gardenNote(chordFor(world.cardIdOf(p.card)), chordFor(world.zoneCard()), p.pick, p.grown);
    play('garden', { midi, level });
}
// The floor goes back into the distance: his depth d (0 in front .. DEPTH at the back) lifts his feet towards the
// horizon and makes him smaller, towards the middle of the screen (a vanishing point)
// (deep: the camera is high and far, so most of the screen is floor and little is sky; a depth unit is still about
// 0.6 of a px of his world on the screen, as wide as it is deep seen from above at a slant)
const DEPTH = 2200;
const FAR = 0.5;                              // his size at the back (little smaller: the camera is high, as in a top-down game)
// (d - state.camD: the camera follows him into the distance too, so what is measured is from where it looks)
const scaleAt = (d) => 1 - (1 - FAR) * (d - state.camD) / DEPTH;



const springs = {
    lean: spring(0, 90, 9),        // the bend of his body, a fraction of his height at the top of his head
    sy: spring(1, 160, 9),         // squash and stretch (his width goes the other way, his volume stays)
    rot: spring(0, 120, 14),       // a turn of all of him about his hips
    face: spring(1, 260, 26),      // 1 facing right, -1 left (set from his heading, below)
    drop: spring(0, 140, 16),      // how far his hips are lowered (crouch, sit)
    closed: spring(0, 60, 14),     // his eyes closed (meditating, stretching)
    lookX: spring(0, 60, 12), lookY: spring(0, 60, 12),
    walk: spring(0, 55, 14),       // how much he is walking (0..1): his legs get going (and settle) within a step
    reach: spring(0, 40, 11),      // how much his near hand goes to what he reaches for
    front: spring(1, 45, 12),      // turned to us or away 1, in profile 0, three quarters between (from his heading)
    back: spring(0, 40, 12),       // his back to us (walking away into the distance) 1 (from his heading)
};
const hands = {                    // where his hands go, in his own px (they follow his body), or in the world
    far: { u: spring(REST_HAND.far.u, 70, 12), v: spring(REST_HAND.far.v, 70, 12) },
    near: { u: spring(REST_HAND.near.u, 70, 12), v: spring(REST_HAND.near.v, 70, 12) },
};

const state = {
    x: 0, ground: 0,               // his hips over the ground, in world px (= px of the source, scaled k to the screen)
    d: 0,                          // how far back on the floor he is (the floor is endless both ways)
    // where he faces on the floor, an angle: 0 to the right, PI to the left, -PI/2 towards us, PI/2 into the distance.
    // It turns smoothly (never jumps), and how he is drawn follows it: in profile, three quarters, from the front or
    // from behind
    heading: -Math.PI / 2,
    held: 0,                       // how long the keys have been held (held a while, he breaks into a trot)
    cam: 0, camD: 0,               // where the camera looks: across and into the distance (it follows him, the world has no end)
    pace: 1,                       // how fast the world's time goes (all but still while he meditates)
    shift: 0,                      // his body over the foot he stands on (seen from the front, his weight going side to side)
    ring: 0, ringCard: 15, placeCall: 0.5,   // the ring of light under his feet at a place (0..1), its card, and the button's next call there
    gait: null,                    // walking: his legs in their poses this frame ({ legs, hd }), and how much he is lowered
    gaitDrop: 0,
    keys: { left: false, right: false, up: false, down: false },
    lift: 0, vy: 0, air: false,    // a jump
    target: null, speed: 0, phase: 0, run: 0, turning: 0, turnWay: 0,
    guide: null,                   // a finger held down, guiding him ({ id, screen, t })
    mark: null,                    // where he was sent, on the floor ({ x, d, t }): a ring of dots there, fading
    action: null,                  // { name, t, dur, ... }
    breath: 0, inward: 0, guideT: 0, blink: 0, nextBlink: 2, ready: 0, split: null,
    pointer: null, pointerAt: 0,   // the pointer on the screen (px / k)
    glance: null, nextGlance: 3,
    feet: [null, null],            // his feet on the floor: { x, d, y } (y: lifted), each at its own depth
    steps: [null, null], toes: [0, 0], legTuck: [0, 0],
    legSit: [0, 0], sitT: 9, rising: false, settled: true, sadTried: false,
    float: 0,                                                // floating in lotus at Vipassana's place, as in its card (0..1)
    plantT: 0, planted: false,                               // seconds sitting away from the places, and whether he planted this time
    sowing: null,                                            // the seed on its way to where it is born: { t, x, d, light }
    tending: null,                                           // the plant of his he sits by, if any (it grows or dances)
    roundT: 0, roundI: 0,                                    // meditating among his plants: when the next sings, and which
    underTree: 0, rul: null, portalDone: false,                                 // seconds sitting under the tree, the rulito born there      // sitting down in lotus and getting up, leg by leg
    reach: null,                   // a world point his near hand goes to
    reached: null,                 // the last one (his hand comes back from it)
};

// Being the Samas (docs/mundo-semiabierto.md): sitting in lotus beside a pair of Samas for a few seconds (`after`), a
// light goes out of his heart into them (`light` s) and one plays them: the big one walks where one says (the keys, a
// touch, a finger held down, as he walks), the small one close behind, while he stays meditating where he sat and the
// world goes on round them (its time is not stilled; it colours and wakes round them as round him). They only walk:
// they gather no seeds, spores or marks, nothing grows for them and no card opens; they can go anywhere, however far from
// him (the compass shows the way back, placeCompass). Back by him (`wake`) the seed calls; a touch on him, the seed or the space bar sends the light
// back into his heart and he wakes. A touch on them (or J) makes them hop. Once a sitting
const SAMAS_JOIN = { near: 650, after: 3, light: 1.2, pace: 240, trot: 400, wake: 420 };
const samas = { phase: 'off', item: null, x: 0, d: 0, speed: 0, vx: 0, dir: { x: 1, z: 0 }, target: null, held: 0, t: 0, tried: false, here: false,
    keys: { left: false, right: false, up: false, down: false } };
const playingSamas = () => samas.phase === 'on';
const samasHere = () => Math.hypot(samas.x - state.x, (samas.d - state.d) * 1.6) < SAMAS_JOIN.wake;
function joinSamas(item) {
    Object.assign(samas, { phase: 'out', t: 0, item, tried: true, target: null, speed: 0, vx: 0, held: 0, here: true });
    ui.choose = false; ui.hint = false;
    play('give');
    visit?.secret('samas');
}
function wakeFromSamas() {
    if (!playingSamas()) return;
    Object.assign(samas, { phase: 'home', t: 0, target: null, speed: 0, vx: 0 });
    for (const key of Object.keys(samas.keys)) samas.keys[key] = false;
    state.guide = null; state.mark = null;
    ui.hint = false;
    world.drive(null);
    play('give');
}
function leaveSamas() {
    if (samas.phase === 'off') return;
    if (samas.phase !== 'home') world.drive(null);
    Object.assign(samas, { phase: 'off', item: null, target: null });
    for (const key of Object.keys(samas.keys)) samas.keys[key] = false;
}
// (the seed and the space bar while one plays them: by him they wake him; away from him, nothing)
function seedPressed() {
    if (samas.phase === 'off') { sit(); return; }
    if (playingSamas() && samasHere()) wakeFromSamas();
}
// The Samas walk as he does: with the keys, or towards where a touch or a finger sends them (round what is in the way)
function driveSamas(dt) {
    const k = samas.keys, keyed = k.left || k.right || k.up || k.down;
    samas.held = keyed ? samas.held + dt : 0;
    let mx = 0, mz = 0, left = Infinity;
    if (keyed) { mx = (k.right ? 1 : 0) - (k.left ? 1 : 0); mz = (k.up ? 1 : 0) - (k.down ? 1 : 0); }
    else if (samas.target) {
        const dx = samas.target.x - samas.x, dd = samas.target.d - samas.d;
        left = Math.hypot(dx, dd);
        if (left < 12) samas.target = null;
        else { mx = dx / left; mz = dd / left; }
    }
    const length = Math.hypot(mx, mz);
    if (length > 0) { mx /= length; mz /= length; if (!keyed) [mx, mz] = steer(mx, mz, samas); samas.dir = { x: mx, z: mz }; }
    const trot = (keyed && samas.held > 1.2) || (state.guide && state.guide.t > 1.2 && left > 420);
    const want = length > 0 ? Math.min(trot ? SAMAS_JOIN.trot : SAMAS_JOIN.pace, left * 3 + 20) : 0;
    samas.speed = want > samas.speed ? Math.min(want, samas.speed + 600 * dt) : Math.max(want, samas.speed - 800 * dt);
    const from = { x: samas.x, d: samas.d };
    samas.x += samas.dir.x * samas.speed * dt; samas.d += samas.dir.z * samas.speed * dt;
    collide(from, samas);
    samas.x = Math.max(EDGE, samas.x);
    // (round him, not through him: he sits in their way as a stone does)
    const ox = samas.x - state.x, od = (samas.d - state.d) * 2.2, od0 = Math.hypot(ox, od) || 1;
    if (od0 < 150) { samas.x = state.x + ox / od0 * 150; samas.d = state.d + od / od0 * 150 / 2.2; }
    samas.vx = dt > 0 ? (samas.x - from.x) / dt : 0;
    samas.item.drive.x = samas.x; samas.item.drive.d = samas.d;
    // (coming back by him, the seed calls: here, he can be woken)
    const here = samasHere();
    if (here && !samas.here) callButton(true);
    samas.here = here;
}
// Whether a point of the screen (px / k) is on the Samas played
function onSamas(screen) {
    const p = toScreen(samas.x, samas.d), s = scaleAt(samas.d) * view.k, x = screen.x * view.k, y = screen.y * view.k;
    return Math.abs(x - p.x) < 170 * s && y > p.y - 560 * s && y < p.y + 30 * s;
}
// The light between his heart and the Samas: going out to them as one passes to them, and back into him as he wakes
function drawSamasLight(c) {
    if (samas.phase !== 'out' && samas.phase !== 'home') return;
    const u = Math.min(1, samas.t / SAMAS_JOIN.light), e = u * u * (3 - 2 * u);
    const them = toScreen(samas.item?.x ?? samas.x, samas.item?.d ?? samas.d, 280), heart = sowAt.heart;
    const [a, b] = samas.phase === 'out' ? [heart, { x: them.x / view.k, y: them.y / view.k }] : [{ x: them.x / view.k, y: them.y / view.k }, heart];
    const lift = Math.min(160, 50 + Math.hypot(b.x - a.x, b.y - a.y) * 0.3), mid = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - lift };
    const at = (t) => { const q = 1 - t; return { x: q * q * a.x + 2 * q * t * mid.x + t * t * b.x, y: q * q * a.y + 2 * q * t * mid.y + t * t * b.y }; };
    const rgb = SAMAS_RGB.join(','), size = scaleAt(state.d) * view.k;
    const light = (p, r, alpha) => {
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,250,236,${alpha})`); g.addColorStop(0.3, `rgba(${rgb},${alpha * 0.7})`); g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
    };
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.globalCompositeOperation = 'lighter';
    if (!still) {
        light(at(e), 110 * size, 0.8 * Math.min(1, u * 6));
        for (let n = 1; n <= 5; n++) light(at(Math.max(0, e - n * 0.05)), 50 * size, 0.28 / n);
    }
    c.restore();
}
const SAMAS_RGB = [244, 132, 76];                  // (their chakra's colour, the sacral: chakraColors.js)
// The compass back to him, as a game's marker for what is off the screen: while one plays the Samas and he is out of
// sight, his head (eyes shut, meditating) floats on the frosted glass at the edge of the screen on the way to him, a
// little point on its rim pointing at him; a touch on it walks them to him. In sight, it goes
const compass = reactive({ on: false, ink: CICLOS.ink, white: CICLOS.white });
const compassEl = ref(null);
const COMPASS = { r: 30, edge: 18, top: 96, bottom: 150 };   // (its radius; and how far it keeps from the screen's edges, the header and the seed)
function placeCompass() {
    const el = compassEl.value, W = view.w, H = view.h, p = sidOnScreen;
    const inSight = p.x > 0 && p.x < W && p.y > view.top && p.y < H;
    const on = playingSamas() && !inSight;
    if (compass.on !== on) compass.on = on;
    if (!on || !el) return;
    if (compass.ink !== INK) compass.ink = INK;
    if (compass.white !== FILL) compass.white = FILL;
    // (from the middle of the screen towards him, to where that line meets the box it keeps inside)
    const m = COMPASS.edge + COMPASS.r, x0 = m, x1 = W - m, y0 = view.top + COMPASS.top, y1 = H - COMPASS.bottom;
    const cx = W / 2, cy = (y0 + y1) / 2, dx = p.x - cx, dy = p.y - cy;
    const k = Math.min(dx ? (dx > 0 ? x1 - cx : x0 - cx) / dx : Infinity, dy ? (dy > 0 ? y1 - cy : y0 - cy) / dy : Infinity);
    const x = cx + dx * k, y = cy + dy * k, angle = Math.atan2(dy, dx);
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.style.setProperty('--angle', `${angle.toFixed(3)}rad`);
}
function compassTap() {
    if (!playingSamas()) return;
    walkTo(state.x + (Math.sign(samas.x - state.x) || 1) * 200, state.d);
    state.mark = { ...samas.target, t: 0 };
}

// How he floats at Vipassana's place, measured on its card (its Sid from the top of his head to his bottom is 405 px
// there, 512 here; from his bottom middle, the root): the knee, the end of the shin, the toe and the hand of his limbs
// on the left of the screen and on the right; his hands on his belly, not alike, the elbows out
const FLOAT_POSE = {
    left: { knee: [-88, 95], foot: [6, 82], toe: [15, 139], hand: [-44, -57] },
    right: { knee: [82, 63], foot: [44, 183], toe: [107, 209], hand: [82, -51] },
};
// How high he floats over the ground at Vipassana's place, breathing up and down a little
const FLOAT_UP = 120;
const floatLift = () => {
    if (!state.float) return 0;
    const k = state.float * state.float * (3 - 2 * state.float);
    return k * (FLOAT_UP + 10 * Math.sin(performance.now() / 1000 * 1.1));
};

// --- His body as he is now: a point of the drawing (u, v) -> the world ---
function frame() {
    const breath = state.breath;
    const front = Math.max(0, Math.min(1, springs.front.x));
    return {
        front,
        root: { x: state.x + state.shift, y: state.ground - STAND + springs.drop.x + state.gaitDrop - state.lift - floatLift() },
        rot: springs.rot.x, face: Math.sign(springs.face.x || 1),     // (he turns through the front: never thin)
        sy: springs.sy.x, sx: 1 / Math.sqrt(Math.max(0.5, springs.sy.x)), lean: springs.lean.x, breath,
    };
}


// Turns his heading towards an angle, by at most `most`; turning right round he turns through facing us (as one does,
// and his face shows on the way)
function turnTo(aim, most) {
    let diff = wrap(aim - state.heading);
    if (Math.abs(diff) > Math.PI * 0.85) {
        const other = diff - Math.sign(diff) * Math.PI * 2, toUs = wrap(-Math.PI / 2 - state.heading);
        const through = (dk) => Math.sign(toUs) === Math.sign(dk) && Math.abs(toUs) <= Math.abs(dk);
        // (the way is chosen as the turn starts and kept until it is done: chosen again on the way, facing us it would
        // flip every frame and never turn)
        if (!state.turnWay) state.turnWay = !through(diff) && through(other) ? Math.sign(other) : Math.sign(diff);
        if (Math.sign(diff) !== state.turnWay) diff = other;
    } else state.turnWay = 0;
    state.heading = wrap(state.heading + Math.max(-most, Math.min(most, diff)));
}
// What stands in the way (her tree's trunk and roots, the big stones): ellipses on the floor, { x, d, r, rd } (rd its
// reach in depth, r if it has none). Each is worked in its own space, stretched in depth so it is a circle of radius r
const blocking = (who = state) => world.obstacles(who.x, who.d, 900);
const squash = (o) => o.r / (o.rd ?? o.r);
// Going towards (mx, mz), he bends his way round what is ahead of him, by the side nearer where he is going: round the
// nearest thing ahead only (what is in his way can be made of many, as the pond's water), and not round what is
// beyond where he is going (a touch by the water's edge: he walks to it)
function steer(mx, mz, who = state) {
    const goal = who.target ? Math.hypot(who.target.x - who.x, who.target.d - who.d) : Infinity;
    let best = null;
    for (const o of blocking(who)) {
        if (o.low && inside(o, who)) continue;                           // (on the roots: he walks on them)
        const q = squash(o), rx = who.x - o.x, rz = (who.d - o.d) * q, dist = Math.hypot(rx, rz) || 1, R = o.r + 26;
        if (dist > R + 130 || dist - o.r > goal) continue;
        if (-(mx * rx + mz * q * rz) / dist <= 0) continue;              // (moving away from it)
        if (!best || dist - R < best.gap) best = { q, rx, rz, dist, R, gap: dist - R };
    }
    if (!best) return [mx, mz];
    const { q, rx, rz, dist, R } = best;
    let mzq = mz * q;
    const a = { x: -rz / dist, z: rx / dist }, b = { x: rz / dist, z: -rx / dist };
    const t = a.x * mx + a.z * mzq >= b.x * mx + b.z * mzq ? a : b;
    const kk = Math.max(0, Math.min(1, 1 - (dist - R) / 130));
    mx = mx * (1 - kk) + t.x * kk; mzq = mzq * (1 - kk) + t.z * kk;
    mz = mzq / q;
    const l = Math.hypot(mx, mz) || 1;
    return [mx / l, mz / l];
}
// and never walks into it (with the keys he slides along it). What is low (her tree's roots) can be jumped onto: in the
// air he goes over its edge, and once on it he walks on it and steps off where he likes; walking, it stops him
const inside = (o, p) => Math.hypot(p.x - o.x, (p.d - o.d) * squash(o)) < o.r;
function collide(from = null, who = state) {
    for (const o of blocking(who)) {
        if (o.low && (who.air || (from && inside(o, from)))) continue;
        const q = squash(o), rx = who.x - o.x, rz = (who.d - o.d) * q, dist = Math.hypot(rx, rz) || 1;
        if (dist < o.r) { who.x = o.x + rx / dist * o.r; who.d = o.d + rz / dist * o.r / q; }
    }
}

// --- What he does ---
const act = (name, dur, extra = {}) => { state.action = { name, t: 0, dur, ...extra }; };
function walkTo(x, d = state.d) {
    if (samas.phase === 'out' || samas.phase === 'home') return;    // (the light is on its way between him and them)
    const who = playingSamas() ? samas : state;
    // (a touch on something that stands in the way: he walks to its edge, on the side the touch was)
    // (the nearest place out of it, looking all round, and of those as near, the one on his side: what is in his way
    // can be made of many, as the pond's water)
    const blocked = (px, pd) => world.obstacles(px, pd, 0).some((o) => Math.hypot(px - o.x, (pd - o.d) * squash(o)) < o.r + 12);
    if (blocked(x, d)) {
        // (from the first ring with a way out to 150 beyond it: the one nearest him)
        let first = null, best = null;
        for (let far = 20; far < 1600 && (first === null || far <= first + 150); far += 20) {
            for (let n = 0; n < 24; n++) {
                const a = n / 24 * Math.PI * 2, px = x + Math.cos(a) * far, pd = d + Math.sin(a) * far;
                if (blocked(px, pd)) continue;
                first ??= far;
                const him = Math.hypot(px - who.x, pd - who.d);
                if (!best || him < best.him) best = { px, pd, him };
            }
        }
        // (and back towards the touch, to the edge)
        if (best) {
            const len = Math.hypot(x - best.px, d - best.pd), ux = (x - best.px) / len, ud = (d - best.pd) / len;
            let t = 0;
            while (t + 10 < len && !blocked(best.px + ux * (t + 10), best.pd + ud * (t + 10))) t += 10;
            x = best.px + ux * t; d = best.pd + ud * t;
        }
    }
    if (who === samas) { samas.target = { x, d }; return; }
    // (sitting, he gets up first and only then sets off: the place is kept for when he is on his feet)
    if (ui.sitting) sit(false);
    state.target = { x, d }; state.reach = null;
    const door = world.doorNear(x, d, 140);
    state.toDoor = !!door && Math.hypot(door.x - x, door.d - d) < 140;
}
function wave() { if (!ui.sitting) act('wave', 2.6, { arm: 'near' }); }
function jump() { if (playingSamas()) { world.hopSamas(); play('tap'); return; } if (!ui.sitting && !state.air) { state.jumped = false; act('jump', 1.7); } }
// While he sits the screen stays on (a meditation is not cut by the phone going dark): the screen's wake lock, asked for
// as he sits and let go as he gets up; the phone drops it when the page is hidden, so it is asked for again on coming
// back if he is still sitting. Where the browser has none, nothing happens
let wakeLock = null, wantAwake = false;
async function keepAwake(on) {
    wantAwake = on;
    if (!on) { const w = wakeLock; wakeLock = null; w?.release().catch(() => {}); return; }
    if (wakeLock || !navigator.wakeLock || document.visibilityState !== 'visible') return;
    try {
        const w = await navigator.wakeLock.request('screen');
        if (!wantAwake || gone) { w.release().catch(() => {}); return; }
        wakeLock = w;
        w.addEventListener('release', () => { if (wakeLock === w) wakeLock = null; });
    } catch { /* refused (low battery, not allowed): the screen keeps its own timer */ }
}
// Whoever was in the world goes back into it if the phone closes the app in the background (router/index.js): it is
// written while the world is open and as the page is hidden, and cleared when one walks out of the world in the app
// Where he is, kept with the world (memory.where): every few seconds, as the page is hidden and as it is left, so the next
// visit starts there (Sid, not the Samas he may be playing)
function keepWhere() {
    if (!Number.isFinite(state.x) || !Number.isFinite(state.d)) return;
    memory.where = { x: Math.round(state.x), d: Math.round(state.d), line: true };
    saveMemory(memory);
}
let whereTimer = 0;
function onVisibility() {
    if (document.visibilityState === 'hidden') { keepWhere(); try { localStorage.setItem(WORLD_RESUME, String(Date.now())); } catch { /* (not kept) */ } }
    else if (ui.sitting) keepAwake(true);
}
function sit(on = !ui.sitting, minutes = null) {
    if (on === ui.sitting) return;
    if (on) { samas.tried = false; state.sadTried = false; } else leaveSamas();
    keepAwake(on);
    if (on) { satThisVisit = true; clearTimeout(hintTimer); learn('sat'); }
    ui.hint = false;
    // getting up is its own little movement while his legs are still crossed
    state.rising = !on && Math.max(...state.legSit) > 0.1;
    // (where: the card of the place he sits at, or none; whether by night; and the meditation chosen, if one was)
    if (on) visit?.sat({ place: world.placeCard(state.x, state.d) ?? null, zone: world.zoneCard(), night: world.night() > 0.5, minutes });
    if (!on) endGuide(false);
    ui.sitting = on; state.sitT = 0; state.settled = false; state.target = null; state.action = null;
    if (!still) state.split = { t: 0, ...(on ? SPLIT.sit : SPLIT.rise) };
}

// Where a point of the screen is in his own world, at his depth (his world is scaled about the vanishing point)
const groundAt = (d) => state.ground - (d - state.camD) / DEPTH * view.floor;
const horizon = () => state.ground - view.floor;
// What he planted under a touch on the screen (the nearest to us, if two overlap)
function plantAt(screen) {
    let best = null;
    for (const p of world.plantsNear(state.cam, state.camD + DEPTH / 2, 3000)) {
        const s = scaleAt(p.d), x = view.w / view.k / 2 + (p.x - state.cam) * s, y = groundAt(p.d);
        if (Math.abs(screen.x - x) < Math.max(36, p.w * s / 2) && screen.y < y + 14 && screen.y > y - Math.max(50, p.h * s) && (!best || p.d < best.d)) best = p;
    }
    return best;
}
function toSid(p, d = state.d) {
    const s = scaleAt(d), x0 = view.w / view.k / 2;
    return { x: state.cam + (p.x - x0) / s, y: state.ground + (p.y - groundAt(d)) / s };
}

const view = { w: 1, h: 1, k: 1, dpr: 1, floor: 1, top: 0 };
// The strip under the clock and the battery (opened from the iPhone's Home Screen the page goes under it, black-translucent
// in index.html; 0 elsewhere): the world is laid out on the screen below it, as it was when the page started below it, and
// the strip is more sky over it
let insetProbe = null;
function safeTop() {
    if (!insetProbe) {
        insetProbe = document.createElement('div');
        insetProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top, 0px);visibility:hidden;pointer-events:none';
        document.body.appendChild(insetProbe);
    }
    return insetProbe.offsetHeight || 0;
}
let raf = 0, last = 0, paused = false;

// (the sun and the moon keep below this much of the top of the screen, as well as below the strip under the clock: on an
// iPhone the system blurs what is under its clock, and the inset is not always known when the page starts)
const SKY_CLEAR = 64;
function resize() {
    const el = canvas.value;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = el.clientWidth; view.h = el.clientHeight;
    el.width = view.w * view.dpr; el.height = view.h * view.dpr;
    view.top = Math.min(safeTop(), view.h * 0.2);
    const H = view.h - view.top;              // (the screen below the strip under the clock)
    // He is about half the height of the screen
    // (SMALL: he is a little smaller than at first, so the world, and her tree, are big round him)
    view.k = SMALL * Math.min((ui.touch ? H * 0.55 : H * 0.62) / (TALL + STAND), view.w * 0.9 / 420);
    const was = state.ground;
    state.ground = (view.top + (ui.touch ? H * 0.84 : H * 0.86)) / view.k;
    view.horizon0 = ui.touch ? 0.25 : 0.26;    // where the horizon is on the screen (high: little sky, but enough for the sun and
                                               // the moon to cross it clear of the clock), and looking up
    lookAt();
    // (he starts a short walk before the first place, which is ahead on his way; on later visits, where he was left)
    if (!was) { const at = !firstVisit && memory.where; const p = at ? (at.line ? at : inLine(at)) : { x: START_X, d: 0 }; state.x = Math.max(EDGE, p.x); state.d = p.d; state.cam = Math.max(edgeCam(), state.x); state.camD = state.d - follow(); }
    skyHeight();
}
// How far in front of him the camera stands (in depth): it keeps him a little below the middle of the screen. The starry night behind the drawing goes down to the horizon, which stays
// where it is on the screen as the camera follows him
const follow = () => DEPTH * 0.35;
// (the floor, from its front to the horizon: shorter as the camera looks up to the sky, state.look, so the horizon comes
// down the screen towards him and the sky fills more of it)
const LOOK_HORIZON = { touch: 0.6, wide: 0.52 };
// (the starry night's stars are as tall as the sky can be, looking up; its colour, under them, fills the screen)
function skyHeight() {
    if (starBox.value) starBox.value.style.height = `${Math.ceil(view.top + (view.h - view.top) * (ui.touch ? LOOK_HORIZON.touch : LOOK_HORIZON.wide)) + 2}px`;
}
// (how far the camera has gone up, 0..1, softly)
const lookUpBy = () => { const e = state.look ?? 0; return e * e * (3 - 2 * e); };
function lookAt() {
    const k = lookUpBy();
    const at = view.horizon0 + ((ui.touch ? LOOK_HORIZON.touch : LOOK_HORIZON.wide) - view.horizon0) * k;
    view.floor = (state.ground * view.k - (view.top + (view.h - view.top) * at)) / view.k;
}

function pointerTo(e) {
    const r = canvas.value.getBoundingClientRect();
    const near = r.width / (canvas.value.offsetWidth || r.width);           // (the camera nearer, in a meditation)
    return { x: (e.clientX - r.left) / near / view.k, y: (e.clientY - r.top) / near / view.k };
}
// Where a touch sends him: on the floor, to that place (in depth too); in the air, that way, where he is in depth
function placeOf(screen) {
    if (screen.y > horizon() + 10) {
        const d = state.camD + (state.ground - screen.y) / view.floor * DEPTH;
        return { x: toSid(screen, d).x, d };
    }
    return { x: toSid(screen).x, d: playingSamas() ? samas.d : state.d };
}
// A finger held down guides him: he goes on walking towards it as it moves (and as the world moves under it), and
// held far from him a while, he trots. Let go, he walks on to where it was. (On a phone this is how he walks: no pad)
function guideTo(screen) {
    const p = placeOf(screen), who = playingSamas() ? samas : state;
    if (Math.hypot(p.x - who.x, p.d - who.d) > 40) walkTo(p.x, p.d);         // (under his feet he just stands)
    state.mark = { x: who.target?.x ?? p.x, d: who.target?.d ?? p.d, t: state.mark?.t ?? 0 };
}
function onMove(e) {
    state.pointer = pointerTo(e); state.pointerAt = performance.now();
    if (state.guide && e.pointerId === state.guide.id) state.guide.screen = state.pointer;
}
function onUp(e) {
    if (!state.guide || e.pointerId !== state.guide.id) return;
    state.guide = null;
    if (state.mark) state.mark.t = 0;          // (and its ring fades from now)
}
function onDown(e) {
    ui.choose = false;
    lastInput = e.pointerType === 'touch' ? 'touch' : 'pointer';
    const screen = pointerTo(e);
    state.pointer = screen; state.pointerAt = performance.now();
    if (samas.phase !== 'off') { samasDown(e, screen); return; }
    // On him: he does not walk (it would be to a point just behind him); he greets us
    const me = toSid(screen), top = frame().root.y - TALL * springs.sy.x;
    if (Math.abs(me.x - state.x) < 120 && me.y > top && me.y < state.ground + 10) {
        state.target = null;
        if (!ui.sitting && !state.action) wave();
        return;
    }
    // On a house's door: he walks to it, and goes in
    const door = doorAt(screen);
    if (door) { walkTo(door.x, door.d); state.toDoor = true; state.mark = { ...state.target, t: 0 }; return; }
    // On something he planted: it wiggles and sings its note (in tune with the world it grows in)
    const plant = plantAt(screen);
    if (plant) { world.touchPlant(plant.key); sing(plant); state.target = null; return; }
    // In the air, only a touch close to him, as high as his head or higher, is something he reaches for with his hand
    if (screen.y <= horizon() + 10) {
        const p = toSid(screen), head = map(frame(), PIVOT.x, 260);
        if (Math.abs(p.x - state.x) < 170 && p.y < head.y) { if (ui.sitting) sit(false); state.target = null; reachFor(p); return; }
    }
    // Anywhere else he walks there, and on while the finger is held (it guides him)
    state.guide = { id: e.pointerId, screen, t: 0 };
    walkTo(placeOf(screen).x, placeOf(screen).d);
    state.mark = { ...state.target, t: 0 };
}

// A touch while one plays the Samas: on him, by him, wakes him (from afar they walk to him); on them, they hop; on a
// plant, it sings; anywhere else they walk there, and on while the finger is held
function samasDown(e, screen) {
    if (!playingSamas()) return;
    const me = toSid(screen), top = frame().root.y - TALL * springs.sy.x;
    if (Math.abs(me.x - state.x) < 120 && me.y > top && me.y < state.ground + 10) {
        if (samasHere()) { wakeFromSamas(); return; }
        walkTo(state.x + (Math.sign(samas.x - state.x) || 1) * 200, state.d);
        state.mark = { ...samas.target, t: 0 };
        return;
    }
    if (onSamas(screen)) { world.hopSamas(); play('tap'); return; }
    const plant = plantAt(screen);
    if (plant) { world.touchPlant(plant.key); sing(plant); return; }
    state.guide = { id: e.pointerId, screen, t: 0 };
    const p = placeOf(screen);
    walkTo(p.x, p.d);
    state.mark = { ...samas.target, t: 0 };
}

// The keys: arrows or WASD walk him over the floor, the space bar sits him in lotus (and stands him up)
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
let lastInput = 'pointer', wasAt = null;      // (how he was last moved: touch, pointer or keys, for the analytics)
function press(key, on) {
    if (on) lastInput = 'keys';
    if (samas.phase !== 'off') { samas.keys[key] = on && playingSamas(); if (on) samas.target = null; return; }
    state.keys[key] = on;
    if (on) { state.target = null; if (ui.sitting) sit(false); }
}
function onKey(e) {
    // (letting go of a walking key always counts, whatever is open over the world: a key let go while the notebook, a
    // card, the house or the overture had the keys would stay held, and he would walk that way for ever)
    if (e.type === 'keyup') {
        const held = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
        if (held) { state.keys[held] = false; samas.keys[held] = false; }
    }
    if (overture.on) return;                    // (the overture has its own: Escape skips it)
    // (in a card's scene the keys are not his; Escape goes back to the world)
    if (portal.card != null) { if (e.key === 'Escape' && e.type === 'keydown') closePortal(); return; }
    if (house.open || zoom.on) return;          // (in the house the keys are its own)
    if (story.open) { if (e.key === 'Escape' && e.type === 'keydown') closeStory(); return; }
    if (e.target?.closest?.('button') && e.key === ' ') e.target.blur();
    const key = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (key) { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) press(key, true); if (e.type === 'keyup') press(key, false); return; }
    if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) seedPressed(); }
    // (M: the three meditations, as a long press on the seed)
    if ((e.key === 'm' || e.key === 'M') && e.type === 'keydown' && !e.repeat && samas.phase === 'off') { if (ui.choose) ui.choose = false; else openChoose(); }
    // (jumping has no button for now: J jumps, on a computer)
    if ((e.key === 'j' || e.key === 'J') && e.type === 'keydown' && !e.repeat) jump();
}
function release() { for (const key of Object.keys(state.keys)) state.keys[key] = false; }
function reachFor(p) { state.reach = p; state.reached = p; act('reach', 2.6); }

function turnedRound() {
    const n = hands.near, f = hands.far;
    for (const k of ['u', 'v']) { [n[k].x, f[k].x] = [f[k].x, n[k].x]; [n[k].v, f[k].v] = [f[k].v, n[k].v]; }
    for (const h of [n, f]) { h.u.x = 2 * PIVOT.x - h.u.x; h.u.v = -h.u.v; }
    state.feet.reverse(); state.steps.reverse(); state.toes.reverse(); state.legTuck.reverse();
    state.phase = (state.phase + 0.5) % 1;                  // each foot keeps its step
    if (state.action?.arm) state.action.arm = state.action.arm === 'near' ? 'far' : 'near';
}

// --- The loop ---
const edge = { back: 0, kick: 0 };          // (bumped into the edge of the world: s the keys wait, and its flare; turnAtEdge)
function update(dt, now) {
    const S = springs, a = state.action;
    if (a) { a.t += dt; if (a.t >= a.dur) state.action = null; }
    const name = state.action?.name, t = state.action?.t ?? 0;

    // Walking over the floor: with the keys, or towards a target (a touch, or a finger held down guiding him; going
    // round what stands in the way). He walks the way he faces and turns as he goes, in a tight curve, his eyes first. Still a moment, or sitting, he turns to us; reaching, to that side
    let mx = 0, mz = 0, left = Infinity;
    const k = state.keys, keyed = !edge.back && (k.left || k.right || k.up || k.down);
    edge.back = Math.max(0, edge.back - dt); edge.kick = Math.max(0, edge.kick - dt / 1.2);
    if (state.guide) { state.guide.t += dt; guideTo(state.guide.screen); }
    if (state.mark) state.mark.t += dt;
    state.held = keyed ? state.held + dt : 0;
    if (keyed) { mx = (k.right ? 1 : 0) - (k.left ? 1 : 0); mz = (k.up ? 1 : 0) - (k.down ? 1 : 0); }
    else if (state.target) {
        const dx = state.target.x - state.x, dd = state.target.d - state.d;
        left = Math.hypot(dx, dd);
        // there (near enough: closer than he turns round in, or he would circle the point, stepping on the spot)
        if (left < 14 || (left < 50 && Math.abs(wrap(Math.atan2(dd, dx) - state.heading)) > Math.PI / 2)) state.target = null;
        else { mx = dx / left; mz = dd / left; }
    }
    let length = Math.hypot(mx, mz);
    // (going somewhere he was sent with a touch, he bends his way round what is in it; with the keys he goes just the
    // way they say, and only slides along what he bumps into)
    if (length > 0) { mx /= length; mz /= length; if (!keyed) [mx, mz] = steer(mx, mz); length = 1; }
    state.still = length > 0 || state.reach ? 0 : (state.still ?? 0) + dt;
    let aim = null;
    if (length > 0) aim = Math.atan2(mz, mx);
    else if (state.reach) aim = state.reach.x >= state.x ? 0 : Math.PI;
    else if (ui.sitting || state.still > 0.45) aim = -Math.PI / 2;
    // (quick on his feet: a turn right round takes him about a third of a second walking, a little more standing)
    const heading0 = state.heading;
    // (getting up from lotus he rises straight up where he sat; only on his feet does he turn and set off)
    if (aim !== null && !state.air && !state.rising) turnTo(aim, dt * (length > 0 ? 9 + 3 * state.run : 6));
    state.turning = dt > 0 ? wrap(state.heading - heading0) / dt : 0;
    const off = aim === null ? 0 : Math.abs(wrap(aim - state.heading));
    // his pace: easy; held a while (or far to go), a trot. Setting off he gathers speed (the first steps are shorter),
    // and stopping he slows down over a step or two
    // (only when the keys, or a finger guiding him, are held a good while, and the finger far from him: a touch is
    // always a calm walk)
    const trot = (keyed && state.held > 1.2) || (state.guide && state.guide.t > 1.2 && left > 420);
    const top = trot ? TROT : PACE;
    const want = length > 0 && !state.air && !ui.sitting && !state.rising ? Math.min(top, left * 3 + 20) * turnPace(off) : 0;
    const was = state.speed;
    // (in the air he keeps the speed he jumped with: a jump while walking carries him forward, over what is low)
    if (!state.air) state.speed = want > state.speed ? Math.min(want, state.speed + (trot ? 800 : 700) * dt) : Math.max(want, state.speed - 900 * dt);
    // His legs walk him: on his feet (not jumping, sitting or getting up) the cycle goes on at his pace and he goes
    // exactly as far as the foot on the ground goes back under him (unevenly, as the book says: quicker through the
    // contact, cushioned into the down)
    const onFeet = !state.air && !ui.sitting && !state.rising && Math.max(...state.legSit) < 0.01 && name !== 'jump';
    const amp = 1.2 + 0.25 * state.run, kWalk = Math.max(0, Math.min(1, springs.walk.x));
    let go = 0;
    if (onFeet && (state.speed > 0.5 || kWalk > 0.02)) {
        const before = gaitLegs(state.phase, kWalk, amp);
        const dp = state.speed * dt / cycleLength(amp);
        const after = state.phase + dp, g = (state.phase % 1) < 0.5 ? 0 : 1;
        state.phase = after % 1;
        const now = gaitLegs(state.phase, kWalk, amp);
        if (((after - 1e-9) % 1 < 0.5 ? 0 : 1) === g) { const on = standsOn(now[g]); go = Math.max(0, before[g][on].a - now[g][on].a); }
        state.gait = { legs: now, k: kWalk };
        // his hips as high as the lower foot lets them (lowest on the down, highest pushing off: the bob of the walk)
        state.gaitDrop = STAND + 2 + Math.min(lowest(now[0]), lowest(now[1]));
    } else { state.gait = null; state.gaitDrop += (0 - state.gaitDrop) * Math.min(1, dt * 10); }
    if (!onFeet && state.speed > 0.5) go = state.speed * dt;
    if (go > 0) {
        const from = { x: state.x, d: state.d };
        state.x += Math.cos(state.heading) * go;
        state.d += Math.sin(state.heading) * go;
        collide(from);
        if (state.x < EDGE) turnAtEdge();
    }
    state.run = Math.max(0, Math.min(1, (state.speed - PACE) / (TROT - PACE)));
    const walking = state.speed > 3 ? 1 : 0;
    // when he stops, his body goes on a little and settles back (the weight he was carrying)
    if (was > 40 && state.speed <= 40 && want === 0) { springs.lean.v += 0.22 * (Math.sign(springs.face.x) || 1) * (1 - frame().front) * (was / PACE); springs.sy.v -= 0.7; }
    // (playing the Samas, they walk; he stays where he sits)
    if (playingSamas()) driveSamas(dt);
    else if (samas.phase !== 'off') { samas.t += dt; if (samas.phase === 'home' && samas.t >= SAMAS_JOIN.light) { leaveSamas(); sit(false); } }
    if (samas.phase === 'out' && samas.t >= SAMAS_JOIN.light) {
        Object.assign(samas, { phase: 'on', x: samas.item.x, d: samas.item.d, t: 0 });
        world.drive(samas.item); world.hopSamas();
        play('tap');
    }
    // The camera follows him with a little weight (late as he sets off), a little ahead of where he goes (or the Samas,
    // while one plays them)
    const focus = playingSamas() ? samas : state;
    const lead = playingSamas() ? samas.vx * 0.5 : Math.cos(state.heading) * state.speed * 0.5;
    state.cam += (Math.max(edgeCam(), focus.x + lead) - state.cam) * Math.min(1, dt * 2);
    // and into the distance: it keeps him a little below the middle of the floor, wherever he goes
    state.camD += (focus.d - follow() - state.camD) * Math.min(1, dt * 2);
    // sitting in lotus, the world's time all but stops (softly, as he settles; and comes back as he gets up); not while
    // the Samas walk
    const meditating = ui.sitting && springs.drop.x > (STAND - SIT) * 0.8;
    const pulseWas = pulse.step(dt);
    state.pace += ((meditating && !playingSamas() ? STILLNESS : 1) - state.pace) * Math.min(1, dt * (meditating ? 0.9 : 1.6));
    world.update(dt, playingSamas() ? { x: samas.x, d: samas.d, sitting: false, pace: state.pace, visitor: true } : { x: state.x, d: state.d, sitting: meditating, pace: state.pace, air });
    // (how far he walked this frame, for the analytics)
    if (wasAt) visit?.moved(Math.hypot(state.x - wasAt.x, state.d - wasAt.d), lastInput);
    wasAt = { x: state.x, d: state.d };
    // the rulito under the tree: born after a moment of sitting there, kept while he sits, gone when he gets up
    const seated = ui.sitting && Math.min(...state.legSit) > 0.9;
    const card = seated ? world.placeCard(state.x, state.d) : null;
    state.underTree = card ? state.underTree + dt : 0;
    // under Sporá's tree with the seven notes of this octave heard: there the octave closes (and nothing is planted)
    // (under her tree nothing is planted, whether the octave is due or not: it is her place)
    const byTree = seated && card == null && world.speakerNear(state.x, state.d, TREE_SIT)?.who === 'spora';
    const atTree = byTree && !ui.guide && octaveDue() && underSpora();
    // away from the places, with seeds, he plants one in front of him (once each time he sits)
    // (the seed leaves the button SOW.fly s before plantAfter() and flies to his heart; then, as a light, through him and
    // under the ground to where it is born)
    if (!ui.sitting) {
        if (state.sowing && !state.planted) showSeeds();   // (he got up before it was born: it stays his)
        state.plantT = 0; state.planted = false; state.sowing = null; state.portalDone = false; state.tending = null;
        bloom.card = null; bloom.done = false;
        if (octave.on) zoom.on = false;
        octave.on = false; octave.t = 0; octave.done = false;
    } else if (ui.guide || byTree) {
        // (a meditation, or under Sporá's tree: nothing is planted and nothing grows)
    } else if (seated && !card && !state.planted && (state.tending ??= world.plantBy(state.x, state.d))) {
        // by a plant of his he plants nothing: after the same moment it grows a step, or, grown since he came, it dances
        state.plantT += dt;
        if (state.plantT >= PLANT_AFTER) {
            state.planted = true;
            const p = state.tending, how = world.tend(p.key);
            if (how === 'grow') {
                if (!still) burstAt(toScreen(p.x, p.d, p.h * 0.4), `rgb(${world.seedLight(p.card).map(Math.round).join(',')})`);
                saveMemory(memory);
                play('bloom');
            } else if (how === 'dance') {
                sing(p);
                state.roundT = GARDEN.rest;     // (it has just sung: the round waits, so it is not heard twice)
            }
        }
    } else if (seated && !card && !state.planted && memory.seeds.length) {
        if (!story.open) state.plantT += dt;           // (never born under the notebook)
        if (!state.sowing && state.plantT >= plantAfter() - SOW.fly) {
            const light = world.seedLight(memory.seeds[0]), id = world.cardIdOf(memory.seeds[0]);
            // (the chord of the seed's own card; a seed of light, of no card, takes the world's)
            const own = id == null ? null : chordFor(id);
            state.sowing = { t: 0, x: state.x, d: state.d - 110, light, own };
            showSeeds(true);
            fly(buttonMiddle(), { ...sowAt.heart }, light, null, SOW.fly * 1000);
            // (the chord climbs all along its way, and leaps to the octave as it is born: the law of octaves)
            play('sow', { span: SOW.fly + SOW.through + SOW.under, own });
        }
        if (state.sowing) state.sowing.t += dt;
        if (state.sowing && state.sowing.t >= SOW.fly + SOW.through + SOW.under) {
            const w = state.sowing;
            state.sowing = null;
            state.planted = true;
            if (teaching.story) teaching.on = false;      // (the words that said it would sprout: it has)
            hold(3400);
            if (!still) burstAt(toScreen(w.x, w.d), `rgb(${w.light.map(Math.round).join(',')})`);
            const seed = memory.seeds.shift(), kinds = herbPlanted(), g = world.plant(seed, w.x, w.d, newPlants(seed, kinds)), kind = kindOf(g.name);
            memory.planted.push(g);
            visit?.seedPlanted(seed, world.zoneCard(), kind);
            if (firstVisit) visit?.firstSeed('planted');
            if (kind && !kinds.has(kind)) {
                visit?.plantDiscovered(kind, kinds.size + 1);
                // (a kind never planted before: a spark of its colour flies into the notebook, where it is kept)
                // (first the plant is seen being born, whole)
                if (!story.shown) holdNotebook();
                onStage(() => intoNotebook(toScreen(w.x, w.d, 60), w.light, 14, () => firstOpen('herbarium')), INTO_NOTEBOOK);
            }
            showSeeds();
            learn('planted');
            // (and out of it, once all that has been seen, the one who shows him the way)
            if (firstVisit) {
                // (the notebook opens by itself first, with the plant in it, and only when it is closed is it born; if it
                // never opened, a while later all the same)
                const late = performance.now() + 20000;
                onStage(() => sparkBorn(w.x, w.d, 70), 2600, () => memory.learned.opened_herbarium || !kind || performance.now() > late);
            }
            firstVisit = false;
            refreshStory();
            saveMemory(memory);
            play('sprout', { own: w.own });
        }
    }
    // meditating among his plants (away from the places), they sing in turn
    if (seated && card == null && portal.card == null && !ui.guide && samas.phase === 'off') {
        state.roundT -= dt;
        if (state.roundT <= 0 && pulse.crossed(1 - GARDEN_LEAD, pulseWas)) {
            const seen = new Set(), round = world.plantsNear(state.x, state.d, GARDEN.reach)
                .filter((p) => Math.hypot(p.x - state.x, (p.d - state.d) * 1.6) < GARDEN.reach && !seen.has(p.key) && seen.add(p.key))
                .sort((a, b) => a.x - b.x);
            if (round.length) {
                const i = state.roundI % round.length, p = round[i];
                world.singPlant(p.key); sing(p, 0.85);
                state.roundI = i + 1;
                state.roundT = i === round.length - 1 ? GARDEN.rest : GARDEN.step;
            } else state.roundT = 1;
        }
    } else { state.roundT = GARDEN.first; state.roundI = 0; }
    // beside a pair of Samas a few seconds (not while a seed is on its way into the ground), one passes to them
    if (seated && card == null && portal.card == null && !ui.guide && samas.phase === 'off' && !samas.tried && !state.sowing && state.sitT > SAMAS_JOIN.after && free()) {
        const pair = world.samasNear(state.x, state.d, SAMAS_JOIN.near);
        if (pair) joinSamas(pair);
    }
    // beside Sad, once he has spoken to him, a few seconds: Sad opens his eyes and they go to play hide and seek
    if (seated && card == null && portal.card == null && !ui.guide && samas.phase === 'off' && !state.sadTried && !state.sowing
        && state.sitT > SAD_JOIN.after && memory.met.includes('particular') && free()) {
        const sad = world.sadNear(state.x, state.d, SAD_JOIN.near);
        if (sad) {
            state.sadTried = true; sadItem = sad;
            world.wakeSad(sad); play('star');
            setTimeout(() => { if (!gone && ui.sitting && !house.open && portal.card == null) enterHouse(); else world.wakeSad(sad, false); }, SAD_JOIN.wake * 1000);
        }
    }
    if (atTree && !octave.done && portal.card == null && samas.phase === 'off' && !meeting()) {
        octave.t += dt;
        if (octave.t >= OCTAVE_AFTER) closeOctave();
    }
    if (card != null) learn('place');
    // Standing at a place, a ring of light under his feet, in its rulito's colour: here, sitting, something happens;
    // and until he has sat at one once, the button calls while he stands there
    const at = !ui.sitting && !state.rising && portal.card == null ? world.placeCard(state.x, state.d) : null;
    state.ring += ((at != null ? 1 : 0) - state.ring) * Math.min(1, dt * (at != null ? 2.5 : 4));
    if (at != null) {
        state.ringCard = at;
        if (!memory.learned.place) { state.placeCall -= dt; if (state.placeCall <= 0 && free() && !thought.on) { callButton(false, 'place'); state.placeCall = HINT_AT_PLACE; } }
    } else { state.placeCall = 0.5; calls.place = 0; }      // (each place he comes to calls again)
    // at a door to a card, the card's scene instead of the rulito here
    const door = card != null && PORTALS.has(card) && webgl && !ui.guide;
    if (door && !state.portalDone && portal.card == null && state.underTree >= PORTAL_AFTER && !(teaching.on && teaching.story) && !met.being && !story.open) {
        // (at the places on trial its chord forms over him first, ChordBloom.vue, and the card opens once it has)
        if (CHORD_BLOOM.has(card) && !still && !bloom.done && bloomDue(card)) { if (bloom.card == null) bloom.card = card; }
        else openPortal(card);
    }
    if (state.underTree >= RULITO_AFTER && (!state.rul || state.rul.keep) && !door && !ui.guide) {
        state.rul = { age: 0, head: 0, tail: 0, pop: 0, full: false, card };
        rulitoColour.value = RULITO_COLOURS[card] ?? RULITO_COLOURS[15]; rulitoColours.value = null;
        rulito.value?.reshape();
        heardChord(card);
    }
    // an octave closed (or more): sitting away from the places, the rulito of the octave is born over his head and
    // stays while he sits, in light broken into the seven colours (Rulito.vue); the leap, seen and not heard (no sound,
    // no seed: `octave` on it; `keep`: a place's own rulito takes its place); not under her tree while an octave waits
    // there: the one to be seen is the one coming out of his crown
    if (memory.octave > 0 && seated && card == null && !state.rul && !octave.on && !atTree && state.sitT > 0.8) {
        state.rul = { age: 0, head: 0, tail: 0, pop: 0, full: false, card: null, octave: true, keep: true };
        rulitoColours.value = OCTAVE_COLOURS;
        rulito.value?.reshape();
    }
    // at a house's door, sent there or pushing into it: he goes in
    if (!house.open && !zoom.on && !ui.sitting && portal.card == null) {
        const door = world.doorNear(state.x, state.d, DOOR_REACH);
        const going = door && ((state.toDoor && !state.target) || (state.keys.up && Math.sin(state.heading) > 0.5));
        doorT = going ? doorT + dt : 0;
        if (doorT >= HOUSE_AFTER) enterHouse();
    }
    // the music moves to the chord of the card of the zone he is in (src/data/cardChords.js), as on a card's page
    const zone = world.zoneCard();
    if (zone !== state.zone) { state.zone = zone; setCardChord(chordFor(zone)); visit?.zone(zone); }
    think(dt);
    daySecrets(dt, seated && samas.phase === 'off');
    nightSecrets(dt, seated && samas.phase === 'off');
    runStage();
    callNotebook(dt);
    callSeed(dt);
    updateBeacon(dt);
    updateSpark(dt);
    lookAt();
    // the meditation chosen (meditate): it starts as he has settled in lotus, and goes by in real time
    if (ui.guide && meditating) {
        const g = ui.guide;
        if (!g.started) { zoom.x = sidOnScreen.x; zoom.y = sidOnScreen.y; g.started = true; play('bowl'); }
        // (a soft breath to follow, at the start of each one, with him: breathAt)
        if (g.t >= g.breaths * (BREATH_IN + BREATH_OUT)) { g.breaths += 1; play('guideBreath'); }
        g.t += dt; state.guideT = g.t;
        if (g.t >= g.total) endGuide(true);
    }
    state.inward += ((ui.guide?.started ? 1 : 0) - state.inward) * Math.min(1, dt * (ui.guide?.started ? 0.6 : 1.6));
    air.on = still ? 0 : state.inward;
    // (sitting a while without one, the three lights are offered once, for a moment)
    offerGuide(dt, meditating);
    if (state.rul) {
        const r = state.rul;
        r.age += dt; r.pop = Math.max(0, r.pop - dt * 2.2);
        r.head = 1 - (1 - Math.min(1, r.age / RULITO_GROW)) ** 1.6;
        if (r.head >= 1 && !r.full) {
            // (the octave's was heard already, the octave alone: nothing stacked on it)
            r.full = true; r.pop = 1; if (!r.octave) play('rulito');
            if (r.card != null) { visit?.meditated(r.card); visit?.rulito(r.card, 'place'); }
            if (!r.octave) setTimeout(() => winSeed(r.card), 900);
            const c = getCard(r.card);
            if (c) Object.assign(teaching, { es: c.affirmation_es.trim(), en: c.affirmation_en.trim(), on: true, story: false });
        }
        if (!ui.sitting) { r.tail = Math.min(1, r.tail + dt / RULITO_GO); teaching.on = false; }
        if (r.tail >= 1) { state.rul = null; rulito.value?.frame({ width: 40 }); }
    }
    S.walk.to = walking;
    // (the cycle goes on with his legs, above: about a step a second at his pace)
    const run = state.run;
    const w = Math.max(0, Math.min(1, S.walk.x)), p = state.phase, face = Math.sign(S.face.x) || 1;
    // seen from the front or the back, his weight goes over the foot on the ground, side to side (the far foot is down
    // for the first half of the cycle, and is on the side lateral() and his face say)
    state.shift = (Math.sign(lateral() * face) || 1) * Math.sin(Math.PI * 2 * p) * 9 * S.front.x * w;

    // the seed about to be planted shows in the button: its glow grows in its own light, breathing with him, until it
    // leaves for his heart (set on the button itself, not through Vue, as it changes every frame)
    const readying = ui.sitting && !ui.guide && !state.planted && !state.sowing && !state.tending && memory.seeds.length > 0 && !world.placeCard(state.x, state.d);
    const ready = readying ? Math.min(1, state.plantT / (plantAfter() - SOW.fly)) : 0;
    const shown = state.ready + (ready - state.ready) * Math.min(1, dt * (ready > state.ready ? 4 : 8));
    if (Math.abs(shown - state.ready) > 0.002 || (shown === 0 && state.ready !== 0)) {
        state.ready = shown < 0.004 ? 0 : shown;
        const el = lotusEl.value;
        if (el) {
            if (readying) el.style.setProperty('--ready-light', world.seedLight(memory.seeds[0]).map(Math.round).join(','));
            el.style.setProperty('--ready', (state.ready * (0.75 + 0.25 * Math.sin(turnOf(pulse.beats, 6)))).toFixed(3));
        }
    }
    // the instant of split colours as he sits and gets up (splitWorld)
    if (state.split) state.split.t += dt;

    // Breathing (slower and deeper sitting), blinking, looking
    // (six beats a breath sitting, four up)
    state.breath = ui.guide?.started ? (breathAt(ui.guide.t) * 2 - 1) * (1.5 + 1.5 * state.inward) : Math.sin(turnOf(pulse.beats, ui.sitting ? 6 : 4)) * (ui.sitting ? 1.3 : 1);
    state.nextBlink -= dt;
    if (state.nextBlink <= 0) { state.blink = 0.16; state.nextBlink = 2 + Math.random() * 3.5; }
    state.blink = Math.max(0, state.blink - dt);

    // Targets, by what he is doing
    // walking: leaning a little into it, his soft body squashing a touch as each foot lands and stretching as he passes
    // over it, and swaying from side to side with his weight
    const fr = frame().front;
    // (at a trot: leaning in more, a bigger swing and a springier bob)
    // The walk as The Animator's Survival Kit draws it, step by step (st: 0 a foot's contact, 0.25 the down, 0.5 the
    // passing position, 0.75 the up, 1 the next contact): he is lowest on the down, just after the contact, as the
    // front knee takes his weight (squashing a touch), and highest on the up, pushing off the toes of the back foot
    const st = (p * 2) % 1, low = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (st - 0.25));       // 1 on the down, 0 on the up
    let lean = w * (0.02 + 0.03 * run) * face * (1 - fr), sy = 1 - w * (0.012 + 0.025 * run) * (low - 0.5) * 2, rot = w * 0.006 * Math.sin(p * Math.PI * 2), drop = 0, closed = 0;
    // (swinging round he tilts a touch with the turn, as one's weight goes with it)
    rot += w * Math.max(-0.07, Math.min(0.07, state.turning * 0.012));   // (into the way he is turning to)
    let near = { ...REST_HAND.near }, far = { ...REST_HAND.far };
    // the arms swing against the legs (each arm forward as the other leg goes forward), a little behind them, rising a
    // touch as they go forward
    // (at their furthest on each contact, the arm opposite the front foot forward, a frame or so behind the legs: the
    // drag of a loose arm; they pass his body on the passing position)
    const swing = -Math.cos(Math.PI * 2 * (p - 0.06)) * (30 + 16 * run) * w;    // (relaxed: a small, loose swing)
    near.u -= swing; far.u += swing;
    near.v -= Math.max(0, -swing) * (0.15 + 0.5 * run); far.v -= Math.max(0, swing) * (0.15 + 0.5 * run);
    if (run > 0) { near.v -= 22 * run; far.v -= 22 * run; }             // trotting, his arms just a little bent (still loose)
    // turned to us, his hands hang at each side of him (walking towards us or away, an arm swinging forward shows as
    // that hand rising a little and coming in)
    near = { u: mix(near.u, side(FRONT_HAND.near.u), spread(fr)), v: mix(near.v, FRONT_HAND.near.v, fr) };
    far = { u: mix(far.u, side(FRONT_HAND.far.u), spread(fr)), v: mix(far.v, FRONT_HAND.far.v, fr) };
    near.v -= fr * Math.max(0, -swing) * 0.9; near.u += fr * Math.max(0, -swing) * 0.6;
    far.v -= fr * Math.max(0, swing) * 0.9; far.u -= fr * Math.max(0, swing) * 0.6;

    const restNear = near, restFar = far;                                    // (the poses below put new targets)
    // Sitting down in lotus: he leans in a little, lowers himself softly, crosses one leg and then the other, settles
    // with a small give, puts his hands on his knees and only then closes his eyes. Getting up: eyes open, he leans in
    // and gathers himself, uncrosses his legs (the last one crossed first) and rises, stretching a touch
    state.sitT += dt;
    const ease = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); }, T = state.sitT, DEEP = STAND - SIT;
    if (ui.sitting) {
        const down = ease((T - 0.25) / 0.95);
        drop = DEEP * down; lean = 0.035 * face * (T < 0.25 ? T / 0.25 : Math.max(0, 1 - (T - 0.25) / 0.7));
        if (down >= 1 && !state.settled) { state.settled = true; S.sy.v -= 1.3; }      // the little give as he lands
        closed = T > 1.45 ? 1 : 0;
        if ((state.legSit[0] + state.legSit[1]) / 2 > 0.6) { near = { u: 248, v: 506 }; far = { u: 12, v: 506 }; }   // hands on his knees
        state.legSit[0] += ((down > 0.15 ? 1 : 0) - state.legSit[0]) * Math.min(1, dt * 4);
        state.legSit[1] += ((state.legSit[0] > 0.45 ? 1 : 0) - state.legSit[1]) * Math.min(1, dt * 4);
    }
    // (at Vipassana's place, once settled, he rises off the ground and floats in its liquid, as in its card; getting
    // up, he comes down first)
    const floats = ui.sitting && !ui.guide && Math.min(...state.legSit) > 0.9 && world.placeCard(state.x, state.d) === 31;
    state.float += ((floats ? 1 : 0) - state.float) * Math.min(1, dt * (floats ? 0.6 : 2.5));
    if (state.float < 0.002) state.float = 0;
    if (!ui.sitting && state.rising) {
        const up = ease((T - 0.3) / 0.75);
        drop = DEEP * (1 - up); lean = 0.045 * face * (T < 0.3 ? T / 0.3 : Math.max(0, 1 - (T - 0.3) / 0.6));
        sy = T < 0.3 ? 1 - 0.04 * (T / 0.3) : 1 + 0.03 * Math.sin(Math.PI * up);
        state.legSit[1] += (0 - state.legSit[1]) * Math.min(1, dt * 5);
        state.legSit[0] += ((state.legSit[1] < 0.55 ? 0 : 1) - state.legSit[0]) * Math.min(1, dt * 5);
        if (T > 1.15) { state.rising = false; state.legSit = [0, 0]; }
    }
    if (name === 'wave') {
        // with the arm he started with, even if he has turned round since (then it is his far one)
        const hand = { u: 250 + Math.sin(t * 12) * 34, v: 215 + Math.cos(t * 12) * 10 }, far_ = state.action.arm === 'far';
        // (the far arm waves ahead of him in profile, and on its own side turned to us, after the mirroring below)
        if (far_) far = { u: fr > 0.5 && lateral() > 0 ? 2 * PIVOT.x - hand.u : hand.u, v: hand.v }; else near = hand;
        lean = (far_ ? 0.035 : -0.035) * Math.min(1, t * 3); sy = 1.03;
    }
    if (name === 'stretch') {
        const up = Math.min(1, t / 0.6) * Math.min(1, (state.action.dur - t) / 0.5);
        near = { u: 176 + 130 * up, v: 486 - up * 480 }; far = { u: 62 - 130 * up, v: 486 - up * 480 };   // beside his head
        sy = 1 + 0.13 * up; closed = up; rot = -0.04 * up; drop = -6 * up;
    }
    // A jump, as one really jumps: he gathers himself (crouching little by little, leaning in, arms going back), springs
    // up stretching with his arms swinging up, is round at the top with his legs drawn up, reaches his legs down and
    // opens his arms a little to land, and his knees take the landing softly (the springs give it its give)
    if (name === 'jump' && !state.air && !state.jumped) {
        const e = Math.min(1, t / JUMP.crouch), ease_ = e * e * (3 - 2 * e);
        drop = 48 * ease_; sy = 1 - 0.09 * ease_; lean = 0.035 * face * ease_; rot = 0.022 * face * ease_;   // (one knee bends a little before the other)
        // arms going back to gather the spring: in profile behind him; turned to us, down and out, each on its own side
        // (`final`: already where they go, not to be mirrored below)
        if (fr > 0.5) {
            near = { u: mix(near.u, side(PIVOT.x - 150), ease_), v: mix(near.v, 470, ease_), final: true };
            far = { u: mix(far.u, side(PIVOT.x + 150), ease_), v: mix(far.v, 470, ease_), final: true };
        } else { near = { u: mix(near.u, 60, ease_), v: mix(near.v, 480, ease_) }; far = { u: mix(far.u, 40, ease_), v: mix(far.v, 470, ease_) }; }
        if (t >= JUMP.crouch) { state.air = true; state.jumped = true; state.vy = JUMP.speed; S.sy.v += 2.5; S.drop.v -= 260; }
    }
    if (state.air) {
        state.lift += state.vy * dt; state.vy -= JUMP.gravity * dt;
        const up = Math.max(-1, Math.min(1, state.vy / JUMP.speed));          // 1 springing up, 0 at the top, -1 coming down
        state.tuck = 1 - Math.abs(up);
        sy = 1 + 0.07 * Math.abs(up); lean = 0.015 * face * up;
        if (fr > 0.5) {
            // turned to us: up at his sides as he springs, out to each side for balance as he comes down
            const out = up > 0 ? 118 : mix(118, 180, -up), v = up > 0 ? mix(330, 170, up) : mix(330, 400, -up);
            near = { u: side(PIVOT.x - out), v, final: true }; far = { u: side(PIVOT.x + out), v, final: true };
        } else {
            near = up > 0 ? { u: 190, v: mix(330, 170, up) } : { u: mix(190, 236, -up), v: mix(330, 400, -up) };
            far = up > 0 ? { u: 70, v: mix(330, 180, up) } : { u: mix(70, 20, -up), v: mix(330, 400, -up) };
        }
        if (state.lift <= 0) {
            state.lift = 0; state.air = false; state.tuck = 0;
            S.sy.v -= 3.6; S.drop.v += 380;                                    // the landing, taken in the knees
            state.feet.forEach((foot) => { if (foot) { foot.y = 0; foot.d = state.d; } });
        }
    }
    if (name === 'reach' && state.reach) {
        const f = frame(), head = map(f, 150, 120), dx = state.reach.x - head.x, dy = state.reach.y - head.y;
        lean = Math.max(-0.12, Math.min(0.12, (dx * face) / 900)) * face;
        sy = 1 + Math.max(0, Math.min(0.12, -dy / 1500));
    }
    if (state.reach && name !== 'reach') state.reach = null;
    S.reach.to = state.reach ? 1 : 0;

    // The poses above are written as in profile (his near hand on the side he faces); turned to us his near arm is
    // on the other side, so they are mirrored (each hand to its own side)
    if (fr > 0.5 && lateral() > 0) {
        if (near !== restNear && !near.final) near = { u: 2 * PIVOT.x - near.u, v: near.v };
        if (far !== restFar && !far.final) far = { u: 2 * PIVOT.x - far.u, v: far.v };
        if (name === 'wave') lean = -lean;
    }
    S.lean.to = lean; S.sy.to = sy; S.rot.to = rot; S.drop.to = drop; S.closed.to = closed;

    // Where he looks: the finger if it moved lately, else a glance now and then, else ahead
    const f0 = frame(), head = map(f0, 150, 200);
    let look = null;
    if (state.reach) look = state.reach;
    else if (state.pointer && now - state.pointerAt < 2500) look = toSid(state.pointer);
    else if (aim !== null && off > 0.25 && !ui.sitting) look = { x: head.x + Math.cos(aim) * 500, y: head.y + 40 };   // his eyes first, where he turns
    else {
        state.nextGlance -= dt;
        if (state.nextGlance <= 0) { state.glance = Math.random() < 0.4 ? null : { x: head.x + (Math.random() - 0.5) * 600, y: head.y + (Math.random() - 0.6) * 300 }; state.nextGlance = 1.5 + Math.random() * 3; }
        look = state.glance;
    }
    if (look) {
        const dx = look.x - head.x, dy = look.y - head.y, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 250);
        S.lookX.to = (dx / d) * m * f0.face; S.lookY.to = (dy / d) * m;    // in his own sides (it flips with him)
        if (!state.reach && !ui.sitting) S.lean.to += (dx / d) * m * 0.02;
    } else { S.lookX.to = 0.35; S.lookY.to = 0; }

    const before = Math.sign(S.face.x);
    for (const s of Object.values(S)) step(s, dt);
    // how he is drawn, from his heading: the side he faces, how much he is turned to us (or away), his back
    {
        const hx = Math.cos(state.heading), hz = Math.sin(state.heading);
        S.face.x = S.face.to = Math.abs(hx) > 1e-3 ? hx : (before || 1) * 1e-3; S.face.v = 0;
        S.front.x = S.front.to = Math.acos(Math.min(1, Math.abs(hx))) / (Math.PI / 2); S.front.v = 0;
        const b = Math.max(0, Math.min(1, (hz - 0.15) / 0.45));
        S.back.x = S.back.to = b * b * (3 - 2 * b); S.back.v = 0;
    }
    for (const h of Object.values(hands)) {
        step(h.u, dt); step(h.v, dt);
    }
    // As he turns round his drawing is mirrored, so what was his near side is now his far one: each arm and each leg
    // keeps where it is (the arm on the right of the screen stays on the right, the one waving keeps waving)
    if (before && Math.sign(S.face.x) && Math.sign(S.face.x) !== before) turnedRound();
    hands.near.u.to = near.u; hands.near.v.to = near.v; hands.far.u.to = far.u; hands.far.v.to = far.v;

    // His feet, on the floor (x, d) and lifted y. Walking, they are where his legs' poses put them (and the legs are
    // drawn from those poses); standing, each steps back under him when it is far from there; in the air they hang
    const f = frame(), hd = { x: Math.cos(state.heading), z: Math.sin(state.heading) };
    hipsOf(f).forEach((hip, i) => {
        const h = map(f, hip.u, hip.v);
        // where this foot is under him, from his hip at rest; seen side on, his far foot is a little further back on
        // the floor than his near one
        const under = f.root.x + (hip.u - PIVOT.x) * face, back = (i ? -1 : 1) * 9 * (1 - f.front);
        const rest = { x: under + face * (i ? 4 : -4), d: state.d + back, y: 0 };
        if (state.gait) {
            const L = state.gait.legs[i], H = STAND + 2 - state.gaitDrop;
            state.feet[i] = { x: under + hd.x * L.ankle.a, d: state.d + back + hd.z * L.ankle.a, y: Math.max(0, L.heel.u + H) };
            state.steps[i] = null; state.toes[i] = 0;
            return;
        }
        let foot = state.feet[i] ?? rest;
        // in the air his legs hang, drawn up at the top of the jump and reaching down again to land, each in its own
        // time: one goes and comes back first, the other a moment after it (not one stiff piece)
        state.legTuck[i] += ((state.air ? state.tuck ?? 0 : 0) - state.legTuck[i]) * Math.min(1, dt * (i ? 6 : 13));
        state.toes[i] += (0 - state.toes[i]) * Math.min(1, dt * 10);
        if (state.air && i === 1 && state.lift < 24 && state.vy > 0) foot = { ...foot, y: 0 };      // the last to leave the ground
        else if (state.air) foot = { x: h.x + face * (8 + 22 * state.legTuck[i]), d: state.d, y: state.ground - (h.y + STAND * (0.97 - 0.32 * state.legTuck[i])) };
        else {
            // a step of its own when it is far from where it rests (one foot at a time)
            const st = state.steps[i];
            if (st) {
                st.t += dt / 0.24;
                const e = Math.min(1, st.t), s = e * e * (3 - 2 * e);
                foot = { x: st.from.x + (rest.x - st.from.x) * s, d: st.from.d + (rest.d - st.from.d) * s, y: st.from.y * (1 - s) + Math.sin(e * Math.PI) * 20 };
                if (e >= 1) state.steps[i] = null;
            } else if (Math.hypot(rest.x - foot.x, rest.d - foot.d) > 6 && !state.steps[1 - i]) state.steps[i] = { from: foot, t: 0 };
            else if (!state.steps[i]) { const m = Math.min(1, dt * 6); foot = { x: foot.x + (rest.x - foot.x) * m, d: foot.d + (rest.d - foot.d) * m, y: foot.y * (1 - m) }; }
        }
        state.feet[i] = foot;
    });
}

// A point on the floor (x, d), lifted y, in his own drawing (which is drawn at his depth): a foot at another depth is
// higher or lower on the screen and a little smaller or bigger, as the floor goes back
function onFloor(p) {
    const s0 = scaleAt(state.d), s1 = scaleAt(p.d);
    return { x: state.cam + (p.x - state.cam) * s1 / s0, y: state.ground + (groundAt(p.d) - groundAt(state.d) - (p.y ?? 0) * s1) / s0 };
}

// His body drawn in code from his traced silhouette: the fill, his outline inside its edge (clean at any size and
// bent with him point by point), and a little stroke at each of her hatching marks
// Where he was sent: a ring of dots on the floor, in his ink, lying flat in perspective; it opens out and fades once
// tapped, and stays (breathing) while a finger guides him
function drawMark(c, x0) {
    const m = state.mark;
    if (!m) return;
    const held = !!state.guide, life = held ? 1 : 1 - m.t / 0.9;
    if (life <= 0 || m.d > state.camD + DEPTH) { if (!held) state.mark = null; return; }
    const s = scaleAt(m.d), x = x0 + (m.x - state.cam) * s, y = groundAt(m.d);
    const r = (held ? 46 + 4 * Math.sin(m.t * 5) : 40 + 30 * (1 - life)) * s;
    c.fillStyle = INK; c.globalAlpha = 0.7 * Math.min(1, life * 1.5);
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + m.t * 0.6;
        c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.32, 7 * s, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;
}
let FILL = CICLOS.white;

function draw() {
    const el = canvas.value, c = el.getContext('2d'), k = view.k * view.dpr;
    c.imageSmoothingQuality = 'high';                         // (her pictures, scaled: smooth, not pixelated)
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, el.width, el.height);
    c.setTransform(k, 0, 0, k, 0, 0);
    const f = frame(), face = Math.sign(f.face);
    const W = view.w / view.k;

    // The floor, back to the horizon, and him on it at his depth (smaller and nearer the middle the farther back)
    world.drawSky(c, { width: W, cam: state.cam, d: playingSamas() ? samas.d : state.d, look: lookUpBy() }, Math.max(view.top, SKY_CLEAR) / view.k, horizon());   // (the sun's way and the clouds in the sky below the strip under the clock; the sky's colour up to the top)
    drawCloudFigure(c);                                       // (the day's secret: the clouds that come together into a figure)
    // the zone's colours: his line and body, the colour under the starry night, and the header's icons cream by night
    INK = world.ink(); FILL = world.white();
    const dark = world.night(), under = world.nightColour();
    nightSky.value.style.opacity = dark.toFixed(3);
    nightShown = dark > 0.005;
    if (nightSky.value.style.backgroundColor !== under) nightSky.value.style.backgroundColor = under;
    document.body.classList.toggle('lab-night', dark > 0.55);
    // (the page under the drawing in the sky's colour at the top: the browser's bar takes it from there, topColour.js)
    const top = world.topColour();
    if (top !== pageTop) { pageTop = top; labEl.value.style.backgroundColor = top; }
    teaching.light = dark > 0.55;
    if (teaching.ink !== INK) teaching.ink = INK;
    c.fillStyle = world.ground();
    c.fillRect(0, horizon() - 4, W, view.h / view.k);
    const x0 = W / 2, near = state.camD - (view.h / view.k - state.ground) / view.floor * DEPTH;
    const place = { x0, cam: state.cam, groundAt, scaleAt, width: W, near, far: state.camD + DEPTH };
    world.drawGround(c, place);
    drawMark(c, x0);
    world.draw(c, place, (d) => d > state.d);                         // what is behind him
    drawBeacon(c, place);                                             // (light: over what is behind him, never hidden by a tree)
    const depth = scaleAt(state.d);
    c.save();
    c.translate(x0, groundAt(state.d)); c.scale(depth, depth); c.translate(-state.cam, -state.ground);
    c.fillStyle = 'rgba(20, 50, 70, 0.10)';
    c.beginPath();
    c.ellipse(f.root.x, state.ground + 4, 70 * (1 - Math.min(0.5, (state.lift + floatLift()) / 400)), 9, 0, 0, Math.PI * 2);
    c.fill();
    // at a place, a ring of dots of light round his feet, turning slowly and breathing: sit here (cream dots, each in a
    // halo of its rulito's colour, so it reads over any ground, by day and by night)
    if (state.ring > 0.01) {
        const t = performance.now() / 1000, rgb = hexRgb(RULITO_COLOURS[state.ringCard] ?? RULITO_COLOURS[15]);
        const R = 175 + 10 * Math.sin(t * 2.2), a = state.ring, FLAT = 0.2;
        const glow = c.createRadialGradient(0, 0, R * 0.5, 0, 0, R * 1.25);
        glow.addColorStop(0, `rgba(${rgb},0)`); glow.addColorStop(0.6, `rgba(${rgb},${0.4 * a})`); glow.addColorStop(1, `rgba(${rgb},0)`);
        c.save(); c.translate(f.root.x, state.ground + 4); c.scale(1, FLAT);
        c.fillStyle = glow; c.beginPath(); c.arc(0, 0, R * 1.25, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 20; i++) {
            const q = i / 20 * Math.PI * 2 + t * 0.35, w = 0.6 + 0.4 * Math.sin(t * 3 - i * 0.9), x = Math.cos(q) * R, y = Math.sin(q) * R;
            c.fillStyle = `rgba(${rgb},${0.55 * a * w})`;
            c.beginPath(); c.ellipse(x, y, 16, 16 / FLAT, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = `rgba(255,248,226,${a * w})`;
            c.beginPath(); c.ellipse(x, y, 8, 8 / FLAT, 0, 0, Math.PI * 2); c.fill();
        }
        c.restore();
    }

    // An arm or a leg as one soft curve through its elbow or knee (never a sharp corner), and the foot after it
    const limb = ([a, joint, end, toe], width) => {
        c.strokeStyle = INK; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
        const mid = { x: (a.x + end.x) / 2, y: (a.y + end.y) / 2 };
        const pull = { x: joint.x + (joint.x - mid.x) * 0.35, y: joint.y + (joint.y - mid.y) * 0.35 };
        c.beginPath(); c.moveTo(a.x, a.y);
        c.quadraticCurveTo(pull.x, pull.y, end.x, end.y);
        if (toe) c.quadraticCurveTo(end.x, toe.y, toe.x, toe.y);       // a rounded heel
        c.stroke();
    };

    // Legs
    // each foot stays on its own side of the other (as its hip is), so his legs never cross like scissors when one
    // passes the other seen three quarters on (pushed apart just enough, only while they would cross)
    const hips = hipsOf(f).map((hip) => map(f, hip.u, hip.v));
    const placed = state.feet.map((fl, i) => (fl ? onFloor(fl) : { x: hips[i].x, y: state.ground }));
    {
        const side = Math.sign(hips[1].x - hips[0].x), apart = (placed[1].x - placed[0].x) * side, GAP = 34 * f.front;
        if (side && !Math.max(...state.legSit) && apart < GAP) {
            const push = (GAP - apart) / 2 * side;
            placed[0] = { ...placed[0], x: placed[0].x - push }; placed[1] = { ...placed[1], x: placed[1].x + push };
        }
    }
    // walking: each leg from its pose, from the hip, along the way he goes (seen from the front or the back that way is
    // towards us or away, so a knee coming up shows as the foot rising); `back`: the far leg a little further back
    const G = state.gait, Kd = view.floor / DEPTH / scaleAt(state.d);
    const hx = Math.cos(state.heading), hz = Math.sin(state.heading);
    const seen = (h, pt, back) => ({ x: h.x + hx * pt.a, y: h.y - (hz * pt.a + back) * Kd - pt.u });
    const legs = hipsOf(f).map((hip, i) => {
        const h = hips[i], floor = state.feet[i], foot = placed[i];
        if (G) {
            const L = G.legs[i], back = (i ? -1 : 1) * 9 * (1 - f.front), outward = (i ? -1 : 1) * face * lateral();
            const toe = seen(h, L.toe, back);
            return { h, joint: seen(h, L.knee, back), end: seen(h, L.ankle, back), toe: { x: toe.x + outward * 0.75 * LEG.foot * f.front, y: toe.y } };
        }
        // knees forward in profile; turned to us, a little out to their own side
        const outward = (i ? -1 : 1) * face * lateral();              // (turned to us, the near leg is on the far side)
        const crossed = state.legSit[i];
        const toward = crossed > 0.5 ? { x: outward, y: -0.5 } : { x: mix(face, outward * 0.3, f.front), y: 0 };
        const ankle = { x: foot.x, y: foot.y - 6 };
        // a foot nearer us or further back on the floor is lower or higher on the screen than under him: the leg going
        // that way looks longer or shorter than it is (it is foreshortened), so it may reach a little further
        const lean3d = floor ? Math.abs(groundAt(floor.d) - groundAt(state.d)) / scaleAt(state.d) : 0;
        const longer = Math.hypot(LEG.thigh + LEG.shin, lean3d * 1.1) / (LEG.thigh + LEG.shin);
        let { joint, end } = bend(h, ankle, LEG.thigh * longer, LEG.shin * longer, toward);
        if (crossed > 0.001) {
            // Crossed in front of him, as she draws them: each knee well out to its side, its foot under the other; each
            // leg crosses on its own (lifting its foot a little over the way), the second after the first
            const side = Math.sign(h.x - f.root.x) || (i ? face : -face), m = crossed;
            const knee = { x: f.root.x + side * LOTUS.knee, y: state.ground - LOTUS.kneeUp }, under = { x: f.root.x - side * LOTUS.under, y: state.ground - 2 - Math.sin(Math.PI * m) * 34 };
            joint = { x: joint.x + (knee.x - joint.x) * m, y: joint.y + (knee.y - joint.y) * m };
            end = { x: end.x + (under.x - end.x) * m, y: end.y + (under.y - end.y) * m };
        }
        if (state.float > 0.001) {
            // floating, as in Vipassana's card: his legs hang loose under him, one bent with its knee out and its foot
            // tucked back under him, the other hanging further down
            // (as its card draws him, measured on it: FLOAT_POSE, the leg on the left of the screen and the one on the right)
            const pose = FLOAT_POSE[(Math.sign(h.x - f.root.x) || (i ? 1 : -1)) < 0 ? 'left' : 'right'], m = state.float * state.float * (3 - 2 * state.float);
            const sway = 5 * Math.sin(performance.now() / 1000 * 0.9 + i * 2), at = ([x, y], k = 1) => ({ x: f.root.x + x + sway * k, y: f.root.y + y });
            joint = { x: joint.x + (at(pose.knee).x - joint.x) * m, y: joint.y + (at(pose.knee).y - joint.y) * m };
            end = { x: end.x + (at(pose.foot, 1.5).x - end.x) * m, y: end.y + (at(pose.foot, 1.5).y - end.y) * m };
            if (m > 0.5) return { h, joint, end, toe: at(pose.toe, 1.5) };
        }
        // his toes: ahead in profile; turned to us, each a little out to its own side (crossed, along the leg)
        // (along the way he faces: pointing into the distance a foot shows a little up, towards us a little down)
        const toes = crossed > 0.5 ? Math.sign(end.x - joint.x) : hx * (1 - f.front) + outward * 0.75 * f.front;
        const tilt = crossed > 0.5 ? 0 : -hz * LEG.foot * 0.3;
        // (crossed, only the tip of the foot shows past the other shin, turning up a little)
        if (crossed > 0.5) return { h, joint, end, toe: { x: end.x + toes * LEG.foot * 0.45, y: end.y - 7 } };
        return { h, joint, end, toe: { x: end.x + toes * LEG.foot, y: end.y + 2 + tilt + state.toes[i] } };
    });
    // Arms (in the world: shoulders on his body, hands where they are going, or reaching)
    const arms = ['far', 'near'].map((which, i) => {
        const s = map(f, mix(SHOULDER[which].u, side(FRONT_SHOULDER[which].u), spread(f.front)), mix(SHOULDER[which].v, FRONT_SHOULDER[which].v, f.front));
        let hand = map(f, hands[which].u.x, hands[which].v.x);
        const r = springs.reach.x;
        if (which === 'near' && state.reached && r > 0.001) hand = { x: hand.x + (state.reached.x - hand.x) * r, y: hand.y + (state.reached.y - hand.y) * r };
        // in lotus: the shoulders loose, each arm opens a little out by his side (the elbow out) and comes in again
        // low, so the two hands meet in his lap, showing a little under his pelvis, over his crossed legs
        const knees = Math.min(...state.legSit), own = Math.sign(s.x - f.root.x) || (i ? 1 : -1);
        if (knees > 0.001) {
            const k = knees * knees * (3 - 2 * knees), fl = state.float * state.float * (3 - 2 * state.float);
            // (floating, as Vipassana's card draws him: his hands on his belly, each on its own side, the elbows out)
            // (not alike, as in the card: FLOAT_POSE)
            const fh = FLOAT_POSE[own < 0 ? 'left' : 'right'].hand;
            const rest = { x: f.root.x + mix(own * LOTUS.hands, fh[0], fl), y: f.root.y + mix(LOTUS.low, fh[1], fl) };
            hand = { x: hand.x + (rest.x - hand.x) * k, y: hand.y + (rest.y - hand.y) * k };
        }
        const raised = hand.y < s.y;
        // elbows back in profile, out to their own side turned to us; down when the hand is up
        const out = (i ? -1 : 1) * face * lateral(), back = mix(-face * 0.7, out, f.front);
        // (sitting, the elbow goes out to its own side and a little down: the arm rounds softly by his side)
        // (his arms are a little longer than shoulder to lap, so the elbows open out clear of his body)
        if (Math.min(...state.legSit) > 0.5 && !raised) return { s, ...bend(s, hand, ARM.upper * LOTUS.open, ARM.fore * LOTUS.open, { x: own, y: 0.1 }) };
        const toward = raised ? { x: out * 0.5, y: 1 } : { x: back, y: 0.15 };
        return { s, ...bend(s, hand, ARM.upper, ARM.fore, toward) };
    });

    const drawArm = (a) => limb([a.s, a.joint, a.end], ARM.width);
    const seated = Math.min(...state.legSit) > 0.5 && f.front > 0.5;   // (sitting turned to us both arms are in front of him)
    // floating at Vipassana's place, as in its card: its colours slipped, as a picture's whose channels have moved a
    // little apart (chromatic aberration): all of him again, softly blurred, in cyan up and to one side and in red and
    // yellow down and to the other, under the drawing, so only their edges show
    if (state.float > 0.01) {
        const own = INK;
        for (const [dx, dy, colour] of [[-9, -5, '70,220,255'], [9, 2, '255,60,90'], [4, 8, '255,220,90']]) {
            c.save(); c.globalAlpha *= state.float * 0.9; c.filter = `blur(${2.5 * view.dpr}px)`; c.translate(dx, dy);
            INK = `rgb(${colour})`;
            legs.forEach((l) => limb([l.h, l.joint, l.end, l.toe], LEG.width));
            arms.forEach((a) => limb([a.s, a.joint, a.end], ARM.width));
            c.translate(f.root.x, f.root.y); c.rotate(f.rot); c.scale(f.face, 1);
            codeBody(c, f, INK, INK);
            c.restore();
        }
        INK = own;
    }
    if (!seated) drawArm(arms[0]);
    // Legs: behind his body, or in front of it when he sits with them crossed (as in Upekkha)
    const drawLegs = () => legs.forEach((l) => limb([l.h, l.joint, l.end, l.toe], LEG.width));
    const inFront = Math.max(...state.legSit) > 0.3;                  // crossed, his legs are in front of him
    if (!inFront) drawLegs();

    // His body
    c.save();
    c.translate(f.root.x, f.root.y); c.rotate(f.rot); c.scale(f.face, 1);
    codeBody(c, f, INK, FILL);
    // His eyes: looking, blinking, closed
    const closed = Math.max(springs.closed.x, state.blink > 0 ? 1 : 0);
    c.globalAlpha = 1 - springs.back.x;                         // (his back to us: no eyes)
    if (springs.back.x < 0.98) EYES.forEach(([pu, pv, r], e) => {
        const u = mix(pu, FRONT_EYES[e][0], f.front), v = mix(pv, FRONT_EYES[e][1], f.front);
        const at = local(f, u + springs.lookX.x * 7, v + springs.lookY.x * 6);
        c.fillStyle = INK; c.strokeStyle = INK;
        if (closed > 0.6 && springs.closed.x > 0.5) {         // closed, as she draws them: a little arc
            // wide, shallow arcs, a little apart, as she draws them (Upekkha)
            const R = r * 3, apart = (e ? 1 : -1) * 15;
            c.lineWidth = 11; c.lineCap = 'round';
            c.beginPath(); c.arc(at.x + apart, at.y - R * 0.8, R, Math.PI * 0.27, Math.PI * 0.73); c.stroke();
        } else {
            c.beginPath(); c.ellipse(at.x, at.y, r * 0.95, r * (closed > 0.6 ? 0.18 : 0.95), 0, 0, Math.PI * 2); c.fill();
        }
    });
    c.restore();

    if (inFront) drawLegs();
    if (seated) drawArm(arms[0]);
    drawArm(arms[1]);

    // where he is on the screen, for the zoom into a card (openPortal): a little below his crown
    const mid = map(f, PIVOT.x, (rig.silhouette.crown[1] + PIVOT.y) / 2);
    const onScreen = c.getTransform().transformPoint(mid);
    sidOnScreen.x = onScreen.x / view.dpr; sidOnScreen.y = onScreen.y / view.dpr;
    const crown = c.getTransform().transformPoint(map(f, PIVOT.x, rig.silhouette.crown[1]));
    sidCrown.x = crown.x / view.dpr; sidCrown.y = crown.y / view.dpr;
    const eye3 = c.getTransform().transformPoint(map(f, PIVOT.x, THIRD_EYE));
    thirdEye.x = eye3.x; thirdEye.y = eye3.y;
    // (and his heart and the ground under him, for the seed he plants: it goes into his heart and down through him)
    const heart = c.getTransform().transformPoint(map(f, PIVOT.x, rig.silhouette.crown[1] * 0.35 + PIVOT.y * 0.65));
    const base = c.getTransform().transformPoint({ x: f.root.x, y: state.ground });
    Object.assign(sowAt, { heart: { x: heart.x / view.dpr, y: heart.y / view.dpr }, base: { x: base.x / view.dpr, y: base.y / view.dpr }, size: depth * view.k });
    if (octave.on) CHAKRA_Y.forEach((y, i) => {
        const q = y == null ? heart : c.getTransform().transformPoint(map(f, PIVOT.x, y));
        chakrasAt[i].x = q.x / view.dpr; chakrasAt[i].y = q.y / view.dpr;
    });
    if (thought.on) placeThought();
    placeCompass();

    // The rulito over his head (its canvas is bigger than the glyph, 32 x 86, by 14 all round, for its glow)
    if (state.rul && rulito.value) {
        const r = state.rul, glyph = 92, u = glyph / 32, head = map(f, PIVOT.x, rig.silhouette.crown[1]);
        const flare = r.full && r.head - r.tail > 0.9 ? Math.max(r.pop, Math.sin(performance.now() / 250) * 0.5 + 0.5) : 0;
        rulito.value.frame({ head: r.head, tail: r.tail, flare, t: performance.now() / 1000, fade: Math.min(1, (r.head - r.tail) * 14), width: glyph * view.k * scaleAt(state.d) });
        const grow = 1 + 0.2 * r.pop * r.pop, w = (32 + 28) * u * grow, h = (86 + 28) * u * grow;
        c.drawImage(rulito.value.canvas, head.x - w / 2, head.y - 40 - h + 14 * u, w, h);
        if (r.octave) {
            // (the glyph's foot, 14 under its box and a little in from its bottom: where the octave's light rises to)
            const q = c.getTransform().transformPoint({ x: head.x, y: head.y - 40 - 4 * u });
            rulFoot.x = q.x / view.dpr; rulFoot.y = q.y / view.dpr;
        }
    }
    if (ui.bones) {
        c.lineWidth = 2; c.strokeStyle = '#FF6F61'; c.fillStyle = '#FF6F61';
        const dot = (q) => { c.beginPath(); c.arc(q.x, q.y, 4, 0, Math.PI * 2); c.fill(); };
        for (const l of legs) { c.beginPath(); c.moveTo(l.h.x, l.h.y); c.lineTo(l.joint.x, l.joint.y); c.lineTo(l.end.x, l.end.y); c.stroke(); [l.h, l.joint, l.end].forEach(dot); }
        for (const a of arms) { c.beginPath(); c.moveTo(a.s.x, a.s.y); c.lineTo(a.joint.x, a.joint.y); c.lineTo(a.end.x, a.end.y); c.stroke(); [a.s, a.joint, a.end].forEach(dot); }
        // the spine: how his body is bent
        c.beginPath();
        for (let i = 0; i <= 10; i++) { const q = map(f, PIVOT.x, PIVOT.y - TALL * i / 10); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); }
        c.stroke();
    }
    c.restore();
    world.draw(c, place, (d) => d <= state.d, playingSamas() ? { x: samas.x, d: samas.d } : { x: state.x, d: state.d });   // and what is in front of him (faint close to him, or to the Samas)
    drawSamasLight(c);
    drawAir(c);
    drawWisdom(c);
    drawEdge(c);
    drawBed(c);
    if (state.sowing && state.sowing.t >= SOW.fly && !still) drawSowing(c, state.sowing, toScreen(state.sowing.x, state.sowing.d));
    drawButterfly(c);
    splitWorld(el);
}

// Sitting down and getting up, the world's colours slip apart for an instant and come into focus over his first breaths:
// the mind settling (docs/mundo.md: colours apart, out of tune; in focus, in tune). Only then, a few seconds, as it draws
// the world three more times: red, green and blue each taken from it at half its size (so it blurs a little too) and
// put back scaled about his heart, red a little more than green and green than blue, so he stays sharp and the edges
// split most.
const SPLIT = { sit: { dur: 3, most: 1 }, rise: { dur: 1.8, most: 0.6 }, scale: 0.022 };
let splitCanvases = null;
function splitWorld(el) {
    const S = state.split;
    if (!S) return;
    const k = S.t / S.dur;
    if (k >= 1) { state.split = null; return; }
    const amount = S.most * Math.min(1, k / 0.06) * (1 - k) ** 2;
    if (amount < 0.02) return;
    const sw = Math.max(1, el.width >> 1), sh = Math.max(1, el.height >> 1);
    splitCanvases ??= [0, 1, 2, 3].map(() => document.createElement('canvas'));
    for (const cv of splitCanvases) if (cv.width !== sw || cv.height !== sh) { cv.width = sw; cv.height = sh; }
    const [src, r, g, b] = splitCanvases, sc = src.getContext('2d');
    // (the world's canvas lets the page's cream and the night with its stars show through: they are put under it first,
    // so the picture split is whole and opaque, and its colours come apart as they are seen)
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.globalCompositeOperation = 'source-over'; sc.globalAlpha = 1;
    sc.fillStyle = '#F7F8F1'; sc.fillRect(0, 0, sw, sh);
    const dark = world.night();
    if (dark > 0.01) {
        sc.globalAlpha = dark; sc.fillStyle = world.nightColour(); sc.fillRect(0, 0, sw, sh);
        const st = starCanvas.value;
        if (st?.width) sc.drawImage(st, 0, 0, st.clientWidth * view.dpr / 2, st.clientHeight * view.dpr / 2);
        sc.globalAlpha = 1;
    }
    sc.drawImage(el, 0, 0, sw, sh);
    for (const [cv, colour] of [[r, '#f00'], [g, '#0f0'], [b, '#00f']]) {
        const x = cv.getContext('2d');
        x.globalCompositeOperation = 'copy'; x.drawImage(src, 0, 0);
        x.globalCompositeOperation = 'multiply'; x.fillStyle = colour; x.fillRect(0, 0, sw, sh);
        x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0);
    }
    const cx = sowAt.heart.x * view.dpr / 2, cy = sowAt.heart.y * view.dpr / 2, e = SPLIT.scale * amount;
    const about = (q) => sc.setTransform(q, 0, 0, q, cx * (1 - q), cy * (1 - q));
    // (red the most out, blue as it was: each covers the whole screen, so no edge is left bare)
    sc.globalCompositeOperation = 'copy'; about(1 + 2 * e); sc.drawImage(r, 0, 0);
    sc.globalCompositeOperation = 'lighter'; about(1 + e); sc.drawImage(g, 0, 0);
    about(1); sc.drawImage(b, 0, 0);
    sc.setTransform(1, 0, 0, 1, 0, 0);
    const c = el.getContext('2d');
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = Math.min(1, amount * 1.4);
    c.drawImage(src, 0, 0, el.width, el.height);
    c.restore();
}

// Pañña's thread: sitting in lotus at its place, a thread of golden dots comes down from the sun (by night the moon)
// to his third eye, as in its card, the dots flowing down it in a narrow helix, and his third eye lights up
let wisdom = 0, wisdomAt = 0;
function drawWisdom(c) {
    const now = performance.now() / 1000, dt = Math.min(0.1, now - (wisdomAt || now)); wisdomAt = now;
    const card = ui.sitting && !ui.guide && Math.min(...state.legSit) > 0.9 ? world.placeCard(state.x, state.d) : null;
    const want = card === 3 ? 1 : 0;
    wisdom += (want - wisdom) * Math.min(1, dt * (want ? 0.5 : 1.5));
    const sky = world.skyLight();
    if (wisdom < 0.01 || !sky) return;
    const k = view.k * view.dpr, from = { x: sky.x * k, y: sky.y * k }, to = thirdEye;
    const len = Math.hypot(to.x - from.x, to.y - from.y), nx = -(to.y - from.y) / len, ny = (to.x - from.x) / len;
    const reach = Math.min(1, wisdom * 1.6), N = Math.round(len / (9 * view.dpr)), r = 2.6 * view.dpr;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    for (let n = 0; n <= N; n++) {
        const t = n / N;
        if (t > reach) break;
        const flow = (t * 6 - now * 0.9) % 1, w = Math.sin((t * 14 - now * 1.2) * Math.PI * 2) * 5 * view.dpr * Math.sin(Math.PI * t);
        const a = wisdom * (0.35 + 0.65 * Math.max(0, Math.sin(flow * Math.PI * 2)) ** 2);
        c.fillStyle = `rgba(255,228,125,${a})`;
        c.beginPath(); c.arc(from.x + (to.x - from.x) * t + nx * w, from.y + (to.y - from.y) * t + ny * w, r, 0, Math.PI * 2); c.fill();
    }
    const lit = Math.max(0, wisdom * 1.6 - 1) / 0.6, R = 26 * view.dpr * view.k * scaleAt(state.d);
    if (lit > 0) {
        const g = c.createRadialGradient(to.x, to.y, 0, to.x, to.y, R * 2);
        g.addColorStop(0, `rgba(255,240,190,${0.9 * lit})`); g.addColorStop(1, 'rgba(255,228,125,0)');
        c.fillStyle = g; c.beginPath(); c.arc(to.x, to.y, R * 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = `rgba(255,236,160,${lit})`; c.beginPath(); c.arc(to.x, to.y, 4 * view.dpr, 0, Math.PI * 2); c.fill();
    }
    c.restore();
}

// Where to go next (docs/mundo.md, "Por dónde seguir"): left BEACON_AFTER s with nothing achieved, the particle of light
// comes out of his heart in the colour of the note still to be heard whose place is nearest, and shows him the way to it
// (updateSpark). A column of light in that colour stands over the place itself, only where it is, once it is on the screen
// (the story's are white). At first the column stood for a far place too, at the side of the screen he had to go to, and it
// was not understood (2 January 2027): a light standing still points nowhere. Without WebGL or with reduced motion there
// is no particle and it still does. Not followed for SPARK_PATIENCE s the particle goes back into him, and comes again
// SPARK_REST s later, three times at most for each place. With the seven heard her tree calls instead
const SPARK_PATIENCE = 14, SPARK_REST = 25;
const BEACON_AFTER = 7, BEACON_AGAIN = 3, BEACON_HERE = 750;
const beacon = { a: 0, wait: BEACON_AFTER, card: null, heard: memory.heard.length, x: 0, d: 0, near: 0, may: false, rest: 0, sent: 0 };
function updateBeacon(dt) {
    const B = beacon;
    if (B.heard !== memory.heard.length || state.sowing) { B.heard = memory.heard.length; B.wait = BEACON_AFTER; B.card = null; B.sent = 0; B.rest = 0; }
    const may = !firstVisit && !ui.sitting && !state.rising && samas.phase === 'off' && !octaveDue() && portal.card == null && bloom.card == null && !house.open && !octave.on && !story.open;
    B.may = may; B.rest = Math.max(0, B.rest - dt);
    if (ui.sitting) B.wait = Math.max(B.wait, BEACON_AGAIN);
    let to = null, card = null;
    if (may) for (const id of OCTAVE_WORLDS) {
        if (memory.heard.includes(id)) continue;
        const p = world.placeOfWorld(id, state.x, state.d);
        // (it keeps to the one it shows unless another is clearly nearer)
        if (p && (!to || p.way < to.way - (id === B.card ? -900 : card === B.card ? 900 : 0))) { to = p; card = id; }
    }
    const far = to ? Math.hypot(to.x - state.x, (to.d - state.d) * 1.6) : 0, here = far < BEACON_HERE;
    if (here) B.wait = BEACON_AGAIN;
    else if (to) B.wait = Math.max(0, B.wait - dt);
    const on = to && !here && B.wait <= 0 && (B.a > 0.02 || (free() && !ui.hint && !note.hint));
    if (on && B.a < 0.02) B.card = card;
    // (and the particle, from afar, once the first one has shown him his first place)
    if (on && leads && memory.learned.place && !waySpark.on && far > 1500 && !B.rest && B.sent < CALL_MAX && free()) { B.sent += 1; sparkBorn(state.x, state.d, 200, card); }
    // (another place: this one goes first, and the next rises where it is)
    const show = on && B.card === card;
    B.a = Math.max(0, Math.min(1, B.a + (show ? dt / 2.2 : -dt / 0.9)));
    if (show) { B.x = to.x; B.d = to.d; B.near = leads ? 1 : 1 - Math.max(0, Math.min(1, (far - 1500) / 3000)); }
}
// (its light painted once for each colour: soft at its sides, fading upwards)
const leads = webgl && !still;
const beams = new Map();
function beamOf(rgb) {
    if (!beams.has(rgb)) {
        const el = document.createElement('canvas'); el.width = 64; el.height = 256;
        const g = el.getContext('2d'), side = g.createLinearGradient(0, 0, 64, 0), up = g.createLinearGradient(0, 0, 0, 256);
        for (let i = 0; i <= 16; i++) { const v = (i / 8 - 1) * 2.4; side.addColorStop(i / 16, `rgba(${rgb},${(0.9 * Math.exp(-v * v * 1.6)).toFixed(3)})`); }
        g.fillStyle = side; g.fillRect(0, 0, 64, 256);
        const core = g.createLinearGradient(22, 0, 42, 0);
        for (let i = 0; i <= 10; i++) { const v = (i / 5 - 1) * 2.3; core.addColorStop(i / 10, `rgba(255,250,232,${(0.75 * Math.exp(-v * v)).toFixed(3)})`); }
        g.fillStyle = core; g.fillRect(22, 0, 20, 256);
        up.addColorStop(0, 'rgba(0,0,0,0)'); up.addColorStop(0.4, 'rgba(0,0,0,0.6)'); up.addColorStop(1, '#000');
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = up; g.fillRect(0, 0, 64, 256);
        beams.set(rgb, el);
    }
    return beams.get(rgb);
}
function drawBeacon(c, { x0, width, near, far }) {
    const B = beacon;
    if (B.a <= 0.01) return;
    const e = B.a * B.a * (3 - 2 * B.a), u = B.near * B.near * (3 - 2 * B.near);
    const back = far - DEPTH * 0.03, d = back + (Math.max(near + 260, Math.min(back, B.d)) - back) * u, s = scaleAt(d);
    // (led by the particle, only where the place is, and on the screen)
    const real = x0 + (B.x - state.cam) * s;
    if (leads && (real < -60 || real > width + 60 || B.d > far || B.d < near)) return;
    const side = leads ? -99 : Math.max(width * 0.1, Math.min(width * 0.2, 170)), x = Math.max(side, Math.min(width - side, real)), y = groundAt(d);
    const t = still ? 0 : performance.now() / 1000, breath = 0.5 + 0.5 * Math.sin(turnOf(pulse.beats, 4));
    const wide = (230 + 30 * u) * s * (0.94 + 0.06 * breath), high = y * (0.55 + 0.45 * e), C = CHAKRA_COLORS[OCTAVE_WORLDS.indexOf(B.card)];
    // (by day, over pale skies, a deeper tone of it, half way to its ink)
    const day = hexRgb(C.ink).split(',').map(Number), rgb = world.night() > 0.5 ? hexRgb(C.light) : hexRgb(C.light).split(',').map((v, i) => Math.round(+v * 0.6 + day[i] * 0.4)).join(',');
    c.save();
    c.globalAlpha = e * (0.78 + 0.22 * breath);
    c.drawImage(beamOf(rgb), x - wide / 2, y - high, wide, high);
    // where it stands, a pool of its light on the ground with a ring, and another that goes out from it now and then
    c.translate(x, y); c.scale(1, 0.26);
    const pool = c.createRadialGradient(0, 0, 0, 0, 0, wide * 0.5);
    pool.addColorStop(0, 'rgba(255,250,232,0.95)'); pool.addColorStop(0.22, `rgba(${rgb},0.85)`); pool.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = pool; c.beginPath(); c.arc(0, 0, wide * 0.5, 0, Math.PI * 2); c.fill();
    for (const [r, a] of [[wide * 0.3, 0.9], [wide * (0.3 + 0.55 * (t / 4 % 1)), 0.7 * (1 - (t / 4 % 1))]]) {
        c.globalAlpha = e * a; c.strokeStyle = `rgb(${rgb})`; c.lineWidth = 3 * s + 1; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
    // (motes of it rising, a few)
    c.fillStyle = 'rgb(255,250,232)'; c.globalAlpha = e * 0.85; c.beginPath();
    for (let i = 0; i < 9; i++) {
        const v = (i * 0.37 + t * (0.05 + 0.012 * (i % 4))) % 1, mx = x + Math.sin(i * 2.4 + t * 0.7) * wide * 0.3, my = y - v * high * 0.7, r = (2.6 + (i % 3)) * s * (1 - v);
        c.moveTo(mx + r, my); c.arc(mx, my, r, 0, Math.PI * 2);
    }
    c.fill(); c.globalAlpha = 1;
}

// On the first visit a particle of light shows him the way to his first place (GuideLight.vue): born out of the plant he
// has just planted, it goes ahead of him fluttering as the world's little lights do,
// never far, and when he stays behind it waits for him, going round where it is. While he sits it flutters over him; at the place it comes down by him and, as he sits
// there, it goes into his heart: it was his. Once ever; closed before the first place, the next visit has it again
const GuideLight = defineAsyncComponent(() => import('./GuideLight.vue'));
const smoothly = (u) => u * u * (3 - 2 * u);
const SPARK = { ahead: 440, high: 430, size: 82 };
const waySpark = reactive({ on: false }), sparkNow = { x: 0, d: 0, up: 0, vx: 0, vd: 0, vu: 0, size: 1, open: 0, a: 0, lean: 0, glide: 0, speed: 0, t: 0, home: 0, px: null, card: null, rgb: null, best: 0, idle: 0 };
const sparkAt = () => sparkNow;
// (`card`: later on, the world it leads to, out of his heart and in its note's colour; without it, the first of all)
function sparkBorn(x, d, up, card = null) {
    if (waySpark.on || still || !webgl || (card == null && memory.learned.place)) return;
    Object.assign(sparkNow, { x, d, up, vx: 0, vd: 0, vu: 60, open: 0, a: 0, t: 0, home: 0, y0: 0, px: toScreen, card, best: Infinity, idle: 0,
        rgb: card == null ? null : hexRgb(CHAKRA_COLORS[OCTAVE_WORLDS.indexOf(card)].light).split(',').map((v) => v / 255) });
    waySpark.on = true; play('star');
}
function updateSpark(dt) {
    if (!waySpark.on) return;
    if (story.open || house.open) { sparkNow.a = 0; return; }         // (it waits)
    const F = sparkNow, to = world.placeOfWorld(F.card ?? OCTAVE_WORLDS[0], state.x, state.d);
    F.t += dt;
    const dx = to.x - state.x, dd = to.d - state.d, far = Math.hypot(dx, dd) || 1, here = Math.hypot(dx, dd * 1.6) < BEACON_HERE;
    if (!F.home && ui.sitting && (memory.learned.place || world.placeCard(state.x, state.d) != null)) F.home = 0.001;
    if (F.card != null && !F.home) {
        // (not followed, or there, or sitting, or something else on, it goes back into him)
        if (far < F.best - 60) { F.best = far; F.idle = 0; } else F.idle += dt;
        if (F.idle > SPARK_PATIENCE || here || ui.sitting || !beacon.may || memory.heard.includes(F.card)) { F.home = 0.001; beacon.rest = SPARK_REST; }
    }
    // where it is going: ahead of him on the way (nearer if he stays), over him while he sits, by him at the place
    const t = F.t, rests = ui.sitting || here, wait = Math.min(1, Math.max(0, (state.still ?? 0) - 1.2) / 2), calls = rests ? 0 : wait;
    // (he stays: it darts off that way, its tail drawn out behind it, and comes back for him, again and again)
    const dart = t / 2.8 % 1, out = dart < 0.3 ? 1 - (1 - dart / 0.3) ** 3 : dart < 0.5 ? 1 : 1 - smoothly((dart - 0.5) / 0.5);
    const ahead = Math.min(far, Math.min(SPARK.ahead, view.w / view.k * 0.37) * (1 - calls * (0.7 - 0.9 * out)));
    const round = rests ? 250 : 26, turn = t * (rests ? 0.9 : 1.15);
    const goal = { x: state.x + (rests ? 0 : dx / far * ahead) + Math.cos(turn) * round + Math.sin(t * 2.3) * 18, d: state.d + (rests ? -40 : dd / far * ahead * 0.8) + Math.sin(turn) * round * 0.5,
        up: (ui.sitting ? 620 : here ? 560 : SPARK.high) + Math.sin(t * 1.7) * 52 + Math.sin(t * 4.1) * 20 };
    if (F.t < (F.card == null ? 1.6 : 0.8)) Object.assign(goal, { x: F.x, d: F.d, up: F.up + 90 });           // (it rises out of the plant first, opening)
    if (F.home) { F.home += dt; Object.assign(goal, { x: state.x, d: state.d, up: 150 }); }
    const pull = F.home ? 22 : 5.5 + 12 * calls, ease0 = F.home ? 7 : 3.6 + 2.6 * calls;
    // (it keeps his pace, so walking he never catches up with it)
    const his = { vx: Math.cos(state.heading) * state.speed, vd: Math.sin(state.heading) * state.speed, vu: 0 };
    for (const [p, v] of [['x', 'vx'], ['d', 'vd'], ['up', 'vu']]) { F[v] += ((goal[p] - F[p]) * pull - (F[v] - (rests ? 0 : his[v])) * ease0) * dt; F[v] = Math.max(-620, Math.min(620, F[v])); F[p] += F[v] * dt; }
    F.speed = Math.hypot(F.vx, F.vd * 0.6, F.vu); F.lean += (Math.max(-1, Math.min(1, F.vx / 260)) - F.lean) * Math.min(1, dt * 4);
    // (it beats its wings to climb and glides as it comes down; slow over him)
    F.glide += ((F.vu < -25 ? 0.75 : rests ? 0.45 : 0.1) - F.glide) * Math.min(1, dt * 3);
    F.open = F.home ? Math.max(0, 1 - F.home / 0.9) : Math.min(1, Math.max(0, (F.t - 0.5) / 1.5));
    F.a = F.home ? Math.max(0, Math.min(1, (1.3 - F.home) / 0.4)) : Math.min(1, F.t / 0.5);
    F.size = SPARK.size * scaleAt(F.d) * view.k * 1.25; F.px = toScreen;
    // (and it flutters: little quick hops of light, calmer by him)
    const hop = rests ? 0.45 : 1;
    F.y0 ??= 0; F.up += (Math.abs(Math.sin(t * 4.2)) * 26 * hop - F.y0); F.y0 = Math.abs(Math.sin(t * 4.2)) * 26 * hop;
    if (F.home > 1.3) { waySpark.on = false; if (F.card == null) learn('place'); }
}

// The edge of the world, before the first Do (EDGE, sidWorld.js): he bumps into it and turns back to the right by himself,
// a few steps (nothing is lost; the keys wait meanwhile). There the side of a great black hole comes into the
// screen (EdgePull.vue), EDGE_OFF beyond where he can go; the camera stops there, so its dark
// is never more than a strip of any screen (`edgeCam`) and it is he who goes on towards it; without WebGL or with reduced motion, only a plain dark
const EDGE_OFF = 300, EDGE_R = 150, EDGE_BIG = { wide: 1.5, narrow: 3.2 }, EDGE_NEAR = 1000, EDGE_BACK = { way: 620, keys: 1.1 };      // (EDGE_BIG: its radius, in heights of the screen; on a
// phone bigger, so its side is straighter and the way back, in the corner, is whole over its dark and not on its ring)
const EdgePull = defineAsyncComponent(() => import('./EdgePull.vue'));
const hole = reactive({ on: false }), holeNow = { w: 1, h: 1, x: 0, y: 0, big: 1, r: 1, near: 0, kick: 0, sky: '#143246' };
const holeAt = () => holeNow, worldCanvas = () => canvas.value;
// (as far to the left as the camera goes: with it there, the side of the hole is a sixth of the way across, or as far in as
// the way back in the corner needs)
const edgeCam = () => EDGE - EDGE_OFF + (view.w / 2 - Math.max(92, view.w * 0.15)) / view.k / (1 - (1 - FAR) * follow() / DEPTH);
function turnAtEdge() {
    state.x = EDGE; state.guide = null; state.mark = null; state.toDoor = false; state.speed = 0;
    edge.back = EDGE_BACK.keys; edge.kick = 1;
    state.target = { x: EDGE + EDGE_BACK.way, d: state.d };
    play('unravel'); vibrate(8);
}
function drawEdge(c) {
    const H = holeNow, d = state.camD + follow(), at = toScreen(EDGE - EDGE_OFF, d, 260);
    H.w = view.w; H.h = view.h; H.x = at.x; H.y = at.y; H.big = view.h * (view.w < 600 ? EDGE_BIG.narrow : EDGE_BIG.wide); H.r = EDGE_R * scaleAt(d) * view.k;
    H.near = Math.max(0, Math.min(1, 1 - (state.x - EDGE) / EDGE_NEAR)); H.kick = edge.kick; H.sky = world.nightColour();
    const on = H.x + H.r * 3.3 > 0;
    if (hole.on !== on) { hole.on = on; if (!on) document.body.classList.remove('lab-edge'); }
    if (!on) return;
    document.body.classList.toggle('lab-edge', H.x - (H.y - 40) ** 2 / H.big / 2 > 18);                  // (the way back, over the dark, in cream)
    if (webgl && !still) return;
    c.save(); c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    const wide = H.x + H.r, g = c.createLinearGradient(0, 0, Math.max(1, wide), 0);
    g.addColorStop(0, 'rgb(3,5,11)'); g.addColorStop(Math.max(0, Math.min(1, H.x / Math.max(1, wide))), 'rgb(3,5,11)'); g.addColorStop(1, 'rgba(3,5,11,0)');
    c.fillStyle = g; c.fillRect(0, 0, Math.max(0, wide), view.h); c.restore();
}

// The seed he plants, once it is in him (in px of the screen): only its light, going down through him from his heart
// to the ground (his body lit softly round it), and under the ground a glow running to where it is born
const sowAt = { heart: { x: 0, y: 0 }, base: { x: 0, y: 0 }, size: 1 };
// Where the seed is going to be born, on the ground in front of him: from the moment he sits something is seen happening
// there, a light that grows and a little galaxy of particles gathering over it (SeedBed.vue; `bed`, followed here each
// frame), fuller and brighter with the seconds, so whoever sits sees that something is coming and stays. Without WebGL
// or with reduced motion, a plain ring that closes instead of the particles
const SeedBed = defineAsyncComponent(() => import('./SeedBed.vue'));
const bed = reactive({ on: false }), BED_BURST = 1.4;
const bedNow = { x: 0, y: 0, size: 1, ready: 0, close: 0, born: false, breath: 0, light: [255, 244, 214], place: null, until: 0 };
const bedAt = () => bedNow;
function drawBed(c) {
    const s = state.sowing, ready = s ? 1 : state.ready, now = performance.now() / 1000, B = bedNow;
    const waiting = ready > 0.01 && !!(s || (ui.sitting && memory.seeds.length));
    if (waiting && !B.born) {
        const under = s ? SOW.fly + SOW.through + SOW.under - s.t : 9;
        Object.assign(B, { ready, close: Math.max(0, Math.min(1, 1 - under / SOW.under)), place: { x: s?.x ?? state.x, d: s?.d ?? state.d - 110 }, light: s?.light ?? world.seedLight(memory.seeds[0]) });
        B.sown = !!s;
    } else if (B.born) { if (now > B.until) { B.born = false; B.place = null; } }
    else if (B.sown && state.planted) Object.assign(B, { born: true, sown: false, until: now + BED_BURST });      // (it has just come up)
    else { B.ready = state.ready; B.sown = false; if (ready <= 0.01) B.place = null; }
    if (bed.on !== !!B.place) bed.on = !!B.place;
    if (!B.place) return;
    const at = toScreen(B.place.x, B.place.d), turn = turnOf(pulse.beats, 6), full = Math.PI * 2, r = 175 * sowAt.size;
    B.x = at.x; B.y = at.y; B.size = sowAt.size; B.breath = turn;
    const a = (B.born ? Math.max(0, (B.until - now) / BED_BURST) : 0.2 + 0.8 * B.ready) * Math.min(1, B.ready * 8) * (0.85 + 0.15 * Math.sin(turn)), rgb = B.light.map(Math.round).join(',');
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.translate(at.x, at.y); c.scale(1, 0.36);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
    g.addColorStop(0, `rgba(255,250,228,${0.8 * a})`); g.addColorStop(0.4, `rgba(${rgb},${0.5 * a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.5, 0, full); c.fill();
    if ((still || !webgl) && !B.born) {
        c.lineWidth = 5; c.lineCap = 'round';
        for (const [to, colour] of [[1, 'rgba(255,251,234,0.35)'], [B.ready, '#FFFBEA']]) { c.strokeStyle = colour; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + to * full); c.stroke(); }
    }
    c.restore();
}
function drawSowing(c, w, to) {
    const ease = (u) => u * u * (3 - 2 * u), lerp = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    const rgb = w.light.map(Math.round).join(','), size = sowAt.size, t = w.t - SOW.fly;
    const light = (p, r, a) => {
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(255,252,236,${a})`); g.addColorStop(0.3, `rgba(${rgb},${a * 0.7})`); g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
    };
    c.save();
    c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    c.globalCompositeOperation = 'lighter';
    if (t < SOW.through) {
        const u = t / SOW.through, p = lerp(sowAt.heart, sowAt.base, ease(u)), r = 150 * size, flash = Math.max(0, 1 - u * 4);
        light(lerp(sowAt.heart, sowAt.base, 0.45), r * 1.6, 0.18 * Math.sin(Math.PI * u));
        light(p, r * (0.5 + 0.6 * flash), 0.75);
        for (let n = 1; n <= 4; n++) light(lerp(sowAt.heart, sowAt.base, ease(Math.max(0, u - n * 0.06))), r * 0.35, 0.25 / n);
    } else {
        const u = Math.min(1, (t - SOW.through) / SOW.under), p = lerp(sowAt.base, to, ease(u)), r = 120 * size;
        c.translate(p.x, p.y); c.scale(1, 0.32);
        light({ x: 0, y: 0 }, r * (1 + 0.5 * u), 0.55);
    }
    c.restore();
}

// While he meditates the world's time all but stops (state.pace), the screen is kept on (keepAwake) and a sitting can
// last minutes: half the frames are enough then (30 a second), and the phone's battery feels it. Not while something
// moves at its own speed: a seed going into the ground, a rulito being born, the zoom into a card, the Samas walking
const calm = () => ui.sitting && state.pace < 0.2 && !playingSamas() && !state.sowing && !(state.rul && !state.rul.full) && !zoom.on;
// (nor more under the overture or the notebook, which hide it or blur it)
const covered = () => overture.on || story.open;
function loop(now) {
    raf = requestAnimationFrame(loop);
    if (paused) return;           // (under a card's scene)
    if (now - last < (calm() || covered() ? 28 : FRAME_MIN)) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    update(dt, now);
    draw();
}

// (for trying him out from the browser's console)
if (typeof window !== 'undefined') window.__sid = { beacon, sparkNow, sparkBorn, bloom, octave, closeOctave, samas, story, overture, openStory, readFragment, note, state, springs, hands, ui, world, walkTo, sit, memory, portal, portalWon, closePortal, toScreen, meditate, shoot: () => stars?.shoot(true), freeSky: () => freeSky(92, Math.min(horizon() * view.k, sidCrown.y) - 24), clouds: (card = world.zoneCard()) => { state.lookUp = true; state.lookBy = 'clouds'; state.cloud = null; state.cloudOf = { card, points: undefined }; const shape = beingCloud(card); if (shape) shape.then((points) => { state.cloudOf.points = points; }); else state.cloudOf.points = null; }, butterfly: sendButterfly, figure: (card) => { state.lookUp = true; state.look = 1; clearTimeout(state.figure); state.figure = setTimeout(() => {}, 1e9); requestAnimationFrame(() => requestAnimationFrame(() => stars?.constellation(constellationFigure(card), { color: RULITO_COLOURS[card] }))); } };

onMounted(() => {
    document.body.classList.add('lab-page');
    setPulse(true);
    try { localStorage.setItem(WORLD_RESUME, String(Date.now())); } catch { /* (not kept) */ }
    document.addEventListener('visibilitychange', onVisibility);
    ui.touch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', release);
    resize();
    // (the inset under the clock can come a moment after the page starts on an iPhone: looked at again)
    for (const ms of [400, 1500]) setTimeout(() => { if (!gone && safeTop() !== Math.round(view.top)) resize(); }, ms);
    window.addEventListener('resize', resize);
    // (a shooting star that passes near sounds, as in the app's other night skies; only when the night is out)
    stars = createStarField(starCanvas.value, starBox.value, { pace: () => state.pace, shown: () => nightShown, half: () => calm() || covered(), hush: () => state.lookUp || !free(), onShoot: () => { if (world.night() > 0.5 && !ui.guide) play('star'); return starFell(); } });
    raf = requestAnimationFrame(loop);
    if (!overture.on) { scheduleHint(); tell('intro', 1400); }
    // (left before his first place: the particle comes again, out of the ground ahead of him)
    if (memory.learned.planted && !memory.learned.place && !memory.heard.length && memory.visits <= 4) onStage(() => sparkBorn(state.x + 200, state.d + 120, 20), 2600);
    // (where he is, every few seconds)
    whereTimer = setInterval(keepWhere, 5000);
    if (new URLSearchParams(window.location.search).has('escondidas')) enterHouse(true);
    // where they came from: the page before this one in the app (the landing's labyrinth), or nothing (a link)
    const back = window.history.state?.back;
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
    visit = startWorldVisit({ from: back ? (back === '/' ? 'landing' : back.split('?')[0]) : 'direct', touch: ui.touch, webgl, standalone, visit: memory.visits });
});
onBeforeUnmount(() => {
    visit?.cardClosed(portal.won);
    visit?.finish();
    document.body.classList.remove('lab-page', 'lab-edge', 'lab-night', 'lab-portal', 'lab-story');
    setHush(false);
    setPulse(false);
    clearTimeout(portalTimer); clearTimeout(houseTimer);
    setCardChord(null);
    cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange', onVisibility);
    keepAwake(false);
    try { localStorage.removeItem(WORLD_RESUME); } catch { /* (nothing kept) */ }
    keepWhere(); clearInterval(whereTimer);
    gone = true; clearTimeout(noteHold); clearTimeout(noteCallTimer); clearTimeout(hintTimer); clearTimeout(callTimer); clearTimeout(storyTimer); clearTimeout(pressTimer); clearTimeout(peekTimer); clearTimeout(state.figure);
    endGuide(false);
    stars?.destroy();
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    window.removeEventListener('blur', release);
});
</script>

<template>
    <!-- (one root, for the route's transition: the world, fixed, and over it, in the page's flow so the window scrolls
         it as on its own page, a card opened at its place) -->
    <div class="labRoot">
    <!-- (no menu on a long press: a finger held down only guides him) -->
    <div ref="labEl" class="lab" @contextmenu.prevent>
        <div class="page"></div>
        <div ref="nightSky" class="night-sky" :style="zoomStyle"><div ref="starBox" class="stars"><canvas ref="starCanvas"></canvas></div></div>
        <!-- the rulito draws itself on its own canvas, which this scene lays over his head -->
        <Rulito ref="rulito" class="offstage" :color="rulitoColour" :colors="rulitoColours" />
        <canvas ref="canvas" :style="zoomStyle" @pointermove="onMove" @pointerdown="onDown" @pointerup="onUp" @pointercancel="onUp"></canvas>
        <EdgePull v-if="hole.on && webgl && !still" :style="zoomStyle" :at="holeAt" :source="worldCanvas" />
        <GuideLight v-if="waySpark.on" :style="zoomStyle" :at="sparkAt" />
        <SeedBed v-if="bed.on && webgl && !still" :at="bedAt" />
        <!-- a being met, as the overture told it: its atom over it, opening into the being in dots -->
        <BeingBloom v-if="met.being" :being="met.being" :at="met.at" @done="beingFormed" />
        <!-- the chord of the place where he sits, forming over him before its card opens (on trial at two places) -->
        <ChordBloom v-if="bloom.card != null" :card="bloom.card" :at="bloomAt" @done="bloomDone" />
        <OctaveBloom v-if="octave.on" :at="octaveAt" @born="octaveBorn" @done="octaveDone" />
        <!-- what a place thinks as he comes near (thoughts.js), over it in the sky -->
        <Transition name="thought" :duration="{ enter: 2200, leave: 1400 }">
            <p v-if="thought.on" ref="thoughtEl" class="thought" :class="{ light: teaching.light }" :style="{ color: teaching.light ? null : teaching.ink }">
                <span class="cloud glass" aria-hidden="true"></span><span class="words">{{ $i18n.locale === 'en' ? thought.en : thought.es }}</span>
            </p>
        </Transition>
        <!-- the affirmation of the card of the place where he meditates, written by hand in the sky -->
        <Transition name="teaching" :duration="{ enter: 1600, leave: 900 }">
            <p v-if="teaching.on" ref="teachingEl" class="teaching" :class="{ light: teaching.light }" :style="{ color: teaching.light ? null : teaching.ink }">
                <span class="cloud glass" aria-hidden="true"></span><span class="words">{{ $i18n.locale === 'en' ? teaching.en : teaching.es }}</span>
            </p>
        </Transition>
        <!-- inside Gratitud's house: the hide and seek (enterHouse), over the world and under the header -->
        <Transition name="portal">
            <HideSeek v-if="house.open" @close="closeHouse" @played="house.played = true" />
        </Transition>
        <!-- the way back to him while one plays the Samas (placeCompass) -->
        <button v-show="compass.on" ref="compassEl" class="compass glass" :aria-label="$i18n.locale === 'en' ? 'Back to Sid' : 'Volver a Sid'" @pointerdown.stop @click="compassTap">
            <span class="compass-point"></span>
            <SidHead class="compass-head" :ink="compass.ink" :white="compass.white" closed />
        </button>
        <!-- the app's own header: back on the left, the sound and the menu on the right -->
        <!-- (in a card opened here, the labyrinth takes the corner of the back arrow: back into the world) -->
        <Header :hasBack="portal.card == null && !story.open && !house.open" :hasWorld="portal.card != null || story.open || house.open" :hasMenu="true" @world="house.open ? closeHouse() : story.open ? closeStory() : closePortal()" />
        <!-- one button, on a phone and on a computer alike: the seed, Algo Particular's mark (as in the header), sits him
             in lotus and gets him up again; he walks with the arrows or WASD, or where a click or a touch on the floor
             sends him; a touch on him makes him wave (on a computer J jumps) -->
        <!-- the three meditations (a long press on the seed, or M): 1, 3 and 5 minutes, springing up over it -->
        <Transition name="veil">
            <div v-if="ui.choose && !ui.peek" class="veil" @pointerdown.stop="ui.choose = false"></div>
        </Transition>
        <Transition name="choose">
            <p v-if="ui.choose" class="choose-title" :class="{ above: ui.seeds }">{{ $i18n.locale === 'en' ? 'Breathe with Sid' : 'Respirar con Sid' }}</p>
        </Transition>
        <Transition name="choose">
            <div v-if="ui.choose" class="choose" :aria-label="$i18n.locale === 'en' ? 'Breathe with Sid' : 'Respirar con Sid'" :class="{ light: teaching.light, offered: ui.peek, above: ui.seeds }" role="menu">
                <button v-for="m in GUIDE_MINUTES" :key="m" class="minutes" :class="{ hover: ui.hover === m }" role="menuitem" :data-minutes="m" @click="meditate(m)">
                    <span class="dot" aria-hidden="true"></span>{{ m }} min
                </button>
            </div>
        </Transition>
        <!-- the overture of the first visit: where one has arrived, told as the world sounds -->
        <Overture v-if="overture.on" :chord="() => chordFor(world.zoneCard())" @done="overtureDone" />
        <!-- Sid's notebook (openStory): a small round button to the right of the seed's, once there is something in it -->
        <Transition name="teaching">
            <button v-if="story.shown && !story.hold && portal.card == null" ref="storyIconEl" class="story-icon glass" :class="{ fresh: story.fresh, got: note.got, hint: note.hint }"
                :aria-label="$i18n.locale === 'en' ? 'Notebook' : 'Libreta'" :title="$i18n.locale === 'en' ? 'Notebook' : 'Libreta'"
                @click="openStory"><span aria-hidden="true"></span></button>
        </Transition>
        <Transition name="veil">
            <div v-if="story.open" class="story" role="dialog" :aria-label="$i18n.locale === 'en' ? 'Notebook' : 'Libreta'" @pointerdown.stop="swipeStart" @pointerup="swipeEnd" @click="closeStory">
                <!-- its two pages, as two words written in the sky: the one open glows -->
                <div class="story-tabs" role="tablist" @click.stop>
                    <button role="tab" :aria-selected="story.tab === 'bitacora'" :class="{ on: story.tab === 'bitacora' }" @click="story.dir = 'from-left'; showTab('bitacora')">{{ $i18n.locale === 'en' ? 'Logbook' : 'Bitácora' }}</button>
                    <button role="tab" :aria-selected="story.tab === 'herbarium'" :class="{ on: story.tab === 'herbarium' }" @click="story.dir = story.tab === 'score' ? 'from-left' : 'from-right'; showTab('herbarium')">{{ $i18n.locale === 'en' ? 'Herbarium' : 'Herbario' }}</button>
                    <button role="tab" :aria-selected="story.tab === 'score'" :class="{ on: story.tab === 'score' }" @click="story.dir = 'from-right'; showTab('score')">{{ $i18n.locale === 'en' ? 'Score' : 'Partitura' }}</button>
                </div>
                <div v-if="story.tab === 'bitacora'" class="story-card" :class="story.dir">
                    <p v-for="(para, n) in PARAGRAPHS" :key="n" class="story-text">
                        <template v-for="i in para" :key="i">
                            <span class="frag" :class="{ locked: !story.have.has(i), fresh: story.order.has(i) }"
                                :style="{ animationDelay: `${400 + (story.order.get(i) ?? 0) * 1300}ms` }" :aria-hidden="!story.have.has(i)">{{ $i18n.locale === 'en' ? FRAGMENTS[i].en : FRAGMENTS[i].es }}</span>{{ ' ' }}
                        </template>
                    </p>
                    <!-- how many have been found, and how many there are -->
                    <p class="story-total">{{ count(story.found, FRAGMENTS.length, $i18n.locale, 'fragment') }}</p>
                </div>
                <div v-else-if="story.tab === 'score'" class="story-card score" :class="story.dir">
                    <p class="score-say">{{ $i18n.locale === 'en' ? 'Each being of this world is a note. Each world, a chord.' : 'Cada ser de este mundo es una nota. Cada mundo, un acorde.' }}</p>
                    <!-- the seven notes rising as a scale, each a being -->
                    <ul class="scale" :style="{ '--n': story.due ? 8 : 7, '--up': story.octave }">
                        <li v-for="(b, i) in BEINGS" :key="b.id" :class="{ known: story.known.has(b.id), fresh: story.scoreNew.has(`b:${b.id}`), on: story.being === b.id, heard: story.heard.has(OCTAVE_WORLDS[i]) }"
                            :style="{ '--c': b.colour, '--i': i, animationDelay: `${300 + (story.scoreNew.get(`b:${b.id}`) ?? 0) * 350}ms` }"
                            :aria-label="story.known.has(b.id) ? `${b[$i18n.locale === 'en' ? 'en' : 'es'].note}, ${b.name}` : '?'" @click.stop="singBeing(b)">
                            <span class="figure" :key="story.beingSing.get(b.id) ?? 0" :class="{ sing: story.beingSing.has(b.id) }">
                                <span v-if="figOf[b.id]" class="line" :style="{ '--a': figOf[b.id].aspect }"><span v-for="p in figOf[b.id].parts" :key="p.name" class="part" :style="partStyle(p)"></span></span>
                                <span v-else-if="b.sid" class="line sid"><SidFigure :colour="b.colour" /></span>
                                <!-- (not met yet: its atom, as in the overture and the chord of a place) -->
                                <span v-if="!story.known.has(b.id)" class="atom"><i></i><i></i><i></i></span>
                            </span>
                            <span class="dot"></span>
                            <span class="note">{{ b[$i18n.locale === 'en' ? 'en' : 'es'].note }}</span>
                            <!-- (its world's chord heard in this octave: its note sounds) -->
                            <span class="sounded"></span>
                        </li>
                        <!-- the seven heard: the Do above, waiting under Sporá's tree -->
                        <li v-if="story.due" class="high" :style="{ '--c': BEINGS[0].colour, '--i': 7 }" aria-label="Do">
                            <span class="figure"><span class="atom"><i></i><i></i><i></i></span></span>
                            <span class="dot"></span>
                            <span class="note">{{ BEINGS[0][$i18n.locale === 'en' ? 'en' : 'es'].note }}</span>
                            <span class="sounded"></span>
                        </li>
                    </ul>
                    <!-- the one touched: who it is, its chakra and its motto -->
                    <template v-for="b in BEINGS" :key="b.id">
                        <div v-if="story.being === b.id && story.known.has(b.id)" class="being" :style="{ '--c': b.colour }">
                            <p class="who">{{ b[$i18n.locale === 'en' ? 'en' : 'es'].note }} · {{ b.name }} · {{ b[$i18n.locale === 'en' ? 'en' : 'es'].chakra }}</p>
                            <p class="motto">{{ b[$i18n.locale === 'en' ? 'en' : 'es'].motto }}</p>
                        </div>
                    </template>
                    <!-- the chord of every zone he has walked in -->
                    <ul class="chords">
                        <li v-for="c in scoreChords" :key="c.id" :class="{ fresh: story.scoreNew.has(`c:${c.id}`) }" :style="{ animationDelay: `${300 + (story.scoreNew.get(`c:${c.id}`) ?? 0) * 350}ms` }" @click.stop="playChord(c.id)">
                            <p class="chord-name"><span class="card-name">{{ cardName(c.id, $i18n.locale) }}</span> · {{ $i18n.locale === 'en' ? c.info.en : c.info.es }}</p>
                            <p class="chord-notes" :key="story.chordSing.get(c.id) ?? 0" :class="{ sing: story.chordSing.has(c.id) }">
                                <span v-for="(n, k) in c.info.notes" :key="k" :style="{ '--c': n.being.colour, '--k': k }">{{ $i18n.locale === 'en' ? n.en : n.es }}</span>
                            </p>
                            <p class="chord-say">{{ c.info.use[$i18n.locale === 'en' ? 'en' : 'es'] }}</p>
                            <!-- touched: what each note gives, written as it sounds, and where it goes or why its card is in it -->
                            <div v-if="story.chordSing.has(c.id)" :key="story.chordSing.get(c.id)" class="chord-lines">
                                <p v-for="(l, k) in c.info.lines" :key="k" :style="{ '--c': c.info.notes[k].being.colour, '--k': k }">{{ l[$i18n.locale === 'en' ? 'en' : 'es'] }}</p>
                                <p v-if="c.info.end" class="chord-end" :style="{ '--k': c.info.lines.length + 1 }">{{ c.info.end[$i18n.locale === 'en' ? 'en' : 'es'] }}</p>
                            </div>
                        </li>
                    </ul>
                    <p class="story-total">{{ count(story.known.size, BEINGS.length, $i18n.locale, 'being') }} · {{ count(story.heard.size, 7, $i18n.locale, 'chord') }}<template v-if="story.octave"> · {{ $i18n.locale === 'en' ? `octave ${story.octave + 1}` : `octava ${story.octave + 1}` }}</template></p>
                </div>
                <div v-else class="story-card" :class="story.dir">
                    <ul class="herbarium">
                        <li v-for="h in HERBARIUM" :key="h.id" :class="{ known: story.herb.has(h.id), fresh: story.herbNew.has(h.id) }"
                            :style="{ animationDelay: `${300 + (story.herbNew.get(h.id) ?? 0) * 900}ms` }" @click.stop="singHerb(h)">
                            <span class="pic"><span class="plant" :key="story.herbSing.get(h.id) ?? 0" :class="{ sing: story.herbSing.has(h.id) }">
                                <img :src="pieceUrl(h.show)" alt="" draggable="false" @load="fitHerb">
                                <span v-if="h.light" class="light" :style="herbLight"></span>
                            </span></span>
                            <span class="name">{{ story.herb.has(h.id) ? h.latin : '' }}</span>
                        </li>
                    </ul>
                    <p class="story-total">{{ count(story.herb.size, HERBARIUM.length, $i18n.locale, 'plant') }}</p>
                </div>
            </div>
        </Transition>
        <button ref="lotusEl" class="lotus glass" :class="{ on: ui.sitting, hint: ui.hint, press: ui.press, popped: ui.pop && ui.choose }" :aria-pressed="ui.sitting" :aria-label="($i18n.locale === 'en' ? 'Lotus' : 'Loto') + (ui.seeds ? `, ${ui.seeds} ${$i18n.locale === 'en' ? (ui.seeds === 1 ? 'seed' : 'seeds') : (ui.seeds === 1 ? 'semilla' : 'semillas')}` : '')" :title="$i18n.locale === 'en' ? 'Lotus' : 'Loto'"
            @pointerdown="seedDown" @pointermove="seedMove" @pointerup="seedUp" @pointercancel="seedUp" @click="seedClick">
            <span class="seed" aria-hidden="true"></span>
            <!-- a meditation's time going by: a line of light round the seed that closes -->
            <svg v-if="ui.guide" class="time" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" pathLength="1" :style="{ strokeDashoffset: (1 - guideLeft).toFixed(4) }" /></svg>
            <!-- the seeds he carries (picked up walking, planted sitting in lotus away from the places) -->
            <span v-for="(s, i) in ui.row" :key="i" class="carried" :style="{ '--turn': s.turn }" aria-hidden="true" v-html="s.svg"></span>
        </button>
    </div>
    <!-- the card of the place where he meditates (openPortal): only its scene, with its game -->
    <Transition name="portal">
        <div v-if="portal.card != null" class="portal content cardPage">
            <CardTemplate :id="String(portal.card)" entry="lab" play sceneOnly @rulito="portalWon" />
        </div>
    </Transition>
    </div>
</template>

<style scoped>
.lab {
    position: fixed;
    inset: 0;
    background: #F7F8F1;
    color: #143246;
    font-family: Nunito, sans-serif;
    /* a finger held down only guides him: nothing is selected, no callout (copy, look up), no magnifier */
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
}
canvas {
    position: relative;
    width: 100%;
    height: 100%;
    display: block;
    touch-action: none;
}
/* The page's cream under everything: the .lab itself takes the sky's colour at the top for the iPhone's status bar */
.page {
    position: absolute;
    inset: 0;
    background: #F7F8F1;
    pointer-events: none;
}
/* The cards' starry night (useStarField.js) behind the drawing, in Ciclos's teal: it shows as the yellow clears */
.offstage {
    position: absolute;
    left: -9999px;
    top: 0;
    width: 40px;
    visibility: hidden;
}
.teaching {
    position: absolute;
    left: 16px;
    right: 16px;
    top: calc(84px + env(safe-area-inset-top, 0px));
    margin: 0 auto;
    text-align: center;
    font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
    font-size: clamp(30px, 7.2vw, 44px);
    line-height: 1.15;
    pointer-events: none;
    width: fit-content;
    max-width: min(520px, calc(100% - 24px));
    padding: 22px 52px 20px;
}
/* what the words are written on, theirs and a thought's: the app's frosted glass (its noise and its blur, .glass) as a
   soft cloud, an uneven round shape whose edge fades into the sky, so it reads over anything (a cloud, the sun, the moon)
   and is not a box. It lies behind the words, a little bigger than them, and only it fades at its edge: round as it is,
   it cut the ends of the first and last lines when the words were inside its mask */
.cloud {
    position: absolute;
    inset: -14% -8%;
    border: none;
    background-color: rgba(247, 248, 241, 0.62);
    box-shadow: none;
    border-radius: 46% 54% 44% 56% / 56% 46% 54% 44%;
    -webkit-mask-image: radial-gradient(closest-side, #000 80%, transparent 100%);
    mask-image: radial-gradient(closest-side, #000 80%, transparent 100%);
}
.teaching .cloud { animation: teaching-breath 9s ease-in-out infinite alternate; }
.words { position: relative; }
/* (a low window, or a phone on its side: smaller and wider, clear of the seed's button) */
@media (max-height: 520px) {
    .teaching { top: calc(60px + env(safe-area-inset-top, 0px)); font-size: 26px; max-width: min(600px, calc(100% - 24px)); }
}
.teaching.light, .thought.light { color: #F7F8F1; }
.light > .cloud { background-color: rgba(16, 30, 52, 0.5); }
@keyframes teaching-breath {
    from { border-radius: 46% 54% 44% 56% / 56% 46% 54% 44%; }
    to { border-radius: 54% 46% 56% 44% / 46% 56% 44% 54%; }
}
@media (prefers-reduced-motion: reduce) { .teaching .cloud { animation: none; } }
.teaching-enter-active { transition: opacity 1.6s ease-out, transform 1.6s ease-out; }
.teaching-leave-active { transition: opacity 0.9s ease-in; }
.teaching-enter-from { opacity: 0; transform: translateY(8px); }
.teaching-leave-to { opacity: 0; }
/* (the words and their cloud come and go each by itself: faded together, the glass loses its blur until they are whole) */
.teaching.teaching-enter-from, .teaching.teaching-leave-to { opacity: 1; }
.teaching-enter-active > span { transition: opacity 1.6s ease-out; }
.teaching-leave-active > span { transition: opacity 0.9s ease-in; }
.thought-enter-active > span { transition: opacity 2.2s ease-out; }
.thought-leave-active > span { transition: opacity 1.4s ease-in; }
.teaching-enter-from > span, .teaching-leave-to > span, .thought-enter-from > span, .thought-leave-to > span { opacity: 0; }
/* a place's thought: written by hand in the sky over it, on the app's frosted glass as the teaching's card (a soft cloud
   that breathes, its edge fading into the sky), so it reads over anything */
.thought {
    position: absolute;
    left: 0;
    top: 0;
    margin: 0;
    max-width: min(440px, calc(100vw - 32px));
    width: max-content;
    box-sizing: border-box;
    padding: 24px 40px 28px;
    text-align: center;
    font-family: 'Caveat', 'Nunito', helvetica, sans-serif;
    font-size: clamp(24px, 5.6vw, 34px);
    line-height: 1.15;
    pointer-events: none;
}
/* the meditations' menu, as an iPhone's long press: the world dims behind a veil and the menu grows up out of the seed
   on a spring, on the seed's own glass (.glass, darkened a little, a cream line round it): ethereal, as the
   button; the one under the finger lights up */
.veil {
    position: absolute;
    inset: 0;
    background: rgba(20, 50, 70, 0.18);
    -webkit-backdrop-filter: blur(5px);
    backdrop-filter: blur(5px);
}
.veil-enter-active { transition: opacity 320ms ease-out; }
.veil-leave-active { transition: opacity 240ms ease-in; }
.veil-enter-from, .veil-leave-to { opacity: 0; }
.choose {
    position: absolute;
    /* centred over the seed (the button's top is 44 + 84 up, and 16 more) */
    left: 0;
    right: 0;
    width: max-content;
    margin: 0 auto;
    bottom: calc(144px + env(safe-area-inset-bottom, 0px));
    height: 68px;
    display: flex;
    flex-direction: row;
    border-radius: 34px;
    overflow: hidden;
    background-color: rgba(20, 50, 70, 0.32);
    background-image: url('../assets/noise.png');
    -webkit-backdrop-filter: blur(18px);
    backdrop-filter: blur(18px);
    border: 1px solid rgba(247, 248, 241, 0.35);
    box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18);
    color: #F7F8F1;
    /* (it grows out of the seed: from the middle of the button, under it) */
    transform-origin: 50% calc(100% + 58px);
}
/* (clear of the seeds he carries, over the button's rim) */
.choose.above { bottom: calc(154px + env(safe-area-inset-bottom, 0px)); }
.choose.light { background-color: rgba(28, 44, 66, 0.4); }
/* what the minutes are for, written by hand over them */
.choose-title {
    position: absolute;
    left: 0;
    right: 0;
    bottom: calc(222px + env(safe-area-inset-bottom, 0px));
    margin: 0;
    text-align: center;
    font-family: Caveat, cursive;
    font-size: 30px;
    line-height: 1.1;
    color: #F7F8F1;
    text-shadow: 0 0 14px rgba(20, 50, 70, 0.75), 0 0 4px rgba(20, 50, 70, 0.6);
    pointer-events: none;
}
.choose-title.above { bottom: calc(232px + env(safe-area-inset-bottom, 0px)); }
.minutes {
    /* the light above, the minutes under it */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 0 18px;
    /* (the whole height of the menu, so the words sit in its middle: the app's buttons are 48 high, style.scss) */
    height: auto;
    align-self: stretch;
    line-height: 1;
    white-space: nowrap;
    margin: 0;
    border: none;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
    color: inherit;
    font-family: Nunito, sans-serif;
    font-size: 14px;
    font-weight: 600;
    text-align: center;
    cursor: pointer;
    touch-action: none;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 120ms ease-out;
}
.minutes + .minutes { border-left: 1px solid rgba(247, 248, 241, 0.2); }
.minutes.hover, .minutes:active { background-color: rgba(255, 240, 200, 0.22); }
@media (hover: hover) { .minutes:hover { background-color: rgba(255, 240, 200, 0.16); } }
.minutes:focus { outline: none; }
.minutes:focus-visible { box-shadow: inset 0 0 0 2px rgba(255, 111, 97, 0.7); }
/* a little light before each, bigger the longer the meditation */
.minutes .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #FFE9A8;
    box-shadow: 0 0 8px 2px rgba(255, 220, 140, 0.8);
}
.minutes .dot { margin: 3px 0; }      /* (each light in a box 16 high, so the three words line up) */
/* offered, the three lights call one after another */
.choose.offered .dot { animation: offered 3s ease-in-out infinite; }
.choose.offered .minutes:nth-child(2) .dot { animation-delay: 0.4s; }
.choose.offered .minutes:nth-child(3) .dot { animation-delay: 0.8s; }
@keyframes offered { 0%, 60%, 100% { transform: none; } 25% { transform: scale(1.4); } }
.minutes[data-minutes="3"] .dot { width: 13px; height: 13px; margin: 1.5px 0; }
.minutes[data-minutes="5"] .dot { width: 16px; height: 16px; margin: 0; }
.choose-enter-active { transition: transform 460ms cubic-bezier(0.3, 1.45, 0.55, 1), opacity 200ms ease-out; }
.choose-leave-active { transition: transform 220ms ease-in, opacity 200ms ease-in; }
.choose-enter-from, .choose-leave-to { transform: translateY(30px) scale(0.2); opacity: 0; }
.choose-enter-active .minutes { animation: row-in 360ms ease-out both; }
.choose-enter-active .minutes:nth-child(1), .choose-enter-active .minutes:nth-child(3) { animation-delay: 50ms; }
@keyframes row-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
    .choose-enter-active, .choose-leave-active { transition: opacity 200ms; }
    .choose-enter-from, .choose-leave-to { transform: none; }
    .choose-enter-active .minutes, .choose.offered .dot { animation: none; }
}
/* held, the seed sinks slowly; as the menu opens it pops back up */
.lotus.press { transform: scale(0.9); transition: transform 450ms cubic-bezier(0.4, 0, 0.6, 1), box-shadow 400ms ease-out; }
.lotus.popped { animation: seed-pop 420ms cubic-bezier(0.3, 1.6, 0.5, 1); }
@keyframes seed-pop { from { transform: scale(0.9); } 50% { transform: scale(1.08); } to { transform: scale(1); } }
/* a meditation's time, round the seed */
.lotus .time {
    position: absolute;
    inset: -3px;
    width: calc(100% + 6px);
    height: calc(100% + 6px);
    transform: rotate(-90deg);
    pointer-events: none;
}
.lotus .time circle {
    fill: none;
    /* (faint: what is followed is the breath, not the clock) */
    stroke: rgba(255, 248, 226, 0.4);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-dasharray: 1;
}
.portal {
    position: fixed;
    inset: 0;
    z-index: 10;                  /* (over the world, under the app's header: z-index 11) */
    height: auto;
    min-height: 0;
    overflow: hidden;
}
.portal-enter-active { transition: opacity 0.9s ease-in-out; }
.portal-leave-active { transition: opacity 1.4s ease-in-out; }
.portal-enter-from, .portal-leave-to { opacity: 0; }
/* the starry night: its colour over the whole screen, behind the drawing, whose ground hides what is under the horizon
   (so whatever the screen measures it always reaches the horizon: only as tall as the sky could be, it fell short on an
   iPhone looking up and left a strip of the page's cream over the horizon); its stars only as tall as the sky can be
   (.stars, skyHeight), so they and the shooting stars are where the sky is, and are not made again as the camera moves */
.night-sky {
    position: absolute;
    inset: 0;
    opacity: 0;
    background: #039CA8;
    pointer-events: none;
}
.night-sky .stars {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
}
.night-sky canvas {
    position: absolute;
    inset: 0;
}
.lotus {
    /* on the app's frosted glass (.glass: its noise and its blur), a little darkened so the cream seed reads over a light
       sky or ground; a touch lights it up, and while he meditates it keeps a soft glow that breathes */
    position: absolute;
    /* in the middle, at the bottom */
    left: calc(50% - 42px);
    bottom: calc(44px + env(safe-area-inset-bottom, 0px));
    width: 84px;
    height: 84px;
    padding: 0;
    margin: 0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #F7F8F1;
    background-color: rgba(20, 50, 70, 0.26);
    border: 1px solid rgba(247, 248, 241, 0.35);
    box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18);
    cursor: pointer;
    touch-action: none;           /* (a finger held on it slides onto the menu: the page must not take it) */
    -webkit-tap-highlight-color: transparent;
    transition: box-shadow 400ms ease-out, background-color 400ms ease-out, transform 160ms ease-out;
}
.lotus:active { transform: scale(0.94); box-shadow: 0 0 34px 6px rgba(255, 240, 200, 0.75); }
.lotus:focus { outline: none; }
.lotus:focus-visible { box-shadow: 0 0 0 4px rgba(247, 248, 241, 0.6); }
.lotus.on {
    background-color: rgba(255, 240, 200, 0.22);
    animation: lotus-glow 3.2s ease-in-out infinite alternate;
}
@keyframes lotus-glow {
    from { box-shadow: 0 0 18px 2px rgba(255, 240, 200, 0.45); }
    to { box-shadow: 0 0 40px 10px rgba(255, 240, 200, 0.8); }
}
/* the seed, in cream (glowing too while he meditates) */
.lotus .seed {
    width: 44px;
    height: 44px;
    background-color: #F7F8F1;
    -webkit-mask: url('../assets/icon/Seed.svg') center / contain no-repeat;
    mask: url('../assets/icon/Seed.svg') center / contain no-repeat;
    transition: filter 400ms ease-out;
}
.lotus.on .seed { filter: drop-shadow(0 0 6px rgba(255, 244, 214, 0.95)); }
/* the seed about to be planted shows in it: a glow in its own light growing with his breaths (--ready, 0..1, set from
   the frame), the seed a little bigger, until it leaves for his heart */
.lotus.on .seed {
    transform: scale(calc(1 + 0.12 * var(--ready, 0)));
    filter: drop-shadow(0 0 6px rgba(255, 244, 214, 0.95)) drop-shadow(0 0 calc(14px * var(--ready, 0)) rgba(var(--ready-light, 255, 244, 214), var(--ready, 0)));
}
/* the seeds he carries, coming out from behind the button's rim, as seeds; one pops as it comes in */
.lotus .carried {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 20px;
    height: 25px;
    margin: -12.5px 0 0 -10px;
    transform: rotate(var(--turn)) translateY(-49px);
    pointer-events: none;
    filter: drop-shadow(0 0 5px rgba(255, 244, 214, 0.9));
    animation: carried-pop 600ms ease-out;
}
.lotus .carried :deep(svg) { display: block; width: 100%; height: 100%; }
@keyframes carried-pop {
    0% { transform: rotate(var(--turn)) translateY(-30px) scale(0.3); }
    45% { transform: rotate(var(--turn)) translateY(-54px) scale(1.4); }
    100% { transform: rotate(var(--turn)) translateY(-49px) scale(1); }
}
@media (prefers-reduced-motion: reduce) { .lotus .carried { animation: none; } }
/* the hint (callButton): left a while without being pressed, when the first seed comes in, at a place, the seed calls (swells, glows, and a ring of light goes out of it), twice */
.lotus::before {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: 50%;
    border: 2px solid rgba(255, 244, 214, 0.9);
    opacity: 0;
    pointer-events: none;
}
.lotus.hint { animation: lotus-call 2.2s ease-in-out 2; }
.lotus.hint::before { animation: lotus-ring 2.2s ease-out 2; }
.lotus.hint .seed { animation: seed-call 2.2s ease-in-out 2; }
@keyframes lotus-call {
    0%, 100% { transform: scale(1); box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18); }
    35% { transform: scale(1.1); box-shadow: 0 0 36px 8px rgba(255, 240, 200, 0.8); }
    60% { transform: scale(1.02); }
}
@keyframes lotus-ring {
    0%, 20% { transform: scale(1); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: scale(1.9); opacity: 0; }
}
@keyframes seed-call {
    0%, 100% { filter: none; }
    35% { filter: drop-shadow(0 0 8px rgba(255, 244, 214, 1)); }
}
@media (prefers-reduced-motion: reduce) {
    .lotus.hint, .lotus.hint::before, .lotus.hint .seed { animation: none; }
    .lotus.hint { box-shadow: 0 0 30px 6px rgba(255, 240, 200, 0.65); }
}
@media (prefers-reduced-motion: reduce) { .lotus.on { animation: none; box-shadow: 0 0 30px 6px rgba(255, 240, 200, 0.65); } }
</style>

<style>
/* a seed flying into the button or out of it to be planted (fly() in the script, made outside Vue: not scoped) */
.lab .flyer {
    position: absolute;
    left: 0;
    top: 0;
    width: 38px;
    height: 48px;
    z-index: 3;
    pointer-events: none;
    filter: drop-shadow(0 0 8px var(--seed, #FFF4D6)) drop-shadow(0 0 3px rgba(255, 244, 214, 1));
    will-change: transform;
}
/* (a light with no seed: a fragment of the story falling, what a meditation leaves going up) */
.lab .flyer.light::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 13px;
    height: 13px;
    margin: -6.5px;
    border-radius: 50%;
    background: #FFFDF4;
    box-shadow: 0 0 10px 4px var(--seed, #FFF4D6), 0 0 26px 10px var(--seed, #FFF4D6);
}
.lab .flyer svg { display: block; width: 100%; height: 100%; }
/* the little burst of particles of a seed planted, as it lands */
.lab .mote {
    position: absolute;
    z-index: 3;
    border-radius: 50%;
    pointer-events: none;
    box-shadow: 0 0 6px rgba(255, 244, 214, 0.9);
}
/* what flies into the notebook: a hot cream core with a glow of its colour round it */
.lab .mote.into {
    background: #FFFDF4;
    box-shadow: 0 0 4px 1px #FFFDF4, 0 0 12px 4px var(--glow, #FFF4D6), 0 0 26px 8px rgba(255, 240, 200, 0.35);
    mix-blend-mode: screen;
}
/* the compass back to Sid (placeCompass): a round of the app's frosted glass with his head in it, moved along the
   screen's edges towards him, a little cream point on its rim pointing at him; it breathes softly */
.compass {
    position: absolute;
    left: -30px;
    top: -30px;
    width: 60px;
    height: 60px;
    padding: 0;
    margin: 0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(20, 50, 70, 0.26);
    border: 1px solid rgba(247, 248, 241, 0.35);
    box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18), 0 0 18px rgba(244, 132, 76, 0.35);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    will-change: transform;
}
.compass-head {
    width: 38px;
    height: 46px;
    animation: compass-breathe 4s ease-in-out infinite;
}
.compass-point {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 0;
    height: 0;
    border-top: 7px solid transparent;
    border-bottom: 7px solid transparent;
    border-left: 11px solid #F7F8F1;
    filter: drop-shadow(0 0 3px rgba(20, 50, 70, 0.4));
    transform: rotate(var(--angle, 0rad)) translate(34px, -50%);
    transform-origin: 0 0;
}
@keyframes compass-breathe {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.06); }
}
@media (prefers-reduced-motion: reduce) {
    .compass-head { animation: none; }
}

/* the notebook's button: as the seed's, smaller (the app's frosted glass, a little darkened, a cream line round it),
   to its right, its middle level with the seed's; the notebook in cream; while something new waits to be seen it
   breathes a soft glow */
.story-icon {
    position: absolute;
    left: calc(50% + 42px + 18px);
    bottom: calc(60px + env(safe-area-inset-bottom, 0px));   /* (44 + (84 - 52) / 2) */
    width: 52px;
    height: 52px;
    padding: 0;
    margin: 0;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #F7F8F1;
    background-color: rgba(20, 50, 70, 0.26);
    border: 1px solid rgba(247, 248, 241, 0.35);
    box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 160ms ease-out, box-shadow 400ms ease-out;
}
.story-icon span {
    display: block;
    width: 26px;
    height: 26px;
    background-color: currentColor;
    -webkit-mask: url('../assets/icon/Notebook.svg') center / contain no-repeat;
    mask: url('../assets/icon/Notebook.svg') center / contain no-repeat;
}
.story-icon:active { transform: scale(0.9); }
.story-icon:focus { outline: none; }
.story-icon:focus-visible { box-shadow: 0 0 0 4px rgba(247, 248, 241, 0.6); }
.story-icon.fresh { animation: story-call 2.4s ease-in-out infinite alternate; }
/* what flies into it, taken in with a little pulse; and, until it has been opened once, its call (as the seed's) */
.story-icon.got { animation: story-got 1.6s ease-out; }
.story-icon.got span { animation: story-got-icon 1.6s ease-out; }
.story-icon.got::before { animation: note-ring 1.1s ease-out 2; }
.story-icon.got::after { animation: note-ring 1.1s ease-out 0.35s 2; }
@keyframes story-got {
    0% { transform: scale(1); }
    22% { transform: scale(1.28); box-shadow: 0 0 44px 14px rgba(255, 240, 200, 0.95); background-color: rgba(255, 244, 214, 0.35); }
    60% { transform: scale(1.04); box-shadow: 0 0 26px 6px rgba(255, 240, 200, 0.6); }
    100% { transform: scale(1); }
}
@keyframes story-got-icon {
    0%, 100% { filter: none; }
    22% { filter: drop-shadow(0 0 8px rgba(255, 250, 230, 1)); }
}
.story-icon::before,
.story-icon::after {
    content: '';
    position: absolute;
    inset: -1px;
    border-radius: 50%;
    border: 2px solid rgba(255, 244, 214, 0.9);
    opacity: 0;
    pointer-events: none;
}
.story-icon.hint { animation: note-call 2.2s ease-in-out 2; }
.story-icon.hint::before { animation: note-ring 2.2s ease-out 2; }
/* (the seed's call, lotus-call and lotus-ring, again here: keyframes in the scoped style are renamed by Vue, so this
   style cannot use them) */
@keyframes note-call {
    0%, 100% { transform: scale(1); box-shadow: 0 4px 24px rgba(20, 50, 70, 0.18); }
    35% { transform: scale(1.1); box-shadow: 0 0 36px 8px rgba(255, 240, 200, 0.8); }
    60% { transform: scale(1.02); }
}
@keyframes note-ring {
    0%, 20% { transform: scale(1); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: scale(1.9); opacity: 0; }
}
@keyframes story-call {
    from { box-shadow: 0 0 6px 0 rgba(255, 240, 200, 0.3); }
    to { box-shadow: 0 0 24px 6px rgba(255, 240, 200, 0.8); }
}
/* a page turned comes in from the side it was turned to */
.story-card.from-right { animation: page-from-right 320ms ease-out; }
.story-card.from-left { animation: page-from-left 320ms ease-out; }
@keyframes page-from-right { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; } }
@keyframes page-from-left { from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .story-card.from-right, .story-card.from-left { animation: none; } }
/* the story's page: over the dimmed world, a card of frosted cream with the story in paragraphs, written by hand;
   what is still hidden, dark bars the length of its words; what was found since it was last seen is painted in */
.story {
    position: absolute;
    inset: 0;
    z-index: 20;
    touch-action: pan-y;          /* (a finger across turns the page; up and down still scrolls the herbarium) */
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: calc(84px + env(safe-area-inset-top, 0px)) 16px calc(24px + env(safe-area-inset-bottom, 0px));
    background: rgba(10, 26, 40, 0.62);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    cursor: pointer;
}
.story-card {
    width: 100%;
    max-width: 560px;
    max-height: 100%;
    min-height: 0;
    overflow-y: auto;
    padding: 6px 10px 12px;
    -webkit-user-select: text;
    user-select: text;
}
/* the two pages' names, written in the sky: the one open in cream with a glow, as the app's icons, the other faint */
.story-tabs {
    display: flex;
    gap: clamp(10px, 3.4vw, 26px);
    margin: 0 0 14px;
}
.story-tabs button {
    height: auto;
    padding: 2px 4px;
    margin: 0;
    border: none;
    border-radius: 0;
    background: none;
    box-shadow: none;
    font-family: Caveat, cursive;
    font-weight: 500;
    font-size: clamp(24px, 6.8vw, 34px);
    line-height: 1.1;
    color: rgba(247, 248, 241, 0.45);
    cursor: pointer;
    transition: color 300ms ease-out, text-shadow 300ms ease-out;
}
.story-tabs button.on {
    color: #F7F8F1;
    text-shadow: 0 0 14px rgba(255, 240, 200, 0.85), 0 0 4px rgba(255, 244, 214, 0.6), 0 2px 3px rgba(20, 51, 72, 0.45);
}
.story-tabs button:focus { outline: none; }
.story-tabs button:focus-visible { text-shadow: 0 0 10px rgba(255, 111, 97, 0.9); }
.story-text {
    margin: 0 0 0.7em;
    color: #F7F8F1;
    font-family: Caveat, cursive;
    font-size: 23px;
    line-height: 1.5;
    text-shadow: 0 0 12px rgba(255, 240, 200, 0.4);
}
/* what is still hidden: a line of faint stars the length of its words, breathing softly */
.frag.locked {
    color: transparent;
    background-image: radial-gradient(circle, rgba(255, 244, 214, 0.6) 0 1.2px, transparent 1.8px);
    background-size: 12px 100%;
    background-repeat: repeat-x;
    background-position: 0 58%;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
    -webkit-user-select: none;
    user-select: none;
    animation: frag-breathe 3.6s ease-in-out infinite alternate;
}
.frag.locked:nth-child(3n) { animation-delay: -1.2s; }
.frag.locked:nth-child(3n + 1) { animation-delay: -2.4s; }
@keyframes frag-breathe { from { opacity: 0.55; } to { opacity: 1; } }
/* found since it was last seen: its stars light up warm and give way to the words, which come into focus */
.frag.fresh {
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
    background-size: 12px 100%;
    background-repeat: repeat-x;
    background-position: 0 58%;
    animation: frag-appear 2s ease-out both;
}
@keyframes frag-appear {
    0% { color: transparent; text-shadow: none; background-image: radial-gradient(circle, rgba(255, 244, 214, 0.6) 0 1.2px, transparent 1.8px); }
    25% { color: transparent; text-shadow: 0 0 16px rgba(255, 210, 130, 1); background-image: radial-gradient(circle, rgba(255, 210, 130, 0.95) 0 1.7px, transparent 2.3px); }
    26% { background-image: none; }
    60% { color: transparent; text-shadow: 0 0 6px rgba(255, 244, 214, 0.8); background-image: none; }
    100% { color: #F7F8F1; text-shadow: 0 0 12px rgba(255, 240, 200, 0.4); background-image: none; }
}
/* the herbarium: every plant as a dark silhouette with a faint light round it; planted once, in its colours with its name */
.herbarium {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px 12px;
}
.herbarium li {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
}
/* each drawing no bigger than its own pixels allow (fitHerb: at most its own size over 1.5, in CSS px), so the small ones
   (Metta's lantern, Upekkha's mushrooms are under 110 px) are not blown up and blurred; standing on one line */
.herbarium .pic {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    height: 84px;
}
.herbarium img {
    display: block;
    width: auto;
    height: auto;
    max-width: min(120px, 100%);
    max-height: 84px;
    filter: brightness(0) opacity(0.5) drop-shadow(0 0 1px rgba(247, 248, 241, 0.45));
    -webkit-user-drag: none;
}
.herbarium li.known img { filter: drop-shadow(0 0 10px rgba(255, 240, 200, 0.35)); }
.herbarium li { cursor: pointer; -webkit-tap-highlight-color: transparent; }
/* the drawing and what is drawn over it (the fern's little light), wiggling together from its foot */
.herbarium .plant {
    position: relative;
    display: block;
    max-width: 100%;
    transform-origin: 50% 100%;
}
.herbarium .plant.sing { animation: herb-tremble 0.5s ease-out; }
.herbarium li.known .plant.sing { animation: herb-wiggle 1.1s ease-out; }
.herbarium li.known .plant.sing img { animation: herb-glow 1.1s ease-out; }
@keyframes herb-wiggle {
    0% { transform: none; }
    12% { transform: rotate(-7deg) scale(1.06, 0.94); }
    28% { transform: rotate(5deg) scale(0.97, 1.05); }
    44% { transform: rotate(-3deg) scale(1.02, 0.98); }
    62% { transform: rotate(1.5deg); }
    100% { transform: none; }
}
@keyframes herb-tremble { 0%, 100% { transform: none; } 25% { transform: rotate(-2deg); } 60% { transform: rotate(1.5deg); } }
@keyframes herb-glow {
    0%, 100% { filter: drop-shadow(0 0 10px rgba(255, 240, 200, 0.35)); }
    20% { filter: drop-shadow(0 0 16px rgba(255, 236, 170, 0.95)); }
}
/* Transformación's fern holds a little light over its crown, as in the garden (FERN_LIGHT in sidWorld.js) */
.herbarium .light {
    position: absolute;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: rgba(var(--rgb), 0.95);
    box-shadow: 0 0 6px 3px rgba(var(--rgb), 0.55), 0 0 16px 8px rgba(var(--rgb), 0.25);
    animation: herb-light 4s ease-in-out infinite;
}
.herbarium li:not(.known) .light { opacity: 0.25; box-shadow: none; animation: none; }
@keyframes herb-light { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
.herbarium .name {
    min-height: 1.3em;
    font-family: Caveat, cursive;
    font-style: italic;            /* (its Latin name, as on a herbarium's label) */
    font-size: 21px;
    line-height: 1.2;
    text-align: center;
    color: #F7F8F1;
    text-shadow: 0 0 10px rgba(255, 240, 200, 0.4);
}
.herbarium li:not(.known) .name {
    width: 60%;
    background-image: radial-gradient(circle, rgba(255, 244, 214, 0.5) 0 1.2px, transparent 1.8px);
    background-size: 12px 100%;
    background-repeat: repeat-x;
    background-position: center 58%;
}
.herbarium li.fresh img { animation: herb-appear 1.8s ease-out both; animation-delay: inherit; }
.herbarium li.fresh .name { animation: herb-name 1.8s ease-out both; animation-delay: inherit; }
@keyframes herb-appear {
    0% { filter: brightness(0) opacity(0.5) drop-shadow(0 0 1px rgba(247, 248, 241, 0.45)); }
    35% { filter: brightness(0) invert(0.9) sepia(1) saturate(3) opacity(0.9) drop-shadow(0 0 14px rgba(255, 210, 130, 1)); }
    100% { filter: drop-shadow(0 0 10px rgba(255, 240, 200, 0.35)); }
}
@keyframes herb-name { 0%, 40% { opacity: 0; } 100% { opacity: 1; } }
/* the score: the seven notes rising as a scale, each a being in its colour; not met yet, its atom (one language with the
   overture, a being met in the world and the chord of a place: an atom is a note not met yet, a being a note met) */
.score .scale {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(var(--n, 7), 1fr);
    padding-bottom: calc(min(var(--up, 0), 3) * 6px);     /* (an octave up, the scale is written a step higher) */
    align-items: end;
}
.score .scale li {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding-bottom: calc(var(--i) * 7px);       /* (rising, as a scale) */
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}
.score .figure {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    width: 100%;
    height: 58px;
    transform-origin: 50% 100%;
}
.score .line {
    position: relative;
    display: block;
    width: min(95%, calc(56px * var(--a)));
    aspect-ratio: var(--a);
    filter: drop-shadow(0 0 6px color-mix(in srgb, var(--c) 55%, transparent));
}
.score .line .part {
    position: absolute;
    background: var(--c);
    -webkit-mask: var(--line) center / 100% 100% no-repeat;
    mask: var(--line) center / 100% 100% no-repeat;
}
.score .line.sid { width: auto; height: 56px; aspect-ratio: auto; }
.score li:not(.known) .figure .line { display: none; }
.score .figure { position: relative; }
.score .atom {
    position: absolute;
    left: 50%;
    bottom: 10px;
    width: 34px;
    height: 34px;
    transform: translateX(-50%);
    opacity: 0.75;
    filter: drop-shadow(0 0 5px color-mix(in srgb, var(--c) 60%, transparent));
}
.score .atom::before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
    border-radius: 50%;
    background: radial-gradient(circle, #FFF8E6 0 30%, var(--c) 70%);
}
.score .atom i {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 1.5px dotted var(--c);
    transform: rotate(var(--r)) scaleY(0.36);
    animation: atom-turn var(--t) linear infinite;
}
.score .atom i:nth-child(1) { --r: 0deg; --t: 7s; }
.score .atom i:nth-child(2) { --r: 60deg; --t: 9s; inset: 4px; }
.score .atom i:nth-child(3) { --r: 120deg; --t: 11s; inset: 8px; }
@keyframes atom-turn { to { transform: rotate(calc(var(--r) + 360deg)) scaleY(0.36); } }
@media (prefers-reduced-motion: reduce) { .score .atom i { animation: none; } }
.score .dot {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: radial-gradient(circle, #FFF8E6 0 25%, var(--c) 62%);
    box-shadow: 0 0 10px 3px color-mix(in srgb, var(--c) 60%, transparent);
}
.score li:not(.known) .dot { background: color-mix(in srgb, var(--c) 45%, rgba(255, 244, 214, 0.4)); box-shadow: none; transform: scale(0.45); animation: frag-breathe 3.6s ease-in-out infinite alternate; }
.score li.on .dot { box-shadow: 0 0 14px 6px color-mix(in srgb, var(--c) 85%, transparent), 0 0 30px 10px color-mix(in srgb, var(--c) 30%, transparent); }
.score .note {
    font-family: Caveat, cursive;
    font-size: 21px;
    line-height: 1;
    color: #F7F8F1;
    text-shadow: 0 0 10px color-mix(in srgb, var(--c) 70%, transparent);
}
.score li:not(.known) .note { opacity: 0.35; text-shadow: none; }
/* the note of this octave: a small ring under it, lit once its world's chord has been heard */
.score .sounded {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 1px solid color-mix(in srgb, var(--c) 55%, transparent);
    opacity: 0.6;
}
.score li.heard .sounded { background: var(--c); border-color: var(--c); opacity: 1; box-shadow: 0 0 8px 2px color-mix(in srgb, var(--c) 70%, transparent); }
.score li.high { cursor: default; }
.score li.high .dot { transform: scale(0.45); animation: frag-breathe 3.6s ease-in-out infinite alternate; }
.score li.high .note, .score li.high .sounded { animation: frag-breathe 3.6s ease-in-out infinite alternate; }
.score .figure.sing { animation: herb-tremble 0.5s ease-out; }
.score li.known .figure.sing { animation: herb-wiggle 1.1s ease-out; }
.score li.fresh .figure, .score li.fresh .dot { animation: score-appear 1.8s ease-out both; animation-delay: inherit; }
@keyframes score-appear {
    0% { opacity: 0; filter: drop-shadow(0 0 0 rgba(255, 210, 130, 0)); }
    35% { opacity: 1; filter: drop-shadow(0 0 16px rgba(255, 210, 130, 1)); }
    100% { opacity: 1; filter: none; }
}
.score .being {
    margin: 16px 0 6px;
    text-align: center;
    font-family: Caveat, cursive;
    color: #F7F8F1;
}
.score .being .who { margin: 0; font-size: 26px; line-height: 1.2; text-shadow: 0 0 12px color-mix(in srgb, var(--c) 75%, transparent); }
.score .being .motto { margin: 2px 0 0; font-size: 22px; line-height: 1.3; font-style: italic; text-shadow: 0 0 12px rgba(255, 240, 200, 0.4); }
.score .chords {
    list-style: none;
    margin: 18px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.score .chords li {
    padding: 10px 12px;
    border-radius: 14px;
    background: rgba(247, 248, 241, 0.06);
    box-shadow: inset 0 0 0 1px rgba(247, 248, 241, 0.12);
    font-family: Caveat, cursive;
    color: #F7F8F1;
    text-align: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
}
.score .chords li.fresh { animation: chord-appear 1.8s ease-out both; }
@keyframes chord-appear {
    0% { opacity: 0; box-shadow: inset 0 0 0 1px rgba(255, 210, 130, 0); }
    35% { opacity: 1; box-shadow: inset 0 0 0 1px rgba(255, 210, 130, 0.9), 0 0 18px rgba(255, 210, 130, 0.6); }
    100% { opacity: 1; box-shadow: inset 0 0 0 1px rgba(247, 248, 241, 0.12); }
}
.score .chords p, .score .being p { margin: 0; font-family: Caveat, cursive; }
.score .chord-name { font-size: 24px; line-height: 1.2; text-shadow: 0 0 12px rgba(255, 240, 200, 0.4); }
.score .card-name { opacity: 0.75; }
.score .chord-notes { display: flex; justify-content: center; gap: 14px; margin: 4px 0 2px !important; font-size: 24px; }
/* (brighter by mixing in white, not with a filter: Safari cut a filter's glow, and the letters' slant, to the letter's
   own box, so each note showed in a dark square) */
.score .chord-notes span { display: inline-block; padding: 0 0.12em; color: color-mix(in srgb, var(--c) 85%, white); text-shadow: 0 0 10px color-mix(in srgb, var(--c) 60%, transparent); }
.score .chord-notes.sing span { animation: chord-note 0.9s ease-out both; animation-delay: calc(var(--k) * 0.26s); }
@keyframes chord-note { 0%, 100% { transform: none; } 30% { transform: translateY(-5px) scale(1.25); text-shadow: 0 0 16px var(--c); } }
.score .chord-say { font-size: 20px; line-height: 1.3; opacity: 0.9; }
.score .chord-lines { margin-top: 8px; }
.score .chord-lines p { font-size: 19px; line-height: 1.3; color: var(--c, #F7F8F1); text-shadow: 0 0 10px color-mix(in srgb, var(--c, #FFE6B0) 45%, transparent); animation: chord-line 0.7s ease-out both; animation-delay: calc(var(--k) * 0.26s); }
.score .chord-lines .chord-end { margin-top: 6px; font-style: italic; color: #F7F8F1; }
@keyframes chord-line { from { opacity: 0; filter: blur(4px); transform: translateY(4px); } to { opacity: 1; filter: none; transform: none; } }
.score .story-count span.on { background: var(--c); box-shadow: 0 0 6px var(--c); }
.story-total {
    margin: 16px 0 2px;
    text-align: center;
    font-family: Caveat, cursive;
    font-size: 22px;
    color: rgba(247, 248, 241, 0.85);
    text-shadow: 0 0 10px rgba(255, 240, 200, 0.35);
}
.score-say {
    margin: 0 0 6px;
    text-align: center;
    font-family: Caveat, cursive;
    font-size: 22px;
    line-height: 1.25;
    color: #F7F8F1;
    text-shadow: 0 0 12px rgba(255, 240, 200, 0.4);
}
.story-count {
    display: flex;
    justify-content: center;
    gap: 7px;
    margin: 18px 0 2px;
}
.story-count span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1.2px rgba(247, 248, 241, 0.5);
}
.story-count span.on { background: #F7F8F1; box-shadow: 0 0 6px rgba(255, 240, 200, 0.8); }
@media (prefers-reduced-motion: reduce) {
    .score li .figure, .score li .dot, .score .chords li, .score .chord-notes span, .score .chord-lines p { animation: none !important; }
    .frag.fresh, .frag.locked, .herbarium li.fresh img, .herbarium li.fresh .name, .herbarium .plant.sing, .herbarium .plant.sing img, .herbarium .light { animation: none !important; }
    .story-icon.fresh { animation: none; box-shadow: 0 0 18px 4px rgba(255, 240, 200, 0.7); }
    .story-icon.got, .story-icon.got span, .story-icon.got::before, .story-icon.got::after, .story-icon.hint, .story-icon.hint::before { animation: none; }
}
/* The app's header over his light sky: its cream icons in the ink of his line (the header is teleported into <body>,
   so this is not scoped; body.lab-page only while the lab is open) */
body.lab-page header .navContainer button,
body.lab-page header #soundButton,
body.lab-page header #menuButton {
    filter: brightness(0) opacity(0.78);
}
body.lab-page header #menuButton.active,
body.lab-page header #soundButton.active { filter: drop-shadow(0px 2px 3px rgba(20, 51, 72, 0.56)); }
/* the sound and menu buttons stay over the open menu, so it can be closed (elsewhere their drop shadow, a filter, puts
   them over it; here, without it while the menu is open or by night, they would be left under it) */
body.lab-page header .navContainer.right { position: relative; z-index: 1; }
/* with the notebook open its left corner shows no icon (the way back would leave the world, the labyrinth confused),
   but a touch there closes it and goes back into the world (an unseen `hasWorld`), as a touch round it or Escape */
body.lab-page header .navContainer:not(.right) { transition: opacity 250ms ease-out; }
body.lab-page.lab-story header .navContainer:not(.right) { opacity: 0; }
/* by night (and in Celebración's clearing) the icons stay cream, over the dark sky */
body.lab-page.lab-edge header .navContainer button:first-child,
body.lab-page.lab-night header .navContainer button,
body.lab-page.lab-night header #soundButton,
body.lab-page.lab-night header #menuButton,
body.lab-page.lab-story header .navContainer button,
body.lab-page.lab-story header #soundButton,
body.lab-page.lab-story header #menuButton,
body.lab-page.lab-portal header .navContainer button,
body.lab-page.lab-portal header #soundButton,
body.lab-page.lab-portal header #menuButton { filter: none; }
</style>
