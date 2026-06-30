"use client";

import { useEffect, useState } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import { STATE_NAMES, STOPS } from "@/lib/states";
import styles from "./HUD.module.css";

export default function HUD() {
  const progress = useScrollStore((s) => s.progress);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    // find active state index
    let active = 0;
    for (let i = 0; i < STOPS.length - 1; i++) {
      if (progress >= STOPS[i]) active = i;
    }
    setIdx(active);
  }, [progress]);

  return (
    <div className={styles.counter} aria-live="polite" aria-atomic="true">
      <b>{String(idx + 1).padStart(2, "0")}</b> — {STATE_NAMES[idx]} / {STOPS.length - 1}
    </div>
  );
}
