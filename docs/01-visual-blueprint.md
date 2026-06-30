# 01 — Visual / Narrative Blueprint

> Oryginalny koncept (brief). Single source of intent dla części wizualnej.

## Core concept
„I map complexity into products people understand."
Strona nie pokazuje Ciebie — pokazuje **proces transformacji chaosu w zrozumienie**.
Każdy scroll = zmiana stanu systemu. Nie portfolio → symulacja rosnącej złożoności i jej redukcji.

## Layout (minimalistyczny, editorial + brutal whitespace)
```
[ WebGL Canvas - fixed background ]
[ Scroll Layer - UI / typography  ]
[ Invisible interaction layer      ]
```
Canvas zawsze pod spodem. UI prawie zawsze „floating text".

## Typografia (klucz do Awwwards feel)
- Primary: Satoshi (w briefie pierwotnie Neue Haas Grotesk / Inter — finalnie **Satoshi**).
- Mono accent: IBM Plex Mono (systemy / technical moments).
- Ekstremalny kontrast skali: Hero 72–120px / line-height 0.9; body 16–20px / max-width ~520px;
  micro labels 10–12px uppercase tracking +0.2em.

## WebGL system (docelowo React Three Fiber)
Jedna scena = cały story engine.
```ts
type Node = {
  id: string;
  position: [number, number, number];
  group: 'enterprise' | 'gaming' | 'defi' | 'ai' | null;
  intensity: number;
}
// nodes[], connections[], layoutState, scrollProgress
```

### Stany systemu (klucz storytellingu)
- **State 0 — Seed:** 1 punkt, pulsujący.
- **State 1 — Formation:** ~10 nodes, losowe orbity.
- **State 2 — Structure:** ~100 nodes, powstają klastry.
- **State 3 — Chaos:** full noise field, dynamic connections.
- **State 4 — Emergence:** clustering (k-means / force) → 4 grupy.

Technicznie (Awwwards-grade): **InstancedMesh** (konieczne), three.js + R3F, drei (OrbitControls off,
custom pointer only), shaderMaterial dla linii (pulse `sin(time + distance)`, opacity reaguje na scroll velocity).

## Scroll Engine (serce strony)
```
scroll -> normalizedProgress (0 → 1)
0.0–0.1  loading            0.5–0.6  gaming
0.1–0.2  hero seed          0.6–0.75 defi
0.2–0.35 complexity grows   0.75–0.9 ai
0.35–0.5 enterprise         0.9–1.0  transformation + manifesto
```
GSAP ScrollTrigger: globalny timeline, pinned canvas, `scrub: true`.

## Sekcje (NIE klasyczne sekcje)
0. **LOADING** — `●` „Mapping complexity…", kropka pulsuje shaderem, fade in 1.5s / out 0.5s.
1. **HERO** — „I map complexity into products people understand." | WebGL: 1 node; ruch myszy generuje nowe (feeling of creation).
2. **COMPLEXITY MAP** — pinned, scroll-driven; „Systems grow. Connections form. Understanding emerges."
3. **ENTERPRISE** — inwersja na `#FAFAFA`, minimal czarne kropki; „How do you evolve software used by thousands…"; 5 years / Fortune 500 / Frontend-heavy. Ton: cisza, kontrola.
4. **GAMING** — tło ciemnieje `#0B0F1A`; połączenia pulsują jak pakiety, motion trails, line jitter/glow; „Milliseconds matter." Real-time, thousands of concurrent users.
5. **DEFI** — GSAP buduje UI krok po kroku: Wallet → NFT → Transaction → Smart Contract → Production; hover „state of trust flow"; „One engineer. End-to-end responsibility."
6. **AI** — start 1000 random points → clustering → semantic groups → clean dashboard; „1 billion decisions daily. Interfaces designed for humans."
7. **TRANSFORMATION** — canvas freeze → chaos collapse → 4 klastry (Enterprise/Gaming/DeFi/AI), long morph 3–5s `power4.inOut`; „The challenge was never complexity. The challenge was making it understandable."
8. **MANIFEST** — biel dominuje, brak animacji; „Software grows. Teams grow. Complexity grows. My work is to ensure people can still understand it."
9. **CONTACT** — minimal; Dominik Pawlikowski / Senior Frontend & Product Engineer / GitHub·LinkedIn·Email; wszystkie nodes wracają do `●`.

## Animations stack (docelowy)
GSAP 3 (orchestration), ScrollTrigger (pinned), Framer Motion (UI micro), **Lenis** (smooth scroll),
R3F (scene), drei (helpers).

## 3 WOW moments (must-have)
1. **Creation** (Hero) — użytkownik „tworzy system".
2. **Collapse** (Transformation) — chaos → order w 3–5s.
3. **Silence** (Manifest) — brak ruchu = emocjonalny reset.

## Co czyni to „Awwwards-level"
Nie animacje/WebGL/scroll same w sobie — tylko **zmiana percepcji złożoności**:
emocjonalny gradient chaos → kontrola, system jako narracja.
