// Plants, stones and mushrooms of the cards' scenes for the puppet lab's world (/sid), cut out of the layers already
// in public/assets (no originals needed): the fans and the tufts of grass of Ciclos (its own plants, in the world's own
// palette), the mushrooms and crystals of Upekkha's line drawing, the pink mushrooms of Desafío, the little glowing
// plants of Metta, the mushrooms of Celebración, the curls of Paciencia's grass and its pine cone, Gratitud's palm and
// plant, Transformación's stones, and the zones' special places and their characters (Metta's nest and beings,
// Upekkha's pond, Celebración's fire and everyone round it, Paciencia's boat and its crew over its mycelium, Gratitud's
// house, palm and boat, Transformación's tree, seed and pond with the little one and the elder). Each piece is made, as her tree's pieces are
// (scripts/convert-lab-arbol.mjs), into src/lab/suelo/NAME.webp (its line, as transparency, so the lab can tint it) and
// NAME-fill.webp (what is inside its line, white over transparent, so the lab can paint it in code), and
// src/lab/suelo/suelo.json: the size of every piece's picture and how many units of the world each of its pixels is
// (unit), so that they stand beside Sid at a size that suits them. Each also gets NAME-colour.webp: the piece in its own
// colours, as its card has it (the lab shows it when the piece is coloured, in its card's zone of the world): the
// coloured layer itself, or, for a piece of pure line, its line over what is inside it painted in `paint` (the colour
// it has in its card).
// The line of a coloured piece is its dark colour (darker than `dark`, softly); what is inside it, all of what is drawn
// (the line goes over it). A piece of pure line (Upekkha's drawing) has its inside found as her tree's is: the white that cannot be
// reached from the edges of its box without crossing its line. A piece with no inside (a tuft of grass) is all line.
// Only the marks that belong to the piece are kept: the bigger bits of line in its box (a mark smaller than `keep` of
// the biggest is a stray from the drawing beside it).
// Usage: node scripts/convert-lab-suelo.mjs
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'public', 'assets');
const target = path.join(root, 'src', 'lab', 'suelo');
const ciclos = JSON.parse(await (await import('node:fs/promises')).readFile(path.join(root, 'src', 'composables', 'ciclosScene.json'), 'utf8'));
const SACCA = JSON.parse(await (await import('node:fs/promises')).readFile(path.join(root, 'src', 'composables', 'saccaScene.json'), 'utf8'));
const atlas = (i) => { const [, , w, h, ax, ay] = ciclos.plants[i]; return [ax, ay, w, h]; };

const WHOLE_RISE = 30;   // px a mushroom has to rise over the cut to be kept whole (`whole`: smaller ones sink in the mound)
const GAP = 3;          // px the line is thickened by before finding what is inside (so small gaps do not let the outside in)

// name: { from (a layer in public/assets), crop [x, y, w, h] (px of that layer), unit (world units a pixel), inside:
// 'colour' (the line is its dark colour, the rest is inside), 'closed' (pure line, inside found), 'none' (all line) }
const PIECES = {
    // Ciclos's fans (dark line, peach inside) and its tufts of grass (one colour, no line round them)
    fan0: { from: 'ciclos/plants', crop: atlas(4), unit: 0.95, inside: 'colour', dark: 90 },
    fan1: { from: 'ciclos/plants', crop: atlas(9), unit: 0.95, inside: 'colour', dark: 90 },
    fan2: { from: 'ciclos/plants', crop: atlas(13), unit: 0.95, inside: 'colour', dark: 90 },
    fan3: { from: 'ciclos/plants', crop: atlas(15), unit: 0.95, inside: 'colour', dark: 90 },
    grass0: { from: 'ciclos/plants', crop: atlas(5), unit: 0.8, inside: 'none' },
    grass1: { from: 'ciclos/plants', crop: atlas(6), unit: 0.8, inside: 'none' },
    grass2: { from: 'ciclos/plants', crop: atlas(7), unit: 0.8, inside: 'none' },
    grass3: { from: 'ciclos/plants', crop: atlas(8), unit: 0.8, inside: 'none' },
    grass4: { from: 'ciclos/plants', crop: atlas(12), unit: 0.8, inside: 'none' },
    grass5: { from: 'ciclos/plants', crop: atlas(14), unit: 0.8, inside: 'none' },
    grass6: { from: 'ciclos/plants', crop: atlas(11), unit: 0.8, inside: 'none' },
    // Upekkha's line drawing: the grove of big mushrooms with its crystals, crystals and small mushrooms (in its card the
    // mushrooms are yellow and the crystals a pale lilac)
    grove: { from: 'upekkha/rocks', crop: [135, 0, 815, 362], unit: 1, inside: 'closed', keep: 0.002, paint: '#F6E27A', lids: [[325, 353, 600, 353]],
        // (its caps yellow, their undersides and stems cream, the crystals lilac; the gaps between the stems stay empty)
        shapes: [[268, 104, '#F6E27A'], [511, 54, '#F6E27A'], [591, 199, '#F6E27A'], [470, 293, '#F6E27A'], [226, 159, '#FCF6DC'], [372, 115, '#FCF6DC'], [334, 256, '#FCF6DC'], [432, 253, '#FCF6DC'], [515, 305, '#FCF6DC'],
            [614, 269, '#E8E2FA'], [636, 266, '#E8E2FA'], [578, 316, '#E8E2FA'], [599, 320, '#E8E2FA'], [630, 316, '#E8E2FA'], [554, 321, '#E8E2FA'], [660, 313, '#E8E2FA'],
            [687, 306, '#E8E2FA'], [739, 277, '#E8E2FA'], [744, 326, '#E8E2FA']] },
    crystals: { from: 'upekkha/rocks', crop: [172, 452, 172, 136], unit: 1.1, inside: 'closed', keep: 0.05, paint: '#E8E2FA' },
    crystalsSmall: { from: 'upekkha/rocks', crop: [412, 572, 146, 70], unit: 1.25, inside: 'closed', keep: 0.05, paint: '#E8E2FA' },
    crystal: { from: 'upekkha/rocks', crop: [698, 552, 94, 76], unit: 1.35, inside: 'closed', keep: 0.2, paint: '#E8E2FA' },
    shrooms: { from: 'upekkha/rocks', crop: [864, 528, 94, 94], unit: 1.35, inside: 'closed', keep: 0.2, paint: '#F6E27A', shapes: [[25, 24, '#F6E27A'], [65, 24, '#F6E27A'], [72, 59, '#F6E27A']] },
    shroom: { from: 'upekkha/rocks', crop: [543, 428, 74, 78], unit: 1.35, inside: 'closed', keep: 0.2, paint: '#F6E27A', shapes: [[14, 22, '#F6E27A'], [53, 38, '#F6E27A']] },
    // Celebración's mushrooms
    mushrooms: { from: 'celebracion/mushrooms', unit: 1.5, inside: 'colour', dark: 110 },
    // Upekkha's pond, the special place of its zone (its water and its line; the card cuts it at its left edge: it is made
    // whole with its mirror there). compose: layers of the card put together over `canvas` (card px)
    pond: { compose: [['upekkha/water', 0, 1492], ['upekkha/pond', 21, 1184]], canvas: [26, 1180, 1004, 890], mirror: true, unit: 0.8, inside: 'colour', dark: 130 },
    // and what is round it in the card (at the pond's unit, so they are as big beside it, and beside Sid, as there): the
    // big fern with the glowing flower on its curling stem, the little tufts with a glowing flower and the sprout, the
    // stones (the cairn, the pebbles, the stones with a fern), the lily pads on the water, and the pair of yellow
    // mushrooms (its line in one layer, its caps in another)
    pondFern: { compose: [['upekkha/fern', 91, 868], ['upekkha/plants', 49, 753]], canvas: [91, 753, 566, 643], unit: 0.8, inside: 'colour', dark: 130 },
    pondTuft0: { from: 'upekkha/plants', crop: [648, 608, 157, 161], unit: 0.8, inside: 'colour', dark: 130 },
    pondTuft1: { from: 'upekkha/plants', crop: [795, 1107, 178, 174], unit: 0.8, inside: 'colour', dark: 130 },
    pondTuft2: { from: 'upekkha/plants', crop: [32, 1128, 186, 192], unit: 0.8, inside: 'colour', dark: 130 },
    pondSprout: { from: 'upekkha/plants', crop: [381, 723, 95, 179], unit: 0.8, inside: 'colour', dark: 130 },
    pondCairn: { from: 'upekkha/land', crop: [6, 396, 197, 121], unit: 0.8, inside: 'colour', dark: 130 },
    pondPebbles: { from: 'upekkha/land', crop: [412, 261, 410, 97], unit: 0.8, inside: 'colour', dark: 130 },
    pondStones: { from: 'upekkha/land', crop: [356, 495, 283, 199], unit: 0.8, inside: 'colour', dark: 130 },
    pondPebble: { from: 'upekkha/land', crop: [416, 980, 180, 92], unit: 0.8, inside: 'colour', dark: 130 },
    pondLilies: { from: 'upekkha/land', crop: [67, 718, 182, 142], unit: 0.8, inside: 'colour', dark: 130 },
    pondShrooms: { compose: [['upekkha/land', 48, 1020], ['upekkha/crystals', 1202, 1237]], canvas: [1258, 1676, 342, 264], unit: 0.8, inside: 'colour', dark: 130 },
    // Desafío's two pink mushrooms (Celebración's zone has them too)
    caps: { from: 'desafio/mushrooms', unit: 1.2, inside: 'colour', dark: 130 },
    // Metta's little glowing plants (dark, all line)
    ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`bloom${i}`, { from: `metta/flower${i}`, unit: 1.3, inside: 'colour', dark: 120 }])),
    // The special places and the characters round them, each its own picture, where the card has it (`card`: [scene,
    // layer], its box read from the scene's json, so the lab can set them round the place as in the card; all of one place
    // at one unit). Metta: Sid's nest of mushrooms, its six beings, its fox and its kitten
    nest: { card: ['metta', 'nest'], unit: 1, inside: 'colour', dark: 90 },
    ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`metta${i}`, { card: ['metta', `being${i}`], unit: 1, inside: 'colour', dark: 70 }])),
    mettaFox: { card: ['metta', 'fox'], unit: 1, inside: 'colour', dark: 70 },
    mettaKitten: { card: ['metta', 'kitten'], unit: 1, inside: 'colour', dark: 70 },
    // Celebración: the fire (its logs, and its flame with the yellow one inside it, apart, so it can flicker) and everyone
    // round it: the two Samas, the one sitting, the foxes, the cats, the hairy ones
    logs: { card: ['celebracion', 'logs'], unit: 0.8, inside: 'colour', dark: 120 },
    flame: { compose: [['celebracion/flame', 854, 777], ['celebracion/heart', 910, 1276]], canvas: [854, 777, 450, 1069], unit: 0.8, inside: 'colour', dark: 40 },
    ...Object.fromEntries(['samaLeft', 'samaRight', 'seated', 'foxLeft', 'foxRight', 'catBack', 'catFront', 'trio', 'hairy', 'pink']
        .map((k) => [`fire_${k}`, { card: ['celebracion', k], unit: 0.8, inside: 'colour', dark: 110 }])),
    // their eyes, apart (so they can blink and look about): the eyes of Metta's beings, cut from its scene's atlas of
    // little pieces (bits.webp: where each is in the atlas and in the card, mettaScene.json), and the eyes of Celebración's
    // Sama on the left
    ...Object.fromEntries(['being0', 'being1', 'being2', 'being3', 'being4', 'being5'].map((b, i) => [`eyes_metta${i}`,
        { bits: ['metta', `eyes:${b}`], unit: 1, inside: 'none' }])),
    eyes_fire_samaLeft: { card: ['celebracion', 'eyesLeft'], unit: 0.8, inside: 'none' },
    // Paciencia: its boat with its crew, each one apart (put together from the pieces of its scene's atlas, `atlas`, at
    // half the card's size: where each is in the card, pacienciaScene.json), drawn back to front as the scene does: the
    // one at the left inside the hull, the hull, the one in the middle and his oar, the small one, the lookout on the left
    // curl and the one on the right curl; the strip of the mycelium it floats over, the pine cone, and the curls of its
    // grass, cut from the strip (only the strokes whole in each cut)
    pacL: { atlas: ['paciencia', 'boat', ['lBody', 'lLine', 'lAntennae', 'lEyes', 'lHands']], unit: 1.2, inside: 'colour', dark: 110 },
    pacHull: { atlas: ['paciencia', 'boat', ['fill', 'line']], unit: 1.2, inside: 'colour', dark: 110 },
    pacC: { atlas: ['paciencia', 'boat', ['cBody', 'cLine', 'cAntennae', 'cEyes']], unit: 1.2, inside: 'colour', dark: 110 },
    pacOar: { atlas: ['paciencia', 'boat', ['arms', 'oarFill', 'oarLine', 'oarSpot']], unit: 1.2, inside: 'colour', dark: 110 },
    pacS: { atlas: ['paciencia', 'boat', ['sBody', 'sLine', 'sAntennae', 'sEyes']], unit: 1.2, inside: 'colour', dark: 110 },
    pacT: { atlas: ['paciencia', 'boat', ['tBody', 'tLine', 'tAntennae', 'tEyes']], unit: 1.2, inside: 'colour', dark: 110 },
    pacR: { atlas: ['paciencia', 'boat', ['rBody', 'rLine', 'rAntennae', 'rEyes']], unit: 1.2, inside: 'colour', dark: 110 },
    // (its mycelium: a strip as the card draws it in the middle, under the boat, with the pine cone where the card has it,
    // and a strip mirrored at each side, as the scene lays them, so they meet edge to edge with no gap (the strip is
    // blank over its first 33 px: the left one ends there), fading away at both ends, `fade`)
    pacBed: { compose: [['paciencia/mushrooms', 972, 0], ['paciencia/mushrooms', 972 + 33 - 1944, 0, 'flop'], ['paciencia/mushrooms', 972 + 1944, 0, 'flop']],
        canvas: [0, 0, 3888, 365], fade: 0.12, unit: 0.9, inside: 'colour', dark: 110 },
    pacCone: { from: 'paciencia/cone', unit: 0.9, inside: 'colour', dark: 110 },
    ...Object.fromEntries([[0, 111], [118, 146], [340, 174], [535, 190], [903, 300], [1250, 210], [1460, 290]]
        .map(([x, w], i) => [`pacCurl${i}`, { from: 'paciencia/grass', crop: [x, 0, w, 365], unit: 0.9, inside: 'none', keep: 0.25 }])),
    // Gratitud: what is on its island, each standing on its own on the ground of the world (the island itself is left
    // out, and so is Sid in his chair: Sid is the one who walks): the house, the palm and the little light over it, the
    // pale plant and the boat with its little waves. Much bigger than in the card, where Sid is a dot beside the house
    grHouse: { card: ['gratitud', 'house'], unit: 2.2, inside: 'colour', dark: 60 },
    grPalmBig: { card: ['gratitud', 'palm'], unit: 2.2, inside: 'colour', dark: 60 },
    grLight: { card: ['gratitud', 'light'], unit: 2.2, inside: 'colour', dark: 60 },
    grBoat: { card: ['gratitud', 'boat'], unit: 2.2, inside: 'colour', dark: 60 },
    grPalm: { from: 'gratitud/palm', unit: 1.7, inside: 'colour', dark: 60 },
    grPlant: { from: 'gratitud/plant', unit: 1.9, inside: 'colour', dark: 60 },
    // Transformación: the tree that grows out of the seed, its seed, the pond its root goes down into (pure line: its
    // water painted the card's blue), the little one with its rod (its eyes apart) and the elder with its bowl; and the
    // stones and the little mushroom of its plain (the plain's blue taken out, `drop`)
    trTree: { card: ['transformacion', 'tree'], unit: 1, inside: 'colour', dark: 110 },
    trSeed: { card: ['transformacion', 'seed'], unit: 1, inside: 'colour', dark: 110 },
    // and the young fern that grows out of its seed, sown (the tree's crown with its little light and the first of its
    // stem, above where its branch starts), for the seeds of Transformación
    trFern: { from: 'transformacion/tree', crop: [0, 0, 496, 468], unit: 0.7, inside: 'colour', dark: 110 },
    trPond: { card: ['transformacion', 'pond'], unit: 1, inside: 'closed', keep: 0.05, paint: '#205DA3' },
    trSmall: { card: ['transformacion', 'small'], unit: 1, inside: 'colour', dark: 110 },
    eyes_trSmall: { card: ['transformacion', 'smallEyes'], unit: 1, inside: 'none' },
    trElder: { compose: [['transformacion/elder', 1438, 1051], ['transformacion/cup', 1493, 1845]], canvas: [1438, 1051, 532, 987], unit: 1, inside: 'colour', dark: 110 },
    trStone: { from: 'transformacion/ground', crop: [290, 150, 260, 110], drop: '#69B8E2', unit: 1, inside: 'colour', dark: 110, keep: 0.2 },
    trCairn: { from: 'transformacion/ground', crop: [120, 320, 380, 170], drop: '#69B8E2', unit: 1, inside: 'colour', dark: 110, keep: 0.2 },
    trRocks: { from: 'transformacion/ground', crop: [1840, 0, 320, 250], drop: '#69B8E2', unit: 1, inside: 'colour', dark: 110, keep: 0.2 },

    // --- The places of the worlds of the scale (December 2026) ---
    // Hogar: what floats inside its cell (the disc drawn in code, hogarScene.json's `cell`), and its larva
    hgInside: { compose: [['hogar/golgi', 972, 1164], ['hogar/bucle', 753, 887], ['hogar/mitocondria', 1332, 987], ['hogar/vesiculas', 822, 1158],
        ['hogar/garabato', 1297, 851], ['hogar/rulo', 1001, 1141]], canvas: [555, 528, 1022, 1050], unit: 0.95, inside: 'none' },
    hgLarva: { card: ['hogar', 'larva'], unit: 0.95, inside: 'colour', dark: 80 },
    // (the cell's own mushrooms, those of its crown, December 2026: clumps of them cut out of the crown and stood upright
    // along the ring, `straighten`, only whole mushrooms kept, coming straight out of the ground, `whole`; the first three with
    // a big one. Hogar's world grows these most, and its ring round the lagoon is of these: HG_CLUMPS in sidWorld.js)
    ...Object.fromEntries([9, 42, 28, 6, 12, 16, 5, 13, 35, 38, 40, 44].map((k, i) => [`hgClump${i}`,
        { from: 'hogar/crown', straighten: [[522.5, 552.5], -Math.PI / 2 + k / 48 * Math.PI * 2, 366, 578, 150, 460], whole: [34, 0],
            unit: 1, inside: 'colour', dark: 75 }])),
    // Khanti: the chakana of its middle sign, alone, with its stipple of light (khantiLayers.json; its picture was made
    // smaller than the card has it, so it is drawn back at the card's size); its flasks and tubes lie on the ground,
    // drawn in code
    khChakana: { compose: [['khanti/k33', 888, 882, false, 384, 397]], canvas: [888, 882, 384, 397], unit: 1.5, inside: 'colour', dark: 90 },
    // Viriya: the walker's staff with its spiral (the walker is Particular, Sid himself: he is the one who walks; its
    // path is drawn in code), its cacti and its dark plants with their yellow flower
    viStaff: { card: ['viriya', 'staff'], unit: 0.6, erase: [[0, 385, 84, 150]], inside: 'colour', dark: 60 },
    ...Object.fromEntries([0, 1, 2].map((i) => [`viCactus${i}`, { from: `viriya/cactus${i}`, unit: 0.75, inside: 'colour', dark: 60 }])),
    ...Object.fromEntries([0, 1, 2].map((i) => [`viPlant${i}`, { from: `viriya/plant${i}`, unit: 0.7, inside: 'colour', dark: 60 }])),
    // Sacca: its boat (the hull, its curling line, the mast with the lookout's cup and the lookout; Sid, resting in it in
    // the card, is the one who walks), its two dunes, and a few of its little clouds (cut from its atlas, saccaScene.json)
    saHull: { card: ['sacca', 'hull'], unit: 0.65, inside: 'colour', dark: 90 },
    saLine: { card: ['sacca', 'line'], unit: 0.65, inside: 'none' },
    saMast: { card: ['sacca', 'mast'], unit: 0.65, inside: 'colour', dark: 90 },
    saLookout: { card: ['sacca', 'lookout'], unit: 0.65, inside: 'colour', dark: 90 },
    saDunes: { card: ['sacca', 'mountains'], fade: 0.06, unit: 0.75, inside: 'colour', dark: 90 },
    ...Object.fromEntries([2, 18, 34, 44, 10, 26].map((i) => SACCA.clouds[i]).map(([, , , w, h, ax, ay], i) =>
        [`saCloud${i}`, { from: 'sacca/clouds', crop: [ax, ay, w, h], unit: 1.1, inside: 'colour', dark: 90 }])),
    // Pañña: the green being meditating (on its stool), the bed of mushrooms in front of it, its two lamps (the stems
    // with a light at their end, rising from its lower corners) and its fan-like leaves, stood up (its own pieces)
    // (the two stalks hanging from its top corners turned upside down, `flipV`, so they rise from the ground as the
    // others do)
    // Vipassana's cells, as its scene has them (the hero's pictures, public/assets/hero): no line, only their colours
    // (made smaller, as small as they are drawn in the world, and only in their colours, `colourOnly`: they have no line)
    ...Object.fromEntries([['one', 594, 826], ['two', 610, 777], ['three', 713, 559]].map(([n, w, h], i) => [`vpCell${i}`,
        { compose: [[`hero/cell-${n}`, 0, 0, false, Math.round(w * 0.55), Math.round(h * 0.55)]], canvas: [0, 0, Math.round(w * 0.55), Math.round(h * 0.55)],
            unit: 0.5 / 0.55, inside: 'none', colourOnly: true }])),
    pnLampTL: { compose: [['panna/stem-tl', 0, 0, false, 643, 496]], canvas: [0, 0, 643, 496], flipV: true, unit: 0.8, inside: 'none' },
    pnLampTR: { compose: [['panna/stem-tr', 1633, 0, false, 527, 576]], canvas: [1633, 0, 527, 576], flipV: true, unit: 0.8, inside: 'none' },
    pnBed: { compose: [['panna/mush-stems', 243, 2014, false, 1652, 146], ['panna/mush-caps', 240, 1887, false, 1668, 261], ['panna/mush-shade', 279, 1984, false, 1478, 167],
        ['panna/mush-outline', 184, 1880, false, 1740, 280]], canvas: [184, 1880, 1740, 280], fade: 0.05, unit: 0.8, inside: 'colour', dark: 70 },
    pnLampL: { compose: [['panna/stem-bl', 0, 1490, false, 604, 670]], canvas: [0, 1490, 604, 670], unit: 0.8, inside: 'none' },
    pnLampR: { compose: [['panna/stem-br', 1513, 1637, false, 647, 523]], canvas: [1513, 1637, 647, 523], unit: 0.8, inside: 'none' },
    ...Object.fromEntries([1, 2, 3, 4].map((i) => [`pnLeaf${i}`, { compose: [[`panna/leaf-l${i}`, 0, 0, false, 298, 386]], canvas: [0, 0, 298, 386], rotate: 270, unit: 0.75, inside: 'colour', dark: 70 }])),
};

await mkdir(target, { recursive: true });
// (only the pieces named on the command line, if any, merged into suelo.json: node scripts/convert-lab-suelo.mjs hgClump0 ...)
const only = process.argv.slice(2);
const out = only.length ? JSON.parse(await readFile(path.join(target, 'suelo.json'), 'utf8')) : { pieces: {} };

for (const [name, piece] of Object.entries(PIECES)) {
    if (only.length && !only.includes(name)) continue;
    let img;
    // (a layer of a card, where the card has it: its box, from the scene's json)
    if (piece.card) {
        const [scene, layer] = piece.card, json = JSON.parse(await readFile(path.join(root, 'src', 'composables', `${scene}Scene.json`), 'utf8'));
        const boxes = typeof json.boxes === 'string' ? JSON.parse(json.boxes) : json.boxes;
        piece.from = `${scene}/${layer}`; piece.at = boxes[layer].slice(0, 2);
    }
    // (a little piece of a scene's atlas, `bits`: its crop in the atlas and its place in the card)
    if (piece.bits) {
        const [scene, bit] = piece.bits, json = JSON.parse(await readFile(path.join(root, 'src', 'composables', `${scene}Scene.json`), 'utf8'));
        const [, x, y, w, h, ax, ay] = json.bits.find((b) => b[0] === bit);
        piece.from = `${scene}/bits`; piece.crop = [ax, ay, w, h]; piece.at = [x - ax, y - ay];
    }
    // (put together from pieces of a scene's atlas, each where the card has it, at half the card's size: its place in
    // the card, `at`, is then in those half px too)
    if (piece.atlas) {
        const [scene, layer, parts] = piece.atlas, json = JSON.parse(await readFile(path.join(root, 'src', 'composables', `${scene}Scene.json`), 'utf8'));
        const file = path.join(assets, scene, `${layer}.webp`), m = await sharp(file).metadata(), K = 0.5;
        const rects = parts.map((p) => json.pieces[p].rect), x0 = Math.min(...rects.map((r) => r[0])), y0 = Math.min(...rects.map((r) => r[1]));
        const cw = Math.ceil((Math.max(...rects.map((r) => r[0] + r[2])) - x0) * K), ch = Math.ceil((Math.max(...rects.map((r) => r[1] + r[3])) - y0) * K);
        const layers = [];
        for (const p of parts) {
            const [fx, fy, fw, fh] = json.pieces[p].crop, [rx, ry, rw, rh] = json.pieces[p].rect;
            const left = Math.round(fx * m.width), top = Math.round(fy * m.height);
            const width = Math.min(m.width - left, Math.round(fw * m.width)), height = Math.min(m.height - top, Math.round(fh * m.height));
            layers.push({ input: await sharp(file).extract({ left, top, width, height }).resize(Math.round(rw * K), Math.round(rh * K)).png().toBuffer(),
                left: Math.round((rx - x0) * K), top: Math.round((ry - y0) * K) });
        }
        piece.at = [x0 * K, y0 * K];
        img = sharp(await sharp({ create: { width: cw, height: ch, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png().toBuffer());
    } else if (piece.compose) {
        piece.at = piece.canvas.slice(0, 2);
        const [cx, cy, cw, ch] = piece.canvas, layers = [];
        for (const [from, x, y, flop, rw, rh] of piece.compose) {
            // (a layer can be mirrored, `flop`, as a scene mirrors a strip past its frame, and drawn at the size the card
            // has it, `rw` x `rh`, when its picture was made smaller: Khanti's and Pañña's)
            let file = flop ? await sharp(path.join(assets, `${from}.webp`)).flop().png().toBuffer() : path.join(assets, `${from}.webp`);
            if (rw) file = await sharp(file).resize(rw, rh, { fit: 'fill' }).png().toBuffer();
            const m = await sharp(file).metadata();
            // (only what falls on the canvas)
            const left = Math.max(0, cx - x), top = Math.max(0, cy - y);
            const w = Math.min(m.width - left, cx + cw - x - left), h = Math.min(m.height - top, cy + ch - y - top);
            if (w <= 0 || h <= 0) continue;
            layers.push({ input: await sharp(file).extract({ left, top, width: w, height: h }).png().toBuffer(), left: x + left - cx, top: y + top - cy });
        }
        img = sharp(await sharp({ create: { width: cw, height: ch, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).png().toBuffer());
    } else img = sharp(path.join(assets, `${piece.from}.webp`)).ensureAlpha();
    // (one of the things round a ring, stood upright: Hogar's mushrooms and antennae grow out of its crown on every side;
    // `straighten`: [the ring's middle, the angle it grows out at, from how far out, to how far, how wide either side]
    // (px of the picture), each pixel of an upright window taken from along that way out)
    if (piece.straighten) {
        const [[cx, cy], angle, r0, r1, half, round] = piece.straighten;
        const { data: src, info: si } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
        const W = Math.round(half * 2), H = Math.round(r1 - r0), out = Buffer.alloc(W * H * 4);
        const ox = Math.cos(angle), oy = Math.sin(angle);
        for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
            // (`round`: along the ring itself, unrolled, rather than straight across)
            const r = r1 - v, a = u - half, t = round ? angle + a / round : 0;
            const x = round ? cx + Math.cos(t) * r : cx + ox * r - oy * a, y = round ? cy + Math.sin(t) * r : cy + oy * r + ox * a;
            const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
            for (let ch = 0; ch < 4; ch++) {
                const at = (X, Y) => (X < 0 || Y < 0 || X >= si.width || Y >= si.height ? 0 : src[(Y * si.width + X) * 4 + ch]);
                out[(v * W + u) * 4 + ch] = Math.round(at(x0, y0) * (1 - fx) * (1 - fy) + at(x0 + 1, y0) * fx * (1 - fy) + at(x0, y0 + 1) * (1 - fx) * fy + at(x0 + 1, y0 + 1) * fx * fy);
            }
        }
        // (only what is drawn: the faint stipple of the crown's halo round it goes)
        if (piece.solid) for (let k = 3; k < out.length; k += 4) out[k] = out[k] < piece.solid ? 0 : Math.min(255, Math.round((out[k] - piece.solid) * 255 / (255 - piece.solid) * 1.3));
        // (`whole`: [cut, mound]: only whole mushrooms are kept, on a new foot. The crown's own foot is a thick mass with
        // the bottoms of every stem in it, so it cannot be cut without leaving stubs: everything is cut at `cut` px over
        // the bottom, and of what stands above that line only what touches no side of the window, has a cap (the
        // crown's pink), and rises at least WHOLE_RISE px is kept, with its soft edge, its stems ending at that line (a little mushroom
        // whose cap that line cuts goes), so
        // in the world they come straight out of the ground; with `mound` (px deep), a low mound in the crown's mauve
        // under them, with its dark line along its arched top and its ends rounded. Nothing is faded over a mushroom)
        if (piece.whole) {
            const [CUT, MOUND] = piece.whole, line = H - CUT, A = (u, v) => out[(v * W + u) * 4 + 3];
            const comp = new Int32Array(W * H).fill(-1), comps = [];
            for (let v0 = 0; v0 < line; v0++) for (let u0 = 0; u0 < W; u0++) {
                if (comp[v0 * W + u0] >= 0 || A(u0, v0) < 120) continue;
                const id = comps.length, c = { side: false, cap: 0, t: H, low: 0 }, st = [[u0, v0]];
                comps.push(c);
                while (st.length) {
                    const [u, v] = st.pop();
                    if (u < 0 || v < 0 || u >= W || v >= line) continue;
                    const i = v * W + u;
                    if (comp[i] >= 0 || A(u, v) < 120) continue;
                    comp[i] = id; c.t = Math.min(c.t, v);
                    if (out[i * 4] > 180) { c.cap++; c.low = Math.max(c.low, v); }
                    if (u === 0 || u === W - 1) c.side = true;
                    st.push([u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]);
                }
            }
            const keep = comps.map((c) => !c.side && c.cap > 12 && c.t <= line - WHOLE_RISE);
            const kept = new Uint8Array(W * H);
            for (let i = 0; i < W * H; i++) if (comp[i] >= 0 && keep[comp[i]]) kept[i] = 1;
            // (a little mushroom whose cap the line cuts goes, with what is round its cap down to the line, so no cap
            // is left cut: each cap a patch of the crown's pink and peach)
            // (again, until none is left touched: taking one away can take a bit off a cap beside it)
            const erased = new Uint8Array(W * H), capPx = (i) => kept[i] === 1 && out[i * 4] > 180;
            for (let changed = true; changed;) {
                changed = false;
                const seen = new Uint8Array(W * H);
                for (let i0 = 0; i0 < W * H; i0++) {
                    if (seen[i0] || !capPx(i0)) continue;
                    const st = [i0], box = [W, H, 0, 0];
                    let touched = false;
                    seen[i0] = 1;
                    while (st.length) {
                        const i = st.pop(), u = i % W, v = (i / W) | 0;
                        box[0] = Math.min(box[0], u); box[1] = Math.min(box[1], v); box[2] = Math.max(box[2], u); box[3] = Math.max(box[3], v);
                        for (const j of [i - 1, i + 1, i - W, i + W]) {
                            if (j < 0 || j >= W * H) continue;
                            if (erased[j]) touched = true;
                            if (!seen[j] && capPx(j)) { seen[j] = 1; st.push(j); }
                        }
                    }
                    if (box[3] < line - 8 && !touched) continue;
                    for (let v = Math.max(0, box[1] - 6); v < line; v++) for (let u = Math.max(0, box[0] - 5); u <= Math.min(W - 1, box[2] + 5); u++) {
                        const i = v * W + u;
                        if (kept[i] === 1) { kept[i] = 0; erased[i] = 1; changed = true; }
                    }
                }
            }
            // (and what is left of them with no cap, their stems' bits, goes too)
            const left = new Uint8Array(W * H);
            for (let i0 = 0; i0 < W * H; i0++) {
                if (left[i0] || kept[i0] !== 1) continue;
                const st = [i0], part = [];
                let caps = 0;
                left[i0] = 1;
                while (st.length) {
                    const i = st.pop();
                    part.push(i);
                    if (out[i * 4] > 180) caps++;
                    for (const j of [i - 1, i + 1, i - W, i + W]) if (j >= 0 && j < W * H && !left[j] && kept[j] === 1) { left[j] = 1; st.push(j); }
                }
                if (caps <= 12) for (const i of part) kept[i] = 0;
            }
            for (let v = 0; v < line; v++) for (let u = 1; u < W - 1; u++) {
                const i = v * W + u;
                if (!kept[i] && A(u, v) < 120 && [i - 1, i + 1, i - W, i + W].some((j) => j >= 0 && kept[j] === 1)) kept[i] = 2;
            }
            for (let i = 0; i < W * H; i++) if (!kept[i]) out[i * 4 + 3] = 0;
            const ends = [];
            if (MOUND) for (let u = 0; u < W; u++) if (kept[(line - 1) * W + u] === 1) ends.push(u);
            const mL = Math.min(...ends) - 9, mR = Math.max(...ends) + 9, LINE = 3.2, MAUVE = [114, 82, 112], INK = [84, 30, 52];
            const top0 = line - 3, bottom = top0 + MOUND, half = (mR - mL) / 2, mid = (mL + mR) / 2, R = Math.min(14, half);
            const topAt = (u) => {
                const x = Math.abs(u - mid), arch = top0 + 7 * (x / half) ** 2, e = x - (half - R);
                return e <= 0 ? arch : arch + (bottom - arch) * (1 - Math.sqrt(Math.max(0, 1 - (e / R) ** 2)));
            };
            if (MOUND) for (let u = Math.max(0, mL); u <= Math.min(W - 1, mR); u++) {
                const t = topAt(u);
                for (let v = Math.max(0, Math.floor(t) - 1); v <= Math.min(H - 1, bottom); v++) {
                    const d = v - t, a = Math.max(0, Math.min(1, d + 0.5)) * Math.max(0, Math.min(1, (bottom + 0.5 - v) / 4));
                    if (a <= 0) continue;
                    const ink = d < LINE ? 1 : Math.max(0, 1 - (d - LINE)), i = (v * W + u) * 4, under = out[i + 3] / 255 * (1 - a);
                    for (let c = 0; c < 3; c++) out[i + c] = Math.round(((MAUVE[c] + (INK[c] - MAUVE[c]) * ink) * a + out[i + c] * under) / Math.max(1e-6, a + under));
                    out[i + 3] = Math.round(255 * (a + under));
                }
            }
        }
        // (its sides fading, so the arcs stand side by side with no edge)
        if (piece.fadeSides) for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
            const e = Math.min(u, W - 1 - u) / (W * piece.fadeSides);
            if (e < 1) out[(v * W + u) * 4 + 3] = Math.round(out[(v * W + u) * 4 + 3] * e * e * (3 - 2 * e));
        }
        img = sharp(await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer());
    }
    if (piece.mirror) {
        const half = await img.png().toBuffer(), m = await sharp(half).metadata();
        img = sharp(await sharp({ create: { width: m.width * 2, height: m.height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
            .composite([{ input: await sharp(half).flop().toBuffer(), left: 0, top: 0 }, { input: half, left: m.width, top: 0 }]).png().toBuffer());
    }
    if (piece.flipV) img = sharp(await img.flip().png().toBuffer());
    if (piece.crop) img = img.extract({ left: piece.crop[0], top: piece.crop[1], width: piece.crop[2], height: piece.crop[3] });
    // (turned, so a piece drawn lying along a side of its card stands on the ground: Pañña's leaves)
    if (piece.rotate) img = sharp(await img.rotate(piece.rotate).png().toBuffer());
    const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
    // (painted again in another card's colours, `palette`: each pixel takes the colours of the nearest of its own,
    // blended softly, so its shading and its edges stay; Hogar's ring was made so until its crown's own mushrooms took its place)
    if (piece.palette) {
        for (let i = 0; i < data.length; i += 4) {
            if (!data[i + 3]) continue;
            let sum = 0; const acc = [0, 0, 0];
            for (const [from, to] of piece.palette) {
                const d2 = (data[i] - from[0]) ** 2 + (data[i + 1] - from[1]) ** 2 + (data[i + 2] - from[2]) ** 2, w = Math.exp(-d2 / 1800);
                sum += w; for (let c = 0; c < 3; c++) acc[c] += to[c] * w;
            }
            if (sum > 1e-6) for (let c = 0; c < 3; c++) data[i + c] = Math.round(acc[c] / sum);
        }
    }
    const W = info.width, H = info.height, N = W * H;
    // (what is taken out of it, `erase`: rectangles [x, y, w, h] of its picture, as the walker's arm on Viriya's staff)
    for (const [ex, ey, ew, eh] of piece.erase ?? []) for (let v = ey; v < Math.min(H, ey + eh); v++) for (let u = ex; u < Math.min(W, ex + ew); u++) data[(v * W + u) * 4 + 3] = 0;
    // (fading away towards its left and right ends, over `fade` of its width)
    if (piece.fade) {
        for (let i = 0; i < N; i++) {
            const x = (i % W) / (W - 1), t = Math.min(1, Math.min(x, 1 - x) / piece.fade);
            data[i * 4 + 3] = Math.round(data[i * 4 + 3] * t * t * (3 - 2 * t));
        }
    }
    // (a colour taken out: the ground the piece was drawn on, softly round it)
    if (piece.drop) {
        const [dr, dg, db] = [1, 3, 5].map((k) => parseInt(piece.drop.slice(k, k + 2), 16));
        for (let i = 0; i < N; i++) {
            const far = Math.hypot(data[i * 4] - dr, data[i * 4 + 1] - dg, data[i * 4 + 2] - db);
            data[i * 4 + 3] = Math.round(data[i * 4 + 3] * Math.max(0, Math.min(1, (far - 30) / 30)));
        }
    }
    const line = new Float32Array(N), inside = new Float32Array(N);
    for (let i = 0; i < N; i++) {
        const a = data[i * 4 + 3] / 255;
        if (piece.inside === 'colour') {
            const lum = 0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2];
            const dark = Math.max(0, Math.min(1, (piece.dark + 15 - lum) / 30));
            line[i] = a * dark; inside[i] = a;   // (the inside is all of it: the line is drawn over it, so no gap shows)
        } else line[i] = a;
    }
    // only the bits of line that belong to the piece (the stray marks of the drawing beside it go)
    if (piece.keep) {
        const label = new Int32Array(N).fill(-1), sizes = [];
        for (let s = 0; s < N; s++) {
            if (line[s] < 0.3 || label[s] >= 0) continue;
            const id = sizes.length, stack = [s]; label[s] = id; let n = 0;
            while (stack.length) {
                const i = stack.pop(), x = i % W, y = (i / W) | 0; n++;
                for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
                    const X = x + dx, Y = y + dy, j = Y * W + X;
                    if (X >= 0 && Y >= 0 && X < W && Y < H && line[j] >= 0.3 && label[j] < 0) { label[j] = id; stack.push(j); }
                }
            }
            sizes.push(n);
        }
        const biggest = Math.max(...sizes);
        for (let i = 0; i < N; i++) {
            if (line[i] > 0 && (label[i] < 0 || sizes[label[i]] < biggest * piece.keep)) {
                // (a soft edge pixel next to a kept bit stays)
                let near = false;
                for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) {
                    const j = i + dy * W + dx;
                    if (j >= 0 && j < N && label[j] >= 0 && sizes[label[j]] >= biggest * piece.keep) { near = true; break; }
                }
                if (!near) { line[i] = 0; if (piece.inside === 'colour') inside[i] = 0; }
            }
        }
    }
    if (piece.inside === 'closed') {
        const wall = new Uint8Array(N);
        for (let i = 0; i < N; i++) if (line[i] > 0.35) {
            const x = i % W, y = (i / W) | 0;
            for (let dy = -GAP; dy <= GAP; dy++) for (let dx = -GAP; dx <= GAP; dx++) {
                const X = x + dx, Y = y + dy;
                if (X >= 0 && Y >= 0 && X < W && Y < H && dx * dx + dy * dy <= GAP * GAP) wall[Y * W + X] = 1;
            }
        }
        const outside = new Uint8Array(N), stack = [];
        const seed = (x, y) => { const i = y * W + x; if (!wall[i] && !outside[i]) { outside[i] = 1; stack.push(i); } };
        // (`lids`: segments, px of the crop, that close what the line leaves open, only to find what is inside: the
        // stems of Upekkha's grove, cut at the ground)
        for (const [ax, ay, bx, by] of piece.lids ?? []) {
            const n = Math.ceil(Math.hypot(bx - ax, by - ay));
            for (let k = 0; k <= n; k++) {
                const cx = Math.round(ax + (bx - ax) * k / n), cy = Math.round(ay + (by - ay) * k / n);
                for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (cx + dx >= 0 && cy + dy >= 0 && cx + dx < W && cy + dy < H) wall[(cy + dy) * W + cx + dx] = 1;
            }
        }
        for (let x = 0; x < W; x++) { seed(x, 0); seed(x, H - 1); }
        for (let y = 0; y < H; y++) { seed(0, y); seed(W - 1, y); }
        while (stack.length) {
            const i = stack.pop(), x = i % W, y = (i / W) | 0;
            for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                const j = Y * W + X;
                if (!wall[j] && !outside[j]) { outside[j] = 1; stack.push(j); }
            }
        }
        // inside is what the outside does not reach, drawn back from the thickened line to the line itself (so it does not
        // show round the outside of the line)
        for (let i = 0; i < N; i++) {
            if (outside[i]) continue;
            const x = i % W, y = (i / W) | 0;
            let near = false;
            for (let dy = -GAP; dy <= GAP && !near; dy++) for (let dx = -GAP; dx <= GAP; dx++) {
                const X = x + dx, Y = y + dy;
                if (X >= 0 && Y >= 0 && X < W && Y < H && outside[Y * W + X] && dx * dx + dy * dy <= GAP * GAP) { near = true; break; }
            }
            inside[i] = near ? 0 : 1;
        }
    }
    // `shapes`: only the shapes inside holding one of these points (px of the crop) are painted, each in its colour (a
    // mushroom's caps; the crystals lilac by the yellow mushrooms of Upekkha's grove), and the rest stay empty (the gaps
    // between stems, which the line closes but are not the mushroom). (SHAPES=name prints its shapes, to choose them)
    const colourAt = new Array(N).fill(null);
    if (piece.inside === 'closed' && (piece.shapes || process.env.SHAPES === name)) {
        const label = new Int32Array(N).fill(-1), list = [];
        for (let s = 0; s < N; s++) {
            if (inside[s] < 0.5 || label[s] >= 0 || line[s] > 0.35) continue;
            const part = [s]; label[s] = list.length;
            for (let k = 0; k < part.length; k++) {
                const i = part[k], x = i % W, y = (i / W) | 0;
                for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                    if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
                    const j = Y * W + X;
                    if (inside[j] >= 0.5 && line[j] <= 0.35 && label[j] < 0) { label[j] = list.length; part.push(j); }
                }
            }
            list.push(part);
        }
        if (process.env.SHAPES === name) for (const part of list) { const m = part[part.length >> 1]; console.log('shape', part.length, 'at', m % W, (m / W) | 0); }
        if (piece.shapes) {
            const pick = new Map();
            for (const [x, y, colour] of piece.shapes) { const l = label[y * W + x]; if (l >= 0) pick.set(l, colour); else console.warn(`${name}: no shape at ${x},${y}`); }
            // each kept shape, and the line round it up to its middle, takes its colour; the others are emptied
            const near = new Int32Array(N).fill(-1);
            for (let i = 0; i < N; i++) if (label[i] >= 0 && pick.has(label[i])) near[i] = label[i];
            for (let pass = 0; pass < GAP + 2; pass++) {
                const next = near.slice();
                for (let i = 0; i < N; i++) {
                    if (near[i] >= 0 || inside[i] < 0.5) continue;
                    const x = i % W, y = (i / W) | 0;
                    for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
                        if (X >= 0 && Y >= 0 && X < W && Y < H && near[Y * W + X] >= 0) { next[i] = near[Y * W + X]; break; }
                    }
                }
                near.set(next);
            }
            for (let i = 0; i < N; i++) { if (near[i] >= 0) colourAt[i] = pick.get(near[i]); else inside[i] = 0; }
        }
    }
    // trimmed to what is drawn, with a little room round it
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let i = 0; i < N; i++) if (line[i] > 0.05 || inside[i] > 0.05) {
        const x = i % W, y = (i / W) | 0;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    const save = async (values, file, white) => {
        const px = Buffer.alloc(bw * bh * 4);
        for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
            const k = (y * bw + x) * 4, v = values[(y + y0) * W + x + x0];
            px[k] = px[k + 1] = px[k + 2] = white ? 255 : 0; px[k + 3] = Math.round(Math.max(0, Math.min(1, v)) * 255);
        }
        await sharp(px, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 90, alphaQuality: 90 }).toFile(path.join(target, file));
    };
    if (!piece.colourOnly) await save(line, `${name}.webp`, false);
    const hasInside = piece.inside !== 'none';
    if (hasInside) await save(inside, `${name}-fill.webp`, true);
    // in its own colours: the layer itself (only the marks that belong to it), or its line over its inside painted
    const own = Buffer.alloc(bw * bh * 4), paint = piece.paint && [1, 3, 5].map((k) => parseInt(piece.paint.slice(k, k + 2), 16));
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const i = (y + y0) * W + x + x0, k = (y * bw + x) * 4;
        if (paint) {
            const l = Math.min(1, line[i] / Math.max(0.001, data[i * 4 + 3] / 255 || 1)), a = Math.max(line[i], inside[i]);
            const p = colourAt[i] ? [1, 3, 5].map((q) => parseInt(colourAt[i].slice(q, q + 2), 16)) : paint;
            for (let c = 0; c < 3; c++) own[k + c] = Math.round(p[c] + (data[i * 4 + c] - p[c]) * (line[i] > 0 ? l : 0));
            own[k + 3] = Math.round(Math.min(1, a) * 255);
        } else {
            for (let c = 0; c < 3; c++) own[k + c] = data[i * 4 + c];
            own[k + 3] = Math.round(Math.min(1, piece.keep ? Math.max(line[i], inside[i]) : data[i * 4 + 3] / 255) * 255);
        }
    }
    await sharp(own, { raw: { width: bw, height: bh, channels: 4 } }).webp({ quality: 90, alphaQuality: 90 }).toFile(path.join(target, `${name}-colour.webp`));
    out.pieces[name] = { box: [0, 0, bw, bh], unit: piece.unit, fill: hasInside, colour: true };
    // (where it is in its card, card px, for the pieces of a place: its top left)
    if (piece.at && !piece.mirror) out.pieces[name].at = [piece.at[0] + (piece.crop?.[0] ?? 0) + x0, piece.at[1] + (piece.crop?.[1] ?? 0) + y0];
    console.log(name, bw, bh);
}
await writeFile(path.join(target, 'suelo.json'), JSON.stringify(out) + '\n');
