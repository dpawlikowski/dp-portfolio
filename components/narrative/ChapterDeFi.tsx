"use client";

import { useEffect } from "react";
import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import { useScrollStore } from "@/lib/scrollStore";
import { globalDefiStep } from "@/lib/audioCallbacks";
import s from "./chapter.module.css";
import styles from "./ChapterDeFi.module.css";

const ch = CHAPTERS[3];

const FLOW_STEPS = [
  { label: "Wallet",         icon: <><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 9h18"/><circle cx="17" cy="13" r="1.2" fill="currentColor" stroke="none"/></> },
  { label: "NFT",            icon: <><path d="M12 3l8 6-8 12-8-12 8-6z"/><path d="M4 9h16"/></> },
  { label: "Transactions",   icon: <><path d="M8 4v14"/><path d="M5 7l3-3 3 3"/><path d="M16 20V6"/><path d="M19 17l-3 3-3-3"/></> },
  { label: "Smart Contracts", icon: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 15h6"/></> },
  { label: "Production",     icon: <><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></> },
];

export default function ChapterDeFi() {
  const ref = useReveal();
  const setDefiStep = useScrollStore((st) => st.setDefiStep);

  // Mirror the DOM card stagger into the WebGL mesh: as each build-sequence
  // card reveals, Scene.tsx ramps the mesh's alpha/lines for the DeFi state
  // — the system visibly "builds up" alongside Wallet → … → Production,
  // instead of sitting at a flat opacity for the whole chapter.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        FLOW_STEPS.forEach((_, i) => {
          setTimeout(() => {
            setDefiStep(i + 1);
            globalDefiStep(i + 1, FLOW_STEPS.length);
          }, 200 + i * 160);
        });
        io.unobserve(entry.target);
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, setDefiStep]);

  return (
    <section className={s.chapter} id="defi" data-name="DeFi" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`} data-delay="0">
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hMd} ${s.colLeft} reveal`} data-delay="80">{ch.heading as string}</h2>

        {/* build-sequence: each step appears one after the other */}
        <div className={styles.flow}>
          {FLOW_STEPS.map((step, i) => (
            <div
              key={step.label}
              className={`${styles.flowStep} reveal reveal-scale`}
              data-delay={String(200 + i * 160)}
            >
              <div className={styles.flowCard}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" width={30} height={30}>
                  {step.icon}
                </svg>
              </div>
              <span className={styles.flowLabel}>{step.label}</span>
              <span className={styles.flowTick} />
            </div>
          ))}
        </div>

        <p className={`${s.meta} reveal reveal-blur`} data-delay={String(200 + FLOW_STEPS.length * 160)}>{ch.meta}</p>
      </div>
    </section>
  );
}
