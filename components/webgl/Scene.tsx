"use client";

/* =========================================================================
   NarrativeField — single self-contained WebGL component.
   Ports prototype/portfolio.html render loop 1:1 into R3F, then layers on
   Mesh v2.0 Phase 1 "visual character" passes (halo glow, organic node
   shape, breathing, curved/elastic connections, Gaming traveling pulse) —
   see C:\Users\dpawl\.claude\plans\dynamic-squishing-swan.md for the spec
   this answers. Node count / physics / data model are unchanged (Phase 2+
   territory), only rendering + per-frame motion of the existing buffers.
   No separate NodeField / Lines components — one useFrame, one source
   of truth, no cross-component state bridge.
   ========================================================================= */

import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  buildLayouts, buildEdges, sample,
  N, idlePhase, depthZ, sizes, accents, nodeCluster, aiClusterTarget,
  affinityBin, defiCluster, defiClusterTarget,
} from "@/lib/states";
import { useScrollStore } from "@/lib/scrollStore";
import { globalPlock } from "@/lib/audioCallbacks";

// ---- Point shader (organic "mercury droplet" core, not a perfect circle) ----
const PT_VERT = /* glsl */`
attribute float aSize;
attribute float aAccent;
attribute float aSeed;
varying float vAccent;
varying float vSeed;
uniform float uPR;
void main() {
  vAccent = aAccent;
  vSeed = aSeed;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPR * (260.0 / -mv.z);
}
`;

const PT_FRAG = /* glsl */`
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
uniform float uTime;
varying float vAccent;
varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  // subtle per-node, slowly-evolving radial wobble — "kropla rtęci pod
  // mikroskopem", never a perfect circle, never flashing/scaling.
  float ang = atan(c.y, c.x);
  float wob = 0.02 * sin(ang * 5.0 + uTime * 0.7 + vSeed * 6.2831);
  float d = length(c) - wob;
  float a = smoothstep(0.5, 0.40, d);
  if (a <= 0.001) discard;
  vec3 col = mix(uColor, uAccent, vAccent);
  gl_FragColor = vec4(col, a * uAlpha);
}
`;

// ---- Halo shader — reuses the SAME position/size/accent buffers as the
// core points, drawn larger + softer behind it. The halo, not the core dot,
// is meant to carry "breathing" — the dot itself never scales.
const HALO_VERT = /* glsl */`
attribute float aSize;
attribute float aAccent;
varying float vAccent;
uniform float uPR;
uniform float uHaloMul;
void main() {
  vAccent = aAccent;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPR * uHaloMul * (260.0 / -mv.z);
}
`;

const HALO_FRAG = /* glsl */`
uniform vec3 uColor;
uniform vec3 uAccent;
uniform float uAlpha;
varying float vAccent;
void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 1.6);
  if (a <= 0.001) discard;
  vec3 col = mix(uColor, uAccent, vAccent);
  gl_FragColor = vec4(col, a * uAlpha);
}
`;

// ---- Line shader — curved/elastic geometry (built in JS, see useFrame),
// sin-pulse everywhere except Gaming, where a traveling light-band signal
// (spec sec 13 — "błysk światła przesuwający się przez włókno") blends in.
const LN_VERT = /* glsl */`
attribute float aPhase;
attribute float aAlong;
attribute float aFade;
varying float vPhase;
varying float vAlong;
varying float vFade;
void main() {
  vPhase = aPhase;
  vAlong = aAlong;
  vFade = aFade;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const LN_FRAG = /* glsl */`
uniform vec3 uColor;
uniform float uOpacity;
uniform float uPulse;
uniform float uTime;
uniform float uTravel;
varying float vPhase;
varying float vAlong;
varying float vFade;
void main() {
  float p = 0.5 + 0.5 * sin(uTime * 2.2 + vPhase * 6.2831);
  // raised floor (0.35→0.6, 0.45→0.65): lines stay legible even off-pulse,
  // since smaller nodes now lean on them to read as a connected network.
  float aBase = uOpacity * mix(0.6, 1.0, p * uPulse + (1.0 - uPulse) * 0.65);

  // Gaming: a tight bright band travels along the wire (vAlong 0→1) instead
  // of the whole line blinking uniformly — "jak neuron, jak światłowód".
  float travelPos = fract(uTime * 1.4 + vPhase * 4.0);
  float d = abs(vAlong - travelPos);
  float travelBand = exp(-d * 40.0);
  float aTravel = uOpacity * min(1.0, mix(0.45, 1.4, travelBand));

  float a = mix(aBase, aTravel, uTravel) * vFade;
  if (a < 0.005) discard;
  gl_FragColor = vec4(uColor, a);
}
`;

// ---- Pre-allocated Color objects (zero GC in render loop) ----
const C_LIGHT    = new THREE.Color(0xF4F4F2);
const C_DARK     = new THREE.Color(0x0B0F1A);
const NODE_LIGHT = new THREE.Color(0x121212);
const NODE_DARK  = new THREE.Color(0xE7ECF7);
const LINE_LIGHT = new THREE.Color(0x131313);
const LINE_DARK  = new THREE.Color(0x8fb3ff);

// Gaming is STATE_NAMES index 4 — used to gate the traveling-pulse blend.
const GAMING_INDEX = 4;

// ---- Inner R3F component (must live inside Canvas) ----
function NarrativeField() {
  const { gl, camera, size } = useThree();

  // ---- aspect-aware framing -------------------------------------------
  // gl_PointSize in the point shader scales with 1/-mv.z (camera distance),
  // not with fov. The first version of this fix changed distance to solve
  // clipping on narrow viewports, which also blew up every point's pixel
  // size and merged the whole field into a single blob — a real regression
  // caught via Playwright screenshots. Distance must stay fixed at the
  // prototype's tuned 6.2 so point size never changes; only fov widens, and
  // only below the reference (landscape) aspect, so desktop framing is
  // untouched and narrow/portrait viewports just see a wider frustum.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const DIST = 6.2;
    const BASE_FOV = 48;
    const MIN_HALF_W = 2.5; // world half-width that must always stay visible

    cam.position.z = DIST;

    const baseFovRad = (BASE_FOV * Math.PI) / 180;
    const baseHalfW = DIST * Math.tan(baseFovRad / 2) * aspect;

    if (baseHalfW < MIN_HALF_W) {
      const neededHalfH = MIN_HALF_W / aspect;
      const neededFovRad = 2 * Math.atan(neededHalfH / DIST);
      cam.fov = THREE.MathUtils.clamp((neededFovRad * 180) / Math.PI, BASE_FOV, 100);
    } else {
      cam.fov = BASE_FOV;
    }
    cam.updateProjectionMatrix();
  }, [camera, size]);

  // geometry refs
  const ptGeoRef     = useRef<THREE.BufferGeometry>(null);
  const ptMatRef      = useRef<THREE.ShaderMaterial>(null);
  const haloGeoRef    = useRef<THREE.BufferGeometry>(null);
  const haloMatRef    = useRef<THREE.ShaderMaterial>(null);
  const lnGeoRef      = useRef<THREE.BufferGeometry>(null);
  const lnMatRef       = useRef<THREE.ShaderMaterial>(null);
  const lnMeshRef      = useRef<THREE.LineSegments>(null);

  // build layouts + edges — called ONCE, same seed = same result every time
  const layouts = useMemo(() => buildLayouts(), []);
  const edges   = useMemo(() => buildEdges(layouts), [layouts]);
  const E = edges.length / 2;

  // working buffers (allocated once). curPos seeds from the Seed layout so
  // the spring-steered movement model (see useFrame) doesn't "fly in" from
  // the origin on first mount.
  const curPos = useMemo(() => new Float32Array(layouts[0]), [layouts]);
  // per-node velocity for spring/steering movement — "ryby w akwarium", not
  // position = target (mesh-spec.md sec 5/"behavior": biggest forbidden mistake).
  const velocity = useMemo(() => new Float32Array(N * 3), []);

  // Transformation reorganization (mesh-spec sec 18): a lightweight boids
  // approximation, not a literal per-pair simulation (O(N²) every frame is
  // wasteful for a 4-quadrant regroup). Each of the 4 clusters gets one
  // O(N) pass computing its centroid + average velocity; every member node
  // then nudges toward both (cohesion + alignment) on top of its own
  // spring-to-target — reads as "stado ptaków decyduje się razem" without
  // pairwise separation checks.
  const clusterAgg = useMemo(() => ({
    cx: new Float32Array(4), cy: new Float32Array(4), cz: new Float32Array(4),
    vx: new Float32Array(4), vy: new Float32Array(4), vz: new Float32Array(4),
    n:  new Float32Array(4),
  }), []);

  // cosmetic-only per-node seed for the organic core wobble — purely
  // visual, doesn't need to match the prototype's RNG sequence. Scene.tsx
  // is mounted via `dynamic(..., { ssr: false })` (see NarrativeHome.tsx),
  // so plain Math.random() here carries no hydration-mismatch risk.
  const seeds = useMemo(() => {
    const a = new Float32Array(N);
    for (let i = 0; i < N; i++) a[i] = Math.random();
    return a;
  }, []);

  // edge length (normalized 0-1, measured on the pre-collapse Manifest
  // layout) — drives the Contact "far edges fade first" staged collapse
  // (mesh-spec sec 21). Computed once; cheap, E is small (~a few hundred).
  const edgeLenNorm = useMemo(() => {
    const L = layouts[8];
    const lens = new Float32Array(E);
    let max = 0.0001;
    for (let e = 0; e < E; e++) {
      const ia = edges[e * 2] * 3, ib = edges[e * 2 + 1] * 3;
      const dx = L[ia] - L[ib], dy = L[ia+1] - L[ib+1], dz = L[ia+2] - L[ib+2];
      const d = Math.sqrt(dx*dx + dy*dy + dz*dz);
      lens[e] = d;
      if (d > max) max = d;
    }
    for (let e = 0; e < E; e++) lens[e] /= max;
    return lens;
  }, [layouts, edges, E]);

  // Curved/elastic connections: each edge is now 2 segments through a
  // lerped midpoint (4 vertices) instead of 1 straight segment (2
  // vertices) — see plan sec 4. curveSign/curveMag are cosmetic-only,
  // same ssr:false reasoning as `seeds` above.
  const curveSign = useMemo(() => {
    const a = new Float32Array(E);
    for (let i = 0; i < E; i++) a[i] = Math.random() < 0.5 ? -1 : 1;
    return a;
  }, [E]);
  const curveMag = useMemo(() => {
    const a = new Float32Array(E);
    for (let i = 0; i < E; i++) a[i] = 0.03 + Math.random() * 0.05;
    return a;
  }, [E]);
  const curMid     = useMemo(() => new Float32Array(E * 3), [E]);
  const curMidInit = useMemo(() => new Uint8Array(E), [E]);

  const linePos = useMemo(() => new Float32Array(E * 4 * 3), [E]);
  const phase   = useMemo(() => {
    const p = new Float32Array(E * 4);
    for (let e = 0; e < E; e++) {
      const ph = Math.random();
      p[e * 4] = p[e * 4 + 1] = p[e * 4 + 2] = p[e * 4 + 3] = ph;
    }
    return p;
  }, [E]);
  const along = useMemo(() => {
    const a = new Float32Array(E * 4);
    for (let e = 0; e < E; e++) {
      a[e * 4] = 0; a[e * 4 + 1] = 0.5; a[e * 4 + 2] = 0.5; a[e * 4 + 3] = 1;
    }
    return a;
  }, [E]);
  // per-vertex fade for the Contact staged collapse (far → middle → local
  // edges disappear in sequence, not all at once) — starts fully visible.
  const fadeAttr = useMemo(() => {
    const a = new Float32Array(E * 4);
    a.fill(1);
    return a;
  }, [E]);

  // state refs (no re-renders)
  const progressRef    = useRef(0);
  const curProgRef     = useRef(0);
  const mouseRef       = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const creationRef    = useRef(0);
  const lastMoveAtRef  = useRef(-Infinity);
  const isDarkRef      = useRef(false);
  // Gaming traffic bursts (mesh-spec sec 13): calm baseline travel most of
  // the time, with a 1s spike of intensity every 4-7s — "peak traffic", not
  // a constant signal.
  const nextBurstAtRef = useRef(Infinity);
  const burstEndAtRef  = useRef(0);
  // Dynamic node count growth (mesh-spec sec 6/7/8) — see useFrame.
  const visibleCountRef = useRef(1);

  // CLAUDE.md §4b perf TODO: degrade node count / drop the line web on weak
  // devices. Viewport width is a cheap, reliable-enough proxy for "this is
  // a phone, not a desktop" without a fragile GPU-sniffing API; computed
  // once on mount (not per-frame) and re-checked on resize/orientation.
  const nodeCapRef     = useRef(1);
  const linesOffRef    = useRef(false);
  useEffect(() => {
    const recompute = () => {
      const w = window.innerWidth;
      if (w < 480)      { nodeCapRef.current = 0.55; linesOffRef.current = true;  }
      else if (w < 768) { nodeCapRef.current = 0.75; linesOffRef.current = false; }
      else              { nodeCapRef.current = 1.0;  linesOffRef.current = false; }
    };
    recompute();
    window.addEventListener("resize", recompute);
    return () => window.removeEventListener("resize", recompute);
  }, []);

  // reactive, not a one-time read — spec sec 19's visible toggle must take
  // effect immediately, not just the OS-level prefers-reduced-motion.
  const reduceMotionRef = useRef(useScrollStore.getState().reduceMotion);

  // subscribe to scroll store without re-renders
  const menuOpenRef = useRef(false);
  const aiStepRef   = useRef(0);
  const defiStepRef = useRef(0);
  useEffect(() =>
    useScrollStore.subscribe((s) => { progressRef.current = s.progress; })
  , []);
  useEffect(() =>
    useScrollStore.subscribe((s) => { menuOpenRef.current = s.menuOpen; })
  , []);
  useEffect(() =>
    useScrollStore.subscribe((s) => { reduceMotionRef.current = s.reduceMotion; })
  , []);
  useEffect(() =>
    useScrollStore.subscribe((s) => { aiStepRef.current = s.aiStep; })
  , []);
  useEffect(() =>
    useScrollStore.subscribe((s) => { defiStepRef.current = s.defiStep; })
  , []);

  // clean up is-dark on unmount so subpages don't inherit the Gaming dark class
  useEffect(() => () => { document.body.classList.remove("is-dark"); }, []);

  // mouse → hero creation pulse + plock
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current.tx = (e.clientX / window.innerWidth  - 0.5) * 2;
      mouseRef.current.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
      if (progressRef.current < 0.10) lastMoveAtRef.current = performance.now();
      if (progressRef.current < 0.12) globalPlock();
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // scratch colors (reused every frame, no allocations)
  const tmpBg   = useMemo(() => new THREE.Color(), []);
  const tmpNode = useMemo(() => new THREE.Color(), []);
  const tmpLine = useMemo(() => new THREE.Color(), []);

  // ---- uniforms ----
  const ptUniforms = useMemo(() => ({
    uColor:  { value: new THREE.Color(0x121212) },
    uAccent: { value: new THREE.Color(0x2f6bff) },
    uAlpha:  { value: 0.9 },
    uPR:     { value: gl.getPixelRatio() },
    uTime:   { value: 0 },
  }), [gl]);

  const haloUniforms = useMemo(() => ({
    uColor:   { value: new THREE.Color(0x121212) },
    uAccent:  { value: new THREE.Color(0x2f6bff) },
    uAlpha:   { value: 0 },
    uPR:      { value: gl.getPixelRatio() },
    uHaloMul: { value: 2.0 },
  }), [gl]);

  const lnUniforms = useMemo(() => ({
    uColor:   { value: new THREE.Color(0x222222) },
    uOpacity: { value: 0.0 },
    uPulse:   { value: 0.0 },
    uTime:    { value: 0.0 },
    uTravel:  { value: 0.0 },
  }), []);

  useFrame(({ clock, gl: renderer }) => {
    // menu takeover: mesh freezes completely (spec sec 4) — skip the whole
    // update, leaving the last rendered frame untouched.
    if (menuOpenRef.current) return;

    const reduceMotion = reduceMotionRef.current;
    const time = reduceMotion ? 0 : clock.getElapsedTime();

    // Lenis already smooths the raw scroll input (lerp 0.07); stacking an
    // equally slow second lerp here used to double the settle time (~1-2s
    // of visible trailing). But removing all local smoothing made the mesh
    // snap instantly on every discrete jump (e.g. the transformation freeze
    // catch-up), which read as glitchy/too fast. A single light lerp here
    // (much faster than Lenis's own 0.07) absorbs those jumps without
    // reintroducing the old lag.
    // User feedback: mesh reacted too fast and sometimes overshot into the
    // wrong intermediate shape mid-transition. Lowered toward the slower
    // end of the documented safe range (0.2-0.6) instead of reaching back
    // for the old laggy 0.07.
    const ls = reduceMotion ? 1 : 0.22;
    curProgRef.current += (progressRef.current - curProgRef.current) * ls;
    const prog = curProgRef.current;

    // smooth mouse — disabled under reduce motion: no camera-like parallax
    const m = mouseRef.current;
    if (reduceMotion) {
      m.x = 0; m.y = 0;
    } else {
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
    }
    // Hero emergence (mesh-spec sec 6/"Pierwszy ruch myszy"): nodes should
    // rise out of darkness over ~0.7-1.2s and settle back down the same
    // way, never an instant flash. Chases a 0/1 target instead of jumping.
    const wantCreation = (performance.now() - lastMoveAtRef.current < 900) ? 1 : 0;
    creationRef.current += (wantCreation - creationRef.current) * 0.06;

    const sv = sample(prog);

    // DeFi build-sequence (spec sec 5 / blueprint "construction sequence"):
    // the mesh ramps up alpha/lines in step with the DOM cards (Wallet →
    // NFT → Tx → Contract → Production), instead of sitting at one flat
    // opacity for the whole chapter — the system visibly assembles itself.
    const inDefi = sv.segA === 5;
    const defiBuilt = inDefi ? Math.min(1, defiStepRef.current / 5) : 1;
    const defiRamp = inDefi ? 0.35 + 0.65 * defiBuilt : 1;

    // gate for the physical gravity-well pull below — only meaningful while
    // DeFi is actually one side of the current segment.
    const defiActive = !reduceMotion && (sv.segA === 5 || sv.segB === 5);

    // Dynamic node count (mesh-spec sec 6/7/8: 1 → ~20 → ~120 → ~400 across
    // Hero/Formation/Complexity). True per-chapter allocation isn't worth
    // the buffer-management cost for a fixed N=260 pool, so this reveals an
    // increasing prefix of the existing pool instead — "the system is
    // growing", not just calmer/busier at a fixed size. Seed→Hero ramps
    // 1→~12%, Hero→Map ramps to ~55%, Map→Enterprise ramps to 100%; every
    // later chapter stays at the full pool (spec's growth phase is over by
    // then). visibleCountRef eases toward the target so the count doesn't
    // pop node-by-node visibly.
    let desiredCount = N;
    if (sv.segA === 0) desiredCount = 1 + (N * 0.12 - 1) * sv.segT;
    else if (sv.segA === 1) desiredCount = N * 0.12 + N * 0.43 * sv.segT;
    else if (sv.segA === 2) desiredCount = N * 0.55 + N * 0.45 * sv.segT;
    visibleCountRef.current += (desiredCount - visibleCountRef.current) * (reduceMotion ? 1 : 0.08);
    const perfCap = Math.round(N * nodeCapRef.current);
    const visibleCount = Math.max(1, Math.min(perfCap, Math.round(visibleCountRef.current)));

    // Breathing (Mesh v2.0 spec sec 4 / "punkt nie powinien oddychać przez
    // skalowanie") — a slow 4s glow pulse on the stillest states (Seed,
    // Hero, Contact). Core point size never changes; only halo + a sliver
    // of core alpha move.
    const { segA: a, segB: b, segT: t } = sv;
    const breathStates = a === 0 || a === 1 || a === 9;
    const breath = (breathStates && !reduceMotion)
      ? 0.975 + 0.025 * Math.sin(time * (Math.PI / 2))
      : 1;

    const nodeAlpha = sv.nodeAlpha * defiRamp + creationRef.current * 0.15;
    const lineOpacity = sv.lineOp * defiRamp;

    // background color
    tmpBg.copy(C_LIGHT).lerp(C_DARK, sv.dark);
    renderer.setClearColor(tmpBg, 1);

    // body.is-dark class (guard against redundant DOM writes)
    const wantDark = sv.dark > 0.55;
    if (wantDark !== isDarkRef.current) {
      isDarkRef.current = wantDark;
      document.body.classList.toggle("is-dark", wantDark);
    }

    // point material (core)
    if (ptMatRef.current) {
      tmpNode.copy(NODE_LIGHT).lerp(NODE_DARK, sv.dark);
      ptMatRef.current.uniforms.uColor.value.copy(tmpNode);
      ptMatRef.current.uniforms.uAlpha.value = nodeAlpha * (0.94 + 0.06 * breath);
      ptMatRef.current.uniforms.uTime.value = time;
    }

    // halo material — same color, much softer/larger, breathing lives here
    if (haloMatRef.current) {
      haloMatRef.current.uniforms.uColor.value.copy(tmpNode);
      haloMatRef.current.uniforms.uAlpha.value = nodeAlpha * 0.22 * breath;
    }

    // line material
    if (lnMatRef.current) {
      tmpLine.copy(LINE_LIGHT).lerp(LINE_DARK, sv.dark);
      lnMatRef.current.uniforms.uColor.value.copy(tmpLine);
      lnMatRef.current.uniforms.uOpacity.value = lineOpacity;
      lnMatRef.current.uniforms.uPulse.value   = reduceMotion ? 0 : sv.pulse;
      lnMatRef.current.uniforms.uTime.value    = time;

      // Gaming traffic bursts (mesh-spec sec 13): calm baseline most of the
      // time, brief 1s spikes of intensity every 4-7s ("peak traffic"),
      // instead of one constant travel signal for the whole chapter.
      const inGaming = !reduceMotion && (a === GAMING_INDEX || b === GAMING_INDEX);
      if (inGaming) {
        if (nextBurstAtRef.current === Infinity) {
          nextBurstAtRef.current = time + 1.2 + Math.random() * 1.5;
        }
        if (time > nextBurstAtRef.current) {
          burstEndAtRef.current = time + 1.0;
          nextBurstAtRef.current = time + 1.0 + 4 + Math.random() * 3;
        }
        const burstActive = time < burstEndAtRef.current;
        lnMatRef.current.uniforms.uTravel.value = burstActive ? 1.0 : 0.35;
      } else {
        nextBurstAtRef.current = Infinity;
        lnMatRef.current.uniforms.uTravel.value = 0;
      }

      // additive blending for gaming dark section glow
      const wantAdd = sv.dark > 0.5;
      if (wantAdd && lnMatRef.current.blending !== THREE.AdditiveBlending) {
        lnMatRef.current.blending = THREE.AdditiveBlending;
        lnMatRef.current.needsUpdate = true;
      } else if (!wantAdd && lnMatRef.current.blending !== THREE.NormalBlending) {
        lnMatRef.current.blending = THREE.NormalBlending;
        lnMatRef.current.needsUpdate = true;
      }
    }

    // compute animated node positions (lerp + idle oscillation + mouse parallax)
    const LA = layouts[a], LB = layouts[b];
    const idleAmp = reduceMotion ? 0 : 0.045;
    const px = m.x * 0.32, py = m.y * 0.32;

    // AI chapter (spec sec 6 / blueprint "peak chaos → order"): nodes carry
    // extra deterministic jitter that settles to zero as the DOM sequence
    // advances (Chaos → Clustering → Patterns → Interfaces) — the canvas
    // itself visibly calms down, it isn't just a static backdrop here.
    const inAi = a === 6 && !reduceMotion;
    const aiSettle = inAi ? 1 - Math.min(1, aiStepRef.current / 4) : 0;
    const jitterAmp = aiSettle * 0.4;

    // AI semantic clustering (mesh-spec sec 15/16): as aiStep climbs 0→4
    // ("Chaos → Clustering → Patterns → Interfaces", driven by ChapterAI's
    // own IntersectionObserver), nodes blend from the chaotic AI disk
    // position toward their affinity group's pentagon slot — "node o
    // podobnej wartości zbliżają się", not just calmer jitter.
    const aiClusterBlend = (!reduceMotion && (a === 6 || b === 6))
      ? Math.min(1, aiStepRef.current / 4)
      : 0;

    // Movement model (mesh-spec sec 5): never position = target. Each node
    // has a target it steers toward with inertia/lag — "ryby w akwarium",
    // not points snapping from A to B. A per-node noise-ish field (cheap
    // 2-octave sin/cos lattice, not true Simplex, but direction-varying and
    // non-uniform across nodes/time the way a noise field reads) replaces
    // the old literal single-frequency idle oscillation.
    // Slightly less stiff / more damped than before — the previous values
    // let nodes overshoot their goal and visibly "ring" past the correct
    // shape before settling back into it, reported as sometimes landing in
    // the wrong shape mid-transition.
    const STIFF = 0.13;
    const DAMP  = 0.86;

    // Boids aggregate pass (see clusterAgg comment above) — only worth the
    // O(N) cost while Transformation is actually entering/active.
    const inTransformation = !reduceMotion && (a === 7 || b === 7);
    const { cx, cy, cz, vx: cvx, vy: cvy, vz: cvz, n: cn } = clusterAgg;
    if (inTransformation) {
      cx.fill(0); cy.fill(0); cz.fill(0); cvx.fill(0); cvy.fill(0); cvz.fill(0); cn.fill(0);
      for (let i = 0; i < N; i++) {
        const c = nodeCluster[i], i3 = i * 3;
        cx[c] += curPos[i3]; cy[c] += curPos[i3+1]; cz[c] += curPos[i3+2];
        cvx[c] += velocity[i3]; cvy[c] += velocity[i3+1]; cvz[c] += velocity[i3+2];
        cn[c]++;
      }
      for (let c = 0; c < 4; c++) {
        if (cn[c] > 0) {
          cx[c] /= cn[c]; cy[c] /= cn[c]; cz[c] /= cn[c];
          cvx[c] /= cn[c]; cvy[c] /= cn[c]; cvz[c] /= cn[c];
        }
      }
    }

    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      let laX = LA[i3],   laY = LA[i3+1],   laZ = LA[i3+2];
      let lbX = LB[i3],   lbY = LB[i3+1],   lbZ = LB[i3+2];
      if (aiClusterBlend > 0.001) {
        if (a === 6) {
          laX += (aiClusterTarget[i3]   - laX) * aiClusterBlend;
          laY += (aiClusterTarget[i3+1] - laY) * aiClusterBlend;
          laZ += (aiClusterTarget[i3+2] - laZ) * aiClusterBlend;
        }
        if (b === 6) {
          lbX += (aiClusterTarget[i3]   - lbX) * aiClusterBlend;
          lbY += (aiClusterTarget[i3+1] - lbY) * aiClusterBlend;
          lbZ += (aiClusterTarget[i3+2] - lbZ) * aiClusterBlend;
        }
      }

      // DeFi gravity wells (mesh-spec sec 14): a node's well is "live" once
      // the build-sequence has reached its stage — binary, not a smooth
      // ramp, since the spring/steering movement model already eases the
      // approach naturally (no manual lerp-in needed on top of it).
      if (defiActive && defiStepRef.current > defiCluster[i]) {
        if (a === 5) {
          laX = defiClusterTarget[i3]; laY = defiClusterTarget[i3+1]; laZ = defiClusterTarget[i3+2];
        }
        if (b === 5) {
          lbX = defiClusterTarget[i3]; lbY = defiClusterTarget[i3+1]; lbZ = defiClusterTarget[i3+2];
        }
      }
      const tx = laX + (lbX - laX) * t;
      const ty = laY + (lbY - laY) * t;
      const tz = laZ + (lbZ - laZ) * t;
      const ph = idlePhase[i];

      let jx = 0, jy = 0;
      if (jitterAmp > 0.001) {
        jx = Math.sin(ph * 3.7 + i * 0.013) * jitterAmp;
        jy = Math.cos(ph * 2.9 + i * 0.021) * jitterAmp;
      }

      // direction field: each node samples a slowly-rotating angle from its
      // own phase + position + time, so neighbors drift coherently rather
      // than each oscillating independently — the "organism breathing".
      const fieldAngle =
        Math.sin(tx * 0.35 + time * 0.18 + ph) +
        Math.cos(ty * 0.35 - time * 0.13 + ph * 1.7);
      const fx = Math.cos(fieldAngle) * idleAmp;
      const fy = Math.sin(fieldAngle) * idleAmp;

      const goalX = tx + fx + px * (0.5 + depthZ[i]) + jx;
      const goalY = ty + fy + py * (0.5 + depthZ[i]) + jy;
      const goalZ = tz;

      if (reduceMotion) {
        // accessibility: no spring lag, no field drift — direct placement.
        velocity[i3] = velocity[i3+1] = velocity[i3+2] = 0;
        curPos[i3] = goalX; curPos[i3+1] = goalY; curPos[i3+2] = goalZ;
        continue;
      }

      // per-node response variance (own "personality" — none react in
      // perfect lockstep) + spring-toward-goal + damping, never a snap.
      const stiff = STIFF * (0.7 + 0.3 * Math.sin(ph * 2.3));
      let vx = (velocity[i3]   + (goalX - curPos[i3])   * stiff) * DAMP;
      let vy = (velocity[i3+1] + (goalY - curPos[i3+1]) * stiff) * DAMP;
      let vz = (velocity[i3+2] + (goalZ - curPos[i3+2]) * stiff) * DAMP;

      // boids nudge: align with the cluster's average heading, cohere
      // toward its centroid — same cluster index already used by the quad
      // layout itself, so this never fights the keyframe target.
      if (inTransformation) {
        const c = nodeCluster[i];
        vx += (cvx[c] - vx) * 0.10 + (cx[c] - curPos[i3])   * 0.015;
        vy += (cvy[c] - vy) * 0.10 + (cy[c] - curPos[i3+1]) * 0.015;
        vz += (cvz[c] - vz) * 0.10 + (cz[c] - curPos[i3+2]) * 0.015;
      }

      velocity[i3] = vx; velocity[i3+1] = vy; velocity[i3+2] = vz;

      curPos[i3]   += vx;
      curPos[i3+1] += vy;
      curPos[i3+2] += vz;
    }

    if (ptGeoRef.current) {
      (ptGeoRef.current.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      ptGeoRef.current.setDrawRange(0, visibleCount);
    }
    if (haloGeoRef.current) {
      (haloGeoRef.current.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      haloGeoRef.current.setDrawRange(0, visibleCount);
    }

    // update line endpoints from current animated positions — curved,
    // elastic midpoint (spec sec on "połączenia": "nić, nie linia UML";
    // "linia się napręża, potem wraca" — see plan sec 4).
    if (lnMeshRef.current) {
      if (lineOpacity > 0.005 && !linesOffRef.current) {
        lnMeshRef.current.visible = true;

        // Contact staged collapse (mesh-spec sec 21): far edges vanish
        // first, then middle, then local — not all edges fading uniformly.
        // a===8 (Manifest) → b===9 (Contact) is the only transition this
        // applies to; collapseT is just that segment's eased t.
        const isCollapsing = a === 8 && b === 9;
        const collapseT = t;

        for (let ed = 0; ed < E; ed++) {
          const ea = edges[ed*2], eb = edges[ed*2+1];
          const iA = ea * 3, iB = eb * 3;
          const ax = curPos[iA],   ay = curPos[iA+1], az = curPos[iA+2];
          const bx = curPos[iB],   by = curPos[iB+1], bz = curPos[iB+2];

          // Single fade combines three independent reasons a connection
          // should dim: staged collapse (Contact), crossing an AI affinity
          // group once clustering has pulled the two ends apart, crossing a
          // DeFi gravity well once one end has already fallen into one —
          // multiplied, not overwritten, so all three can stack.
          let fade = (ea < visibleCount && eb < visibleCount) ? 1 : 0;
          if (isCollapsing) {
            const fadeOutPoint = 0.15 + 0.85 * (1 - edgeLenNorm[ed]);
            if (collapseT <= fadeOutPoint - 0.15) fade = 1;
            else if (collapseT >= fadeOutPoint) fade = 0;
            else fade = 1 - (collapseT - (fadeOutPoint - 0.15)) / 0.15;
          }
          if (aiClusterBlend > 0.01 && affinityBin[ea] !== affinityBin[eb]) {
            fade *= 1 - aiClusterBlend;
          }
          if (defiActive) {
            const aLive = defiStepRef.current > defiCluster[ea];
            const bLive = defiStepRef.current > defiCluster[eb];
            if ((aLive || bLive) && defiCluster[ea] !== defiCluster[eb]) fade *= 0.15;
          }
          const fi = ed * 4;
          fadeAttr[fi] = fadeAttr[fi+1] = fadeAttr[fi+2] = fadeAttr[fi+3] = fade;

          const dx = bx - ax, dy = by - ay;
          const len = Math.sqrt(dx*dx + dy*dy) || 0.0001;
          const px2 = -dy / len, py2 = dx / len;
          const offset = curveMag[ed] * len * curveSign[ed];

          const tx = (ax + bx) * 0.5 + px2 * offset;
          const ty = (ay + by) * 0.5 + py2 * offset;
          const tz = (az + bz) * 0.5;

          const ci = ed * 3;
          if (!curMidInit[ed]) {
            curMid[ci] = tx; curMid[ci+1] = ty; curMid[ci+2] = tz;
            curMidInit[ed] = 1;
          } else {
            curMid[ci]   += (tx - curMid[ci])   * 0.12;
            curMid[ci+1] += (ty - curMid[ci+1]) * 0.12;
            curMid[ci+2] += (tz - curMid[ci+2]) * 0.12;
          }

          const o = ed * 12;
          linePos[o]    = ax;          linePos[o+1]  = ay;          linePos[o+2]  = az;
          linePos[o+3]  = curMid[ci];  linePos[o+4]  = curMid[ci+1]; linePos[o+5] = curMid[ci+2];
          linePos[o+6]  = curMid[ci];  linePos[o+7]  = curMid[ci+1]; linePos[o+8] = curMid[ci+2];
          linePos[o+9]  = bx;          linePos[o+10] = by;          linePos[o+11] = bz;
        }
        if (lnGeoRef.current) {
          (lnGeoRef.current.attributes.position as THREE.BufferAttribute).needsUpdate = true;
          (lnGeoRef.current.attributes.aFade as THREE.BufferAttribute).needsUpdate = true;
        }
      } else {
        lnMeshRef.current.visible = false;
      }
    }
  });

  return (
    <>
      {/* Halo — soft, larger, behind the core point */}
      <points>
        <bufferGeometry ref={haloGeoRef}>
          <bufferAttribute attach="attributes-position" args={[curPos,  3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-aSize"    args={[sizes,   1]} />
          <bufferAttribute attach="attributes-aAccent"  args={[accents, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={haloMatRef}
          vertexShader={HALO_VERT}
          fragmentShader={HALO_FRAG}
          uniforms={haloUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
        />
      </points>

      {/* Core points — small, sharp-ish, organically wobbling */}
      <points>
        <bufferGeometry ref={ptGeoRef}>
          <bufferAttribute attach="attributes-position" args={[curPos,  3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-aSize"    args={[sizes,   1]} />
          <bufferAttribute attach="attributes-aAccent"  args={[accents, 1]} />
          <bufferAttribute attach="attributes-aSeed"    args={[seeds,   1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={ptMatRef}
          vertexShader={PT_VERT}
          fragmentShader={PT_FRAG}
          uniforms={ptUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
        />
      </points>

      {/* Lines */}
      <lineSegments ref={lnMeshRef}>
        <bufferGeometry ref={lnGeoRef}>
          <bufferAttribute attach="attributes-position" args={[linePos, 3]} usage={THREE.DynamicDrawUsage} />
          <bufferAttribute attach="attributes-aPhase"   args={[phase,   1]} />
          <bufferAttribute attach="attributes-aAlong"   args={[along,   1]} />
          <bufferAttribute attach="attributes-aFade"    args={[fadeAttr, 1]} usage={THREE.DynamicDrawUsage} />
        </bufferGeometry>
        <shaderMaterial
          ref={lnMatRef}
          vertexShader={LN_VERT}
          fragmentShader={LN_FRAG}
          uniforms={lnUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
        />
      </lineSegments>
    </>
  );
}

// ---- Canvas wrapper ----
export default function Scene() {
  return (
    <Canvas
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 0 }}
      camera={{ fov: 48, near: 0.1, far: 100, position: [0, 0, 6.2] }}
      dpr={[1, Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio : 1)]}
      frameloop="always"
      // antialias is dead weight here: every point already self-antialiases
      // via the shader's smoothstep soft-circle edge, and lines are thin
      // alpha-blended segments where MSAA buys almost nothing visible —
      // turning it off is a meaningful, free fill-rate win on every GPU.
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // set correct background immediately — no black flash on first frame
        gl.setClearColor(new THREE.Color(0xF4F4F2), 1);
      }}
    >
      <NarrativeField />
    </Canvas>
  );
}
