import { create } from "zustand";

interface NavProgressState {
  pending: boolean;
  setPending: (v: boolean) => void;
}

/** Shared across every TransitionLink instance so a single top-level
 *  RouteProgress bar can react to whichever link triggered the navigation. */
export const useNavProgress = create<NavProgressState>((set) => ({
  pending: false,
  setPending: (v) => set({ pending: v }),
}));
