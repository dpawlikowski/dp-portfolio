# CLAUDE.md — DP Portfolio

> Ten plik jest dla Claude Code. Czytaj go przed każdą większą zmianą.
> Język rozmowy: polski. Identyfikatory/kod/commit messages: angielski.

## 0. Czym jest ten projekt (nie zgub tego)

Portfolio-narracja. **Teza:** „I map complexity into products people understand."
Strona NIE jest portfolio z sekcjami — jest **symulacją rosnącej złożoności i jej redukcji**.
Scroll steruje jednym, ciągłym systemem węzłów (WebGL), który morfuje przez stany:

```
seed → hero → complexity map → enterprise → gaming → defi → ai
     → transformation (4 klastry) → manifest → contact (powrót do kropki)
```

Obraz + dźwięk = stan psychiczny systemu. Emocjonalny gradient: **chaos → kontrola**.
Trzy momenty „wow", których nie wolno rozmyć:
1. **Hero creation** — użytkownik „tworzy system" ruchem myszy (+ plock).
2. **AI emergence** — dźwięk i punkty „uczą się porządku" (rozstrojony akord zgrywa się do harmonii).
3. **Transformation collapse** — wszystko zamiera (duck 0.3s) → sub-drop → cisza → czysty akord.

Pełny zamysł: `docs/01-visual-blueprint.md`, `docs/02-audio-blueprint.md`.

## 1. Zasady wykonawcze (design)

- **Minimalizm + brutal whitespace.** Boldness wydajemy w JEDNYM miejscu = pole węzłów. Reszta cicha.
- **Akcent niebieski (#2f6bff) z umiarem** — interakcje (hover, active) + ~7% węzłów. Nigdy jako tło/dekoracja.
- **Typografia niesie osobowość:** Satoshi (display/UI), IBM Plex Mono (kod/labelki/dane).
- **Eyebrow = mono, uppercase, +tracking.** Numeracja sekcji ma sens (to realna sekwencja narracji).
- **Motion służy narracji**, nie odwrotnie. Lepszy jeden zaaranżowany moment niż rozsypane efekty.
- Quality floor bez ogłaszania: responsywność do mobile, widoczny focus, `prefers-reduced-motion`.

## 2. Design tokens (źródło prawdy → `docs/03-design-system.md`)

```css
--bg:     #F5F5F3;   /* off-white */
--ink:    #101010;   /* near-black */
--muted:  #6b6b6b;
--faint:  #b9b9b6;
--line:   rgba(16,16,16,0.15);
--accent: #2f6bff;   /* JEDEN niebieski akcent */
--sans:   "Satoshi","Hanken Grotesk", system-ui, sans-serif;  /* self-host Satoshi w repo */
--mono:   "IBM Plex Mono", ui-monospace, monospace;
```

Type scale (z wireframe'u): Heading 1 ~72px (Satoshi Medium/Bold), Heading 2 ~36px (Medium),
body 16–20px (Satoshi Light/Regular), mono labels 10–12px uppercase +0.2em tracking.
Dark inwersja tylko w sekcji Gaming (`#0B0F1A` tło, jasny tekst).

**WAŻNE:** Satoshi nie ma na Google Fonts. W repo **self-host** (woff2 w `public/fonts/`, `@font-face`).
Fallback: Hanken Grotesk. Nie polegaj na CDN Fontshare w produkcji.

## 3. Architektura prototypu (co masz teraz)

`prototype/portfolio.html` — jeden plik. Kluczowe elementy w `<script>`:

- `layouts[STATES]` — dla każdego z 10 stanów tablica pozycji `Float32Array(N*3)`. Render lerpuje
  między sąsiednimi stanami wg wygładzonego `curProgress` (`seg()` + `smooth()`).
- `edges[]` — krawędzie z k-NN na układzie „chaos"; co klatkę przepinane na bieżące pozycje.
- `P` — per-state skalary: `nodeAlpha`, `lineOp`, `pulse`, `dark`. Też lerpowane.
- `AUDIO` (Tone.js) — `tick()` co 90ms czyta ten sam `curProgress`; eventy: `plock`, `maybeZap`,
  `fireTransform`. `AMB` = per-state громkość/cutoff/noise.
- Shadery: punkty (soft circle + `aAccent` mix), linie (sin-pulse + additive blending gdy dark).

Ten plik jest **referencją zachowania** przy migracji — nie produktem końcowym.

## 4. ❌ CO NIE ZOSTAŁO STWORZONE (TODO)

### 4a. Multi-page (z wireframe'u `02-design-system-and-multipage.png`)
- [ ] **Top nav**: `DP · 01 Home · 02 About · 03 Case Studies · 04 GitHub · 05 CV · 06 Contact` + hamburger (mobile).
- [ ] **/about** — „About me", staty `10+ / 4 / 50+`, „Tech stack" (Frontend/Backend/Tools/Other), CTA `Read full CV` + `Download PDF`.
- [ ] **/github** — „Selected Open Source Projects": grid kart (nazwa, opis, tagi, ★/forki), `View on GitHub`, `View featured`.
- [ ] **/case-studies** — „Selected Case Studies": 3 karty (Project/Company, opis, business impact, `View case study`).
- [ ] **/case-studies/[slug]** — detal: Challenge / My role / Technologies / Solution / Results (`+40%` perf, `-60%` load, `100k+` users, `99.9%` uptime).
- [ ] **/cv** — timeline Experience (2022–present … Junior), Education, Skills (paski %), spięte z PDF (system 8 CV już istnieje osobno).
- [ ] **/contact** — finalna sekcja (jest w prototypie) jako route.

### 4b. Engineering / jakość
- [ ] **Lenis** smooth scroll + `ScrollTrigger.scrollerProxy` (prototyp ma natywny scroll + scrub).
- [ ] **Pinned GSAP timeline** + prawdziwy **collapse moment** 3–5s (teraz tylko płynny morph, bez pinów).
- [ ] Migracja three.js → **R3F + drei + InstancedMesh** (komponenty zamiast imperatywnego kodu).
- [ ] DeFi: **build-sequence** krok po kroku (Wallet→NFT→Tx→Contract→Production pojawiają się jako węzły).
- [ ] AI: clustering **na żywo w canvasie** spięty ze scrollem tej sekcji (teraz mini-SVG obok).
- [ ] **Realne sample** ambient (Howler/`Tone.Player`) zamiast czystej syntezy; mute audio < ~720px.
- [ ] A11y: focus-visible na wszystkim, skip-link, aria-labels nav, kontrast w dark.
- [ ] **Realne linki/treści**: GitHub/LinkedIn/email (teraz placeholdery), prawdziwe case studies.
- [ ] SEO/meta/OG, favicon, sitemap, analytics, perf budget (lazy WebGL na mobile).
- [ ] Performance: degradacja liczby węzłów / wyłączenie linii na słabym GPU; `dpr` cap.

## 5. Docelowa architektura (skrót — pełna w `docs/04`)

```
app/
  layout.tsx              # nav + Lenis provider + audio toggle (global HUD)
  page.tsx                # HOME = narracja scroll (port z prototypu)
  about/page.tsx
  github/page.tsx
  case-studies/page.tsx
  case-studies/[slug]/page.tsx
  cv/page.tsx
  contact/page.tsx
components/
  webgl/{Scene,NodeField,Lines}.tsx  + shaders/
  audio/useAudioEngine.ts            # port AUDIO z prototypu jako hook
  scroll/{useLenis,ScrollProvider}.ts
  narrative/Chapter*.tsx             # 10 rozdziałów jako komponenty
  ui/{Nav,Eyebrow,Button,Stat}.tsx
lib/
  states.ts               # keyframe state machine (layouts + P + AMB)
  content.ts              # cała copy w jednym miejscu
styles/tokens.css
public/fonts/satoshi/     # self-hosted woff2
```

Reguła: **state machine jest jednym źródłem prawdy** dla obrazu i dźwięku.
`scrollProgress → lib/states.ts → {WebGL params, audio params}`. Nie duplikuj progów w dwóch miejscach.

## 6. Konwencje

- TypeScript strict. Komponenty funkcyjne. Brak `any`.
- Tokeny tylko z `styles/tokens.css` — żadnych magicznych hexów w komponentach.
- Każdy nowy „wow" przechodzi test: czy służy tezie „chaos → zrozumienie"? Jeśli nie — wytnij.
- Przed dużą zmianą wizualną: zrób screenshot i porównaj z `wireframes/`.
