# 03 — Design System

Źródło: wireframe `wireframes/02-design-system-and-multipage.png` (panel „Typography Analysis" + „Color Palette").

## Typografia
| Rola | Font | Wagi | Użycie |
|---|---|---|---|
| Display / UI | **Satoshi** | Light 300 / Regular 400 / Medium 500 / Bold 700 / Black 900 | Hero, nagłówki, body |
| Mono accent | **IBM Plex Mono** | Regular 400 / Medium 500 | Kod, labelki, dane, eyebrow, meta |
| Fallback sans | Hanken Grotesk → system-ui | — | gdy Satoshi się nie załaduje |

Opis z wireframe'u:
- *Satoshi* — „Nowoczesny, neutralny grotesk. Świetna czytelność w UI i hero. Idealny do portfolio technicznego."
- *IBM Plex Mono* — „Do kodu, metryk, etykiet. Buduje techniczny charakter."

### Type scale
```
Heading 1   Satoshi Bold/Medium   ~72px   line-height ~0.9
Heading 2   Satoshi Medium        ~36px
Body        Satoshi Light/Reg     16–20px  max-width ~46–60ch
Mono label  IBM Plex Mono         10–12px  uppercase, tracking +0.2em
Code accent IBM Plex Mono         ~14px
```
Prototyp używa responsywnych `clamp()` zachowując te proporcje. Nagłówki = Medium (500),
bo Bold 72px bywa zbyt ciężki; wariant Bold do rozważenia w produkcji.

## Paleta
```
--ink     #101010   near-black (tekst, węzły)
--muted   #6b6b6b   szary (meta, labelki drugorzędne)
--faint   #b9b9b6   jasny szary (linie, hairline)
--bg      #F5F5F3   off-white (tło globalne)
white     #FFFFFF
--accent  #2f6bff   NIEBIESKI — jedyny akcent
--line    rgba(16,16,16,0.15)  hairline borders
```
Dark (tylko Gaming): tło `#0B0F1A`, tekst `~#EDEFF6`, linie additive, akcent niebieski bez zmian.

### Reguły akcentu (#2f6bff)
- TAK: hover linków, stan active w nav, kropka „Sound on", ~7% węzłów WebGL, akcent w code-snippet.
- NIE: tła, duże powierzchnie, przyciski domyślne, dekoracja. „Spend boldness in one place."

## Copy (sekcje narracji)
- HERO: „I map complexity into products people understand." / „Senior Frontend & Product Engineer" / „10 years building AI platforms, real-time systems, fintech products and enterprise software."
- COMPLEXITY MAP: „Systems grow. Connections form. Understanding emerges."
- ENTERPRISE: „How do you evolve software used by thousands of professionals without slowing down teams?" / 5 years · Fortune 500 · Frontend-heavy systems.
- GAMING: „Milliseconds matter." / Thousands of concurrent users · Real-time multiplayer experiences.
- DEFI: „Building trust in decentralized systems." / Wallet → NFT → Transactions → Smart Contracts → Production / „One engineer. End-to-end responsibility."
- AI: Chaos → Clustering → Patterns → Interfaces / „1 billion decisions daily. Interfaces designed for humans."
- TRANSFORMATION: „The challenge was never complexity. The challenge was making it understandable." / klastry: Enterprise · Gaming · DeFi · AI.
- MANIFEST: „Software grows. Teams grow. Complexity grows. My work is to ensure people can still understand it."
- CONTACT: Dominik Pawlikowski / Senior Frontend & Product Engineer / GitHub · LinkedIn · Email / Based in Poland · Available for new opportunities.

## Copy (strony multi-page — z wireframe'u #2)
- NAV: `DP · 01 Home · 02 About · 03 Case Studies · 04 GitHub · 05 CV · 06 Contact`.
- ABOUT: „About me — The engineer behind the systems." Staty: `10+` Years of experience · `4` Domains · `50+` Projects delivered. „I build scalable web applications, real-time systems and intuitive interfaces that help people make sense of complexity." Tech stack: Frontend (React, Next.js, TypeScript, Tailwind CSS) · Backend (Node.js, NestJS, GraphQL, PostgreSQL) · Tools (Docker, AWS, Git, CI/CD) · Other (WebGL, Three.js, GSAP, Framer Motion). CTA: `Read full CV`, `Download PDF`.
- GITHUB: „Selected Open Source Projects — Things I build in public. Exploring ideas, testing technologies, solving real problems." Karty: nazwa, krótki opis, tagi (TypeScript/React/Next.js), ★ / forki. CTA: `View more on GitHub`, `View featured projects`.
- CASE STUDIES: „Selected Case Studies — Real projects. Real impact. Real results." Karty: Project/Company, opis, business impact, `View case study`.
- CASE STUDY DETAIL: „Project / Company — Building a real-time analytics platform for enterprise teams." Sekcje: The challenge · My role (Senior Frontend Engineer · Full-stack collaboration · Architecture & performance) · Technologies (React, TypeScript, Node.js, PostgreSQL, AWS) · The solution · Results: `+40%` Performance · `-60%` Load time · `100k+` Users · `99.9%` Uptime.
- CV: Experience timeline (2022–Present Senior Frontend & Product Engineer; 2019–2022 Frontend; 2016–2019 Software; 2014–2016 Junior) · Education (2010–2014 Computer Science) · Skills z paskami: React/Next.js 90%, TypeScript 90%, Node.js 80%, System Design 80%, Three.js/WebGL 70%, UI/UX 70%.

> Uwaga: powyższe staty/treści to placeholdery z wireframe'u — podmień na realne dane Dominika
> (system 8 CV istnieje osobno; spiąć `/cv` i `Download PDF` z tymi plikami).
