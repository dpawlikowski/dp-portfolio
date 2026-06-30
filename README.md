# DP Portfolio — „I map complexity into products people understand"

Awwwards-level, scroll-driven portfolio Dominika Pawlikowskiego.
Strona nie pokazuje osoby — pokazuje **proces transformacji chaosu w zrozumienie**.
Każdy scroll = zmiana stanu systemu (obraz + dźwięk = stan psychiczny systemu).

Ten pakiet to **handoff do dalszego vibe-codingu w Claude Code** lokalnie.

---

## 1. Co tu jest

```
dp-portfolio/
├── README.md                         ← ten plik (mapa całości)
├── CLAUDE.md                         ← instrukcje dla Claude Code (czytaj najpierw w repo)
├── prototype/
│   └── portfolio.html                ← DZIAŁAJĄCY prototyp (single-file, otwórz w przeglądarce)
├── docs/
│   ├── 01-visual-blueprint.md        ← koncept narracji + system WebGL (oryginalny brief)
│   ├── 02-audio-blueprint.md         ← sound design / UX audio map (oryginalny brief)
│   ├── 03-design-system.md           ← tokeny: fonty, paleta, type scale, copy
│   └── 04-target-architecture.md     ← docelowa struktura Next.js 15 + R3F + Lenis
└── wireframes/
    ├── 01-narrative-wireframe.png    ← 10 sekcji narracji (home / scroll experience)
    └── 02-design-system-and-multipage.png  ← design system + strony About/CV/GitHub/Case Studies
```

## 2. Jak odpalić prototyp

To pojedynczy plik, zero buildu:

```bash
open prototype/portfolio.html      # macOS
# albo dowolny serwer statyczny, np.:
npx serve prototype
```

Kliknij **„Sound"** (prawy dolny róg), żeby włączyć warstwę audio — przeglądarki blokują autoplay, więc dźwięk startuje dopiero po geście użytkownika.

## 3. Stack prototypu (obecny)

- **three.js r128** — pole ~640 węzłów (`THREE.Points` + `LineSegments`, własne shadery GLSL)
- **GSAP 3.12 + ScrollTrigger** — driver `scrollProgress`, reveals, licznik sekcji
- **Tone.js 14.8** — pełna synteza audio (3 warstwy), zero plików dźwiękowych
- **Satoshi** (Fontshare) + **IBM Plex Mono** (Google) — z fallbackiem Hanken Grotesk
- Wszystko z cdnjs/fontshare przez `<script>`/`<link>` — brak buildu

## 4. Status — STRESZCZENIE

| Obszar | Status |
|---|---|
| Narracja scroll (10 sekcji) | ✅ zrobione (prototyp) |
| WebGL: morph stanów seed→chaos→4 klastry | ✅ zrobione |
| Audio: 3 warstwy + 3 momenty | ✅ zrobione (synteza) |
| Design system (Satoshi + paleta + akcent) | ✅ zrobione |
| Multi-page (nav + 5 nowych stron) | ❌ NIE zrobione |
| Lenis smooth scroll | ❌ NIE zrobione |
| Pinned GSAP timeline / cinematic collapse | ⚠️ uproszczone (płynny morph, brak pinów) |
| Migracja na Next.js 15 + R3F | ❌ NIE zrobione |
| Realne sample audio (zamiast syntezy) | ❌ NIE zrobione |
| A11y (focus, skip-link, aria) poza reduced-motion | ⚠️ częściowe |
| Realne linki / treści / case studies | ❌ placeholdery |

Pełna lista „co NIE zostało stworzone" + zamysł → `CLAUDE.md` sekcja **TODO / NOT BUILT** oraz `docs/04-target-architecture.md`.

## 5. Rekomendowany następny krok

Prototyp to walidacja wizji (`/` = home). Multi-page z wireframe'u #2 realnie woła o
**Next.js 15 App Router**. Kolejność, którą sugeruję dla vibe-codingu:

1. Bootstrap Next.js 15 + tokeny (`docs/03`) + self-host Satoshi.
2. Przenieś narrację jako `/` (komponenty z `docs/04`).
3. Dodaj nav + Lenis.
4. Dobuduj strony: `/about`, `/cv`, `/github`, `/case-studies`, `/case-studies/[slug]`.
5. Dopiero potem: pinned timeline + prawdziwy collapse moment + R3F InstancedMesh.

Szczegóły i decyzje architektoniczne → `CLAUDE.md`.
