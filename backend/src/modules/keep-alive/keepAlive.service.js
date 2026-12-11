// Keeps the Render free-tier instance awake.
//
// Render spins a free web service down after 15 minutes without inbound
// traffic. This module pings the service's own public /api/health URL on a
// fixed interval (12 minutes by default), so there is always a request inside
// that window.
//
// Environment variables (all optional):
//   KEEP_ALIVE_URL               Base URL to ping. Defaults to RENDER_EXTERNAL_URL,
//                                which Render sets automatically on every deploy.
//   KEEP_ALIVE_INTERVAL_MINUTES  Minutes between pings (default 12, max 14).
//   KEEP_ALIVE_ENABLED           Set to "false" to turn it off.

const DEFAULT_INTERVAL_MINUTES = 12;
const MAX_INTERVAL_MINUTES = 14; // must stay under Render's 15-minute idle limit
const MIN_INTERVAL_MS = 10_000;
const REQUEST_TIMEOUT_MS = 30_000;
const HEALTH_PATH = "/api/health";

let timer = null;
let lastPing = null;

const resolveBaseUrl = () => {
  const raw = (process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL || "").trim();
  if (!/^https?:\/\//.test(raw)) return null;
  return raw.replace(/\/+$/, "");
};

const resolveIntervalMs = () => {
  const minutes = Number(process.env.KEEP_ALIVE_INTERVAL_MINUTES);
  const safe =
    Number.isFinite(minutes) && minutes > 0
      ? Math.min(minutes, MAX_INTERVAL_MINUTES)
      : DEFAULT_INTERVAL_MINUTES;
  return Math.max(Math.round(safe * 60_000), MIN_INTERVAL_MS);
};

export const pingOnce = async (url) => {
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "novexa-keep-alive", "X-Keep-Alive": "1" },
      signal: controller.signal,
    });
    lastPing = { ok: res.ok, status: res.status, ms: Date.now() - startedAt, at: new Date().toISOString() };
  } catch (error) {
    lastPing = {
      ok: false,
      status: null,
      error: error.name === "AbortError" ? "timeout" : error.message,
      ms: Date.now() - startedAt,
      at: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
  }

  if (lastPing.ok) {
    console.log(`💓 Keep-alive ping ${lastPing.status} in ${lastPing.ms}ms`);
  } else {
    console.warn(`⚠️ Keep-alive ping failed (${lastPing.status ?? lastPing.error})`);
  }
  return lastPing;
};

export const startKeepAlive = () => {
  if (timer) return { started: false, reason: "already running" };
  if (String(process.env.KEEP_ALIVE_ENABLED).toLowerCase() === "false") {
    return { started: false, reason: "disabled by KEEP_ALIVE_ENABLED" };
  }

  const baseUrl = resolveBaseUrl();
  if (!baseUrl) {
    return { started: false, reason: "no KEEP_ALIVE_URL or RENDER_EXTERNAL_URL set" };
  }

  const url = `${baseUrl}${HEALTH_PATH}`;
  const intervalMs = resolveIntervalMs();
  timer = setInterval(() => {
    pingOnce(url);
  }, intervalMs);

  console.log(`💓 Keep-alive started: GET ${url} every ${Math.round(intervalMs / 1000)}s`);
  return { started: true, url, intervalMs };
};

export const stopKeepAlive = () => {
  if (timer) clearInterval(timer);
  timer = null;
};

export const getKeepAliveStatus = () => ({
  running: Boolean(timer),
  lastPing,
});
