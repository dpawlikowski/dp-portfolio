"use client";

import { useState } from "react";
import { globalUiTick } from "@/lib/audioCallbacks";
import MenuOverlay from "./MenuOverlay";
import TransitionLink from "./TransitionLink";
import styles from "./Nav.module.css";

/* Spec sec 3 — not a sticky navbar, an OS-style HUD pinned to the
   viewport edges. "Menu" is a system index, not a hamburger drawer.
   Single navigation entry point: [ INDEX ] opens MenuOverlay — no
   duplicate inline link list competing with it. */
export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className={styles.header} role="banner">
        <TransitionLink href="/" className={styles.logo} aria-label="DP — Home">
          DP
        </TransitionLink>

        <button
          className={styles.menuTrigger}
          onClick={() => setOpen(true)}
          onMouseEnter={() => globalUiTick(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label="Open site index"
        >
          [&nbsp;INDEX&nbsp;]
        </button>
      </header>

      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
