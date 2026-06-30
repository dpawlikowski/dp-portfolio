"use client";

import { useState } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import { STATE_NAMES, STOPS } from "@/lib/states";
import { scrollToProgress } from "@/lib/lenisInstance";
import { globalUiTick } from "@/lib/audioCallbacks";
import styles from "./ScrollIndicator.module.css";

/* Spec sec 5 — not a progress bar. One dot per chapter, current chapter
   filled, hover reveals its name, click jumps there. Lives on the left
   edge so the user always knows "where am I" without breaking the
   one-mesh, one-focus rule of the page. */
export default function ScrollIndicator() {
  const progress = useScrollStore((s) => s.progress);
  const [hover, setHover] = useState<number | null>(null);

  let active = 0;
  for (let i = 0; i < STOPS.length; i++) {
    if (progress >= STOPS[i]) active = i;
  }

  return (
    <nav className={styles.rail} aria-label="Chapter progress">
      {STATE_NAMES.map((name, i) => (
        <div key={name} className={styles.item}>
          <button
            type="button"
            className={`${styles.dot} ${i === active ? styles.active : ""}`}
            onClick={() => scrollToProgress(STOPS[i])}
            onMouseEnter={() => { setHover(i); globalUiTick(true); }}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            onFocus={() => setHover(i)}
            onBlur={() => setHover((h) => (h === i ? null : h))}
            aria-label={`Go to chapter ${i + 1}: ${name}`}
            aria-current={i === active ? "step" : undefined}
          />
          <span className={`${styles.label} ${hover === i ? styles.labelVisible : ""}`}>
            {name}
          </span>
          {i < STATE_NAMES.length - 1 && <span className={styles.connector} aria-hidden="true" />}
        </div>
      ))}
    </nav>
  );
}
