"use client";

import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import SplitWords from "./SplitWords";
import s from "./chapter.module.css";

const ch = CHAPTERS[6];

export default function ChapterManifest() {
  const ref = useReveal();
  return (
    <section className={s.chapter} id="manifest" data-name="Manifest" ref={ref as React.RefObject<HTMLElement>}>
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hMd} ${s.colLeft}`} style={{ marginBottom: 22, whiteSpace: "pre-line" }}>
          <SplitWords text={(ch as typeof ch & { headingA: string }).headingA} baseDelay={120} />
        </h2>
        <h2 className={`${s.hMd} ${s.colLeft}`}>
          <SplitWords text={(ch as typeof ch & { headingB: string }).headingB} baseDelay={420} />
        </h2>
      </div>
    </section>
  );
}
