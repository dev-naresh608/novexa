import { useEffect, useRef, useState } from "react";

const TYPING_PAUSE = 400; // debounce: wait until typing stops
const MIN_GAP = 1000; // throttle: at most one new search per second

/**
 * Turns what is typed in a search box into the term to ask the server for.
 *
 * Spaces around the text (or only spaces) are not a new search. A new term is
 * given once typing pauses, and never more than once a second. Emptying the box
 * takes effect at once.
 *
 * `onNewTerm` runs together with the change, for example to go back to page 1.
 * It must keep the same identity between renders.
 */
export const useSearchTerm = (typedText, onNewTerm) => {
  const nextTerm = typedText.trim().replace(/\s+/g, " ");
  const [term, setTerm] = useState(nextTerm);
  const lastSearchAt = useRef(0);

  useEffect(() => {
    if (nextTerm === term) return;

    const wait = nextTerm
      ? Math.max(TYPING_PAUSE, lastSearchAt.current + MIN_GAP - Date.now())
      : 0;
    const timer = setTimeout(() => {
      lastSearchAt.current = Date.now();
      setTerm(nextTerm);
      onNewTerm?.();
    }, wait);
    return () => clearTimeout(timer);
  }, [nextTerm, term, onNewTerm]);

  return term;
};
