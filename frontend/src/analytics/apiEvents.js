import { track } from "./umami";

/**
 * Turns finished API calls into named events, so every place in the app that
 * places an order, accepts a delivery and so on is counted without extra code.
 * Each value stored with an event also counts toward the Umami plan limit, so
 * keep them few.
 */
const ONLINE = "online";
const STATUS_NAMES = {
  preparing: "Order accepted",
  rejected: "Order rejected",
  cancelled: "Order cancelled",
  ready: "Order ready",
  out_for_delivery: "Out for delivery",
  delivered: "Order delivered",
};

const orderPlaced = (_, { order }) => {
  const paysOnline = order?.payment_method === ONLINE;
  return [
    "Order placed",
    paysOnline
      ? { payment: "online" }
      : {
          payment: "cash on delivery",
          revenue: order?.price_detail?.finalPrice,
          currency: "INR",
        },
  ];
};

// Reloading the success page checks the payment again; count it only once.
const paymentSuccess = (_, data, url) => {
  if (!data.paid) return null;
  const key = `novexa_paid_${url.split("/").pop()}`;
  try {
    if (sessionStorage.getItem(key)) return null;
    sessionStorage.setItem(key, "1");
  } catch {
    // Storage is blocked: count it.
  }
  return [
    "Payment success",
    { revenue: data.amountTotal, currency: (data.currency || "inr").toUpperCase() },
  ];
};

// [method, address, event name or (request, response, url) => [name, values]]
const EVENTS = [
  ["post", /^\/auth\/register$/, (body) => ["Sign up", { role: body.role || "customer" }]],
  ["post", /^\/auth\/login$/, (_, data) => ["Login", { role: data.user?.role }]],
  ["post", /^\/auth\/logout$/, "Logout"],

  ["delete", /^\/cart\/remove\//, "Remove from cart"],
  ["post", /^\/order$/, orderPlaced],
  ["post", /^\/payment\/create-checkout-session$/, "Payment started"],
  ["get", /^\/payment\/verify-session\//, paymentSuccess],
  ["post", /^\/payment\/cancel\//, (_, data) => (data.cancelled ? ["Payment cancelled"] : null)],
  [
    "post",
    /^\/wishlist\/toggle$/,
    (_, data) => [data.action === "removed" ? "Store unsaved" : "Store saved"],
  ],

  [
    "patch",
    /^\/active-orders\/[^/]+\/status$/,
    (body) => [STATUS_NAMES[body.order_status] || `Order ${cleanStatus(body.order_status)}`],
  ],
  ["post", /^\/active-orders\/[^/]+\/driver-accept$/, "Delivery accepted"],
  ["post", /^\/active-orders\/[^/]+\/driver-reject$/, "Delivery rejected"],
  ["post", /^\/active-orders\/[^/]+\/retry-driver$/, "Driver search retried"],

  ["post", /^\/product\/add-product/, "Product added"],
  ["patch", /^\/product\/[^/]+$/, "Product edited"],
  ["delete", /^\/product\/[^/]+$/, "Product deleted"],
  [
    "patch",
    /^\/stores\/status\//,
    (body) => [body.is_store_open ? "Store switched on" : "Store switched off"],
  ],

  ["post", /^\/address\/add\//, "Address added"],
  ["patch", /^\/address\/update\//, "Address edited"],
  ["delete", /^\/address\/delete\//, "Address deleted"],
  ["put", /^\/profile\/update-account$/, "Profile edited"],
  ["put", /^\/profile\/change-password$/, "Password changed"],
  ["post", /^\/profile\/(upload|remove)-picture$/, "Profile picture changed"],
];

// The failures worth knowing about.
const FAILURES = [
  ["post", /^\/auth\/login$/, "Login failed"],
  ["post", /^\/auth\/register$/, "Sign up failed"],
  ["post", /^\/order$/, "Order failed"],
  ["post", /^\/payment\/create-checkout-session$/, "Payment start failed"],
  ["get", /^\/payment\/verify-session\//, "Payment check failed"],
];

function cleanStatus(status) {
  return String(status || "updated").replace(/_/g, " ");
}

const readBody = (data) => {
  if (typeof data !== "string") return {};
  try {
    return JSON.parse(data) || {};
  } catch {
    return {};
  }
};

const find = (list, config) => {
  const url = (config?.url || "").split("?")[0];
  const method = (config?.method || "get").toLowerCase();
  return list.find(([m, pattern]) => m === method && pattern.test(url));
};

export const trackApiCalls = (api) => {
  // A request repeated after a token refresh passes here twice.
  const seen = new WeakSet();
  const isNew = (item) => {
    if (!item || typeof item !== "object" || seen.has(item)) return false;
    seen.add(item);
    return true;
  };

  const report = (callback) => {
    try {
      callback();
    } catch (error) {
      console.warn("Analytics event skipped", error);
    }
  };

  api.interceptors.response.use(
    (response) => {
      report(() => {
        const rule = isNew(response) && find(EVENTS, response.config);
        if (!rule || response.data?.success === false) return;
        const [, , event] = rule;
        const result =
          typeof event === "string"
            ? [event]
            : event(readBody(response.config.data), response.data || {}, response.config.url);
        if (result) track(...result);
      });
      return response;
    },
    (error) => {
      report(() => {
        const rule = isNew(error) && find(FAILURES, error.config);
        if (rule) track(rule[2], { reason: error.response?.status || "no connection" });
      });
      return Promise.reject(error);
    },
  );
};
