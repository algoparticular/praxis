// The pulse of Sid's world: one slow beat, never heard by itself, that its beings, its garden and Sid's breath all keep.
// It is the sound's own clock while it runs (so what is seen and what is heard meet on the same beat) and the page's
// otherwise. Each keeps its own way of moving, only its length is a whole number of beats.
export const BEAT = 1;                          // (s: 60 a minute, a heart at rest)
let audio = null;
export const setPulseClock = (ctx) => { audio = ctx; };
const clock = () => (audio?.state === 'running' ? audio.currentTime : performance.now() / 1000) / BEAT;

// A follower of the pulse, in beats: it goes on by itself, `pace` as fast (the world all but stops while he meditates),
// and leans softly to the clock's nearest beat, so the sound turned on, a pause or a slow frame never make it jump
export function createPulse() {
    let beats = clock();
    return {
        get beats() { return beats; },
        // `at`: whether it went past that point of a beat (0 the beat itself, 0.5 half way) in the last step
        crossed: (at = 0, was = beats) => Math.floor(beats - at) > Math.floor(was - at),
        step(dt, pace = 1) {
            const was = beats;
            beats += dt / BEAT * pace;
            if (pace > 0.9) { const off = clock() - beats; beats += (off - Math.round(off)) * Math.min(0.5, dt * 1.5); }
            beats = Math.max(was, beats);
            return was;
        },
    };
}
// The angle of a movement `n` beats long, for a sine; who (its own phase) begins it on some other beat, never between two
export const turnOf = (beats, n, phase = 0) => (beats + Math.round(phase / (Math.PI * 2) * n)) / n * Math.PI * 2;
