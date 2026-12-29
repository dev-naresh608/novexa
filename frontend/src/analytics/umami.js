/**
 * Umami Analytics (https://cloud.umami.is): page views, clicks and events.
 * No cookies, and nothing personal is sent: no names, emails, phones or
 * addresses, only the internal account id and role of a signed-in person.
 */
const SCRIPT_URL = "https://cloud.umami.is/script.js";
const WEBSITE_ID = "988b981f-c138-4bcd-90d9-2c5d1538c539";

const LOCAL_HOST = /^(localhost|127\.|192\.168\.|10\.|\[::1\])/;
const MAX_WAITING = 50;

// Things that happen before the script has loaded wait here.
let waiting = [];

const run = (action) => {
  if (window.umami) action(window.umami);
  else if (waiting && waiting.length < MAX_WAITING) waiting.push(action);
};

const KEPT_PARAMS = /^(utm_\w+|category|search|role|page|status)$/;

/** Hides anything that could identify a person inside a piece of text. */
export const cleanText = (value) =>
  String(value ?? "")
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\b[0-9a-f]{24}\b/gi, ":id")
    .replace(/\+?\d[\d\s-]{7,}\d/g, "[number]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);

/** /orders/65f0c2… becomes /orders/:id, and private query values are dropped. */
export const cleanUrl = (value) => {
  if (!value) return value;
  try {
    const url = new URL(value, window.location.origin);
    const path = url.pathname.replace(/\/[0-9a-f]{24}(?=\/|$)/gi, "/:id");
    if (url.origin !== window.location.origin) return url.origin + path;

    const params = new URLSearchParams();
    for (const [key, text] of url.searchParams) {
      if (KEPT_PARAMS.test(key)) params.set(key, cleanText(text));
    }
    const query = params.toString();
    const page = path + (query ? `?${query}` : "");
    return value.startsWith("/") ? page : url.origin + page;
  } catch {
    return window.location.origin;
  }
};

/** Records an event, for example track("Add to cart", { product: "Samosa" }). */
export const track = (name, data) => {
  const values = {};
  for (const [key, value] of Object.entries(data || {})) {
    if (value === undefined || value === null || value === "") continue;
    values[key] = typeof value === "string" ? cleanText(value) : value;
  }
  const hasValues = Object.keys(values).length > 0;
  run((umami) => umami.track(name.slice(0, 50), hasValues ? values : undefined));
};

/** Ties what follows to an account id, or to "guest" when id is empty. */
export const identify = (id, role) =>
  run((umami) => umami.identify(id ? String(id) : "", { role }));

/** Adds the Umami script. Called after the page has loaded, so it costs no speed. */
export const loadUmami = () => {
  if (LOCAL_HOST.test(window.location.hostname)) {
    waiting = null;
    return;
  }

  window.novexaBeforeSend = (type, payload) => ({
    ...payload,
    url: cleanUrl(payload.url),
    referrer: cleanUrl(payload.referrer),
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = SCRIPT_URL;
  script.dataset.websiteId = WEBSITE_ID;
  script.dataset.beforeSend = "novexaBeforeSend";
  script.dataset.performance = "true";
  script.onload = () => {
    const actions = waiting || [];
    waiting = null;
    if (window.umami) actions.forEach((action) => action(window.umami));
  };
  // An ad blocker can stop the script. The site must work the same without it.
  script.onerror = () => {
    waiting = null;
  };
  document.head.append(script);
};
