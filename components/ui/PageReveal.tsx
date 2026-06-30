"use client";

import { useEffect } from "react";

/** Scroll-reveal orchestrator for subpages.
 *
 *  Two modes:
 *  - Initial batch: elements already in the viewport when the page loads fire
 *    together in the first IO callback. They get a staggered entrance cascade
 *    (60 ms apart, starting 160 ms after mount) so the user sees the page
 *    "build itself in" rather than popping up all at once.
 *  - Scroll-triggered: elements that enter the viewport later fire with a
 *    threshold of 0.2 + rootMargin -120 px, meaning the animation only starts
 *    once the element is well inside the visible area — so the user always
 *    watches it play, not arrives to find it already done.
 *
 *  Each element may carry data-delay="ms" to add extra per-item offset on top
 *  of the stagger (useful for sibling rows that should feel staggered within
 *  a section). */
export default function PageReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!items.length) return;

    const timers: ReturnType<typeof setTimeout>[] = [];
    let initialBatchFired = false;
    let initialBatchIndex = 0;

    const INITIAL_BASE = 160;  // ms before first element starts on page load
    const STAGGER      = 70;   // ms between each item in the initial batch
    const SCROLL_BASE  = 0;    // no extra base for scroll-triggered (trigger is the delay)

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (!visible.length) return;

        // First callback = initial viewport batch (fires synchronously on observe)
        const isInitialBatch = !initialBatchFired;
        initialBatchFired = true;

        for (const entry of visible) {
          const el = entry.target as HTMLElement;
          const extra = el.dataset.delay !== undefined ? parseInt(el.dataset.delay, 10) : 0;

          let delay: number;
          if (isInitialBatch) {
            // cascade: each in-viewport element appears STAGGER ms after the previous
            delay = INITIAL_BASE + initialBatchIndex * STAGGER + extra;
            initialBatchIndex++;
          } else {
            // scroll-triggered: starts playing immediately as element enters
            delay = SCROLL_BASE + extra;
          }

          const t = setTimeout(() => el.classList.add("visible"), delay);
          timers.push(t);
          io.unobserve(el);
        }
      },
      {
        threshold: 0.18,
        // negative bottom margin: element must be 120 px above viewport bottom
        // before the animation fires — user is looking at it when it plays
        rootMargin: "0px 0px -120px 0px",
      },
    );

    // Slight defer so hydration + paint finish before we start watching
    const startTimer = setTimeout(() => {
      items.forEach((item) => io.observe(item));
    }, 50);

    return () => {
      clearTimeout(startTimer);
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
