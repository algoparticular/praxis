// What stands in one's way: ellipses on the floor { x, d, r, rd } (from env.obstacles), and the room's bounds. Shared by
// every puppet (house/shroom.js too); `state`: where it is and where it goes ({ x, d, target })
const squash = (o) => o.r / (o.rd ?? o.r);
export function steerRound(state, mx, mz, obstacles) {
    const goal = state.target ? Math.hypot(state.target.x - state.x, state.target.d - state.d) : Infinity;
    let best = null;
    for (const o of obstacles) {
        const q = squash(o), rx = state.x - o.x, rz = (state.d - o.d) * q, dist = Math.hypot(rx, rz) || 1, R = o.r + 26;
        if (dist > R + 130 || dist - o.r > goal) continue;
        if (-(mx * rx + mz * q * rz) / dist <= 0) continue;
        if (!best || dist - R < best.gap) best = { q, rx, rz, dist, R, gap: dist - R };
    }
    if (!best) return [mx, mz];
    const { q, rx, rz, dist, R } = best;
    let mzq = mz * q;
    const a = { x: -rz / dist, z: rx / dist }, b = { x: rz / dist, z: -rx / dist };
    const t = a.x * mx + a.z * mzq >= b.x * mx + b.z * mzq ? a : b;
    const kk = Math.max(0, Math.min(1, 1 - (dist - R) / 130));
    mx = mx * (1 - kk) + t.x * kk; mzq = mzq * (1 - kk) + t.z * kk;
    mz = mzq / q;
    const l = Math.hypot(mx, mz) || 1;
    return [mx / l, mz / l];
}
export function collideWith(state, obstacles, bounds) {
    for (const o of obstacles) {
        const q = squash(o), rx = state.x - o.x, rz = (state.d - o.d) * q, dist = Math.hypot(rx, rz) || 1;
        if (dist < o.r) { state.x = o.x + rx / dist * o.r; state.d = o.d + rz / dist * o.r / q; }
    }
    if (bounds) {
        state.x = Math.max(bounds.x0, Math.min(bounds.x1, state.x));
        state.d = Math.max(bounds.d0, Math.min(bounds.d1, state.d));
    }
}
