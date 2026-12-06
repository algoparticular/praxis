// The constellation of each world of Sid's (LabSid.vue): sitting by night now and then, the camera looks up to the sky
// and its stars come together into the figure of the zone's card, drawn from what the card draws, with threads of dots
// in the colour of its rulito (useStarField's `constellation`). Each figure is a list of strokes in a box from -1 to 1
// both ways (y down), each { points: [[x, y], ...], closed }; a stroke of one point is a lone star (an eye, a light).
// About twenty points each: the sky of a phone has some fifty stars to make it with.

const ring = (cx, cy, rx, ry, n, from = 0) => Array.from({ length: n }, (_, i) => {
    const a = from + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});

// (a spiral from radius r0 to r1 over `turns` turns, n points evenly spread along it, so its stars are as far apart
// near the middle as further out)
const spiral = (r0, r1, turns, n) => {
    const end = turns * Math.PI * 2, at = (t) => r0 + (r1 - r0) * (t / end), fine = [];
    for (let k = 0, len = 0, last = null; k <= 600; k++) {
        const t = (k / 600) * end, p = [Math.cos(t - Math.PI / 2) * at(t), Math.sin(t - Math.PI / 2) * at(t)];
        if (last) len += Math.hypot(p[0] - last[0], p[1] - last[1]);
        fine.push({ p, len }); last = p;
    }
    const total = fine[fine.length - 1].len;
    return Array.from({ length: n }, (_, i) => fine.find((f) => f.len >= (total * i) / (n - 1)) ?? fine[fine.length - 1]).map((f) => f.p);
};

export const CONSTELLATIONS = {
    // --- The worlds of the scale (December 2026) ---
    // Hogar: its cell, a round with its nucleus, and the crown of mushrooms round it as six caps standing out
    25: [
        { points: ring(0, 0.04, 0.62, 0.62, 10, -Math.PI / 2), closed: true },
        { points: [[-0.12, 0.1]], closed: false },
        ...[0, 1, 2, 3, 4, 5].map((k) => {
            const a = -Math.PI / 2 + (k / 6) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a);
            return { points: [[c * 0.62, 0.04 + s * 0.62], [c * 0.86 - s * 0.1, 0.04 + s * 0.86 + c * 0.1], [c * 0.86 + s * 0.1, 0.04 + s * 0.86 - c * 0.1]], closed: true };
        }),
    ],
    // Khanti: the chakana that turns in the middle of its place, the stepped cross with its round eye in the middle
    // (December 2026: in place of one of its corked flasks, whose cork did not read)
    5: (() => {
        const a = 0.3, steps = [[-1, -3], [1, -3], [1, -2], [2, -2], [2, -1], [3, -1], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3],
            [-1, 3], [-1, 2], [-2, 2], [-2, 1], [-3, 1], [-3, -1], [-2, -1], [-2, -2], [-1, -2]];
        return [
            { points: steps.map(([x, y]) => [x * a, y * a]), closed: true },
            { points: ring(0, 0, a * 0.55, a * 0.55, 6, -Math.PI / 2), closed: true },
        ];
    })(),
    // Viriya: the walker's staff, standing, with the spiral at its head that catches fire
    4: [
        { points: [[0.12, 0.94], [0.08, 0.4], [0.04, -0.14], [0.02, -0.34]], closed: false },
        { points: spiral(0.05, 0.5, 1.35, 11).map(([x, y]) => [x * 0.9 - 0.08, y * 0.9 - 0.7]).reverse(), closed: false },
    ],
    // Metta: its two lights, the yellow one round the turquoise one, and the heart in the middle where Sid sits
    8: [
        { points: ring(0, 0, 0.92, 0.92, 11, -Math.PI / 2), closed: true },
        { points: ring(0, 0, 0.58, 0.58, 8, -Math.PI / 2 + 0.2), closed: true },
        { points: [[0, -0.1], [-0.12, -0.22], [-0.26, -0.18], [-0.28, -0.02], [-0.14, 0.14], [0, 0.26], [0.14, 0.14],
            [0.28, -0.02], [0.26, -0.18], [0.12, -0.22]], closed: true },
    ],
    // Sacca: its boat, a long crescent whose ends rise and curl in, with its mast up the middle and the lookout's cup on it
    6: [
        { points: [[-0.66, -0.5], [-0.84, -0.36], [-0.86, -0.08], [-0.62, 0.22], [-0.28, 0.38], [0.1, 0.4], [0.46, 0.3],
            [0.76, 0.06], [0.9, -0.22], [0.82, -0.46], [0.64, -0.5]], closed: false },
        { points: [[0.02, 0.36], [0.02, -0.06], [0.02, -0.46]], closed: false },
        { points: [[-0.14, -0.46], [-0.1, -0.72], [0.14, -0.72], [0.18, -0.46]], closed: true },
    ],
    // Pañña: an eye, the one that sees within, open, with its light in the middle
    3: [
        { points: [[-0.94, 0], [-0.6, -0.36], [-0.2, -0.5], [0.2, -0.5], [0.6, -0.36], [0.94, 0], [0.6, 0.36], [0.2, 0.5],
            [-0.2, 0.5], [-0.6, 0.36]], closed: true },
        { points: ring(0, 0, 0.24, 0.24, 6, -Math.PI / 2), closed: true },
        { points: [[0, 0]], closed: false },
    ],
    // Vipassana: the helix of dots that rises from his head as he meditates there, two strands winding round each
    // other up from a light (his crown) and opening into the sky
    31: [
        ...[0, Math.PI].map((ph) => ({ points: Array.from({ length: 9 }, (_, i) => {
            const u = (i + 1) / 9, w = 0.12 + 0.3 * u;
            return [w * Math.sin(u * Math.PI * 3 + ph), 0.78 - u * 1.66];
        }), closed: false })),
        { points: [[0, 0.9]], closed: false },
    ],
    // --- Resting, with their worlds ---
    // Ciclos: a spiral opening from its middle, the cycle that comes round again and never to the same place
    15: [{ points: spiral(0.06, 0.92, 2.1, 19), closed: false }],
    // Upekkha: the yin and the yang, its S and its two eyes
    9: [
        { points: ring(0, 0, 0.86, 0.86, 12, -Math.PI / 2), closed: true },
        { points: [[0, -0.86], [-0.36, -0.62], [-0.38, -0.2], [0, 0], [0.38, 0.2], [0.36, 0.62], [0, 0.86]], closed: false },
        { points: [[0.02, -0.44]], closed: false },
        { points: [[-0.02, 0.44]], closed: false },
    ],
    // Paciencia: its pine cone, with its scales crossing and a little stem
    27: [
        { points: [[-0.2, -0.76], [-0.46, -0.55], [-0.55, -0.15], [-0.45, 0.3], [-0.22, 0.68], [0, 0.9], [0.22, 0.68],
            [0.45, 0.3], [0.55, -0.15], [0.46, -0.55], [0.2, -0.76]], closed: true },
        { points: [[0, -0.8], [0.08, -0.98]], closed: false },
        { points: [[-0.5, -0.32], [0.36, 0.46]], closed: false },
        { points: [[0.5, -0.32], [-0.36, 0.46]], closed: false },
        { points: [[-0.26, -0.66], [0.52, 0.02]], closed: false },
        { points: [[0.26, -0.66], [-0.52, 0.02]], closed: false },
    ],
    // Gratitud: the palm, with the little light over its crown
    24: [
        { points: [[0.12, 0.92], [0.18, 0.5], [0.12, 0.1], [-0.02, -0.3]], closed: false },
        { points: [[-0.02, -0.3], [-0.42, -0.42], [-0.78, -0.18]], closed: false },
        { points: [[-0.02, -0.3], [-0.3, -0.66], [-0.62, -0.7]], closed: false },
        { points: [[-0.02, -0.3], [0.36, -0.6], [0.7, -0.5]], closed: false },
        { points: [[-0.02, -0.3], [0.44, -0.3], [0.76, -0.02]], closed: false },
        { points: [[-0.04, -0.86]], closed: false },
    ],
    // Transformación: a sprout, its stem curving up and its two leaves open
    32: [
        { points: [[0.06, 0.94], [0.02, 0.56], [-0.06, 0.2], [0, -0.14]], closed: false },
        { points: [[-0.04, -0.1], [-0.36, -0.44], [-0.82, -0.48], [-0.52, -0.16]], closed: true },
        { points: [[0.04, -0.18], [0.3, -0.58], [0.76, -0.78], [0.58, -0.32]], closed: true },
    ],
    // Celebración: the fire, its tongues of flame over two crossed logs
    14: [
        { points: [[0, -0.92], [-0.18, -0.5], [-0.42, -0.62], [-0.52, -0.16], [-0.42, 0.26], [0, 0.44], [0.42, 0.26],
            [0.52, -0.16], [0.4, -0.56], [0.2, -0.34]], closed: true },
        { points: [[-0.8, 0.86], [0.7, 0.52]], closed: false },
        { points: [[0.8, 0.86], [-0.7, 0.52]], closed: false },
    ],
};

// The figure the clouds take by day in each world of the scale (LabSid.vue, cloudFigure): another thing of its place,
// never its constellation (December 2026). Hogar's is her tree, Sporá, read from its drawing (CLOUD_BEING in
// LabSid.vue), so it has none here. Strokes as the constellations' (a box from -1 to 1, y down); `thick` makes a stroke's
// puffs bigger, for a body drawn as a single line (the cactus)
const arc = (cx, cy, r, from, to, n) => Array.from({ length: n }, (_, i) => {
    const a = ((from + (to - from) * (i / (n - 1))) * Math.PI) / 180;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
export const CLOUD_FIGURES = {
    // Khanti: a wave that breaks and curls over ("swimming in the waters of difference"): its curl rolling in at the
    // top, its back running down to the water and its face falling under the curl
    5: [
        { points: [...spiral(0.1, 0.6, 1.25, 13).map(([x, y]) => [x - 0.2, y - 0.25]), [0.62, 0.02], [0.82, 0.36], [0.95, 0.62]], closed: false },
        { points: [[-0.8, -0.05], [-0.72, 0.3], [-0.58, 0.62]], closed: false },
        { points: [[-0.95, 0.66], [-0.3, 0.7], [0.3, 0.66], [0.95, 0.7]], closed: false },
    ],
    // Viriya: a cactus of its clearing, a trunk with two arms raised
    4: [
        { points: [[0, 0.95], [0, 0.4], [0, -0.2], [0, -0.8]], closed: false, thick: 1.5 },
        { points: [[0, 0.25], [-0.5, 0.25], [-0.5, -0.05], [-0.5, -0.35]], closed: false, thick: 1.2 },
        { points: [[0, 0], [0.48, 0], [0.48, -0.3], [0.48, -0.55]], closed: false, thick: 1.2 },
    ],
    // Metta: a heart
    8: [
        { points: [[0, -0.42], [-0.3, -0.82], [-0.72, -0.74], [-0.9, -0.3], [-0.66, 0.2], [-0.32, 0.56], [0, 0.88],
            [0.32, 0.56], [0.66, 0.2], [0.9, -0.3], [0.72, -0.74], [0.3, -0.82]], closed: true },
    ],
    // Sacca: a seashell, a conch with its pointed spire, its whorls and the lip of its mouth (where the sea's voice is
    // heard)
    6: [
        { points: [[0, -0.95], [0.18, -0.7], [0.34, -0.45], [0.56, -0.2], [0.62, 0.1], [0.5, 0.4], [0.28, 0.66], [0.12, 0.95],
            [-0.04, 0.7], [-0.32, 0.5], [-0.56, 0.2], [-0.58, -0.1], [-0.4, -0.36], [-0.2, -0.62]], closed: true },
        { points: [[-0.2, -0.62], [0.02, -0.56], [0.18, -0.7]], closed: false },
        { points: [[-0.4, -0.36], [0, -0.26], [0.34, -0.45]], closed: false },
        { points: [[-0.58, -0.1], [0, 0.04], [0.56, -0.2]], closed: false },
        { points: [[0.06, 0.12], [0.3, 0.3], [0.22, 0.58]], closed: false },
    ],
    // Pañña: a spiral, the one that comes down from the sun to Sid's forehead in its card: wisdom coming in
    3: [{ points: spiral(0.05, 0.95, 2.3, 22), closed: false }],
    // Vipassana: the thread that loops in its sky, an eight lying down
    31: [{ points: Array.from({ length: 18 }, (_, i) => {
        const t = (i / 18) * Math.PI * 2, d = 1 + Math.sin(t) ** 2;
        return [(0.92 * Math.cos(t)) / d, (0.92 * Math.sin(t) * Math.cos(t)) / d];
    }), closed: true }],
};
