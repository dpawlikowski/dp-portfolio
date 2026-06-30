"use client";

import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import s from "./chapter.module.css";

const ch = CHAPTERS[0];

export default function ChapterMap() {
  const ref = useReveal();
  return (
    <section className={s.chapter} id="map" data-name="Complexity Map" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hLg} reveal`}>{ch.heading as string}</h2>
        <p className={`${s.meta} reveal reveal-blur`} style={{ marginTop: 22 }}>{ch.meta}</p>
      </div>
    </section>
  );
}
