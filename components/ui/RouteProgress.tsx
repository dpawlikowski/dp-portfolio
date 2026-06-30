"use client";

import { useEffect, useRef, useState } from "react";
import { useNavProgress } from "@/lib/navProgress";
import styles from "./RouteProgress.module.css";

type Phase = "idle" | "active" | "done";

/** Slim top-edge bar reflecting the shared useTransition pending state from
 *  every TransitionLink. Grows toward 70% while pending (never reaches 100%
 *  on its own — we don't know real load progress), snaps to 100% the instant
 *  the transition resolves, then fades out. */
export default function RouteProgress() {
  const pending = useNavProgress((s) => s.pending);
  const [phase, setPhase] = useState<Phase>("idle");
  const doneTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (pending) {
      if (doneTimer.current) clearTimeout(doneTimer.current);
      setPhase("active");
      return;
    }
    setPhase((p) => (p === "active" ? "done" : p));
  }, [pending]);

  useEffect(() => {
    if (phase !== "done") return;
    doneTimer.current = setTimeout(() => setPhase("idle"), 260);
    return () => {
      if (doneTimer.current) clearTimeout(doneTimer.current);
    };
  }, [phase]);

  return (
    <div
      className={`${styles.bar} ${phase !== "idle" ? styles.active : ""}`}
      style={phase === "done" ? { width: "100%" } : undefined}
      aria-hidden="true"
    />
  );
}
