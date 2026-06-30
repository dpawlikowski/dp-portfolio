"use client";

import { useState, useCallback, useEffect } from "react";
import styles from "./AudioHUD.module.css";
import { useAudioEngine } from "./useAudioEngine";
import { registerPlock, registerUiTick, registerDefiStep } from "@/lib/audioCallbacks";

export default function AudioHUD() {
  const [on, setOn] = useState(false);
  // Bubble always visible on load; hides only once the user turns sound on.
  const [showHint, setShowHint] = useState(false);
  const { enable, disable, uiTick, plock, defiStep } = useAudioEngine();

  useEffect(() => {
    registerPlock(plock);
    registerUiTick(uiTick);
    registerDefiStep(defiStep);
  }, [plock, uiTick, defiStep]);

  // Show bubble a beat after mount — reads as invitation, not popup ambush.
  useEffect(() => {
    const t = setTimeout(() => setShowHint(true), 1400);
    return () => clearTimeout(t);
  }, []);

  const toggle = useCallback(() => {
    if (on) { disable(); setOn(false); setShowHint(true); }
    else     { enable(); setOn(true); setShowHint(false); }
  }, [on, enable, disable]);

  return (
    <div className={styles.wrap}>
      {showHint && (
        <div className={styles.bubble} role="status">
          <p className={styles.bubbleText}>Turn sound on for the full experience</p>
          <span className={styles.bubbleArrow} aria-hidden="true" />
        </div>
      )}
      <button
        className={`${styles.sound} ${on ? styles.on : ""}`}
        onClick={toggle}
        aria-label={on ? "Mute sound" : "Enable sound"}
        aria-pressed={on}
        onMouseEnter={() => uiTick(true)}
      >
        <span className={styles.ic} aria-hidden="true" />
        <span className={styles.lab}>Sound</span>
      </button>
    </div>
  );
}
