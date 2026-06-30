"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useTransition, type ComponentProps, type MouseEvent } from "react";
import { useNavProgress } from "@/lib/navProgress";
import { getLenis } from "@/lib/lenisInstance";

type Props = ComponentProps<typeof Link>;

/** Drop-in replacement for next/link on internal navigations. Wraps the
 *  route change in useTransition (so React keeps the current page visible
 *  while the next one streams in) and reports isPending into a shared store
 *  so a single RouteProgress bar can render for whichever link triggered it.
 *
 *  next.config.ts's experimental.viewTransition only auto-wraps navigations
 *  Next's own Link click-handler intercepts — a programmatic router.push()
 *  (which useTransition needs, to get a real isPending) never triggers it
 *  (confirmed by spying on document.startViewTransition: it's never called
 *  for router.push). So we drive the View Transition ourselves here: it
 *  takes the "old" snapshot synchronously, then waits on our promise, which
 *  we resolve once usePathname() actually matches the target route — i.e.
 *  once the new page has truly committed, not after a guessed timeout. */
export default function TransitionLink({ href, onClick, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const setPending = useNavProgress((s) => s.setPending);
  const resolveRef = useRef<(() => void) | null>(null);
  const targetPathRef = useRef<string | null>(null);

  useEffect(() => {
    setPending(isPending);
  }, [isPending, setPending]);

  useEffect(() => {
    if (resolveRef.current && targetPathRef.current && pathname === targetPathRef.current) {
      resolveRef.current();
      resolveRef.current = null;
      targetPathRef.current = null;
    }
    // scroll to top on every route change (Lenis or native fallback)
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    const navigate = () => startTransition(() => router.push(href as string));

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || reduceMotion) {
      navigate();
      return;
    }

    document.startViewTransition(() =>
      new Promise<void>((resolve) => {
        targetPathRef.current = (href as string).split("?")[0].split("#")[0];
        resolveRef.current = resolve;
        navigate();
        // Safety net: same-path links (hash/query-only) never flip pathname,
        // so don't leave the transition's promise hanging forever.
        setTimeout(() => {
          if (resolveRef.current === resolve) {
            resolveRef.current();
            resolveRef.current = null;
          }
        }, 1500);
      })
    );
  }

  return <Link href={href} onClick={handleClick} {...rest} />;
}
