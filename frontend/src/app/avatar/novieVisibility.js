import { useSyncExternalStore } from "react";

/**
 * Remembers that the visitor hid Novie. Kept apart from the mascot itself, so
 * the mascot code is not even downloaded while it is hidden.
 */
const KEY = "novexa_novie_hidden";
const listeners = new Set();

const readSaved = () => {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false; // Storage is blocked or missing (landing page build).
  }
};

let isHidden = readSaved();

const notify = () => listeners.forEach((listener) => listener());

export const setNovieHidden = (hidden) => {
  isHidden = hidden;
  try {
    if (hidden) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
  notify();
};

// Hiding Novie in one tab hides it in the others too.
const onStorage = (event) => {
  if (event.key !== KEY && event.key !== null) return;
  isHidden = readSaved();
  notify();
};

const subscribe = (listener) => {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
};

export const useNovieHidden = () =>
  useSyncExternalStore(
    subscribe,
    () => isHidden,
    () => false,
  );
