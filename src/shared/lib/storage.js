/**
 * Thin persistence layer. Everything the app saves goes through here so that
 * swapping localStorage for Supabase later means rewriting only this file.
 */

const PREFIX = "streakwork:";

export function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota exceeded or private mode — fail silently */
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    /* ignore */
  }
}

export const KEYS = {
  tasks: "tasks",
  sessions: "sessions",
  timer: "timer",
  settings: "settings",
  achievements: "achievements",
};
