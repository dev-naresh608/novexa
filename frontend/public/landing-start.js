// Starts the app on the prebuilt landing page (index.html after a build).
// The page is already readable without JavaScript, so the main picture is shown
// first and the app loads right after it, or after 2 seconds at the latest.
(() => {
  const { app, preload } = document.currentScript.dataset;
  const picture = document.querySelector('#root img[fetchpriority="high"]');
  let started = false;
  let signedIn = false;
  try {
    signedIn = localStorage.getItem("novexa_signed_in") === "1";
  } catch {
    // Storage is blocked: treat as a guest.
  }

  const start = () => {
    if (started) return;
    started = true;
    for (const href of preload.split(" ").filter(Boolean)) {
      const link = document.createElement("link");
      link.rel = "modulepreload";
      link.href = href;
      document.head.append(link);
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = app;
    document.head.append(script);
  };

  setTimeout(start, 2000);
  addEventListener("pointerdown", start, { once: true, passive: true });
  addEventListener("keydown", start, { once: true });

  const canSeePaint = window.PerformanceObserver?.supportedEntryTypes?.includes(
    "largest-contentful-paint",
  );
  if (!picture || signedIn) {
    start();
  } else if (canSeePaint) {
    new PerformanceObserver((list, observer) => {
      if (!list.getEntries().some((entry) => entry.element === picture)) return;
      observer.disconnect();
      start();
    }).observe({ type: "largest-contentful-paint", buffered: true });
  } else {
    picture
      .decode()
      .then(() => requestAnimationFrame(() => setTimeout(start)), start);
  }
})();
