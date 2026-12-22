// Hogar's little mushroom: one of the pink ones of its card (their cap, their orange gills, their plum line) that moves.
// It is the one who plays hide and seek with Sid in Hogar's world (HideSeek.vue), as Sad does in Vipassana's, and hops
// about in the world itself, inviting him (LabSid.vue). A trial, docs/plan-sid-progresivo.md.
//
// It has no legs: it goes hopping, animated as the classic hand-drawn cartoons were. It gathers itself before each hop
// (anticipation), stretches as it flies and squashes as it lands, keeping its volume (squash and stretch), goes in arcs,
// and its cap is loose, as a floppy hat: it arrives a little after the rest of it (follow-through; springs of its own).
// It says everything with its body, its cap and its two eyes. Found, it first plays a common mushroom, stiff, its eyes
// shut; then one eye peeks, and it jumps.
//
// All drawn in code, so it can bend: `drawShroom` draws one, moving or not; the common mushrooms it hides among in the
// clearing are the same drawing without eyes (clearing.js), so it can pass for one of them.
// It has the puppet's interface (puppet.js), so the game moves it as it moves a Sid.
import { spring, step, wrap } from '../sid/rig.js';
import { collideWith, steerRound } from '../steer.js';

export const SHROOM = { cap: '#EE4D7D', capLight: '#F98BA8', gills: '#F6A46B', stem: '#FBE6D8', ink: '#5A1F45' };
// (as tall as a child beside Sid, who is some 700: 330 of its own drawing, times this)
const SIZE = 1.3;
export const SHROOM_TALL = 330 * SIZE;

// One mushroom, its foot at the origin, y going up as negative. sx, sy: its squash (its volume kept by the caller);
// lean: its stem bent to a side; cap: { rot, dy, sq } (its tilt, how far it is off its place, down as positive, and its
// own squash); eyes: null (a common one) or { open: [left, right], x, y, wide }
export function drawShroom(c, { sx = 1, sy = 1, lean = 0, cap = null, eyes = null, colours = SHROOM } = {}) {
    const rot = cap?.rot ?? 0, dy = cap?.dy ?? 0, sq = cap?.sq ?? 1, INK = colours.ink;
    c.save();
    c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 13;
    const top = -168 * sy, topX = -top * lean;
    const stem = () => {
        c.save();
        c.transform(1, 0, -lean, 1, 0, 0);
        const b = 58 * sx, t = 38 * sx;
        c.beginPath();
        c.moveTo(-b, -8);
        c.bezierCurveTo(-b * 1.02, top * 0.4, -t, top * 0.55, -t, top);
        c.lineTo(t, top);
        c.bezierCurveTo(t, top * 0.55, b * 1.02, top * 0.4, b, -8);
        c.quadraticCurveTo(0, 14, -b, -8);
        c.fillStyle = colours.stem; c.fill(); c.stroke();
        c.restore();
    };
    const inCap = (fn) => { c.save(); c.translate(topX, top + dy); c.rotate(rot + lean * 0.6); c.scale(1 / Math.sqrt(sq) * (0.6 + 0.4 * sx), sq * (0.6 + 0.4 * sy)); fn(); c.restore(); };
    const gills = () => inCap(() => {
        c.beginPath(); c.moveTo(-148, -4); c.quadraticCurveTo(0, 74, 148, -4); c.quadraticCurveTo(0, -44, -148, -4); c.closePath();
        c.fillStyle = colours.gills; c.fill(); c.stroke();
        c.lineWidth = 6;
        for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 13, 2); c.lineTo(i * 27, 24 - Math.abs(i) * 4.5); c.stroke(); }
        c.lineWidth = 13;
    });
    const dome = () => inCap(() => {
        c.beginPath(); c.moveTo(-150, -4);
        c.bezierCurveTo(-142, -120, -72, -186, 0, -186);
        c.bezierCurveTo(72, -186, 142, -120, 150, -4);
        c.quadraticCurveTo(0, -46, -150, -4); c.closePath();
        c.fillStyle = colours.cap; c.fill(); c.stroke();
        // (a touch of light where the cap turns)
        c.strokeStyle = colours.capLight; c.lineWidth = 12;
        c.beginPath(); c.moveTo(-98, -84); c.quadraticCurveTo(-78, -128, -42, -148); c.stroke();
        c.strokeStyle = INK; c.lineWidth = 13;
    });
    const look = () => {
        if (!eyes || eyes.show <= 0.02) return;
        c.save();
        c.globalAlpha *= eyes.show ?? 1;
        c.transform(1, 0, -lean, 1, 0, 0);
        c.fillStyle = INK;
        [-1, 1].forEach((side, i) => {
            const x = (side * 19 + eyes.x) * sx, y = (-82 + eyes.y) * sy, open = eyes.open[i];
            if (open < 0.2) {                                     // (shut: a calm little arc, as Sid's)
                c.lineWidth = 7; c.beginPath(); c.arc(x, y - 6, 11, Math.PI * 0.2, Math.PI * 0.8); c.stroke();
            } else { c.beginPath(); c.ellipse(x, y, 9 * Math.min(1.25, 0.8 + 0.2 * open), 11.5 * open, 0, 0, Math.PI * 2); c.fill(); }
        });
        c.restore();
    };
    // (the cap pulled down over its eyes goes in front of the stem, gills and all)
    if (dy > 22) { stem(); look(); gills(); dome(); } else { gills(); stem(); look(); dome(); }
    c.restore();
}

// Its hops (s, and px of the world): how long it gathers itself, flies and rests between two, and how far and how high
const HOP = { ready: 0.1, air: 0.3, rest: 0.05, far: 250, hurry: 330, up: 46, rise: 0.3 };
const FREEZE = { peek: 0.75, start: 1.15, dur: 1.9 };       // found: stiff, then an eye peeks, then it jumps
const ease = (e) => { const k = Math.max(0, Math.min(1, e)); return k * k * (3 - 2 * k); };

export function createShroom({ x = 0, d = 0, heading = -Math.PI / 2, pace = 1 } = {}) {
    // (the cap's springs are looser than the body's: it comes after)
    const S = { sy: spring(1, 330, 15), lean: spring(0, 150, 14), rot: spring(0, 95, 7.5), dy: spring(0, 170, 9), sq: spring(1, 200, 11), lookX: spring(0, 90, 14), lookY: spring(0, 90, 14) };
    const state = {
        x, d, heading, target: null, onArrive: null, hurry: false, face: null, look: null, reach: null,
        hidden: false, show: 1, action: null, lift: 0, phase: null, t: 0, hop: null, landed: false,
        blink: 0, nextBlink: 1 + Math.random() * 2, open: [1, 1], best: Infinity, stuck: 0, now: 0,
    };
    const act = (name, dur, extra = {}) => { state.action = { name, t: 0, dur, ...extra }; };
    const launch = (dur, high, speed = 0) => {
        state.hop = { t: 0, dur, high, speed }; state.phase = 'air';
        S.sy.v += 3.2; S.dy.v += 260; S.lean.v += Math.cos(state.heading) * (speed ? 0.9 : 0);
    };
    const land = (high) => {
        const k = Math.min(1.6, high / 90);
        state.lift = 0; state.hop = null; state.phase = 'rest'; state.t = 0; state.landed = true;
        S.sy.v -= 5.2 * k; S.dy.v += 330 * k; S.sq.v -= 2.6 * k; S.rot.v += (Math.random() < 0.5 ? -1 : 1) * 0.9 * k + Math.cos(state.heading) * 1.4;
    };

    // env: { obstacles, bounds }, as the puppet's
    function update(dt, now, env = {}) {
        const obstacles = env.obstacles ?? [];
        state.now = now / 1000;
        const a = state.action;
        if (a) { a.t += dt; if (a.t >= a.dur) { state.action = null; a.done?.(); } }
        const name = state.action?.name, t = state.action?.t ?? 0, dur = state.action?.dur ?? 1;
        const env01 = Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.3);

        // where it goes: hop by hop, round what stands in its way
        let mx = 0, mz = 0, left = 0;
        const going = state.target && !state.hidden && !['crouch', 'emerge', 'jump'].includes(name);
        if (going) {
            const dx = state.target.x - state.x, dd = state.target.d - state.d;
            left = Math.hypot(dx, dd);
            state.stuck = left < state.best - 4 ? 0 : state.stuck + dt; state.best = Math.min(state.best, left);
            if (state.phase !== 'air' && (left < 22 || state.stuck > 1.6)) {
                state.target = null; state.best = Infinity; state.stuck = 0; state.phase = null;
                const done = state.onArrive; state.onArrive = null; done?.();
            } else if (left > 0.5) [mx, mz] = steerRound(state, dx / left, dd / left, obstacles);
        }
        const moving = mx || mz;
        const aim = moving ? Math.atan2(mz, mx) : state.face ?? -Math.PI / 2;
        state.heading = wrap(state.heading + Math.max(-dt * 11, Math.min(dt * 11, wrap(aim - state.heading))));
        state.t += dt;
        if (state.phase === 'air') {
            const h = state.hop; h.t += dt;
            const u = Math.min(1, h.t / h.dur);
            if (h.speed && moving) { const go = Math.min(h.speed * dt, left); state.x += mx * go; state.d += mz * go; }
            state.lift = 4 * h.high * u * (1 - u);
            if (u >= 1) land(h.high);
        } else if (moving) {
            if (state.phase === null) { state.phase = 'ready'; state.t = 0; }
            else if (state.phase === 'rest' && state.t > HOP.rest) { state.phase = 'ready'; state.t = 0; }
            else if (state.phase === 'ready' && state.t > HOP.ready) {
                const far = Math.min((state.hurry || left > 1100 ? HOP.hurry : HOP.far) * pace, left);
                launch(HOP.air, HOP.up + far * HOP.rise, far / HOP.air);
            }
        } else if (state.phase !== null && state.t > 0.2) state.phase = null;
        if (name === 'jump' && !state.action.up && t > 0.2) { state.action.up = true; launch(0.46, 170 * (state.action.high ?? 1)); }
        collideWith(state, obstacles, env.bounds);

        // its shape: what it would hold now; the springs go there and past it
        const breath = Math.sin(state.now * 1.9), side = Math.cos(state.heading);
        let sy = 1 + 0.014 * breath, lean = 0, rot = 0.012 * Math.sin(state.now * 1.3), dy = 0;
        if (state.phase === 'air') {
            const v = 1 - 2 * Math.min(1, state.hop.t / state.hop.dur);              // 1 going up .. -1 coming down
            sy = 1 + 0.24 * Math.abs(v); lean = state.hop.speed ? 0.16 * side : 0; dy = v > 0 ? 16 * v : 26 * v;
            rot = (state.hop.speed ? -0.2 * side : 0) * v;
        } else if (state.phase === 'ready' || (name === 'jump' && !state.action.up)) { sy = 0.7; lean = -0.07 * side; dy = 5; }
        let shut = 0, wide = 1, lookX = null, lookY = null;
        // it greets as one does with a hat: the cap up, tilted, and back
        if (name === 'wave') { dy = -46 * env01 * (0.7 + 0.3 * Math.sin(t * 8)); rot = 0.32 * env01; sy = 1 + 0.05 * env01; }
        if (name === 'cheer' || name === 'dance') {
            const beat = name === 'dance' ? 2.4 : 3.2, b = Math.sin(t * Math.PI * beat);
            lean = 0.2 * b * env01; rot = -0.26 * b * env01; sy = 1 + 0.14 * env01 * (Math.abs(b) - 0.5); dy = -14 * env01 * Math.abs(b); shut = env01 > 0.6 ? 1 : 0;
            state.lift = state.phase === 'air' ? state.lift : 34 * env01 * Math.abs(b);
        }
        // caught at once: it pulls its cap down over its eyes, and peeks from under it
        if (name === 'sheepish') { const peek = t > dur * 0.55 && t < dur * 0.8; dy = (peek ? 34 : 78) * env01; sy = 1 - 0.1 * env01; rot = 0.1 * env01; lookY = 5; }
        if (name === 'reach' && state.reach) { const to = Math.sign(state.reach.x - state.x) || 1; lean = 0.16 * to * env01; dy = -10 * env01; sy = 1.08; wide = 1.15; }
        if (name === 'crouch') sy = 1 - 0.55 * ease(t / dur);
        if (name === 'emerge') {
            if (!state.action.frozen) sy = 0.5 + 0.5 * ease(t / 0.3);
            else if (t < FREEZE.start) {
                // (a common mushroom: not a breath, not a blink; a tiny tremble gives it away)
                sy = 1; rot = t > 0.35 ? 0.012 * Math.sin(t * 52) : 0; shut = 1; lean = 0; dy = 0;
            } else {
                wide = 1.35;
                if (!state.action.up) { state.action.up = true; launch(0.44, 150); }
            }
        }
        S.sy.to = sy; S.lean.to = lean; S.rot.to = rot; S.dy.to = dy; S.sq.to = 1;

        // its eyes: at what it was told to look at, or where it goes; a blink now and then
        if (lookX == null) {
            if (state.look) lookX = Math.max(-1, Math.min(1, (state.look.x - state.x) / 260)) * 9;
            else lookX = side * 11;
        }
        S.lookX.to = lookX; S.lookY.to = lookY ?? (state.look ? -4 : 0);
        state.nextBlink -= dt;
        if (state.nextBlink <= 0) { state.blink = 0.14; state.nextBlink = 1.6 + Math.random() * 3; }
        state.blink = Math.max(0, state.blink - dt);
        const peeking = name === 'emerge' && state.action.frozen && t > FREEZE.peek && t < FREEZE.start;
        const want = shut || state.blink > 0 ? 0 : wide;
        state.open = [peeking ? 1.1 : want, want].map((to, i) => state.open[i] + (to - state.open[i]) * Math.min(1, dt * 26));
        state.show += ((state.hidden ? 0 : 1) - state.show) * Math.min(1, dt * 11);
        // (in small steps: springs this stiff must not jump on a slow frame)
        for (let n = 0; n < 2; n++) for (const s of Object.values(S)) step(s, dt / 2);
    }

    function draw(c, cam) {
        if (state.show < 0.02) return;
        const depth = cam.scaleAt(state.d), sy = Math.max(0.35, Math.min(1.5, S.sy.x)), back = ease((Math.sin(state.heading) - 0.25) / 0.45);
        c.save();
        c.globalAlpha = state.show;
        c.translate(cam.x0 + (state.x - cam.cam) * depth, cam.groundAt(state.d)); c.scale(depth, depth);
        c.fillStyle = 'rgba(20, 30, 40, 0.16)';
        c.beginPath(); c.ellipse(0, 4, 92 * SIZE * (1 - Math.min(0.5, state.lift / 400)), 13, 0, 0, Math.PI * 2); c.fill();
        c.translate(0, -state.lift); c.scale(SIZE, SIZE);
        drawShroom(c, {
            sx: 1 / Math.sqrt(sy), sy, lean: S.lean.x, cap: { rot: S.rot.x, dy: S.dy.x, sq: Math.max(0.6, S.sq.x) },
            eyes: { open: state.open, x: S.lookX.x, y: S.lookY.x, show: 1 - back },
        });
        c.restore();
    }

    const shroom = {
        state, kind: 'shroom', ink: SHROOM.ink, white: SHROOM.stem,
        walkTo(x_, d_, then = null) { state.target = { x: x_, d: d_ }; state.onArrive = then; state.reach = null; state.face = null; state.best = Infinity; state.stuck = 0; },
        stop() { state.target = null; state.onArrive = null; },
        place(x_, d_, h = -Math.PI / 2) { Object.assign(state, { x: x_, d: d_, heading: h, target: null, onArrive: null, lift: 0, hop: null, phase: null, landed: false, action: null, best: Infinity, stuck: 0 }); },
        wave() { act('wave', 1.8); },
        hop(high = 1) { if (state.phase !== 'air') act('jump', 0.9, { high }); },
        cheer(dur = 1.8) { act('cheer', dur); },
        dance(dur = 2.6) { act('dance', dur); },
        sheepish(dur = 2.6) { act('sheepish', dur); },
        reachFor(p, dur = 1.2) { state.reach = p; act('reach', dur); },
        hide(then = null) { state.target = null; act('crouch', 0.35, { done: () => { state.hidden = true; then?.(); } }); },
        // out of its hiding place: found (`frozen`), it plays a common mushroom first (FREEZE.dur s in all)
        emerge(frozen = false) { state.hidden = false; state.show = frozen ? 1 : 0.2; if (frozen) state.open = [0, 0]; act('emerge', frozen ? FREEZE.dur : 0.5, { frozen }); },
        lookAt(p) { state.look = p; },
        faceTo(h) { state.face = h; },
        head: () => ({ x: state.x, y: -SHROOM_TALL * 0.6 }),
        freeze: FREEZE.dur,
        update, draw,
    };
    return shroom;
}
