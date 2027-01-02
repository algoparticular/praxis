<script setup>
// The edge of the world, before the first Do: the land comes undone into dots, smaller and fewer, that are drawn slowly
// into the night of the overture, the universe before there was a world, as tall as the screen (three.js; 2 January 2027,
// the third try: a round black hole, then a tall one that stretched everything in hot threads, were too much). Until the
// wood that will stand there is drawn (docs/mundo.md, "El borde del primer Do"). The edge is a line in the world, so it
// stays where it is as Sid walks, and it never reaches him. The world's canvas beside it is read each frame into a
// texture, and every dot has the colour of the land where it is, paler as it goes. When he bumps into the edge it comes
// a little nearer and goes back, as a breath (`kick`). Its own chunk, mounted only while the edge is on the screen;
// without WebGL or with reduced motion LabSid.vue draws a plain dark instead (drawEdge)
import { onBeforeUnmount, onMounted, ref } from 'vue';

// at(): px of the screen: { w, h, y0 (the horizon), x0 and x1 (where the edge crosses the horizon and the bottom), reach
// (how far its pull goes at the bottom), near 0..1 (how near he is), kick 0..1 }; source(): the world's canvas
const props = defineProps({ at: { type: Function, required: true }, source: { type: Function, required: true } });
const canvas = ref(null);
const MOTES = 90, TW = 512, TH = 1024;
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
float from(vec2 q) { return (q.x - lineAt(q.y)) / reachAt(q.y) - (noise(vec2(q.y * 0.006, time * 0.12)) - 0.5) * 0.22 - 0.12 * kick; }
const vec3 NIGHT = vec3(0.055, 0.133, 0.192), CREAM = vec3(0.969, 0.973, 0.945);
void main() {
    float s = from(p);
    if (s > 1.0) { gl_FragColor = vec4(0.0); return; }
    // the land, going out under its dots
    float gone = smoothstep(1.0, 0.15, s), shown = smoothstep(1.0, 0.75, s);
    vec4 land = look(p), col = mix(land, vec4(NIGHT, 1.0), gone);
    // its dots: a loose grid that drifts towards the night, each dot somewhere in its cell, with the land's colour there
    const float CELL = 5.0; float drift = time * 9.0;
    vec2 q = vec2(p.x + drift, p.y), id = floor(q / CELL);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 n = id + vec2(float(i), float(j)); float a = hash(n), b = hash(n + 41.7);
        vec2 at = (n + 0.5 + (vec2(a, b) - 0.5) * 0.8) * CELL - vec2(drift, 0.0);
        float u = from(at), end = mix(0.5, -0.9, b * b * b), here = smoothstep(end, end + 0.6, u);      // (a few go on much farther than the rest)
        if (here <= 0.0) continue;
        float dot = smoothstep(0.7, -0.5, distance(p, at) - CELL * 0.42 * here);
        vec3 ink = mix(CREAM, look(at).rgb, 0.35 + 0.65 * smoothstep(0.1, 0.8, u));
        col = mix(col, vec4(ink, 1.0), dot * gone * (0.35 + 0.65 * here));
    }
    // the far stars of that night
    vec2 g = floor(p / 46.0); float h = hash(g + 7.0);
    if (h > 0.55) { vec2 at = (g + 0.2 + 0.6 * vec2(hash(g + 3.0), hash(g + 5.0))) * 46.0;
        col.rgb = mix(col.rgb, CREAM, smoothstep(1.3, 0.3, distance(p, at)) * smoothstep(0.25, -0.1, s) * (0.35 + 0.3 * sin(time * 0.8 + h * 60.0))); }
    gl_FragColor = vec4(col.rgb, col.a) * shown;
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
        vertexShader: `attribute vec3 seed; uniform float ratio; varying float a; ${LINE} ${place}
            void main() { float t = fract(seed.x + time * (0.045 + 0.05 * seed.y)), y = seed.z * screen.y, fall = t * t;
                y += sin(time * 0.7 + seed.x * 40.0) * 9.0 * (1.0 - t);
                float x = lineAt(y) + reachAt(y) * mix(0.7 + 0.65 * fract(seed.z * 37.0 + seed.y), -0.5, fall);
                a = smoothstep(0.0, 0.25, t) * smoothstep(1.0, 0.9, t) * (0.45 + 0.35 * near);
                gl_Position = on(vec2(x, y)); gl_PointSize = ratio * (1.6 + 2.2 * seed.y); }`,
        fragmentShader: `precision mediump float; varying float a;
            void main() { float s = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * a; gl_FragColor = vec4(vec3(0.97, 0.97, 0.94) * s, s); }`,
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
