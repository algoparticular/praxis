<script setup>
// The edge of the world, before the first Do: a black hole as tall as the screen, seen from so near that it has no shape,
// only its dark and its pull (three.js; 2 January 2027, first tried as a round one). Until the wood that will stand there
// is drawn (docs/mundo.md, "El borde del primer Do"). The edge is a line in the world, so it stays where it is as Sid
// walks. The world's canvas beside it is read each frame into a texture and drawn again through a pull: what is near the
// edge stretches towards it in threads, flows in without end, splits into colours, darkens and is gone; motes of light
// stream in from the land, faster and longer as they fall. Sid too is drawn out a little there. When he bumps into the
// edge it pulls harder a moment (`kick`). Its own chunk, mounted only while the edge is on the screen; without WebGL or
// with reduced motion LabSid.vue draws a plain dark instead (drawEdge)
import { onBeforeUnmount, onMounted, ref } from 'vue';

// at(): px of the screen: { w, h, y0 (the horizon), x0 and x1 (where the edge crosses the horizon and the bottom), reach
// (how far its pull goes at the bottom), near 0..1 (how near he is), kick 0..1 }; source(): the world's canvas
const props = defineProps({ at: { type: Function, required: true }, source: { type: Function, required: true } });
const canvas = ref(null);
const MOTES = 320, TW = 512, TH = 1024;
let gone = false, raf = 0, dispose = null;

// (s: how far a point is from the edge, 0 at it, 1 where the pull ends; the edge leans with the ground's perspective)
const LINE = /* glsl */`
uniform vec2 screen; uniform vec4 edge; uniform float time, near, kick;      // edge: x0, x1, y0, reach
float depthAt(float y) { return clamp((y - edge.z) / max(screen.y - edge.z, 1.0), 0.0, 1.0); }
float lineAt(float y) { return mix(edge.x, edge.y, depthAt(y)); }
float reachAt(float y) { return edge.w * mix(0.62, 1.0, depthAt(y)); }`;
const PULL = /* glsl */`
precision highp float;
uniform sampler2D world; uniform float strip; varying vec2 p;
${LINE}
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
vec4 look(vec2 q) { return texture2D(world, vec2(clamp(q.x / strip, 0.0, 1.0), 1.0 - q.y / screen.y)); }
void main() {
    float L = reachAt(p.y), x = p.x - lineAt(p.y);
    // its rim is never a line: tongues of dark that come and go along it
    float wave = noise(vec2(p.y * 0.011, time * 0.35)) * 0.6 + noise(vec2(p.y * 0.034 + 9.0, time * 0.8)) * 0.4;
    float s = x / L - (wave - 0.5) * 0.3;
    if (s > 1.0) { gl_FragColor = vec4(0.0); return; }
    float u = clamp(s, 0.0, 1.0), pull = (1.0 - u) * (1.0 - u), power = 0.8 + 0.2 * near + 0.5 * kick;
    // what shows here comes from farther in the land, more and more stretched; and it flows: two passes of the same fall,
    // one fading as the other starts, so it never jumps
    float f0 = fract(time * 0.32), f1 = fract(f0 + 0.5), mixing = abs(f0 * 2.0 - 1.0);
    float thread = noise(vec2(p.y * 0.05, 3.0)) * 0.5 + noise(vec2(p.y * 0.16, 7.0)) * 0.5;
    float still = 0.42 * pull * power, run = 0.5 * pull * (0.35 + thread) * power;
    float sag = (noise(vec2(p.y * 0.02, time * 0.25 + u * 2.0)) - 0.5) * 34.0 * pull;
    vec2 a = vec2(p.x + (still + run * f0) * L, p.y + sag), b = vec2(p.x + (still + run * f1) * L, p.y + sag);
    vec2 split = vec2(L * 0.05 * pull * (1.0 + 1.5 * kick), 0.0);
    vec4 A = look(a), B = look(b), col = mix(A, B, mixing);
    col.r = mix(look(a + split).r, look(b + split).r, mixing); col.b = mix(look(a - split).b, look(b - split).b, mixing);
    // and it goes out: in threads, some reaching farther into the dark than others
    float gone = smoothstep(0.62, 0.02, u + (thread - 0.5) * 0.3 * (1.0 - u));
    vec3 dark = vec3(0.016, 0.02, 0.045);
    // the last light of what falls: thin hot threads just before the dark
    float hot = smoothstep(0.62, 0.95, noise(vec2(p.y * 0.19, u * 2.2 + time * 1.1))) * smoothstep(0.0, 0.1, u) * smoothstep(0.42, 0.14, u);
    vec3 light = mix(vec3(0.86, 0.22, 0.32), vec3(1.0, 0.85, 0.64), thread) * hot * (0.4 + 0.25 * near + 0.5 * kick);
    float shown = smoothstep(1.0, 0.8, s);
    vec3 rgb = mix(col.rgb, dark, gone) + light;
    float alpha = max(mix(col.a, 1.0, gone), hot * 0.5);
    gl_FragColor = vec4(rgb, alpha) * shown;
}`;

onMounted(async () => {
    const THREE = await import('../three.js').catch(() => null);
    if (!THREE || gone || !canvas.value) return;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: false, premultipliedAlpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setScissorTest(true);
    const copy = document.createElement('canvas'); copy.width = TW; copy.height = TH;
    const c = copy.getContext('2d');
    const world = new THREE.CanvasTexture(copy);
    world.minFilter = THREE.LinearFilter; world.generateMipmaps = false; world.colorSpace = THREE.NoColorSpace; world.premultiplyAlpha = true;
    const uniforms = { world: { value: world }, screen: { value: new THREE.Vector2(1, 1) }, edge: { value: new THREE.Vector4() }, strip: { value: 1 },
        time: { value: 0 }, near: { value: 0 }, kick: { value: 0 }, ratio: { value: renderer.getPixelRatio() } };
    const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    const place = 'vec4 on(vec2 q) { return vec4(q.x / screen.x * 2.0 - 1.0, 1.0 - q.y / screen.y * 2.0, 0.0, 1.0); }';
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        uniforms, transparent: true, depthTest: false, blending: THREE.NoBlending, fragmentShader: PULL,
        vertexShader: 'uniform vec2 screen; varying vec2 p; void main() { p = vec2(position.x + 1.0, 1.0 - position.y) * 0.5 * screen; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    }));
    plane.frustumCulled = false;
    // the motes: each streams in from the land along its own height, again and again (all worked out on the card)
    const seeds = new Float32Array(MOTES * 3).map(() => Math.random());
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
    geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 3));
    const motes = new THREE.Points(geometry, new THREE.ShaderMaterial({
        uniforms, transparent: true, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
        vertexShader: `attribute vec3 seed; uniform float ratio; varying float a; varying float warm; varying float fall; ${LINE} ${place}
            void main() { float t = fract(seed.x + time * (0.1 + 0.12 * seed.y)), y = seed.z * screen.y; fall = t * t * t; warm = seed.y;
                y += sin(time * 0.7 + seed.x * 40.0) * 9.0 * (1.0 - t);
                float x = lineAt(y) + reachAt(y) * mix(0.7 + 0.65 * fract(seed.z * 37.0 + seed.y), -0.12, fall);
                a = smoothstep(0.0, 0.25, t) * smoothstep(1.0, 0.9, t) * (0.45 + 0.35 * near);
                gl_Position = on(vec2(x, y)); gl_PointSize = ratio * (2.0 + 2.4 * seed.y) * (1.0 + 5.0 * fall); }`,
        // (a dot that grows longer as it falls: as thin as it was, drawn out across)
        fragmentShader: `precision mediump float; varying float a; varying float warm; varying float fall;
            void main() { vec2 q = gl_PointCoord - 0.5; q.y *= 1.0 + 5.0 * fall; float s = smoothstep(0.5, 0.12, length(q)) * a;
                gl_FragColor = vec4(mix(vec3(0.97, 0.97, 0.94), vec3(1.0, 0.66, 0.5), warm) * s, s); }`,
    }));
    motes.frustumCulled = false;
    scene.add(plane, motes);
    let w = 0, h = 0;
    const t0 = performance.now();
    const frame = () => {
        raf = requestAnimationFrame(frame);
        const now = props.at(), src = props.source();
        if (now.w !== w || now.h !== h) { w = now.w; h = now.h; renderer.setSize(w, h, false); uniforms.screen.value.set(w, h); }
        const strip = Math.ceil(Math.min(w, Math.max(now.x0, now.x1) + now.reach * 1.35));
        if (strip <= 0 || !src?.width) { renderer.setScissor(0, 0, w, h); renderer.clear(); return; }
        c.clearRect(0, 0, TW, TH);
        // (a little more of the land than is drawn: what flows in comes from there)
        const from = Math.min(w, strip + now.reach * 0.5);
        c.drawImage(src, 0, 0, from * src.width / w, src.height, 0, 0, TW, TH);
        world.needsUpdate = true;
        uniforms.strip.value = from;
        uniforms.edge.value.set(now.x0, now.x1, now.y0, now.reach);
        uniforms.time.value = (performance.now() - t0) / 1000;
        uniforms.near.value = now.near; uniforms.kick.value = now.kick;
        renderer.setScissor(0, 0, w, h); renderer.clear();
        renderer.setScissor(0, 0, strip, h);
        renderer.autoClear = false;
        renderer.render(scene, camera);
    };
    dispose = () => { world.dispose(); plane.geometry.dispose(); plane.material.dispose(); geometry.dispose(); motes.material.dispose(); renderer.dispose(); renderer.forceContextLoss(); };
    frame();
});
onBeforeUnmount(() => { gone = true; cancelAnimationFrame(raf); dispose?.(); });
</script>

<template><canvas ref="canvas" class="edge-pull" aria-hidden="true"></canvas></template>

<style scoped>
.edge-pull { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
