import { cleanUrl, track } from "./umami";

const CLICKABLE = 'a, button, [role="button"], summary';

/** A short, safe name for what was clicked. Long or number filled text may hold
    order or customer details, so that is never sent. */
export const getClickLabel = (element) => {
  const text = (
    element.dataset.track ||
    element.getAttribute("aria-label") ||
    element.innerText ||
    element.title ||
    ""
  )
    .replace(/\s+/g, " ")
    .trim();

  const isSafe = text && text.length <= 40 && !/[\d@₹]/.test(text);
  if (isSafe) return text;
  if (element.tagName === "A") return `Link to ${cleanUrl(element.getAttribute("href"))}`;
  return "Other button";
};

export const trackClicks = () => {
  let last = { element: null, time: 0 };

  document.addEventListener(
    "click",
    (event) => {
      const element = event.target.closest?.(CLICKABLE);
      if (!element || element.closest("[data-no-track]")) return;

      // A quick second click on the same thing is one click.
      const now = Date.now();
      if (element === last.element && now - last.time < 1000) return;
      last = { element, time: now };

      track("Click", { button: getClickLabel(element) });
    },
    { capture: true, passive: true },
  );
};
