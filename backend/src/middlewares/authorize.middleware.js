import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { config } from "../configs/config.js";
import Seller from "../modules/seller/seller.model.js";

const forbidden = (res, message = "You don't have permission to do this") =>
  res.status(403).json({ success: false, message });

/** router.param() handler: malformed ids become a 400 instead of a CastError 500. */
export const validateObjectId = (req, res, next, value, name) => {
  if (!mongoose.isValidObjectId(value)) {
    return res.status(400).json({ success: false, message: `Invalid ${name}` });
  }
  next();
};

/** Only lets the given roles through. Use after authenticateAccessToken. */
export const requireRole =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role) ? next() : forbidden(res);

/** Reads the user when a valid token is present, but also lets guests through. */
export const optionalAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const decoded = jwt.verify(token, config.auth.accessTokenSecret);
      if (decoded.type === "access") req.user = decoded;
    } catch {
      // Expired or invalid token on a public route: treat as a guest.
    }
  }
  next();
};

/** Loads the logged-in seller's own store into req.store. */
export const loadOwnStore = async (req, res, next) => {
  const store = await Seller.findOne({ user_id: req.user?.sub }).lean();
  if (!store) return forbidden(res, "No store is linked to this account");
  req.store = store;
  next();
};

/**
 * The :param must be the logged-in user. Sellers may also use their store id,
 * since parts of the frontend pass that instead of the user id.
 */
export const requireSelf =
  (param = "userId") =>
  async (req, res, next) => {
    const id = String(req.params[param]);
    if (id === String(req.user?.sub)) return next();
    if (
      req.user?.role === "seller" &&
      (await Seller.exists({ _id: id, user_id: req.user.sub }))
    ) {
      req.params[param] = req.user.sub;
      return next();
    }
    return forbidden(res);
  };

/** "customer" | "seller" | "driver" | null — how this user relates to an order. */
export const getOrderRole = async (order, user) => {
  if (!order || !user) return null;
  const customerId = order.customer_id?._id || order.customer_id;
  if (String(customerId) === String(user.sub)) return "customer";
  if (order.driver_id && String(order.driver_id) === String(user.sub)) return "driver";
  if (user.role === "seller") {
    if (String(order.store_id) === String(user.sub)) return "seller"; // older orders
    if (await Seller.exists({ _id: order.store_id, user_id: user.sub })) return "seller";
  }
  return null;
};
