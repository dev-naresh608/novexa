import Seller from "../seller/seller.model.js";
import Order from "../order/order.model.js";
import { updateOrderStatusSvc } from "../order/active-orders/activeOrders.service.js";

// Orders the store has already started on, grouped like the seller's board
const STARTED_GROUPS = [
  { statuses: ["preparing", "processing"], label: "in preparation" },
  { statuses: ["confirmed", "ready", "shipped"], label: "ready for delivery" },
  { statuses: ["out_for_delivery"], label: "out for delivery" },
];

const countOf = (count) => `${count} ${count === 1 ? "order" : "orders"}`;

const joinWords = (parts) =>
  parts.length < 2
    ? parts.join("")
    : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;

const setStoreOpen = (sellerId, isOpen) =>
  Seller.findByIdAndUpdate(
    sellerId,
    { $set: { is_store_open: isOpen } },
    { returnDocument: "after" },
  );

// Why the store can't close right now, or null when nothing is in the way
const findCloseBlocker = async (storeFilter) => {
  const orders = await Order.find({
    ...storeFilter,
    order_status: {
      $in: ["pending", ...STARTED_GROUPS.flatMap((g) => g.statuses)],
    },
  })
    .select("order_status payment_status")
    .lean();

  const groups = STARTED_GROUPS.map(({ statuses, label }) => ({
    label,
    count: orders.filter((o) => statuses.includes(o.order_status)).length,
  })).filter((g) => g.count > 0);

  if (groups.length > 0) {
    const activeOrdersCount = groups.reduce((sum, g) => sum + g.count, 0);
    return {
      status: 400,
      code: "ORDERS_IN_PROGRESS",
      activeOrdersCount,
      message: `Cannot deactivate store while you have ${joinWords(
        groups.map((g) => `${countOf(g.count)} ${g.label}`),
      )}. Please complete ${activeOrdersCount === 1 ? "it" : "them"} first.`,
    };
  }

  const newOrders = orders.filter((o) => o.order_status === "pending");
  if (newOrders.length > 0) {
    return {
      status: 409,
      code: "NEW_ORDERS_WAITING",
      newOrdersCount: newOrders.length,
      paidOrdersCount: newOrders.filter((o) => o.payment_status === "paid")
        .length,
      message: `You have ${newOrders.length} new ${
        newOrders.length === 1 ? "order" : "orders"
      } waiting. Reject all new orders to close the store.`,
    };
  }

  return null;
};

// Rejects the orders nobody has accepted yet. Customers are notified the same
// way as when the seller rejects a single order.
const rejectNewOrders = async (storeFilter, user) => {
  const newOrders = await Order.find({ ...storeFilter, order_status: "pending" })
    .select("_id")
    .lean();

  let rejectedCount = 0;
  for (const { _id } of newOrders) {
    try {
      const rejected = await updateOrderStatusSvc(
        _id,
        { order_status: "rejected" },
        user,
        { onlyFrom: "pending" },
      );
      if (rejected) rejectedCount += 1;
    } catch (error) {
      // 400: the customer cancelled it a moment ago, nothing left to reject
      if (error.status !== 400) throw error;
    }
  }
  return rejectedCount;
};

export const openStoreSvc = async (seller) => ({
  store: await setStoreOpen(seller._id, true),
});

/**
 * Closes the store. Orders in preparation, ready or out for delivery always
 * block it. New orders block it too, unless `shouldRejectNew` is set: then they
 * are all rejected first.
 */
export const closeStoreSvc = async (seller, user, shouldRejectNew = false) => {
  // Older orders were saved with the seller's user id as the store id
  const storeFilter = {
    store_id: { $in: [seller._id, seller.user_id].filter(Boolean) },
  };

  const blocker = await findCloseBlocker(storeFilter);
  if (blocker && !(shouldRejectNew && blocker.code === "NEW_ORDERS_WAITING")) {
    return { blocker };
  }

  // Close before rejecting, so no order can come in while that runs
  const store = await setStoreOpen(seller._id, false);
  try {
    const rejectedCount = shouldRejectNew
      ? await rejectNewOrders(storeFilter, user)
      : 0;

    // An order may have been placed or accepted just before the store closed
    const lateBlocker = await findCloseBlocker(storeFilter);
    if (lateBlocker) {
      await setStoreOpen(seller._id, true);
      return { blocker: lateBlocker };
    }
    return { store, rejectedCount };
  } catch (error) {
    await setStoreOpen(seller._id, true);
    throw error;
  }
};
