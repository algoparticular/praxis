<script setup>
// The edge of the world, before the first Do: a black hole (three.js) so big that only the curve of its side comes into
// the screen, as tall as it is. The world's canvas beside it is read each frame into a texture and drawn again through a
// lens: what is behind it is seen bent round its side and a little turned; a thin ring of light runs along it, hot dust
// turns round it, and the disc of that dust, seen almost edge on, crosses in front; motes of light fall into it. It is a
// place of the world, so it stays where it is as Sid walks; when he bumps into the edge it flares (`kick`). Until the
// wood that will stand there is drawn (docs/mundo.md, "El borde del primer Do"). Its own chunk, mounted only while it is
// on the screen; without WebGL or with reduced motion LabSid.vue draws a plain dark instead (drawEdge)
import { onBeforeUnmount, onMounted, ref } from 'vue';

// at(): px of the screen: { w, h, x (its side, at its middle), y (its middle), big (its radius), r (the size of what goes
// round it: the dust, the lens), near 0..1 (how near he is), kick 0..1, sky (the
// night's colour) }; source(): the world's canvas
const props = defineProps({ at: { type: Function, required: true }, source: { type: Function, required: true } });
const canvas = ref(null);
const MOTES = 260, TW = 768, TH = 1536;
let gone = false, raf = 0, dispose = null;

// (edge: x, y, big, r; a point's place: how far out from the hole's side, 1 on it, in sizes of r, and how far along it)
const LINE = /* glsl */`
uniform vec2 screen; uniform vec4 edge; uniform float time, near, kick;
vec2 middle() { return vec2(edge.x - edge.z, edge.y); }`;
const LENS = /* glsl */`
precision highp float;
uniform sampler2D world; uniform float strip; varying vec2 p;
${LINE}
float hash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 q) { vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
// (past the screen's left side there is no land to read: it is read back from it, as in a mirror)
vec4 look(vec2 q) { return texture2D(world, vec2(clamp(abs(q.x) / strip, 0.0, 1.0), 1.0 - q.y / screen.y)); }
float dust(float r, float along) {
    float t = along - time * 1.5 / sqrt(max(r, 0.6));
    float n = noise(vec2(t * 0.55, r * 7.0)) * 0.6 + noise(vec2(t * 1.7 + 30.0, r * 17.0)) * 0.4;
    return smoothstep(1.35, 1.6, r) * smoothstep(3.1, 1.7, r) * (0.2 + 1.15 * n);
}
void main() {
    vec2 m = p - middle(); float len = length(m), R = edge.z, k = edge.w; vec2 out1 = m / len, turn = vec2(-out1.y, out1.x);
    float r = 1.0 + (len - R) / k, along = atan(m.y, m.x) * R / k;
    if (r > 4.2) { gl_FragColor = vec4(0.0); return; }
    float window = smoothstep(4.2, 2.6, r), c = max(r, 0.5);
    // the lens: what is behind is seen farther out than it is, and a little turned; its colours a little apart
    vec2 s = p - (out1 * 1.55 / c + turn * 0.9 / c) * k * window;
    vec2 split = out1 * k * 0.045 * window * (1.0 + 3.0 * kick);
    vec4 col = look(s); col.r = look(s + split).r; col.b = look(s - split).b;
    col.rgb *= 1.0 - 0.75 * smoothstep(3.0, 1.0, r);
    float shadow = smoothstep(1.04, 0.98, r);
    col = mix(col, vec4(0.012, 0.02, 0.045, 1.0), shadow);
    // the dust round its side, and its disc seen almost edge on, crossing in front
    vec2 q = vec2(m.x, m.y / 0.07); float rq = 1.0 + (length(q) - R) / k;
    float front = dust(rq, atan(q.y, q.x) * R / k * 0.4) * (m.y > 0.0 ? 1.0 : 1.0 - shadow);
    float wisp = noise(vec2(along * 0.35 - time * 0.5, r * 3.0 + 50.0));
    float halo = dust(1.38 + (r - 1.0) * 0.95, along) * smoothstep(0.95, 1.12, r) * exp(-(r - 1.0) * 1.5) * (0.35 + 0.9 * wisp);
    vec3 hot = mix(vec3(0.84, 0.19, 0.29), vec3(1.0, 0.86, 0.62), clamp(front * 0.9 + halo * 1.1 * exp(-(r - 1.0) * 2.0), 0.0, 1.0));
    float ring = exp(-pow((r - 1.07) / 0.045, 2.0));
    float a = clamp((front * 0.8 + halo + ring * 0.9) * (0.7 + 0.15 * near + 0.7 * kick), 0.0, 1.0);
    // (whole as far as anything is bent, or the world under it would show through, twice)
    float shown = smoothstep(4.2, 4.0, r);
    gl_FragColor = vec4(col.rgb * (1.0 - a * 0.35) + mix(hot, vec3(1.0, 0.97, 0.88), ring * 0.8) * a * window, 1.0) * shown;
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
        uniforms, transparent: true, depthTest: false, blending: THREE.NoBlending, fragmentShader: LENS,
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
        vertexShader: `attribute vec3 seed; uniform float ratio; varying float a; varying float warm; ${LINE} ${place}
            void main() { float t = fract(seed.x + time * (0.07 + 0.08 * seed.y)), r = mix(3.9, 0.95, t * t); warm = seed.y;
                float angle = ((seed.z - 0.5) * screen.y * 1.7 + edge.w * (5.0 * t * t + 1.0) * 0.9) / edge.z;
                vec2 q = middle() + vec2(cos(angle), sin(angle)) * (edge.z + (r - 1.0) * edge.w);
                a = smoothstep(0.0, 0.2, t) * smoothstep(1.0, 0.93, t);
                gl_Position = on(q); gl_PointSize = ratio * (1.6 + 2.6 * seed.y) * (0.7 + 0.6 * t); }`,
        fragmentShader: `precision mediump float; varying float a; varying float warm;
            void main() { float s = smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)) * a;
                gl_FragColor = vec4(mix(vec3(0.97, 0.97, 0.94), vec3(1.0, 0.62, 0.5), warm) * s, s); }`,
    }));
    motes.frustumCulled = false;
    scene.add(plane, motes);
    let w = 0, h = 0;
    const t0 = performance.now();
    const frame = () => {
        raf = requestAnimationFrame(frame);
        const now = props.at(), src = props.source();
        if (now.w !== w || now.h !== h) { w = now.w; h = now.h; renderer.setSize(w, h, false); uniforms.screen.value.set(w, h); }
        const strip = Math.ceil(Math.min(w, now.x + now.r * 3.3));
        if (strip <= 0 || !src?.width) { renderer.setScissor(0, 0, w, h); renderer.clear(); return; }
        // (by night the drawing's sky is clear, over the stars: here it is filled, or what is bent would show twice)
        c.fillStyle = now.sky; c.fillRect(0, 0, TW, TH);
        const from = strip;
        c.drawImage(src, 0, 0, from * src.width / w, src.height, 0, 0, TW, TH);
        world.needsUpdate = true;
        uniforms.strip.value = from;
        uniforms.edge.value.set(now.x, now.y, now.big, now.r);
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
