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

// The kinds of chord: their name (docs/teoria.md, docs/musica.md)
const KIND = {
    '': { es: 'mayor', en: 'major' },
    m: { es: 'menor', en: 'minor' },
    7: { es: 'séptima', en: 'seventh' },
    maj7: { es: 'séptima mayor', en: 'major seventh' },
    m7: { es: 'menor séptima', en: 'minor seventh' },
};
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NATURAL = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// What each chord is for: the "Uso" of docs/musica.md, for every chord the cards use (the major and minor ones and C7
// and E7 come from the conversation the system comes from; the other sevenths are inferred there, for Belén and Juan to
// check). A dominant seventh's is its base chord on its way: where it goes is told apart (TOWARD)
const USE = {
    C: { es: 'Refuerza seguridad, expresión auténtica y poder personal.', en: 'Strengthens security, authentic expression and personal power.' },
    D: { es: 'Fomenta creatividad, apertura emocional y visión clara.', en: 'Encourages creativity, emotional openness and clear vision.' },
    E: { es: 'Empodera, favorece comunicación y conexión espiritual.', en: 'Empowers, and favours communication and spiritual connection.' },
    G: { es: 'Potencia expresión, creatividad y conexión espiritual.', en: 'Heightens expression, creativity and spiritual connection.' },
    A: { es: 'Equilibra la intuición con energía y confianza.', en: 'Balances intuition with energy and confidence.' },
    B: { es: 'Facilita conexión trascendental y creatividad emocional.', en: 'Eases transcendent connection and emotional creativity.' },
    Em: { es: 'Empodera desde la introspección y el equilibrio espiritual.', en: 'Empowers from introspection and spiritual balance.' },
    Fm: { es: 'Ayuda a liberar heridas emocionales profundas.', en: 'Helps to release deep emotional wounds.' },
    Gm: { es: 'Promueve comunicación introspectiva y creatividad emocional.', en: 'Promotes introspective communication and emotional creativity.' },
    Am: { es: 'Facilita claridad mental y confianza desde un lugar introspectivo.', en: 'Brings mental clarity and confidence from an inward place.' },
    Bm: { es: 'Potencia la conexión espiritual con raíces emocionales.', en: 'Strengthens spiritual connection with emotional roots.' },
    C7: { es: 'Expansión creativa con estabilidad y confianza.', en: 'Creative expansion with stability and confidence.' },
    D7: { es: 'La creatividad y la apertura emocional de Re mayor piden decirse.', en: 'The creativity and emotional openness of D major ask to be spoken.' },
    E7: { es: 'Integra la fuerza interior con la expresión espiritual.', en: 'Brings inner strength together with spiritual expression.' },
    F7: { es: 'El amor anclado de Fa mayor empuja hacia lo trascendente.', en: 'The anchored love of F major pushes towards the transcendent.' },
    G7: { es: 'La expresión y la conexión espiritual de Sol mayor bajan a tierra.', en: 'The expression and spiritual connection of G major come down to earth.' },
    B7: { es: 'La conexión trascendental de Si mayor baja a la voluntad y al fuego.', en: 'The transcendent connection of B major comes down into will and fire.' },
    Cmaj7: { es: 'Seguridad y expresión que se abren con calma a lo espiritual.', en: 'Security and expression opening calmly to the spiritual.' },
    Dmaj7: { es: 'Creatividad y visión que echan raíz sin apuro.', en: 'Creativity and vision taking root, with no hurry.' },
    Emaj7: { es: 'Poder personal suave, que se disfruta en vez de imponerse.', en: 'Gentle personal power, enjoyed rather than imposed.' },
    Fmaj7: { es: 'Amor sereno que confía en sí mismo.', en: 'Serene love that trusts itself.' },
    Gmaj7: { es: 'Expresión que nace del corazón con calma y apertura.', en: 'Expression born in the heart, calm and open.' },
    Amaj7: { es: 'Intuición que se dice con claridad y sin urgencia.', en: 'Intuition spoken clearly and without urgency.' },
    Bmaj7: { es: 'Contemplación trascendental, la ensoñación de la visión interior.', en: 'Transcendent contemplation, the daydream of inner vision.' },
    Dm7: { es: 'Un flujo emocional que se asienta y encuentra suelo.', en: 'An emotional flow that settles and finds ground.' },
    Gm7: { es: 'Una comunicación introspectiva que escucha al corazón.', en: 'Introspective communication that listens to the heart.' },
    Am7: { es: 'Claridad mental que, desde adentro, encuentra palabras.', en: 'Mental clarity that finds words from within.' },
    Bm7: { es: 'Conexión espiritual con raíces emocionales, guiada por la intuición.', en: 'Spiritual connection with emotional roots, guided by intuition.' },
};
// What a dominant seventh's resolution means (docs/musica.md, the law of resolution), after where it goes
const TOWARD = {
    C7: { es: 'Lo creado vuelve al corazón.', en: 'What is created comes back to the heart.' },
    D7: { es: 'Lo que estaba aferrado se suelta hacia arriba.', en: 'What was held on to is let go, upwards.' },
    F7: { es: 'Cerrar un ciclo desde el corazón para abrir el siguiente más arriba.', en: 'Closing a cycle from the heart to open the next one higher up.' },
    G7: { es: 'La voz del alma hecha acto.', en: 'The voice of the soul made act.' },
    B7: { es: 'La evolución espiritual que se encarna.', en: 'Spiritual evolution, embodied.' },
};
// Why each card of the world sounds in its chord (docs/cartas.md, "Por qué este acorde", shortened): the last line of
// a chord that does not resolve (a dominant seventh tells where it goes instead)
const WHY = {
    3: { es: 'Sabiduría que se pregunta y se escucha en silencio: el tercer ojo manda.', en: 'Wisdom that asks and listens in silence: the third eye leads.' },
    4: { es: '«Sigo su verdad con determinación»: la voluntad es el plexo solar.', en: '“I follow its truth with determination”: will is the solar plexus.' },
    5: { es: 'Paciencia con el propio proceso: manda el sacro, donde vive la culpa, y la séptima mayor le da calma, sin apuro.', en: 'Patience with one’s own process: the sacral leads, where guilt lives, and the major seventh calms it, with no hurry.' },
    8: { es: 'Amarse primero a uno mismo para después dar: el corazón manda, sereno.', en: 'Loving oneself first, to give after: the heart leads, serene.' },
    9: { es: 'Ecuanimidad: soltar el exceso de control, en equilibrio desde adentro.', en: 'Equanimity: letting go of too much control, balanced from within.' },
    14: { es: 'Celebrar la vida en pequeños rituales: el poder del plexo, que se disfruta.', en: 'Celebrating life in small rituals: the plexus’s power, enjoyed.' },
    24: { es: 'Gratitud que se dice: la garganta expresa lo que nace del corazón.', en: 'Gratitude that is spoken: the throat says what is born in the heart.' },
    25: { es: '«Cada día regreso a mi hogar»: el hogar es la raíz.', en: '“Every day I return to my home”: home is the root.' },
    27: { es: '«Descubro milagros a cada instante», aprendiendo de los ciclos de la naturaleza.', en: '“I discover miracles every moment”, learning from nature’s cycles.' },
    31: { es: '«Observar con el corazón»: ver las cosas tal cual son. La corona manda.', en: '“Observing with the heart”: seeing things as they are. The crown leads.' },
    32: { es: '«Mi corazón fluye con alegría en el transcurso del cambio»: equilibrio en medio del movimiento.', en: '“My heart flows with joy in the course of the change”: balance in the middle of movement.' },
};
// What each chakra works on: its purpose and the demon it faces (docs/verbos-y-dinamicas.md, "Los 7")
const CHAKRA = [
    { es: 'asentamiento', en: 'grounding', demonEs: 'frente al miedo', demonEn: 'facing fear' },
    { es: 'movimiento y conexión', en: 'movement and connection', demonEs: 'frente a la culpa', demonEn: 'facing guilt' },
    { es: 'transformación', en: 'transformation', demonEs: 'frente a la vergüenza', demonEn: 'facing shame' },
    { es: 'amor y equilibrio', en: 'love and balance', demonEs: 'frente a la pena', demonEn: 'facing grief' },
    { es: 'comunicación y creatividad', en: 'communication and creativity', demonEs: 'frente a las mentiras', demonEn: 'facing lies' },
    { es: 'reconocer el patrón', en: 'recognising the pattern', demonEs: 'frente a la ilusión', demonEn: 'facing illusion' },
    { es: 'comprensión', en: 'understanding', demonEs: 'frente al apego', demonEn: 'facing attachment' },
];
// What each place in the chord gives (docs/musica.md, "Cómo se arma un acorde"): the root leads, the third gives its
// character, the fifth holds it up, the seventh adds a chakra (a tension in a dominant seventh)
function role(i, kind) {
    if (i === 0) return { es: 'manda', en: 'leads' };
    if (i === 1) return kind.startsWith('m') && kind !== 'maj7' ? { es: 'lo lleva hacia adentro', en: 'turns it inwards' } : { es: 'lo ilumina', en: 'lights it up' };
    if (i === 2) return { es: 'lo sostiene', en: 'holds it up' };
    return kind === '7' ? { es: 'pide moverse', en: 'asks to move on' } : { es: 'le suma su color', en: 'adds its colour' };
}
const accidental = (pc, letter) => {
    const off = ((pc - NATURAL[letter] + 18) % 12) - 6;
    return off > 0 ? '#' : off < 0 ? '♭' : '';
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// A chord told: its name in each language, its notes (each a being, with its accidental: Fa# is still the heart), the
// midi notes to play it from C4 up, what it is for (`use`), what each note gives (`lines`, one a note, written as it
// sounds) and its last line (`end`): where a dominant seventh goes, or why the card (`card`, its id) sounds in it
export function chordInfo(name, card) {
    const [, root = 'G', acc = '', kind = ''] = /^([A-G])([#b]?)(maj7|m7|m|7)?$/.exec(name ?? '') ?? [];
    const h = chord(name), start = LETTERS.indexOf(root);
    const notes = h.intervals.map((step, i) => {
        const at = (start + i * 2) % 7, letter = LETTERS[at], being = BEINGS[at];
        const sign = accidental((h.root + step) % 12, letter);
        return { being, chakra: CHAKRA[at], es: being.es.note + sign, en: being.en.note + sign, midi: 60 + h.root + step };
    });
    const sign = acc === '#' ? '#' : acc === 'b' ? '♭' : '';
    const lead = notes[0].being, k = KIND[kind];
    const lines = notes.map((n, i) => {
        const r = role(i, kind), c = n.chakra;
        return {
            es: `${n.es}, ${n.being.es.the}, ${r.es}: ${c.es}${i === 0 ? `, ${c.demonEs}` : ''}.`,
            en: `${n.en}, ${n.being.en.the}, ${r.en}: ${c.en}${i === 0 ? `, ${c.demonEn}` : ''}.`,
        };
    });
    let end = WHY[card] ?? null;
    if (kind === '7') {
        // a fifth down (a fourth up): its letter, its accidental and its being
        const at = (start + 3) % 7, to = BEINGS[at], pc = (h.root + 5) % 12, s = accidental(pc, LETTERS[at]), t = TOWARD[name];
        end = {
            es: `Pide resolverse en ${to.es.note}${s} mayor, ${to.es.the}.${t ? ` ${t.es}` : ''}`,
            en: `It asks to resolve to ${to.en.note}${s} major, ${to.en.the}.${t ? ` ${t.en}` : ''}`,
        };
    }
    return {
        notes, lines, end,
        es: `${lead.es.note}${sign} ${k.es}`, en: `${lead.en.note}${sign} ${k.en}`,
        use: USE[name] ?? { es: `Manda ${lead.es.the}.`, en: `${cap(lead.en.the)} leads.` },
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

// The overture's words, written by hand one after another (the first a question over the particle, which the words that
// open the world answer, STORY.intro in LabSid.vue: both paraphrase Algo Particular's notes without repeating a fragment
// of the story; the rest a draft: Belén and Juan have the last word on them)
export const OVERTURE = {
    lines: [
        { es: '¿Dónde terminas tú y empieza el mundo?', en: 'Where do you end and the world begin?' },
        { es: 'Cada partícula, una nota.', en: 'Each particle, a note.' },
        { es: 'Cada nota, un ser.', en: 'Each note, a being.' },
        { es: 'Juntas, un mundo.', en: 'Together, a world.' },
        // (the answer to the first line, as the motes rain down into the world)
        { es: 'Todos somos vibración.', en: 'We are all vibration.' },
    ],
};
