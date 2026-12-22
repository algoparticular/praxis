// What the lab's world remembers on this device, with no account (localStorage): how many visits, the seeds Sid
// carries (the card of each, in the order he found them), what he has planted (where, in the zone of which card,
// so it is found again in its world however the worlds are shuffled; see `plant` in sidWorld.js). If the browser keeps
// nothing (a private window, storage blocked), the world works the same and simply does not remember. `learned`: what
// the person has already done once, so its hint never shows again (sat in lotus, planted a seed, opened a place's card,
// read the words that open the world and the ones at a place: see the hints in LabSid.vue). `marks`: the marks of the
// story found (each once ever, story.js); `fragments`: which fragments of the story they gave, in the order found (each
// mark gives one still hidden, drawn at random, so the story is found out of order); `thoughts`: how many of each
// place's thoughts have been shown (the next visit shows the next one, thoughts.js); `storySeen`: the fragments the
// story's own page has shown (the others found are painted in the next time it opens, LabSid.vue); `herbSeen`: the
// kinds of plant the herbarium has shown in colour (herbarium.js; one planted since comes in the next time); `met`:
// the kinds of Juan's characters that have spoken to him (each a being and a note of the score, score.js); `chords`: the
// cards of the zones he has walked in, whose chords the score keeps; `scoreSeen`: what the score has shown; `order`: the
// map of the worlds (their cards in order), drawn on the first visit and kept; `where`: where Sid was when the world was
// left ({ x, d }), where the next visit starts.
const KEY = 'lab.sid.world';
const MAX_PLANTED = 300;

export function loadMemory() {
    const fresh = { v: 1, visits: 0, seeds: [], planted: [], learned: {}, marks: [], fragments: [], thoughts: {}, storySeen: [], herbSeen: [], met: [], chords: [], scoreSeen: [], blooms: [], bloomSaw: {}, octave: 0, heard: [], order: null, where: null, calm: {} };
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (!saved || saved.v !== 1) return fresh;
        return {
            v: 1,
            visits: Number(saved.visits) || 0,
            seeds: Array.isArray(saved.seeds) ? saved.seeds.filter((s) => typeof s === 'string') : [],
            planted: Array.isArray(saved.planted) ? saved.planted.filter((p) => p && typeof p.name === 'string') : [],
            learned: saved.learned && typeof saved.learned === 'object' ? { ...saved.learned } : {},
            marks: Array.isArray(saved.marks) ? saved.marks.filter((m) => typeof m === 'string') : [],
            thoughts: saved.thoughts && typeof saved.thoughts === 'object' ? { ...saved.thoughts } : {},
            // (kept before they were found out of order: the first ones, in order, and a count of those seen)
            fragments: Array.isArray(saved.fragments) ? saved.fragments.filter(Number.isInteger)
                : Array.from({ length: Array.isArray(saved.marks) ? saved.marks.length : 0 }, (_, i) => i),
            storySeen: Array.isArray(saved.storySeen) ? saved.storySeen.filter(Number.isInteger)
                : Array.from({ length: Number(saved.storySeen) || 0 }, (_, i) => i),
            herbSeen: Array.isArray(saved.herbSeen) ? saved.herbSeen.filter((h) => typeof h === 'string') : [],
            met: Array.isArray(saved.met) ? saved.met.filter((m) => typeof m === 'string') : [],
            chords: Array.isArray(saved.chords) ? saved.chords.filter(Number.isInteger) : [],
            scoreSeen: Array.isArray(saved.scoreSeen) ? saved.scoreSeen.filter((k) => typeof k === 'string') : [],
            // (the places whose chord he has seen form over him, ChordBloom.vue: once ever each)
            blooms: Array.isArray(saved.blooms) ? saved.blooms.filter(Number.isInteger) : [],
            // (and the beings he had met when it last formed at each: it forms again once he has met another of its own)
            bloomSaw: saved.bloomSaw && typeof saved.bloomSaw === 'object' ? Object.fromEntries(Object.entries(saved.bloomSaw)
                .filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.filter((b) => typeof b === 'string')])) : {},
            // (the octave: how many he has closed under Sporá's tree, and the worlds whose chord has formed over him in this
            // one; kept before there was an octave, it is null and the world counts it from `chords`, LabSid.vue)
            octave: Number.isInteger(saved.octave) && saved.octave > 0 ? saved.octave : 0,
            heard: Array.isArray(saved.heard) ? saved.heard.filter(Number.isInteger) : null,
            order: Array.isArray(saved.order) && saved.order.every((c) => typeof c === 'string') ? saved.order : null,
            where: saved.where && Number.isFinite(saved.where.x) && Number.isFinite(saved.where.d) ? { x: saved.where.x, d: saved.where.d } : null,
            // (how calm Sid is in each world, by its card, 0..1: it only grows, docs/plan-sid-progresivo.md)
            calm: saved.calm && typeof saved.calm === 'object' ? Object.fromEntries(Object.entries(saved.calm)
                .filter(([, v]) => Number.isFinite(v)).map(([k, v]) => [k, Math.max(0, Math.min(1, v))])) : {},
        };
    } catch {
        return fresh;
    }
}

// Starting the world again (a button in the menu, inside the world, while it is being tried: Menu.vue): what it keeps is
// forgotten and nothing is written again until the page is loaded anew, so the next visit is the first
let wiped = false;
export function resetMemory() {
    wiped = true;
    try { localStorage.removeItem(KEY); } catch { /* (nothing was kept) */ }
}

export function saveMemory(memory) {
    if (wiped) return;
    if (memory.planted.length > MAX_PLANTED) memory.planted.splice(0, memory.planted.length - MAX_PLANTED);
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* (nothing kept: the world works the same) */ }
}
