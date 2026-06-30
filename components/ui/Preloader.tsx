"use client";

import { useState, useEffect } from "react";
import styles from "./Preloader.module.css";

const SEEN_KEY = "dp-preloader-seen";

/* Spec sec 16 — staged reveal on first visit only. Client-side navigations
   (e.g. breadcrumb → home) skip straight to phase 3 so the page renders
   immediately without covering content with a black screen. */
export default function Preloader() {
  // Start at phase 3 (hidden) for return visits; phase 0 only on cold load.
  const [phase, setPhase] = useState(3);
  const [reduceMotion] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return; // already seen this session
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch { /* private browsing — just skip preloader */ return; }

    setPhase(0);

    if (reduceMotion) {
      const t = setTimeout(() => setPhase(3), 300);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1500);
    const t3 = setTimeout(() => setPhase(3), 2500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [reduceMotion]);

  if (phase >= 3) return null;

  return (
    <div className={`${styles.loader} ${phase === 0 ? styles.black : ""}`} aria-hidden="true">
      {phase >= 1 && <span className={styles.seed} />}
      {phase >= 2 && <span className={styles.text}>Mapping complexity…</span>}
    </div>
  );
}
