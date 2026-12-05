// What sounds behind Sid's world, told: the third page of his notebook, "Partitura" (LabSid.vue), and the overture of
// the first visit (Overture.vue). Each note is a chakra and each chakra a being of Algo Particular (docs/teoria.md:
// the table of notes, chakras and characters, their mottos from the BIOs); every zone of the world sounds in its card's
// chord (src/data/cardChords.js), whose kind gives its energy and whose root is the chakra that leads (docs/musica.md).
// This system is a modern synthesis, not an ancient tradition (docs/teoria.md): it is told as how this world sounds.
import { CHAKRA_COLORS } from '../data/chakraColors.js';
import { chord } from '../audio/synth.js';
import anima from './anima/anima.json';

// The seven beings, one a note, from the root up (C4 to B4 as `midi`). How each is met in the world:
// - Sporá is every plant and mushroom: met once something has been planted, or when her tree speaks to him in Hogar's world;
// - the Samas, Kätus (the kitten), Vulpes (the fox) and Aura: the first time each speaks to him (`critter`, the kind in
//   sidWorld.js's CRITTERS);
// - Huit, the bird, the first time he speaks to him in Pañña's world (drawn by Juan on 5/12/2026);
// - Particular is Sid himself (LabSid.vue): known from the start, and met (his atom opening over him) when the Particular
//   meditating in Vipassana's world speaks to him.
// `parts`: the pieces of its drawing in src/lab/anima, put together where Juan drew them (each its line, drawn in its
// chakra's colour: lineUrl in sidWorld.js; `figure` below); Sporá is a little plant, Ciclos's little tree; Particular is
// Sid himself, whole (sid/figure.js).
export const BEINGS = [
    { id: 'spora', letter: 'C', midi: 60, name: 'Sporá', parts: ['anTree'], critter: 'spora',
        es: { note: 'Do', chakra: 'raíz', the: 'la raíz', motto: 'Recuperar el templo del cuerpo.' },
        en: { note: 'C', chakra: 'root', the: 'the root', motto: 'Reclaiming the temple of the body.' } },
    { id: 'samas', letter: 'D', midi: 62, name: 'Samas', parts: ['samaStaff', 'samaBody', 'samaArms', 'samaFeet', 'samaMark', 'samaEyes'], critter: 'samas',
        es: { note: 'Re', chakra: 'sacro', the: 'el sacro', motto: 'Nadar en las aguas de la diferencia.' },
        en: { note: 'D', chakra: 'sacral', the: 'the sacral', motto: 'Swimming in the waters of difference.' } },
    { id: 'katus', letter: 'E', midi: 64, name: 'Kätus', parts: ['catTail', 'catBody', 'catEyes'], critter: 'cat',
        es: { note: 'Mi', chakra: 'plexo solar', the: 'el plexo solar', motto: 'Abrirnos paso mediante el fuego para llegar al poder.' },
        en: { note: 'E', chakra: 'solar plexus', the: 'the solar plexus', motto: 'Making our way through fire to reach our power.' } },
    { id: 'vulpes', letter: 'F', midi: 65, name: 'Vulpes', parts: ['foxTail', 'foxBody', 'foxEyes'], critter: 'fox',
        es: { note: 'Fa', chakra: 'corazón', the: 'el corazón', motto: 'Encontrar el equilibrio en el amor.' },
        en: { note: 'F', chakra: 'heart', the: 'the heart', motto: 'Finding balance in love.' } },
    { id: 'aura', letter: 'G', midi: 67, name: 'Aura', parts: ['auraT1', 'auraT2', 'auraT3', 'auraT4', 'auraT5', 'auraT6', 'auraBell', 'auraEyes'], critter: 'aura',
        es: { note: 'Sol', chakra: 'garganta', the: 'la garganta', motto: 'Vibrar en la expresión.' },
        en: { note: 'G', chakra: 'throat', the: 'the throat', motto: 'Vibrating in expression.' } },
    { id: 'huit', letter: 'A', midi: 69, name: 'Huit', parts: ['huitBody', 'huitEyes'], critter: 'huit',
        es: { note: 'La', chakra: 'tercer ojo', the: 'el tercer ojo', motto: 'Visualizarnos interiormente.' },
        en: { note: 'A', chakra: 'third eye', the: 'the third eye', motto: 'Seeing ourselves within.' } },
    { id: 'particular', letter: 'B', midi: 71, name: 'Particular', parts: null, sid: true, critter: 'particular',
        es: { note: 'Si', chakra: 'corona', the: 'la corona', motto: 'La apertura del misterio del cielo.' },
        en: { note: 'B', chakra: 'crown', the: 'the crown', motto: 'The opening of the mystery of the sky.' } },
].map((b, i) => ({ ...b, colour: CHAKRA_COLORS[i].light }));

// A being's drawing put together: its pieces in the box round all of them (Juan's drawing has them in place, each with
// its `box` in anima.json), as fractions of it, and how wide it is for its height: { aspect, w, h, parts: [{ name, left,
// top, width, height }] } (w and h in px of the drawing)
export function figure(b) {
    if (!b?.parts) return null;
    const boxes = b.parts.map((name) => [name, anima.pieces[name].box]);
    const x0 = Math.min(...boxes.map(([, [x]]) => x)), y0 = Math.min(...boxes.map(([, [, y]]) => y));
    const x1 = Math.max(...boxes.map(([, [x, , w]]) => x + w)), y1 = Math.max(...boxes.map(([, [, y, , h]]) => y + h));
    const W = x1 - x0, H = y1 - y0;
    return {
        aspect: W / H, w: W, h: H,
        parts: boxes.map(([name, [x, y, w, h]]) => ({ name, x: x - x0, y: y - y0, pw: w, ph: h, left: (x - x0) / W, top: (y - y0) / H, width: w / W, height: h / H })),
    };
}

export const beingOfCritter = (critter) => BEINGS.find((b) => b.critter === critter) ?? null;

// The kinds of chord: their name and the energy each gives (docs/teoria.md, docs/musica.md)
const KIND = {
    '': { es: 'mayor', en: 'major', sayEs: 'Mayor: se abre.', sayEn: 'Major: it opens.' },
    m: { es: 'menor', en: 'minor', sayEs: 'Menor: mira hacia adentro.', sayEn: 'Minor: it looks inwards.' },
    7: { es: 'séptima', en: 'seventh', sayEs: 'Séptima: una tensión que busca resolverse.', sayEn: 'Seventh: a tension that wants to resolve.' },
    maj7: { es: 'séptima mayor', en: 'major seventh', sayEs: 'Séptima mayor: se abre en calma.', sayEn: 'Major seventh: it opens, calmly.' },
    m7: { es: 'menor séptima', en: 'minor seventh', sayEs: 'Menor séptima: mira hacia adentro, con una puerta abierta.', sayEn: 'Minor seventh: it looks inwards, with a door left open.' },
};
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// A chord told: its name in each language, its notes (each a being, with its accidental: Fa# is still the heart),
// the midi notes to play it from C4 up, and what it means
export function chordInfo(name) {
    const [, root = 'G', acc = '', kind = ''] = /^([A-G])([#b]?)(maj7|m7|m|7)?$/.exec(name ?? '') ?? [];
    const h = chord(name), start = LETTERS.indexOf(root);
    const notes = h.intervals.map((step, i) => {
        const letter = LETTERS[(start + i * 2) % 7], being = BEINGS[(start + i * 2) % 7];
        const pc = (h.root + step) % 12, off = ((pc - NATURAL[letter] + 18) % 12) - 6;
        const sign = off > 0 ? '#' : off < 0 ? '♭' : '';
        return { being, es: being.es.note + sign, en: being.en.note + sign, midi: 60 + h.root + step };
    });
    const sign = acc === '#' ? '#' : acc === 'b' ? '♭' : '';
    const lead = notes[0].being, k = KIND[kind];
    return {
        notes,
        es: `${lead.es.note}${sign} ${k.es}`, en: `${lead.en.note}${sign} ${k.en}`,
        sayEs: k.sayEs, sayEn: k.sayEn,
        // (who leads: the root; its being named only once it is known)
        leadEs: (known) => `Manda ${lead.es.the}${known ? `: ${lead.name}` : ''}.`,
        leadEn: (known) => `${lead.en.the[0].toUpperCase()}${lead.en.the.slice(1)} leads${known ? `: ${lead.name}` : ''}.`,
    };
}

// The beings a chord shows as it forms over him (ChordBloom.vue): its own, and, for a dominant seventh, those of the
// major chord a fifth below it resolves to
export function chordBeings(name) {
    const ids = new Set(chordInfo(name).notes.map((n) => n.being.id));
    const [, root, , kind] = /^([A-G])([#b]?)(maj7|m7|m|7)?$/.exec(name ?? '') ?? [];
    if (kind === '7') for (const n of chordInfo(LETTERS[(LETTERS.indexOf(root) + 3) % 7]).notes) ids.add(n.being.id);
    return [...ids];
}

// The overture's words, written by hand one after another (the first as the landing's; the rest a draft: Belén and Juan
// have the last word on them)
export const OVERTURE = {
    lines: [
        { es: 'Todo partió de una partícula.', en: 'Everything began with a particle.' },
        { es: 'Cada partícula, una nota.', en: 'Each particle, a note.' },
        { es: 'Cada nota, un ser.', en: 'Each note, a being.' },
        { es: 'Juntas, un mundo.', en: 'Together, a world.' },
    ],
};
