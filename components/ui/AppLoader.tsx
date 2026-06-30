"use client";

import { useState, useEffect } from "react";
import { useNavProgress } from "@/lib/navProgress";
import styles from "./AppLoader.module.css";

/** Appears after 400 ms of pending navigation so users always see feedback
 *  on slow routes (e.g. case-studies with heavy WebGL). Fast navigations
 *  (<400 ms) never show the overlay — no flash. */
export default function AppLoader() {
  const pending = useNavProgress((s) => s.pending);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!pending) { setVisible(false); return; }
    const t = setTimeout(() => setVisible(true), 400);
    return () => clearTimeout(t);
  }, [pending]);

  return (
    <div
      className={`${styles.overlay} ${visible ? styles.show : ""}`}
      aria-hidden="true"
      aria-live="polite"
    >
      <div className={styles.ring} />
      <span className={styles.label}>Loading</span>
    </div>
  );
}
