"use client";

import { useEffect, useRef } from "react";

/** Adds .visible to .reveal elements inside the container when it enters viewport.
 *  Each .reveal element may carry data-delay="ms" to override the default i*60 stagger. */
export function useReveal() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const items = el.querySelectorAll<HTMLElement>(".reveal");
    if (!items.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const targets = (entry.target as HTMLElement).querySelectorAll<HTMLElement>(".reveal");
            targets.forEach((t, i) => {
              const raw = t.dataset.delay;
              const delay = raw !== undefined ? parseInt(raw, 10) : 100 * i + 8 * i * i;
              setTimeout(() => t.classList.add("visible"), delay);
            });
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -80px 0px" },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return ref;
}
