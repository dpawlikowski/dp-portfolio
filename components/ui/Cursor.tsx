"use client";

import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

/* Spec sec 15 — desktop only. A small dot tracks the pointer exactly;
   a trailing ring eases behind it and grows on link/button hover.
   Elements marked data-cursor="view" additionally surface a "View" label. */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const isFine = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFine || reduceMotion) return;

    document.body.classList.add("custom-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const cur = { x: pos.x, y: pos.y };

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
    };
    window.addEventListener("mousemove", onMove);

    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>("a, button, [data-cursor]");
      const isView = !!target?.closest("[data-cursor='view']");
      ringRef.current?.classList.toggle(styles.ringHover, !!target);
      labelRef.current?.classList.toggle(styles.labelVisible, isView);
    };
    document.addEventListener("mouseover", onOver);

    const onLeaveWindow = () => {
      dotRef.current?.classList.add(styles.hidden);
      ringRef.current?.classList.add(styles.hidden);
    };
    const onEnterWindow = () => {
      dotRef.current?.classList.remove(styles.hidden);
      ringRef.current?.classList.remove(styles.hidden);
    };
    document.addEventListener("mouseleave", onLeaveWindow);
    document.addEventListener("mouseenter", onEnterWindow);

    let raf = 0;
    const tick = () => {
      cur.x += (pos.x - cur.x) * 0.2;
      cur.y += (pos.y - cur.y) * 0.2;
      if (dotRef.current) dotRef.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      if (ringRef.current) ringRef.current.style.transform = `translate(${cur.x}px, ${cur.y}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeaveWindow);
      document.removeEventListener("mouseenter", onEnterWindow);
      document.body.classList.remove("custom-cursor");
    };
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      <div ref={dotRef} className={styles.dot} />
      <div ref={ringRef} className={styles.ring}>
        <span ref={labelRef} className={styles.label}>View</span>
      </div>
    </div>
  );
}
