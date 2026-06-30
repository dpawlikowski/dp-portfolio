export interface CaseStudy {
  slug: string;
  project: string;
  company: string;
  domain: "Enterprise" | "Gaming" | "DeFi" | "AI";
  description: string;
  impact: string;
  /** The provocative question that opens the narrative — leads before the company name. */
  question: string;
  challenge: string;
  /** Hard limits the solution had to work within — constraints, not just role. */
  constraints: string[];
  role: string[];
  technologies: string[];
  /** How the pieces actually fit together — the structural decision, not just "what tech". */
  architecture: string;
  solution: string;
  results: { value: string; label: string }[];
  /** Public URL of the live product or company. */
  url?: string;
  /** Gallery images: { src, caption }. Use YouTube thumbnails or public product images. */
  screenshots?: { src: string; caption: string }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "enterprise-platform",
    project: "Research & Workflow Platform",
    company: "ArdentCode · Wolters Kluwer",
    domain: "Enterprise",
    description:
      "Five years building and scaling a research and workflow platform used by tax, legal and healthcare professionals across the US and Europe — growing from junior engineer to technical lead on the frontend.",
    impact: "Fortune 500 · US + EU · 5 years",
    question: "How do you modernise a platform that professionals depend on daily — without ever letting them feel the change?",
    challenge:
      "Wolters Kluwer is a Fortune 500 company. Their software is what tax lawyers, accountants and compliance teams open every morning. At ArdentCode, we were responsible for building and evolving parts of that platform — complex, regulation-heavy domain logic, a user base that could not afford outages, and a codebase that had grown over years of accumulated decisions. Modernising it meant making changes that were invisible to end users.",
    constraints: [
      "Regulatory domain — incorrect UI is not a UX problem, it is a compliance risk",
      "US and European product lines with divergent legal requirements sharing a core architecture",
      "Long-tenured users with established workflows — every interaction change had to be justified and gradual",
    ],
    role: [
      "Software Engineer → Senior Frontend Lead",
      "Frontend architecture across React and AngularJS codebases",
      "Client-facing requirements, solution design and delivery",
    ],
    technologies: ["React", "AngularJS", "JavaScript", "Node.js", "PostgreSQL", "AWS", "Jenkins"],
    architecture:
      "A hybrid migration — AngularJS modules were progressively replaced with React components sharing the same data layer, so both ran in production simultaneously without a big-bang rewrite. A shared API layer abstracted US and EU product differences so the frontend remained consistent. Jenkins pipelines enforced deployments across both markets with environment-specific configuration injected at build time.",
    solution:
      "Led the incremental migration from AngularJS to React across multiple product surfaces, replacing modules one at a time without disrupting live users. Designed the client-facing architecture for several new workflow features, gathered requirements directly with Wolters Kluwer product teams, and delivered solutions that respected both the regulatory constraints and the habits of experienced professional users. Over five years, grew from a developer executing tasks to the engineer setting frontend direction.",
    results: [
      { value: "5yr",    label: "Continuous delivery" },
      { value: "2",      label: "Markets (US + EU)" },
      { value: "0",      label: "Compliance incidents" },
      { value: "Junior → Lead", label: "Career arc" },
    ],
    url: "https://www.wolterskluwer.com/en/solutions/one",
    screenshots: [
      { src: "/diagrams/wk-migration.svg", caption: "Migration architecture — AngularJS modules replaced by React components one-by-one with a shared API layer handling US and EU divergence" },
    ],
  },
  {
    slug: "gaming-multiplayer",
    project: "Live Casino Games Platform",
    company: "OnAir Entertainment · Gaming",
    domain: "Gaming",
    description:
      "Built real-time multiplayer live casino games deployed to Betsson, Betway and BetMGM — where Canvas rendering, WebSocket synchronisation and smooth UX at 60fps are what separate a game people play from one they close.",
    impact: "Betsson · Betway · BetMGM · 60fps",
    question: "How do you make a live casino game feel instant when the entire experience runs in a browser tab?",
    challenge:
      "OnAir Entertainment builds live dealer casino games — Blackjack, Roulette, game shows — streamed and deployed to major operators like Betsson, Betway and BetMGM. Players expect a TV-production-quality experience in a browser, with real-time multiplayer state, zero jank and immediate feedback on every interaction. The browser has no grace period: a stuttering card animation or a delayed bet confirmation is enough to lose a player.",
    constraints: [
      "Browser-only — no native layer, no install; every frame had to come from the tab",
      "Real-time multiplayer state via WebSocket — player actions must reflect instantly, server truth must apply without visible conflict",
      "Games deployed across multiple operators with different environments, regulatory markets and device profiles",
    ],
    role: [
      "Senior Frontend Engineer",
      "Canvas and SVG rendering and animation",
      "WebSocket state synchronisation",
    ],
    technologies: ["React", "TypeScript", "MobX", "Canvas API", "SVG", "WebSocket", "Jest", "Docker"],
    architecture:
      "Game state lives in MobX stores — fully observable and decoupled from React's reconciler. The rendering layer is Canvas and SVG driven directly from MobX at frame rate, bypassing React re-renders entirely during live game play. WebSocket messages update the store synchronously; animations queue from observed state changes, so the visual output always reflects the single source of truth without race conditions. Operator-specific builds are generated through Docker with environment-injected config.",
    solution:
      "Separated the rendering pipeline completely from React reconciliation — Canvas and SVG draw directly from MobX state at 60fps, removing the reconciler from the hot path during gameplay. Built a WebSocket event loop that batch-applies server state updates at the start of each frame to prevent mid-animation mutations. Delivered new game variants (Blackjack, Roulette, game shows) in tight collaboration with design and backend teams, deployed across Betsson, Betway and BetMGM.",
    results: [
      { value: "60fps",  label: "Render rate" },
      { value: "3+",     label: "Major operators" },
      { value: "0",      label: "Race conditions" },
      { value: "<50ms",  label: "Interaction latency" },
    ],
    url: "https://onairentertainment.com/",
    screenshots: [
      { src: "https://www.livecasinocomparer.com/wp-content/uploads/2021/11/full-playing-view-of-on-air-blackjack.jpg", caption: "OnAir Live Blackjack — Canvas UI, MobX state, 60fps rendering" },
      { src: "https://www.livecasinocomparer.com/wp-content/uploads/2022/02/on-air-roulette-wheel.jpg", caption: "OnAir Live Roulette — WebSocket-synced bet state, deployed to Betsson & Betway" },
      { src: "https://www.livecasinocomparer.com/wp-content/uploads/2024/05/onair-majestic-wheelshow.jpg", caption: "OnAir Majestic Wheelshow — game show format, SVG animation at frame rate" },
    ],
  },
  {
    slug: "defi-wallet",
    project: "Norion — Asset Tokenization Platform",
    company: "ICEO · FinTech / Web3",
    domain: "DeFi",
    description:
      "Sole frontend engineer on Norion — ICEO's asset tokenization platform where companies issue tokens, manage NFT portfolios and trade on a secondary market. Built the full frontend: crypto wallet, token flows, real-time trading data over gRPC at sub-100ms latency.",
    impact: "<100ms · 1000 events/sec · 1 engineer",
    question: "How do you make signing a transaction feel as safe as it actually is?",
    challenge:
      "Norion is ICEO's asset tokenization platform — the first of its kind that lets companies not just launch tokens but build entire token ecosystems: issuance, NFT management, secondary market trading, smart contract interaction and a web crypto wallet, all in one place. I was the only frontend engineer. Users were authorising real transactions with real financial consequences. The UI had to make every step of that process — from wallet connection through token issuance to smart contract signing — feel transparent and safe, while the trading layer handled over 1000 live market events per second at under 100ms.",
    constraints: [
      "One engineer, full ownership — no backend or design team to hand decisions to",
      "Every cryptographic operation had to read as a plain, irreversible decision — not blockchain jargon",
      "Real-time trading data via gRPC streams: 1000+ events/sec with a <100ms latency requirement",
    ],
    role: [
      "Sole Frontend Engineer — complete product ownership",
      "Real-time data architecture via gRPC and WebSockets",
      "UX design for wallet, token issuance, NFT and trading flows",
    ],
    technologies: ["React", "TypeScript", "Node.js", "gRPC", "WebSockets", "ethers.js", "Protocol Buffers", "Docker", "AWS"],
    architecture:
      "A gRPC streaming client with typed Protocol Buffer bindings handles all real-time market data — token prices, order books, portfolio values — mapping server messages directly to React state with no intermediate REST layer. The token issuance and transaction flows use progressive disclosure: Wallet → Token / NFT → Transaction → Smart Contract → Confirmation. At every step the user sees exactly what they are authorising in plain language, with gas shown in both ETH and fiat before signing. WebSockets carry the secondary market live feed in parallel; both channels share a connection manager so reconnects are invisible.",
    solution:
      "Built the entire Norion frontend from scratch — gRPC client bindings, crypto wallet UI, token issuance flows, NFT portfolio management and secondary market trading views. Replaced early polling-based price feeds with gRPC streams, eliminating visible latency in trading data. Designed the transaction signing flow so no operation can be confirmed without the user understanding exactly what they are authorising. Dockerised the dev environment and wired AWS deployments so a platform of this complexity could ship reliably from a single engineer.",
    results: [
      { value: "<100ms", label: "End-to-end latency" },
      { value: "1000/s", label: "Events processed" },
      { value: "0",      label: "Security incidents" },
      { value: "100%",   label: "End-to-end ownership" },
    ],
    url: "https://norion.com/",
    screenshots: [
      { src: "/diagrams/norion-tx-flow.svg", caption: "Transaction signing flow — 5-step progressive disclosure ensures users understand every irreversible action" },
      { src: "/diagrams/norion-grpc.svg",    caption: "Real-time data architecture — gRPC streams + WebSocket sharing one connection manager at <100ms, 1000 events/sec" },
    ],
  },
  {
    slug: "ai-platform",
    project: "BaseModel — AI/ML Platform",
    company: "Synerise · AI",
    domain: "AI",
    description:
      "Co-designing BaseModel — Synerise's behavioral AI platform for enterprise retail clients — from early architecture to advanced beta, contributing to the frontend platform and the Colloid open-source design system used across three product teams.",
    impact: "1B+ decisions/day · 3 teams · open-source DS",
    question: "How do you build an interface for a platform that makes a billion decisions a day — and make it feel effortless?",
    challenge:
      "Synerise is a behavioral AI company whose platform processes over 12 billion automated decisions per month for enterprise retail clients including BNP Paribas. BaseModel is their flagship AI/ML product — a behavioral foundation model that turns raw data into real-time personalization at scale. The frontend challenge is not the data volume: it is building a product platform that three separate teams can develop in parallel, that enforces design consistency without a style-guide-nobody-reads, and that makes an extraordinarily complex ML system feel navigable to a data scientist.",
    constraints: [
      "Three product teams, one shared codebase — any architecture that serialised team work was a failure",
      "The ML pipeline is continuous and event-driven; the UI had to stay responsive as event volumes spiked unpredictably",
      "Design consistency across three products had to be structural — enforced by the system, not by convention",
    ],
    role: [
      "Senior Frontend Engineer — platform architecture",
      "Co-designer and contributor to Colloid open-source design system",
      "Frontend infrastructure across NX monorepo",
    ],
    technologies: ["React", "TypeScript", "Next.js", "NX", "TanStack Query", "Vite", "Styled Components", "Storybook", "Playwright"],
    architecture:
      "An NX monorepo gives each team a fully isolated workspace while sharing a single version of Colloid — the Storybook-first component library built to encode design decisions structurally. TanStack Query owns all server state: streaming ML outputs, polling prediction endpoints, syncing campaign data across the platform with consistent caching semantics. Teams ship features independently; Colloid makes them look like one product. Playwright E2E tests cover critical paths across all three products without duplicating setup.",
    solution:
      "Contributed to the platform architecture from early-stage design through advanced beta. Co-developed Colloid — building reusable components integrated into the open-source design system and maintaining the shared NX infrastructure. Introduced TanStack Query as the standard data layer, replacing inconsistent ad-hoc fetching patterns with a typed, cacheable interface to the ML pipeline. Worked directly with architects, ML teams, backend engineers and UX designers to ensure the frontend kept pace with a rapidly evolving AI product.",
    results: [
      { value: "1B+",  label: "Decisions per day" },
      { value: "3",    label: "Teams, one codebase" },
      { value: "Open", label: "Colloid design system" },
      { value: "$120M", label: "Company valuation" },
    ],
    url: "https://synerise.com/products/basemodel",
    screenshots: [
      { src: "https://storage.ghost.io/c/d6/63/d663d39b-90f2-452a-ac9f-05a6d103fde7/content/images/2023/01/fit_config.png", caption: "BaseModel — fit phase configuration UI, built with Colloid design system" },
      { src: "https://storage.ghost.io/c/d6/63/d663d39b-90f2-452a-ac9f-05a6d103fde7/content/images/2023/01/interpret.png", caption: "BaseModel — interpretability module showing per-feature contribution for model transparency" },
      { src: "https://storage.ghost.io/c/d6/63/d663d39b-90f2-452a-ac9f-05a6d103fde7/content/images/2023/10/6502dbd6f78a10f197b53072_MicrosoftTeams-image--49-.png", caption: "BaseModel benchmark — performance vs leading research organisations across multiple domains" },
      { src: "https://storage.ghost.io/c/d6/63/d663d39b-90f2-452a-ac9f-05a6d103fde7/content/images/2023/01/MicrosoftTeams-image--25-.png", caption: "Cleora processing speed at scale — the graph embedding layer powering BaseModel's behavioral model" },
    ],
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}
