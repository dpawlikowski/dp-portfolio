import { create } from "zustand";

interface ScrollState {
  progress: number;
  setProgress: (p: number) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  reduceMotion: boolean;
  setReduceMotion: (v: boolean) => void;
  /** AI chapter: 0..4, mirrors AI_CELLS reveal stage (chaos→clustering→patterns→interfaces).
   *  Scene.tsx reads this to settle mesh jitter in sync with the DOM sequence. */
  aiStep: number;
  setAiStep: (n: number) => void;
  /** DeFi chapter: 0..5, mirrors FLOW_STEPS reveal stage (Wallet→…→Production).
   *  Scene.tsx reads this to ramp mesh alpha/lines as the build-sequence completes. */
  defiStep: number;
  setDefiStep: (n: number) => void;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const useScrollStore = create<ScrollState>((set) => ({
  progress: 0,
  setProgress: (p) => set({ progress: p }),
  menuOpen: false,
  setMenuOpen: (v) => set({ menuOpen: v }),
  reduceMotion: prefersReducedMotion(),
  setReduceMotion: (v) => set({ reduceMotion: v }),
  aiStep: 0,
  setAiStep: (n) => set((s) => (n > s.aiStep ? { aiStep: n } : s)),
  defiStep: 0,
  setDefiStep: (n) => set((s) => (n > s.defiStep ? { defiStep: n } : s)),
}));
