import mongoose from "mongoose";
import Order from "../order/order.model.js";
import Seller from "../seller/seller.model.js";
import { paginateArray } from "../../utils/pagination.js";
import { attachDriverPaySvc } from "./driverPay.service.js";

const CASH_METHODS = ["cashOnDelivery", "cash"];
const DELIVERED_STATUSES = ["delivered", "completed"];
const CLOSED_STATUSES = ["rejected", "cancelled"];

export const PAYMENT_STATES = ["paid", "pending", "refund", "failed"];

// Payment state of an order for the customer and the seller:
//   refund  -> refunded, or paid online but the order was rejected/cancelled
//   paid    -> paid online, or cash order that has been delivered
//   failed  -> never paid and never will be
//   pending -> everything still in progress
const PAYMENT_STATE = {
  $switch: {
    branches: [
      {
        case: {
          $or: [
            { $eq: ["$payment_status", "refunded"] },
            {
              $and: [
                { $eq: ["$payment_status", "paid"] },
                { $in: ["$order_status", CLOSED_STATUSES] },
              ],
            },
          ],
        },
        then: "refund",
      },
      {
        case: {
          $or: [
            { $eq: ["$payment_status", "paid"] },
            {
              $and: [
                { $in: ["$payment_method", CASH_METHODS] },
                { $in: ["$order_status", DELIVERED_STATUSES] },
              ],
            },
          ],
        },
        then: "paid",
      },
      {
        case: {
          $or: [
            { $in: ["$order_status", CLOSED_STATUSES] },
            { $in: ["$payment_status", ["failed", "cancelled"]] },
          ],
        },
        then: "failed",
      },
    ],
    default: "pending",
  },
};

const round2 = (value) => Math.round(Number(value || 0) * 100) / 100;

const createEmptySummary = () => {
  const summary = { all: { amount: 0, count: 0 }, cash: 0, online: 0 };
  for (const state of PAYMENT_STATES) {
    summary[state] = { amount: 0, count: 0 };
  }
  return summary;
};

// ================= CUSTOMER & SELLER =================

const getOrderPaymentsSvc = async (match, { status, page, limit }) => {
  const statusMatch = status ? [{ $match: { payment_state: status } }] : [];

  const [result] = await Order.aggregate([
    { $match: match },
    {
      $set: {
        payment_state: PAYMENT_STATE,
        payment_type: {
          $cond: [{ $in: ["$payment_method", CASH_METHODS] }, "cash", "online"],
        },
        amount: { $ifNull: ["$price_detail.finalPrice", 0] },
      },
    },
    {
      $facet: {
        groups: [
          {
            $group: {
              _id: { state: "$payment_state", type: "$payment_type" },
              amount: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
        ],
        payments: [
          ...statusMatch,
          { $sort: { createdAt: -1, _id: -1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          {
            $project: {
              store_name: 1,
              customer_name: 1,
              order_status: 1,
              payment_status: 1,
              payment_state: 1,
              payment_type: 1,
              amount: 1,
              paid_at: 1,
              stripe_payment_id: 1,
              createdAt: 1,
            },
          },
        ],
      },
    },
  ]);

  const summary = createEmptySummary();
  for (const { _id, amount, count } of result.groups) {
    for (const key of ["all", _id.state]) {
      summary[key].amount = round2(summary[key].amount + amount);
      summary[key].count += count;
    }
    // Cash / online split counts only the money that was really paid
    if (_id.state === "paid") {
      summary[_id.type] = round2(summary[_id.type] + amount);
    }
  }

  const totalItems = summary[status || "all"].count;
  const totalPages = Math.ceil(totalItems / limit) || 1;

  return {
    payments: result.payments,
    summary,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

const getCustomerPaymentsSvc = (userId, options) =>
  getOrderPaymentsSvc(
    { customer_id: new mongoose.Types.ObjectId(userId) },
    options,
  );

const getSellerPaymentsSvc = async (userId, options) => {
  const seller = await Seller.findOne({ user_id: userId }).select("_id").lean();
  const ownerId = new mongoose.Types.ObjectId(userId);

  return getOrderPaymentsSvc(
    {
      store_id: { $in: seller ? [seller._id, ownerId] : [ownerId] },
      // Online orders that were never paid never reached the seller
      $nor: [
        { order_status: "awaiting_payment" },
        { payment_status: { $in: ["cancelled", "failed"] } },
      ],
    },
    options,
  );
};

// ================= DRIVER =================

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Start of today, this week (Monday) and this month in Indian time
const getPeriodStarts = () => {
  const ist = new Date(Date.now() + IST_OFFSET_MS);
  const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  const daysSinceMonday = (ist.getUTCDay() + 6) % 7;

  return {
    today: today - IST_OFFSET_MS,
    week: today - daysSinceMonday * DAY_MS - IST_OFFSET_MS,
    month: Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - IST_OFFSET_MS,
  };
};

const getDriverPaymentsSvc = async (userId, { status, page, limit }) => {
  const orders = await Order.find({
    driver_id: userId,
    order_status: { $nin: CLOSED_STATUSES },
  })
    .select(
      "store_id store_name customer_name order_address.location order_status payment_method price_detail.finalPrice driver_earning delivery_distance_km delivered_at createdAt updatedAt",
    )
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  const ordersWithPay = await attachDriverPaySvc(orders);
  const starts = getPeriodStarts();

  const summary = createEmptySummary();
  const earnings = {
    today: { amount: 0, count: 0 },
    week: { amount: 0, count: 0 },
    month: { amount: 0, count: 0 },
    total: { amount: 0, count: 0 },
  };

  const payments = ordersWithPay.map((o) => {
    const isDelivered = DELIVERED_STATUSES.includes(o.order_status);
    const payment_state = isDelivered ? "paid" : "pending";
    const payment_type = CASH_METHODS.includes(o.payment_method)
      ? "cash"
      : "online";
    const orderTotal = Number(o.price_detail?.finalPrice) || 0;

    for (const key of ["all", payment_state]) {
      summary[key].amount = round2(summary[key].amount + o.driver_earning);
      summary[key].count += 1;
    }

    if (isDelivered) {
      // Order money: cash the driver collected / already paid online
      summary[payment_type] = round2(summary[payment_type] + orderTotal);

      const deliveredAt = new Date(o.delivered_at || o.updatedAt).getTime();
      for (const key of Object.keys(earnings)) {
        if (key === "total" || deliveredAt >= starts[key]) {
          earnings[key].amount = round2(earnings[key].amount + o.driver_earning);
          earnings[key].count += 1;
        }
      }
    }

    return {
      _id: o._id,
      store_name: o.store_name,
      customer_name: o.customer_name,
      order_status: o.order_status,
      payment_state,
      payment_type,
      amount: o.driver_earning,
      order_total: orderTotal,
      distance_km: o.delivery_distance_km ?? null,
      createdAt: o.createdAt,
    };
  });

  const filtered = status
    ? payments.filter((p) => p.payment_state === status)
    : payments;
  const paginated = paginateArray(filtered, page, limit);

  return {
    payments: paginated.data,
    summary,
    earnings,
    pagination: paginated.pagination,
  };
};

// ================= PAYMENT HISTORY =================

export const getPaymentHistorySvc = async (userId, role, options) => {
  switch (role) {
    case "seller":
      return getSellerPaymentsSvc(userId, options);
    case "driver":
      return getDriverPaymentsSvc(userId, options);
    default:
      return getCustomerPaymentsSvc(userId, options);
  }
};
