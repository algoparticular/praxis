// The herbarium of Sid's world: every plant a seed can grow into (SEED_PLANTS in sidWorld.js), one entry for each kind
// (its pictures are the drawings it can grow as, the first the one it grows as now (Juan's new ones, 29/11/2026), the
// rest what was planted before: the four fans of Ciclos are one plant). Shown on the second page of
// the notebook (LabSid.vue): all of them as dark silhouettes from the start, and each one, the first time something of
// its kind is planted, in its colours with its name. Each: { id, card, es, en, pictures: [names in src/lab/suelo],
// show: the one drawn on the page, light: it holds a little light, drawn in code, FERN_LIGHT in sidWorld.js }. The names are to be checked with Algo Particular; more plants will come.
export const HERBARIUM = [
    { id: 'fan', card: 'ciclos', es: 'Abanico del ocaso', en: 'Dusk fan', pictures: ['anSunFan', 'fan0', 'fan1', 'fan2', 'fan3'], show: 'anSunFan' },
    { id: 'tree', card: 'ciclos', es: 'Arbolito', en: 'Little tree', pictures: ['anTree'], show: 'anTree' },
    { id: 'lantern', card: 'metta', es: 'Farolito', en: 'Little lantern', pictures: ['anLantern', 'bloom0', 'bloom1', 'bloom2', 'bloom3', 'bloom4'], show: 'anLantern' },
    { id: 'pinkFan', card: 'metta', es: 'Abanico rosado', en: 'Pink fan', pictures: ['anFan'], show: 'anFan' },
    { id: 'pondShroom', card: 'upekkha', es: 'Hongo del estanque', en: 'Pond mushroom', pictures: ['anPondShrooms', 'shrooms', 'shroom'], show: 'anPondShrooms' },
    // (the pond's sprout left the herbarium, 29/11/2026: two plants a card; one planted before counts as a light flower)
    { id: 'lightFlower', card: 'upekkha', es: 'Flor de luz', en: 'Light flower', pictures: ['anLightFlower', 'pondTuft0', 'pondTuft2', 'pondSprout'], show: 'anLightFlower' },
    { id: 'curl', card: 'paciencia', es: 'Pasto en rulo', en: 'Curling grass', pictures: ['anCurls', 'pacCurl0', 'pacCurl1', 'pacCurl2', 'pacCurl3', 'pacCurl4', 'pacCurl5', 'pacCurl6'], show: 'anCurls' },
    { id: 'frond', card: 'paciencia', es: 'Fronda', en: 'Frond', pictures: ['anFrond'], show: 'anFrond' },
    { id: 'palePlant', card: 'gratitud', es: 'Abanico turquesa', en: 'Turquoise fan', pictures: ['anTurq', 'grPlant'], show: 'anTurq' },
    { id: 'palm', card: 'gratitud', es: 'Palmera agradecida', en: 'Grateful palm', pictures: ['anPalm', 'grPalm'], show: 'anPalm' },
    // (the snake plant took the place of the fire's mushrooms: a mushroom of the fire planted before counts as it)
    { id: 'fireShrooms', card: 'celebracion', es: 'Lengua de suegra', en: 'Snake plant', pictures: ['anTongue', 'mushrooms'], show: 'anTongue' },
    // (Juan's reddish mushrooms took the place of the twin mushrooms, Desafío's pink caps: a caps planted before counts as them)
    { id: 'ruddyShrooms', card: 'celebracion', es: 'Hongos rojizos', en: 'Ruddy mushrooms', pictures: ['anShrooms', 'caps'], show: 'anShrooms' },
    { id: 'lightFern', card: 'transformacion', es: 'Helecho de luz', en: 'Light fern', pictures: ['trFern'], show: 'trFern', light: true },
];

// the kind of plant a planted picture is (null if it is none of them)
export const kindOf = (picture) => HERBARIUM.find((h) => h.pictures.includes(picture))?.id ?? null;
