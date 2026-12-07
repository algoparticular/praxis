// How loud every sound of the app gets, measured without speakers: each effect of src/audio/synth.js rendered in an
// OfflineAudioContext in Chromium (the browser's own Web Audio, with the recorded vibraphone loaded), in the chord of
// each of the seven worlds of Sid's world, over the ambience as it plays (the music bus at half, as by default).
// For each it prints:
// - peak: the loudest sample after the master (its tone, reverb and limiter), in dBFS; over -1 the speaker clips
// - in: the loudest sample going into the master's limiter (the dry sum plus its reverb), so how hard it is pushed;
//   the limiter starts at -12 dBFS (createMaster), so the further over that, the more it bends the sound
// - harsh: how much of the effect's energy lies between 2 and 6 kHz, where a phone's speaker and the ear are harshest
// Run by hand (it is not part of npm run check): node scripts/sound-levels.mjs [effect ...]
/* global synth, OfflineAudioContext */ // (in the page: the bundle of synth.js)
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const ROOT = new URL('..', import.meta.url).pathname;
const WORLDS = { Hogar: 25, Khanti: 5, Viriya: 4, Metta: 8, Sacca: 6, 'Pañña': 3, Vipassana: 31 };
// what each effect is given besides the chord, and how it is played: once, or several times in a row (as a burst of
// stars or a walk past the garden really plays them)
const EFFECTS = {
    tap: {}, star: { times: 5, every: 0.25 }, pick: {}, gather: { times: 5, every: 0.15 }, flip: {}, resonate: {}, converge: {}, unravel: {},
    resolve: {}, rulito: {}, sow: {}, sprout: {}, open: {}, release: {}, bloom: {}, bowl: {}, kindle: { times: 6, every: 0.3, step: true },
    ignite: {}, give: {}, sing: { times: 4, every: 0.5, step: true }, tine: { times: 7, every: 0.3, step: true },
    garden: { times: 8, every: 0.25, midi: true }, dance: {}, caught: {}, heartbeat: {}, inhale: {}, exhale: {},
};
const only = process.argv.slice(2);

// synth.js and what it imports, as one script for the page (its fingerprints of public/ are not needed here)
const bundle = await build({
    entryPoints: [join(ROOT, 'src/audio/synth.js')], bundle: true, write: false, format: 'iife', globalName: 'synth',
    plugins: [{ name: 'virtual', setup(b) {
        b.onResolve({ filter: /^virtual:asset-versions$/ }, () => ({ path: 'v', namespace: 'virtual' }));
        b.onLoad({ filter: /.*/, namespace: 'virtual' }, () => ({ contents: 'export default {}', loader: 'js' }));
    } }],
});
const chords = await import(join(ROOT, 'src/data/cardChords.js'));
const worlds = Object.entries(WORLDS).map(([name, id]) => ({ name, chord: chords.chordFor(id) }));

const TYPES = { '.mp3': 'audio/mpeg', '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
    if (req.url === '/') { res.setHeader('content-type', 'text/html'); res.end(`<script>${bundle.outputFiles[0].text}</script>`); return; }
    try {
        const file = normalize(join(ROOT, 'public', decodeURIComponent(req.url.split('?')[0])));
        if (!file.startsWith(join(ROOT, 'public'))) throw new Error('outside');
        res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
        res.end(await readFile(file));
    } catch { res.statusCode = 404; res.end(); }
});
await new Promise((ok) => server.listen(0, ok));
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://localhost:${server.address().port}/`);

const rows = await page.evaluate(async ({ worlds, effects, only }) => {
    const RATE = 44100, LENGTH = 7;
    // the recordings, decoded once in a context of their own (a buffer can be used in any other)
    await synth.loadVibraphone(new OfflineAudioContext(1, RATE, RATE));
    const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
    const peakOf = (buffer) => {
        let p = 0;
        for (let c = 0; c < buffer.numberOfChannels; c++) for (const s of buffer.getChannelData(c)) p = Math.max(p, Math.abs(s));
        return p;
    };
    const energy = (buffer) => { let e = 0; for (const s of buffer.getChannelData(0)) e += s * s; return e; };
    // one render: the effect (and the ambience under it, if asked) through `route`, which says what is measured
    async function render(name, opts, world, { ambience, route }) {
        const ctx = new OfflineAudioContext(2, RATE * LENGTH, RATE);
        const out = route(ctx);
        const effects = ctx.createGain(); effects.connect(out);
        if (ambience) {
            const music = ctx.createGain(); music.gain.value = 0.25; music.connect(out);
            const amb = synth.createAmbient(ctx, music, world.chord);
            amb.start(0, { live: false }); amb.scheduleUntil(LENGTH);
        }
        const harmony = synth.chord(world.chord);
        const times = opts.times ?? 1;
        for (let i = 0; i < times; i++) {
            const at = 3.2 + i * (opts.every ?? 0);       // (after the ambience has faded in)
            const extra = opts.midi ? { midi: 60 + [0, 4, 7, 11, 14, 16, 19, 24][i % 8] } : opts.step ? { step: i / Math.max(1, times - 1) } : undefined;
            if (name) synth[name](ctx, effects, at, harmony, extra);
        }
        return ctx.startRendering();
    }
    // after the whole master; what goes into its limiter (the master without its limiter); and the effect alone, dry
    const routes = {
        out: (ctx) => synth.createMaster(ctx),
        into: (ctx) => {
            // createMaster's chain up to its compressor, with the compressor taken out (made inert)
            const real = ctx.createDynamicsCompressor;
            ctx.createDynamicsCompressor = () => Object.assign(ctx.createGain(), { threshold: {}, knee: {}, ratio: {}, attack: {}, release: {} });
            const input = synth.createMaster(ctx);
            ctx.createDynamicsCompressor = real;
            return input;
        },
        dry: (ctx) => { const g = ctx.createGain(); g.connect(ctx.destination); return g; },
        harsh: (ctx) => {
            const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2000;
            const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
            hp.connect(lp); lp.connect(ctx.destination); return hp;
        },
    };
    const out = [];
    const base = [];
    for (const world of worlds) base.push(peakOf(await render(null, {}, world, { ambience: true, route: routes.out })));
    out.push({ effect: '(ambience)', worst: worlds[base.indexOf(Math.max(...base))].name, peak: db(Math.max(...base)), into: null, harsh: null });
    for (const [name, opts] of Object.entries(effects)) {
        if (only.length && !only.includes(name)) continue;
        let worst = null;
        for (const world of worlds) {
            Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
            const peak = peakOf(await render(name, opts, world, { ambience: true, route: routes.out }));
            const into = peakOf(await render(name, opts, world, { ambience: true, route: routes.into }));
            const dry = await render(name, opts, world, { ambience: false, route: routes.dry });
            const high = await render(name, opts, world, { ambience: false, route: routes.harsh });
            const row = { effect: name, worst: world.name, peak: db(peak), into: db(into), harsh: energy(high) / Math.max(energy(dry), 1e-12) };
            if (!worst || row.into > worst.into) worst = row;
        }
        out.push(worst);
    }
    return out;
}, { worlds, effects: EFFECTS, only });

await browser.close();
server.close();
rows.sort((a, b) => (b.into ?? -99) - (a.into ?? -99));
const f = (v, d = 1) => (v == null ? '   -' : v.toFixed(d).padStart(6));
console.log('effect       worst world   peak dBFS   into limiter   2-6 kHz');
for (const r of rows) console.log(`${r.effect.padEnd(12)} ${r.worst.padEnd(12)} ${f(r.peak)}      ${f(r.into)}        ${r.harsh == null ? '   -' : `${Math.round(r.harsh * 100)}%`.padStart(5)}`);
