// The herbarium of Sid's world: every plant a seed can grow into (SEED_PLANTS in sidWorld.js), one entry for each kind
// (its pictures are the drawings it can grow as, the first the one it grows as now (Juan's new ones, 29/11/2026), the
// rest what was planted before: the four fans of Ciclos are one plant). Shown on the second page of
// the notebook (LabSid.vue): all of them as dark silhouettes from the start, and each one, the first time something of
// its kind is planted, in its colours with its name. Each: { id, card, latin, pictures: [names in src/lab/suelo],
// show: the one drawn on the page, light: it holds a little light, drawn in code, FERN_LIGHT in sidWorld.js }. Their names are in Latin, as on a real herbarium's labels (the same in both languages; a botanical-style Latin made up for them, chosen with Juan on 30/11/2026, Abanicus for the fans, not a real species); more plants will come.
// Given out to the worlds of the scale in December 2026 (Do to Si, as they are walked), each renamed for its new card
// (the names it had before, in comments)
export const HERBARIUM = [
    // Do, Hogar
    { id: 'tree', card: 'hogar', latin: 'Arbuscula domestica', pictures: ['anTree'], show: 'anTree' },                     // (Arbuscula temporum)
    { id: 'pondShroom', card: 'hogar', latin: 'Fungus radicatus', pictures: ['anPondShrooms', 'shrooms', 'shroom'], show: 'anPondShrooms' },   // (Fungus aequanimus)
    // Re, Khanti
    { id: 'curl', card: 'khanti', latin: 'Herba patiens', pictures: ['anCurls', 'pacCurl0', 'pacCurl1', 'pacCurl2', 'pacCurl3', 'pacCurl4', 'pacCurl5', 'pacCurl6'], show: 'anCurls' },
    { id: 'frond', card: 'khanti', latin: 'Frons lenta', pictures: ['anFrond'], show: 'anFrond' },
    // Mi, Viriya
    { id: 'fan', card: 'viriya', latin: 'Abanicus vesperalis', pictures: ['anSunFan', 'fan0', 'fan1', 'fan2', 'fan3'], show: 'anSunFan' },   // (Abanicus occasus)
    // (the snake plant took the place of the fire's mushrooms: a mushroom of the fire planted before counts as it)
    { id: 'fireShrooms', card: 'viriya', latin: 'Lingua ardens', pictures: ['anTongue', 'mushrooms'], show: 'anTongue' },  // (Lingua festiva)
    // Fa, Metta
    { id: 'lantern', card: 'metta', latin: 'Lucernula benevola', pictures: ['anLantern', 'bloom0', 'bloom1', 'bloom2', 'bloom3', 'bloom4'], show: 'anLantern' },
    { id: 'pinkFan', card: 'metta', latin: 'Abanicus tenerum', pictures: ['anFan'], show: 'anFan' },
    // Sol, Sacca
    { id: 'palePlant', card: 'sacca', latin: 'Abanicus verus', pictures: ['anTurq', 'grPlant'], show: 'anTurq' },          // (Abanicus gratum)
    { id: 'palm', card: 'sacca', latin: 'Palmula vigil', pictures: ['anPalm', 'grPalm'], show: 'anPalm' },                 // (Palmula grata)
    // La, Pañña
    // (the pond's sprout left the herbarium, 29/11/2026: one planted before counts as a light flower)
    { id: 'lightFlower', card: 'panna', latin: 'Lucifera sagax', pictures: ['anLightFlower', 'pondTuft0', 'pondTuft2', 'pondSprout'], show: 'anLightFlower' },   // (Lucifera stagni)
    // (Juan's reddish mushrooms took the place of the twin mushrooms, Desafío's pink caps: a caps planted before counts as them)
    { id: 'ruddyShrooms', card: 'panna', latin: 'Fungus sapiens', pictures: ['anShrooms', 'caps'], show: 'anShrooms' },   // (Fungus festivus)
    // Si, Vipassana
    { id: 'lightFern', card: 'vipassana', latin: 'Filix perspicua', pictures: ['trFern'], show: 'trFern', light: true },  // (Filix lucifera)
    // (brought from Upekkha's card, December 2026: Vipassana's own card has no plants)
    { id: 'crystal', card: 'vipassana', latin: 'Crystallus clarus', pictures: ['crystals'], show: 'crystals' },
    { id: 'bigFern', card: 'vipassana', latin: 'Filix contemplans', pictures: ['pondFern'], show: 'pondFern' },
];

// the kind of plant a planted picture is (null if it is none of them)
export const kindOf = (picture) => HERBARIUM.find((h) => h.pictures.includes(picture))?.id ?? null;
