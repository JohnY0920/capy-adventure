"use client";

import { useSyncExternalStore } from "react";
import { newSave, parseSave, withToday, type Save } from "./progress";

const KEY = "capybara-adventure-save";
const listeners = new Set<() => void>();
let current: Save | null = null;

function read(): Save {
  if (!current) {
    let text: string | null = null;
    try {
      text = localStorage.getItem(KEY);
    } catch {
      // Storage can be blocked in private windows. The game still works, it just forgets.
    }
    current = parseSave(text);
  }
  return current;
}

export function getSave(): Save {
  return typeof window === "undefined" ? newSave() : read();
}

export function updateSave(change: (save: Save) => Save) {
  const next = change(read());
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // See read().
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = parseSave(event.newValue);
    notify();
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") updateSave((save) => withToday(save));
  };
  window.addEventListener("storage", onStorage);
  document.addEventListener("visibilitychange", onVisible);
  const midnightCheck = window.setInterval(onVisible, 60_000);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("visibilitychange", onVisible);
    window.clearInterval(midnightCheck);
  };
}

/** Null while the page is still loading the saved game. */
export function useSave(): Save | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
