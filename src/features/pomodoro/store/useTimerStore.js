import { create } from "zustand";
import { read, write, KEYS } from "../../../shared/lib/storage";

const defaults = { focusMin: 25, breakMin: 5 };

const savedSettings = read(KEYS.settings, defaults);
const savedTimer = read(KEYS.timer, null);

/**
 * The timer stores `endsAt` (an absolute timestamp), never a countdown integer.
 * Remaining time is always derived from Date.now(), so backgrounding the tab,
 * sleeping the machine, or refreshing the page cannot desync a focus block.
 */
export const useTimerStore = create((set, get) => ({
  focusMin: savedSettings.focusMin,
  breakMin: savedSettings.breakMin,

  phase: savedTimer?.phase ?? "focus", // "focus" | "break"
  running: savedTimer?.running ?? false,
  endsAt: savedTimer?.endsAt ?? null,
  pausedRemaining: savedTimer?.pausedRemaining ?? null,

  sessions: read(KEYS.sessions, []),

  persist: () => {
    const { phase, running, endsAt, pausedRemaining, focusMin, breakMin } = get();
    write(KEYS.timer, { phase, running, endsAt, pausedRemaining });
    write(KEYS.settings, { focusMin, breakMin });
  },

  setDurations: (focusMin, breakMin) => {
    set({ focusMin, breakMin });
    if (!get().running) {
      set({ endsAt: null, pausedRemaining: null });
    }
    get().persist();
  },

  start: () => {
    const { phase, focusMin, breakMin, pausedRemaining } = get();
    const durationMs = pausedRemaining ?? (phase === "focus" ? focusMin : breakMin) * 60000;
    set({ running: true, endsAt: Date.now() + durationMs, pausedRemaining: null });
    get().persist();
  },

  pause: () => {
    const { endsAt } = get();
    if (!endsAt) return;
    set({ running: false, pausedRemaining: Math.max(0, endsAt - Date.now()), endsAt: null });
    get().persist();
  },

  reset: () => {
    set({ running: false, endsAt: null, pausedRemaining: null });
    get().persist();
  },

  switchPhase: (phase) => {
    set({ phase, running: false, endsAt: null, pausedRemaining: null });
    get().persist();
  },

  /** Called when a phase runs to zero. Focus phases are logged as sessions. */
  completePhase: () => {
    const { phase, focusMin, sessions } = get();

    if (phase === "focus") {
      const session = {
        id: `${Date.now()}`,
        minutes: focusMin,
        completedAt: new Date().toISOString(),
      };
      const next = [...sessions, session];
      write(KEYS.sessions, next);
      set({ sessions: next });
    }

    set({
      phase: phase === "focus" ? "break" : "focus",
      running: false,
      endsAt: null,
      pausedRemaining: null,
    });
    get().persist();
  },

  remainingMs: () => {
    const { running, endsAt, pausedRemaining, phase, focusMin, breakMin } = get();
    if (running && endsAt) return Math.max(0, endsAt - Date.now());
    if (pausedRemaining != null) return pausedRemaining;
    return (phase === "focus" ? focusMin : breakMin) * 60000;
  },
}));
