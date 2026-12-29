import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while rendering the prebuilt landing page HTML (and during its first
 * client render), true afterwards. Use it for anything that needs the browser,
 * such as portals.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
