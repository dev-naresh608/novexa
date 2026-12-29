import { useEffect, useState } from "react";

const FIRST_INPUT_EVENTS = ["pointerdown", "keydown", "touchstart"];

/**
 * Turns true once the page has loaded and the browser is idle, or as soon as
 * the visitor interacts. Used to keep non-essential UI out of the first load.
 */
export function useAfterLoad(delayMs = 0) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let timer;
    let idleId;
    const show = () => setReady(true);
    const whenIdle = () => {
      timer = setTimeout(() => {
        if (window.requestIdleCallback) {
          idleId = window.requestIdleCallback(show, { timeout: 2000 });
        } else {
          show();
        }
      }, delayMs);
    };

    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    FIRST_INPUT_EVENTS.forEach((name) =>
      window.addEventListener(name, show, { once: true, passive: true }),
    );

    return () => {
      clearTimeout(timer);
      if (idleId) window.cancelIdleCallback(idleId);
      window.removeEventListener("load", whenIdle);
      FIRST_INPUT_EVENTS.forEach((name) =>
        window.removeEventListener(name, show),
      );
    };
  }, [delayMs]);

  return ready;
}
