import type Lenis from "lenis";

/* Shared Lenis handle so non-provider components (ScrollIndicator,
   MenuOverlay) can trigger smooth scrollTo without prop-drilling. */
let instance: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  instance = l;
}

export function getLenis() {
  return instance;
}

/** Scroll to a given narrative progress (0..1) along `.narrative-content`. */
export function scrollToProgress(p: number) {
  const el = document.querySelector(".narrative-content") as HTMLElement | null;
  const lenis = instance;
  if (!el || !lenis) return;

  const start = el.offsetTop;
  const end = start + el.offsetHeight - window.innerHeight;
  const target = start + (end - start) * Math.min(1, Math.max(0, p));

  lenis.scrollTo(target, { duration: 1.2 });
}
