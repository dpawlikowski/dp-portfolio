# 04 — Target Architecture (Next.js 15)

Prototyp (`prototype/portfolio.html`) waliduje wizję. Produkcja = **Next.js 15 App Router**,
bo wireframe #2 to multi-page. Narracja zostaje jako `/` (home).

## Drzewo
```
app/
  layout.tsx                       # <html>, fonty (self-host Satoshi), Nav, ScrollProvider(Lenis), AudioHUD
  page.tsx                         # HOME — narracja scroll (port z prototypu)
  about/page.tsx
  github/page.tsx
  case-studies/page.tsx
  case-studies/[slug]/page.tsx
  cv/page.tsx
  contact/page.tsx
  globals.css                      # import styles/tokens.css

components/
  webgl/
    Scene.tsx                      # <Canvas> R3F, kamera, resize, dpr cap
    NodeField.tsx                  # InstancedMesh / Points + shadery, czyta useScrollState()
    Lines.tsx                      # LineSegments + shader (pulse, additive w dark)
    shaders/{points,lines}.glsl.ts
  audio/
    useAudioEngine.ts              # port AUDIO z prototypu jako hook (Tone.js, lazy init na gesture)
    AudioHUD.tsx                   # przycisk Sound (toggle)
  scroll/
    useLenis.ts                    # init Lenis + ScrollTrigger.scrollerProxy + raf
    ScrollProvider.tsx
    useScrollState.ts              # subskrypcja scrollProgress (zustand/context)
  narrative/
    ChapterHero.tsx ... ChapterContact.tsx   # 10 rozdziałów (DOM overlay)
  ui/
    Nav.tsx, Eyebrow.tsx, Button.tsx, Stat.tsx, ProjectCard.tsx, CaseCard.tsx, TimelineItem.tsx

lib/
  states.ts                        # ŹRÓDŁO PRAWDY: layouts[], P (per-state), AMB (audio), stops[]
  content.ts                       # cała copy (z docs/03) w jednym miejscu, typowana
  cv.ts                            # dane do /cv + link do PDF

styles/tokens.css                  # :root z docs/03
public/fonts/satoshi/*.woff2       # self-hosted Satoshi (300/400/500/700/900)
public/og/*                        # OG images
```

## Zasada naczelna: jedna state machine
`scrollProgress` → `lib/states.ts` → `{ WebGL params, audio params }`.
Nie duplikuj progów w obrazie i dźwięku. `useScrollState()` daje `progress` + pochodne
(segment a/b/t, dark, pulse). WebGL i `useAudioEngine` czytają to samo.

```ts
// lib/states.ts (szkic)
export const STOPS = [0,0.06,0.18,0.30,0.42,0.55,0.68,0.80,0.90,1.0] as const;
export const layouts: Float32Array[] = buildLayouts(N);     // pozycje per stan
export const P = { nodeAlpha:[...], lineOp:[...], pulse:[...], dark:[...] };
export const AMB = { vol:[...], cut:[...], noise:[...] };
export function sample(progress:number){ /* seg + smoothstep + lerp */ }
```

## Migracja prototyp → R3F (kolejność)
1. `tokens.css` + self-host Satoshi + `layout.tsx` (nav, providers).
2. Port `states.ts` 1:1 z liczb z prototypu (layouts/P/AMB/stops).
3. `Scene.tsx` + `NodeField.tsx` (najpierw Points jak w prototypie; potem InstancedMesh).
4. `useLenis.ts` + `scrollerProxy`; przepnij globalny ScrollTrigger na Lenis.
5. `narrative/Chapter*.tsx` — przenieś copy + reveals (Framer Motion lub GSAP).
6. `useAudioEngine.ts` — port `AUDIO` (lazy `Tone.start()` na gesture, mute < 720px).
7. Pinned timeline dla TRANSFORMATION → prawdziwy collapse 3–5s spięty z `fireTransform`.
8. Strony multi-page (about/github/case-studies/[slug]/cv/contact) z `content.ts`.

## Decyzje / pułapki
- **R3F + ScrollTrigger + Lenis**: ScrollTrigger steruje progressem; R3F renderuje we własnym raf
  (`<Canvas frameloop="always">`), czyta progress przez ref/zustand — NIE re-renderuj sceny na setState co klatkę.
- **InstancedMesh**: aktualizuj `instanceMatrix` w `useFrame`, nie w Reakcie.
- **Audio na mobile**: domyślnie off + ukryj HUD < ~720px (UX + bateria).
- **Perf budget**: `dpr={[1, Math.min(2, devicePixelRatio)]}`, degradacja N i wyłączenie linii na słabym GPU.
- **Self-host Satoshi** (woff2 + `next/font/local`) — nie polegaj na CDN Fontshare w produkcji.
- A11y: focus-visible, skip-link, `prefers-reduced-motion` (statyczny fallback bez morphów/audio).

## Definition of done (per strona)
Responsywna do 360px · widoczny focus · reduced-motion respektowane · Lighthouse perf > 85 na desktop ·
treści realne (nie placeholder) · linki działają · spójna z `wireframes/`.
