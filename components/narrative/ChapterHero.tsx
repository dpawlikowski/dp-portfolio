"use client";

import { useReveal } from "./useReveal";
import { HERO } from "@/lib/content";
import SplitWords from "./SplitWords";
import s from "./chapter.module.css";

export default function ChapterHero() {
  const ref = useReveal();

  return (
    <section className={s.chapter} id="hero" data-name="Hero" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <p className={`micro reveal ${s.mouseHint}`} style={{ position: "absolute", top: "var(--pad)", right: "var(--pad)", textAlign: "right", maxWidth: 200, fontFamily: "var(--mono)", fontSize: "10.5px", letterSpacing: ".2em", textTransform: "uppercase", color: "var(--muted)" }}>
        {HERO.mouseHint}
      </p>
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {HERO.eyebrow} <span className={s.eyebrowSub}>{HERO.eyebrowSub}</span>
          </p>
        </div>
        <h1 className={s.display}>
          <SplitWords text={HERO.headline} />
        </h1>
        <p className={`${s.lead} reveal reveal-blur`} style={{ marginTop: 34 }}>{HERO.subhead}</p>
        <p className={`${s.meta} reveal reveal-blur`} style={{ marginTop: 18 }}>{HERO.meta}</p>
      </div>
    </section>
  );
}
