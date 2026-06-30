/* State machine — single source of truth for WebGL + audio.
   scrollProgress → sample(p) → { WebGL uniforms, audio params }
   Numbers ported 1:1 from prototype/portfolio.html. */

export const N = 260;
export const STATES = 10;

// Aligned to the 9 equal-height (100vh) chapters in NarrativeHome.tsx:
// chapter k spans progress [(k-1)/9, k/9]. Each stop sits at chapter k's
// midpoint (k-0.5)/9, so the transition into that chapter's state is half
// done by its start and fully settled by its midpoint — the mesh reads
// correctly for the second half of every chapter instead of perpetually
// trailing one chapter behind (the previous bug: gaps didn't match the
// equal chapter heights, so the mesh was still finishing last chapter's
// transition for most of the time the current chapter's text was on screen).
export const STOPS = [0.0000, 0.0556, 0.1667, 0.2778, 0.3889, 0.5000, 0.6111, 0.7222, 0.8333, 0.9444] as const;

export const STATE_NAMES = [
  "Seed", "Hero", "Complexity Map", "Enterprise",
  "Gaming", "DeFi", "AI", "Transformation", "Manifest", "Contact",
] as const;

/** Per-state visual parameters (10 values each, aligned to STOPS) */
export const P = {
  nodeAlpha: [0.85, 0.85, 0.95, 0.72, 1.00, 0.45, 0.95, 1.00, 0.00, 0.85],
  // Wireframe reference (wireframes/01, 02) shows sparse, mostly disconnected
  // dot fields — lines only read as a deliberate network in the dark
  // "Millions matter"-style chapter (Gaming). Every other chapter keeps just
  // enough line opacity to hint at structure without forming a solid web.
  lineOp:    [0.00, 0.05, 0.12, 0.08, 0.90, 0.20, 0.30, 0.15, 0.00, 0.00],
  pulse:     [0.00, 0.00, 0.12, 0.08, 1.00, 0.20, 0.30, 0.18, 0.00, 0.00],
  dark:      [0.00, 0.00, 0.00, 0.00, 1.00, 0.10, 0.00, 0.00, 0.00, 0.00],
} as const;

/** Per-state ambient audio parameters (10 values each) */
export const AMB = {
  vol:   [0.015, 0.05, 0.10, 0.045, 0.12, 0.07, 0.13, 0.10, 0.025, 0.06],
  cut:   [220,   360,  1500, 320,   2600, 820,  2200, 1300, 260,   640 ],
  noise: [0.005, 0.012, 0.03, 0.007, 0.05, 0.018, 0.085, 0.02, 0.004, 0.012],
} as const;

/* ---- seeded RNG (stable layouts across reloads) ---- */
let _s = 1337;
function rnd() { _s = (_s * 1664525 + 1013904223) % 4294967296; return _s / 4294967296; }
function rrange(a: number, b: number) { return a + (b - a) * rnd(); }
function gauss() { return (rnd() + rnd() + rnd() + rnd() - 2) / 2; }

/* ---- per-node auxiliary data (values filled by buildLayouts) ---- */
export const nodeCluster = new Int8Array(N);
export const idlePhase   = new Float32Array(N);
export const depthZ      = new Float32Array(N);
export const sizes       = new Float32Array(N);
export const accents     = new Float32Array(N);

// AI semantic clustering (mesh-spec sec 15/16): each node gets a 0-1
// "semanticAffinity" and is bucketed into one of 5 affinity groups.
// aiClusterTarget holds where that node sits once its group has "found
// itself" — Scene.tsx blends the AI layout's chaos position toward this
// target as the chapter's scroll-driven aiStep (0-4) advances, so the AI
// canvas visibly organizes by similarity instead of just calming its
// jitter. Independent hash (not the shared seeded `rnd()` sequence) so
// adding this never perturbs any other layout/size that already existed.
export const semanticAffinity = new Float32Array(N);
export const affinityBin      = new Int8Array(N);
export const aiClusterTarget  = new Float32Array(N * 3);
function hash01(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// DeFi physical hierarchy (mesh-spec sec 14): Wallet → NFT → Transactions →
// Smart Contracts → Production aren't UI labels here, they're 5 physical
// gravity wells nodes get pulled into one at a time as ChapterDeFi's
// build-sequence advances (Scene.tsx gates each well by `defiStep`).
export const DEFI_STAGES = 5;
export const defiCluster       = new Int8Array(N);
export const defiClusterTarget = new Float32Array(N * 3);

/* ---- keyframe layouts ---- */
const quadC: [number, number][] = [[-1.85, 0.95], [1.85, 0.95], [-1.85, -0.95], [1.85, -0.95]];

export function buildLayouts(): Float32Array[] {
  // Reset seed — layouts are always identical across calls (same as prototype)
  _s = 1337;

  // ① idlePhase + depthZ for ALL nodes first — matches prototype RNG sequence exactly
  for (let i = 0; i < N; i++) {
    nodeCluster[i] = i % 4;
    idlePhase[i]   = rnd() * 6.2831;
    depthZ[i]      = rrange(-0.6, 0.6);
  }

  const layouts: Float32Array[] = Array.from({ length: STATES }, () => new Float32Array(N * 3));

  // ② layout positions for all nodes — same RNG call sequence as prototype
  for (let i = 0; i < N; i++) {
    const i3 = i * 3;
    let ang = rnd() * 6.2831, rad: number;

    // s0 SEED — center offset slightly (not gauss-random, a fixed constant)
    // so the resting cluster isn't dead-center: "to wygląda sztucznie"
    // (Mesh v2.0 spec). ~48-52% framing, subtle enough to still read as
    // "one point."
    layouts[0][i3]   = 0.04 + gauss() * 0.05;
    layouts[0][i3+1] = -0.03 + gauss() * 0.05;
    layouts[0][i3+2] = depthZ[i] * 0.2;

    // s1 HERO — wider, sqrt-distributed disk (sparse, not a tight blob)
    rad = Math.sqrt(rnd()) * 1.5;
    layouts[1][i3]   = 1.55 + Math.cos(ang) * rad;
    layouts[1][i3+1] = -0.15 + Math.sin(ang) * rad;
    layouts[1][i3+2] = depthZ[i] * 0.4;

    // s2 COMPLEXITY MAP — spread wider so points stay individually
    // distinguishable across the whole panel (wireframe: sparse grid of dots)
    layouts[2][i3]   = rrange(-1.0, 3.6) + gauss() * 0.3;
    layouts[2][i3+1] = rrange(-2.3, 2.4);
    layouts[2][i3+2] = depthZ[i] * 0.7;

    // s3 ENTERPRISE
    rad = Math.sqrt(rnd()) * 1.7;
    ang = rnd() * 6.2831;
    layouts[3][i3]   = 1.5 + Math.cos(ang) * rad * 1.1;
    layouts[3][i3+1] = 0.45 + Math.sin(ang) * rad * 0.8;
    layouts[3][i3+2] = depthZ[i] * 0.6;

    // s4 GAMING
    rad = Math.sqrt(rnd()) * 1.5;
    ang = rnd() * 6.2831;
    layouts[4][i3]   = 1.05 + Math.cos(ang) * rad;
    layouts[4][i3+1] = Math.sin(ang) * rad * 0.85;
    layouts[4][i3+2] = depthZ[i] * 1.4;

    // s5 DEFI — taller band (was flattened into a thin horizontal smear)
    layouts[5][i3]   = rrange(-2.8, 2.8);
    layouts[5][i3+1] = 0.9 + gauss() * 0.9;
    layouts[5][i3+2] = depthZ[i] * 0.5 - 0.5;

    // s6 AI
    rad = Math.sqrt(rnd()) * 2.6;
    const a6 = rnd() * 6.2831;
    layouts[6][i3]   = 0.6 + Math.cos(a6) * rad;
    layouts[6][i3+1] = Math.sin(a6) * rad * 0.95;
    layouts[6][i3+2] = depthZ[i] * 0.9;

    // s7 TRANSFORMATION — uniform-filled disk (not gaussian-concentrated)
    // and a wider radius: per user feedback, the 4 clusters should read as
    // scattered/broken-apart groups, not 4 tight glowing cores. 0.7 still
    // leaves a safe margin under the 0.95 vertical half-gap between corners.
    const c = quadC[nodeCluster[i]];
    rad = Math.sqrt(rnd()) * 0.7;
    const a7 = rnd() * 6.2831;
    layouts[7][i3]   = c[0] + Math.cos(a7) * rad;
    layouts[7][i3+1] = c[1] + Math.sin(a7) * rad * 0.9;
    layouts[7][i3+2] = depthZ[i] * 0.5;

    // s8 MANIFEST — was a fully independent uniform scatter across the
    // whole canvas, unrelated to nodeCluster. Since the Transformation→
    // Manifest blend lerps each node's s7 position toward its OWN s8
    // position, an independent-random target meant the 4 readable quad
    // clusters dissolved into a diffuse, structureless cloud partway
    // through the transition/dwell (confirmed via screenshots: clean 4
    // clusters right at the s7 stop, fully diffuse within ~3s of scrolling
    // a little further into the s7→s8 blend) — the opposite of the
    // intended "clusters lingering" echo. Now built from the same quadC
    // corners as s7, just with a looser radius (1.15 vs s7's 0.7) so the
    // groups relax/spread apart without losing their identity.
    const c8 = quadC[nodeCluster[i]];
    const rad8 = Math.sqrt(rnd()) * 1.15;
    const a8 = rnd() * 6.2831;
    layouts[8][i3]   = c8[0] + Math.cos(a8) * rad8;
    layouts[8][i3+1] = c8[1] + Math.sin(a8) * rad8 * 0.9;
    layouts[8][i3+2] = depthZ[i] * 0.9;

    // s9 CONTACT — loop closure: every node returns to the same slightly
    // off-center point as s0 SEED (not exact world origin, not off to the
    // side like Hero) — "dokładnie ten sam obraz."
    layouts[9][i3]   = 0.04 + gauss() * 0.05;
    layouts[9][i3+1] = -0.03 + gauss() * 0.05;
    layouts[9][i3+2] = depthZ[i] * 0.2;
  }

  // ③ sizes AFTER layouts — matches prototype RNG sequence exactly.
  // Bounds shrunk again (user feedback: still a bit too large) — same RNG
  // draw per node, just a smaller pixel range.
  for (let i = 0; i < N; i++) {
    sizes[i]   = i % 14 === 0 ? rrange(0.5, 0.7) : i % 23 === 0 ? rrange(0.6, 0.85) : rrange(0.3, 0.55);
    accents[i] = i % 14 === 0 ? 1 : 0;
  }

  // ④ AI semantic affinity + cluster target — independent hash, doesn't
  // touch the shared rnd() sequence above. 5 affinity groups arranged in a
  // small pentagon inside the AI layout's own disk (center 0.6,0 radius
  // 2.6, see s6 above) — "node o podobnej wartości zbliżają się" without a
  // real embedding space, just enough structure to read as grouping.
  const AI_CENTER: [number, number] = [0.6, 0];
  const GROUPS = 5;
  for (let i = 0; i < N; i++) {
    semanticAffinity[i] = hash01(i, 7.31);
    const bin = Math.min(GROUPS - 1, Math.floor(semanticAffinity[i] * GROUPS));
    affinityBin[i] = bin;

    const subAngle = (bin / GROUPS) * 6.2831;
    const subRadius = 1.3;
    const subCx = AI_CENTER[0] + Math.cos(subAngle) * subRadius;
    const subCy = AI_CENTER[1] + Math.sin(subAngle) * subRadius;

    const offAngle = hash01(i, 3.1) * 6.2831;
    const offRad   = Math.sqrt(hash01(i, 5.7)) * 0.45;

    const i3 = i * 3;
    aiClusterTarget[i3]   = subCx + Math.cos(offAngle) * offRad;
    aiClusterTarget[i3+1] = subCy + Math.sin(offAngle) * offRad;
    aiClusterTarget[i3+2] = depthZ[i] * 0.9;
  }

  // ⑤ DeFi gravity wells — 5 stages laid out left→right along the same
  // band as s5 DEFI (x -2.8..2.8, y centered 0.9), each a tight well nodes
  // fall into once their stage is reached. Independent hash, same reason
  // as AI affinity above: never perturbs the shared rnd() sequence.
  const DEFI_X = [-2.6, -1.3, 0, 1.3, 2.6];
  for (let i = 0; i < N; i++) {
    const stage = Math.floor(hash01(i, 11.4) * DEFI_STAGES) % DEFI_STAGES;
    defiCluster[i] = stage;

    const offAngle = hash01(i, 9.2) * 6.2831;
    const offRad   = Math.sqrt(hash01(i, 13.8)) * 0.55;
    const i3 = i * 3;
    defiClusterTarget[i3]   = DEFI_X[stage] + Math.cos(offAngle) * offRad;
    defiClusterTarget[i3+1] = 0.9 + Math.sin(offAngle) * offRad * 0.7;
    defiClusterTarget[i3+2] = depthZ[i] * 0.5 - 0.5;
  }

  return layouts;
}

/* ---- edges (k-NN on s6 AI layout, restricted within each future cluster) ----
   nodeCluster (i%4) has nothing to do with AI-disk position, so naive
   nearest-neighbor pairs routinely span different quadrants. That's
   invisible during AI (one shared disk) but during Transformation, where
   each cluster moves to its own corner, those edges become long lines
   crossing the whole canvas between corners — confirmed visually via
   Playwright screenshots. Restricting candidates to the same cluster keeps
   every edge inside one quad once nodes separate, with no visible cost to
   the AI chapter's own appearance (same scatter, same density). */
export function buildEdges(layouts: Float32Array[]): number[] {
  const L = layouts[6];
  const K = 2;
  const raw: number[] = [];

  for (let a = 0; a < N; a++) {
    const best: [number, number][] = [];
    for (let b = 0; b < N; b++) {
      if (b === a) continue;
      if (nodeCluster[b] !== nodeCluster[a]) continue;
      const dx = L[a*3] - L[b*3], dy = L[a*3+1] - L[b*3+1], dz = L[a*3+2] - L[b*3+2];
      const d = dx*dx + dy*dy + dz*dz;
      if (best.length < K) {
        best.push([d, b]);
        best.sort((p, q) => p[0] - q[0]);
      } else if (d < best[K-1][0]) {
        best[K-1] = [d, b];
        best.sort((p, q) => p[0] - q[0]);
      }
    }
    for (const [, j] of best) {
      raw.push(j > a ? a : j, j > a ? j : a);
    }
  }

  // deduplicate
  const seen = new Set<string>();
  const out: number[] = [];
  for (let e = 0; e < raw.length; e += 2) {
    const key = `${raw[e]}_${raw[e+1]}`;
    if (!seen.has(key)) { seen.add(key); out.push(raw[e], raw[e+1]); }
  }
  return out;
}

/* ---- interpolation helpers ---- */
export function seg(p: number): [number, number, number] {
  const n = STOPS.length;
  if (p <= STOPS[0]) return [0, 0, 0];
  if (p >= STOPS[n - 1]) return [n - 1, n - 1, 1];
  for (let k = 0; k < n - 1; k++) {
    if (p >= STOPS[k] && p <= STOPS[k + 1]) {
      const t = (p - STOPS[k]) / (STOPS[k + 1] - STOPS[k]);
      return [k, k + 1, t];
    }
  }
  return [n - 1, n - 1, 1];
}

export function smooth(t: number) { return t * t * (3 - 2 * t); }
export function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

/** Sample all interpolated params at a given scroll progress */
export function sample(progress: number) {
  const [a, b, t] = seg(progress);
  const st = smooth(t);
  // Transformation -> Manifest: fade nodes out faster than the segment's own
  // dwell, so the lingering clusters don't stay opaque over the manifesto text
  // for the whole chapter (P.nodeAlpha[8] is 0 by design, "manifest silence").
  const alphaT = (a === 7 && b === 8) ? Math.pow(st, 0.4) : st;
  return {
    nodeAlpha: lerp(P.nodeAlpha[a], P.nodeAlpha[b], alphaT),
    lineOp:    lerp(P.lineOp[a],    P.lineOp[b],    st),
    pulse:     lerp(P.pulse[a],     P.pulse[b],      st),
    dark:      lerp(P.dark[a],      P.dark[b],       st),
    ambVol:    lerp(AMB.vol[a],     AMB.vol[b],      st),
    ambCut:    lerp(AMB.cut[a],     AMB.cut[b],      st),
    ambNoise:  lerp(AMB.noise[a],   AMB.noise[b],    st),
    segA: a, segB: b, segT: st,
  };
}
