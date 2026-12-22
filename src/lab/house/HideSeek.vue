<script setup>
// Hide and seek in a clearing of the wood, by night: Sid against Sad, the Sid in lilac who meditates in Vipassana's
// world. Sitting in lotus beside Sad a few seconds, once he has spoken to him, Sad opens his eyes and they go to play
// (LabSid.vue opens it over the world, its own chunk); `/sid?escondidas` opens it straight away.
//
// A turn: one comes in along the path and hides (HIDE_TIME s: a touch on a thing of the clearing walks him there and
// he goes into it; a touch on the ground only walks him; a new touch while he walks there changes his mind), and he
// comes in out of a dewy meadow with wet feet: every step leaves a print that glints, fainter each step, and after
// DUST steps his feet are dry, so the trail shows which way he went, not where he ended; stepping on a patch of dew (a
// few of them) wets them again. He can keep off the dew, or cross it on the way to another
// place, to mislead. The clearing is long on a phone held upright and wide on a computer (clearing.js, `setLayout`,
// chosen between turns only), and the dew lies somewhere else each turn (`scatterDew`). Time up, no touch changes where
// he goes any more. Then the other looks for him, in as few looks as he can: a touch on a thing walks him there and he
// looks in it (empty: a ring of dots stays where he looked). What tells him where: the footprints, which dry within
// PRINT_FADE s of the looking starting (read them quickly); a giggle as he passes near (GIGGLE, now and then); a foot
// showing if he hid in a hurry (in the last SLOPPY s); and, after SAFETY s, his place trembles. Found, he comes out
// with a hop; not found in SEEK_TIME s he comes out by himself. Each hides ROUNDS times; whoever needed fewer looks in
// all finds best (the time breaks a tie). No one loses: both celebrate at the end (`played`).
//
// With a friend the phone is passed between turns (the screen covered so nothing shows); with the machine the person is
// Sid and Sad plays by himself (MACHINE): he hides while the screen is covered (really walking, so he leaves footprints
// too, by one or two other places first, or laying a false trail through the dew), and looks by reading the footprints
// still there (the more the person wins, the more often), or the giggle, else the nearest places he has not looked in.
//
// The clearing is drawn in code (house/clearing.js) and seen as Sid's world is seen; the two Sids are the same puppet
// (puppet.js). (Its first home was the inside of Gratitud's house, November 2026; its names keep `house`.)
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch, watchEffect } from 'vue';
import { createPuppet, SID_TALL } from '../puppet.js';
import { createShroom } from './shroom.js';
import { BOUNDS, ENTRY, ROOM, DEW, SPOTS, beginFrame, createSpots, drawAir, drawPrints, drawGround, drawThings, obstacles, onDew, scatterDew, setLayout, setTheme, spotAt } from './clearing.js';
import { play, vibrate } from '../../composables/useSound.js';
import { menuOpen } from '../../composables/menuOpen.js';
import PlayerHead from './PlayerHead.vue';
import labIcon from '../../assets/icon/Lab.svg';
import { startHouseVisit } from '../../analytics.js';

// (the world it is played in, by its card: the clearing takes its colours, and alone one plays against its being. Null:
// Vipassana, whose being is Sad; docs/plan-sid-progresivo.md)
const props = defineProps({ world: { type: String, default: null } });
const emit = defineEmits(['close', 'played']);
const vm = getCurrentInstance().proxy;
const t = (es, en) => (vm.$i18n.locale === 'en' ? en : es);

// Two people play Sid and Sad; alone, one is Sid against the being of the world: in Hogar Sporá, who is every plant and
// mushroom, as one of its pink mushrooms (shroom.js)
const SID = { es: 'Sid', en: 'Sid', ink: '#102A34', white: '#FBF4E4' }, SAD = { es: 'Sad', en: 'Sad', ink: '#4E2F7A', white: '#E9DDFB' };
const BEINGS = { hogar: { es: 'Sporá', en: 'Sporá', kind: 'shroom' } };
const being = BEINGS[props.world] ?? SAD;
const PLAYERS = reactive([SID, SAD]);
const HIDE_TIME = 20, SEEK_TIME = 60, SAFETY = 40, LOOK = 0.75, ROUNDS = 2;
const QUICK = { looks: 2, time: 12 };     // found this soon (in looks, or in seconds of looking): a dance and a caught one
const PRINT_FADE = 14, PRINT_STEP = 105, SLOPPY = 5, DUST = 6;
const GIGGLE = { near: 450, odds: 0.6, rest: 5 };
// (reads: how often a look of the machine follows the footprints, moved by `edge` up to `lead` either way as the person
// wins or loses against it; trick: how often, hiding, it lays a false trail through the dew)
const MACHINE = { who: 1, hide: 2.4, think: [0.4, 1.2], reads: 0.2, lead: [0.1, 0.6], step: 0.12, cone: 0.5, hear: 0.6, near: 3, trick: 0.5 };
const nameOf = (i) => t(PLAYERS[i].es, PLAYERS[i].en);

const game = reactive({
    phase: 'intro',     // intro, cover (the seeker looks away), hide, machineHide, pass (the phone is passed), count, seek, found, result
    turn: 0, clock: 0, count: 3, busy: false, hidden: null, starter: 0, mode: 'friend', ready: false, heard: false,
    looks: 0, safety: false, giggleAt: -99,
    score: [{ looks: 0, time: 0, turns: [] }, { looks: 0, time: 0, turns: [] }],
});
const hider = computed(() => (game.starter + game.turn) % 2);
const seeker = computed(() => 1 - hider.value);
const isMachine = (i) => game.mode === 'machine' && i === MACHINE.who;
// how the person has fared against the machine in this visit to the house: one up for each game the person found best,
// one down for each the machine did; the machine reads the footprints more the more the person wins
let edge = 0;
const reads = () => Math.max(MACHINE.lead[0], Math.min(MACHINE.lead[1], MACHINE.reads + edge * MACHINE.step));
const lastTurn = computed(() => game.turn === ROUNDS * 2 - 1);
const looksText = (n) => (n === 1 ? t('1 mirada', '1 look') : t(`${n} miradas`, `${n} looks`));
// who found best: fewer looks in all, then less time
const best = computed(() => {
    const [a, b] = game.score;
    if (a.looks !== b.looks) return a.looks < b.looks ? 0 : 1;
    if (Math.abs(a.time - b.time) > 0.05) return a.time < b.time ? 0 : 1;
    return null;
});
// what the line at the bottom says, in few words
const hintText = computed(() => {
    const me = game.mode === 'machine';
    if (game.phase === 'hide') return me && isMachine(seeker.value) ? t(`Escondete de ${nameOf(seeker.value)}`, `Hide from ${nameOf(seeker.value)}`) : t('Escondete', 'Hide');
    if (game.phase === 'found') {
        const turn = game.score[seeker.value].turns.at(-1);
        if (!turn) return '';
        if (turn.out) return t('Salió solo', 'He came out');
        return me && isMachine(seeker.value) ? t('Te encontró', 'Found you') : t('¡Encontrado!', 'Found!');
    }
    return me && isMachine(seeker.value) ? t(`${nameOf(seeker.value)} te busca`, `${nameOf(seeker.value)} is looking`) : t(`Buscá a ${nameOf(hider.value)}`, `Find ${nameOf(hider.value)}`);
});

// (a little quicker than in the world: the house is a game against the clock)
const WALK = { pace: 630, trot: 900 };
const puppetOf = (p) => (p.kind === 'shroom' ? createShroom({ x: ENTRY.from.x, d: ENTRY.from.d }) : createPuppet({ ink: p.ink, white: p.white, x: ENTRY.from.x, d: ENTRY.from.d, ...WALK }));
const puppets = PLAYERS.map(puppetOf);
setTheme(props.world);
const inRoom = [false, false];
const entering = [false, false];
let spots = createSpots();
let blocking = obstacles();
// the footprints of the one hiding: { x, d, a, side, strength, alpha }, how far he has walked since the last one, and
// how wet his feet still are (steps)
let prints = [], walked = 0, lastAt = null, foot = 1, dust = DUST;

// The story of this visit to the house, for the analytics (analytics.js, startHouseVisit)
let stats = null;

// Timers that die with the game: cleared on leaving the house and at every turn. They run on the game's own time
// (`played`, moved by the loop), not the clock's, so they stop with it while the header's menu is open
let played = 0;
let timers = [];
function later(fn, ms) { timers.push({ at: played + ms / 1000, fn }); }
const clearTimers = () => { timers = []; };
function runTimers() {
    const due = timers.filter((q) => q.at <= played);
    if (!due.length) return;
    timers = timers.filter((q) => q.at > played);
    for (const q of due) q.fn();
}

// --- The camera: the whole room on the screen ---
const canvas = ref(null);
const view = { w: 1, h: 1, k: 1, dpr: 1, W: 1, H: 1, ground: 0, margin: 80 };
// A real perspective, so the floor and what stands on it are seen from the same eye: a thing `d - CAM_D` into the
// clearing is drawn at `scaleAt(d)` of its size (1 at the front, BACK at the back of the clearing), and the floor there
// is that much nearer the horizon (`eye`: how far under the horizon the front of the floor is, in px at scale 1), so
// the floor flattens into the distance as things grow smaller, and a shape lying on it flattens with it
const BACK = 0.62;
let CAM_D = 0, SPAN = 1, Z = 1;
const cam = {
    x0: 0, cam: 0, perDepth: 1, far: 0, eye: 1,
    scaleAt: (d) => Z / (Z + Math.max(-Z * 0.9, d - CAM_D)),
    groundAt: (d) => view.ground - cam.eye * (1 - cam.scaleAt(d)),
};
// the room's shape for this screen: long on a phone held upright, wide on a computer or a phone on its side
const shapeFor = () => (view.w > view.h * 1.05 ? 'wide' : 'tall');
function reshape() {
    if (!setLayout(shapeFor())) return;
    blocking = obstacles(); spots = createSpots();
    fit();
}
function resize() {
    const el = canvas.value;
    if (!el) return;
    view.dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = el.clientWidth; view.h = el.clientHeight;
    el.width = view.w * view.dpr; el.height = view.h * view.dpr;
    // (it changes shape only before anyone has hidden: never while someone is hidden in it)
    if (['intro', 'cover'].includes(game.phase)) reshape();
    fit();
}
function fit() {
    CAM_D = ROOM.d0 - 150; SPAN = ROOM.d1 - CAM_D; Z = SPAN * BACK / (1 - BACK); cam.far = CAM_D + Z * 6;
    const touch = matchMedia('(pointer: coarse)').matches;
    // as big as Sid is in the world, unless the room would not fit: across (with a little room at its sides) or down
    const wallTop = (ROOM.wall + 70) * cam.scaleAt(ROOM.d1);
    const kWorld = 0.48 * Math.min((touch ? view.h * 0.55 : view.h * 0.62) / SID_TALL, view.w * 0.9 / 420);
    // (on a phone its side walls touch the screen's edges, the strip under the front past them; on a computer it is framed)
    // (on a computer it is framed by Belleza's big trees at both edges, clearing.js: the clearing lies between them)
    view.margin = touch ? 0 : (ROOM.x1 - ROOM.x0) * 0.7;
    const kWide = view.w / ((ROOM.x1 - ROOM.x0 + view.margin) * cam.scaleAt(ROOM.d0));
    const kTall = view.h * 0.8 / (0.62 * SPAN + wallTop);
    view.k = Math.min(kWorld, kWide, kTall);
    view.W = view.w / view.k; view.H = view.h / view.k;
    // how far back the floor goes up the screen: the room fills what is left under the header and over the line at the
    // bottom (on a tall phone the camera looks from higher up)
    const top = 92 / view.k, bottom = 70 / view.k;
    // (the floor from the front to the back of the clearing, as tall as before at most: its slope at the front is
    // eye / Z, kept between the old bounds, and at the back BACK² of it)
    const floorH = Math.max(0.55, Math.min(1.05, (view.H - top - bottom - wallTop) / SPAN)) * SPAN;
    cam.eye = floorH / (1 - BACK);
    cam.perDepth = cam.eye / Z * 0.6;          // (an average slope, for the puppets' feet)
    const total = floorH + wallTop;
    view.ground = top + Math.max(0, (view.H - top - bottom - total) / 2) + total;
    cam.x0 = view.W / 2;
}

// --- The game ---
const dist = (a, b) => Math.hypot(a.x - b.x, a.d - b.d);
function startTurn() {
    clearTimers();
    reshape();
    spots = createSpots();
    scatterDew();
    prints = []; walked = 0; lastAt = null; dust = DUST;
    Object.assign(game, { hidden: null, clock: 0, busy: false, looks: 0, safety: false, heard: false, giggleAt: -99 });
    inRoom[0] = inRoom[1] = false;
    for (const p of puppets) { p.place(ENTRY.from.x, ENTRY.from.d, 0); p.state.hidden = false; p.state.show = 1; p.state.hurry = false; p.lookAt(null); p.faceTo(null); }
}
function begin(mode = game.mode) {
    game.mode = mode;
    const other = mode === 'machine' ? being : SAD;
    if ((PLAYERS[1].kind ?? '') !== (other.kind ?? '')) puppets[1] = puppetOf(other);
    PLAYERS[1] = other;
    stats?.started(mode);
    game.turn = 0;
    game.score = [{ looks: 0, time: 0, turns: [] }, { looks: 0, time: 0, turns: [] }];
    toHiding();
}
// the turn's hiding: the seeker looks away (with a friend), or the machine hides while the screen is covered
function toHiding() {
    startTurn();
    if (isMachine(hider.value)) machineHides();
    else if (game.mode === 'machine') startHiding();
    else game.phase = 'cover';
}
function comeIn(i) {
    const p = puppets[i];
    p.place(ENTRY.from.x, ENTRY.from.d, 0);
    inRoom[i] = true; entering[i] = true;
    p.walkTo(ENTRY.to.x, ENTRY.to.d, () => { entering[i] = false; });
}
function startHiding() {
    game.phase = 'hide';
    comeIn(hider.value);
    play('flip');
}
// a step while he hides, one foot then the other: on the dew his feet get wet; while they are, each step leaves a
// print, fainter each time
function track(p) {
    const s = p.state;
    // (hopping: a round print where it lands)
    if (p.kind === 'shroom') {
        if (!s.landed) return;
        s.landed = false;
        if (s.x < ROOM.x0 + 30) return;
        if (onDew(s.x, s.d)) { dust = DUST; return; }
        if (dust <= 0) return;
        prints.push({ x: s.x, d: s.d, a: s.heading, side: 1, round: true, strength: dust / DUST, alpha: dust / DUST });
        dust -= 1.5;
        return;
    }
    if (lastAt) walked += Math.hypot(s.x - lastAt.x, s.d - lastAt.d);
    lastAt = { x: s.x, d: s.d };
    if (walked < PRINT_STEP || s.x < ROOM.x0 + 30) return;
    walked = 0; foot = -foot;
    const a = s.heading, x = s.x - Math.sin(a) * 18 * foot, d = s.d + Math.cos(a) * 18 * foot;
    if (onDew(x, d)) { dust = DUST; return; }
    if (dust <= 0) return;
    prints.push({ x, d, a, side: foot, strength: dust / DUST, alpha: dust / DUST });
    dust -= 1;
}
// into a hiding place: he walks there, opens it, goes in (in a hurry, a foot shows)
// (game.busy: 'walk' while he goes there, when a new touch still changes his mind; 'act' once he opens it)
function hideIn(sp) {
    const p = puppets[hider.value];
    game.busy = 'walk';
    p.state.hurry = game.clock > HIDE_TIME - 6;
    p.walkTo(sp.spot.x, sp.spot.d, () => {
        game.busy = 'act';
        p.faceTo(Math.PI / 2);
        sp.openTo = 1;
        p.reachFor({ x: sp.x, y: -sp.h * 0.4 }, 0.5);
        later(() => {
            p.hide(() => {
                game.hidden = sp.id;
                sp.openTo = 0; sp.shake = 0.4;
                if (game.clock > HIDE_TIME - SLOPPY) sp.sloppy = true;
                // (in: a note that sinks under a soft "shh", as Honestidad's voices go quiet; `release`, going up, is a look)
                play('quiet');
                later(() => {
                    if (game.phase !== 'hide') return;
                    inRoom[hider.value] = false;
                    // (the machine does not peek: it comes in and counts at once)
                    if (isMachine(seeker.value)) startCount(); else game.phase = 'pass';
                }, 900);
            });
        }, 420);
    });
}
// (time up while hiding: he runs into the nearest thing)
function hideNow() {
    const p = puppets[hider.value];
    hideIn([...spots].sort((a, b) => dist(a.spot, p.state) - dist(b.spot, p.state))[0]);
}
// The machine hides: really walking (all at once, unseen, while the screen is covered), by up to two other places
// first, so its footprints lead to more than one, and into a place at random
function machineHides() {
    game.phase = 'machineHide'; game.ready = false;
    play('flip');
    const p = puppets[hider.value], order = [...spots].sort(() => Math.random() - 0.5);
    const real = order[0], patches = DEW.filter((q) => !q.mat);
    let steps = [...order.slice(1, 1 + Math.floor(Math.random() * 3)), real];
    // now and then a false trail, as a person lays one: through a patch of dew, then on with wet feet towards a place
    // it will not hide in (the nearest to the patch) and from there, clean, to the real one
    if (patches.length && Math.random() < MACHINE.trick) {
        const q = patches[Math.floor(Math.random() * patches.length)];
        const decoy = order.slice(1).sort((a, b) => dist(a.spot, q) - dist(b.spot, q))[0];
        steps = [{ spot: { x: q.x, d: q.d }, pass: true }, decoy, real];
    }
    let entered = false, gone = false, stand = 0, time = 0;
    p.place(ENTRY.from.x, ENTRY.from.d, 0);
    p.walkTo(ENTRY.to.x, ENTRY.to.d, () => { entered = true; });
    const next = () => {
        const sp = steps.shift();
        p.faceTo(null);
        p.walkTo(sp.spot.x, sp.spot.d, () => {
            p.faceTo(Math.PI / 2);
            if (sp === real) p.hide(() => { gone = true; });
            else stand = sp.pass ? 0 : 0.6;
        });
    };
    const dt = 1 / 30;
    for (; time < HIDE_TIME && !gone; time += dt) {
        p.update(dt, time * 1000, { obstacles: blocking, bounds: entered ? BOUNDS : null });
        if (entered) track(p);
        if (entered && !p.state.target && !p.state.action && steps.length) { if (stand > 0) stand -= dt; else next(); }
    }
    game.hidden = real.id;
    // (in a hurry, if it took him long: a foot shows)
    if (time > HIDE_TIME - SLOPPY) real.sloppy = true;
    p.state.hidden = true; p.state.show = 0;
    later(() => { if (game.phase === 'machineHide') { game.ready = true; play('quiet'); } }, MACHINE.hide * 1000);
}
function startCount() {
    game.phase = 'count'; game.count = 3; game.busy = false; game.clock = 0;
    inRoom[hider.value] = false;
    puppets[hider.value].state.hidden = true; puppets[hider.value].state.show = 0;
    comeIn(seeker.value);
    // (3, 2, 1: one more note of the chord each, climbing as Encender's charge does, and on the go the chord strummed)
    play('kindle', { step: 0 });
    const tick = () => {
        if (game.phase !== 'count') return;
        game.count -= 1;
        if (game.count > 0) { play('kindle', { step: (3 - game.count) / 4 }); later(tick, 800); }
        else {
            play('star'); game.phase = 'seek'; game.clock = 0;
            if (isMachine(seeker.value)) later(machineSeek, 500);
        }
    };
    later(tick, 800);
}
// The machine looks for him: where it heard him, or (now and then, MACHINE.reads) where the footprints it can still see lead (a place they
// reach), else one of the nearest it has not looked in
function machineSeek() {
    if (game.phase !== 'seek' || game.busy) return;
    const p = puppets[seeker.value], left = spots.filter((s) => !s.seen);
    let sp = game.heard ? spots.find((s) => s.id === game.hidden) : null;
    if (!sp && Math.random() < reads()) {
        const seen = prints.filter((q) => q.alpha > 0.08);
        const led = left.filter((s) => seen.some((q) => dist(q, s.spot) < 220));
        if (led.length) sp = led.sort((a, b) => dist(a.spot, p.state) - dist(b.spot, p.state))[0];
        // (the trail ends before the place, his feet clean: as a person would, it goes on the way the last prints point)
        else if (seen.length) {
            const q = seen[seen.length - 1], off = (s) => Math.abs(Math.atan2(Math.sin(Math.atan2(s.spot.d - q.d, s.spot.x - q.x) - q.a), Math.cos(Math.atan2(s.spot.d - q.d, s.spot.x - q.x) - q.a)));
            const ahead = left.filter((s) => off(s) < MACHINE.cone).sort((a, b) => off(a) - off(b));
            if (ahead.length) sp = ahead[0];
        }
    }
    if (!sp) {
        const near = left.sort((a, b) => dist(a.spot, p.state) - dist(b.spot, p.state)).slice(0, MACHINE.near);
        sp = near[Math.floor(Math.random() * near.length)];
    }
    if (sp) lookIn(sp, () => later(machineSeek, (MACHINE.think[0] + Math.random() * (MACHINE.think[1] - MACHINE.think[0])) * 1000));
}
function lookIn(sp, then = null) {
    const p = puppets[seeker.value];
    game.busy = 'walk';
    // (no sound at the touch: it lights up and he walks there; what sounds is what he finds, so the giggle is heard)
    sp.lit = 1;
    p.walkTo(sp.spot.x, sp.spot.d, () => {
        if (game.phase !== 'seek') return;
        game.busy = 'act';
        game.looks += 1;
        p.faceTo(Math.PI / 2);
        p.reachFor({ x: sp.x, y: -sp.h * 0.4 }, LOOK);
        sp.openTo = 1;
        later(() => {
            if (game.phase !== 'seek') return;
            if (sp.id === game.hidden) { found(sp, false); return; }
            sp.seen = true;
            play('miss');
            later(() => { sp.openTo = 0; game.busy = false; then?.(); }, 350);
        }, LOOK * 1000);
    });
}
function found(sp, out) {
    const s = seeker.value, h = hider.value;
    const looks = out ? SPOTS.length + 1 : game.looks, time = out ? SEEK_TIME : game.clock;
    const sc = game.score[s];
    sc.looks += looks; sc.time += time; sc.turns.push({ looks, time, out });
    stats?.turn({ seeker: isMachine(s) ? 'machine' : 'person', looks, seconds: time, out, fast: !out && (looks <= QUICK.looks || time <= QUICK.time), turn: game.turn + 1 });
    game.phase = 'found';
    sp.openTo = 1; sp.sloppy = null;
    // he comes out beside his place, on the side away from the one looking (if the room has room there)
    const ps = puppets[s], ph = puppets[h];
    const way = ps.state.x < sp.spot.x ? 1 : -1, at = (w) => sp.spot.x + w * 260;
    const ex = at(way) > BOUNDS.x0 && at(way) < BOUNDS.x1 ? at(way) : at(-way);
    ph.place(ex, sp.spot.d + 30, -Math.PI / 2);
    inRoom[h] = true;
    // (Sporá, found, plays a common mushroom a moment, then jumps: what follows waits for it)
    const wait = ph.kind === 'shroom' && !out ? ph.freeze * 1000 : 0;
    ph.emerge(wait > 0);
    const quick = !out && (looks <= QUICK.looks || time <= QUICK.time);
    if (!quick && !wait) later(() => ph.hop(0.8), 350);
    // found, the chord, rising (`pick`); come out by himself, not found, the chord falling softly (`unravel`)
    play(out ? 'unravel' : 'pick');
    if (out) later(() => ph.wave(), 1100);
    // found at once (QUICK): the one who found him dances a little and he, caught, scratches his neck with his head down
    else if (quick) { vibrate?.(30); later(() => { ps.dance(2.6); ph.sheepish(2.4); play('caught'); later(() => play('dance'), 900); }, 400 + wait); }
    else { vibrate?.(30); later(() => { ps.cheer(1.6); ph.cheer(1.2); }, 400 + wait); }
    later(() => { sp.openTo = 0; }, 900);
    ps.faceTo(null); ph.faceTo(null);
    later(() => {
        if (game.phase !== 'found') return;
        if (lastTurn.value) { finish(); return; }
        game.turn += 1;
        toHiding();
    }, 3200 + wait);
}
function finish() {
    game.phase = 'result';
    if (game.mode === 'machine' && best.value != null) edge = Math.max(-1, Math.min(3, edge + (best.value === MACHINE.who ? -1 : 1)));
    stats?.finished({ looksSid: game.score[0].looks, looksSad: game.score[1].looks, best: best.value == null ? 'tie' : best.value === 0 ? 'sid' : 'sad' });
    play('converge');
    emit('played');
    // both in the room, together: both celebrate (the one who found best a little more)
    puppets.forEach((p, i) => {
        inRoom[i] = true; p.state.hidden = false; p.state.show = 1;
        p.walkTo(-170 + i * 340, 1150, () => { p.faceTo(null); p.cheer(best.value === i ? 2.4 : 1.6); later(() => p.hop(best.value === i ? 1 : 0.7), 600); });
    });
}
function again() {
    game.starter = 1 - game.starter;
    begin();
}

// --- Touches ---
function pointerTo(e) {
    const r = canvas.value.getBoundingClientRect();
    return { x: (e.clientX - r.left) / view.k, y: (e.clientY - r.top) / view.k };
}
function floorAt(p) {
    const sc = Math.max(0.05, 1 - (view.ground - p.y) / cam.eye), d = CAM_D + Z * (1 / sc - 1);
    return { x: cam.cam + (p.x - cam.x0) / cam.scaleAt(d), d };
}
// who may move now (the one hiding while he hides, the one seeking while he seeks; never the machine), or null
function player() {
    const who = game.phase === 'hide' ? hider.value : game.phase === 'seek' ? seeker.value : null;
    // (the last touch counts: while he walks somewhere, a new one sends him to the new place; once he is opening or
    // looking in a thing, he finishes)
    if (menuOpen.value || who == null || isMachine(who) || game.busy === 'act' || entering[who]) return null;
    // (time up while hiding: he is on his way to the place he chose, or running into the nearest; no touch changes it)
    if (game.phase === 'hide' && game.clock >= HIDE_TIME) return null;
    return who;
}
// a hiding place chosen: he hides in it, or looks in it (one already looked in only answers with a muted drop)
function choose(sp) {
    if (game.phase === 'hide') hideIn(sp);
    else if (!sp.seen) lookIn(sp);
    else { sp.lit = 0.6; play('miss'); }
}
function onDown(e) {
    keyed = false;
    const who = player();
    if (who == null) return;
    const p = pointerTo(e), sp = spotAt(spots, p);
    if (sp) { choose(sp); return; }
    const at = floorAt(p);
    if (at.d > ROOM.d0 && at.d < ROOM.d1) game.busy = false;
    if (at.d > ROOM.d0 && at.d < ROOM.d1) puppets[who].walkTo(Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, at.x)), Math.max(BOUNDS.d0, Math.min(BOUNDS.d1, at.d)));
}

// --- The keys (on a computer): as in Sid's world, the arrows or WASD walk him over the floor (up goes towards the back
// of the room), and the space bar or Enter hides him in, or looks in, the hiding place nearest him (the one that glows
// softly while he is walked with the keys, `nearSpot`); between turns the screen's button has the focus, so Enter or
// the space bar presses it, and Escape goes back to the world ---
const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
const keys = { left: false, right: false, up: false, down: false };
let keyed = false;                // (moved with the keys last: the nearest place glows)
const KEY_AHEAD = 160;
function nearSpot() {
    const who = game.phase === 'hide' ? hider.value : seeker.value, p = puppets[who].state;
    // (however far: as a touch on it, he walks there)
    return [...spots].sort((a, b) => dist(a.spot, p) - dist(b.spot, p))[0] ?? null;
}
function onKey(e) {
    if (e.type === 'keydown' && e.key === 'Escape') { emit('close'); return; }
    // (between turns the keys are the buttons')
    if (covered.value) return;
    const key = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (key) { e.preventDefault(); keys[key] = e.type === 'keydown'; if (keys[key]) keyed = true; return; }
    if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (e.type !== 'keydown' || e.repeat || player() == null) return;
        keyed = true;
        const sp = nearSpot();
        if (sp) choose(sp);
    }
}
// each frame, while the keys are held, he walks a little ahead the way they point
function walkKeys() {
    const dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dd = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
    if (!dx && !dd) return;
    const who = player();
    if (who == null) return;
    const p = puppets[who], k = KEY_AHEAD / Math.hypot(dx, dd);
    game.busy = false;
    p.walkTo(Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, p.state.x + dx * k)), Math.max(BOUNDS.d0, Math.min(BOUNDS.d1, p.state.d + dd * k)));
}

// --- The loop ---
let raf = 0, last = 0;
function update(dt, now) {
    walkKeys();
    // (walked with the keys: the place the space bar would choose glows softly)
    if (keyed && player() != null) { const sp = nearSpot(); if (sp) sp.lit = Math.max(sp.lit, 0.35); }
    if (game.phase === 'hide' && !game.hidden) {
        game.clock += dt;
        if (game.clock >= HIDE_TIME && !game.busy) hideNow();
        if (!entering[hider.value]) track(puppets[hider.value]);
    }
    if (game.phase === 'seek') {
        game.clock += dt;
        const sp = spots.find((s) => s.id === game.hidden), p = puppets[seeker.value];
        // passing near him, now and then he cannot help a giggle: his place trembles a little
        if (sp && dist(p.state, sp.spot) < GIGGLE.near && game.clock - game.giggleAt > GIGGLE.rest) {
            game.giggleAt = game.clock;
            if (Math.random() < GIGGLE.odds) { sp.shake = 0.35; sp.peekT = 0.9; play('giggle'); if (isMachine(seeker.value) && Math.random() < MACHINE.hear) game.heard = true; }
        }
        if (sp && !game.safety && game.clock >= SAFETY) { game.safety = true; sp.shake = 0.8; sp.peekT = 1.4; play('giggle'); if (isMachine(seeker.value)) game.heard = true; }
        if (sp && game.clock >= SEEK_TIME) found(sp, true);
    }
    // the footprints fade once he is looking (read them quickly)
    const fade = game.phase === 'seek' ? Math.max(0, 1 - game.clock / PRINT_FADE) : ['hide', 'count'].includes(game.phase) ? 1 : 0;
    for (const q of prints) q.alpha = q.strength * fade;
    for (const sp of spots) {
        sp.open += (sp.openTo - sp.open) * Math.min(1, dt * 9);
        sp.shake = Math.max(0, sp.shake - dt);
        sp.lit = Math.max(0, sp.lit - dt * 1.5);
        // (peeking: a tremble first, then out, a look, and quickly in)
        sp.peekT = Math.max(0, sp.peekT - dt);
        sp.peek += ((sp.peekT > 0.12 && sp.shake < 0.2 ? 1 : 0) - sp.peek) * Math.min(1, dt * 13);
    }
    puppets.forEach((p, i) => { if (inRoom[i]) p.update(dt, now, { obstacles: blocking, bounds: entering[i] ? null : BOUNDS }); });
    if (game.phase === 'found' || game.phase === 'result') puppets.forEach((p, i) => { const o = puppets[1 - i]; p.lookAt({ x: o.state.x, y: -420 }); });
    // (the room is all on the screen; were it not, the camera would follow whoever plays)
    const active = [0, 1].filter((i) => inRoom[i]);
    if (active.length) {
        const x = active.reduce((a, i) => a + puppets[i].state.x, 0) / active.length;
        // (the frame round it, view.margin, is not room to move into: with all of it on the screen the camera stays in the middle)
        const most = Math.max(0, (ROOM.x1 - ROOM.x0) / 2 * cam.scaleAt(ROOM.d0) - view.W / 2) / cam.scaleAt(ROOM.d0);
        cam.cam += (Math.max(-most, Math.min(most, x)) - cam.cam) * Math.min(1, dt * 2.2);
    }
}
function draw(now) {
    const el = canvas.value, c = el.getContext('2d'), k = view.k * view.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, el.width, el.height);
    c.setTransform(k, 0, 0, k, 0, 0);
    beginFrame();
    const tt = now / 1000;
    drawGround(c, cam, view, tt);
    drawPrints(c, cam, prints, tt);
    const order = puppets.map((p, i) => ({ p, i })).filter(({ i }) => inRoom[i]);
    drawThings(c, cam, spots, tt, (d0, d1) => {
        for (const { p } of order) if (p.state.d >= d0 && p.state.d < d1) p.draw(c, cam);
    }, PLAYERS[hider.value]);
    drawAir(c, cam, tt);
}
function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // with the header's menu open the game pauses: its clock, its timers and the Sids stop (the room is still drawn)
    if (!menuOpen.value) {
        played += dt;
        runTimers();
        update(dt, now);
    }
    draw(now);
}

onMounted(() => {
    // (to look at from the console, and for the tests)
    if (typeof window !== 'undefined') window.__house = { game, prints: () => prints, puppets, spots: () => spots, view, cam, begin, hideIn: (id) => hideIn(spots.find((s) => s.id === id)), lookIn: (id) => lookIn(spots.find((s) => s.id === id)), MACHINE, dew: () => DEW, edge: (n) => { if (n != null) edge = n; return edge; },
        // (for simulated games: the game's time moved on by so many seconds at once, nothing drawn)
        run: (seconds) => { for (let i = 0; i < seconds * 30; i++) { played += 1 / 30; runTimers(); update(1 / 30, played * 1000); } } };
    resize();
    stats = startHouseVisit({ from: new URLSearchParams(window.location.search).has('escondidas') ? 'direct' : 'world', world: props.world ?? 'vipassana', touch: matchMedia('(pointer: coarse)').matches, layout: shapeFor() });
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    startTurn();
    raf = requestAnimationFrame(loop);
    // (the house opens on its first screen: its first button has the focus, as between turns)
    setTimeout(focusButton, 400);
});
// over the navy veil between turns the header's icons go cream, as over the open menu (`body.house-veil`)
const COVERED = ['intro', 'cover', 'pass', 'machineHide', 'result'];
const covered = computed(() => COVERED.includes(game.phase));
// (how often the menu was opened during a game: the pause)
watch(menuOpen, (open) => { if (open) stats?.paused(); });
// between turns the screen's first button takes the focus, so Enter or the space bar presses it (and the keys held for
// walking are let go, so he does not walk on by himself in the next turn)
const focusButton = () => nextTick(() => document.querySelector('.house .cover button:not(:disabled)')?.focus({ preventScroll: true }));
watch(() => [covered.value, game.phase, game.ready], ([on]) => {
    for (const k in keys) keys[k] = false;
    if (on) focusButton();
});
watchEffect(() => document.body.classList.toggle('house-veil', covered.value));
// (the clearing is night: the header's icons in cream over it too)
onMounted(() => document.body.classList.add('house-night'));
onBeforeUnmount(() => {
    stats?.finish();
    document.body.classList.remove('house-veil', 'house-night');
    clearTimers();
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
});
</script>

<template>
    <div class="house" @contextmenu.prevent>
        <canvas ref="canvas" @pointerdown="onDown"></canvas>

        <!-- at the bottom, with no words: who plays, and the time to hide or the looks so far, one dot each (the words
             are only for screen readers) -->
        <Transition name="fade">
            <div v-if="['hide', 'seek', 'found'].includes(game.phase)" class="line glass" role="status" :aria-label="hintText">
                <PlayerHead class="who" :player="PLAYERS[game.phase === 'hide' ? hider : seeker]" />
                <span class="say" aria-hidden="true">{{ hintText }}</span>
                <span v-if="game.phase === 'hide'" class="time">{{ Math.max(0, Math.ceil(HIDE_TIME - game.clock)) }}</span>
                <span v-else class="eyes" :aria-label="looksText(game.looks)">
                    <span v-for="n in SPOTS.length" :key="n" :class="{ on: n <= game.looks }"></span>
                </span>
            </div>
        </Transition>
        <Transition name="fade">
            <div v-if="game.phase === 'count'" :key="game.count" class="count">{{ game.count }}</div>
        </Transition>

        <!-- between the turns: over everything, so nothing of the room shows while the phone is passed -->
        <Transition name="fade">
            <div v-if="covered" class="cover" :class="{ see: game.phase === 'intro' || game.phase === 'result' }">
                <div class="card">
                    <!-- few words: the game's name, the end's, a word on a button, and between turns whose turn it is under their heads -->
                    <template v-if="game.phase === 'intro'">
                        <h2>{{ t('¿Dónde estás?', 'Where are you?') }}</h2>
                        <!-- two people on one phone, or you alone with the being of the world -->
                        <div class="modes">
                            <button class="mode glass" :aria-label="t('Con un amigo', 'With a friend')" :title="t('Con un amigo', 'With a friend')" @click="begin('friend')">
                                <span class="faces"><PlayerHead v-for="(p, i) in [SID, SAD]" :key="i" class="who big" :player="p" /></span>
                                <span class="how">{{ t('De a dos', 'Two players') }}</span>
                            </button>
                            <button class="mode glass" :aria-label="t('Con la máquina', 'With the machine')" :title="t('Con la máquina', 'With the machine')" @click="begin('machine')">
                                <span class="faces"><PlayerHead v-for="(p, i) in [SID, being]" :key="i" class="who big" :player="p" /></span>
                                <span class="how">{{ t(`Con ${being.es}`, `With ${being.en}`) }}</span>
                            </button>
                        </div>
                    </template>
                    <!-- (with a friend) the one hiding, big, and the one seeking with his eyes shut: no peeking -->
                    <template v-else-if="game.phase === 'cover'">
                        <div class="heads" aria-hidden="true">
                            <PlayerHead class="who huge" :player="PLAYERS[hider]" />
                            <PlayerHead class="who small" closed :player="PLAYERS[seeker]" />
                        </div>
                        <p>{{ t(`Le toca esconderse a ${nameOf(hider)}.`, `${nameOf(hider)}'s turn to hide.`) }}</p>
                        <p class="soft">{{ t(`${nameOf(seeker)}, no mires.`, `${nameOf(seeker)}, don't look.`) }}</p>
                        <button class="go glass" @click="startHiding">{{ t('Listo', 'Ready') }}</button>
                    </template>
                    <!-- (with the machine) Sad hiding, a breathing row of dots while he does -->
                    <template v-else-if="game.phase === 'machineHide'">
                        <div class="heads" aria-hidden="true">
                            <PlayerHead class="who huge" :player="PLAYERS[hider]" />
                        </div>
                        <p class="dots" :class="{ done: game.ready }" aria-hidden="true"><span></span><span></span><span></span></p>
                        <p>{{ game.ready ? t(`${nameOf(hider)} ya se escondió.`, `${nameOf(hider)} has hidden.`) : t(`${nameOf(hider)} se está escondiendo…`, `${nameOf(hider)} is hiding…`) }}</p>
                        <p class="soft">{{ t('Te toca buscar.', 'Your turn to seek.') }}</p>
                        <button class="go glass" :disabled="!game.ready" :class="{ waiting: !game.ready }" @click="startCount">{{ t('A buscar', 'Go seek') }}</button>
                    </template>
                    <!-- (with a friend) the phone goes from the one who hid to the one who seeks -->
                    <template v-else-if="game.phase === 'pass'">
                        <div class="heads" aria-hidden="true">
                            <PlayerHead class="who small" :player="PLAYERS[hider]" />
                            <span class="pass"><span></span><span></span><span></span></span>
                            <PlayerHead class="who huge" :player="PLAYERS[seeker]" />
                        </div>
                        <p>{{ t(`Le toca buscar a ${nameOf(seeker)}.`, `${nameOf(seeker)}'s turn to seek.`) }}</p>
                        <p class="soft">{{ t(`Pasale el teléfono.`, `Pass the phone.`) }}</p>
                        <button class="go glass" @click="startCount">{{ t('A buscar', 'Go seek') }}</button>
                    </template>
                    <!-- the end: each with his looks in all; who found best glows -->
                    <template v-else-if="game.phase === 'result'">
                        <h2>{{ t('¡Bien jugado!', 'Well played!') }}</h2>
                        <div class="scores">
                            <p v-for="(p, i) in PLAYERS" :key="i" class="score" :class="{ best: best === i, other: best != null && best !== i }" :aria-label="`${nameOf(i)}: ${looksText(game.score[i].looks)}`">
                                <PlayerHead class="who big" :player="p" /><span>{{ game.score[i].looks }}</span>
                            </p>
                        </div>
                        <div class="buttons">
                            <button class="go glass" @click="again">{{ t('Otra vez', 'Again') }}</button>
                            <button class="back" :aria-label="t('Volver al mundo', 'Back to the world')" :title="t('Volver al mundo', 'Back to the world')" @click="emit('close')"><img :src="labIcon" alt=""></button>
                        </div>
                    </template>
                </div>
            </div>
        </Transition>
    </div>
</template>

<style scoped>
.house {
    position: fixed;
    inset: 0;
    z-index: 10;                  /* (over the world, under the app's header: z-index 11) */
    background: #0B1A2E;
    color: #102A34;
    font-family: Nunito, sans-serif;
    -webkit-user-select: none;
    user-select: none;
    -webkit-touch-callout: none;
    touch-action: none;
}
canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.who { height: 30px; margin-right: 8px; }
.who.big { height: 76px; margin: 0; }
/* the line at the bottom: who plays, and the time to hide or the looks so far, one dot each */
.line {
    position: absolute;
    bottom: calc(18px + env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 18px;
    border-radius: 999px;
    /* the app's frosted glass with the navy veil of its menu, so the two read as one over the room */
    background-color: rgba(20, 50, 70, 0.68);
    color: #F7F8F1;
    white-space: nowrap;
    pointer-events: none;
}
.line .time { font-family: Caveat, cursive; font-size: 30px; line-height: 1; min-width: 1.4ch; text-align: right; }
.line .eyes { display: flex; gap: 5px; }
.line .eyes span { width: 9px; height: 9px; border-radius: 50%; border: 2px solid #F7F8F1; opacity: 0.4; }
.line .eyes span.on { background: #F7F8F1; opacity: 1; }
.count {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-family: Caveat, cursive;
    font-size: 160px;
    color: #F7F8F1;
    text-shadow: 0 0 24px rgba(20, 50, 70, 0.6);
    pointer-events: none;
}
/* between turns the room is covered (no peeking): the app's navy with its grain; at the start and at the end it shows
   behind the words through the app's frosted glass and the navy veil of its menu (the overlays are one and the same) */
.cover {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 90px 16px 40px;
    background: #143246 url('../../assets/noise.png');
    color: #F7F8F1;
}
.cover.see {
    background-color: rgba(20, 50, 70, 0.68);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
}
.card { max-width: 420px; text-align: center; }
.card h2 { color: #F7F8F1; font-family: Caveat, cursive; font-size: clamp(44px, 12vw, 64px); font-weight: 400; margin: 0 0 12px; }
.card p { font-size: 19px; line-height: 1.4; margin: 0 0 12px; }
.card p.soft { opacity: 0.85; font-size: 17px; }
.modes { display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; margin-top: 8px; }
/* a choice is its heads on the app's glass: two for a friend, one alone with the machine */
.mode { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #F7F8F1; min-width: 132px; height: auto; min-height: 104px; padding: 16px 20px 18px; border-radius: 28px; cursor: pointer; }
.mode .faces { display: flex; align-items: flex-end; gap: 6px; }
.mode .how { font-family: Caveat, cursive; font-size: 26px; line-height: 1; }
.line .say { font-family: Caveat, cursive; font-size: 24px; line-height: 1; }
.mode:hover { background-color: rgba(247, 248, 241, 0.28); }
.who.small { height: 58px; margin: 0; }
.who.huge { height: 96px; margin: 0; }
.heads { display: flex; align-items: flex-end; justify-content: center; gap: 14px; margin-bottom: 16px; }
/* the phone passed: three dots going from one to the other */
.pass { display: flex; gap: 7px; align-self: center; }
.pass span, .dots span { width: 8px; height: 8px; border-radius: 50%; background: #F7F8F1; opacity: 0.25; animation: pass 1.2s infinite ease-in-out; }
.pass span:nth-child(2), .dots span:nth-child(2) { animation-delay: 0.2s; }
.pass span:nth-child(3), .dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes pass { 50% { opacity: 1; transform: scale(1.25); } }
/* Sad hiding: the same dots breathing, and still once he has hidden */
.dots { display: flex; justify-content: center; gap: 9px; height: 12px; margin: 0 0 18px !important; }
.dots.done span { animation: none; opacity: 0.9; }
@media (prefers-reduced-motion: reduce) { .pass span, .dots span { animation: none; opacity: 0.6; } }
.scores { display: flex; justify-content: center; gap: 28px; margin-bottom: 8px; }
.score { display: flex; align-items: center; gap: 10px; }
.score span { font-size: 44px; line-height: 1; }
/* the way back to the world: its labyrinth, as the header's */
.back { background: none; border: 0; padding: 8px; cursor: pointer; opacity: 0.85; }
.back:hover { opacity: 1; }
.back img { width: 34px; height: 34px; display: block; }
.score { font-family: Caveat, cursive; font-size: 30px !important; }
/* who found best in the cream, glowing, the other faint: as the language chosen in the menu (the coral did not read on the veil) */
.score.best { color: #F7F8F1; text-shadow: 0 0 12px rgba(247, 248, 241, 0.75), 0 0 26px rgba(247, 248, 241, 0.35); }
.score.other { opacity: 0.6; }
.buttons { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 8px; }
.go {
    padding: 12px 34px;
    border-radius: 999px;
    /* (the app's glass buttons, as the world's: .glass, cream words) */
    color: #F7F8F1;
    font: 600 18px Nunito, sans-serif;
    cursor: pointer;
}
.go:hover:not(:disabled) { background-color: rgba(247, 248, 241, 0.28); }
.go.waiting { opacity: 0.4; cursor: default; }
.go.soft { background: none; border-color: transparent; box-shadow: none; backdrop-filter: none; -webkit-backdrop-filter: none; opacity: 0.85; text-decoration: underline 1px; text-underline-offset: 4px; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.35s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

<style>
/* (the header is the app's, outside this component: its icons in cream over the veil) */
body.lab-page.house-veil header .navContainer button,
body.lab-page.house-veil header #soundButton,
body.lab-page.house-veil header #menuButton,
body.lab-page.house-night header .navContainer button,
body.lab-page.house-night header #soundButton,
body.lab-page.house-night header #menuButton { filter: none; }
</style>
