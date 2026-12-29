import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import store from "./app/store.js";
import api, { setupApiInterceptors } from "./configs/api.js";
import { startAnalytics } from "./analytics";
import { rotateToken } from "./modules/auth/store/authThunk.js";

setupApiInterceptors(store, rotateToken);
startAnalytics(store, api);

// Auto-recover if dynamic chunks fail to load across redeployments
window.addEventListener("vite:preloadError", (event) => {
  console.warn("Vite chunk failed to load, reloading to fetch latest build...", event);
  const hasReloaded = sessionStorage.getItem("novexa_chunk_reload");
  if (!hasReloaded) {
    sessionStorage.setItem("novexa_chunk_reload", "true");
    window.location.reload();
  }
});

import { Provider } from "react-redux";

const container = document.getElementById("root");
// Remembers in this browser that someone is signed in (also read by
// public/landing-start.js). It only decides how the page starts, never access.
const SIGNED_IN_KEY = "novexa_signed_in";
const wasSignedIn = () => {
  try {
    return localStorage.getItem(SIGNED_IN_KEY) === "1";
  } catch {
    return false;
  }
};
let savedSignedIn = wasSignedIn();
store.subscribe(() => {
  const { isAuthenticated, isCheckingAuth } = store.getState().auth;
  if (isCheckingAuth || isAuthenticated === savedSignedIn) return;
  savedSignedIn = isAuthenticated;
  try {
    if (isAuthenticated) localStorage.setItem(SIGNED_IN_KEY, "1");
    else localStorage.removeItem(SIGNED_IN_KEY);
  } catch {
    // Storage is blocked: the page still works, it just starts the normal way.
  }
});

// The build puts ready-made landing page HTML into index.html (see
// build-plugins/prerender.js). It shows a guest's landing page with an empty
// cart and search box, so only reuse it when React would render that here too.
const canReuseHtml =
  !savedSignedIn &&
  container.firstElementChild &&
  window.location.pathname === "/" &&
  !new URLSearchParams(window.location.search).has("search") &&
  store.getState().cart.guestCart.length === 0;

if (canReuseHtml) {
  // serverState: React compares the ready-made HTML with this first state, even
  // if the session check signs the visitor in while the page is still starting.
  hydrateRoot(
    container,
    <Provider store={store} serverState={store.getState()}>
      <App />
    </Provider>,
  );
} else {
  createRoot(container).render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}
