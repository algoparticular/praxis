// The herbarium of Sid's world: every plant a seed can grow into (SEED_PLANTS in sidWorld.js), one entry for each kind
// (its pictures are the drawings it can grow as, the first the one it grows as now (Juan's new ones, 29/11/2026), the
// rest what was planted before: the four fans of Ciclos are one plant). Shown on the second page of
// the notebook (LabSid.vue): all of them as dark silhouettes from the start, and each one, the first time something of
// its kind is planted, in its colours with its name. Each: { id, card, latin, pictures: [names in src/lab/suelo],
// show: the one drawn on the page, light: it holds a little light, drawn in code, FERN_LIGHT in sidWorld.js }. Their names are in Latin, as on a real herbarium's labels (the same in both languages; a botanical-style Latin made up for them, chosen with Juan on 30/11/2026, Abanicus for the fans, not a real species); more plants will come.
export const HERBARIUM = [
    { id: 'fan', card: 'ciclos', latin: 'Abanicus occasus', pictures: ['anSunFan', 'fan0', 'fan1', 'fan2', 'fan3'], show: 'anSunFan' },
    { id: 'tree', card: 'ciclos', latin: 'Arbuscula temporum', pictures: ['anTree'], show: 'anTree' },
    { id: 'lantern', card: 'metta', latin: 'Lucernula benevola', pictures: ['anLantern', 'bloom0', 'bloom1', 'bloom2', 'bloom3', 'bloom4'], show: 'anLantern' },
    { id: 'pinkFan', card: 'metta', latin: 'Abanicus tenerum', pictures: ['anFan'], show: 'anFan' },
    { id: 'pondShroom', card: 'upekkha', latin: 'Fungus aequanimus', pictures: ['anPondShrooms', 'shrooms', 'shroom'], show: 'anPondShrooms' },
    // (the pond's sprout left the herbarium, 29/11/2026: two plants a card; one planted before counts as a light flower)
    { id: 'lightFlower', card: 'upekkha', latin: 'Lucifera stagni', pictures: ['anLightFlower', 'pondTuft0', 'pondTuft2', 'pondSprout'], show: 'anLightFlower' },
    { id: 'curl', card: 'paciencia', latin: 'Herba patiens', pictures: ['anCurls', 'pacCurl0', 'pacCurl1', 'pacCurl2', 'pacCurl3', 'pacCurl4', 'pacCurl5', 'pacCurl6'], show: 'anCurls' },
    { id: 'frond', card: 'paciencia', latin: 'Frons lenta', pictures: ['anFrond'], show: 'anFrond' },
    { id: 'palePlant', card: 'gratitud', latin: 'Abanicus gratum', pictures: ['anTurq', 'grPlant'], show: 'anTurq' },
    { id: 'palm', card: 'gratitud', latin: 'Palmula grata', pictures: ['anPalm', 'grPalm'], show: 'anPalm' },
    // (the snake plant took the place of the fire's mushrooms: a mushroom of the fire planted before counts as it)
    { id: 'fireShrooms', card: 'celebracion', latin: 'Lingua festiva', pictures: ['anTongue', 'mushrooms'], show: 'anTongue' },
    // (Juan's reddish mushrooms took the place of the twin mushrooms, Desafío's pink caps: a caps planted before counts as them)
    { id: 'ruddyShrooms', card: 'celebracion', latin: 'Fungus festivus', pictures: ['anShrooms', 'caps'], show: 'anShrooms' },
    { id: 'lightFern', card: 'transformacion', latin: 'Filix lucifera', pictures: ['trFern'], show: 'trFern', light: true },
];

// the kind of plant a planted picture is (null if it is none of them)
export const kindOf = (picture) => HERBARIUM.find((h) => h.pictures.includes(picture))?.id ?? null;
