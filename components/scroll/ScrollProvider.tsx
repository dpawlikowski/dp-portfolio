"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScrollStore } from "@/lib/scrollStore";
import { setLenis } from "@/lib/lenisInstance";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const setProgress = useScrollStore((s) => s.setProgress);

  useEffect(() => {
    // Ensure browser doesn't try to restore scroll position from cache —
    // we handle all scroll-to-top logic ourselves (Lenis + TransitionLink).
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Premium scroll feel (spec sec 11): "1 wheel tick = small transformation",
    // never a jump to a new section. lerp smooths raw wheel/touch delta,
    // duration governs eased scrollTo() calls (chapter dots, menu links).
    const lenis = new Lenis({
      lerp: reduceMotion ? 1 : 0.07,
      duration: 1.4,
      smoothWheel: !reduceMotion,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;
    setLenis(lenis);

    lenis.on("scroll", ScrollTrigger.update);

    // store tickFn reference so we can remove it correctly on cleanup
    const tickFn = (time: number) => { lenis.raf(time * 1000); };
    gsap.ticker.add(tickFn);
    gsap.ticker.lagSmoothing(0);

    // transformation collapse state — one-shot 3.5s freeze at the "wow" moment
    let hasFrozen = false;
    let frozenTimer: ReturnType<typeof setTimeout> | null = null;

    ScrollTrigger.create({
      trigger: ".narrative-content",
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        // allow reset if user scrolls back before the threshold
        if (self.progress < 0.70) {
          if (hasFrozen) {
            hasFrozen = false;
            if (frozenTimer) { clearTimeout(frozenTimer); frozenTimer = null; }
          }
        }

        // one-shot freeze right as the Transformation chapter hands off to
        // Manifest (chapter boundary = 7/9 ≈ 0.778, matches new STOPS)
        if (self.progress >= 0.7778 && !hasFrozen) {
          hasFrozen = true;
          setProgress(0.7222); // hold visual at the settled Transformation state
          frozenTimer = setTimeout(() => {
            hasFrozen = false;
            frozenTimer = null;
            // catch up to wherever the user scrolled during the freeze
            setProgress(self.progress);
          }, 3500);
          return;
        }

        if (hasFrozen) return; // hold during freeze window

        setProgress(self.progress);
      },
    });

    return () => {
      if (frozenTimer) clearTimeout(frozenTimer);
      setLenis(null);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.ticker.remove(tickFn); // same reference — correctly removed
    };
  }, [setProgress]);

  return <>{children}</>;
}
