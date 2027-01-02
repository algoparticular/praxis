// The world round Sid in the puppet lab (/sid): the little ticks of grass, a stipple and the streaks of the ground
// drawn in code with a pen of ink, and her drawn pieces (originales/arbol, made into src/lab/arbol by
// scripts/convert-lab-arbol.mjs: each piece's line, and what is inside it, painted in code): ferns (the big one with
// the sprout that grows out of its middle and curls up into a bead, as she drew them), pebbles and a stack of them,
// each on the ground, spread over the world, and her tree ahead of him on his way (TREE); and plants, stones and
// mushrooms cut out of the cards' scenes the same way (src/lab/suelo, by scripts/convert-lab-suelo.mjs): Ciclos's fans
// and tufts of grass, Upekkha's mushrooms and crystals, Metta's little glowing plants, Celebración's mushrooms,
// Paciencia's curls of grass and its pine cone, Gratitud's palms and plants, Transformación's stones. It is endless, across and into the distance: it is made a patch at a time from where it is (the same
// place is always the same), and only what is on the screen is drawn. Everything starts in ink and takes its colour
// (one of the seven of the chakras) as he walks by it, and all round him when he sits in lotus (a wave goes out of
// him); what has taken its colour keeps it. The palette, the clouds and the day are Ciclos's (CICLOS below): the ink of its
// line, its white Sid, its yellow sky, its hills that go from dry to green, and its white clouds (its own atlas,
// public/assets/ciclos/clouds.webp, with the boxes in ciclosScene.json). Day and night come and go as in the card: the
// yellow day with its red sun and its stippled corona, the teal night with its stars and its moon (moon.webp and its
// stipple), each rising from under the horizon, crossing the sky and setting under it again; the ground is the card's
// hills: green with yellow streaks by day, yellow with mustard-brown ones by night. The starry night itself is the
// cards' own sky (useStarField.js), behind the yellow, which clears as night comes. While he meditates the world's time all but stops.
import ciclos from '../composables/ciclosScene.json';
import { decodeCloud, sampleCloud } from '../composables/stippleCloud.js';
import arbol from './arbol/arbol.json';
import suelo from './suelo/suelo.json';
import anima from './anima/anima.json';
import { walkPose, bend, DEG, drawLotus } from './sid/rig.js';
import { BEAT, createPulse, turnOf } from '../audio/pulse.js';
import { SEED_OUTLINE, SEED_SEAM, SEED_GERM } from './seedShape.js';
import { HERBARIUM } from './herbarium.js';
import labIcon from '../assets/icon/Lab.svg?raw';

// Her pieces, and the plants, stones and mushrooms cut out of the cards' scenes (src/lab/suelo, made by
// scripts/convert-lab-suelo.mjs): the line and what is inside it, as pictures (tinted in code)
// and Juan's own (src/lab/anima, by scripts/convert-lab-anima.mjs: the Samas, the kitten, the stones and three plants)
const URLS = import.meta.glob(['./arbol/*.webp', './suelo/*.webp', './anima/*.webp'], { eager: true, query: '?url', import: 'default' });
// (the address of one of the pieces' pictures, in its own colours where it has them: for the herbarium's page)
export const pieceUrl = (name) => URLS[`./suelo/${name}-colour.webp`] ?? URLS[`./anima/${name}-colour.webp`] ?? URLS[`./suelo/${name}.webp`];
// (its line alone, the drawing's strokes as transparency: the notebook's score and the overture draw it in a being's colour)
export const lineUrl = (name) => URLS[`./anima/${name}.webp`] ?? URLS[`./suelo/${name}.webp`];
const PICTURES = {};
if (typeof Image !== 'undefined') {
    for (const [file, url] of Object.entries(URLS)) {
        const name = file.split('/').pop().replace('.webp', '');
        PICTURES[name] = Object.assign(new Image(), { src: url });
    }
}
const ready = (img) => img?.complete && img.naturalWidth > 0;
// A picture out of focus, made once (Vipassana's far cells): blurred where the browser can, else as it is
const BLURRED = new Map();
function blurred(name) {
    if (BLURRED.has(name)) return BLURRED.get(name);
    const img = PICTURES[`${name}-colour`];
    if (!ready(img)) return null;
    const pad = 24, c = document.createElement('canvas');
    c.width = img.naturalWidth + pad * 2; c.height = img.naturalHeight + pad * 2;
    const g = c.getContext('2d');
    g.filter = 'blur(10px)'; g.drawImage(img, pad, pad);
    BLURRED.set(name, c);
    return c;
}
// Sizes and places are in units of 0.4 of her drawing, whatever size the pictures were made at (arbol.scale)
const UNIT = 0.4 / arbol.scale;
// every piece, hers and the scenes' (each of these with its own unit: how many units of the world a pixel of it is)
const PIECES = { ...arbol.pieces, ...suelo.pieces, ...anima.pieces };
const boxOf = (name) => PIECES[name].box.map((v) => v * (PIECES[name].unit ?? UNIT));
// A picture in one colour (its transparency kept), made once per colour and per size (colour null: the picture as it
// is, only made smaller). Far away a piece shows many times smaller than its picture, and reading the whole of it every
// frame was most of what the world cost a phone (measured December 2026, walking on a phone-sized screen: 19 to 25
// megapixels of pictures read a frame to paint 1.2 of the screen); so each is also kept at a half, a quarter... of its
// size, and the smallest still sharper than it shows (LEVEL_ROOM) is drawn. Its colour is rounded (TINT_STEP): crossing
// from one zone to the next the ink blends, and a new picture for each little step of it made some 50 canvases a second.
// What is kept is held to a budget of pixels (TINT_BUDGET, some 100 MB), not to a count of pictures.
const TINTS = new Map();
const TINT_STEP = 24;
const LEVEL_ROOM = 1.3;
const LEVELS = 4;
const TINT_BUDGET = 24e6;
let tintPx = 0;
const roundColour = (colour) => colour.replace(/\d+/g, (v) => Math.min(255, Math.round(v / TINT_STEP) * TINT_STEP));
// (px: how wide it shows on the screen, in the canvas's own pixels)
function tint(name, colour, px = Infinity) {
    const img = PICTURES[name];
    if (!ready(img)) return null;
    let level = 0;
    while (level < LEVELS && img.naturalWidth / 2 ** (level + 1) >= px * LEVEL_ROOM) level += 1;
    return tintAt(name, colour && roundColour(colour), level);
}
function tintAt(name, colour, level) {
    const key = `${name}|${colour}|${level}`;
    const kept = TINTS.get(key);
    if (kept) return kept;
    if (!colour && level === 0) return PICTURES[name];   // (the picture itself, as it is)
    if (tintPx > TINT_BUDGET) { TINTS.clear(); tintPx = 0; }
    const img = PICTURES[name];
    // (the sizes are made once, without colour, each from the one twice as big, so a small one keeps its fine line
    // instead of breaking it up; a colour is then laid only on the size that is drawn)
    const from = colour ? tintAt(name, null, level) : tintAt(name, null, level - 1);
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth / 2 ** level));
    c.height = Math.max(1, Math.round(img.naturalHeight / 2 ** level));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(from, 0, 0, c.width, c.height);
    if (colour) {
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height);
    }
    TINTS.set(key, c);
    tintPx += c.width * c.height;
    return c;
}
// Her tree: where it stands in his world (x, depth), how big, and where its foot is in her drawing (scaled): the foot of
// the little mushrooms in the middle, between its roots, which sit on the ground (its roots spread over it, towards us)
// (scale: 2.5 times as tall as Sid, from the foot of its mushrooms to the top of its crown, 1332 px of the drawing
// against his 708; its line, about 11 px in the drawing, is then about 14, as his own outline)
export const TREE = { x: 2000, d: 420, behind: 25, scale: 1.33, foot: { x: 640, y: 1358 } };
// The pieces spread over the world, how often each comes, what colour it takes, and whether it sways. The sprout is not
// one of them: it is part of the big fern (it grows out of its middle), so a big fern carries it where she drew it
// (WITH), with a colour of its own and swaying a little more than the fronds: most carry one, some two (the second
// curling and leaning the other way, a little shorter, so their beads stand apart) and a few none. foot: where its stem meets the fern, across its picture (px)
const WITH = { fern: { name: 'sprout', sway: 0.5, foot: 146 } };
// Her pieces go everywhere, taking the colours of the zone they are in; each zone adds its card's own (`own` in ZONES,
// names: one of them, at random), and Ciclos its tufts of grass (GRASS)
const SCATTER = [
    { name: 'fern', weight: 3, sway: 0.5, colour: 'green' }, { name: 'fernSmall', weight: 3, sway: 0.6, colour: 'green' },
    { name: 'fernLow', weight: 3, sway: 0.5, colour: 'green' },
    { name: 'pebble', weight: 2 }, { name: 'pebbles', weight: 2 }, { name: 'pebbleGrass', weight: 2 },
    { name: 'pebbleFlat', weight: 2 }, { name: 'cairn', weight: 1 },
    // (Juan's stones: a cairn on two big stones, with grass, one more kind among hers)
    { name: 'anStones', weight: 2 },
];
const GRASS = ['grass0', 'grass1', 'grass2', 'grass3', 'grass4', 'grass5', 'grass6'];

// The big stones stand in his way (he walks round them; the small ones he steps over), and the tall plants are drawn
// faint when they are just in front of him (the low ones, and the grass, hide his feet as he walks through them)
// How each character round a place moves once it is alive, as in its card's scene: Metta's beings rock, nod, doze, sway
// arm in arm, hum, the fox sniffs and the kitten hops; round Celebración's fire they all dance to one beat (swaying,
// bouncing, jumping, clapping)
const WAYS = {
    metta0: 'rock', metta1: 'nod', metta2: 'doze', metta3: 'pair', metta4: 'pair', metta5: 'hum', mettaFox: 'sniff', mettaKitten: 'hop',
    fire_samaLeft: 'sway', fire_samaRight: 'sway', fire_seated: 'clap', fire_foxLeft: 'jump', fire_foxRight: 'bounce',
    fire_catBack: 'jump', fire_catFront: 'bounce', fire_trio: 'bounce', fire_hairy: 'jump', fire_pink: 'bounce',
    trSmall: 'nod', trElder: 'rock',
};
// the characters whose eyes are their own pieces (the rest have them in their picture)
const EYES = {
    metta0: 'eyes_metta0', metta1: 'eyes_metta1', metta2: 'eyes_metta2', metta3: 'eyes_metta3', metta4: 'eyes_metta4', metta5: 'eyes_metta5',
    fire_samaLeft: 'eyes_fire_samaLeft', trSmall: 'eyes_trSmall',
};
// the characters drawn further back than their feet say (as items: their place on the ground stays): Celebración's
// left fox stands at the feet of the being on the left and its feet are a touch lower, but it goes behind him
const BACK = { fire_foxLeft: 30 };
// what lets go of glowing spores by night (they rise from its caps and fade)
const SPORES = new Set(['shrooms', 'shroom', 'grove', 'mushrooms', 'caps', ...Array.from({ length: 12 }, (_, i) => `hgClump${i}`), 'bloom0', 'bloom1', 'bloom2', 'bloom3', 'bloom4',
    'pondFern', 'pondTuft0', 'pondTuft1', 'pondTuft2', 'pondSprout', 'pondShrooms']);
const BLOCKS = new Set(['pebbleGrass', 'pebbleFlat', 'cairn', 'grove', 'stack', 'trRocks', 'trCairn', 'anStones']);
// The stones with a stack of little stones on top (hers, Juan's and Transformación's) catch the eye: seen often and close
// together they repeat. At most one in a stretch, and only in one stretch of three across and one of two into the
// distance (STACK_EVERY), so two are always some 1500 apart; anywhere else a plain stone of hers stands in its place
// (picked by its number, not by the stretch's dice, so the rest of the stretch is as it always was)
const STACKS = new Set(['cairn', 'anStones', 'trCairn']);
const STACK_EVERY = [3, 2];
const PLAIN = ['pebble', 'pebbles', 'pebbleGrass', 'pebbleFlat'];
const TALL = new Set(['fern', 'fernSmall', 'cairn', 'grove', 'grPalm', 'anTree', 'anPalm']);
// Hogar's own mushrooms, those of its cell's crown: clumps cut out of it and stood upright, only whole mushrooms, coming
// straight out of the ground (convert-lab-suelo.mjs, `whole`); the first three with a big one, the rest smaller
const HG_CLUMPS = Array.from({ length: 12 }, (_, i) => `hgClump${i}`);
const CURLS = ['pacCurl0', 'pacCurl1', 'pacCurl2', 'pacCurl3', 'pacCurl4', 'pacCurl5', 'pacCurl6'];
// Seeds: now and then one lies on the ground (SEED_CHANCE of the stretches), of the card of the zone where it lies; he
// picks it up as he walks over it, and sitting in lotus away from the places he plants one in front of him. What it
// grows into is a plant of its card's scene (SEED_PLANTS: the name, its size grown, how it sways), in its card's own
// colours wherever it is planted; it grows a step when he comes back to it after going away, once a visit (SEED_GROWTH:
// how big it starts, each step, and the most it grows; the steps are kept on the phone with it, `steps`). The most is
// 1.4, or more for a plant whose picture has the pixels to be drawn bigger and stay sharp (`mostOf`).
// Seeds are few on the ground (most are won: the page gives the seed of a place's card when its rulito is born, and
// now and then a spore of light flies by on the wind, SPORE_EVERY, which he catches walking under it, SPORE_PICK).
// Transformación's seeds grow the young fern that comes out of its great seed (its tree's crown and the first of its
// stem, with its little light). A seed of light grows any card's plant. The page can say which of them (`names`): those
// whose kind has not been planted yet, so the herbarium is filled without repeats
const SEED_CHANCE = 0.012, SEED_PICK = 130, SEED_SPROUT = 5;     // (how near he picks it up; seconds it takes to sprout)
const SEED_ROOM = 300;     // (how far round the first seed no place may be sat at)
const SEED_GROWTH = { start: 0.6, step: 0.12, most: 1.4, top: 2 };
const SEED_BACK = { near: 320, away: 900 };     // (how near counts as coming back to it, and how far as having gone away)
const SEED_GREW = 1.6;                          // (seconds a step of growing takes)
// It also grows while nobody is there: a step for each whole day (of real time, on the phone's clock) since it was
// planted (`born`, ms; `days`: the days it has already grown by), counted as the world opens and every minute while
// it is open (December 2026: the world as a reflection of the person's own; a plant kept from before is counted from now)
const SEED_DAY = 24 * 3600 * 1000;
// The sun of the world comes up and sets at these hours of the person's own day (fixed all year; see `clock` in createWorld)
const SUN = { rise: 6.5, set: 19.5 };
// The moon and the sun are seen bigger near the horizon, as they are to the eye, and smallest at the top of their way:
// so many times more as they rise and set (LOW). MOON: how much bigger the moon is than its drawing in Ciclos's sky
// (the strip of sky is low, and it got lost in it)
const LOW = 0.45, MOON = 1.8;
// (look, 0..1: the camera looking up. The sky is much taller then, and they with it, so this goes away as it looks up:
// a moon that big would take the constellation's place)
const sizeAt = (t, look, most = 1) => 1 + (most * (1 + LOW * (1 - Math.sin(Math.PI * t))) - 1) * (1 - look);
// (`/sid?hora=22` opens the world at that hour of the day instead of the phone's, to try the night by day; it goes on from there)
const HOUR_OFFSET = (() => {
    const h = typeof window !== 'undefined' ? Number.parseFloat(new URLSearchParams(window.location.search).get('hora')) : NaN;
    if (!Number.isFinite(h)) return 0;
    const now = new Date();
    return (h - now.getHours() - now.getMinutes() / 60) * 3600 * 1000;
})();
// What he planted answers him: a touch makes it wiggle (and the page strums the chord of its world), and sitting in
// lotus by it (SEED_TEND, as near as he plants) it grows a step, once a visit (besides growing when he comes back);
// after that, or grown all it grows, it dances (seconds of each)
const SEED_TEND = 260, SEED_WIGGLE = 0.9, SEED_DANCE = 4.5;
// The garden sings (as in Proteus): each plant sings its note once as he passes near it (SEED_SING.near), and again only
// once he has gone a little way off (SEED_SING.away); singing, it sways once and glows (SEED_SING.long s). The page plays
// the note (`onSing`; gardenNote in synth.js), and while he meditates among them it sings them in turn (`singPlant`)
const SEED_SING = { near: 210, away: 420, long: 1.3 };
// (how big it can grow: as long as each pixel of its picture covers no more than one of the screen, on a screen of
// about 0.76 of a screen's pixel to a px of his world, a phone's or a laptop's at the depth he stands; never less than
// `most`, never more than `top`. Ciclos's fans, Paciencia's curls, Upekkha's tufts and sprout, Gratitud's palm grow more)
const mostOf = (g) => {
    const k = (PIECES[g.name]?.unit ?? UNIT) * (g.scale ?? 1) * 0.76;
    return Math.max(SEED_GROWTH.most, Math.min(SEED_GROWTH.top, 1 / k));
};
const grownOf = (g, steps = g.steps) => Math.min(mostOf(g), SEED_GROWTH.start + SEED_GROWTH.step * steps);
const SPORE_FIRST = 14, SPORE_EVERY = [35, 60], SPORE_PICK = 210, SPORE_SPEED = 120;   // (s to the first, s between them, px)
const SEED_SIZE = 2.6;
// A seed of light: the one a shooting star leaves at his feet while he meditates by night (LabSid.vue). It is of no card
// (`star`): it grows any card's plant, in the night's star yellow, and by night that plant twinkles with a few stars
export const STAR_SEED = 'star', STAR_LIGHT = [252, 220, 140];
// The marks of the Bitácora (story.js): as the things of Everything hold Alan Watts's words, a little symbol floating low
// over the ground in every cell of the grid, away from its place (MARK.dx across and MARK.dd back from the place, to one
// side or the other): the labyrinth of the world's own door (Lab.svg, the icon that opens the world), made of dots of
// light, white and cream, as the world's stars are, breathing, with a faint column of light rising from it to the sky so
// it is found from afar; walking under it he finds it, a light runs through it from its
// outside to its middle and it rises and goes (the page writes the fragment and its words fly into the notebook)
// (dd: 1080 back, so walking along the front the marks of the row stand at the horizon: small and far, hardly past it)
const MARK = { line: true, size: 110, dx: 0.32, dd: 0.18, pick: 240, high: 150, alone: 6000 };
// Juan's characters, out in the world (src/lab/anima, scripts/convert-lab-anima.mjs), one of each in every cell of the
// grid, away from its place and from its mark (dx across from the place, to the other side than the mark, dd back):
// the two Samas walking together, slowly, in a figure of eight round where they live (roam: how far across and back;
// speed: of the figure, a turn every 2π / speed s), the small one close behind the big one (at its side when it stops); and the kitten on its own,
// sitting by a few of the reddish mushrooms, now and then hopping to another spot near them (hop: s between hops).
// In ink and still until he comes, then in their colours and alive (as the places' characters): they stop and turn to
// him, hop once, and the Samas say something (the page writes it over them, SAMAS in thoughts.js)
const CRITTERS = {
    samas: { dx: -0.3, dd: -0.12, roam: [300, 120], stop: 650 },
    cat: { dx: 0.12, dd: -0.3, roam: [150, 60], hop: [7, 13], stop: 500 },
    // Vulpes, the fox, trotting about near where he lives, sniffing, now and then off to another spot (wander: s
    // between his trots), and Aura, the jellyfish, floating over the grass on a slow loop (speed, as the Samas')
    fox: { dx: -0.12, dd: 0.3, roam: [260, 120], wander: [4, 9], stop: 550 },
    aura: { dx: 0.24, dd: 0.36, roam: [230, 140], speed: 0.16, stop: 600 },
    // Huit, the bird (5/12/2026): half flying, as Aura floats: low over the grass on a loop (speed, as hers, a little
    // quicker), fluttering, and now and then dropping to the grass to peck
    huit: { dx: 0.18, dd: -0.2, roam: [240, 110], speed: 0.22, stop: 500 },
};
// Each lives only in its own world, the world of its note (December 2026): the Samas in Khanti (Re), the kitten, Kätus,
// in Viriya (Mi), the fox, Vulpes, in Metta (Fa), Aura in Sacca (Sol) and the bird, Huit, in Pañña (La). Hogar's being,
// Sporá, is her tree (and every plant); Vipassana's is Particular, meditating somewhere in it (MEDITATOR). The tree and
// Particular speak too, as the others do (`speaker`): speakerNear finds them all
const HOME = { samas: 'khanti', cat: 'viriya', fox: 'metta', aura: 'sacca', huit: 'panna' };
// Particular meditating in Vipassana's world (Si, the crown): Sad, the Sid in lilac of the hide and seek (house/HideSeek.vue),
// drawn in code sitting in lotus (drawLotus in sid/rig.js), on the other side of its place than its mark, breathing, his
// eyes shut; in the zone's ink until Sid comes, then in his own lilac, the crown's (December 2026: Upekkha's Sid, cut
// out of its card, looked poor there). `k`: how big, against Sid (who is drawn at 1)
const MEDITATOR = { card: 'vipassana', name: 'sad', dx: -0.28, dd: -0.1, k: 1 };     // (as big as Sid: he is another Sid)
export const SAD = { ink: [78, 47, 122], white: [233, 221, 251] };     // (#4E2F7A, #E9DDFB: as in HideSeek.vue)
// (what each says to him as he comes near: SPEAKS in thoughts.js, by kind; the name its order goes by)
const CRITTER_NAME = { samas: 'samaBody', cat: 'catBody', fox: 'foxBody', aura: 'auraBell', huit: 'huitBody' };
const CRITTER_SEED = { samas: 5, cat: 17, fox: 23, aura: 29, huit: 37 };
// where each stands on the ground in Juan's drawing (px of the pictures: the middle of its feet, and the ground)
const FEET = { sama: 1845, samita: 2085, cat: 2430, ground: 1468, aura: 1257, auraGround: 1477, fox: 1380, foxGround: 1490, huit: 757, huitGround: 553 };
// Their eyes, drawn in code (in place of the eyes' pieces), as Sid's: where each one's are (px of Juan's drawing, from
// their pieces), how big a dot open and how wide a closed arc, and whether they start closed (the big Sama and Aura,
// as drawn). Open they blink and look about, and at him as he comes; now and then they close a while in that calm
// look of the drawing; and while he meditates beside them they close their eyes too
const EYES_AT = {
    sama: { at: [[1827, 1310], [1872, 1309]], r: 9, w: 17, calm: true },
    samita: { at: [[2080, 1356], [2097, 1356]], r: 6, w: 8 },
    cat: { at: [[2436, 1239], [2481, 1236]], r: 10, w: 13 },
    fox: { at: [[1400, 1186], [1435, 1179]], r: 9.5, w: 11 },
    aura: { at: [[1242, 1112], [1289, 1114]], r: 10, w: 20, calm: true },
    huit: { at: [[776, 377], [803, 371]], r: 7.5, w: 10 },
};
// (Aura's tentacles: where each hangs from under her bell, px of the drawing, and the fox's tail: where it leaves his body)
const TAIL = { fox: [1305, 1452] };
// The Samas' legs and arms drawn in code, as Sid's (their body, eyes, mark and staff are Juan's own pieces): thick
// strokes with round ends, as thick as he drew them, with a knee and an elbow, walking with Sid's own poses (WALK in
// sid/rig.js). In px of Juan's drawing (anima.json), from where it stands (FEET) and the ground: each leg's hip (hidden
// in the fur) and how long it is to the ground, how thick; the big one's arms: the shoulder, where the hand rests and
// how thick (the near one holds the staff, `grip`); how long a cycle of two steps is (world px)
const SAMA_LIMBS = {
    big: { hips: [-30, 18], hip: -80, leg: 80, legW: 18, cycle: 120,
        arms: { staff: { from: [-69, -163], to: [-141, -83], w: 20 }, free: { from: [70, -150], to: [158, -74], w: 17 } } },
    small: { hips: [-16, 7], hip: -60, leg: 60, legW: 15, cycle: 90 },
};
// (turns an angle towards another by at most `most`, the short way round)
const turnAngle = (from, to, most) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return from + Math.max(-most, Math.min(most, d)); };
const SAMAS_LIGHT = [244, 132, 76];         // (the sacral chakra's colour, theirs: chakraColors.js)                          // (world px a step of a Sama)
// (the labyrinth's dots, once: along the middle of the icon's line (it is drawn as an outline 2.5 of its 40 units wide:
// each point of the outline is taken half that inwards), one every MAZE_GAP; in -0.5..0.5 about its middle, each with
// how far from the middle it is, 0..1, for the light that runs in, and its own phase to twinkle)
const MAZE_GAP = 4.4, CREAM_LIGHT = [255, 246, 220];
let mazeDots = null, mazeShape = null;
function maze() {
    if (mazeDots || typeof document === 'undefined') return mazeDots;
    const d = labIcon.match(/\sd="([^"]+)"/)?.[1] ?? '';
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', d);
    const shape = new Path2D(d), test = document.createElement('canvas').getContext('2d');
    const inside = (x, y) => test.isPointInPath(shape, x, y, 'evenodd');
    const length = el.getTotalLength(), dots = [];
    for (let at = 0; at < length; at += 0.4) {
        const p = el.getPointAtLength(at), q = el.getPointAtLength(Math.min(length, at + 0.2));
        const tl = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / tl, ny = (q.x - p.x) / tl;
        let x = p.x + nx * 1.25, y = p.y + ny * 1.25;
        if (!inside(x, y)) { x = p.x - nx * 1.25; y = p.y - ny * 1.25; }
        if (!inside(x, y)) continue;
        if (dots.every(([u, v]) => Math.hypot(u - x, v - y) > MAZE_GAP)) dots.push([x, y]);
    }
    const far = Math.max(...dots.map(([x, y]) => Math.hypot(x - 20, y - 20.5)));
    mazeDots = dots.map(([x, y]) => [(x - 20) / 40, (y - 20.5) / 40, Math.hypot(x - 20, y - 20.5) / far, Math.random() * 6.3]);
    return mazeDots;
}
// the seed's shape (seedShape.js: a seed with a particle of light inside it, until the illustrator draws it)
const SEED_PATHS = typeof Path2D === 'undefined' ? null : { outline: new Path2D(SEED_OUTLINE), seam: new Path2D(SEED_SEAM) };          // (how big a seed is drawn: big enough to be seen from afar)
// (Juan's plants, drawn at Sid's own size, grow up to a little more than the size he drew them: scale 0.6 of a most
// of 2, `mostOf`, as he drew them after some nine steps, so the garden is of one size: 29/11/2026; only Transformación's
// fern is still cut out of its card, as big as its picture allows)
// (the thirteen kinds of the first seven worlds, given out to the worlds of the scale in December 2026, by what each card is
// about: herbarium.js has their names)
const SEED_PLANTS = {
    // Do, Hogar: the little tree and the mushrooms of Sporá
    hogar: [['anTree', 0.6, 0.12], ['anPondShrooms', 0.6, 0]],
    // Re, Khanti (patience): the slow ones, the curling grass and the frond
    khanti: [['anCurls', 0.6, 0.5], ['anFrond', 0.6, 0.45]],
    // Mi, Viriya: the fan of its dusk and the snake plant, its flame
    viriya: [['anSunFan', 0.6, 0.35], ['anTongue', 0.6, 0.35]],
    metta: [['anLantern', 0.6, 0.4], ['anFan', 0.6, 0.35]],
    // Sol, Sacca: the pale fan and the palm with its little light, the lookout's
    sacca: [['anTurq', 0.6, 0.4], ['anPalm', 0.6, 0.3]],
    // La, Pañña: the light flower and the reddish mushrooms of its ground
    panna: [['anLightFlower', 0.6, 0.5], ['anShrooms', 0.6, 0]],
    // Si, Vipassana: the young fern with its little light (FERN_LIGHT), and, its card having no plants of its own (its
    // scene is drawn in code), two brought from Upekkha's, the card of seeing what passes without holding on: its
    // lilac crystals and its big fern with the glowing flower on its curling stem (December 2026)
    vipassana: [['trFern', 0.75, 0.3], ['crystals', 1.4, 0], ['pondFern', 0.6, 0.25]],
};
const ANY_PLANT = Object.values(SEED_PLANTS).flat();
// the names of the plants a seed of a card can grow into (any card's, for a seed of light)
export const plantsOf = (card) => (SEED_PLANTS[card] ?? ANY_PLANT).map(([name]) => name);
// where the young fern's little light is, in its picture (its ring, as a part of its box), and its colour (the card's sun)
export const FERN_LIGHT = { x: 0.177, y: 0.155, r: 0.05, rgb: [255, 226, 133] };
// her tree's trunk on the floor: it stands a little behind its foot (its roots come forward), as wide as it looks
// Her tree stands in his way where it is drawn: its trunk (just behind its foot, as wide as it is drawn just over its
// roots, its middle a little left of the foot) and its roots, which spread wide and come forward over the floor (an
// ellipse: as wide as they are drawn, from the trunk to their tips). The tree stands far back, so there is room to
// walk in front of its roots, and behind it a little
const TRUNK = { behind: 25, r: 122, dx: -19 };
const ROOTS = { dx: 30, dd: -150, r: 400, rd: 175 };

const STRETCH = 500;            // the width of the stretch of world made at a time (px of his world)
const PATCH = 750;              // and how deep (the world is endless both ways: across and into the distance)
// (where the rows of stretches start in depth: a row starts at row * PATCH + PATCH_OFF. The stretches fit the zones'
// cells exactly, ZONE and ZONE_D are whole numbers of them and the cells start on one, so each world's landscape can be
// made from where it is in its cell: see `make`)
const PATCH_OFF = -330;
const LINE = 7;                 // the pen: thinner than his own outline, so he stays the one you look at

// A small random number generator that always gives the same numbers for the same seed
function random(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// Ciclos's colours (read off the card): its ink, its white, its sky, its dry and green hills, and what things take as they
// are coloured: its teal night, its green, its coral sun, its yellow, the tan of its dry hills and the pink of its fans
export const CICLOS = {
    ink: '#32300B', white: '#FEFEFD', sky: '#FED889', night: '#039CA8', star: '#FCDC8C', sun: '#FB767B',
    groundDay: '#62A27C', groundNight: '#FFE090', detailDay: '#FFE090', detailNight: '#B08A3C',
    colours: [
        { light: '#1BAFAF', ink: '#0B7B7B' }, { light: '#64A57A', ink: '#3E7A55' }, { light: '#FF7878', ink: '#C84A4A' },
        { light: '#FFD36E', ink: '#B08A1E' }, { light: '#C8B070', ink: '#857033' }, { light: '#F2A48C', ink: '#B4664F' },
    ],
};

// The zones of the world, one card each, across it (ZONE wide, in this order to his right; endless both ways, so going
// on they come round again): Ciclos round her tree, Metta, Upekkha, Paciencia, Gratitud, Transformación and Celebración
// (to the left of Ciclos).
// Each has its card's colours: its ink (also Sid's line) and its white (Sid's body), its sky by day and by night (the
// night is the cards' starry sky over it), its ground and the streaks and marks on it by day and by night, its sun,
// the colours things take, and its own pieces (cut out of its scene's layers, shown in its own colours once coloured).
// (A zone can be always night, `dark`; none is now: Celebración, a night clearing in its card, has its day too, in the
// card's own light colours.) Between two zones everything blends over BLEND.
// (The colours were read off each card.)
// What he colours follows 60:30:10 in each zone: one colour leads (the plants, most of what is coloured), a second
// goes with it (the stones, and a little of it among the plants) and a third is the accent, a tenth (the beads: the
// sprouts, the stipple, the butterflies and the seeds, so what is to be found is in it; they are too small to make a
// tenth alone, so a few plants are in it too). The lists in `roles` are weights: each index as often as it should come.
// None of the three is the colour of its sky, its ground or its streaks (what was coloured in them vanished), and what
// shows of a plant is mostly its line, the colour's dark: none whose dark is the zone's ink. Its sun stands apart from its
// sky and its ground. Measured on the screen with the whole ground coloured (December 2026), what is coloured came to
// some 60:25:10 in every zone but Upekkha, whose own yellow mushrooms make its accent a quarter; the sky and the ground
// are some 85% of the screen and stay as the cards have them.
const ALL_ZONES = [
    // --- The worlds of the scale (December 2026): one a note, its card's chord standing on that note and its verb that
    // note's being's (docs/mundo.md). Their colours read off each card; their own pieces and their places still to come ---
    {
        // Do, Sporá: Hogar. (its slate field by day a lighter slate, its plum cell the ground, the orange halo of its
        // crown its sun and the dots on its ground; its pink-red mushrooms lead, the cream of its halo on the stones, the
        // blue tips of its antennae the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 2, 2, 4], beads: [4], stones: [2] },
        card: 'hogar', id: 25, ink: '#3A2E3E', white: '#FCEFE6', sky: '#B3C2C9', night: '#4F5F6B', sun: '#FFB069',
        groundDay: '#7B6478', groundNight: '#5C4558', detailDay: '#F0A880', detailNight: '#B55869',
        colours: [
            { light: '#E8687E', ink: '#A83A50' }, { light: '#FFB069', ink: '#B06A2A' }, { light: '#FFD29A', ink: '#A8823E' },
            { light: '#71838F', ink: '#46555F' }, { light: '#41A5BB', ink: '#1F6E80' }, { light: '#B9A6C9', ink: '#6E5E80' },
        ],
        // (its own mushrooms, those of its cell's crown, the commonest thing on its ground: December 2026)
        own: [{ names: HG_CLUMPS, weight: 10, sway: 0.15 }],
    },
    {
        // Re, Samas: Khanti. (its aqua by day, a deep teal by night, its pink flasks its sun; its teal network the
        // ground with its pink dots; its pink leads, its lavender tubes on the stones, its yellow the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 1, 1, 3], beads: [3], stones: [1] },
        card: 'khanti', id: 5, ink: '#1F5566', white: '#FFF3F5', sky: '#B2DEDC', night: '#2E6E80', sun: '#F49BB0',
        groundDay: '#78B5C3', groundNight: '#3F7F90', detailDay: '#F7C5CA', detailNight: '#B2DEDC',
        colours: [
            { light: '#F7A8B8', ink: '#B05A6E' }, { light: '#ABB7CD', ink: '#5E6A88' }, { light: '#478BA0', ink: '#245A6E' },
            { light: '#FFE3A8', ink: '#A88A3E' }, { light: '#FFC470', ink: '#B07A2A' }, { light: '#CFEFF0', ink: '#5E9C9E' },
        ],
        own: [{ names: CURLS, weight: 4, sway: 0.5 }],
    },
    {
        // Mi, Kätus: Viriya. (its dusk: its peach by day, its navy by night, its yellow sun; its teal hills the ground
        // with the peach of its cliff in its streaks; its pink cacti lead, the peach of its cliff on the stones, its
        // sun's yellow the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 1, 1, 3], beads: [3], stones: [1] },
        card: 'viriya', id: 4, ink: '#0C1B1B', white: '#E8EED8', sky: '#FAC394', night: '#234B89', sun: '#FACF27',
        groundDay: '#088080', groundNight: '#0C5151', detailDay: '#FAC394', detailNight: '#088080',
        colours: [
            { light: '#D47693', ink: '#94405A' }, { light: '#EF9E81', ink: '#A85A40' }, { light: '#A35F97', ink: '#6A3060' },
            { light: '#FACF27', ink: '#A88A0E' }, { light: '#AB8569', ink: '#6E5040' }, { light: '#D8DDD2', ink: '#7E8676' },
        ],
        own: [{ names: ['viCactus0', 'viCactus1', 'viCactus2'], weight: 2, sway: 0.05 }, { names: ['viPlant0', 'viPlant1', 'viPlant2'], weight: 3, sway: 0.35 }],
    },
    // --- Resting, until the world comes to the 33 cards (they were its first seven) ---
    // (its dry hills' tan leads, its fans' peach on the stones, the teal of its night the accent)
    { card: 'ciclos', id: 15, ...CICLOS, roles: { plants: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 0, 0, 0], beads: [0], stones: [5] }, own: [{ names: ['fan0', 'fan1', 'fan2', 'fan3'], weight: 3, sway: 0.35 }], grass: true },
    {
        // (a night card: by day the sky is its great yellow light and the ground the turquoise of its other light; by
        // night both are dark, as in the card: its navy sky over its blue hill)
        // (by day its ground is a lighter blue of its hill, not the turquoise of its light, which was its sun's colour)
        // (its glowing turquoise leads, in their light colours over its dark ground; the pink of its nest on the
        // stones; the yellow of its great light the accent)
        roles: { plants: [1, 1, 1, 1, 1, 1, 1, 0, 0, 2], beads: [2], stones: [0] }, lines: 'light',
        card: 'metta', id: 8, ink: '#18243C', white: '#FCFCFC', sky: '#FCE49C', night: '#303C6C', sun: '#00B4CC',
        groundDay: '#3C84C0', groundNight: '#305490', detailDay: '#A6E6EC', detailNight: '#1E3A70',
        colours: [
            { light: '#F09CB4', ink: '#B05A78' }, { light: '#00B4CC', ink: '#007C8C' }, { light: '#FCE49C', ink: '#A88A3A' },
            { light: '#3C84C0', ink: '#245490' }, { light: '#305490', ink: '#18243C' }, { light: '#FCFCFC', ink: '#8C9CB4' },
        ],
        own: [{ names: ['bloom0', 'bloom1', 'bloom2', 'bloom3', 'bloom4'], weight: 5, sway: 0.4 }],
    },
    {
        // (its sun the yellow of its glowing mushrooms: the card has none, and its orange was its ground's)
        // (the teal of its future leads (its lavender's dark is its ink), its lavender crystals on the stones, its
        // yellow lights the accent)
        roles: { plants: [1, 1, 1, 4], beads: [3], stones: [4] },
        card: 'upekkha', id: 9, ink: '#60549C', white: '#FCFCFC', sky: '#B4E4D8', night: '#2490A8', sun: '#F6E27A',
        groundDay: '#FC9C78', groundNight: '#60A8C0', detailDay: '#FFC9AE', detailNight: '#60549C',
        colours: [
            { light: '#78CCD8', ink: '#3E8C98' }, { light: '#2490A8', ink: '#14607A' }, { light: '#FC9C78', ink: '#B85E40' },
            { light: '#F6E27A', ink: '#A8901E' }, { light: '#A89CE0', ink: '#60549C' }, { light: '#B4E4D8', ink: '#5E9C8C' },
        ],
        own: [{ name: 'grove', weight: 0.8 }, { names: ['crystals', 'crystalsSmall', 'crystal'], weight: 2.5 },
            { names: ['shrooms', 'shroom'], weight: 2.5 }],
    },
    {
        // (its sky the card's teal, with its white sun; its ground a deeper teal with the coral of its mycelium in its
        // streaks; the coral of its mycelium leads, the cream of its caps on the stones, the yellow of its pine cone
        // the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 1, 1, 3], beads: [3], stones: [1] },
        card: 'paciencia', id: 27, ink: '#14505A', white: '#FCEFDC', sky: '#9CDAD8', night: '#1C6470', sun: '#F3F4F5',
        groundDay: '#55B0AE', groundNight: '#2C7C84', detailDay: '#F2A0A6', detailNight: '#14505A',
        colours: [
            { light: '#F37A82', ink: '#B4464E' }, { light: '#F8DFAE', ink: '#B0904E' }, { light: '#2CB4E4', ink: '#1A78A0' },
            { light: '#F4E85C', ink: '#A89A1E' }, { light: '#2A8A92', ink: '#14505A' }, { light: '#F0C3C2', ink: '#B07A7A' },
        ],
        own: [{ names: CURLS, weight: 4, sway: 0.5 }],
    },
    {
        // (its sky the card's turquoise, its ground the teal of its island with the dark of its grass in its streaks;
        // its sand leads (its teals were lost on its teal ground), its pale aqua plant on the stones, the coral of its
        // roof and its sun the accent; by night its sea a little lighter than its sky, so the two stand apart)
        roles: { plants: [4, 4, 4, 4, 0], beads: [0], stones: [5, 4, 4] },
        card: 'gratitud', id: 24, ink: '#102A34', white: '#FBF4E4', sky: '#73CBCF', night: '#16506A', sun: '#F5797A',
        groundDay: '#2AA8A6', groundNight: '#1C8486', detailDay: '#0C666E', detailNight: '#2AA8A6',
        colours: [
            { light: '#F5797A', ink: '#B44446' }, { light: '#FBC390', ink: '#B07C46' }, { light: '#029EA2', ink: '#0C666E' },
            { light: '#9C72C8', ink: '#5E3C8A' }, { light: '#C19D75', ink: '#7E6040' }, { light: '#9EE0DA', ink: '#4E9C96' },
        ],
        own: [{ name: 'grPalm', weight: 1, sway: 0.3 }, { name: 'grPlant', weight: 3, sway: 0.4 }],
    },
    {
        // (its pink sky with its little yellow sun over its blue plain; its things in its pink, its magenta hills, its
        // blues, its yellow and the mint of its seed: its navy leads, as its plants are, its magenta hills on the stones,
        // its sun's yellow the accent)
        roles: { plants: [3, 3, 3, 3, 3, 3, 3, 1, 1, 4], beads: [4], stones: [1] },
        card: 'transformacion', id: 32, ink: '#4B446D', white: '#FFE8F2', sky: '#F4A3AF', night: '#4C436F', sun: '#F5D35A',
        groundDay: '#69B8E2', groundNight: '#2E5C9C', detailDay: '#B8E2F6', detailNight: '#4B446D',
        colours: [
            { light: '#F4A3AF', ink: '#B4606C' }, { light: '#E07AAA', ink: '#A0406C' }, { light: '#69B8E2', ink: '#2E78A8' },
            { light: '#205DA3', ink: '#143C70' }, { light: '#F5D35A', ink: '#A8901E' }, { light: '#A8DCD0', ink: '#5E9C8C' },
        ],
        own: [{ name: 'trStone', weight: 2 }, { name: 'trCairn', weight: 1.5 }, { name: 'trRocks', weight: 1 }],
    },
    {
        // (its plants dark, its lavender and its blue, as the card draws them over its light blue ground)
        // (a night card: by day its sky is the pale mint of its stones and its ground the light blue of its clearing,
        // with the cream of its beings in its streaks; by night its navy sky over the same light blue, as in the card)
        // (its sun, which the card has not, the pink of its flame: its lamps' yellow hardly showed on its pale sky; the
        // pink of its trees leads (its lavender's dark is its ink), its lavender on the stones, its lamps' yellow the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 5, 2, 2, 2], beads: [2], stones: [5] },
        card: 'celebracion', id: 14, ink: '#48486C', white: '#D8F0FC', sky: '#C1DBD8', night: '#2460A8', sun: '#E478A8',
        groundDay: '#69B8E2', groundNight: '#6CB4E4', detailDay: '#D8F0FC', detailNight: '#D8F0FC',
        colours: [
            { light: '#F09CA8', ink: '#B05A68' }, { light: '#E478A8', ink: '#A0406C' }, { light: '#FCE484', ink: '#A8901E' },
            { light: '#D8F0FC', ink: '#7CA8C8' }, { light: '#6CB4E4', ink: '#2E78A8' }, { light: '#9C9CD0', ink: '#48486C' },
        ],
        own: [{ name: 'mushrooms', weight: 3 }, { name: 'caps', weight: 1 }],
    },
    {
        // Sol, Aura: Sacca. (its periwinkle sky, a deeper blue by night, the cream of its moon its sun; its peach dunes
        // the ground; the teal of its dark clouds leads, its sage clouds on the stones, the pink of its clouds the accent)
        roles: { plants: [1, 1, 1, 1, 1, 1, 1, 2, 2, 0], beads: [0], stones: [2] },
        card: 'sacca', id: 6, ink: '#2C4A58', white: '#FFFBE8', sky: '#9CAEE6', night: '#4A5A9C', sun: '#FDF3B3',
        groundDay: '#F3B89B', groundNight: '#B07E7A', detailDay: '#FCE4DA', detailNight: '#E8A08A',
        colours: [
            { light: '#F7AEA5', ink: '#B06A60' }, { light: '#477888', ink: '#244A56' }, { light: '#AAC2AA', ink: '#5E7A5E' },
            { light: '#BEDFEE', ink: '#5E8EA6' }, { light: '#C2BCD5', ink: '#6E6888' }, { light: '#9CAEE6', ink: '#4E60A0' },
        ],
        own: [{ name: 'grPlant', weight: 2, sway: 0.4 }, { names: ['pondPebbles', 'pondPebble'], weight: 1.5 }],
    },
    {
        // La, Huit: Pañña. (its teal by day, its dark green-blue by night, its yellow sun; its dark jungle the ground, so
        // what is coloured takes its light: its cyan lights lead, its pink mushrooms on the stones, its sun's yellow the accent)
        roles: { plants: [2, 2, 2, 2, 2, 2, 2, 0, 0, 1], beads: [1], stones: [0] }, lines: 'light',
        card: 'panna', id: 3, ink: '#0E2A33', white: '#F2FFF8', sky: '#3CBFB2', night: '#0D4A51', sun: '#FFE47D',
        groundDay: '#0A6A64', groundNight: '#123140', detailDay: '#71B27E', detailNight: '#076060',
        colours: [
            { light: '#FF9FCB', ink: '#B0507A' }, { light: '#FFE47D', ink: '#A8901E' }, { light: '#7BE3F5', ink: '#2E8EA0' },
            { light: '#71B27E', ink: '#3E7A4C' }, { light: '#895A7D', ink: '#5A3050' }, { light: '#FFF3B8', ink: '#A89A5E' },
        ],
        own: [{ names: ['pnLeaf1', 'pnLeaf2', 'pnLeaf3', 'pnLeaf4'], weight: 4, sway: 0.4 }, { names: ['shrooms', 'shroom'], weight: 1.5 }],
    },
    {
        // Si, Particular: Vipassana. (its lavender by day, a deep violet by night, the pink of its glow its sun; its
        // purple the ground, so what is coloured takes its light: the mint of its cells leads, their light blue on the
        // stones, its hot pink the accent)
        roles: { plants: [0, 0, 0, 0, 0, 0, 0, 2, 2, 4], beads: [4], stones: [2] }, lines: 'light',
        card: 'vipassana', id: 31, ink: '#2A1A3E', white: '#F2FAF0', sky: '#A59BD0', night: '#3E2A5C', sun: '#FFC2DE',
        groundDay: '#6A4390', groundNight: '#483E79', detailDay: '#935CA0', detailNight: '#6C4C93',
        colours: [
            { light: '#CDDDD5', ink: '#6E8A7E' }, { light: '#CF69AF', ink: '#8A3A70' }, { light: '#9DD8F0', ink: '#3E7E9E' },
            { light: '#B8B0E0', ink: '#5E5690' }, { light: '#FF6FA8', ink: '#B03A6A' }, { light: '#7464A3', ink: '#3E3470' },
        ],
        own: [{ names: ['crystals', 'crystalsSmall', 'crystal'], weight: 3 }, { names: ['shrooms', 'shroom'], weight: 1.5 }],
    },
].map((z) => ({
    ...z, dark: z.dark ?? 0,
    rgb: Object.fromEntries(['ink', 'white', 'sky', 'night', 'sun', 'groundDay', 'groundNight', 'detailDay', 'detailNight'].map((k) => [k, hex(z[k])])),
    palette: z.colours.map((c) => ({ light: hex(c.light), ink: hex(c.ink) })),
}));
// The world: the seven of the scale, in its order, to his right, going up a note a world, from Do
const WORLD = ['hogar', 'khanti', 'viriya', 'metta', 'sacca', 'panna', 'vipassana'];
const ZONES = WORLD.map((card) => ALL_ZONES.find((z) => z.card === card));
// The worlds are a line, from Do to Si, to his right (2 January 2027, docs/mundo.md, "El mundo en línea"; until then a grid,
// each row behind moved on by two): up and down the screen it is always the same world, and it is round that way: ZONE_D
// further on he comes back to the same place, with its beings and what he planted, so nobody leaves them behind (only the
// marks of the story are others each time round). After Si comes Do again; before the first Do there is nothing: its land
// goes on a little and EDGE is as far as he goes (LabSid.vue, EdgePull.vue). Her tree's row has its middle at d 420
const ZONE = 8000, ZONE_START = -2000, BLEND = 1000;    // (about 19 s walking across one; Ciclos from -2000, round her tree)
const ZONE_D = 6000, D_START = 420 - ZONE_D / 2;
export const EDGE = ZONE_START + 100;      // (the first Do's near side: what was planted there stays in reach)
const CYCLE_W = ZONE * ZONES.length;   // (the zones come round again after this, across)
const mod = (a, n) => ((a % n) + n) % n;
let zoneOrder = ZONES;
const zoneOfCell = (i) => zoneOrder[i < 0 ? 0 : mod(i, zoneOrder.length)];     // (before the first Do, still Do: never Si)
// Where Sid was left while the worlds were a grid, in the line: the same spot of the same world
export const inLine = ({ x, d }) => {
    const i = Math.floor((x - ZONE_START) / ZONE), j = Math.floor((d - D_START) / ZONE_D);
    return { x: Math.max(EDGE, x + ZONE * (mod(i + 2 * j, ZONES.length) - i)), d };
};
// The special place of each zone, in its middle (and again wherever the zones come round): Ciclos's is her tree; then
// Metta's nest of mushrooms with its beings round it, Upekkha's pond, Paciencia's boat with its crew floating over its
// mycelium, Gratitud's house with its palm and its boat, Transformación's tree growing out of its seed over its pond with the
// little one and the elder, and Celebración's fire with everyone round it. Its pieces (parts) and the characters round it (crowd, each its own
// thing on the ground, breathing, hopping when he comes, leaning to him) stand where the card has them: across, as far
// from its anchor (the foot of its main piece, card px) as in the card, and back, as far as they are up in the card
// (depthK times: the card's ground is seen nearly flat). Sitting in
// lotus near one, on any side of it (sit: how far from what stands in his way, its block) the rulito is born over him and the
// affirmation of its card (id) is written in the sky; the place answers too (`glow`). block: what of it stands in his
// way (a circle, or an ellipse rd deep, dd behind its foot); clear: the ground kept free round it of the world's plants;
// flat: it lies on the ground (the pond), so it is drawn under everything that stands, never over him, reaching deep
// back from its foot whatever the screen; water: where it is in his way instead of its block (which then only says
// where sitting by it counts): its picture's water from top to bottom (card px) every 50 px across, from x = 50
// Hogar's ring of mushrooms round its lagoon, in clumps as on its card's crown: each clump a big one with smaller ones
// at its side, a little in or out of the ring, those in front smaller (seen from his side the lagoon shows over them)
const HOGAR_RING = (() => {
    const out = [], rnd = random(2501);
    for (let n = 0; n < 9; n++) {
        const a = (n / 9) * Math.PI * 2 + 0.35 + (rnd() - 0.5) * 0.3, front = Math.sin(a) < -0.2 ? 0.6 : 1;
        const clump = [[0, 0, 1.25], [-0.13, 25, 0.65], [0.12, -20, 0.8]].slice(0, 2 + (n % 2));
        for (const [da, dr, k] of clump) {
            const b = a + da, rr = 1 + (dr + (rnd() - 0.5) * 50) / 600, size = k * front * (0.85 + rnd() * 0.3);
            out.push([HG_CLUMPS[k >= 1 ? Math.floor(rnd() * 3) : 3 + Math.floor(rnd() * 9)], Math.cos(b) * 720 * rr, 160 + Math.sin(b) * 170 * rr, rnd() < 0.5 ? size : -size, 0.12]);
        }
    }
    out.push(['hgLarva', 380, 60, 1.4, 0.15]);
    return out;
})();
// (how many plants of Viriya's ring a second its staff lights: a flame flies to each and it catches)
const KINDLE_PACE = 0.55;
// (where a piece has a little light, as Pañña's stalks: the middle of the ring at its tip, across and down its box,
// 0..1, and how big the hole of the ring is, as a part of its width: measured off the pieces, so the light fills it)
const LIGHTS = { pnLampL: [0.92, 0.07, 0.043], pnLampR: [0.083, 0.101, 0.0486], pnLampTL: [0.911, 0.108, 0.0507], pnLampTR: [0.095, 0.085, 0.0505] };
// (how much bigger than its piece the staff stands in the middle of the clearing: its spiral over his head as he sits)
const STAFF_K = 1.4;
// Viriya's clearing: its three pink cacti and its three dark plants in a ring round the staff, open in front (where he
// sits), shallow in depth as Hogar's (the world's floor is seen stretched in depth), the plants a little smaller; in the
// order the flame of the staff lights them, left to right round the back ([name, across, back, size, sway])
const VIRIYA_RING = [[200, 'viCactus2', 1], [150, 'viPlant1', 0.9], [108, 'viCactus1', 1.25], [72, 'viPlant0', 0.95], [30, 'viCactus0', 1.05], [-15, 'viPlant2', 0.85]]
    .map(([deg, name, k]) => {
        const a = (deg * Math.PI) / 180, plant = name.startsWith('viPlant');
        return [name, Math.cos(a) * 680, -60 + Math.sin(a) * 170, (Math.cos(a) > 0.1 ? -k : k) * 1.7, plant ? 0.35 : 0.08];
    });
const PLACES = [
    // --- The places of the worlds of the scale (December 2026), each its card's scene set on the ground of the world ---
    // Do, Hogar: its cell as a lagoon lying on the ground (a `lake`, as Gratitud's, in the colours of its cell, with what
    // floats in a cell drifting on it: `inside`), its antennae rising round it (drawn in code), a ring of mushrooms
    // round it in clumps of big and small (its crown's own, HG_CLUMPS;
    // lower in front, so the lagoon is seen), and its larva standing at its edge (shallow in depth: the world's floor
    // is seen stretched in depth, so lying round it would look stood up; as flat as its streaks, it lies)
    { card: 'hogar', kind: 'cell', id: 25, dd: 0, reach: 900,
        lake: [0, 160, 640, 115], lakeColours: { water: [126, 94, 118], shore: [158, 124, 152], deep: [112, 82, 106], waves: null },
        inside: 'hgInside', antennae: 9,
        garden: HOGAR_RING, block: { dd: 160, r: 680, rd: 150 }, sit: 300, clear: { w: 860, front: 80, back: 440 } },
    // Re, Khanti: the chakana of its sign floating alone in the middle, turning slowly, and on the ground round it its
    // nine corked flasks, empty, joined to the middle by its lavender tubes, where the card has them (the card is its
    // network seen from above: across as in the card, its top far back and its bottom in front, shallow in depth so it
    // lies as flat as the floor's streaks); all lying on the ground is its `floor` ([across, back, how big] a flask),
    // drawn in code under everything that stands
    { card: 'khanti', kind: 'sign', id: 5, dd: 0, reach: 900,
        floor: [[567, 442, 237], [1776, 429, 215], [1812, 1807, 200], [446, 1778, 178], [1749, 944, 146], [1362, 1686, 138], [258, 945, 139], [1083, 420, 129], [722, 1358, 111]]
            .map(([x, y, r]) => [(x - 1080) * 0.8, (1080 - y) * 0.32, r * 0.55]), hub: 210,
        block: { r: 150, rd: 70 }, sit: 320, clear: { w: 1000, front: 300, back: 330 } },
    // Mi, Viriya: a clearing of its cacti and dark plants in a ring (its garden), the walker's staff stuck in the
    // ground in the middle (the walker is Particular: Sid himself) on a round of paler earth (its `floor`); as he
    // meditates by it its spiral catches, as when the walker rubs it in its scene, and a flame flies from it to each
    // plant of the ring in turn, lighting it (`kindle`)
    // (the staff stands at the back of the clearing, `dd`, so sitting in front of it he does not hide it; and nothing of
    // the world grows near the clearing, so its ring reads as one)
    { card: 'viriya', kind: 'clearing', id: 4, dd: 100, reach: 900, garden: VIRIYA_RING, kindle: true,
        floor: { clearing: [600, 150, 170, -60] }, block: { r: 60, rd: 30 }, sit: 360, clear: { w: 1900, front: 600, back: 650 } },
    // Sol, Sacca: its boat floating over its two dunes, rocking, with the lookout in the cup of its mast (Sid, who rests
    // in it in the card, is the one who walks), and its little clouds drifting round it (anchor: the foot of the hull)
    // (its little clouds are its garden, each high over the ground at its own depth, so they part as he walks: [name,
    // across, back, size, sway, how high])
    // (top: how high it reaches over the ground, so the thought written over it never covers it)
    { card: 'sacca', kind: 'ship', id: 6, dd: 0, reach: 1000, anchor: [1147, 1773], top: 1000,
        garden: [['saCloud1', -760, 320, 1, 0, 520], ['saCloud2', 700, 520, 1, 0, 680], ['saCloud4', -260, 950, 0.9, 0, 820],
            ['saCloud3', 980, -160, 0.8, 0, 430], ['saCloud5', -1100, 720, 0.9, 0, 380], ['saCloud0', 260, 1350, 1.2, 0, 900]],
        block: { r: 600, rd: 160 }, sit: 360, clear: { w: 1400, front: 480, back: 700 } },
    // La, Pañña: only its plants (the green being meditating in its card is Sid himself, who walks): its bed of pink
    // mushrooms at the back, its four stalks with their little lights (`LIGHTS`) and its green leaves, round an open
    // middle where he sits; as he meditates there a thread of golden dots comes down from the sun (by night the
    // moon) to his third eye, as in its card (drawn by LabSid.vue: `drawWisdom`)
    { card: 'panna', kind: 'grove', id: 3, dd: 0, reach: 1000,
        // (each as the card draws it, none mirrored: the stalks of its bottom corners and of its top ones, turned up,
        // all bending in towards the middle)
        garden: [['pnBed', 0, 330, 1.25, 0], ['pnLampL', -620, 140, 1.2, 0.12], ['pnLampR', 640, 180, 1.2, 0.12], ['pnLampTL', -330, 440, 1, 0.12],
            ['pnLampTR', 360, 460, 1, 0.12], ['pnLeaf1', -560, -60, 1, 0.4], ['pnLeaf2', 590, -30, 1, 0.4],
            // (and her ferns round them, as the jungle of its frame: big ones at the sides, low ones among the stalks;
            // dark, in its ink, as its frame is, `inked`: they never take colour)
            // (each stalk comes out from behind a fern in front of its foot, at the end of the stalk that touches the ground)
            ['fern', -900, 100, 1.1, 0.5], ['fern', 940, 140, -1.05, 0.5], ['fernSmall', -580, 405, 1, 0.6], ['fernSmall', 570, 425, -1, 0.6],
            ['fernLow', -1080, 260, 1, 0.5], ['fernLow', -180, 520, -0.9, 0.5], ['fernLow', 1100, 300, -1, 0.5], ['fernSmall', 160, 540, 0.85, 0.6]],
        inked: ['fern', 'fernLow', 'fernSmall'], block: { r: 1, rd: 1 }, sit: 480, clear: { w: 1500, front: 600, back: 700 } },
    // Si, Vipassana: its cells floating round an open middle, each at its own height and depth, drifting (its garden:
    // the pictures its scene uses, vpCell0..2, always in their colours, `vivid`), and specks of the liquid round them;
    // as he meditates there a helix of pink dots rises from his head, as in its card (LabSid.vue: `drawWisdom`)
    { card: 'vipassana', kind: 'cells', id: 31, dd: 0, reach: 1000,
        garden: [['vpCell0', -540, 80, 1.2, 0.05, 200], ['vpCell1', 580, 160, 1.1, 0.05, 140], ['vpCell2', -260, 460, 1, 0.05, 520],
            ['vpCell0', 420, 540, -0.8, 0.05, 620], ['vpCell2', 860, -60, -0.9, 0.05, 90], ['vpCell1', -880, 320, -0.8, 0.05, 120]],
        vivid: ['vpCell0', 'vpCell1', 'vpCell2'], block: { r: 1, rd: 1 }, sit: 480, clear: { w: 1300, front: 500, back: 650 } },
    // (her tree, Ciclos's place, rests with Ciclos for now)
    { card: 'ciclos', kind: 'tree', id: 15, dd: 0 },
    // her tree in Hogar's world (December 2026): Hogar's being is Sporá, every plant and mushroom, and her tree stands
    // for it as the others' beings walk theirs, off to one side of its place (dx across, by its row's side, as Juan's
    // characters) and back; only a tree there: no card opens under it and it thinks nothing aloud (`quiet`)
    { card: 'hogar', kind: 'tree', id: 25, dx: -0.3, dd: 0.12 * ZONE_D, quiet: true, colours: [0, 3] },
    { card: 'metta', kind: 'nest', id: 8, dd: 0, reach: 1100, anchor: [1082, 1729], depthK: 1.1,
        parts: ['nest'], crowd: ['metta0', 'metta1', 'metta2', 'metta3', 'metta4', 'metta5', 'mettaFox', 'mettaKitten'],
        block: { r: 330 }, sit: 350, clear: { w: 1150, front: 420, back: 620 } },
    { card: 'upekkha', kind: 'pond', id: 9, dd: 140, reach: 900,
        flat: true, deep: 300, water: [[278, 480], [259, 521], [236, 543], [222, 555], [218, 562], [217, 566], [220, 570], [23, 573],
            [10, 575], [6, 574], [3, 572], [4, 568], [7, 566], [11, 567], [16, 565], [20, 561], [23, 557], [27, 556], [25, 555],
            [30, 556], [27, 554], [25, 557], [21, 559], [18, 564], [13, 567], [9, 566], [5, 566], [3, 571], [4, 573], [7, 574],
            [16, 574], [40, 571], [218, 568], [218, 564], [220, 559], [228, 548], [250, 532], [268, 501], [307, 435]],
        // what grows round it, as in its card: behind it the big fern with its glowing flower and the grove of big
        // mushrooms with its crystals, on its banks the cairn, the stones, the tufts with a flower, the pair of yellow
        // mushrooms and more crystals, and in front a sprout, a pebble and a small mushroom. lilies: on its water
        garden: [
            ['pondFern', -420, 430, 1.25, 0.25], ['pondTuft0', -130, 370, 1.1, 0.5], ['pondSprout', 110, 350, 1.2, 0.6],
            ['pondTuft2', 300, 340, -1, 0.5], ['grove', 480, 480, 0.85], ['crystals', 830, 370, 1.2], ['shrooms', 1010, 300, 1.3],
            ['pondCairn', -960, 170, 1.2], ['pondTuft1', -880, 330, 1.1, 0.5], ['pondStones', -1090, 0, 1.2, 0.3],
            ['crystalsSmall', -1160, 250, -1.1], ['pondPebbles', -620, -110, 1.1], ['shroom', -830, -150, 1.2],
            ['pondShrooms', 990, 90, 1.15], ['crystal', 800, -90, 1.3], ['crystalsSmall', 1160, -20, 1.2],
            ['pondTuft0', 1190, 220, -0.9, 0.5], ['pondPebble', 1090, -170, -1],
            ['pondSprout', -300, -100, -1, 0.6], ['pondTuft2', -330, -230, 0.8, 0.5], ['pondPebble', 330, -140, 1.1], ['crystal', 540, -170, -1],
        ],
        lilies: [[620, 330, 1], [1280, 260, -0.9]],
        block: { dd: 150, r: 790, rd: 160 }, sit: 400, clear: { w: 1350, front: 450, back: 700 } },
    { card: 'celebracion', kind: 'fire', id: 14, dd: 0, reach: 950, anchor: [1067, 1925], depthK: 1.1,
        parts: ['flame', 'logs'], crowd: ['fire_samaLeft', 'fire_samaRight', 'fire_seated', 'fire_foxLeft', 'fire_foxRight',
            'fire_catBack', 'fire_catFront', 'fire_trio', 'fire_hairy', 'fire_pink'],
        block: { r: 220 }, sit: 380, clear: { w: 950, front: 420, back: 760 } },
    // (anchor: the foot of its hull, in the half px of the card its pieces are made at)
    { card: 'paciencia', kind: 'boat', id: 27, dd: 0, reach: 1900, anchor: [815, 1173],
        garden: [['pacCurl4', -1900, -60, 1.1, 0.5], ['pacCurl1', 1850, 40, 1, 0.5], ['pacCurl6', 2050, -80, -1, 0.5],
            ['pacCurl2', -1250, -230, 0.9, 0.5], ['pacCurl5', 1150, -240, -0.9, 0.5], ['pacCurl0', -300, -260, 0.9, 0.5]],
        block: { dd: 40, r: 1720, rd: 170 }, sit: 380, clear: { w: 2150, front: 450, back: 600 } },
    // (anchor: the foot of its house, card px; its boat and its plants stand on their own round it, `garden`)
    { card: 'gratitud', kind: 'house', id: 24, dd: 0, reach: 1300, anchor: [1122, 1423],
        // (lake: water lying round its boat, [across, back from its foot, how wide, how deep] of its middle)
        lake: [1240, -200, 760, 300],
        garden: [['grBoat', 1240, -200, 1, 0.12], ['grPlant', 360, -40, 1.1, 0.4], ['grPlant', -480, -160, -0.9, 0.4],
            ['grPlant', 1650, 560, 0.8, 0.4], ['grPalm', -1350, 250, 0.9, 0.3]],
        block: { dd: 80, r: 450, rd: 180 }, sit: 380, clear: { w: 2350, front: 680, back: 800 },
        // (its door, a way into the house: across from its foot, the middle of the door over the ground, and how far in
        // front of its foot he stands to go in; the hide and seek is played inside, house/HideSeek.vue)
        door: { dx: -70, up: 212, front: 150 } },
    // (anchor: the middle of its pond, card px)
    { card: 'transformacion', kind: 'seed', id: 32, dd: 0, reach: 1000, anchor: [1072, 1972], depthK: 1.1,
        parts: ['trPond', 'trTree', 'trSeed'], crowd: ['trSmall', 'trElder'],
        block: { r: 340, rd: 110 }, sit: 380, clear: { w: 1100, front: 450, back: 550 } },
].filter((P) => ZONES.some((z) => z.card === P.card));     // (the places of the worlds resting wait with them)
// A flat place's water as ellipses on the floor, round its foot: a column of them every 50 px of its picture, from its
// top to its bottom there, back from its foot as far as the picture is drawn deep (they overlap, so its edge is
// scalloped by a few px at most)
function waterOf(P, name) {
    const [, , W, H] = PIECES[name].box, u = PIECES[name].unit, out = [];
    const back = (row) => (H - row) / H * P.deep;
    P.water.forEach(([top, bottom], i) => {
        const x = (50 * (i + 1) - W / 2) * u, d0 = back(bottom), d1 = back(top), rows = Math.ceil((d1 - d0) / 90), rd = (d1 - d0) / rows / 2;
        for (let j = 0; j < rows; j++) out.push({ x, d: d0 + rd * (2 * j + 1), r: 30 * u + 12, rd: rd * 1.3 });
    });
    return out;
}
const WATER = Object.fromEntries(PLACES.filter((P) => P.water).map((P) => [P.kind, waterOf(P, P.kind)]));
// The places between x0 and x1 and between the depths d0 and d1, wherever their zone is in the grid: { P, x, d } (each
// in the middle of its cell, dd behind it)
function placesNear(x0, x1, d0, d1) {
    const out = [];
    for (let j = Math.floor((d0 - D_START) / ZONE_D) - 1; j <= Math.floor((d1 - D_START) / ZONE_D) + 1; j++) {
        const middle = D_START + ZONE_D * (j + 0.5);
        for (const P of PLACES) {
            const d = middle + P.dd;
            if (d < d0 || d > d1) continue;
            const k = zoneOrder.findIndex((z) => z.card === P.card);
            if (k < 0) continue;
            const x = ZONE_START + ZONE * (k + 0.5) - (P.dx ?? 0) * ZONE;
            for (let c = Math.max(0, Math.ceil((x0 - x) / CYCLE_W)), xx = x + c * CYCLE_W; xx <= x1; c++, xx = x + c * CYCLE_W) out.push({ P, x: xx, d });
        }
    }
    return out;
}
const smooth = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
// The zones at a place (x, depth): [{ z, w }], how much of each (one in the middle of a zone; two near its edges,
// blended over BLEND)
function zonesAt(x) {
    const along = (u, size) => {
        const i = Math.floor(u), f = u - i, e = BLEND / 2 / size;
        if (f > 1 - e) { const t = smooth((f - (1 - e)) / (2 * e)); return [[i, 1 - t], [i + 1, t]]; }
        if (f < e) { const t = smooth((f + e) / (2 * e)); return [[i - 1, 1 - t], [i, t]]; }
        return [[i, 1]];
    };
    const out = [];
    for (const [i, wi] of along((x - ZONE_START) / ZONE, ZONE)) {
        const z = zoneOfCell(i), same = out.find((o) => o.z === z);
        if (wi <= 0) continue;
        if (same) same.w += wi; else out.push({ z, w: wi });
    }
    return out;
}
const mainZone = (zs) => zs.reduce((a, b) => (b.w > a.w ? b : a)).z;
const pickZone = (zs, r) => { let v = r; for (const o of zs) { v -= o.w; if (v <= 0) return o.z; } return zs[zs.length - 1].z; };
const mixAll = (zs, get) => { const out = [0, 0, 0]; for (const { z, w } of zs) get(z).forEach((v, i) => { out[i] += v * w; }); return out; };
// A colour as a string, a little rounded (so the tinted pictures made for it are not made again for every small step)
const css = (rgb) => `rgb(${rgb.map((v) => Math.round(v / 4) * 4).join(',')})`;
const PALETTE = ZONES[0].palette;
const PART_COLOUR = { cap: 2, stem: null };   // the mushrooms of the tree: their caps Ciclos's coral, their stems cream
// What colours of its zone's palette a thing takes, by what it is (each zone says which of its colours, `roles`): the
// plants (her ferns, the grass), the beads (of the sprouts, the stipple) and the stones; a thing keeps a number (`pick`,
// 0..1) that chooses among them, so between two zones it takes the matching colour of each
const ROLES = { plant: 'plants', bead: 'beads', stone: 'stones' };
const mixRgb = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;

// A field of dots kept as a picture, sharp at the size it is shown: [x, y, r] about its middle, painted at `scale` in the
// canvas `c` is drawing to (paint) and laid with its middle at p (put; on whole pixels, so it is not blurred; stretched if
// the size changed since)
function dotPicture() {
    let el = null, half = 0, res = 0, at = 0;
    const real = (c, scale) => scale * c.getTransform().a;
    return {
        empty: () => !el,
        stale: (c, scale) => !el || Math.abs(real(c, scale) / res - 1) > 0.01,
        paint(c, scale, dots, colour, alpha = 1) {
            res = real(c, scale);
            let far = 0;
            for (const [x, y, r] of dots) far = Math.max(far, Math.abs(x) + r, Math.abs(y) + r);
            const side = Math.ceil(far * res) * 2 + 4;
            el ??= document.createElement('canvas');
            // (a little room, so a dot drifting does not make a new canvas every time)
            if (el.width < side || el.width > side + 24) { el.width = el.height = side + 8; } else el.getContext('2d').clearRect(0, 0, el.width, el.height);
            half = el.width / 2; at = res;
            const g = el.getContext('2d');
            g.fillStyle = colour; g.globalAlpha = alpha;
            for (const [x, y, r] of dots) { g.beginPath(); g.arc(half + x * res, half + y * res, r * res, 0, Math.PI * 2); g.fill(); }
        },
        put(c, p, scale) {
            const m = c.getTransform(), k = real(c, scale) / at, h = half * k;
            const x = Math.round(p.x * m.a + m.e - h), y = Math.round(p.y * m.d + m.f - h);
            c.drawImage(el, (x - m.e) / m.a, (y - m.f) / m.d, el.width * k / m.a, el.height * k / m.d);
        },
    };
}

export function createWorld({ clouds = null, moon = null, planted = [], visit = 0, onSeed = null, onGrow = null, onSing = null, marks = null, onMark = null, firstSeed = null, octaveCall = null }) {
    // (firstSeed: { x, d }, on the very first visit: a seed lies there, near him, calling with rings of light on the
    // ground, so the first thing learnt is that seeds are gathered; LabSid.vue)
    // (marks: { found: [keys], open: () => whether they are out, first: { x, d } or null }: the marks of the story,
    // story.js; first: one of its own, near where he starts and in sight, until the first fragment is found)
    // (the worlds of the scale go in its order, not drawn: it is the same map on every visit)
    zoneOrder = ZONES;
    // The colours on the screen now: those of the zone where the camera is (blended between two), set as the sky is
    // drawn, first thing every frame
    const blend = (zs) => {
        const m = (k) => mixAll(zs, (z) => z.rgb[k]);
        return { ink: m('ink'), white: m('white'), sky: m('sky'), night: m('night'), sun: m('sun'), groundDay: m('groundDay'),
            groundNight: m('groundNight'), detailDay: m('detailDay'), detailNight: m('detailNight'), dark: zs.reduce((t, { z, w }) => t + z.dark * w, 0) };
    };
    let screen = blend(zonesAt(0)), lastCam = 0, lastD = 420;
    // One of the colours a thing takes, as the zone where it stands has it (blended between two)
    const colourOf = (zs, role = 'plant', pick = 0) => {
        const of = (z) => { const list = z.roles[ROLES[role]]; return z.palette[list[Math.min(list.length - 1, Math.floor(pick * list.length))]]; };
        // (what is coloured in its line, the plants with nothing inside and the marks of the ground, takes the dark of
        // the colour, or its light one in a zone whose ground is dark, `lines: 'light'`)
        return { light: mixAll(zs, (z) => of(z).light), ink: mixAll(zs, (z) => of(z).ink), line: mixAll(zs, (z) => (z.lines === 'light' ? of(z).light : of(z).ink)) };
    };
    // the cycle: 0 sunrise, 0.25 noon, 0.5 sunset, 0.75 midnight. It is the person's own day, on the phone's clock in its
    // own time zone (December 2026): the sun comes up at SUN.rise and sets at SUN.set every day of the year (no location
    // is asked for); the day's hours are spread over 0..0.5 and the night's over 0.5..1. `setClock` holds it at a moment
    // instead (the share picture, scripts/shot-sid-share.mjs; null gives it back to the real one)
    let held = null;
    const clockNow = () => {
        if (held != null) return held;
        const now = new Date(Date.now() + HOUR_OFFSET), h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
        const day = SUN.set - SUN.rise, since = ((h - SUN.rise) % 24 + 24) % 24;
        return since < day ? 0.5 * since / day : 0.5 + 0.5 * (since - day) / (24 - day);
    };
    let clock = clockNow();
    const stretches = new Map();
    const colour = new Map();               // how much colour each thing has taken (0..1), kept when it goes off screen
    const life = new Map();                 // what moves on each thing (a bend, a hop, a blink)
    const kindled = new Map();              // how many plants of Viriya's ring are lit, by where its place is
    let ripple = null;                      // the wave of colour out of him while he sits
    const taken = new Set();                // the seeds he has picked up on this visit (they stay picked)
    let spore = null, sporeIn = SPORE_FIRST, sporeCount = 0;   // the spore of light flying by now, and when the next comes
    const garden = [...planted];            // what he has planted (remembered by the page, worldMemory.js)
    // (kept before plants grew by coming back to them, they grew by visits: as big as they were then)
    for (const g of garden) g.steps ??= [0, 2, 3][Math.min(2, Math.max(0, visit - (g.visit ?? visit)))];
    // (and a step for each whole day since it was planted, while nobody was there; `animate`: grown in front of him)
    const byDays = (animate) => {
        const now = Date.now();
        for (const g of garden) {
            if (!Number.isFinite(g.born)) { g.born = now; g.days = 0; }
            const days = Math.max(0, Math.floor((now - g.born) / SEED_DAY)), more = days - (g.days ?? 0);
            if (more <= 0) continue;
            if (animate && grownOf(g, g.steps + more) > grownOf(g)) growing.set(g.key, { from: grownOf(g), at: performance.now() });
            g.steps += more;
            g.days = days;
        }
    };
    // whether he is by each plant now (it grows when he comes back to it, not while he stays) and how it is growing
    const by = new Map(), growing = new Map();
    byDays(false);                          // (what grew while nobody was there is already grown as the world opens)
    // (what has grown by his meditating on this visit, and how each is dancing now: { at, long })
    const tended = new Set(), dancing = new Map();
    const sang = new Set();                 // (the plants that sang as he came near, until he goes a little way off)
    const returned = new Set();             // (what has grown on this visit by his coming back to it: once a visit)
    let time = 0;
    // The world's pulse (pulse.js), kept by its beings, each its own way: `pulse` slows as he meditates, as the world's
    // time does, and `live` never does (the garden dances while he sits). `sync(n, phase)`: the angle of a movement of n
    // beats. The wind, the water, the fire and the little lights keep no beat
    const pulse = createPulse(), live = createPulse();
    let onBeat = false, offBeat = false;    // (this frame a beat fell, or the half between two)
    const sync = (n, phase = 0) => turnOf(pulse.beats, n, phase);
    // (the pair of Samas played while he meditates beside them, LabSid.vue: they go where the page says, `drive`, and
    // the world colours and wakes round them as round him, but they gather nothing, `visitor` in update)
    let driven = null;

    // Where Juan's characters live (CRITTERS), in the cells of the grid between x0 and x1 and the depths d0 and d1:
    // [{ kind, x, d }]
    function critterSpots(x0, x1, d0, d1) {
        const out = [];
        for (let i = Math.max(0, Math.floor((x0 - ZONE_START) / ZONE) - 1); i <= Math.floor((x1 - ZONE_START) / ZONE) + 1; i++) {
            for (let j = Math.floor((d0 - D_START) / ZONE_D) - 1; j <= Math.floor((d1 - D_START) / ZONE_D) + 1; j++) {
                const side = -1, mx = ZONE_START + ZONE * (i + 0.5), md = D_START + ZONE_D * (j + 0.5);
                for (const [kind, C] of Object.entries(CRITTERS)) {
                    if (zoneOfCell(i).card !== HOME[kind]) continue;
                    const x = mx + side * C.dx * ZONE, d = md + C.dd * ZONE_D;
                    if (x >= x0 && x < x1 && d >= d0 && d < d1) out.push({ kind, x, d });
                }
                if (zoneOfCell(i).card === MEDITATOR.card) {
                    const x = mx + side * MEDITATOR.dx * ZONE, d = md + MEDITATOR.dd * ZONE_D;
                    if (x >= x0 && x < x1 && d >= d0 && d < d1) out.push({ kind: 'meditator', x, d });
                }
            }
        }
        return out;
    }

    // ---- making a stretch ----
    function make(index, row) {
        // (its numbers come from its world and where it is in that world's cell, not from where it is on the map: each
        // world has the same landscape on every visit however the worlds are shuffled, as what is planted in it. Only
        // near its edges, where two worlds blend, what stands there can change with its neighbour)
        const key = cellKey(index, row);
        const r = random(key * 7919 + 104729), items = [];
        const pick = (list) => list[Math.floor(r() * list.length)];
        const at = () => ({ x: index * STRETCH + r() * STRETCH, d: (row + r()) * PATCH + PATCH_OFF });
        const jitter = (p, a = 0.8) => [p[0] + (r() - 0.5) * a, p[1] + (r() - 0.5) * a];
        const sproutsFor = (rr) => {
            const v = rr(), n = v < 0.15 ? 0 : v < 0.75 ? 1 : 2, list = [];
            for (let i = 0; i < n; i++) {
                list.push(i === 0
                    ? { role: 'bead', pick: rr(), flip: 1, size: 0.95 + rr() * 0.1, tilt: -rr() * 0.06 - (n > 1 ? 0.08 : 0), phase: 0 }
                    : { role: 'bead', pick: rr(), flip: -1, size: 0.72 + rr() * 0.14, tilt: 0.22 + rr() * 0.12, phase: 1 + rr() * 2 });
            }
            return list;
        };
        const add = (item) => items.push({ id: `${index},${row}:${items.length}`, ...item });

        const tick = (x, d, big = 1) => {
            const s = (0.8 + r() * 0.6) * big, kind = r();
            let strokes;
            if (kind < 0.45) strokes = [[[-2, 0], [-7, -16]], [[2, 0], [6, -18]]];                    // v
            else if (kind < 0.65) strokes = [[[-4, 0], [-9, -13]], [[0, 0], [1, -19]], [[4, 0], [10, -14]]];   // a tuft
            else if (kind < 0.8) strokes = [[[-8, -2], [0, -14]], [[0, -14], [8, -2]]];               // ^
            else if (kind < 0.9) strokes = [[[-9, 0], [9, -1]]];                                      // -
            else strokes = [[[-11, 0], [-4, -4], [3, 0], [10, -4]]];                                  // ~
            add({ kind: 'tick', x, d, role: 'plant', pick: r(), strokes: strokes.map((st) => st.map((p) => jitter([p[0] * s, p[1] * s]))) });
        };

        // her tree and the zones' special places, where they stand (their stretch keeps clear round them)
        // (as far across as the widest keeps its ground clear: Gratitud's lake, and Paciencia's mycelium)
        const near = placesNear(index * STRETCH - 2500, (index + 1) * STRETCH + 2500, row * PATCH + PATCH_OFF - 1200, (row + 1) * PATCH + PATCH_OFF + 1200);
        for (const { P, x, d } of near) {
            if (x < index * STRETCH || x >= (index + 1) * STRETCH || row !== Math.floor((d - PATCH_OFF) / PATCH)) continue;
            if (P.kind === 'tree') add({ kind: 'tree', x, d, reach: 700, place: P, ...(P.quiet ? { speaker: 'spora', up: 1250 } : {}) });
            else add({ kind: 'place', x, d, reach: P.reach, place: P, scale: 1 });
        }
        // what grows round a place, where it is drawn round it ([name, across, back from its foot, size (below 0:
        // mirrored), sway]; in the stretch and the row it falls in itself). It is part of the place: it takes its colour
        // with it, and goes back to ink with it
        for (const { P, x, d } of near) {
            (P.garden ?? []).forEach(([name, dx, dd, scale, sway = 0, high = 0, squash = 1], n) => {
                const bx = x + dx, bd = d + dd;
                if (bx < index * STRETCH || bx >= (index + 1) * STRETCH || row !== Math.floor((bd - PATCH_OFF) / PATCH)) return;
                add({ kind: 'piece', name, x: bx, d: bd, scale: Math.abs(scale), flip: Math.sign(scale), sway, role: sway ? 'plant' : 'stone', pick: r(),
                    garden: { x, d, P }, high, squash, ...(P.kindle ? { ring: n } : {}), ...(P.inked?.includes(name) ? { inked: true } : {}), ...(P.vivid?.includes(name) ? { vivid: true } : {}) });
            });
        }
        // a lake by a place, lying on the ground (in the stretch and the row its middle falls in), part of it as its garden is
        for (const { P, x, d } of near) {
            if (!P.lake) continue;
            const [dx, dd, rx, rd] = P.lake, lx = x + dx, ld = d + dd;
            if (lx < index * STRETCH || lx >= (index + 1) * STRETCH || row !== Math.floor((ld - PATCH_OFF) / PATCH)) continue;
            add({ kind: 'lake', x: lx, d: ld, rx, rd, reach: rx, phase: r() * 10, garden: { x, d, P } });
        }
        // what of a place lies on the ground all round it (Khanti's flasks and tubes: its `floor`), in the stretch and the row
        // the place itself falls in, drawn under everything that stands
        for (const { P, x, d } of near) {
            if (!P.floor || x < index * STRETCH || x >= (index + 1) * STRETCH || row !== Math.floor((d - PATCH_OFF) / PATCH)) continue;
            add({ kind: 'floor', x, d, reach: 1200, garden: { x, d, P } });
        }
        // the characters round the places, each where it stands (in the stretch and the row its own place falls in)
        for (const { P, x, d } of near) {
            for (const name of P.crowd ?? []) {
                const at = PIECES[name].at, [, , w, h] = PIECES[name].box, u = PIECES[name].unit;
                const bx = x + (at[0] + w / 2 - P.anchor[0]) * u, bd = d - (at[1] + h - P.anchor[1]) * u * P.depthK;
                if (bx < index * STRETCH || bx >= (index + 1) * STRETCH || row !== Math.floor((bd - PATCH_OFF) / PATCH)) continue;
                add({ kind: 'being', name, x: bx, d: bd, place: P, home: `${x},${d}`, phase: r() * 10, reach: w * u });
            }
        }
        // nothing of the world stands on or just in front of them (as the camera moves it would cross them): her tree's
        // roots come forward
        // (nor where Juan's characters walk and sit, as far as they go, and a little round it)
        const homes = critterSpots(index * STRETCH - 800, (index + 1) * STRETCH + 800, row * PATCH + PATCH_OFF - 600, (row + 1) * PATCH + PATCH_OFF + 600);
        const roamOf = (kind) => CRITTERS[kind]?.roam ?? [140, 90];      // (Particular meditating does not roam: a little room round him)
        const clear = (p) => homes.every(({ kind, x, d }) => Math.abs(p.x - x) > roamOf(kind)[0] + 260 || Math.abs(p.d - d) > roamOf(kind)[1] + 220)
            && near.every(({ P, x, d }) => P.kind === 'tree'
                ? Math.abs(p.x - x) > 640 || p.d > d + 140 || p.d < d - 420
                : Math.abs(p.x - x) > P.clear.w || p.d > d + P.clear.back || p.d < d - P.clear.front);

        for (let n = 0, m = 34; n < m; n++) { const p = at(); if (clear(p)) tick(p.x, p.d); }
        // her pieces and the zone's own, spread: ferns (the big ones with their sprout), pebbles, now and then a stack of
        // them, and what its card has (between two zones, each piece is of one or the other, more of the nearer)
        let stackRoom = mod(index, STACK_EVERY[0]) === 0 && mod(row, STACK_EVERY[1]) === 0;
        for (let n = 0, m = Math.round((4 + r() * 3) * 0.8); n < m; n++) {
            const p = at();
            if (!clear(p)) continue;
            const z = zonesAt(p.x, p.d), home = pickZone(z, r()), list = [...SCATTER, ...home.own];
            let w = r() * list.reduce((t, k) => t + k.weight, 0), kind = list[0];
            for (const k of list) { w -= k.weight; if (w <= 0) { kind = k; break; } }
            let name = kind.names ? pick(kind.names) : kind.name;
            if (STACKS.has(name)) {
                if (stackRoom) stackRoom = false;
                else name = PLAIN[n % PLAIN.length];
            }
            // (no stone in his way round her tree: he can always walk behind its trunk)
            if (BLOCKS.has(name) && near.some(({ P, x, d }) => P.kind === 'tree' && Math.abs(p.x - x) < 700 && p.d > d)) continue;
            add({ kind: 'piece', name, x: p.x, d: p.d, scale: 0.6 + r() * 0.3, flip: r() < 0.5 ? -1 : 1, sway: kind.sway ?? 0,
                role: kind.colour === 'green' ? 'plant' : 'stone', pick: r(),
                zone: z, sprouts: WITH[name] ? sproutsFor(r) : undefined });
        }
        // Ciclos's tufts of grass, a few in every stretch of it, swaying
        for (let n = 0, m = 2 + Math.floor(r() * 3); n < m; n++) {
            const p = at(), z = zonesAt(p.x, p.d);
            if (!clear(p) || !pickZone(z, r()).grass) continue;
            add({ kind: 'piece', name: pick(GRASS), x: p.x, d: p.d, scale: 0.45 + r() * 0.35, flip: r() < 0.5 ? -1 : 1, sway: 0.7, role: 'plant', pick: r() });
        }
        // by day, little lights that move as butterflies (in the zone's colours) and bees do, low over the ground
        for (let n = 0, m = 1 + (r() < 0.35 ? 1 : 0); n < m; n++) {
            const p = at();
            add({ kind: r() < 0.6 ? 'butterfly' : 'bee', x: p.x, d: p.d, phase: r() * 100, role: 'bead', pick: r(), reach: 200 });
        }
        // fireflies, by night: a few in every stretch, low over the ground
        for (let n = 0, m = 2 + Math.floor(r() * 3); n < m; n++) {
            const p = at();
            add({ kind: 'firefly', x: p.x, d: p.d, high: 40 + r() * 120, phase: r() * 100, reach: 60 });
        }
        // streaks on the hills, as the card's: short brush strokes lying along the ground (pills with round ends, a little
        // curved, now and then two in a row) and a few small ovals, in the ground's other colour
        for (let n = 0, m = Math.round(12 + r() * 6); n < m; n++) {
            const p = at(), long = 22 + r() * 60, wide = 5 + r() * 6, bend = (r() - 0.5) * wide * 1.6, tilt = (r() - 0.5) * 6;
            if (!clear(p)) continue;
            const strokes = [{ long, wide, bend, tilt, dx: 0 }];
            if (r() < 0.3) strokes.push({ long: long * (0.3 + r() * 0.3), wide: wide * 0.9, bend: bend * 0.5, tilt, dx: long * 0.5 + 10 + r() * 12 });
            add({ kind: 'streak', x: p.x, d: p.d, strokes, oval: r() < 0.12 ? { rx: 14 + r() * 16, ry: 5 + r() * 4 } : null });
        }
        // a stipple on the ground, thinning out from its middle
        for (let n = 0, m = Math.round(1 + r() * 2); n < m; n++) {
            const p = at(), R = 70 + r() * 110, dots = [];
            if (!clear(p)) continue;
            for (let k = 0; k < 70; k++) {
                const a = r() * Math.PI * 2, t = Math.pow(r(), 0.7);
                dots.push([Math.cos(a) * R * t, Math.sin(a) * R * t * 0.3, 1.6 + r() * 2.4 * (1 - t)]);
            }
            add({ kind: 'stipple', x: p.x, d: p.d, dots, role: 'bead', pick: r() });
        }
        // now and then a seed on the ground, of the card of the zone where it lies (its own numbers, so the rest of the
        // world is where it always was)
        const rs = random(key * 104729 + 31);
        if (rs() < SEED_CHANCE) {
            const p = { x: index * STRETCH + rs() * STRETCH, d: (row + rs()) * PATCH + PATCH_OFF }, z = mainZone(zonesAt(p.x, p.d));
            const id = `seed:${index},${row}`;
            if (clear(p) && !taken.has(id)) add({ id, kind: 'seed', x: p.x, d: p.d, card: z.card, cardId: z.id, role: 'bead', pick: rs(), phase: rs() * 10, reach: 120 });
        }
        // the first seed of all, near him on the first visit (firstSeed), of the card of the zone where it lies
        if (firstSeed && !firstSeed.clear) clearOfPlaces(firstSeed);
        if (firstSeed && Math.floor(firstSeed.x / STRETCH) === index && Math.floor((firstSeed.d - PATCH_OFF) / PATCH) === row && !taken.has('seed:first')) {
            const z = mainZone(zonesAt(firstSeed.x, firstSeed.d));
            add({ id: 'seed:first', kind: 'seed', x: firstSeed.x, d: firstSeed.d, card: z.card, cardId: z.id, role: 'bead', pick: 0.5, phase: 2, reach: 120, beacon: true });
        }
        // the mark of the story in each cell of the grid that falls in this stretch, while there is a fragment to read
        // (its key: the zone's card and its row of the grid, so it is the same mark however the worlds were shuffled)
        // (made even while they are not out yet, `open`: they come into sight where they are)
        if (marks) {
            const n = zoneOrder.length;
            for (let i = Math.max(0, Math.floor((index * STRETCH - ZONE_START) / ZONE) - 1); i <= Math.floor(((index + 1) * STRETCH - ZONE_START) / ZONE) + 1; i++) {
                for (let j = Math.floor((row * PATCH - 180 - D_START) / ZONE_D) - 1; j <= Math.floor(((row + 1) * PATCH - 180 - D_START) / ZONE_D) + 1; j++) {
                    // (to one side or the other by its row, so along a row they are a whole zone apart and never two
                    // together; and none near the first one while it waits to be found)
                    const side = mod(j, 2) ? 1 : -1, x = ZONE_START + ZONE * (i + 0.5 + side * MARK.dx), d = D_START + ZONE_D * (j + 0.5 + MARK.dd);
                    if (x < index * STRETCH || x >= (index + 1) * STRETCH || row !== Math.floor((d + 180) / PATCH)) continue;
                    const f = marks.first;
                    if (f && !marks.found.includes('first') && Math.hypot(x - f.x, d - f.d) < MARK.alone) continue;
                    const key = `${zoneOfCell(i).card}:${mod(j, n)}`;
                    if (!marks.found.includes(key)) add({ kind: 'mark', key, x, d, role: 'bead', pick: 0.5, phase: (i * 3 + j) % 10, reach: 200 });
                }
            }
            const f = marks.first;
            if (f && !marks.found.includes('first') && Math.floor(f.x / STRETCH) === index && row === Math.floor((f.d + 180) / PATCH)) {
                add({ kind: 'mark', key: 'first', x: f.x, d: f.d, role: 'bead', pick: 0.5, phase: 3, reach: 200, big: 1.4 });
            }
        }
        // the Samas and the kitten, where they live in this stretch (with the kitten its mushrooms, which take their colour
        // with it)
        for (const { kind, x, d } of critterSpots(index * STRETCH, (index + 1) * STRETCH, row * PATCH + PATCH_OFF, (row + 1) * PATCH + PATCH_OFF)) {
            if (kind === 'meditator') { add({ kind: 'being', sad: true, name: MEDITATOR.name, x, d, home: '', phase: 0, reach: 300, speaker: 'particular', up: 470 }); continue; }
            const rc = random(cellKey(index, row) * 31 + CRITTER_SEED[kind]);
            add({ kind: 'being', critter: kind, name: CRITTER_NAME[kind], x, d, base: { x, d }, home: '',
                phase: rc() * 10, reach: 700, role: 'bead', pick: 0.5 });
            if (kind !== 'cat') continue;
            for (const [dx, dd, scale] of [[190, 40, 0.85], [-210, 100, 0.62], [70, 170, 0.48]]) {
                add({ kind: 'piece', name: 'anShrooms', x: x + dx, d: d + dd, scale, flip: rc() < 0.5 ? -1 : 1, sway: 0, role: 'plant', pick: rc(),
                    garden: { x, d, P: { reach: 300 } } });
            }
        }
        // what he has planted, wherever its world is now
        for (const g of garden) {
            for (const at of plantedAt(g, index * STRETCH, (index + 1) * STRETCH, row * PATCH + PATCH_OFF, (row + 1) * PATCH + PATCH_OFF)) items.push(plantedItem(g, at.x, at.d));
        }
        return items;
    }
    // A stretch's place in its world: the world (its card, and its row of the grid, as what is planted keeps it) and
    // where the stretch is in that world's cell, as one number
    function cellKey(index, row) {
        const x = index * STRETCH - ZONE_START, d = row * PATCH + PATCH_OFF - D_START;
        const i = Math.floor(x / ZONE), j = Math.floor(d / ZONE_D), n = zoneOrder.length;
        const li = Math.round((x - i * ZONE) / STRETCH), lj = Math.round((d - j * ZONE_D) / PATCH);
        const zone = ZONES.findIndex((z) => z === zoneOfCell(i));
        return (zone * n * (ZONE / STRETCH) + li) * (ZONE_D / PATCH) + lj;
    }
    // Where something planted is (it is kept by the zone it was planted in, its row of the grid and where in its cell, so
    // it is found again in its world however the worlds were shuffled), between x0 and x1 and the depths d0 and d1
    // (what was planted in a world now resting, December 2026, comes up in the world its kind now belongs to, in the
    // herbarium, where it was in its cell: `homeOf`)
    function plantedAt(g, x0, x1, d0, d1) {
        const k = zoneOrder.findIndex((z) => z.card === homeOf(g)), out = [];
        if (k < 0) return out;
        const d = D_START + g.dd, PD = ZONE_D;       // (each time round, so his garden is always there)
        for (let dd = d + PD * Math.ceil((d0 - d) / PD); dd < d1; dd += PD) {
            const x = ZONE_START + ZONE * k + g.dx;
            for (let xx = x + CYCLE_W * Math.max(0, Math.ceil((x0 - x) / CYCLE_W)); xx < x1; xx += CYCLE_W) out.push({ x: xx, d: dd });
        }
        return out;
    }
    // The world something planted is in: the one it was planted in or, that one resting, the world its kind belongs to in
    // the herbarium (any of them, always the same, for what is of no kind)
    function homeOf(g) {
        if (zoneOrder.some((z) => z.card === g.zone)) return g.zone;
        const card = HERBARIUM.find((h) => h.pictures.includes(g.name))?.card;
        if (zoneOrder.some((z) => z.card === card)) return card;
        let hash = 0;
        for (const ch of String(g.key ?? g.name)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
        return zoneOrder[hash % zoneOrder.length].card;
    }
    // It is one of its card's plants, in its card's own colours from the start, as big as the times he came back to it
    // say (and, planted now, sprouting out of the ground)
    function plantedItem(g, x, d) {
        const id = `plant:${g.key}:${Math.round(x)},${Math.round(d)}`;
        colour.set(id, 1);
        // (Transformación's seeds once grew its tree, small: those kept on the phone come up as another card's plant)
        if (g.name === 'trTree') [g.name, g.scale, g.sway] = ANY_PLANT[Math.floor((g.pick ?? 0.5) * ANY_PLANT.length)];
        return { id, kind: 'piece', name: g.name, x, d, scale: g.scale, flip: g.flip, sway: g.sway, role: 'plant', pick: g.pick ?? 0.5,
            star: g.card === STAR_SEED, planted: { g, now: g.visit === visit && g.at ? g.at : null } };
    }
    // Planting a seed of a card at (x, d): what to remember of it (and it starts to sprout there now)
    function plant(card, x, d, names = null) {
        const all = SEED_PLANTS[card] ?? ANY_PLANT, wanted = names && all.filter(([name]) => names.includes(name));
        const list = wanted?.length ? wanted : all, n = zoneOrder.length;
        const [name, scale, sway] = list[Math.floor(Math.random() * list.length)];
        const i = Math.floor((x - ZONE_START) / ZONE), j = Math.floor((d - D_START) / ZONE_D);
        const g = {
            key: `${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`, card, name, scale: scale * (0.9 + Math.random() * 0.2),
            flip: Math.random() < 0.5 ? -1 : 1, sway, pick: Math.random(), visit, at: performance.now(), steps: 0, born: Date.now(), days: 0,
            zone: zoneOfCell(i).card, j: mod(j, n), dx: x - (ZONE_START + ZONE * i), dd: d - (D_START + ZONE_D * j),
        };
        garden.push(g);
        by.set(g.key, true);                // (he is by it: it grows when he comes back)
        tended.add(g.key);                  // (and it has just sprouted: sitting by it again on this visit, it dances)
        sang.add(g.key);                    // (it sings once he has gone a little way off and comes past it again)
        // (its stretch may already be made: it goes into it now; the rest are made with it)
        const si = Math.floor(x / STRETCH), sj = Math.floor((d - PATCH_OFF) / PATCH), made = stretches.get(`${si},${sj}`);
        if (made) made.items.push(plantedItem(g, x, d));
        return g;
    }
    const stretch = (i, j) => { const key = `${i},${j}`; if (!stretches.has(key)) stretches.set(key, { i, items: make(i, j) }); return stretches.get(key).items; };
    // the patches over a stretch of floor: across, from x0 to x1, and in depth, from d0 to d1
    function* patches(x0, x1, d0, d1) {
        for (let i = Math.floor(x0 / STRETCH); i <= Math.floor(x1 / STRETCH); i++) {
            for (let j = Math.floor((d0 - PATCH_OFF) / PATCH); j <= Math.floor((d1 - PATCH_OFF) / PATCH); j++) yield* stretch(i, j);
        }
    }

    // The clouds of Ciclos, drifting slowly far away (they move little with the camera), where the card has them
    const sky = ciclos.clouds.map(([x, y, w, h, ax, ay], i) => ({ x: x / ciclos.size, y: y / 1300, w, h, ax, ay, speed: 5 + (i % 5) * 2.5 }));

    // ---- what moves ----
    const lifeOf = (item) => {
        if (!life.has(item.id)) life.set(item.id, { bend: 0 });
        return life.get(item.id);
    };
    const wind = (x) => 0.07 * Math.sin(time * 0.9 + x * 0.004) + 0.035 * Math.sin(time * 2.3 + x * 0.013);

    // A spore of light, now and then, on the wind: it comes in from beyond the screen on one side, a little behind him or
    // in front, high over the ground, drifting and bobbing, and crosses past him; walking under it he catches it (it is
    // a seed of the zone's card); missed, it goes on and is gone, and another comes later. Not while he sits
    function flySpore(dt, sid, pace) {
        if (!spore) {
            sporeIn -= dt;
            if (sporeIn > 0 || sid.sitting || sid.visitor) return;
            const side = Math.random() < 0.5 ? -1 : 1, d = sid.d + (Math.random() - 0.35) * 700, x = sid.x + side * 1500;
            const zone = zonesAt(sid.x, sid.d), z = mainZone(zone);
            spore = { id: `spore:${sporeCount++}`, kind: 'spore', x, d, h: 260 + Math.random() * 110, vx: -side * SPORE_SPEED * (0.8 + Math.random() * 0.4),
                phase: Math.random() * 10, card: z.card, cardId: z.id, role: 'bead', pick: Math.random(), reach: 260, zone };
            spore.P = colourOf(zone, 'bead', spore.pick);
            return;
        }
        spore.x += spore.vx * dt * Math.max(0.15, pace);
        spore.d += Math.sin(time * 0.7 + spore.phase) * 40 * dt;
        const dx = spore.x - sid.x, dd = (spore.d - sid.d) * 1.6;
        if (!sid.sitting && !sid.visitor && Math.hypot(dx, dd) < SPORE_PICK) {
            onSeed?.({ card: spore.card, id: spore.cardId, x: spore.x, d: spore.d, light: spore.P.light, up: spore.h + 30 * Math.sin(time * 1.3 + spore.phase) });
            spore = null;
        } else if (Math.sign(dx) === Math.sign(spore.vx) && Math.abs(dx) > 1900) spore = null;
        if (!spore) sporeIn = SPORE_EVERY[0] + Math.random() * (SPORE_EVERY[1] - SPORE_EVERY[0]);
    }
    // The eyes' life (EYES_AT): `calm` 0 open .. 1 closed, `blink`, and where they look (gx, gy: -1..1)
    function blinkLook(l, key, dt, near, sitting, lookX, startCalm) {
        const e = l[key] ??= { calm: startCalm ? 1 : 0, want: !!startCalm, t: 2 + Math.random() * 5, blink: 0, nextBlink: 1 + Math.random() * 3, gx: 0, gy: 0, tx: 0, ty: 0, glance: 1 };
        e.t -= dt;
        if (e.t <= 0) { e.want = !e.want; e.t = e.want ? 3 + Math.random() * 4 : 5 + Math.random() * 7; }
        const closed = near ? sitting : e.want;                 // (he comes: they open and look at him; he sits: they close)
        e.calm += ((closed ? 1 : 0) - e.calm) * Math.min(1, dt * (closed ? 2.5 : 5));
        if (!closed) {
            e.nextBlink -= dt;
            if (e.nextBlink <= 0) { e.blink = 0.16; e.nextBlink = 2.2 + Math.random() * 3.8; }
        }
        e.blink = Math.max(0, e.blink - dt);
        if (near) { e.tx = lookX; e.ty = -0.15; } else {
            e.glance -= dt;
            if (e.glance <= 0) { const still = Math.random() < 0.4; e.tx = still ? 0 : Math.random() * 2 - 1; e.ty = still ? 0 : Math.random() - 0.6; e.glance = 1.5 + Math.random() * 3; }
        }
        e.gx += (e.tx - e.gx) * Math.min(1, dt * 7); e.gy += (e.ty - e.gy) * Math.min(1, dt * 7);
    }
    // How Juan's characters move (CRITTERS): the Samas walk their figure of eight, slowing to a stop and turning to him
    // when he comes near (still: 0 walking .. 1 stopped), and the small one follows the big one on a spring, a little
    // behind it while it walks and at its side once it stops; the kitten sits, and now and then hops to another spot near its mushrooms (not while he is near)
    function roam(item, dt, sid) {
        const l = lifeOf(item), C = CRITTERS[item.critter], b = item.base;
        const dist = Math.hypot(item.x - sid.x, (item.d - sid.d) * 1.6), near = dist < C.stop && item !== driven;
        l.still = (l.still ?? 0) + ((near ? 1 : 0) - (l.still ?? 0)) * Math.min(1, dt * (near ? 2.5 : 0.8));
        const was = { x: item.x, d: item.d };
        if (item.critter === 'samas') {
            // (a step of the big one on every beat: always as fast, half its cycle a beat, a little faster or slower until
            // its foot falls on it)
            l.t ??= item.phase;
            const half = SAMA_LIMBS.big.cycle / 2, late = pulse.beats - (l.walk ?? 0) / half, lean = Math.max(-0.35, Math.min(0.35, late - Math.round(late)));
            l.t += dt * (half / BEAT) * (1 + lean) * (1 - l.still) / Math.hypot(C.roam[0] * Math.cos(l.t), 2 * C.roam[1] * Math.cos(2 * l.t));
            // (played, where the page takes them; let go, they walk back to their figure of eight at their own pace)
            const ex = b.x + C.roam[0] * Math.sin(l.t), ed = b.d + C.roam[1] * Math.sin(2 * l.t);
            l.played = Math.max(0, Math.min(1, (l.played ?? 0) + (item === driven ? dt * 1.5 : -dt * 0.5)));
            if (item === driven) { item.x = item.drive.x; item.d = item.drive.d; l.back = { x: item.x, d: item.d }; }
            else if (l.back) {
                const gx = ex - l.back.x, gd = ed - l.back.d, gl = Math.hypot(gx, gd), stepBy = Math.min(gl, 150 * dt);
                if (gl < 4) l.back = null;
                else { l.back.x += gx / gl * stepBy; l.back.d += gd / gl * stepBy; item.x = l.back.x; item.d = l.back.d; }
            }
            if (item !== driven && !l.back) { item.x = ex; item.d = ed; }
            // (the small one: where it wants to be, a little behind the big one while it walks and at its side once it
            // stops, not hidden behind it: on the side it already is, so it never crosses behind; and how far it has walked)
            const face = l.face ?? 1, h0 = l.heading ?? -Math.PI / 2;
            l.halt = (l.halt ?? 0) + ((l.moving ?? 0) < 0.3 ? 1 : -1) * dt * 1.2; l.halt = Math.max(0, Math.min(1, l.halt));
            if (l.halt < 0.05 || !l.side) l.side = Math.sign((l.sx ?? item.x) - item.x) || (sid.x >= item.x ? -1 : 1);
            const k = l.halt * l.halt * (3 - 2 * l.halt);
            const tx = item.x + (-Math.cos(h0) * 135) * (1 - k) + l.side * 175 * k;
            const td = item.d + (-Math.sin(h0) * 90 + 25) * (1 - k) + 15 * k;
            l.sx ??= tx; l.sd ??= td;
            const nx = l.sx + (tx - l.sx) * Math.min(1, dt * 2.2), nd = l.sd + (td - l.sd) * Math.min(1, dt * 2.2);
            // (its legs shorter: four of its steps to three of the big one's, falling together every three beats)
            const sLate = pulse.beats * 4 / 3 - (l.sWalk ?? 0) / (SAMA_LIMBS.small.cycle / 2);
            l.sWalk = (l.sWalk ?? 0) + Math.hypot(nx - l.sx, nd - l.sd) * (1 + 0.5 * (sLate - Math.round(sLate))); l.sMoving = Math.min(1, Math.hypot(nx - l.sx, nd - l.sd) / Math.max(dt, 1e-3) / 40);
            l.sFace = Math.abs(nx - l.sx) > dt * 4 ? Math.sign(nx - l.sx) : l.sFace ?? face;
            l.sTurn = (l.sTurn ?? l.sFace) + (l.sFace - (l.sTurn ?? l.sFace)) * Math.min(1, dt * 7);
            // (its heading: where it goes; still, as the big one looks)
            const sv = Math.hypot(nx - l.sx, nd - l.sd);
            l.sHeading = turnAngle(l.sHeading ?? h0, sv > dt * 6 ? Math.atan2(nd - l.sd, nx - l.sx) : l.aim ?? h0, dt * 5);
            l.sx = nx; l.sd = nd;
        } else if (item.critter === 'aura' || item.critter === 'huit') {
            // (Aura and Huit: a slow loop over the grass, still while he is near; they float, bobbing, in drawCritter;
            // Huit stops on the loop while he is down on the grass pecking, `down`)
            if (item.critter === 'huit') l.down = Math.max(0, Math.sin(sync(16, item.phase * 2))) ** 14;
            l.t = (l.t ?? item.phase) + dt * C.speed * (1 - l.still) * (1 - Math.min(1, (l.down ?? 0) * 3));
            item.x = b.x + C.roam[0] * Math.sin(l.t); item.d = b.d + C.roam[1] * Math.sin(l.t * 1.3 + 1);
        } else if (item.critter === 'fox') {
            // (the fox: now and then a trot to a spot near home, at his own pace; between them he sniffs about)
            l.next ??= C.wander[0] * (0.3 + 0.1 * item.phase);
            if (!l.trot && l.still < 0.2) {
                l.next -= dt;
                if (l.next <= 0 && onBeat) {
                    const r = (k) => (Math.sin(time * 12.9898 + item.phase * 78.233 + k) * 43758.5453) % 1;
                    const to = { x: b.x + C.roam[0] * r(1), d: b.d + C.roam[1] * r(2) };
                    l.trot = { from: { x: item.x, d: item.d }, to, u: 0, len: Math.max(0.6, Math.hypot(to.x - item.x, to.d - item.d) / 170) };
                    l.next = C.wander[0] + (C.wander[1] - C.wander[0]) * Math.abs(r(3));
                }
            }
            if (l.trot) {
                const T = l.trot;
                T.u = Math.min(1, T.u + dt / T.len);
                const e = T.u * T.u * (3 - 2 * T.u);
                item.x = T.from.x + (T.to.x - T.from.x) * e; item.d = T.from.d + (T.to.d - T.from.d) * e;
                if (T.u >= 1) l.trot = null;
            }
        } else {
            // (the kitten: a hop to a spot near its mushrooms, an arc half a beat long that lands on the beat, every few seconds)
            l.next ??= C.hop[0] * (0.3 + 0.1 * item.phase);
            if (!l.jump && l.still < 0.2) {
                l.next -= dt;
                if (l.next <= 0 && offBeat) {
                    const r = (k) => (Math.sin(time * 12.9898 + item.phase * 78.233 + k) * 43758.5453) % 1;
                    l.jump = { from: { x: item.x, d: item.d }, to: { x: b.x + C.roam[0] * r(1), d: b.d + C.roam[1] * r(2) }, u: 0 };
                    l.next = C.hop[0] + (C.hop[1] - C.hop[0]) * Math.abs(r(3));
                }
            }
            if (l.jump) {
                const J = l.jump;
                J.u = Math.min(1, J.u + dt / (BEAT / 2));
                const e = J.u * J.u * (3 - 2 * J.u);
                item.x = J.from.x + (J.to.x - J.from.x) * e; item.d = J.from.d + (J.to.d - J.from.d) * e;
                l.lift = Math.sin(Math.PI * J.u) * 70;
                if (J.u >= 1) { l.jump = null; l.lift = 0; }
            }
        }
        // which way it looks: where it goes, or to him once it has stopped
        const vx = item.x - was.x, moved = Math.hypot(vx, item.d - was.d);
        l.walk = (l.walk ?? 0) + moved;
        l.moving = (l.moving ?? 0) + (Math.min(1, moved / Math.max(dt, 1e-3) / 40) - (l.moving ?? 0)) * Math.min(1, dt * 6);
        const want = l.still > 0.5 ? Math.sign(sid.x - item.x) || 1 : Math.abs(vx) > dt * 3 ? Math.sign(vx) : l.face ?? 1;
        l.face = want; l.turn = (l.turn ?? want) + (want - (l.turn ?? want)) * Math.min(1, dt * 7);
        // their eyes: open, looking (at him once he is near) and blinking, or closed a while in calm; closed with him as he
        // meditates by them
        const close = Math.hypot(item.x - sid.x, (item.d - sid.d) * 1.6) < (C.stop ?? 600) * 1.2;
        const lookX = Math.max(-1, Math.min(1, (sid.x - item.x) / 350));
        if (item.critter === 'samas') { blinkLook(l, 'eyes', dt, close, sid.sitting, lookX, EYES_AT.sama.calm); blinkLook(l, 'sEyes', dt, close, sid.sitting, lookX, false); }
        else blinkLook(l, 'eyes', dt, close, sid.sitting, lookX, EYES_AT[item.critter]?.calm);
        if (item.critter === 'samas') {
            // (their heading on the floor, as his: where they go; stopped by him, three quarters to us and to him; still
            // a moment, to us)
            const going = moved > dt * 6;
            l.idle = going ? 0 : (l.idle ?? 0) + dt;
            l.aim = going ? Math.atan2(item.d - was.d, vx) : l.still > 0.5 ? (sid.x >= item.x ? -Math.PI / 4 : -Math.PI * 0.75) : l.idle > 0.5 ? -Math.PI / 2 : l.aim ?? -Math.PI / 2;
            l.heading = turnAngle(l.heading ?? -Math.PI / 2, l.aim, dt * 5);
        }
    }
    let sidAt = { x: 0, d: 0 };             // (where Sid is, for whoever looks at him)
    let dayCheck = 60;                      // (s to the next count of the days the garden has grown by)
    // (`sid.air`: his breath in a meditation, how much of it is on and how open what is `dist` away from him is, 0..1)
    let air = null;
    const airAt = { x: 0, d: 0 };
    function update(dt, sid) {
        air = sid.air ?? null; airAt.x = sid.x; airAt.d = sid.d;
        sidAt = sid;
        // (sid.pace: how fast the world's time goes; while he meditates it all but stops: the wind, the clouds; only the
        // colour keeps spreading out of him. The sun and the day go on as the person's own: `clockNow`)
        const pace = sid.pace ?? 1;
        time += dt * pace;
        const was = pulse.step(dt, pace);
        onBeat = pulse.crossed(0, was); offBeat = pulse.crossed(0.5, was);
        live.step(dt);
        clock = clockNow();
        if ((dayCheck -= dt) <= 0) { dayCheck = 60; byDays(true); }
        if (sid.sitting) {
            if (!ripple) ripple = { x: sid.x, d: sid.d, r: 0 };
            ripple.r = Math.min(1400, ripple.r + dt * 260);
        } else ripple = null;
        flySpore(dt, sid, pace);
        // (the Samas played, wherever they have gone: in their colours and alive)
        if (driven) { roam(driven, dt * pace, sid); colour.set(driven.id, 1); const dl = lifeOf(driven); dl.hop = Math.max(0, (dl.hop ?? 0) - dt * 2.4); }
        // the place he meditates at answers him (its glow grows while he sits there, and fades when he gets up)
        const at = sid.sitting ? placeAt(sid.x, sid.d) : null;
        const plantsNear = new Map();       // (how near he is to each plant: its nearest copy in the endless world)
        for (const { i, items } of stretches.values()) {
            if (Math.abs(i * STRETCH - sid.x) > 3000) {
                // (far from him, the characters and the places go back to ink, still, ready for the next time he comes)
                for (const item of items) {
                    if (item.kind !== 'being' && item.kind !== 'place' && !item.garden) continue;
                    const c0 = colour.get(item.id) ?? 0;
                    if (c0 > 0) colour.set(item.id, Math.max(0, c0 - dt * 0.4));
                }
                continue;
            }
            for (const item of items) {
                if (item === driven) continue;
                if (item.critter) roam(item, dt * pace, sid);
                if (item.kind !== 'place' && item.kind !== 'being') continue;
                const l = lifeOf(item), home = item.kind === 'place' ? `${item.x},${item.d}` : item.home;
                const want = at && `${at.x},${at.d}` === home && at.P === item.place ? 1 : 0;
                l.glow = (l.glow ?? 0) + (want - (l.glow ?? 0)) * Math.min(1, dt * (want ? 0.5 : 0.8));
                // (Viriya's ring catching from the staff one plant after another as he meditates there, going out
                // the other way when he gets up: how many are lit, in plants)
                if (item.kind === 'place' && item.place.kindle) {
                    l.fire = Math.max(0, Math.min(item.place.garden.length, (l.fire ?? 0) + dt * (l.glow > 0.6 ? KINDLE_PACE : -KINDLE_PACE * 2)));
                    kindled.set(home, l.fire);
                }
                if (item.kind !== 'being') continue;
                // it hops once when he comes near (and again only after he has gone a little way off), and leans to him
                const dist = Math.hypot(item.x - sid.x, (item.d - sid.d) * 1.6);
                if (dist < 300 && !l.near && !sid.sitting) { l.near = true; l.hop = 1; }
                if (dist > 520) l.near = false;
                l.hop = Math.max(0, (l.hop ?? 0) - dt * 2.4);
                const toward = dist < 700 ? Math.sign(sid.x - item.x) : 0;
                l.lean = (l.lean ?? 0) + (toward - (l.lean ?? 0)) * Math.min(1, dt * 2);
            }
            for (const item of items) {
                const dx = item.x - sid.x, dd = (item.d - sid.d) * 1.6, dist = Math.hypot(dx, dd);
                if (item.planted) { const k = item.planted.g.key; plantsNear.set(k, Math.min(plantsNear.get(k) ?? Infinity, dist)); }
                // a seed he walks over: he picks it up (it rises and goes, and the page counts it)
                if (item.kind === 'seed' && !taken.has(item.id) && !sid.sitting && !sid.visitor && dist < SEED_PICK) {
                    taken.add(item.id); lifeOf(item).up = 0;
                    onSeed?.({ card: item.card, id: item.cardId, x: item.x, d: item.d, light: item.P?.light });
                }
                if (item.kind === 'seed' && taken.has(item.id)) { const l = lifeOf(item); l.up = Math.min(1, (l.up ?? 0) + dt * 1.6); }
                // a mark of the story he walks over: found (it rises in light and goes; the page writes the next fragment)
                if (item.kind === 'mark') {
                    const l = lifeOf(item);
                    if (!marks.found.includes(item.key) && marks.open() && !sid.sitting && !sid.visitor && dist < MARK.pick) { marks.found.push(item.key); l.up = 0; onMark?.(item.key); }
                    if (marks.found.includes(item.key)) l.up = Math.min(1, (l.up ?? 1) + dt * 0.55);
                }
                // colour: as he walks by, and inside the wave while he sits (what grows round a place, with its place)
                let c = colour.get(item.id) ?? 0;
                const g = item.garden, from = g ? Math.hypot(g.x - sid.x, (g.d - sid.d) * 1.6) : dist;
                const near = item.kind === 'tree' ? 950 : item.kind === 'place' ? item.reach + 350 : item.kind === 'being' ? 800 : g ? g.P.reach + 350 : 170;
                if (from < near) c = Math.min(1, c + dt * 0.9 * (1 - from / near) * 2);
                // (the characters and the places go back to ink, still, once he has gone a good way off)
                else if ((item.kind === 'being' || item.kind === 'place' || g) && from > 1800) c = Math.max(0, c - dt * 0.4);
                if (ripple && Math.hypot(item.x - ripple.x, (item.d - ripple.d) * 1.6) < ripple.r) c = Math.min(1, c + dt * 1.4);
                if (c > 0 || colour.has(item.id)) colour.set(item.id, c);
                if (item.kind === 'tick' || (item.kind === 'piece' && item.sway)) {
                    // pushed aside as he walks through
                    const l = lifeOf(item), push = Math.abs(dd) < 50 && Math.abs(dx) < 70 ? Math.sign(dx || 1) * 0.8 * (1 - Math.abs(dx) / 70) : 0;
                    l.bend += (push - l.bend) * Math.min(1, dt * (push ? 10 : 3));
                }
            }
        }
        // what he planted grows a step each time he comes back to it, once he has gone away from it (the page keeps it)
        for (const g of garden) {
            const dist = plantsNear.get(g.key) ?? Infinity;
            // (it sings as he passes near it, walking; once, until he has gone a little way off)
            if (dist > SEED_SING.away) sang.delete(g.key);
            else if (dist < SEED_SING.near && !sang.has(g.key) && !sid.sitting) { sang.add(g.key); singPlant(g.key); onSing?.(sung(g)); }
            if (sid.visitor) continue;                                   // (the Samas only pass: nothing grows for them)
            if (dist > SEED_BACK.away) by.set(g.key, false);
            else if (dist < SEED_BACK.near && !by.get(g.key)) {
                by.set(g.key, true);
                if (returned.has(g.key)) continue;                          // (once a visit)
                if (grownOf(g, g.steps + 1) <= grownOf(g)) continue;        // (grown all it grows)
                returned.add(g.key);
                growing.set(g.key, { from: grownOf(g), at: performance.now() });
                g.steps += 1;
                onGrow?.(g);
            }
        }
    }

    // ---- drawing ----
    // The pen: a line through points, wide in its middle and finer at its ends, with round ends
    function pen(c, pts, width, color) {
        c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
        const n = pts.length - 1;
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n;
            c.lineWidth = width * (0.55 + 0.45 * Math.sin(Math.PI * t));
            c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[i + 1][0], pts[i + 1][1]); c.stroke();
        }
    }
    // A short mark: wide where it starts, to a point where it ends (as a pen lifting off the paper)
    function mark(c, a, b, width, color) {
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * width / 2, ny = dx / l * width / 2;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(a[0] + nx, a[1] + ny);
        c.quadraticCurveTo(a[0] + dx * 0.6 + nx * 0.6, a[1] + dy * 0.6 + ny * 0.6, b[0], b[1]);
        c.quadraticCurveTo(a[0] + dx * 0.6 - nx * 0.6, a[1] + dy * 0.6 - ny * 0.6, a[0] - nx, a[1] - ny);
        c.arc(a[0], a[1], width / 2, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
        c.fill();
    }

    // A soft round light at (x, y)
    function halo(c, x, y, radius, rgb, a) {
        if (a <= 0.01) return;
        const gr = c.createRadialGradient(x, y, 0, x, y, radius);
        gr.addColorStop(0, `rgba(${rgb.join(',')},${a})`); gr.addColorStop(1, `rgba(${rgb.join(',')},0)`);
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fill();
    }

    // One of her pieces at (left, top) and scale k: what is inside its line in cream, taking the colour P as it is
    // coloured (col), and its line in ink (a plant with nothing inside takes the colour in its line instead)
    // (layer: 'fill' or 'line' draws only that part, so the tree can put its crown's colour behind its trunk)
    function piece(c, name, left, top, k, P, col, tintLine = false, layer = 'both') {
        const box = boxOf(name), w = box[2] * k, h = box[3] * k, white = css(screen.white), inkCss = css(screen.ink);
        // (how wide it shows, in the canvas's pixels: each picture is drawn from its size nearest to that, tint())
        const m = c.getTransform(), px = w * Math.hypot(m.a, m.b);
        // one of Juan's pieces: cream inside at first and, as it is coloured, its own colours inside; its line always in
        // the ink (Sid's line in this zone), never coloured
        const paint = PIECES[name].paint && tint(`${name}-paint`, null, px);
        if (PIECES[name].paint) {
            const base = tint(`${name}-fill`, white, px), ink = tint(name, inkCss, px);
            if (base) c.drawImage(base, left, top, w, h);
            if (col > 0.01 && paint) { c.globalAlpha *= col; c.drawImage(paint, left, top, w, h); c.globalAlpha /= col; }
            if (ink) c.drawImage(ink, left, top, w, h);
            return;
        }
        // a piece of a card's scene: cream and ink at first, and as it is coloured, itself in its card's colours
        if (PIECES[name].colour && PICTURES[`${name}-colour`]) {
            const own = col > 0.01 && tint(`${name}-colour`, null, px);
            const base = PIECES[name].fill && tint(`${name}-fill`, white, px), ink = col < 0.99 && tint(name, inkCss, px);
            if (base) c.drawImage(base, left, top, w, h);
            if (ink) { c.globalAlpha *= 1 - col; c.drawImage(ink, left, top, w, h); c.globalAlpha /= 1 - col; }
            if (own) { c.globalAlpha *= col; c.drawImage(own, left, top, w, h); c.globalAlpha /= col; }
            return;
        }
        if (PIECES[name].fill && layer !== 'line') {
            const base = tint(`${name}-fill`, white, px), coloured = col > 0.01 && tint(`${name}-fill`, css(P.light), px);
            if (base) c.drawImage(base, left, top, w, h);
            if (coloured) { c.globalAlpha *= col; c.drawImage(coloured, left, top, w, h); c.globalAlpha /= col; }
            // its parts with a colour of their own (the mushrooms at the foot of the trunk), or none (cream)
            for (const part of PIECES[name].parts ?? []) {
                const Q = PALETTE[PART_COLOUR[part]], file = `${name}-${part}-fill`;
                const cream = tint(file, white, px), mine = Q && col > 0.01 && tint(file, css(Q.light), px);
                if (cream) c.drawImage(cream, left, top, w, h);
                if (mine) { c.globalAlpha *= col; c.drawImage(mine, left, top, w, h); c.globalAlpha /= col; }
            }
        }
        if (layer === 'fill') return;
        const ink = tint(name, inkCss, px), coloured = tintLine && col > 0.01 && tint(name, css(P.line ?? P.ink), px);
        if (ink) c.drawImage(ink, left, top, w, h);
        if (coloured) { c.globalAlpha *= col * 0.85; c.drawImage(coloured, left, top, w, h); c.globalAlpha /= col * 0.85; }
    }

    // Juan's characters, put together from their parts as he drew them (FEET: where each stands), alive once coloured
    // (a = col): a Sama walks stepping its feet in turn (each its half of the feet's picture, lifted), bobbing, its arms
    // swinging and its staff with them, its antennae swaying with its body; standing, it breathes; the small one, the
    // same, a little behind; the kitten breathes, swings its tail and blinks, and hops
    function drawCritter(c, item, l, a) {
        const u = PIECES.samaBody.unit, ph = item.phase;
        const at = (name, fx, g = FEET.ground) => { const [bx, by, w, h] = boxOf(name); return [bx - fx * u, by - g * u, w, h]; };
        const put = (name, fx, g) => { const [x, y] = at(name, fx, g); piece(c, name, x, y, 1, item.P, a, false); };
        // (its eyes in code: dots that look and blink, or the calm arcs of the drawing; `side`: which way it faces, so
        // looking at him is towards him; in ink and still, as drawn)
        const eyesOf = (who, fx, g, e, side) => {
            const E = EYES_AT[who], ink = css(screen.ink), calm = a > 0.5 ? e?.calm ?? (E.calm ? 1 : 0) : E.calm ? 1 : 0;
            const blink = a > 0.5 && e?.blink > 0 ? 0.15 : 1, gx = (e?.gx ?? 0) * (side || 1) * a, gy = (e?.gy ?? 0) * a;
            c.fillStyle = ink; c.strokeStyle = ink; c.lineCap = 'round';
            for (const [ex, ey] of E.at) {
                const x = (ex - fx) * u, y = (ey - g) * u, r = E.r * u;
                if (calm < 0.99) {
                    c.save(); c.globalAlpha *= 1 - calm;
                    c.beginPath(); c.ellipse(x + gx * r * 0.45, y + gy * r * 0.4, r * 0.95, r * blink * (1 - 0.6 * calm), 0, 0, Math.PI * 2); c.fill();
                    c.restore();
                }
                if (calm > 0.01) {
                    const w = E.w * u;
                    c.save(); c.globalAlpha *= calm; c.lineWidth = Math.max(2, r * 0.75);
                    c.beginPath(); c.moveTo(x - w, y - r * 0.2); c.quadraticCurveTo(x, y + r * 0.9, x + w, y - r * 0.2); c.stroke();
                    c.restore();
                }
            }
        };
        // (an arm or a leg: one soft curve through its elbow or knee, never a corner, round at its ends, as his)
        const limb = (a0, joint, end, width) => {
            const mid = { x: (a0.x + end.x) / 2, y: (a0.y + end.y) / 2 }, pull = { x: joint.x + (joint.x - mid.x) * 0.35, y: joint.y + (joint.y - mid.y) * 0.35 };
            c.strokeStyle = css(screen.ink); c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
            c.beginPath(); c.moveTo(a0.x, a0.y); c.quadraticCurveTo(pull.x, pull.y, end.x, end.y); c.stroke();
        };
        // One Sama: its legs walking as his (Sid's poses, the other leg half a cycle on; the hips as low as the lower foot
        // lets them, so a foot down never slides), seen along the way it goes (across, as far as it goes across; into the
        // distance or towards us, a little up or down the screen); its body, eyes and mark, Juan's, bobbing, breathing and
        // swaying from its feet; its arms in code, swinging against its legs, the near one holding the staff, Juan's
        const sama = (big, walk, moving, face, lift, heading) => {
            const fx = big ? FEET.sama : FEET.samita, L = big ? SAMA_LIMBS.big : SAMA_LIMBS.small, m = moving * a;
            const p = ((walk / L.cycle) % 1 + 1) % 1, hx = Math.abs(Math.cos(heading)), hz = Math.sin(heading), Kd = 0.35;
            const half = L.leg / 2 * u;
            const legs = [0, 1].map((i) => {
                const [T, K] = walkPose(p + i * 0.5, m, 1), S = (T - K) * DEG, Tr = T * DEG;
                const knee = { a: half * Math.sin(Tr), u: -half * Math.cos(Tr) };
                return { knee, ankle: { a: knee.a + half * Math.sin(S), u: knee.u - half * Math.cos(S) } };
            });
            const drop = Math.max(0, L.leg * u + Math.min(legs[0].ankle.u, legs[1].ankle.u));     // (lowered over the bent knee)
            const breathe = 1 + 0.025 * a * Math.sin(sync(4, ph + (big ? 0 : 1.6)));
            const sway = (0.04 * Math.sin(sync(6, ph + (big ? 0 : 2))) + wind(item.x) * 0.2) * a + 0.03 * m * Math.sin(p * Math.PI * 4);
            const seen = (h, q) => ({ x: h.x + hx * q.a, y: h.y - q.u - hz * q.a * Kd });
            c.save(); c.translate(0, -lift); c.scale(face, 1);
            // the legs, behind the fur they come out of
            legs.forEach((g, i) => {
                const hip = { x: L.hips[i] * u, y: L.hip * u + drop };
                limb(hip, seen(hip, g.knee), seen(hip, g.ankle), L.legW * u);
            });
            // the arms swing against the legs (the free one forward as the far leg goes back), a little behind them
            const swing = -Math.cos(Math.PI * 2 * (p - 0.06)) * m * hx;
            const A = big && L.arms, grip = A && { x: (A.staff.to[0] + swing * 14) * u, y: A.staff.to[1] * u + drop };
            if (big) {
                // the staff, in the hand that holds it: it goes with the hand and leans a little with the step
                const [sx, sy] = at('samaStaff', fx);
                c.save(); c.translate(grip.x, grip.y); c.rotate(0.05 * swing + 0.015 * a * Math.sin(sync(8, ph)));
                c.translate(-A.staff.to[0] * u, -A.staff.to[1] * u); piece(c, 'samaStaff', sx, sy, 1, item.P, a, false); c.restore();
            }
            // the body (and what is on it), lowered with the step, breathing, swaying from its feet
            c.save(); c.translate(0, drop); c.rotate(sway); c.scale(1 / Math.sqrt(breathe), breathe);
            put(big ? 'samaBody' : 'samitaBody', fx);
            if (big) { eyesOf('sama', fx, FEET.ground, l.eyes, Math.sign(face)); put('samaMark', fx); } else eyesOf('samita', fx, FEET.ground, l.sEyes, Math.sign(face));
            c.restore();
            if (big) {
                // (the shoulders go with the body; the free hand hangs and swings, a little out at rest)
                const sh = (q) => ({ x: q[0] * u, y: q[1] * u + drop });
                const s1 = sh(A.staff.from), len1 = Math.hypot(A.staff.to[0] - A.staff.from[0], A.staff.to[1] - A.staff.from[1]) * u * 0.56;
                const g1 = bend(s1, grip, len1, len1, { x: -0.6, y: -0.8 });
                limb(s1, g1.joint, g1.end, A.staff.w * u);
                const s2 = sh(A.free.from), rest = sh(A.free.to), r = Math.hypot(rest.x - s2.x, rest.y - s2.y);
                const ang = Math.atan2(rest.y - s2.y, rest.x - s2.x) - 0.45 * swing + 0.05 * a * Math.sin(sync(4, ph));
                const hand = { x: s2.x + Math.cos(ang) * r * 0.97, y: s2.y + Math.sin(ang) * r * 0.97 }, len2 = r * 0.53;
                const g2 = bend(s2, hand, len2, len2, { x: 1, y: -0.2 });
                limb(s2, g2.joint, g2.end, A.free.w * u);
            }
            c.restore();
        };
        const lift = l.lift ?? 0, hop = Math.sin(Math.PI * (l.hop ?? 0)) * 30 * a;
        if (item.critter === 'samas') {
            // (played: a warm light round the two, in the colour of their chakra, breathing)
            const played = l.played ?? 0;
            if (played > 0.01) {
                const sdx = (l.sx ?? item.x) - item.x, br = 1 + 0.06 * Math.sin(sync(4));
                c.save(); c.scale(1, 0.85);
                halo(c, sdx / 2, -170 / 0.85, 330 * br, SAMAS_LIGHT, 0.32 * played);
                c.restore();
                halo(c, sdx / 2, -4, 210, SAMAS_LIGHT, 0.22 * played);
            }
            // the small one, a little behind (drawn first, then the big one in front of it)
            const sdx = (l.sx ?? item.x) - item.x, sdd = (l.sd ?? item.d) - item.d;
            c.save(); c.translate(sdx, -sdd * 0.3);
            const sf = l.sFace ?? 1, sh = Math.sin(Math.PI * (l.hop ?? 0)) * 22 * a;
            sama(false, l.sWalk ?? 0, l.sMoving ?? 0, l.sTurn ?? sf, sh, l.sHeading ?? -Math.PI / 2);
            c.restore();
            sama(true, l.walk ?? 0, l.moving ?? 0, l.turn ?? 1, hop, l.heading ?? -Math.PI / 2);
            return;
        }
        if (item.critter === 'aura') {
            // Aura floats over the grass, bobbing, her bell pulsing as a jellyfish swims (squeezing and opening), each of
            // her six tentacles waving on its own from where it hangs, the wave running down them a little after the
            // pulse; her eyes, closed, breathe with her; her shadow lies on the grass under her
            const fx = FEET.aura, g = FEET.auraGround, float = (46 + 14 * Math.sin(sync(8, ph))) * a + hop;
            const pulse = Math.sin(sync(4, ph)), squeeze = 1 + 0.07 * a * pulse;
            c.save(); c.fillStyle = css(screen.ink); c.globalAlpha *= 0.1 * a; c.beginPath(); c.ellipse(0, 4, 90 * (1 - float / 400), 13, 0, 0, Math.PI * 2); c.fill(); c.restore();
            c.save(); c.scale(l.turn ?? 1, 1); c.translate(0, -float);
            for (let i = 1; i <= 6; i++) {
                const name = `auraT${i}`, [x, y, w] = at(name, fx, g), rx = x + w / 2, ry = y + 6;
                const wave = (0.09 * Math.sin(sync(4, ph) - i * 0.8 - 0.6) + 0.04 * Math.sin(sync(2) + i * 1.7)) * a - 0.06 * a * pulse * (i < 4 ? -1 : 1);
                c.save(); c.translate(rx, ry - (squeeze - 1) * 40); c.rotate(wave); c.scale(1 + 0.04 * a * pulse * (i % 2 ? 1 : -1), 1 - 0.05 * a * pulse); c.translate(-rx, -ry);
                put(name, fx, g); c.restore();
            }
            const [bx, by, bw, bh] = at('auraBell', fx, g), cx = bx + bw / 2, cy = by + bh;
            c.save(); c.translate(cx, cy); c.scale(1 / squeeze, squeeze); c.translate(-cx, -cy);
            put('auraBell', fx, g);
            eyesOf('aura', fx, g, l.eyes, Math.sign(l.turn ?? 1));
            c.restore();
            c.restore();
            return;
        }
        if (item.critter === 'fox') {
            // Vulpes: his tail wags from where it leaves his body (faster as he trots, a slow sweep standing), he bobs
            // as he trots, sniffs about (his head dipping to the grass now and then) and blinks
            const fx = FEET.fox, g = FEET.foxGround, trot = l.trot ? 1 : 0, m = (l.moving ?? 0) * a;
            const bob = Math.abs(Math.sin(sync(1))) * 9 * m, breathe = 1 + 0.02 * a * Math.sin(sync(4, ph));
            const sniff = trot ? 0 : Math.max(0, Math.sin(sync(8, ph * 2))) ** 6;
            c.save(); c.scale(l.turn ?? 1, 1); c.translate(0, -lift - hop - bob);
            const rx = (TAIL.fox[0] - fx) * u, ry = (TAIL.fox[1] - g) * u;
            c.save(); c.translate(rx, ry); c.rotate(a * (0.2 * (1 - m / Math.max(a, 0.01)) * Math.sin(sync(4, ph)) + 0.35 * m * Math.sin(sync(1))) + 0.06 * a * Math.sin(sync(1))); c.translate(-rx, -ry);
            put('foxTail', fx, g); c.restore();
            const [bx, by, bw, bh] = at('foxBody', fx, g), px = bx + bw * 0.4, py = by + bh;
            c.save(); c.translate(px, py); c.rotate(0.16 * a * sniff + 0.02 * a * Math.sin(sync(8, ph))); c.scale(1 / Math.sqrt(breathe), breathe); c.translate(-px, -py);
            put('foxBody', fx, g);
            eyesOf('fox', fx, g, l.eyes, Math.sign(l.turn ?? 1));
            c.restore();
            c.restore();
            return;
        }
        if (item.critter === 'huit') {
            // Huit, the bird: half flying, as Aura floats (roam): low over the grass, fluttering (a quick little rise
            // and fall, squashing and stretching with each beat), leaning into his way, and now and then dropping to
            // the grass to peck; his shadow on the grass under him, smaller the higher he is
            const fx = FEET.huit, g = FEET.huitGround, breathe = 1 + 0.03 * a * Math.sin(sync(4, ph));
            const down = l.down ?? 0, peck = down * Math.max(0, Math.sin(sync(1))) ** 2;
            const beat = Math.sin(sync(0.5)), flap = (1 - down) * a;
            const float = ((110 + 30 * Math.sin(sync(6, ph))) * (1 - down) + 8 * beat * flap) * a + hop;
            const lean = 0.12 * a * (l.moving ?? 0.6) * (1 - down), bob = 0.04 * a * Math.sin(sync(1)) * down;
            c.save(); c.fillStyle = css(screen.ink); c.globalAlpha *= 0.14 * a; c.beginPath(); c.ellipse(0, 4, 70 * (1 - float / 400), 10, 0, 0, Math.PI * 2); c.fill(); c.restore();
            c.save(); c.scale(l.turn ?? 1, 1); c.translate(0, -lift - float);     // (drawn facing right, as the kitten)
            const [bx, by, bw, bh] = at('huitBody', fx, g), px = bx + bw * 0.45, py = by + bh, sq = 1 + 0.05 * beat * flap;
            c.save(); c.translate(px, py); c.rotate(0.35 * a * peck + bob + lean); c.scale(1 / Math.sqrt(breathe * sq), breathe * sq); c.translate(-px, -py);
            put('huitBody', fx, g);
            eyesOf('huit', fx, g, l.eyes, Math.sign(l.turn ?? 1));
            c.restore();
            c.restore();
            return;
        }
        // the kitten
        const face = l.turn ?? 1, fx = FEET.cat, breathe = 1 + 0.02 * a * Math.sin(sync(4, ph));
        c.save(); c.scale(face, 1); c.translate(0, -lift - hop);
        // its tail swings from where it leaves the body, slowly, and now and then flicks
        const [tx, ty, tw, th] = at('catTail', fx), rx = tx + tw * 0.92, ry = ty + th;
        const flick = Math.max(0, Math.sin(sync(8, ph * 1.7))) ** 8;
        c.save(); c.translate(rx, ry); c.rotate(0.22 * a * Math.sin(sync(4, ph)) + 0.06 * a * Math.sin(sync(2, ph)) + 0.25 * a * flick * Math.sin(sync(0.5))); c.translate(-rx, -ry);
        put('catTail', fx); c.restore();
        c.save(); c.scale(1 / Math.sqrt(breathe), breathe); c.rotate(0.03 * a * Math.sin(sync(8, ph)));
        put('catBody', fx);
        eyesOf('cat', fx, FEET.ground, l.eyes, Math.sign(face));
        c.restore();
        c.restore();
    }

    // Sad meditating (MEDITATOR): in the zone's ink and white until Sid comes, then in his own lilac; he breathes
    // slowly, sways a touch and glows while Sid meditates beside him
    function drawSad(c, item, l, col) {
        const g = l.glow ?? 0, k = MEDITATOR.k;
        // (woken by Sid sitting beside him: his eyes open and look at Sid, with a little start that settles)
        l.eyes = (l.eyes ?? 0) + ((l.awake ? 1 : 0) - (l.eyes ?? 0)) * Math.min(1, 1 / 20);
        l.start = Math.max(0, (l.start ?? 0) - 1 / 40);
        const lift = Math.sin(Math.PI * (l.start ?? 0)) * 40, look = Math.max(-1, Math.min(1, (sidAt.x - item.x) / 400));
        if (g > 0.01) {
            const gr = c.createRadialGradient(0, -260 * k, 0, 0, -260 * k, 420 * k);
            gr.addColorStop(0, `rgba(233,221,251,${0.4 * g})`); gr.addColorStop(1, 'rgba(233,221,251,0)');
            c.fillStyle = gr; c.beginPath(); c.arc(0, -260 * k, 420 * k, 0, Math.PI * 2); c.fill();
        }
        c.save(); c.translate(0, -lift); c.scale(k, k);
        drawLotus(c, { ink: mixRgb(screen.ink, SAD.ink, col), white: mixRgb(screen.white, SAD.white, col),
            breath: Math.sin(sync(10)), sway: 0.015 * col * Math.sin(sync(16)), open: l.eyes, look: look * l.eyes });
        c.restore();
    }

    function drawItem(c, item) {
        // (the colours it takes are those of the zone where it stands, worked out once)
        item.zone ??= zonesAt(item.x, item.d);
        item.P ??= colourOf(item.zone, item.role, item.pick);
        const col = item.inked ? 0 : item.vivid ? 1 : colour.get(item.id) ?? 0, P = item.P, line = mixRgb(screen.ink, P.line ?? P.ink, col * 0.8);
        // the marks of the ground (its grass, its stipple) are in its detail colour: yellow by day, mustard by night
        const mark_ = item.kind === 'tick' || item.kind === 'stipple' ? mixRgb(detailRgb(), P.line ?? P.ink, col * 0.8) : line;
        const l = life.get(item.id);
        switch (item.kind) {
        case 'tick': {
            const lean = wind(item.x) * 0.6 + (l?.bend ?? 0) * 0.9;
            c.save(); c.rotate(lean);
            for (const st of item.strokes) {
                if (st.length === 2) mark(c, st[0], st[1], LINE * 0.8, mark_);
                else pen(c, st, LINE * 0.7, mark_);
            }
            c.restore();
            break;
        }
        case 'piece': {
            // one of her pieces, standing on its foot (the bottom of its box), swaying if it is a plant
            // (what he planted: as big as it has grown, and planted now, sprouting out of the ground with a little light)
            // (coming back to it, it grows a step: up softly, a little past and back, with a light at its foot)
            let grow = 1;
            if (item.planted) {
                const pl = item.planted, now = performance.now(), u = pl.now == null ? 1 : Math.min(1, (now - pl.now) / 1000 / SEED_SPROUT);
                let grown = grownOf(pl.g);
                const step = growing.get(pl.g.key);
                if (step) {
                    const v = Math.min(1, (now - step.at) / 1000 / SEED_GREW);
                    if (v >= 1) growing.delete(pl.g.key);
                    grown = step.from + (grown - step.from) * (1 - (1 - v) ** 3 * Math.cos(v * 7));
                    halo(c, 0, -30, 190, [255, 244, 200], 0.5 * Math.sin(Math.PI * v));
                }
                grow = grown * (u >= 1 ? 1 : 1 - (1 - u) ** 3 * Math.cos(u * 9));
                if (u < 1) {
                    // born out of the ground: the earth opens round its foot and crumbs of it are thrown up and fall back
                    halo(c, 0, -20, 160 * (1 - u * 0.5), [255, 244, 200], 0.55 * (1 - u));
                    const open = Math.sin(Math.PI * Math.min(1, u * 2.2));
                    c.save(); c.fillStyle = line; c.globalAlpha *= 0.35 * open;
                    c.beginPath(); c.ellipse(0, 0, 70 * open, 12 * open, 0, 0, Math.PI * 2); c.fill();
                    c.restore();
                    c.fillStyle = line;
                    const t = Math.min(1, u * 2.5);
                    if (t < 1) for (let n = 0; n < 9; n++) {
                        const ang = -Math.PI * (0.15 + 0.7 * ((n * 0.618) % 1)), sp = 160 + 90 * ((n * 0.37) % 1);
                        const px = Math.cos(ang) * sp * t, py = Math.sin(ang) * sp * t + 380 * t * t;
                        if (py > 4) continue;
                        c.beginPath(); c.arc(px, py, 6 * (1 - t * 0.5), 0, Math.PI * 2); c.fill();
                    }
                }
                if (grow <= 0.01) break;
            }
            const box = boxOf(item.name), k = item.scale * grow;
            let lean = item.sway ? wind(item.x) * item.sway + (l?.bend ?? 0) * 0.5 : 0;
            c.save();
            // (touched it wiggles; by him in lotus it dances: it sways to a beat, bounces, stretching and squashing, in a light)
            const dance = item.planted && dancing.get(item.planted.g.key);
            if (dance) {
                const t = (performance.now() - dance.at) / 1000, long = dance.long ? SEED_DANCE : dance.sing ? SEED_SING.long : SEED_WIGGLE;
                if (t >= long) dancing.delete(item.planted.g.key);
                else if (dance.sing) {
                    // (singing: it rises a little, sways once and glows, as a note rings and fades)
                    const env = Math.sin(Math.PI * Math.min(1, t / long));
                    lean += Math.sin(Math.PI * 2 * t / long) * 0.12 * env;
                    c.translate(0, -8 * env);
                    c.scale(1, 1 + 0.05 * env);
                    halo(c, 0, -box[3] * k * 0.5, box[3] * k * 0.7, [255, 244, 200], 0.3 * env);
                } else if (dance.long) {
                    const env = Math.sin(Math.PI * Math.min(1, t / long)) ** 0.5, beat = live.beats;        // (it comes down on each beat)
                    const bounce = Math.abs(Math.sin(Math.PI * beat));
                    lean += Math.sin(Math.PI * beat) * 0.2 * env;
                    c.translate(0, -bounce * 18 * env);
                    c.scale(1 - 0.06 * bounce * env, 1 + 0.08 * bounce * env);
                    halo(c, 0, -box[3] * k * 0.5, box[3] * k * 0.8, [255, 244, 200], 0.35 * env);
                } else {
                    const fade = Math.exp(-t * 4);
                    lean += Math.sin(t * 22) * 0.16 * fade;
                    c.scale(1 + 0.05 * fade * Math.sin(t * 22 + 1.5), 1 - 0.06 * fade * Math.sin(t * 22 + 1.5));
                    halo(c, 0, -box[3] * k * 0.5, box[3] * k * 0.6, [255, 244, 200], 0.3 * fade);
                }
            }
            // (a plant of Viriya's ring: lit from the staff's spiral, a flame flies to it and it catches, a warm light
            // behind it and a little flame flickering on its top; `project` is where a point of the ground round it is)
            let kindle = null;
            if (item.ring != null && item.project) {
                const f = (kindled.get(`${item.garden.x},${item.garden.d}`) ?? 0) - item.ring, lit = Math.max(0, Math.min(1, (f - 0.6) / 0.3));
                const topY = -box[3] * k * 0.92, flick = 0.85 + 0.15 * Math.sin(time * 11 + item.ring * 2);
                if (lit > 0) halo(c, 0, -box[3] * k * 0.55, box[3] * k * 0.9, [250, 207, 39], 0.45 * lit * flick);
                const base = c.getTransform();
                kindle = () => {
                    c.save(); c.setTransform(base);
                    if (lit > 0) {
                        halo(c, 0, topY, 95 * lit, [255, 170, 60], 0.8 * lit * flick);
                        halo(c, 0, topY, 26 * lit, [255, 240, 190], 0.9 * lit * flick);
                        if (lit < 1) halo(c, 0, topY, 220, [255, 230, 160], 0.5 * Math.sin(Math.PI * lit));
                    }
                    if (f > 0 && f < 0.6) {
                        // (the flame on its way, along an arc from the spiral, with a few sparks behind it)
                        const [sw, sh] = [boxOf('viStaff')[2] * STAFF_K, boxOf('viStaff')[3] * STAFF_K], from = item.project(item.garden.x - item.x + sw * 0.33, item.garden.d - item.d, sh * 0.94);
                        if (from) for (let n = 4; n >= 0; n--) {
                            const t = Math.max(0, f / 0.6 - n * 0.04), x2 = from[0] + (0 - from[0]) * t, y2 = from[1] + (topY - from[1]) * t - 260 * Math.sin(Math.PI * t);
                            halo(c, x2, y2, n ? 14 - n * 2 : 50, n ? [255, 190, 90] : [255, 200, 90], n ? 0.6 - n * 0.1 : 0.85);
                            if (!n) halo(c, x2, y2, 14, [255, 248, 220], 1);
                        }
                    }
                    c.restore();
                };
            }
            // (what floats over the ground at its own depth, as Sacca's little clouds: high up, drifting slowly to and fro)
            if (item.high) c.translate(60 * Math.sin(time * 0.05 + item.x * 0.001), -item.high + 10 * Math.sin(time * 0.4 + item.x * 0.003));
            // (a meditation: it opens with his breath in and closes with his breath out, a little later the farther it is)
            if (item.sway && air?.on > 0.01) {
                const dx = item.x - airAt.x, open = (air.of(Math.hypot(dx, (item.d - airAt.d) * 1.6)) * 2 - 1) * air.on;
                lean += Math.sign(dx) * 0.05 * open;
                c.scale(1 + 0.09 * open, 1 + 0.07 * open);
            }
            c.rotate(lean); c.scale(item.flip * (item.squash ?? 1), 1);
            // what grows out of it (the big fern's sprouts), behind its fronds, from where she drew it, bending a little more
            // (each round the foot of its stem, the second the other way and a little out of step)
            const extra = WITH[item.name];
            for (const sp of (extra && item.sprouts) || []) {
                const own = boxOf(extra.name), foot = extra.foot * UNIT;
                const fx = (own[0] - box[0] + foot) * k - box[2] * k / 2, fy = (own[1] + own[3] - box[1]) * k - box[3] * k;
                c.save(); c.translate(fx, fy);
                c.rotate(lean * extra.sway + sp.tilt + (sp.phase ? wind(item.x + sp.phase * 400) * 0.3 : 0));
                c.scale(sp.flip * sp.size, sp.size);
                sp.P ??= colourOf(item.zone, sp.role, sp.pick);
                piece(c, extra.name, -foot * k, -own[3] * k, k, sp.P, col, !PIECES[extra.name].fill);
                c.restore();
            }
            piece(c, item.name, -box[2] * k / 2, -box[3] * k, k, P, col, !PIECES[item.name].fill);
            kindle?.();
            // (a stalk's little light at its tip, Pañña's: it glows, more by night and as he meditates by its place)
            const tip = LIGHTS[item.name];
            if (tip) {
                const lx = (tip[0] - 0.5) * box[2] * k, ly = (tip[1] - 1) * box[3] * k, r = tip[2] * box[2] * k, on = 0.5 + 0.5 * night();
                const breath = 0.85 + 0.15 * Math.sin(time * 1.3 + item.x * 0.01);
                halo(c, lx, ly, r * 4, [255, 228, 125], (0.25 + 0.4 * on) * breath * (0.4 + 0.6 * col));
                // (the light fills the hole of its ring, under the ring's line, which is drawn again over it)
                c.fillStyle = mixRgb(screen.white, [255, 228, 125], col); c.beginPath(); c.arc(lx, ly, r * 1.1, 0, Math.PI * 2); c.fill();
                piece(c, item.name, -box[2] * k / 2, -box[3] * k, k, P, col, !PIECES[item.name].fill);
            }
            // by night the mushrooms and the glowing plants let go of spores, which rise from them and fade
            const dark = night();
            if (dark > 0.05 && SPORES.has(item.name)) {
                const seed = (item.x * 0.013) % 10;
                for (let n = 0; n < 4; n++) {
                    const t = (time * 0.11 + n / 4 + seed) % 1, a = dark * Math.sin(Math.PI * t) * 0.85;
                    const sx = (Math.sin(t * 5 + n * 2.1 + seed) * 0.25 + (n / 3 - 0.5) * 0.4) * box[2] * k, sy = -box[3] * k * 0.75 - t * 170;
                    c.fillStyle = `rgba(255,248,220,${a})`; c.beginPath(); c.arc(sx, sy, 2.6 + 1.4 * (1 - t), 0, Math.PI * 2); c.fill();
                }
            }
            // the young fern's little light, in its ring: it breathes, and shines more by night
            if (item.name === 'trFern') {
                const lx = (FERN_LIGHT.x - 0.5) * box[2] * k, ly = (FERN_LIGHT.y - 1) * box[3] * k, r = FERN_LIGHT.r * box[2] * k;
                const breath = 0.8 + 0.2 * Math.sin(time * 1.7 + item.x * 0.01);
                halo(c, lx, ly, r * 5, FERN_LIGHT.rgb, (0.35 + 0.4 * dark) * breath);
                c.fillStyle = `rgba(${FERN_LIGHT.rgb.join(',')},${0.9 * breath})`;
                c.beginPath(); c.arc(lx, ly, r, 0, Math.PI * 2); c.fill();
            }
            // what grew from a seed of light twinkles by night, a few stars round its top
            if (item.star && dark > 0.05) {
                const top = -box[3] * k * 0.8;
                halo(c, 0, top, box[2] * k * 0.5, STAR_LIGHT, 0.18 * dark);
                for (let n = 0; n < 5; n++) {
                    const tw = Math.max(0, Math.sin(time * (1.3 + n * 0.37) + n * 2.1 + item.x * 0.01)) ** 3;
                    const sx = Math.cos(n * 2.4) * box[2] * k * 0.42, sy = top + Math.sin(n * 2.4) * box[3] * k * 0.3;
                    c.fillStyle = `rgba(${STAR_LIGHT.join(',')},${dark * (0.25 + 0.75 * tw)})`;
                    c.beginPath(); c.arc(sx, sy, 2 + 3 * tw, 0, Math.PI * 2); c.fill();
                }
            }
            c.restore();
            break;
        }
        case 'mark': {
            // the labyrinth, only white and cream (no colour of its zone), floating and breathing: drawn with its line
            // (MARK.line) or as dots of light, each twinkling on its own in a soft glow; with its column of light up to the sky; found, a light runs
            // through it from its outside to its middle, then it rises and fades
            const up = l?.up ?? 0, dots = maze();
            if (!dots || up >= 1 || !marks?.open() && up === 0) break;
            const t = time + item.phase, breath = 0.5 + 0.5 * Math.sin(t * 1.4), K = MARK.size * (item.big ?? 1);
            const run = Math.min(1, up / 0.45), go = Math.max(0, (up - 0.45) / 0.55), a = 1 - go;
            const y = -MARK.high - 8 * Math.sin(t * 0.9) - go * 160;
            c.fillStyle = `rgba(20,50,70,${0.07 * a})`; c.beginPath(); c.ellipse(0, 0, K * 0.3, K * 0.06, 0, 0, Math.PI * 2); c.fill();
            c.globalAlpha *= a;
            // the column of light, from the ground up to the sky, fading upwards, so it is found from afar (soft at its
            // sides: a few bands, the wider the fainter)
            const col = c.createLinearGradient(0, 0, 0, -2600);
            col.addColorStop(0, `rgba(255,248,226,${0.3 + 0.1 * breath})`); col.addColorStop(1, 'rgba(255,248,226,0)');
            c.fillStyle = col;
            for (const [w, al] of [[27, 0.35], [14, 0.5], [5.5, 0.9]]) { c.globalAlpha *= al; c.fillRect(-w / 2, -2600, w, 2600); c.globalAlpha /= al; }
            halo(c, 0, y, K * (0.75 + 0.08 * breath + 0.5 * run), CREAM_LIGHT, 0.22 + 0.08 * breath + 0.4 * run);
            if (MARK.line) {
                // drawn with its line, as the icon is: cream, in a soft glow, breathing; the light that runs in is white,
                // over all of the line outside a circle closing in on its middle
                const sc = K / 40, far = 20;
                mazeShape ??= new Path2D(labIcon.match(/\sd="([^"]+)"/)?.[1] ?? '');
                c.save(); c.translate(0, y); c.scale(sc, sc); c.translate(-20, -20.5);
                c.shadowColor = 'rgba(255,246,220,0.9)'; c.shadowBlur = 10;
                c.globalAlpha *= 0.85 + 0.15 * breath;
                c.fillStyle = 'rgb(255,246,220)'; c.fill(mazeShape, 'evenodd');
                if (run > 0) {
                    c.beginPath(); c.rect(-10, -10, 60, 60); c.arc(20, 20.5, Math.max(0, (1 - run) * far), 0, Math.PI * 2);
                    c.clip('evenodd');
                    c.shadowColor = 'rgba(255,255,255,1)'; c.shadowBlur = 18;
                    c.fillStyle = 'rgb(255,255,255)'; c.fill(mazeShape, 'evenodd');
                }
                c.restore();
            } else for (const [u, v, r, ph] of dots) {
                const lit = Math.max(0, Math.min(1, (run - (1 - r)) * 4));           // (the light comes in from outside)
                const tw = 0.75 + 0.25 * Math.sin(t * 2.3 + ph), x = u * K, yy = y + v * K, size = K * 0.02 * tw * (1 + 0.5 * lit);
                halo(c, x, yy, K * 0.045, CREAM_LIGHT, 0.35 + 0.5 * lit);
                c.fillStyle = lit > 0.5 || ph > 3.15 ? 'rgb(255,255,255)' : 'rgb(255,246,220)';     // (white and cream)
                c.beginPath(); c.arc(x, yy, size, 0, Math.PI * 2); c.fill();
            }
            // (its middle, a particle of light: everything started from a particle)
            halo(c, 0, y, K * (0.1 + 0.15 * run), [255, 250, 230], 0.6 + 0.2 * breath + 0.2 * run);
            c.fillStyle = 'rgb(255,255,255)'; c.beginPath(); c.arc(0, y, K * (0.022 + 0.004 * breath), 0, Math.PI * 2); c.fill();
            break;
        }
        case 'tree': {
            // the octave's seven notes heard (LabSid.vue): Sporá's tree calls from afar with a column of light in the seven
            // colours of the chakras, from Do at its left to Si, rising behind its crown to the sky (as a mark's column)
            const call = item.speaker === 'spora' ? octaveCall?.() : null;
            if (call?.length) {
                const breath = 0.5 + 0.5 * Math.sin(time * 1.2), band = 7, H = 3000;
                c.save();
                call.forEach((hex, i) => {
                    const [r, g, b] = [1, 3, 5].map((j) => parseInt(hex.slice(j, j + 2), 16));
                    const col = c.createLinearGradient(0, 0, 0, -H);
                    col.addColorStop(0, `rgba(${r},${g},${b},${0.32 + 0.12 * breath})`); col.addColorStop(1, `rgba(${r},${g},${b},0)`);
                    c.fillStyle = col;
                    c.fillRect((i - call.length / 2) * band, -H, band, H);
                });
                // (a soft glow round it, cream, so it reads by day too)
                const glow = c.createLinearGradient(0, 0, 0, -H);
                glow.addColorStop(0, `rgba(255,248,226,${0.16 + 0.06 * breath})`); glow.addColorStop(1, 'rgba(255,248,226,0)');
                c.fillStyle = glow; c.fillRect(-call.length * band, -H, call.length * band * 2, H);
                c.restore();
            }
            // her tree, round its foot: the trunk with its roots, its bark, and its crown swaying a little with the wind
            // about the top of the trunk (its plants and stones are spread over the world, each on the ground). The crown's
            // colour goes behind the trunk, its line over it
            const own = ZONES.find((z) => z.card === item.place.card)?.palette ?? PALETTE;
            const k = TREE.scale, part = (name, colour, opts = {}) => {
                const box = boxOf(name), left = (box[0] - TREE.foot.x) * k, top = (box[1] - TREE.foot.y) * k;
                if (opts.sway) {
                    const px = left + box[2] * k / 2, py = top + box[3] * k;
                    c.save(); c.translate(px, py); c.rotate(opts.sway); c.translate(-px, -py);
                    piece(c, name, left, top, k, own[colour], col, opts.tintLine, opts.layer);
                    c.restore();
                } else piece(c, name, left, top, k, own[colour], col, opts.tintLine, opts.layer);
            };
            // (her crown and trunk in two of its world's colours, `colours` on its place: Hogar's, December 2026; by
            // default Ciclos's orange and teal, as she was first coloured)
            const sway = wind(item.x) * 0.04, [crown, trunk] = item.place.colours ?? [1, 4];
            part('crown', crown, { sway, layer: 'fill' });
            part('trunk', trunk); part('bark', trunk);
            part('crown', crown, { sway, layer: 'line' });
            break;
        }
        case 'place': {
            // a zone's special place, in front of the world's plants round it, answering him as he meditates there (g)
            const P = item.place, g = l?.glow ?? 0, B = (name) => boxOf(name);
            const at = (name, x, y, k = 1) => piece(c, name, x, y, k, P_, col, false);
            const P_ = item.P;
            const halo = (x, y, radius, rgb, a) => {
                if (a <= 0.01) return;
                const gr = c.createRadialGradient(x, y, 0, x, y, radius);
                gr.addColorStop(0, `rgba(${rgb.join(',')},${a})`); gr.addColorStop(1, `rgba(${rgb.join(',')},0)`);
                c.fillStyle = gr; c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fill();
            };
            // (a piece of the place, where the card has it round its anchor)
            const part = (name) => { const a = PIECES[name].at, u = PIECES[name].unit; return [(a[0] - P.anchor[0]) * u, (a[1] - P.anchor[1]) * u]; };
            if (P.kind === 'nest') {
                // Metta's nest of mushrooms, breathing a little, in the warm light of the great one as he meditates by it
                const [, , w, h] = B('nest'), [x, y] = part('nest'), breath = 1 + 0.01 * col * Math.sin(time * 1.1);
                halo(x + w / 2, y + h * 0.4, w * (0.7 + 0.5 * g), [252, 228, 156], 0.12 + 0.45 * g);
                halo(x + w / 2, y + h * 0.3, w * (0.35 + 0.3 * g), [0, 180, 204], 0.08 + 0.35 * g);
                c.save(); c.scale(1, breath); at('nest', x, y); c.restore();
            } else if (P.kind === 'pond') {
                // lying on the ground (seen from his height, squashed), with rings going out over it as he meditates by it
                const [, , w, h] = B('pond'), flat = item.flatK ?? 0.5;
                c.save(); c.scale(1, flat);
                at('pond', -w / 2, -h);
                // its lily pads, lying on it too (where on its picture, and how big: a size below 0 is mirrored)
                for (const [lx, ly, k] of P.lilies ?? []) {
                    const [, , lw, lh] = B('pondLilies');
                    c.save(); c.translate(-w / 2 + lx * PIECES.pond.unit, -h + ly * PIECES.pond.unit); c.scale(k, Math.abs(k));
                    at('pondLilies', -lw / 2, -lh / 2); c.restore();
                }
                c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 6;
                for (let n = 0; n < 3; n++) {
                    const ph = (time * 0.25 + n / 3) % 1, a = (0.15 + 0.6 * g) * (1 - ph);
                    if (a < 0.02) continue;
                    c.globalAlpha *= a; c.beginPath(); c.ellipse(0, -h * 0.5, w * 0.08 + w * 0.3 * ph, h * 0.08 + h * 0.3 * ph, 0, 0, Math.PI * 2); c.stroke(); c.globalAlpha /= a;
                }
                c.restore();
            } else if (P.kind === 'boat') {
                // Paciencia's mycelium on the ground (two of its strips side by side, fading at its ends: it goes on in the card), with
                // its glowing pine cone in the middle, and its boat floating over it as in the card (its hull a little above
                // the caps, the leaf of the oar hanging down among them), rocking and bobbing, with its crew in it (each
                // breathing on its own) and the oar going slowly in the hands of the one in the middle; as he meditates by
                // it, it rises higher and the pine cone glows
                const [, , bw, bh] = B('pacBed'), live = 0.25 + 0.75 * col;
                halo(0, -bh * 0.9, bw * (0.18 + 0.12 * g), [255, 248, 230], 0.1 + 0.4 * g);
                at('pacBed', -bw / 2, -bh);
                // (the pine cone where the card has it, in the strip drawn in the middle of the bed, which starts at 972 of
                // its canvas (convert-lab-suelo.mjs): 0.413 of the strip across, 0.128 of its height down, 0.08 of it wide)
                const bed = PIECES.pacBed, onBed = (u) => (u - bed.at[0]) / bed.box[2] * bw;
                const [, , cw, ch] = B('pacCone'), ck = onBed(bed.at[0] + 0.0798 * 1944) / cw;
                const cx = onBed(972 + (0.4135 + 0.0798 / 2) * 1944) - bw / 2, ctop = -bh + 0.1285 * bh;
                halo(cx, ctop + ch * ck * 0.5, cw * ck * (1.2 + 1.5 * g), [255, 242, 150], 0.2 * live + 0.6 * g);
                at('pacCone', cx - cw * ck / 2, ctop, ck);
                const hover = bh * 1.45 + 40 * Math.sin(time * 0.9) * live + 160 * g;
                c.save(); c.translate(0, -hover); c.rotate(0.025 * Math.sin(time * 0.7) * live);
                const crew = (name, n) => {
                    const [x, y] = part(name), [, , w, h] = B(name), breath = 1 + 0.02 * live * Math.sin(time * 1.4 + n * 1.7);
                    c.save(); c.translate(x + w / 2, y + h); c.scale(1 / Math.sqrt(breath), breath); at(name, -w / 2, -h); c.restore();
                };
                crew('pacL', 0);
                at('pacHull', ...part('pacHull'));
                crew('pacC', 1);
                // (the oar turns about where he holds it)
                const grip = [(850 - P.anchor[0]) * 1.2, (915 - P.anchor[1]) * 1.2], [ox, oy] = part('pacOar');
                c.save(); c.translate(...grip); c.rotate(0.1 * Math.sin(time * 1.1) * live); c.translate(-grip[0], -grip[1]);
                at('pacOar', ox, oy); c.restore();
                crew('pacS', 2); crew('pacT', 3); crew('pacR', 4);
                c.restore();
            } else if (P.kind === 'house') {
                // Gratitud's house, and behind it at its left the palm swaying with the little light over its crown,
                // which shines by night and as he meditates by it (a warm light over the house too)
                const [px, py] = part('grPalmBig'), [, , pw, ph] = B('grPalmBig'), [lx, ly] = part('grLight'), [, , lw, lh] = B('grLight');
                const shine = Math.max(g, night() * col);
                c.save(); c.translate(px + pw / 2, py + ph); c.rotate(wind(item.x) * 0.25 * (0.3 + 0.7 * col)); c.translate(-px - pw / 2, -py - ph);
                // (its glow behind the palm, not over it: over it, it muddied the crown and showed where it ended)
                halo(lx + lw / 2, ly + lh / 2, 80 + 240 * shine, [255, 236, 140], (0.2 + 0.6 * shine) * (0.85 + 0.15 * Math.sin(time * 2)));
                at('grPalmBig', px, py);
                // (the light itself, in its ring: the card's yellow, a disc in code as in its scene, `beacon` in
                // gratitudScene.json; the piece is only its ring and stem)
                c.fillStyle = `rgba(255,226,45,${0.85 + 0.15 * shine})`;
                c.beginPath(); c.arc(lx + 0.378 * lw, ly + 0.327 * lh, 0.23 * lw * (1 + 0.06 * Math.sin(time * 2)), 0, Math.PI * 2); c.fill();
                at('grLight', lx, ly);
                c.restore();
                const [hx, hy] = part('grHouse'), [, , hw, hh] = B('grHouse');
                halo(hx + hw / 2, hy + hh * 0.5, hw * 0.8, [255, 210, 170], 0.3 * g);
                at('grHouse', hx, hy);
                // (its door, a warm light in it that breathes, seen by day too: one can go in. The light is its only call:
                // the rings over the ground at its foot, as the first seed's, were one call too many)
                if (P.door) {
                    const breath = Math.sin(time * 2.2), on = 0.65 + 0.35 * col;
                    halo(P.door.dx, -P.door.up, 190, [255, 226, 170], (0.38 + 0.14 * breath) * on);
                    halo(P.door.dx, -P.door.up * 0.85, 80, [255, 240, 205], (0.32 + 0.12 * breath) * on);
                }
            } else if (P.kind === 'seed') {
                // Transformación's pond (its light in the middle), the tree growing out of it and its seed beside the
                // trunk; alive, golden dust rises from the pond's light along the trunk, and as he meditates by it the
                // light grows, the seed glows and the little sun at the top of the palm shines
                const live = col, [px, py] = part('trPond'), [, , pw] = B('trPond');
                at('trPond', px, py);
                halo(0, 0, pw * (0.18 + 0.2 * g), [245, 211, 90], (0.35 + 0.5 * g) * (0.3 + 0.7 * live));
                const [tx, ty] = part('trTree'), [, , tw, th] = B('trTree');
                c.save(); c.translate(tx + tw / 2, ty + th); c.rotate(wind(item.x) * 0.03 * live); at('trTree', -tw / 2, -th); c.restore();
                halo(tx + tw * 0.49, ty + th * 0.012, 60 + 120 * g, [255, 230, 120], 0.25 * live + 0.5 * g);
                const [sx, sy] = part('trSeed'), [, , sw, sh] = B('trSeed'), sb = 1 + 0.02 * live * Math.sin(time * 1.2);
                halo(sx + sw / 2, sy + sh / 2, sw * (0.6 + 0.4 * g), [168, 236, 220], 0.15 * live + 0.45 * g);
                c.save(); c.translate(sx + sw / 2, sy + sh); c.scale(sb, sb); at('trSeed', -sw / 2, -sh); c.restore();
                if (live > 0.05) {
                    for (let n = 0; n < 18; n++) {
                        const tt = (time * (0.12 + 0.1 * g) + n / 18) % 1, a = live * Math.sin(Math.PI * tt) * (0.6 + 0.4 * g);
                        const ex = Math.sin(n * 5.1 + tt * 6) * (20 + 40 * (1 - tt)), ey = -tt * th * 0.85;
                        c.fillStyle = `rgba(255,224,110,${a})`; c.beginPath(); c.arc(ex, ey, 3 + 2 * (1 - tt), 0, Math.PI * 2); c.fill();
                    }
                }
            } else if (P.kind === 'cell') {
                // (Hogar's: all of it is its lagoon, its ring and its larva, round it; it glows as he meditates by it)
                halo(0, -60, 700, [255, 176, 105], 0.35 * g);
            } else if (P.kind === 'sign') {
                // Khanti's chakana floating alone over the middle of its network, turning slowly about itself as a coin
                // does, its shadow on the ground, its light breathing and growing as he meditates by it
                const [, , w, h] = B('khChakana'), live = col, lift = 150 + 22 * Math.sin(time * 0.7) * live;
                const spin = Math.cos(time * 0.35 * (0.3 + 0.7 * live)), face = 0.2 + 0.8 * Math.abs(spin);
                c.fillStyle = `rgba(30,60,70,${0.14 * (0.5 + 0.5 * live)})`;
                c.beginPath(); c.ellipse(0, 0, w * 0.32 * face, w * 0.06, 0, 0, Math.PI * 2); c.fill();
                halo(0, -lift - h / 2, w * (0.6 + 0.4 * g), [255, 236, 242], 0.25 * live + 0.5 * g);
                c.save(); c.translate(0, -lift - h / 2); c.scale(face, 1); at('khChakana', -w / 2, -h / 2); c.restore();
            } else if (P.kind === 'clearing') {
                // the walker's staff stuck in the ground in the middle of Viriya's clearing; as he meditates by it its
                // spiral catches, as it does when the walker rubs it in its scene (the ring lights from it: `kindle`)
                const [, , sw, sh] = B('viStaff'), live = col;
                c.save(); c.rotate(-0.06 + 0.02 * wind(item.x) * live); c.scale(STAFF_K, STAFF_K);
                const spiral = [-sw * 0.5 + sw * 0.83, -sh + sh * 0.06], fire = Math.max(g, 0.15 * live) * (0.85 + 0.15 * Math.sin(time * 9));
                halo(...spiral, 30 + 120 * fire, [250, 207, 39], 0.25 * live + 0.6 * g);
                at('viStaff', -sw / 2, -sh);
                halo(...spiral, 12 + 30 * fire, [255, 240, 180], 0.6 * g);
                c.restore();
            } else if (P.kind === 'ship') {
                // Sacca's boat floating high over its two dunes, rocking and bobbing, the lookout in the cup of its mast,
                // its shadow on the sand under it (smaller and fainter the higher it goes); as he meditates by it, it
                // rises in the cream light of its moon. Its little clouds are its garden, each at its own depth
                const [, , dw, dh] = B('saDunes'), live = col, white = css(screen.white);
                // (the dunes a deeper peach than the sand they stand on, so they read: in the card they stand on the sky)
                const dFill = tint('saDunes-fill', white), dSand = tint('saDunes-fill', 'rgb(232,160,130)'), dLine = tint('saDunes', line);
                if (dFill) c.drawImage(dFill, -dw / 2, -dh, dw, dh);
                if (dSand && col > 0.01) { c.globalAlpha *= col; c.drawImage(dSand, -dw / 2, -dh, dw, dh); c.globalAlpha /= col; }
                if (dLine) c.drawImage(dLine, -dw / 2, -dh, dw, dh);
                const hover = 420 + 40 * Math.sin(time * 0.8) * live + 180 * g;
                const shade = 1 - (hover - 380) / 900;
                c.fillStyle = `rgba(40,30,40,${0.16 * shade * (0.5 + 0.5 * live)})`;
                c.beginPath(); c.ellipse(0, 10, 380 * shade, 46 * shade, 0, 0, Math.PI * 2); c.fill();
                halo(0, -hover - 200, 620 + 240 * g, [253, 243, 179], 0.15 * live + 0.45 * g);
                c.save(); c.translate(0, -hover); c.rotate(0.03 * Math.sin(time * 0.6) * live);
                const [mx, my] = part('saMast'), [, , , mh] = B('saMast'), [kx, ky] = part('saLookout'), kw = B('saLookout')[2];
                at('saMast', mx, my);
                const peer = 0.04 * Math.sin(time * 0.5) * live;
                c.save(); c.translate(kx + kw / 2, my + mh * 0.18); c.rotate(peer); c.translate(-kx - kw / 2, -my - mh * 0.18);
                at('saLookout', kx, ky); c.restore();
                at('saHull', ...part('saHull'));
                at('saLine', ...part('saLine'));
                c.restore();
            } else if (P.kind === 'grove') {
                // (Pañña's: all of it is its plants round him; the middle glows softly as he meditates there)
                halo(0, -200, 520, [255, 228, 125], 0.25 * g);
            } else if (P.kind === 'cells') {
                // (Vipassana's: its cells float round him, its garden; here what floats in its liquid as in its card: far
                // cells out of focus behind, its threads waving slowly, little pink rings and specks drifting and rising,
                // and a soft pink light as he meditates there)
                halo(0, -400, 700, [255, 140, 190], 0.25 * g);
                for (const [name, x, y, k, ph] of [['vpCell1', -380, -900, 1.5, 0], ['vpCell2', 520, -1050, 1.3, 2], ['vpCell0', 80, -1250, 1.1, 4]]) {
                    const far = blurred(name);
                    if (!far) continue;
                    const [, , w, h] = B(name), dx = 40 * Math.sin(time * 0.07 + ph), dy = 30 * Math.sin(time * 0.11 + ph);
                    c.save(); c.globalAlpha *= 0.45; c.translate(x + dx, y + dy); c.rotate(0.2 * Math.sin(time * 0.05 + ph));
                    c.drawImage(far, -w * k / 2, -h * k / 2, w * k, h * k); c.restore();
                }
                for (const [x0, y0, len, rgb, ph] of [[-720, -620, 420, [120, 205, 225], 0], [560, -380, 360, [230, 130, 200], 1.7], [-160, -1100, 380, [120, 205, 225], 3.1],
                    [820, -900, 300, [200, 170, 235], 4.4], [-900, -260, 300, [230, 130, 200], 5.2]]) {
                    const pts = [];
                    for (let n = 0; n <= 16; n++) {
                        const t = n / 16;
                        pts.push([x0 + (t - 0.5) * len * Math.cos(ph) + 30 * Math.sin(time * 0.2 + ph), y0 + (t - 0.5) * len * Math.sin(ph) * 0.6 + 34 * Math.sin(t * 9 + time * 0.8 + ph)]);
                    }
                    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
                    for (const [wd, a] of [[26, 0.08], [10, 0.22]]) {
                        c.strokeStyle = `rgba(${rgb.join(',')},${a})`; c.lineWidth = wd;
                        c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
                    }
                    c.restore();
                }
                for (let n = 0; n < 5; n++) {
                    const x = Math.sin(n * 1.9 + time * 0.06) * 760, y = -300 - ((n * 260 + time * 12) % 1200), r = 18 + (n % 3) * 10;
                    c.strokeStyle = `rgba(214,70,140,${0.3 + 0.2 * Math.sin(time + n)})`; c.lineWidth = 7;
                    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
                }
                for (let n = 0; n < 26; n++) {
                    const t = (time * (0.02 + 0.01 * (n % 3)) + n * 0.137) % 1, x = Math.sin(n * 2.4 + time * 0.1) * (500 + (n % 5) * 140);
                    const y = -80 - t * 1300, a = Math.sin(Math.PI * t) * (0.25 + 0.35 * col), r = 6 + (n % 4) * 5;
                    const rgb = [[143, 232, 242], [217, 199, 245], [255, 107, 214]][n % 3];
                    halo(x, y, r * 2.2, rgb, a);
                }
            } else if (P.kind === 'fire') {
                // the logs and the flame over them (with the yellow one inside it), flickering about its foot, growing as he
                // meditates by it, with its warm light
                const [, , fw, fh] = B('flame'), [fx, fy] = part('flame'), [lx, ly] = part('logs');
                // (in ink it barely flickers; alive, it dances and throws embers that rise and fade)
                const live = 0.2 + 0.8 * col, grow = 1 + 0.2 * g;
                const sy = (1 + (0.07 * Math.sin(time * 7.1) + 0.04 * Math.sin(time * 12.7)) * live) * grow, sx = (1 - 0.05 * Math.sin(time * 8.3) * live) * grow;
                const footX = fx + fw / 2, footY = fy + fh;
                halo(footX, footY - fh * 0.35 * grow, fh * 0.75 * grow, [255, 190, 150], (0.25 + 0.35 * g) * live);
                c.save(); c.translate(footX, footY); c.scale(sx, sy); at('flame', -fw / 2, -fh); c.restore();
                at('logs', lx, ly);
                if (col > 0.05) {
                    for (let n = 0; n < 14; n++) {
                        const tt = (time * 0.45 + n / 14) % 1, a = col * Math.sin(Math.PI * tt) * 0.9;
                        const ex = footX + Math.sin(n * 7.3 + tt * 5) * fw * 0.35 * (0.4 + tt), ey = footY - fh * 0.5 - tt * fh * 1.1;
                        c.fillStyle = n % 3 ? `rgba(255,226,133,${a})` : `rgba(255,140,170,${a})`;
                        c.beginPath(); c.arc(ex, ey, 4 * (1 - tt) + 1.5, 0, Math.PI * 2); c.fill();
                    }
                }
            }
            break;
        }
        case 'floor': {
            // Khanti's network lying on the ground (`floor` of its place): its lavender tubes from the middle out to each
            // corked flask, curving, and its flasks, round and empty, with their rim and their cork; in the world's ink
            // and white at first, its card's colours once coloured
            const P = item.garden.P, pr = item.project;
            if (!pr) break;
            // (Viriya's clearing: a round of the peach of its card's cliff lying on the ground, [across, back, front, where
            // its middle is back from the staff], with a rim of the cliff's salmon round it and a few strokes on it)
            if (P.floor.clearing) {
                const [rx, rb, rf, mid] = P.floor.clearing;
                const ring = (grow) => {
                    const pts = [];
                    for (let n = 0; n < 48; n++) {
                        const a = (n / 48) * Math.PI * 2, sn = Math.sin(a), wob = grow * (1 + 0.05 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 3));
                        const p = pr(Math.cos(a) * rx * wob, mid + sn * (sn > 0 ? rb : rf) * wob);
                        if (p) pts.push(p);
                    }
                    if (pts.length < 3) return false;
                    c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
                    return true;
                };
                c.fillStyle = 'rgb(249,159,123)';
                if (!ring(1.05)) break;
                c.fill();
                c.fillStyle = 'rgb(253,198,146)'; ring(1); c.fill();
                for (const [sx, sd, w] of [[-260, 50, 70], [180, 80, 55], [320, -10, 60], [-120, -50, 50], [60, 110, 45], [-380, -100, 55]]) {
                    const a = pr(sx, mid + sd), b2 = pr(sx + w, mid + sd + 6);
                    if (a && b2) pen(c, [a, b2], LINE * 0.9, 'rgb(150,70,60)');
                }
                break;
            }
            const teal = mixRgb(screen.ink, [43, 122, 146], col), lav = mixRgb(screen.white, [171, 183, 205], col);
            P.floor.forEach(([fx, fd], n) => {
                const bend = (n % 2 ? 1 : -1) * 0.22, mx = fx / 2 - fd * bend * 2.5, md = fd / 2 + fx * bend * 0.12, pts = [];
                for (let k = 0; k <= 18; k++) {
                    const t = k / 18, u = 1 - t, p = pr(2 * u * t * mx + t * t * fx, 2 * u * t * md + t * t * fd);
                    if (!p) break;
                    pts.push(p);
                }
                const tube = (wd, colour) => { c.strokeStyle = colour; c.lineWidth = wd; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
                tube(LINE * 3.2, teal); tube(LINE * 1.6, lav);
            });
            // (the great flask of the middle, lying under the chakana, its tubes going out of it, and the nine round it)
            for (const [fx, fd, r] of [[0, 0, P.hub], ...P.floor]) {
                if (!pr(fx, fd + r * 0.4)) continue;
                const [cx] = pr(fx, fd), [lx] = pr(fx - r, fd), [, fy] = pr(fx, fd - r * 0.4), [, by] = pr(fx, fd + r * 0.4);
                const rx = cx - lx, ry = Math.max(4, (fy - by) / 2), my = (fy + by) / 2;
                c.fillStyle = mixRgb(screen.white, [247, 197, 202], col);
                c.beginPath(); c.ellipse(cx, my, rx, ry, 0, 0, Math.PI * 2); c.fill();
                c.strokeStyle = teal; c.lineWidth = LINE * 1.8; c.stroke();
                c.strokeStyle = mixRgb(screen.white, [255, 228, 232], col); c.lineWidth = LINE * 0.8;
                c.beginPath(); c.ellipse(cx, my - ry * 0.12, rx * 0.72, ry * 0.6, 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
                if (!fx && !fd) continue;
                // (its cork, on the rim away from the middle)
                const a = Math.atan2(fd, fx), kx = cx + Math.cos(a) * rx, ky = my - Math.sin(a) * ry;
                c.fillStyle = mixRgb(screen.white, [244, 200, 150], col); c.strokeStyle = teal; c.lineWidth = LINE * 1.2;
                c.beginPath(); c.roundRect(kx - 16, ky - 14, 32, 22, 6); c.fill(); c.stroke();
            }
            break;
        }
        case 'lake': {
            // water lying on the ground (Gratitud's, round its boat): cream in ink and the card's turquoise once coloured,
            // its edge in ink with a lighter shore inside it, and its little waves (the card's navy and light blue
            // strokes) drifting and coming and going on it. Its front and back are as far down and up the screen as the
            // floor there (front, back: worked out as it is drawn)
            // (its shore is not a circle: round it, it comes in and goes out in a few slow bays and points, each its own
            // (phase), and breathes a little, as water does; the inner shores follow it)
            const fr = item.front ?? item.rd * 0.4, bk = item.back ?? item.rd * 0.3, rx = item.rx, ph = item.phase;
            const shore = (a) => 1 + 0.13 * Math.sin(2 * a + ph) + 0.08 * Math.sin(3 * a + ph * 2.3) + 0.05 * Math.sin(5 * a + ph * 3.7)
                + 0.015 * Math.sin(4 * a + time * 0.5 + ph);
            const shape = (k) => {
                const pts = [];
                for (let n = 0; n < 40; n++) {
                    const a = n / 40 * Math.PI * 2, r = shore(a) * k, sn = Math.sin(a);
                    pts.push([Math.cos(a) * rx * 0.9 * r, sn * (sn > 0 ? fr : bk) * 0.95 * r]);
                }
                c.beginPath();
                const mid = (i) => { const p = pts[i % 40], q = pts[(i + 1) % 40]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
                c.moveTo(...mid(39));
                for (let i = 0; i < 40; i++) { const m = mid(i); c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
                c.closePath();
            };
            // (its colours: Gratitud's turquoise, or those of its place's, `lakeColours`: Hogar's cell)
            const LC = item.garden.P.lakeColours ?? { water: [115, 203, 207], shore: [168, 226, 228], deep: [92, 190, 198], waves: [[20, 60, 120], [210, 245, 245]] };
            c.fillStyle = mixRgb(screen.white, LC.water, col); shape(1); c.fill();
            c.fillStyle = mixRgb(screen.white, LC.shore, col); shape(0.86); c.fill();
            c.fillStyle = mixRgb(screen.white, LC.deep, col); shape(0.78); c.fill();
            c.strokeStyle = line; c.lineWidth = LINE * 1.3; shape(1); c.stroke();
            // (what floats in it, lying on it as the floor is seen there, turning slowly: Hogar's, what is in a cell)
            const inside = item.garden.P.inside;
            if (inside) {
                // (fitted inside its deepest water, never over its shore: as big as fits across and as deep as it lies;
                // drifting a little to and fro, never turning, so it never comes out of it)
                const [, , iw, ih] = boxOf(inside), fy = Math.min(1, 1.4 * (fr + bk) / (2 * rx * 0.9));
                const k = Math.min(rx * 0.9 * 0.62 * 2 / iw, (fr + bk) * 0.95 * 0.62 / (ih * fy));
                const drift = rx * 0.04 * Math.sin(time * 0.2) * (0.3 + 0.7 * col);
                c.save(); c.translate(drift, (fr - bk) * 0.475); c.scale(1, fy);
                // (in a light lilac over the water, so they show on it)
                const marks = tint(inside, mixRgb(screen.ink, [222, 190, 216], col));
                if (marks) c.drawImage(marks, -iw * k / 2, -ih * k / 2, iw * k, ih * k);
                c.restore();
            }
            // (its little waves; none on Hogar's, where only what is in a cell floats)
            for (let n = 0; n < (LC.waves ? 9 : 0); n++) {
                const a = n * 2.39996 + item.phase, rr = 0.25 + 0.5 * ((n * 0.618 + 0.3) % 1), drift = Math.sin(time * 0.35 + n) * rx * 0.06;
                const sin = Math.sin(a), wx = Math.cos(a) * rx * 0.62 * rr + drift, wy = sin * (sin > 0 ? fr : bk) * 0.62 * rr;
                const k = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.7 + n * 1.3)), len = 26 + (n % 3) * 10;
                c.globalAlpha *= k;
                pen(c, [[wx - len, wy], [wx - len / 3, wy - 8], [wx + len / 3, wy], [wx + len, wy - 8]], LINE * 1.1, mixRgb(screen.ink, LC.waves[n % 2], col));
                c.globalAlpha /= k;
            }
            // (its antennae, Hogar's, rising round it from its shore, each a thin stalk bending as it sways with its ring
            // and blue tip at the top, as its card draws them)
            for (let n = 0; n < (item.garden.P.antennae ?? 0); n++) {
                const a = (n / item.garden.P.antennae) * Math.PI * 2 + 0.6, sn = Math.sin(a), fx = Math.cos(a) * rx * 1.12, fy = sn * (sn > 0 ? fr : bk) * 1.12;
                const hgt = (150 + 40 * Math.sin(n * 2.7)) * (sn > 0 ? 0.8 : 1), sw = (wind(item.x + n * 200) * 0.5 + 0.12 * Math.sin(time * 0.9 + n)) * (0.3 + 0.7 * col);
                const tx = fx + sw * hgt + 25 * Math.sin(n * 1.9), ty = fy - hgt;
                c.strokeStyle = line; c.lineWidth = LINE * 1.4; c.lineCap = 'round';
                c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx - sw * hgt * 0.3 + 30 * Math.cos(n * 3.1), fy - hgt * 0.6, tx, ty); c.stroke();
                c.fillStyle = mixRgb(screen.white, [65, 165, 187], col);
                c.beginPath(); c.arc(tx, ty - 18, 18, 0, Math.PI * 2); c.fill(); c.lineWidth = LINE * 1.2; c.stroke();
            }
            break;
        }
        case 'butterfly': case 'bee': {
            // by day only, little lights as the fireflies are by night, that move as insects do: one (in the zone's colours)
            // wanders slowly in curves and flutters, rising in small jumps with each beat of its wings, a short trail
            // fading behind it; two or three golden ones buzz about a point in quick tight loops, now and then darting off
            const day = light();
            if (day < 0.05) break;
            const ph = item.phase;
            const dot = (x, y, r, rgb, a) => {
                const gr = c.createRadialGradient(x, y, 0, x, y, r * 5);
                gr.addColorStop(0, `rgba(${rgb.join(',')},${0.6 * a})`); gr.addColorStop(1, `rgba(${rgb.join(',')},0)`);
                c.fillStyle = gr; c.beginPath(); c.arc(x, y, r * 5, 0, Math.PI * 2); c.fill();
                c.fillStyle = `rgba(${rgb.join(',')},${a})`; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
                c.fillStyle = `rgba(255,255,250,${0.85 * a})`; c.beginPath(); c.arc(x, y, r * 0.45, 0, Math.PI * 2); c.fill();
            };
            if (item.kind === 'butterfly') {
                const at = (t) => [
                    Math.sin(t * 0.38 + ph) * 170 + Math.sin(t * 1.05 + ph * 2) * 45,
                    -95 - Math.sin(t * 0.55 + ph * 3) * 45 - Math.abs(Math.sin(t * 8.5 + ph)) * 14,
                ];
                const rgb = item.P.light.map((v) => Math.round(v * 0.45 + 255 * 0.55));
                for (let k = 4; k >= 1; k--) { const [x, y] = at(time - k * 0.09); dot(x, y, 6, rgb, day * 0.35 * (1 - k / 5)); }
                const [x, y] = at(time);
                dot(x, y, 10, rgb, day);
            } else {
                const cx = Math.sin(time * 0.3 + ph) * 120, cy = -60 - Math.sin(time * 0.45 + ph * 2) * 25;
                const dart = Math.max(0, Math.sin(time * 0.6 + ph)) ** 12 * 140;
                for (let n = 0; n < 3; n++) {
                    const t = time * (5 + n * 1.3) + ph + n * 2.1, r = 22 + n * 7;
                    const x = cx + Math.cos(t) * r + Math.sin(t * 2.7) * 6 + dart * (n - 1);
                    const y = cy + Math.sin(t * 1.3) * r * 0.55 + Math.sin(time * 23 + n) * 2.5;
                    dot(x, y, 6, [255, 226, 120], day);
                }
            }
            break;
        }
        case 'firefly': {
            // a warm light drifting and blinking low over the ground, only by night
            const dark = night();
            if (dark < 0.05) break;
            const ph = item.phase, blink = Math.max(0, Math.sin(time * 1.7 + ph)) ** 2;
            const x = Math.sin(time * 0.5 + ph) * 40 + Math.sin(time * 1.3 + ph * 2) * 12, y = -item.high - Math.sin(time * 0.8 + ph * 3) * 26;
            const a = dark * (0.25 + 0.75 * blink);
            const gr = c.createRadialGradient(x, y, 0, x, y, 22);
            gr.addColorStop(0, `rgba(255,236,150,${0.55 * a})`); gr.addColorStop(1, 'rgba(255,236,150,0)');
            c.fillStyle = gr; c.beginPath(); c.arc(x, y, 22, 0, Math.PI * 2); c.fill();
            c.fillStyle = `rgba(255,250,214,${a})`; c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fill();
            break;
        }
        case 'being': {
            if (item.critter) { drawCritter(c, item, l ?? {}, col); break; }
            if (item.sad) { drawSad(c, item, l ?? {}, col); break; }
            // one of the characters round a place, with its own way (WAYS): still while it is in ink; once he comes and it
            // takes its colour the scene comes alive (`col`): it breathes, moves in its way (in Celebración they all dance
            // to one beat), blinks and glances at him, hops when he comes, and glows while he meditates there
            const [, , w, h] = boxOf(item.name), g = l?.glow ?? 0, hop = l?.hop ?? 0, a = col, ph = item.phase;
            const way = WAYS[item.name] ?? 'still', beat = sync(1);
            let rot = ((l?.lean ?? 0) * 0.06 + wind(item.x) * 0.1) * a, lift = Math.sin(Math.PI * hop) * 30 * a, sy = 1 + 0.018 * a * Math.sin(sync(4, ph));
            if (way === 'rock') rot += 0.05 * a * Math.sin(sync(6, ph));
            else if (way === 'nod') rot += 0.05 * a * Math.max(0, Math.sin(sync(4, ph))) ** 3;
            else if (way === 'doze') rot += 0.07 * a * (0.5 + 0.5 * Math.sin(sync(16, ph))) - 0.035 * a;
            else if (way === 'pair') rot += 0.05 * a * Math.sin(sync(8));
            else if (way === 'hum') sy += 0.02 * a * Math.sin(sync(2, ph));
            else if (way === 'sniff') rot -= 0.05 * a * Math.max(0, Math.sin(sync(2, ph))) ** 6;
            else if (way === 'hop') lift += 34 * a * Math.max(0, Math.sin(sync(4, ph) + Math.PI / 4)) ** 10;
            else if (way === 'sway') rot += 0.08 * a * Math.sin(sync(2, ph));
            else if (way === 'bounce') { lift += 16 * a * Math.abs(Math.sin(sync(2, ph))); sy -= 0.03 * a * Math.max(0, Math.cos(sync(1))); }
            else if (way === 'jump') lift += 40 * a * Math.max(0, Math.sin(sync(2, ph))) ** 6;
            else if (way === 'clap') { sy -= 0.05 * a * Math.abs(Math.sin(beat)); rot += 0.04 * a * Math.sin(beat / 2); }
            if (g > 0.01) {
                const gr = c.createRadialGradient(0, -h * 0.5, 0, 0, -h * 0.5, h * 0.7);
                gr.addColorStop(0, `rgba(255,240,200,${0.35 * g})`); gr.addColorStop(1, 'rgba(255,240,200,0)');
                c.fillStyle = gr; c.beginPath(); c.arc(0, -h * 0.5, h * 0.7, 0, Math.PI * 2); c.fill();
            }
            c.save(); c.translate(0, -lift); c.rotate(rot); c.scale(1 / Math.sqrt(sy), sy);
            piece(c, item.name, -w / 2, -h, 1, item.P, col, false);
            // its eyes, where the card has them: they blink now and then and, alive, look a little towards him
            const eyes = EYES[item.name];
            if (eyes) {
                const at = PIECES[item.name].at, ea = PIECES[eyes].at, u = PIECES[item.name].unit, [, , ew, eh] = boxOf(eyes);
                const ex = -w / 2 + (ea[0] - at[0]) * u + Math.sign(l?.lean ?? 0) * 4 * a, ey = -h + (ea[1] - at[1]) * u;
                const shut = ((time + ph * 3) % 4.7) < 0.14 && a > 0.5 ? 0.15 : 1;
                c.save(); c.translate(ex + ew / 2, ey + eh / 2); c.scale(1, shut);
                piece(c, eyes, -ew / 2, -eh / 2, 1, item.P, col, true);
                c.restore();
            }
            c.restore();
            break;
        }
        case 'seed': {
            // a seed on the ground, of its card (seedShape.js): its body in the zone's white with a line of its ink, its
            // seam, and inside it its germ, a particle of light in the card's colour that breathes; round it a stipple
            // of dots of that light that drift and twinkle (so it is seen from afar without the drawing shouting),
            // floating a little; picked up, it rises and goes (the page flies it into the button)
            const up = l?.up ?? 0;
            if (up >= 1 || !SEED_PATHS) break;
            const bob = Math.sin(time * 2 + item.phase) * 7, rise = up * up * 420, a = 1 - up, K = SEED_SIZE;
            const glowRgb = item.P.light.map(Math.round), twinkle = 0.5 + 0.5 * Math.sin(time * 3.1 + item.phase * 2);
            c.globalAlpha *= a;
            // (the first seed calls: rings of its light go out over the ground round it, one after another)
            if (item.beacon && up === 0 && (firstSeed?.calls?.() ?? true)) {
                c.save(); c.lineWidth = 3;
                for (let n = 0; n < 3; n++) {
                    const k = (time * 0.45 + n / 3) % 1;
                    c.strokeStyle = `rgba(${glowRgb.join(',')},${(0.75 * (1 - k)).toFixed(3)})`;
                    c.beginPath(); c.ellipse(0, 0, 40 + 170 * k, 12 + 50 * k, 0, 0, Math.PI * 2); c.stroke();
                }
                c.restore();
            }
            halo(c, 0, -6, 60 * K, glowRgb, 0.3 + 0.15 * twinkle);
            c.save(); c.translate(0, -34 * K - bob * K - rise); c.scale(K * (1 - up * 0.4), K * (1 - up * 0.4));
            // the stipple: dots of its light round it, each drifting on its own orbit and twinkling
            for (let n = 0; n < 16; n++) {
                const q = n * 2.399 + item.phase, r = 30 + (n % 5) * 6 + 3 * Math.sin(time * 0.8 + n), ang = q + time * (0.18 + (n % 3) * 0.06);
                const tw = 0.5 + 0.5 * Math.sin(time * 2.6 + n * 1.7);
                c.fillStyle = n % 3 ? `rgba(${glowRgb.join(',')},${0.35 + 0.6 * tw})` : `rgba(255,250,230,${0.4 + 0.6 * tw})`;
                c.beginPath(); c.arc(Math.cos(ang) * r, Math.sin(ang) * r * 0.9, 2 + 2.2 * tw, 0, Math.PI * 2); c.fill();
            }
            c.rotate(0.15 * Math.sin(time * 0.9 + item.phase));
            c.translate(-20, -26);
            c.fillStyle = css(screen.white); c.strokeStyle = line; c.lineWidth = 3; c.lineJoin = 'round'; c.lineCap = 'round';
            c.fill(SEED_PATHS.outline); c.stroke(SEED_PATHS.outline);
            c.globalAlpha *= 0.8; c.lineWidth = 2.2; c.stroke(SEED_PATHS.seam); c.globalAlpha /= 0.8;
            const [gx, gy, gr] = SEED_GERM;
            halo(c, gx, gy, gr * 3.2, glowRgb, 0.55 + 0.35 * twinkle);
            c.fillStyle = `rgb(${glowRgb.join(',')})`;
            c.beginPath(); c.arc(gx, gy, gr * (0.9 + 0.2 * twinkle), 0, Math.PI * 2); c.fill();
            c.fillStyle = 'rgba(255,252,238,0.95)';
            c.beginPath(); c.arc(gx - 1, gy - 1, gr * 0.4, 0, Math.PI * 2); c.fill();
            c.restore();
            break;
        }
        case 'spore': {
            // a spore of light on the wind: a bright core in a soft light of its zone's colour, a few motes round it
            // and a short trail of dots behind it, bobbing high over the ground, its shadow a faint spot on the floor
            const t = time + item.phase, bob = 30 * Math.sin(t * 1.3), y = -item.h - bob, back = -Math.sign(item.vx);
            const rgb = item.P.light.map(Math.round), tw = 0.5 + 0.5 * Math.sin(t * 3.7);
            c.fillStyle = 'rgba(20,50,70,0.08)'; c.beginPath(); c.ellipse(0, 0, 40, 7, 0, 0, Math.PI * 2); c.fill();
            halo(c, 0, y, 150, rgb, 0.5 + 0.2 * tw);
            halo(c, 0, y, 60, [255, 250, 230], 0.7 + 0.3 * tw);
            for (let n = 0; n < 9; n++) {
                const a = t * 1.6 + n * 0.7, k = n / 9, r = 28 + 18 * Math.sin(t * 2 + n);
                const mx = n < 5 ? Math.cos(a) * r : back * (40 + k * 190) + Math.sin(t * 3 + n) * 10;
                const my = n < 5 ? Math.sin(a) * r * 0.8 : Math.sin(t * 2.4 + n * 1.3) * 22 * k;
                c.fillStyle = n % 2 ? `rgba(${rgb.join(',')},${0.95 - k * 0.5})` : `rgba(255,250,230,${0.95 - k * 0.5})`;
                c.beginPath(); c.arc(mx, y + my, n < 5 ? 7 : 7 - k * 3, 0, Math.PI * 2); c.fill();
            }
            c.fillStyle = 'rgb(255,252,238)'; c.beginPath(); c.arc(0, y, 13 + 3 * tw, 0, Math.PI * 2); c.fill();
            break;
        }
        case 'stipple': {
            c.fillStyle = mark_;
            // (one path for all its dots, made once: they never move)
            if (!item.path) { item.path = new Path2D(); for (const [x, y, rr] of item.dots) { item.path.moveTo(x + rr, y); item.path.arc(x, y, rr, 0, Math.PI * 2); } }
            c.fill(item.path);
            break;
        }
        }
    }

    // What is on the screen, back to front, filtered (to draw what is behind him and what is in front of him apart);
    // view: { x0, cam, groundAt(d), scaleAt(d), width }. What stands just in front of him (`him`: { x, d }) is drawn
    // faint, so it never hides him
    // The tree is a trunk with roots, not a flat card: it counts as standing TREE.behind further back than its foot, so
    // sitting at its roots, under its crown, he is in front of its trunk and its roots
    const order = (item) => item.kind === 'tree' ? item.d + TREE.behind : item.d + (item.kind === 'being' ? BACK[item.name] ?? 0 : 0);
    // Where he is sitting, if it is at a place: under the crown of her tree (in front of its roots, too), or in front of
    // a zone's place: { P, x }
    function placeAt(x, d) {
        for (const near of placesNear(x - 1500, x + 1500, d - 1500, d + 1500)) {
            const { P } = near;
            if (P.quiet) continue;
            if (P.kind === 'tree') {
                const crown = boxOf('crown'), middle = near.x + (crown[0] + crown[2] / 2 - TREE.foot.x) * TREE.scale;
                if (Math.abs(x - middle) < crown[2] * TREE.scale * 0.42 && d > near.d - 520 && d < near.d + 200) return near;
            } else if (P.sit && P.block) {
                // (within sit of its block, an ellipse grown by sit all round: in front of it, at its sides or behind it)
                const b = P.block, rx = b.r + P.sit, rd = (b.rd ?? b.r) + P.sit;
                if (((x - near.x - (b.dx ?? 0)) / rx) ** 2 + ((d - near.d - (b.dd ?? 0)) / rd) ** 2 < 1) return near;
            }
        }
        return null;
    }
    // (view.near, view.far: the depths at the bottom of the screen and at the horizon)
    function draw(c, view, keep, him = null) {
        const half = view.width / 2 / view.scaleAt(view.far) + 400;
        const shown = [];
        for (const item of patches(view.cam - half, view.cam + half, view.near - 400, view.far + 200)) {
            if (item === driven) continue;
            // (what lies flat on the ground goes with what is behind him, first)
            const flat = (item.kind === 'place' && item.place.flat) || item.kind === 'lake' || item.kind === 'floor';
            if (item.kind !== 'streak' && order(item) <= view.far + (item.kind === 'tree' ? 200 : 0) && item.d > view.near - 400 && keep(flat ? Infinity : order(item))) shown.push(item);
        }
        if (spore && spore.d < view.far && spore.d > view.near - 400 && keep(spore.d)) shown.push(spore);
        if (driven && driven.d < view.far && driven.d > view.near - 400 && keep(order(driven))) shown.push(driven);
        const under = (item) => (item.kind === 'place' && item.place.flat) || item.kind === 'lake' || item.kind === 'floor' ? Infinity : order(item);
        shown.sort((a, b) => under(b) - under(a));
        for (const item of shown) {
            const s = view.scaleAt(item.d), x = view.x0 + (item.x - view.cam) * s;
            const reach = (item.reach ?? 300) * s;
            if (x < -reach || x > view.width + reach) continue;
            c.save(); c.translate(x, view.groundAt(item.d)); c.scale(s, s);
            // (what lies flat reaches item.place.deep back from its foot, however the floor is seen on this screen)
            // (and a lake is as deep on the screen as the floor from its front to its back)
            // (a point of the floor round it, [across, back], where it is drawn here: each at its own depth; null past the
            // horizon, where it is not seen)
            if (item.kind === 'floor' || item.ring != null) {
                const y0 = view.groundAt(item.d);
                item.project = (dx, dd, up = 0) => { if (item.d + dd > view.far - 30) return null; const d2 = item.d + dd, s2 = view.scaleAt(d2); return [(view.x0 + (item.x + dx - view.cam) * s2 - x) / s, (view.groundAt(d2) - y0 - up * s2) / s]; };
            }
            if (item.kind === 'lake') { item.front = (view.groundAt(item.d - item.rd) - view.groundAt(item.d)) / s; item.back = (view.groundAt(item.d) - view.groundAt(item.d + item.rd)) / s; }
            if (item.kind === 'place' && item.place.flat) item.flatK = (view.groundAt(item.d) - view.groundAt(Math.min(item.d + item.place.deep, view.far))) / s / (item.place.flatH ?? boxOf(item.place.kind)[3]);   // (never past the horizon, into the sky)
            const tall = item.kind === 'piece' && TALL.has(item.name);
            if (him && tall && item.d < him.d && him.d - item.d < 220 && Math.abs(item.x - him.x) < 150) c.globalAlpha = 0.22;
            // (what comes over the horizon fades in, so nothing pops up there)
            c.globalAlpha *= Math.max(0, Math.min(1, (view.far - item.d) / 260));
            drawItem(c, item);
            c.restore();
        }
    }

    // How much light there is: 1 all day, 0 all night, a soft dusk and dawn between
    // (where it is always night, a zone with `dark`, there is no day)
    const light = () => { const v = 0.5 + 2.8 * Math.sin(clock * Math.PI * 2); return Math.max(0, Math.min(1, v)) * (1 - screen.dark); };   // (a short dusk)
    const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const detailRgb = () => lerp(screen.detailNight, screen.detailDay, light());

    // The sky: Ciclos's yellow by day, clearing as night comes so the cards' starry night behind it shows (the page draws
    // it, useStarField.js); the sun by day and the moon by night, each rising from under the horizon, crossing the sky
    // and setting under it (the ground, drawn after, hides them); and its clouds, solid white as in the card
    // (where the sun is in the sky, or the moon by night, as last drawn: Pañña's thread comes down from it)
    let skyLight = null;
    function drawSky(c, view, top, bottom) {
        lastCam = view.cam;
        lastD = view.d ?? lastD;
        screen = blend(zonesAt(view.cam, lastD));
        const L = light(), H = bottom - top;
        c.clearRect(0, 0, view.width, bottom + 2);         // (the sky's colour from the very top, under the clock too)
        c.globalAlpha = L; c.fillStyle = css(screen.sky); c.fillRect(0, 0, view.width, bottom + 2); c.globalAlpha = 1;
        const scale = H / 1300 * 0.55;
        const along = (t, r) => ({ x: view.width * (0.06 + 0.88 * t), y: bottom + r - (bottom + r - (top + H * 0.4)) * Math.sin(Math.PI * t) });   // (high, but under the buttons)
        const sunT = clock < 0.5 ? clock / 0.5 : null, moonT = clock >= 0.5 ? (clock - 0.5) / 0.5 : null;
        const drawMoon = (t, alpha) => {
            const scale = H / 1300 * 0.55 * sizeAt(t, view.look ?? 0, MOON);
            if (!moon?.complete || !moon.naturalWidth || alpha <= 0.01) return;
            const m = ciclos.moon, [bx, by, bw, bh] = ciclos.boxes.moon, p = along(t, m.r * scale * 1.1);
            c.globalAlpha = alpha;
            c.drawImage(moon, p.x + (bx - m.x) * scale, p.y + (by - m.y) * scale, bw * scale, bh * scale);
            if (alpha > 0.5) skyLight = { x: p.x, y: p.y };
            moonDots ??= m.dots.map(([x, y, r]) => [x - m.x, y - m.y, r]);
            const ink = css(screen.ink);
            // (its 2500 dots do not move: drawn once into a picture, again only if its size or its ink changes)
            if (moonPic.stale(c, scale) || moonPic.ink !== ink) { moonPic.ink = ink; moonPic.paint(c, scale, moonDots, ink, 0.55); }
            moonPic.put(c, p, scale);
            c.globalAlpha = 1;
        };
        // (where it is always night, a zone with `dark`, the moon takes the sun's way across the sky too)
        if (sunT != null) {
            if (screen.dark < 0.99) { const big = scale * sizeAt(sunT, view.look ?? 0), p = along(sunT, ciclos.sun.r * big * 1.6); c.globalAlpha = 1 - screen.dark; drawSun(c, p, big); c.globalAlpha = 1; skyLight = { x: p.x, y: p.y }; }
            drawMoon(sunT, screen.dark);
        }
        if (moonT != null) drawMoon(moonT, 1);
        if (!clouds?.complete || !clouds.naturalWidth) return;
        const cs = H / 1300, span = Math.max(view.width * 1.6, 2160 * cs * 1.25);
        for (const m of sky) {                                                // solid, as the card's, day and night
            const x = ((((m.x * span + time * m.speed - view.cam * 0.15) % span) + span) % span) - m.w * cs;
            c.drawImage(clouds, m.ax, m.ay, m.w, m.h, x, top + m.y * H * 0.92, m.w * cs, m.h * cs);
        }
    }
    // The card's living sun, as SceneCiclos draws it: a warm light round it and its own light, breathing, the disc only as
    // big as where the sun is still whole, and over its edge its stippled corona read from the card (scripts/sun-cloud.mjs)
    // as dots that drift, tremble and twinkle, so the disc and its stipple are one and no circle shows
    // (its 8000 dots, drawn one by one every frame, were two thirds of all the world painted by day. They move by less than
    // a pixel, so they are kept in CORONA_SLICES pictures, laid one over another, and each frame paints only one of them
    // again: every dot still drifts and twinkles, some eight times a second)
    const CORONA_SLICES = 8, coronaPics = Array.from({ length: CORONA_SLICES }, () => dotPicture());
    const moonPic = dotPicture();
    let corona = null, coronaTurn = 0, moonDots = null;
    function drawSun(c, p, scale) {
        const sun = ciclos.sun;
        corona ??= sampleCloud(decodeCloud(sun.cloud), (u, v) => [u - sun.x, v - sun.y], 1).map(([x, y, size]) => [x, y, size, Math.random() * 100])
            .reduce((all, dot, i) => { all[i % CORONA_SLICES].push(dot); return all; }, Array.from({ length: CORONA_SLICES }, () => []));
        const breath = Math.sin(time * 0.6), solid = sun.cloud.solid * scale, rgb = screen.sun.map(Math.round);
        const glow = (radius, colour, stops) => {
            const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius);
            for (const [at, a] of stops) g.addColorStop(at, `rgba(${colour.join(',')},${a})`);
            c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, radius, 0, Math.PI * 2); c.fill();
        };
        glow(solid * 3.4 * (1 + 0.03 * Math.sin(time * 0.4)), [255, 160, 112], [[0, 0.28], [0.3, 0.1], [0.7, 0]]);
        glow(solid * 2.3 * (1 + 0.04 * breath), rgb, [[0, 0.7 + 0.12 * breath], [0.36, 0.3], [0.62, 0]]);
        c.fillStyle = css(screen.sun);
        c.beginPath(); c.arc(p.x, p.y, solid, 0, Math.PI * 2); c.fill();
        const living = ([x, y, size, ph]) => {
            const dx = Math.sin(time * 0.7 + ph) * 4 + Math.sin(time * 5.3 + ph * 3.1) * 0.9;   // drifting, trembling
            const dy = Math.cos(time * 0.55 + ph * 1.3) * 4 + Math.cos(time * 4.7 + ph * 2.3) * 0.9;
            const r = size / 2 * (1 + 0.3 * Math.sin(time * 2.1 + ph));                         // twinkling
            return [x + dx, y + dy, r];
        };
        coronaTurn = (coronaTurn + 1) % CORONA_SLICES;
        const colour = css(screen.sun);
        coronaPics.forEach((pic, i) => {
            if (i === coronaTurn || pic.empty()) pic.paint(c, scale, corona[i].map(living), colour);
            pic.put(c, p, scale);
        });
    }

    // How dark it is (0 day .. 1 night), for the page's starry night
    const night = () => 1 - light();
    // The ground: the card's hills, green by day and yellow by night
    const ground = () => `rgb(${lerp(screen.groundNight, screen.groundDay, light()).map(Math.round).join(',')})`;
    // Its streaks (yellow by day, mustard by night): small brush strokes lying flat on the ground under everything
    function drawGround(c, view) {
        const half = view.width / 2 / view.scaleAt(view.far) + 400;
        c.fillStyle = c.strokeStyle = `rgb(${detailRgb().map(Math.round).join(',')})`;
        for (const item of patches(view.cam - half, view.cam + half, view.near - 100, view.far)) {
            if (item.kind !== 'streak' || item.d > view.far || item.d < view.near - 100) continue;
            const s = view.scaleAt(item.d), x = view.x0 + (item.x - view.cam) * s;
            c.save(); c.translate(x, view.groundAt(item.d)); c.scale(s, s);
            c.globalAlpha = Math.max(0, Math.min(1, (view.far - item.d) / 260));
            if (item.oval) { c.beginPath(); c.ellipse(0, 0, item.oval.rx, item.oval.ry, 0, 0, Math.PI * 2); c.fill(); }
            else for (const k of item.strokes) {
                c.lineWidth = k.wide; c.lineCap = 'round';
                c.beginPath(); c.moveTo(k.dx - k.long / 2, 0); c.quadraticCurveTo(k.dx, k.bend, k.dx + k.long / 2, k.tilt); c.stroke();
            }
            c.restore();
        }
    }

    // The card of the place he is at (x, depth), if any: its id in src/data/cards.json
    const placeCard = (x, d) => placeAt(x, d)?.P.id ?? null;
    // The first seed must lie away from every place, with room round it: sitting where it is picked up has to plant it,
    // not open a card (Paciencia's boat takes some 4000 px across, round where the first place stands). So, once, it
    // is moved nearer the front, then back towards where he starts, until it and the ground round it are clear
    function clearOfPlaces(seed) {
        const free = (x, d) => [[0, 0], [-SEED_ROOM, 0], [SEED_ROOM, 0], [0, -SEED_ROOM], [0, SEED_ROOM]]
            .every(([dx, dd]) => !placeAt(x + dx, d + dd));
        const x0 = seed.x, d0 = seed.d;
        seed.clear = true;
        for (let back = 0; back <= 1200; back += 150) {
            for (let front = 0; front <= 900; front += 60) {
                if (free(x0 - back, d0 - front)) { seed.x = x0 - back; seed.d = d0 - front; return; }
            }
        }
    }
    // The place nearest (x, depth) within `range` of its middle (the floor's depth counting a little more): { id, x, d,
    // reach } or null (for the page to write its thought over it as he comes near)
    // (the place of a world, its card's id, nearest to (x, d), as the line goes round and the worlds are round in depth:
    // { x, d, reach }; what is to his left counts as a little farther, so between two as near it is the one up the scale)
    function placeOfWorld(id, x, d) {
        const k = zoneOrder.findIndex((z) => z.id === id), P = PLACES.find((q) => q.id === id && !q.quiet);
        if (k < 0 || !P) return null;
        const x0 = ZONE_START + ZONE * (k + 0.5) - (P.dx ?? 0) * ZONE, d0 = D_START + ZONE_D / 2 + P.dd;
        const c = Math.max(0, Math.floor((x - x0) / CYCLE_W)), way = (px) => (px < x ? (x - px) * 1.3 : px - x);
        const px = way(x0 + c * CYCLE_W) <= way(x0 + (c + 1) * CYCLE_W) ? x0 + c * CYCLE_W : x0 + (c + 1) * CYCLE_W;
        return { x: px, d: d0 + ZONE_D * Math.round((d - d0) / ZONE_D), reach: P.reach ?? 700, way: way(px) };
    }
    function placeNear(x, d, range) {
        let best = null, bestD = Infinity;
        for (const { P, x: px, d: pd } of placesNear(x - range - 2000, x + range + 2000, d - range, d + range)) {
            if (P.quiet) continue;
            const dist = Math.hypot(px - x, (pd - d) * 1.6);
            if (dist < bestD) { bestD = dist; best = { id: P.id, x: px, d: pd, reach: P.reach ?? 700, dist, top: P.top ?? 0 }; }
        }
        return best && bestD < range + best.reach ? best : null;
    }

    // The Samas nearest (x, depth) within `range` (the floor's depth counting a little more): the item itself, so its
    // place stays live as they walk ({ x, d } and `key`, which pair they are), or null (the page writes their words)
    function samasNear(x, d, range) {
        let best = null, bestD = range;
        for (const item of patches(x - range - 600, x + range + 600, d - range - 300, d + range + 300)) {
            if (item.critter !== 'samas') continue;
            const dist = Math.hypot(item.x - x, (item.d - d) * 1.6);
            if (dist < bestD) { bestD = dist; best = item; }
        }
        return best && Object.assign(best, { key: `samas:${Math.round(best.base.x)},${Math.round(best.base.d)}` });
    }

    // The Samas played while he meditates beside them (LabSid.vue): `drive(item)` takes them (they go where item.drive,
    // { x, d }, says), `drive(null)` lets them go home to their figure of eight; `hopSamas` makes the two hop
    function drive(item) {
        if (driven && driven !== item) lifeOf(driven).back = { x: driven.x, d: driven.d };
        driven = item;
        if (item) item.drive = { x: item.x, d: item.d };
    }
    function hopSamas(item = driven) { if (item) lifeOf(item).hop = 1; }

    // The one of Juan's characters nearest (x, depth) within `range` that speaks (the Samas, the kitten, the fox, Aura):
    // the item itself (its `critter` says which, and `key` which one), or null
    function speakerNear(x, d, range) {
        let best = null, bestD = range;
        for (const item of patches(x - range - 600, x + range + 600, d - range - 300, d + range + 300)) {
            if (!(item.critter || item.speaker) || item === driven) continue;
            const dist = Math.hypot(item.x - x, (item.d - d) * 1.6);
            if (dist < bestD) { bestD = dist; best = item; }
        }
        const who = best?.critter ?? best?.speaker, home = best?.base ?? best;
        return best && Object.assign(best, { who, key: `${who}:${Math.round(home.x)},${Math.round(home.d)}` });
    }

    // Sad meditating near (x, depth), within `range`: his item, or null; `wakeSad(item, on)`: he opens his eyes, looks at
    // Sid and gives a little start (on), or closes them again (off): the hide and seek (LabSid.vue)
    function sadNear(x, d, range) {
        let best = null, bestD = range;
        for (const item of patches(x - range - 600, x + range + 600, d - range - 300, d + range + 300)) {
            if (!item.sad) continue;
            const dist = Math.hypot(item.x - x, (item.d - d) * 1.6);
            if (dist < bestD) { bestD = dist; best = item; }
        }
        return best;
    }
    function wakeSad(item, on = true) {
        const l = lifeOf(item);
        l.awake = on; if (on) l.start = 1;
    }

    // The door of a house near (x, depth), within `range` of where one stands to go in: { x, d, up } or null
    function doorNear(x, d, range = 600) {
        let best = null;
        for (const { P, x: px, d: pd } of placesNear(x - range - 1000, x + range + 1000, d - range - 400, d + range + 400)) {
            if (!P.door) continue;
            const door = { x: px + P.door.dx, d: pd - P.door.front, up: P.door.up, foot: { x: px, d: pd } };
            const dist = Math.hypot(door.x - x, door.d - d);
            if (dist < range && (!best || dist < best.dist)) best = { ...door, dist };
        }
        return best;
    }
    // What stands in his way near x (within `range`): circles on the floor { x, d, r }
    function obstacles(x, d, range) {
        const out = [];
        {
            // (a place stands in its own patch, by its middle, but reaches far to its sides: the pond's ends)
            for (const item of patches(x - range - 1000, x + range + 1000, d - range - 600, d + range + 600)) {
                if (item.kind === 'tree') out.push({ x: item.x + TRUNK.dx, d: item.d + TRUNK.behind, r: TRUNK.r }, { x: item.x + ROOTS.dx, d: item.d + ROOTS.dd, r: ROOTS.r, rd: ROOTS.rd, low: true });
                else if (item.kind === 'place' && item.place.water) {
                    for (const o of WATER[item.place.kind]) out.push({ x: item.x + o.x, d: item.d + o.d, r: o.r, rd: o.rd });
                } else if (item.kind === 'lake') out.push({ x: item.x, d: item.d, r: item.rx * 0.85, rd: item.rd * 0.8 });
                else if (item.kind === 'place' && item.place.block) {
                    const b = item.place.block;
                    out.push({ x: item.x + (b.dx ?? 0), d: item.d + (b.dd ?? 0), r: b.r, ...(b.rd ? { rd: b.rd } : {}) });
                } else if (item.kind === 'piece' && BLOCKS.has(item.name)) out.push({ x: item.x, d: item.d, r: boxOf(item.name)[2] * item.scale * 0.36 });
            }
        }
        return out.filter((o) => Math.abs(o.x - x) < range + o.r && Math.abs(o.d - d) < range + (o.rd ?? o.r) + 200);
    }

    // (setClock: to look at a given hour from the console, 0 sunrise .. 0.75 midnight)
    // The colours of the zone on the screen, for the page: Sid's line and body, and the colour under the starry night
    const ink = () => css(screen.ink), white = () => css(screen.white), nightColour = () => css(screen.night);
    // The colour the top edge of the screen shows (the sky over the starry night over the page's cream), for the page's
    // own background: Safari on the iPhone tints the bar with the time and the battery from it, not from the canvas
    const PAGE = [247, 248, 241];
    const topColour = () => {
        const L = light(), d = 1 - L;
        return css(screen.sky.map((v, i) => v * L + (1 - L) * (screen.night[i] * d + PAGE[i] * (1 - d))));
    };
    // The card of the zone on the screen (its id), for the music
    const zoneCard = () => mainZone(zonesAt(lastCam, lastD)).id;
    // (seedsNear: the seeds not yet picked up round (x, d), to find one from the console)
    const seedsNear = (x, d, range = 3000) => [...patches(x - range, x + range, d - range, d + range)]
        .filter((item) => item.kind === 'seed' && !taken.has(item.id)).map(({ x: sx, d: sd, card }) => ({ x: sx, d: sd, card }));
    // What he planted round (x, d) (each copy of it in the endless world): its key, where it stands and how big it is
    // drawn now (world px, across and up from its foot), for the page to know what a touch is on
    function plantsNear(x, d, range = 3000) {
        const out = [];
        for (const item of patches(x - range, x + range, d - range, d + range)) {
            if (!item.planted) continue;
            const box = boxOf(item.name), k = item.scale * grownOf(item.planted.g);
            out.push({ ...sung(item.planted.g), x: item.x, d: item.d, w: box[2] * k, h: box[3] * k });
        }
        return out;
    }
    // The plant he is sitting by, if any (the nearest, within SEED_TEND)
    function plantBy(x, d) {
        let best = null, near = SEED_TEND;
        for (const p of plantsNear(x, d, SEED_TEND + 200)) {
            const dist = Math.hypot(p.x - x, (p.d - d) * 1.6);
            if (dist < near) { near = dist; best = p; }
        }
        return best;
    }
    // Touched: it wiggles
    // What the page needs to know of a plant to sing it: its card, its note's number and how big it has grown
    const sung = (g) => ({ key: g.key, card: g.card, pick: g.pick ?? 0.5, grown: grownOf(g) });
    // It sings: it sways once and glows (unless it is dancing)
    const singPlant = (key) => { if (!dancing.get(key)?.long) dancing.set(key, { at: performance.now(), sing: true }); };
    // (the id of a card by its name, for the page to find its chord)
    const cardIdOf = (card) => ALL_ZONES.find((z) => z.card === card)?.id;
    const touchPlant = (key) => { if (!dancing.get(key)?.long) dancing.set(key, { at: performance.now(), long: false }); };
    // He meditates by it: it grows a step ('grow'), once a visit; after that, or grown all it grows, it dances ('dance')
    function tend(key) {
        const g = garden.find((q) => q.key === key);
        if (!g) return null;
        if (!tended.has(key) && grownOf(g, g.steps + 1) > grownOf(g)) {
            growing.set(key, { from: grownOf(g), at: performance.now() });
            g.steps += 1;
            tended.add(key);
            return 'grow';
        }
        dancing.set(key, { at: performance.now(), long: true });
        return 'dance';
    }
    // A step grown, if it has any left to grow (what a meditation stayed to its end gives, guideGives)
    function growStep(key) {
        const g = garden.find((q) => q.key === key);
        if (!g || grownOf(g, g.steps + 1) <= grownOf(g)) { singPlant(key); return false; }
        growing.set(key, { from: grownOf(g), at: performance.now() });
        g.steps += 1;
        return true;
    }
    // (seedLight: the light of a card's seeds, for the page to fly one from the button to where it is planted)
    const seedLight = (card) => { if (card === STAR_SEED) return STAR_LIGHT; const z = ZONES.find((q) => q.card === card); return z ? colourOf([{ z, w: 1 }], 'bead', 0.5).light : [255, 244, 214]; };
    return { order: () => zoneOrder.map((z) => z.card), placeOfWorld, update, draw, drawSky, drawGround, ground, night, ink, white, nightColour, topColour, placeCard, placeNear, samasNear, speakerNear, sadNear, wakeSad, drive, hopSamas, growStep, doorNear, zoneCard, obstacles, plant, plantsNear, plantBy, touchPlant, singPlant, cardIdOf, tend, seedsNear, seedLight, spore: () => spore, skyLight: () => skyLight, hour: () => { const n = new Date(Date.now() + HOUR_OFFSET); return n.getHours() + n.getMinutes() / 60; }, setClock: (v) => { held = v == null ? null : ((v % 1) + 1) % 1; clock = clockNow(); } };
}
