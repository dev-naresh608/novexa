import { trackApiCalls } from "./apiEvents";
import { trackClicks } from "./clicks";
import { identify, loadUmami } from "./umami";

export { track } from "./umami";

/** Starts analytics for the whole app. Called once, from main.jsx. */
export const startAnalytics = (store, api) => {
  trackApiCalls(api);
  trackClicks();

  // Who is using the app: the account id and role, or a guest.
  let currentId;
  const updatePerson = () => {
    const { user, isCheckingAuth } = store.getState().auth;
    if (isCheckingAuth) return;
    const id = user?._id || user?.id || null;
    if (id === currentId) return;
    const isFirstCheck = currentId === undefined;
    currentId = id;
    if (id) identify(id, user.role || "customer");
    else if (!isFirstCheck) identify("", "guest");
  };
  store.subscribe(updatePerson);

  const start = () => {
    if (window.requestIdleCallback) {
      window.requestIdleCallback(loadUmami, { timeout: 3000 });
    } else {
      setTimeout(loadUmami, 500);
    }
  };
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
};
