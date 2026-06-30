"use client";

import TransitionLink from "@/components/ui/TransitionLink";
import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import IconRow from "./IconRow";
import s from "./chapter.module.css";

const ch = CHAPTERS[2];

const GAMING_ICONS = [
  { label: "Latency",     icon: <><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></> },
  { label: "Concurrency", icon: <><circle cx="8" cy="9" r="3" /><circle cx="17" cy="9" r="3" /><path d="M2 20c0-3 2.5-5 6-5s6 2 6 5" /><path d="M11 20c0-3 2.5-5 6-5s5 2 5 5" /></> },
  { label: "Real-time Sync", icon: <><path d="M4 12a8 8 0 0 1 14-5.3L20 8" /><path d="M20 4v4h-4" /><path d="M20 12a8 8 0 0 1-14 5.3L4 16" /><path d="M4 20v-4h4" /></> },
  { label: "Uptime",      icon: <><path d="M12 3v4" /><path d="M5 7l2.5 2.5" /><path d="M19 7l-2.5 2.5" /><circle cx="12" cy="14" r="7" /><path d="M12 14l3-3" /></> },
];

export default function ChapterGaming() {
  const ref = useReveal();
  return (
    <section className={s.chapter} id="gaming" data-name="Gaming" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hLg} reveal`}>{ch.heading as string}</h2>
        <IconRow items={GAMING_ICONS} />
        <p className={`${s.meta} reveal reveal-blur`} style={{ marginTop: 8 }}>{ch.meta}</p>
        {"cta" in ch && (
          <div className="reveal reveal-scale" style={{ marginTop: 26 }}>
            <TransitionLink href={(ch as typeof ch & { cta: { href: string; label: string } }).cta.href} className={s.btn}>
              {(ch as typeof ch & { cta: { href: string; label: string } }).cta.label}
            </TransitionLink>
          </div>
        )}
      </div>
    </section>
  );
}
