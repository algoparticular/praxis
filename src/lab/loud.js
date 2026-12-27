// The loud worlds (a trial, docs/plan-sid-progresivo.md: from 100 to 0, for children who want everything at once): in Do
// everything touched or passed by answers at once, with a bounce, its colour, sparks and a note; note by note to Si the
// worlds answer less, until they are as calm as they were. Here: how loud a world is, and the sparks; what bounces is
// the world's (`poke` in sidWorld.js) and who touches it, LabSid.vue's.
const SPARKS = 170;
const COLOURS = ['#EE4D7D', '#F6A46B', '#FFE27A', '#8FE3DD', '#FFF8E2'];

// how loud the world of this note is, 1 in Do (0) .. 0.1 in Si (6)
export const loudOf = (note) => (note < 0 ? 0 : 1 - 0.9 * note / 6);

// Sparks in the world: each { x, d, up } on its floor and over it, thrown up and falling back, landing with a little hop
export function createSparks() {
    const all = [];
    return {
        // n of them out of (x, d), `up` over the floor, thrown `far` (px a second)
        burst(x, d, up, n, far = 420, colours = COLOURS) {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, s = far * (0.35 + Math.random() * 0.65);
                all.push({ x, d, up, vx: Math.cos(a) * s, vd: Math.sin(a) * s * 0.35, vup: far * (0.7 + Math.random() * 0.9), r: 6 + Math.random() * 9, t: 0, life: 0.7 + Math.random() * 0.5, c: colours[Math.floor(Math.random() * colours.length)] });
            }
            if (all.length > SPARKS) all.splice(0, all.length - SPARKS);
        },
        update(dt) {
            for (const p of all) {
                p.t += dt; p.vup -= 1900 * dt;
                p.x += p.vx * dt; p.d += p.vd * dt; p.up += p.vup * dt;
                if (p.up < 0) { p.up = 0; p.vup *= -0.4; p.vx *= 0.6; p.vd *= 0.6; }
            }
            for (let i = all.length - 1; i >= 0; i--) if (all[i].t >= all[i].life) all.splice(i, 1);
        },
        // (at: where a point of the world is on the canvas, { x, y, s })
        draw(c, at) {
            for (const p of all) {
                const q = at(p.x, p.d, p.up), k = Math.min(1, (p.life - p.t) / 0.3);
                c.fillStyle = p.c; c.globalAlpha = k;
                c.beginPath(); c.arc(q.x, q.y, p.r * q.s * (0.5 + 0.5 * k), 0, Math.PI * 2); c.fill();
            }
            c.globalAlpha = 1;
        },
        count: () => all.length,
    };
}
