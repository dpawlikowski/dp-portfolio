/* Single source of truth for all copy. */

export const NAV_ITEMS = [
  { label: "01 Home",          href: "/" },
  { label: "02 About",         href: "/about" },
  { label: "03 Case Studies",  href: "/case-studies" },
  { label: "04 GitHub",        href: "/github" },
  { label: "05 CV",            href: "/cv" },
  { label: "06 Contact",       href: "/contact" },
] as const;

export const HERO = {
  eyebrow:  "1. Hero",
  eyebrowSub: "Creation of system",
  headline: "I map\ncomplexity\ninto products\npeople\nunderstand.",
  subhead:  "Senior Frontend & Product Engineer",
  meta:     "10+ years building AI platforms,\nreal-time systems, DeFi products\nand enterprise software.",
  mouseHint: "Mouse movement\ncreates the system",
} as const;

export const CHAPTERS = [
  {
    id: "map",
    eyebrow: "2. Complexity Map",
    eyebrowSub: "System evolving",
    heading: "Complexity\nMap",
    meta: "Systems grow.\nConnections form.\nUnderstanding emerges.",
  },
  {
    id: "enterprise",
    eyebrow: "3. Enterprise Chapter",
    eyebrowSub: "Stability & scale",
    heading: "How do you evolve software used by thousands of professionals without slowing down teams?",
    meta: "5 years · Wolters Kluwer Fortune 500\nTax, legal & health software · US + EU",
    cta: { label: "Read story →", href: "/case-studies" },
  },
  {
    id: "gaming",
    eyebrow: "4. Gaming Chapter",
    eyebrowSub: "Real-time & performance",
    heading: "Milliseconds\nmatter.",
    meta: "Live casino games at scale.\nBetsson · Betway · BetMGM.\nCanvas, WebSocket, real-time.",
    cta: { label: "Read story →", href: "/case-studies" },
  },
  {
    id: "defi",
    eyebrow: "5. DeFi Chapter",
    eyebrowSub: "Ownership & systems",
    heading: "Building trust in decentralized systems.",
    meta: "Sole engineer.\nEnd-to-end responsibility.\ngRPC · <100ms · 1000 events/sec.",
  },
  {
    id: "ai",
    eyebrow: "6. AI Chapter",
    eyebrowSub: "Intelligence at scale",
    meta: "1 billion decisions daily.\nInterfaces designed for humans.",
    aiSteps: ["Chaos", "Clustering", "Patterns", "Interfaces"],
  },
  {
    id: "transformation",
    eyebrow: "7. Main Transformation",
    eyebrowSub: "From chaos to understanding",
    headingA: "The challenge was never complexity.",
    headingB: "The challenge was making it understandable.",
    quadLabels: { tl: "Enterprise", tr: "Gaming", bl: "DeFi", br: "AI" },
  },
  {
    id: "manifest",
    eyebrow: "8. Manifest",
    eyebrowSub: "The purpose",
    headingA: "Software grows.\nTeams grow.\nComplexity grows.",
    headingB: "My work is to ensure people can still understand it.",
  },
] as const;

export interface ContactLink {
  label: string;
  href: string;
  download?: string;
}

export const CONTACT: {
  eyebrow: string;
  eyebrowSub: string;
  name: string;
  title: string;
  links: ContactLink[];
  availability: string;
} = {
  eyebrow: "9. Contact",
  eyebrowSub: "Let's connect",
  name: "Dominik\nPawlikowski",
  title: "Senior Frontend & Product Engineer",
  links: [
    { label: "GitHub",      href: "https://github.com/dpawlikowski" },
    { label: "LinkedIn",    href: "https://www.linkedin.com/in/dominikpawlikowski" },
    { label: "Email",       href: "mailto:dpawlikowski0@gmail.com" },
    { label: "Download CV", href: "/cv/CV%20Dominik%20Pawlikowski.pdf", download: "CV-Dominik-Pawlikowski.pdf" },
  ],
  availability: "Based in Wrocław, Poland\nAvailable for new opportunities",
};

export const ABOUT = {
  headline: "About me",
  subhead: "The engineer behind the systems.",
  stats: [
    { value: "10+", label: "Years of experience" },
    { value: "4",   label: "Domains" },
    { value: "30+", label: "Projects delivered" },
  ],
  bio: "I build scalable web applications, real-time systems and intuitive interfaces across AI, DeFi, live gaming and enterprise software — making complexity legible for the people who depend on it every day.",
  stack: {
    Frontend: ["React", "Next.js", "TypeScript", "TanStack", "NX"],
    Backend:  ["Node.js", "NestJS", "gRPC", "PostgreSQL", "WebSockets"],
    Tools:    ["Docker", "AWS", "Storybook", "Playwright", "CI/CD"],
    Other:    ["Canvas API", "WebGL", "GSAP", "Framer Motion"],
  },
  cta: {
    cv:  { label: "Read full CV", href: "/cv" },
    pdf: { label: "Download PDF", href: "/cv/CV%20Dominik%20Pawlikowski.pdf" },
  },
} as const;

export const CV = {
  experience: [
    {
      period: "08/2024 – Present",
      title: "Senior Frontend Engineer",
      company: "Synerise · AI/ML Platform (BaseModel)",
    },
    {
      period: "06/2022 – 08/2024",
      title: "Senior Frontend Developer",
      company: "ICEO · FinTech / Web3",
    },
    {
      period: "06/2021 – 06/2022",
      title: "Senior Frontend Engineer",
      company: "OnAir Entertainment · Live Casino Gaming",
    },
    {
      period: "03/2019 – 07/2020",
      title: "Full Stack Engineer (part-time)",
      company: "Pets City · Startup",
    },
    {
      period: "04/2016 – 02/2021",
      title: "Software Engineer",
      company: "ArdentCode · Enterprise SaaS (Wolters Kluwer)",
    },
  ],
  education: [
    {
      period: "2020 – 2022",
      title: "MSc Computer Science — Big Data in Business",
      institution: "University of Economics and Business, Wrocław",
    },
    {
      period: "2017 – 2020",
      title: "BSc Computer Science — Systems Analysis & Design",
      institution: "University of Economics and Business, Wrocław",
    },
  ],
  skills: [
    { name: "React / Next.js",      pct: 95 },
    { name: "TypeScript",           pct: 92 },
    { name: "Node.js / NestJS",     pct: 80 },
    { name: "System Design",        pct: 82 },
    { name: "WebSockets / gRPC",    pct: 78 },
    { name: "Canvas / WebGL",       pct: 70 },
  ],
} as const;
