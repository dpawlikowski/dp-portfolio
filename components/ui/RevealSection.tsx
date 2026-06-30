"use client";

import { useRef, useEffect } from "react";

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/** Wraps a block of content. When the block enters the viewport the wrapper
 *  itself gains the `.visible` class (for whole-section fades) AND every
 *  direct child with `.reveal` is staggered in. A single IntersectionObserver
 *  is created per instance — clean on unmount. */
export default function RevealSection({ children, className, delay = 0 }: RevealSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const items = el.querySelectorAll<HTMLElement>(".reveal");
    if (!items.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          items.forEach((item, i) => {
            const raw = item.dataset.delay;
            const itemDelay = delay + (raw !== undefined ? parseInt(raw, 10) : 100 * i + 8 * i * i);
            setTimeout(() => item.classList.add("visible"), itemDelay);
          });
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.08 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
