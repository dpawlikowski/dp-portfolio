"use client";

import { useEffect } from "react";
import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import { useScrollStore } from "@/lib/scrollStore";
import s from "./chapter.module.css";
import styles from "./ChapterAI.module.css";

const ch = CHAPTERS[4];

/* tiny seeded RNG — same seed as prototype; computed at module-load time
   so SSR and client hydration always produce identical values regardless
   of React Strict Mode's double-render or server module reuse. */
let _s = 1337 + 99;
function rnd() { _s = (_s * 1664525 + 1013904223) % 4294967296; return _s / 4294967296; }
function gauss() { return (rnd() + rnd() + rnd() + rnd() - 2) / 2; }

type Dot = { cx: number; cy: number; r: number };

function buildChaos(): Dot[] {
  const pts: Dot[] = [];
  for (let i = 0; i < 150; i++) {
    const a = rnd() * 6.2831, r = Math.sqrt(rnd()) * 52;
    pts.push({ cx: +(65 + Math.cos(a) * r).toFixed(1), cy: +(60 + Math.sin(a) * r).toFixed(1), r: +(1.1 + rnd() * 0.6).toFixed(1) });
  }
  return pts;
}
function buildClustering(): Dot[] {
  const pts: Dot[] = [];
  ([[42, 46], [88, 44], [60, 84]] as [number, number][]).forEach(([cx, cy]) => {
    for (let i = 0; i < 42; i++) {
      const a = rnd() * 6.2831, r2 = Math.abs(gauss()) * 16;
      pts.push({ cx: +(cx + Math.cos(a) * r2).toFixed(1), cy: +(cy + Math.sin(a) * r2).toFixed(1), r: +(1.1 + rnd() * 0.5).toFixed(1) });
    }
  });
  return pts;
}
function buildPatterns(): { pts: Dot[]; rings: { cx: number; cy: number }[] } {
  const pts: Dot[] = [];
  const rings: { cx: number; cy: number }[] = [];
  ([[44, 42], [86, 40], [50, 86], [92, 82]] as [number, number][]).forEach(([cx, cy]) => {
    rings.push({ cx, cy });
    for (let i = 0; i < 26; i++) {
      const a = rnd() * 6.2831, r2 = Math.abs(gauss()) * 11;
      pts.push({ cx: +(cx + Math.cos(a) * r2).toFixed(1), cy: +(cy + Math.sin(a) * r2).toFixed(1), r: +(1.0 + rnd() * 0.4).toFixed(1) });
    }
  });
  return { pts, rings };
}

/* Module-level constants — computed ONCE at import time, stable forever.
   Avoids hydration mismatch from double-render (Strict Mode) or server
   module state persisting across requests. */
const AI_CHAOS      = buildChaos();
const AI_CLUSTERING = buildClustering();
const AI_PATTERNS   = buildPatterns();

function DotsOnly({ pts }: { pts: Dot[] }) {
  return (
    <svg viewBox="0 0 130 120" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: 120 }}>
      {pts.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="currentColor" />)}
    </svg>
  );
}

const AI_CELLS = [
  { label: "Chaos",      delay: 100 },
  { label: "Clustering", delay: 280 },
  { label: "Patterns",   delay: 460 },
  { label: "Interfaces", delay: 640 },
];

export default function ChapterAI() {
  const ref = useReveal();
  const setAiStep = useScrollStore((st) => st.setAiStep);

  // Mirror the DOM cell stagger into the WebGL mesh: as each cell reveals,
  // the chaos jitter Scene.tsx applies during the AI state settles further —
  // the canvas literally calms down in step with "Chaos → Clustering →
  // Patterns → Interfaces", not just the SVG thumbnails next to it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        AI_CELLS.forEach((cell, i) => {
          setTimeout(() => setAiStep(i + 1), cell.delay);
        });
        io.unobserve(entry.target);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, setAiStep]);

  const thumbs = [
    <DotsOnly key="chaos" pts={AI_CHAOS} />,
    <DotsOnly key="clustering" pts={AI_CLUSTERING} />,
    <svg key="patterns" viewBox="0 0 130 120" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: 120 }}>
      {AI_PATTERNS.pts.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="currentColor" />)}
      {AI_PATTERNS.rings.map((r, i) => <circle key={`r${i}`} cx={r.cx} cy={r.cy} r={16} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.35} />)}
    </svg>,
    <svg key="interfaces" viewBox="0 0 130 120" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: 120 }} fill="none" stroke="currentColor" strokeWidth={1}>
      <rect x="6" y="10" width="118" height="100" rx="3" />
      <line x1="6" y1="30" x2="124" y2="30" />
      <circle cx="16" cy="20" r="2" fill="currentColor" stroke="none" />
      <rect fill="currentColor" stroke="none" x="16" y="74" width="9" height="22" opacity={0.85} />
      <rect fill="currentColor" stroke="none" x="30" y="62" width="9" height="34" opacity={0.85} />
      <rect fill="currentColor" stroke="none" x="44" y="80" width="9" height="16" opacity={0.85} />
      <line x1="70" y1="44" x2="116" y2="44" />
      <line x1="70" y1="56" x2="116" y2="56" />
      <line x1="70" y1="68" x2="104" y2="68" />
      <line x1="70" y1="80" x2="116" y2="80" />
      <line x1="70" y1="92" x2="98"  y2="92" />
    </svg>,
  ];

  return (
    <section className={s.chapter} id="ai" data-name="AI" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`} data-delay="0">
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>

        {/* each cell emerges in sequence: chaos → clustering → patterns → interfaces */}
        <div className={styles.aiRow}>
          {AI_CELLS.map((cell, i) => (
            <div
              key={cell.label}
              className={`${styles.aiCell} reveal reveal-scale`}
              data-delay={String(cell.delay)}
            >
              <div className={styles.thumb}>{thumbs[i]}</div>
              <span className={styles.cap}>{cell.label}</span>
            </div>
          ))}
        </div>

        <p className={`${s.meta} reveal reveal-blur`} data-delay="820" style={{ marginTop: 6 }}>{ch.meta}</p>
      </div>
    </section>
  );
}
