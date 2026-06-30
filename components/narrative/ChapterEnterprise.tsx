"use client";

import TransitionLink from "@/components/ui/TransitionLink";
import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import IconRow from "./IconRow";
import s from "./chapter.module.css";

const ch = CHAPTERS[1];

const ENTERPRISE_ICONS = [
  { label: "Scale",       icon: <><path d="M4 20V10M10 20V6M16 20V12M22 20V4" /></> },
  { label: "Reliability", icon: <><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" /><path d="M9 12l2 2 4-4" /></> },
  { label: "Performance", icon: <><circle cx="12" cy="13" r="8" /><path d="M12 13l4-4" /><path d="M9 4h6" /></> },
  { label: "Governance",  icon: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h8M8 17h5" /></> },
];

export default function ChapterEnterprise() {
  const ref = useReveal();
  return (
    <section className={s.chapter} id="enterprise" data-name="Enterprise" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hMd} ${s.colLeft} reveal`}>{ch.heading as string}</h2>
        <IconRow items={ENTERPRISE_ICONS} />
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
