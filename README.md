# dp-portfolio

Personal portfolio built as a scroll-driven narrative system rather than a conventional sections page. The central thesis — *"I map complexity into products people understand"* — is expressed through a WebGL node field that morphs through 10 discrete states as the user scrolls, with a synchronized audio layer that mirrors the same state machine.

Live: [dominikpawlikowski.com](https://dominikpawlikowski.com) · [CV PDF](public/cv/CV%20Dominik%20Pawlikowski.pdf)

---

## Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js 15 (App Router) | RSC for static pages, client boundary only where WebGL/audio needs it |
| WebGL | React Three Fiber + drei + Three.js r177 | Declarative scene graph; `InstancedMesh` for 260 nodes at 60 fps |
| Animation | GSAP 3.12 + ScrollTrigger | Precise scrub control; pinned timeline for cinematic collapse moment |
| Smooth scroll | Lenis 1.3 | `scrollerProxy` bridges native scroll to GSAP's virtual scroll |
| Audio | Tone.js 15 | Full synthesis, zero audio files — 3 ambient layers + event cues driven by the same scroll progress |
| State | Zustand 5 | Minimal global store for scroll progress, motion preference, audio state |
| Language | TypeScript 5 strict | No `any`; all WebGL uniforms and state transitions are typed |
| Testing | Playwright | Navigation smoke tests + reveal animation integration tests |

---

## Architecture

The core invariant: **one scroll progress value drives everything**.

```
scroll position
    │
    ▼
lib/states.ts          ← single source of truth
    │                     STOPS[10] define chapter boundaries
    │                     P{} holds per-state scalars (nodeAlpha, lineOp, pulse, dark…)
    ├──▶ WebGL uniforms   lerped between adjacent states in Scene.tsx
    └──▶ audio params     tick() in useAudioEngine reads the same curProgress
```

`lib/states.ts` exports `STOPS`, `P`, `AMB`, and `LAYOUTS` — nothing else owns a state threshold. If you need to shift when the AI chapter begins, you change one number there and both the mesh and the soundtrack follow.

### WebGL node field

- 260 nodes (`N = 260`) laid out in 10 `Float32Array(N*3)` position targets
- Per-frame GLSL lerp between adjacent layout snapshots, smoothed through `smooth()` (cubic ease)
- k-NN edges computed once on the chaos layout, reprojected to current positions each frame
- `aAccent` attribute marks ~7% of nodes blue (#2f6bff) — the only color outside the monochrome palette

### Audio engine

Three independent Tone.js synthesis chains (ambient drone, harmonic layer, noise texture), each with per-state volume/cutoff/detune values stored in `AMB`. Scroll drives continuous parameter interpolation; discrete events (`plock`, `maybeZap`, `fireTransform`) fire on chapter entry. No audio files — reduces cold-start latency and avoids CORS issues on Vercel.

### Multi-page routing

Pages outside the home narrative (`/about`, `/cv`, `/github`, `/case-studies`, `/case-studies/[slug]`, `/contact`) are standard RSC pages. They share a single `PageLayout` with the global nav and route progress indicator. `TransitionLink` wraps `next/link` with a short exit animation before navigation.

---

## Design decisions

**Self-hosted Satoshi.** Fontshare's CDN is unreliable under load and adds a third-party request. All five weights live in `public/fonts/satoshi/` as woff2 with `font-display: swap`. Hanken Grotesk is the system fallback.

**CSS modules, not Tailwind.** Design tokens in `styles/tokens.css` (`--bg`, `--ink`, `--accent`, etc.) are the single source for all values. Component styles reference variables, never raw hex. This keeps the dark-inversion in the Gaming chapter (`#0B0F1A`) isolated to one module file.

**Lenis + ScrollTrigger bridge.** Lenis owns the scroll container; `ScrollProvider` registers the `scrollerProxy` so GSAP reads from Lenis's virtual position rather than `window.scrollY`. Without this, pinned sections drift on momentum.

**Prefers-reduced-motion.** `MotionToggle` exposes a manual override, but the default already respects the OS preference — WebGL morphs are replaced with a static layout, audio is muted, and GSAP durations collapse to 0.

---

## Local development

```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # production build
npm test          # Playwright — requires a running dev server
```

Playwright expects `localhost:3000`. Start `npm run dev` in a separate terminal before running tests, or configure `webServer` in `playwright.config.ts`.

---

## Project structure

```
app/
  layout.tsx                   # global nav, Lenis provider, audio toggle
  page.tsx                     # home — scroll narrative
  about/ cv/ github/
  case-studies/[slug]/
  contact/
components/
  webgl/Scene.tsx              # R3F canvas, InstancedMesh, GLSL shaders
  narrative/Chapter*.tsx       # 10 scroll chapters as components
  audio/useAudioEngine.ts      # Tone.js hook, mirrors lib/states.ts AMB
  scroll/ScrollProvider.tsx    # Lenis + ScrollTrigger bridge
  ui/                          # Nav, Eyebrow, Stat, Carousel, Cursor…
lib/
  states.ts                    # STOPS, P, AMB, LAYOUTS — state machine
  content.ts                   # all copy in one place
  scrollStore.ts               # Zustand store
styles/tokens.css              # design tokens (source of truth)
public/fonts/satoshi/          # self-hosted woff2
prototype/portfolio.html       # original single-file proof-of-concept
```

---

Dominik Pawlikowski · [dpawlikowski0@gmail.com](mailto:dpawlikowski0@gmail.com) · [LinkedIn](https://linkedin.com/in/dominik-pawlikowski)
