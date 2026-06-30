import type { Metadata } from "next";
import PageLayout from "@/components/ui/PageLayout";
import Eyebrow from "@/components/ui/Eyebrow";
import ProjectGrid, { type Project } from "./ProjectGrid";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "GitHub — Dominik Pawlikowski",
};

const PROJECTS: readonly Project[] = [
  {
    name: "liquid-glass",
    problem: "Liquid glass effects everywhere — every implementation requires WebGL or canvas.",
    description: "Pure CSS and SVG liquid glass refraction inspired by iOS and visionOS. Refraction via feDisplacementMap, chromatic edge aberration through blend modes, animated turbulence — zero WebGL, zero canvas, zero runtime dependencies.",
    impact: "0 WebGL, 0 canvas, 3 presets, React + vanilla",
    tags: ["CSS", "SVG", "TypeScript", "React"],
    href: "https://github.com/dpawlikowski/liquid-glass",
    demo: "https://dpawlikowski.github.io/liquid-glass/",
  },
  {
    name: "css-paint-worklet-kit",
    problem: "Canvas effects on the main thread tax layout and block interaction.",
    description: "Ready-to-use CSS Houdini Paint Worklets with a React hook API — noise, confetti, gradients, glitch, liquid blobs — all running entirely off the main thread. Published to npm.",
    impact: "5 worklets, 0 main-thread paint cost",
    tags: ["CSS Houdini", "TypeScript", "React", "npm"],
    href: "https://github.com/dpawlikowski/css-paint-worklet-kit",
    demo: "https://dpawlikowski.github.io/css-paint-worklet-kit/",
  },
  {
    name: "noise-field",
    problem: "Generative animated backgrounds always come with a JS runtime cost.",
    description: "Animated generative backgrounds via CSS Houdini Paint API — fBm noise, plasma, marble, film grain, mesh gradients. Zero JS after registration; animation is pure CSS @property + keyframes.",
    impact: "5 worklets, 0 JS after init, CSS-only animation",
    tags: ["CSS Houdini", "TypeScript", "Canvas API"],
    href: "https://github.com/dpawlikowski/noise-field",
    demo: "https://dpawlikowski.github.io/noise-field/",
  },
  {
    name: "shared-worker-ws",
    problem: "Opening your app in 5 tabs creates 5 WebSocket connections.",
    description: "One WebSocket shared across all browser tabs via SharedWorker. Each tab subscribes to topics; the worker routes messages only where needed. Falls back to BroadcastChannel + localStorage leader election on browsers without SharedWorker — same API, no code change.",
    impact: "N tabs → 1 connection, ~10 kB gzip",
    tags: ["TypeScript", "SharedWorker", "WebSocket", "npm"],
    href: "https://github.com/dpawlikowski/shared-worker-ws",
    demo: "https://dpawlikowski.github.io/shared-worker-ws/",
  },
  {
    name: "temporal-ui",
    problem: "Every date picker still runs on the broken legacy Date API despite TC39 Temporal shipping in Chrome 144.",
    description: "Headless date/time picker hooks built entirely on the TC39 Temporal API — useDatePicker, useTimePicker, useDateRangePicker, useTimeZonePicker. Zero Date calls, correct DST handling, polyfill lazy-loaded only when needed.",
    impact: "0 Date calls, correct DST, polyfill-optional",
    tags: ["TypeScript", "React", "TC39 Temporal", "Headless"],
    href: "https://github.com/dpawlikowski/temporal-ui",
    demo: "https://dpawlikowski.github.io/temporal-ui/",
  },
  {
    name: "view-transition-router",
    problem: "Direction-aware View Transitions require the same 30 lines of boilerplate in every app.",
    description: "Router-agnostic React View Transitions. Detects forward/back direction, calls addTransitionType automatically, handles popstate — declarative API that works with any router. Requires React 19 canary or Next.js 15.2+.",
    impact: "0 boilerplate, router-agnostic, declarative API",
    tags: ["TypeScript", "React", "View Transitions API", "npm"],
    href: "https://github.com/dpawlikowski/view-transition-router",
    demo: "https://dpawlikowski.github.io/view-transition-router/",
  },
  {
    name: "virtual-search",
    problem: "Virtualizers are fast but break full-text search — Ctrl+F can't find text that isn't in the DOM.",
    description: "Virtualized React list with full-text search across all data (not just visible items), scroll-to-match, and hybrid height estimation — 4-layer cascade from server hints to IndexedDB to off-thread measurement to EMA fallback.",
    impact: "Full search across all rows, not just visible ones",
    tags: ["TypeScript", "React", "TanStack Virtual", "MiniSearch"],
    href: "https://github.com/dpawlikowski/virtual-search",
    demo: "https://dpawlikowski.github.io/virtual-search/",
  },
] as const;

export default function GitHubPage() {
  return (
    <PageLayout trail={[{ label: "GitHub" }]}>
      <Eyebrow index="04" label="GitHub" />

      <div className={`${styles.header} reveal`}>
        <h1 className={styles.headline}>Selected Open Source Projects</h1>
        <p className={styles.sub}>Things I build in public. Exploring ideas, testing technologies, solving real problems.</p>
      </div>

      <ProjectGrid projects={PROJECTS} />

      <div className={`${styles.footer} reveal`} data-delay="200">
        <a href="https://github.com/dpawlikowski" target="_blank" rel="noopener noreferrer" className={styles.viewAll}>
          View all projects on GitHub ↗
        </a>
      </div>
    </PageLayout>
  );
}
