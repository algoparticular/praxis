// Size budgets for the build in dist/: how much JavaScript a visit must download and how heavy the pictures are.
// The numbers are today's sizes plus some room; when something legitimately grows, raise its line here on purpose,
// in the same pull request, so a jump in weight is always a decision and never an accident.
// Usage: npm run build && npm run check:budget
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (!existsSync(dist)) {
    console.error('There is no dist/: run npm run build first');
    process.exit(1);
}

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
const files = walk(dist).map((file) => ({ file, rel: path.relative(dist, file).split(path.sep).join('/') }));
const kb = (bytes) => bytes / 1024;
const gzipKb = (file) => kb(gzipSync(readFileSync(file)).length);
const sizeKb = (file) => kb(statSync(file).size);

const rows = [];
const check = (label, value, limit) => rows.push({ label, value, limit });

// JavaScript, gzipped (what travels): the app's entry, three.js, and every other chunk
const scripts = files.filter(({ rel }) => rel.endsWith('.js'));
for (const { file, rel } of scripts) {
    const name = path.basename(rel);
    // Only the parts of three.js listed in src/three.js
    if (/^three-/.test(name)) check(`JS ${name} (three.js)`, gzipKb(file), 150);
    // (166: the fingerprints of public/'s folders, src/assetUrl.js, 26/11/2026; 168: the world's overture and beings met, in analytics.js, 03/12/2026)
    else if (/^index-/.test(name)) check(`JS ${name} (the app)`, gzipKb(file), 168);
    // PostHog's SDK: fetched after the app is idle, and only when a key is configured (src/analytics.js)
    else if (/^module-/.test(name)) check(`JS ${name} (PostHog)`, gzipKb(file), 115);
    // Sid's world: the puppet, the world drawn in code and its seeds and plants, in one chunk loaded only at /sid (58: the Bitácora's labyrinths and the frases kept apart, 22/11/2026; 62: Juan's Samas and kitten walking the world, 29/11/2026; 64: playing the Samas while he meditates, 29/11/2026; 65: their legs and arms in code, 30/11/2026; 68: Vulpes and Aura and what the kitten, the fox and Aura say, 30/11/2026; 70: the cards they are drawn in, 30/11/2026; 74: the overture and the notebook's score, 03/12/2026; 76: the overture in particles, with Motion, 03/12/2026; 78: its atoms and Sid whole, 03/12/2026; 80: the worlds of the scale, 04/12/2026; 86: their places and their pieces, 04/12/2026; 90: the places remade one by one, Sid floating at Vipassana and his new body, 04/12/2026; 94: a being met as in the overture, a being in each world and the tree and Particular speaking, 05/12/2026; 96: the day's secrets, the clouds' figures and the real day, 06/12/2026; 100: what each chord of the score is for and what each note gives it, 07/12/2026; 102: the octave, its call, the zoom into his body as it closes and its rulito, 07/12/2026; 108: Sid restless and breathing with him, stillness, what the world asks and Hogar's mushroom, 22/12/2026)
    else if (/^LabSid-/.test(name)) check(`JS ${name} (Sid's world)`, gzipKb(file), 114);
    else check(`JS ${name}`, gzipKb(file), 40);
}

// Pictures, as stored. Groups have a total and a limit per file.
const group = (label, test, { each, total }) => {
    const members = files.filter(({ rel }) => test(rel));
    if (!members.length) return;
    members.forEach(({ file, rel }) => check(`${label}: ${rel}`, sizeKb(file), each));
    check(`${label}: total (${members.length} files)`, members.reduce((sum, { file }) => sum + sizeKb(file), 0), total);
};
group('Pañña layers', (rel) => rel.startsWith('assets/panna/'), { each: 100, total: 600 });
group('Khanti layers', (rel) => rel.startsWith('assets/khanti/'), { each: 400, total: 1300 });
group('Creatividad layers', (rel) => rel.startsWith('assets/creatividad/'), { each: 100, total: 400 });
group('Evolución layers', (rel) => rel.startsWith('assets/evolucion/'), { each: 300, total: 450 });
group('Sila layers', (rel) => rel.startsWith('assets/sila/'), { each: 160, total: 450 });
group('Viriya layers', (rel) => rel.startsWith('assets/viriya/'), { each: 160, total: 450 });
group('Upekkha layers', (rel) => rel.startsWith('assets/upekkha/'), { each: 300, total: 470 });
group('Addhitthana layers', (rel) => rel.startsWith('assets/addhitthana/'), { each: 100, total: 480 });
group('Armonía layers', (rel) => rel.startsWith('assets/armonia/'), { each: 100, total: 620 });
group('Aceptación layers', (rel) => rel.startsWith('assets/aceptacion/'), { each: 120, total: 450 });
group('Belleza layers', (rel) => rel.startsWith('assets/belleza/'), { each: 200, total: 600 });
group('Hogar layers', (rel) => rel.startsWith('assets/hogar/'), { each: 200, total: 400 });
group('Sincronicidad layers', (rel) => rel.startsWith('assets/sincronicidad/'), { each: 100, total: 380 });
group('Celebración layers', (rel) => rel.startsWith('assets/celebracion/'), { each: 120, total: 620 });   // with the crowns over the trees (make-celebracion-crowns.mjs)
group('Ciclos layers', (rel) => rel.startsWith('assets/ciclos/'), { each: 160, total: 560 });   // with the hills by day (swap-ciclos-hills.mjs)
group('Comunicación layers', (rel) => rel.startsWith('assets/comunicacion/'), { each: 300, total: 720 });
group('Confianza layers', (rel) => rel.startsWith('assets/confianza/'), { each: 120, total: 260 });
group('Compromiso layers', (rel) => rel.startsWith('assets/compromiso/'), { each: 120, total: 560 });
group('Coraje layers', (rel) => rel.startsWith('assets/coraje/'), { each: 100, total: 300 });
group('Desafío layers', (rel) => rel.startsWith('assets/desafio/'), { each: 160, total: 300 });
group('Gratitud layers', (rel) => rel.startsWith('assets/gratitud/'), { each: 100, total: 300 });
group('Honestidad layers', (rel) => rel.startsWith('assets/honestidad/'), { each: 100, total: 400 });
group('Fe layers', (rel) => rel.startsWith('assets/fe/'), { each: 200, total: 620 });
group('Perdón layers', (rel) => rel.startsWith('assets/perdon/'), { each: 170, total: 300 });
group('Transformación layers', (rel) => rel.startsWith('assets/transformacion/'), { each: 120, total: 420 });
group('Esperanza layers', (rel) => rel.startsWith('assets/esperanza/'), { each: 100, total: 250 });
group('Metta layers', (rel) => rel.startsWith('assets/metta/'), { each: 100, total: 350 });
group('Paciencia layers', (rel) => rel.startsWith('assets/paciencia/'), { each: 320, total: 750 });
// The vibraphone of the bowls (scripts/make-vibraphone.mjs), fetched only when the sound is turned on
group('Vibraphone', (rel) => rel.startsWith('assets/sound/vibraphone/'), { each: 55, total: 320 });
group('Deck thumbnails', (rel) => /^cards\/thumb\/\d+\.webp$/.test(rel), { each: 70, total: 650 });
group('Card illustrations', (rel) => /^cards\/\d+\.webp$/.test(rel), { each: 900, total: 9500 });
// What phones and most screens load (pictureUrl in src/data/cards.js; npm run thumbs makes them)
group('Card illustrations 1440', (rel) => /^cards\/1440\/\d+\.webp$/.test(rel), { each: 450, total: 4600 });
group('Share pictures', (rel) => /^og\/\d+\.jpg$/.test(rel), { each: 200, total: 2300 });
group('Install screenshots', (rel) => rel.startsWith('screenshots/'), { each: 150, total: 350 });   // public/screenshots, the manifest's (shot-manifest.mjs)
group('Other pictures', (rel) => /^assets\/(?!panna\/|khanti\/|creatividad\/|evolucion\/|sila\/|viriya\/|upekkha\/|addhitthana\/|paciencia\/|metta\/|esperanza\/|transformacion\/|perdon\/|fe\/|honestidad\/|gratitud\/|desafio\/|coraje\/|compromiso\/|sincronicidad\/|hogar\/|armonia\/|aceptacion\/|belleza\/|celebracion\/|ciclos\/|comunicacion\/|confianza\/)[\w-]+\/.*\.(webp|jpg|png)$/.test(rel), { each: 900, total: 4600 });

const over = rows.filter((row) => row.value > row.limit);
// Only what is close to its line (or over it) is worth printing; the rest is fine
const near = rows.filter((row) => row.value > row.limit * 0.85).sort((a, b) => b.value / b.limit - a.value / a.limit);
console.log('Closest to their budgets:');
near.slice(0, 8).forEach((row) => console.log(`  ${row.value > row.limit ? 'OVER' : 'ok  '}  ${row.label}  ${row.value.toFixed(0)} KB of ${row.limit} KB`));

if (over.length) {
    console.error(`\n${over.length} over budget:\n` + over.map((row) => `  - ${row.label}: ${row.value.toFixed(0)} KB, the limit is ${row.limit} KB`).join('\n'));
    process.exit(1);
}
console.log(`\nAll ${rows.length} budgets hold`);
