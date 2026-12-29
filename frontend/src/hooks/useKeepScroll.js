import { useCallback, useRef } from "react";

/**
 * Keeps the page where the user scrolled it while a list below is reloaded.
 * A shorter list would make the page shorter and push the view up, so call
 * `keepScroll` right before the list changes: it gives the list at least the
 * height needed to fill the screen from where the user is now.
 */
export const useKeepScroll = () => {
  const listRef = useRef(null);

  const keepScroll = useCallback(() => {
    const list = listRef.current;
    const scroller = list?.closest("main");
    if (!scroller) return;

    const spaceBelow = parseFloat(getComputedStyle(scroller).paddingBottom) || 0;
    const height =
      scroller.getBoundingClientRect().bottom -
      list.getBoundingClientRect().top -
      spaceBelow;
    list.style.minHeight = `${Math.max(0, Math.ceil(height))}px`;
  }, []);

  return { listRef, keepScroll };
};
