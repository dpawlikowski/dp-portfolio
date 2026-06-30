"use client";

import { useEffect } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import { STATE_NAMES, STOPS } from "@/lib/states";
import { NAV_ITEMS } from "@/lib/content";
import { globalUiTick } from "@/lib/audioCallbacks";
import TransitionLink from "./TransitionLink";
import styles from "./MenuOverlay.module.css";

// Single source of truth: same NAV_ITEMS the header links use (lib/content.ts).
// Previously this overlay kept its own hardcoded MENU_ITEMS list — two navs
// with slightly different labels/order competing for the same job. "Home" is
// kept in this list (not dropped) — the small logo dot is an easy-to-miss
// way back to "/" on its own; every page should have one obvious, explicit
// way home, and the full-screen index is the most discoverable place for it.
const MENU_ITEMS = NAV_ITEMS.map((item, i) => ({
  n: String(i + 1).padStart(2, "0"),
  label: item.label.replace(/^\d+\s/, ""),
  href: item.href,
}));

interface Props {
  open: boolean;
  onClose: () => void;
}

/* Spec sec 4 — clicking "Menu" doesn't open a drawer, it takes over the
   whole screen. The mesh freezes (Scene.tsx reads scrollStore.menuOpen)
   and a mini map of the system shows the current chapter. */
export default function MenuOverlay({ open, onClose }: Props) {
  const progress = useScrollStore((s) => s.progress);
  const setMenuOpen = useScrollStore((s) => s.setMenuOpen);

  useEffect(() => {
    setMenuOpen(open);
  }, [open, setMenuOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  let active = 0;
  for (let i = 0; i < STOPS.length; i++) {
    if (progress >= STOPS[i]) active = i;
  }

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Navigation menu">
      <button
        className={styles.close}
        onClick={onClose}
        onMouseEnter={() => globalUiTick(true)}
        aria-label="Close menu"
      >
        [&nbsp;CLOSE&nbsp;]
      </button>

      <nav className={styles.list} aria-label="Pages">
        {MENU_ITEMS.map((item) => (
          <TransitionLink
            key={item.href}
            href={item.href}
            className={styles.item}
            onClick={onClose}
            onMouseEnter={() => globalUiTick(true)}
          >
            <span className={styles.n}>{item.n}</span>
            <span>{item.label}</span>
          </TransitionLink>
        ))}
      </nav>

      <div className={styles.map} aria-hidden="true">
        {STATE_NAMES.map((name, i) => (
          <span
            key={name}
            className={`${styles.mapItem} ${i === active ? styles.mapActive : ""}`}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
