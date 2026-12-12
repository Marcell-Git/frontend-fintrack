"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "fintrack:storage";

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const subscribe = (onChange) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

// Nilai localStorage yang ikut memicu render; null saat render server
export const useStored = (key) => useSyncExternalStore(subscribe, () => read(key), () => null);

export function setStored(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
