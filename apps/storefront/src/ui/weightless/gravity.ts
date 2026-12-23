"use client";

import { useSyncExternalStore } from "react";

// One switch for the whole shop. Off: things float. On: everything rests on the floor
// and the decorative motion stops. The choice is remembered on this device; until one is made, a
// visitor who asked their system for less motion gets gravity.

const STORAGE_KEY = "gravity";
const listeners = new Set<() => void>();
let current: boolean | null = null;

function read(): boolean {
  if (current !== null) return current;
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked; the switch then works for this page view only.
  }
  current =
    stored === null
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : stored === "on";
  document.documentElement.dataset.gravity = current ? "on" : "off";
  return current;
}

export function setGravity(on: boolean): void {
  current = on;
  document.documentElement.dataset.gravity = on ? "on" : "off";
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // See `read`.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** `true` while gravity is on. */
export function useGravity(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}
