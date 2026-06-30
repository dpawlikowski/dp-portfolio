"use client";

import { useReveal } from "./useReveal";
import { CHAPTERS } from "@/lib/content";
import SplitWords from "./SplitWords";
import s from "./chapter.module.css";
import styles from "./ChapterTransformation.module.css";

const ch = CHAPTERS[5];

export default function ChapterTransformation() {
  const ref = useReveal();
  const quad = (ch as typeof ch & { quadLabels: { tl: string; tr: string; bl: string; br: string } }).quadLabels;

  return (
    <section className={`${s.chapter} ${styles.quad}`} id="transformation" data-name="Transformation" ref={ref as React.RefObject<HTMLElement>}>
      <div className={styles.quadGrid} aria-hidden="true">
        <span className={`${styles.qlabel} ${styles.qTl} reveal reveal-blur`}>{quad.tl}</span>
        <span className={`${styles.qlabel} ${styles.qTr} reveal reveal-blur`}>{quad.tr}</span>
        <span className={`${styles.qlabel} ${styles.qBl} reveal reveal-blur`}>{quad.bl}</span>
        <span className={`${styles.qlabel} ${styles.qBr} reveal reveal-blur`}>{quad.br}</span>
      </div>
      <div className={s.scrim} />
      <div className={s.wrap}>
        <div className={s.labelBlock}>
          <p className={`${s.eyebrow} reveal reveal-blur`}>
            {ch.eyebrow} <span className={s.eyebrowSub}>{ch.eyebrowSub}</span>
          </p>
        </div>
        <h2 className={`${s.hMd} ${s.colLeft}`} style={{ marginBottom: 24 }}>
          <SplitWords text={(ch as typeof ch & { headingA: string }).headingA} baseDelay={120} />
        </h2>
        <h2 className={`${s.hMd} ${s.colLeft}`}>
          <SplitWords text={(ch as typeof ch & { headingB: string }).headingB} baseDelay={520} />
        </h2>
      </div>
    </section>
  );
}
