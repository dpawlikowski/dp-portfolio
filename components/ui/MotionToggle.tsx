"use client";

import { useEffect } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import styles from "./MotionToggle.module.css";

/* Spec sec 19 — a visible toggle, not just OS-level prefers-reduced-motion.
   Drives a reactive flag Scene.tsx reads every frame, so flipping it live
   kills shaders/parallax/idle motion immediately, no reload needed. */
export default function MotionToggle() {
  const reduceMotion = useScrollStore((s) => s.reduceMotion);
  const setReduceMotion = useScrollStore((s) => s.setReduceMotion);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [setReduceMotion]);

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => setReduceMotion(!reduceMotion)}
      aria-pressed={reduceMotion}
    >
      <span className={`${styles.box} ${reduceMotion ? styles.on : ""}`} aria-hidden="true" />
      Reduce Motion
    </button>
  );
}
