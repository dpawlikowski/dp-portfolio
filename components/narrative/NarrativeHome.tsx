"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useScrollStore } from "@/lib/scrollStore";
import ChapterHero from "./ChapterHero";
import ChapterMap from "./ChapterMap";
import ChapterEnterprise from "./ChapterEnterprise";
import ChapterGaming from "./ChapterGaming";
import ChapterDeFi from "./ChapterDeFi";
import ChapterAI from "./ChapterAI";
import ChapterTransformation from "./ChapterTransformation";
import ChapterManifest from "./ChapterManifest";
import ChapterContact from "./ChapterContact";
import HUD from "../ui/HUD";
import ScrollIndicator from "../ui/ScrollIndicator";
import MotionToggle from "../ui/MotionToggle";
import styles from "./NarrativeHome.module.css";

const Scene    = dynamic(() => import("../webgl/Scene"),   { ssr: false });
const Preloader = dynamic(() => import("../ui/Preloader"),  { ssr: false });

export default function NarrativeHome() {
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // fade scroll cue as hero scrolls away
  useEffect(() => {
    return useScrollStore.subscribe((s) => {
      if (scrollCueRef.current) {
        const opacity = Math.max(0, 1 - s.progress / 0.06);
        scrollCueRef.current.style.opacity = String(opacity.toFixed(2));
      }
    });
  }, []);

  return (
    <>
      <Preloader />
      <Scene />
      <ScrollIndicator />

      {/* fixed chrome — the "DP" mark lives in the global OS-style Nav now;
          this used to render its own duplicate brand mark on top of it. */}
      <div className={styles.scrollcue} ref={scrollCueRef} aria-hidden="true">
        <span className={styles.bar} />
        <span>Scroll</span>
      </div>

      <div className={styles.hudWrap}>
        <MotionToggle />
        <HUD />
      </div>

      <main id="main-content" className={`narrative-content ${styles.content}`}>
        <ChapterHero />
        <ChapterMap />
        <ChapterEnterprise />
        <ChapterGaming />
        <ChapterDeFi />
        <ChapterAI />
        <ChapterTransformation />
        <ChapterManifest />
        <ChapterContact />
      </main>
    </>
  );
}
