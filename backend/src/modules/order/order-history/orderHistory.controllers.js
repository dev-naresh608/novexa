import Order from "../order.model.js";
import Seller from "../../seller/seller.model.js";
import { addOrderSvc, findSingleOrderSvc } from "./orderHistory.service.js";
import { getOrderRole } from "../../../middlewares/authorize.middleware.js";
import { paginate, getPaginationParams } from "../../../utils/pagination.js";

const ACTIVE_STATUSES = [
  "pending",
  "preparing",
  "confirmed",
  "processing",
  "shipped",
  "ready",
  "out_for_delivery",
];

const UNPAID_ONLINE_ORDER_CONDITIONS = [
  { order_status: "awaiting_payment" },
  { payment_status: { $in: ["cancelled", "failed"] } },
];

export const handleGetAllOrders = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.query;
    const { role } = req.user;
    const { page, limit, sort, search } = getPaginationParams(req);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    let filter = {};

    switch (role) {
      case "customer": {
        filter = {
          customer_id: userId,
        };
        break;
      }
      case "seller": {
        let sellerStoreId = userId;
        const seller = await Seller.findOne({
          $or: [{ _id: userId }, { user_id: userId }],
        });
        if (seller) {
          sellerStoreId = seller._id;
        }
        filter = {
          $or: [{ store_id: userId }, { store_id: sellerStoreId }],
          // Online orders whose payment never completed never reached the seller
          $nor: UNPAID_ONLINE_ORDER_CONDITIONS,
        };
        break;
      }
      case "driver": {
        filter = {
          driver_id: userId,
        };
        break;
      }
      default: {
        filter = {
          $or: [
            { customer_id: userId },
            { store_id: userId },
            { driver_id: userId },
          ],
        };
        break;
      }
    }

    // Optional status filter
    if (status) {
      if (status === "active") {
        filter.order_status = { $in: ACTIVE_STATUSES };
      } else if (status === "completed") {
        filter.order_status = { $in: ["completed", "delivered"] };
      } else if (status === "cancelled") {
        filter.order_status = { $in: ["rejected", "cancelled"] };
      } else {
        filter.order_status = status;
      }
    }

    if (search) {
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: [
            { payment_method: { $regex: search, $options: "i" } },
            { order_status: { $regex: search, $options: "i" } },
            { store_name: { $regex: search, $options: "i" } },
            { customer_name: { $regex: search, $options: "i" } },
          ],
        },
      ];
    }

    // Base filter without order_status for summary statistics
    const baseFilter = { ...filter };
    delete baseFilter.order_status;

    // Run pagination and summary counts in parallel
    const [paginated, totalCount, activeCount, completedCount, cancelledCount] =
      await Promise.all([
        paginate(Order, filter, { page, limit, sort }),
        Order.countDocuments(baseFilter),
        Order.countDocuments({
          ...baseFilter,
          order_status: { $in: ACTIVE_STATUSES },
        }),
        Order.countDocuments({
          ...baseFilter,
          order_status: { $in: ["completed", "delivered"] },
        }),
        Order.countDocuments({
          ...baseFilter,
          order_status: { $in: ["rejected", "cancelled"] },
        }),
      ]);

    return res.json({
      success: true,
      message: "Orders fetched successfully",
      orders: paginated.data,
      pagination: paginated.pagination,
      summary: {
        total: totalCount,
        active: activeCount,
        completed: completedCount,
        cancelled: cancelledCount,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleAddOrder = async (req, res) => {
  try {
    // Orders always belong to whoever is logged in
    const payload = req.body && { ...req.body, customerId: req.user.sub };
    if (!payload) {
      return res.status(400).json({
        success: false,
        message: "Payload is required",
      });
    }
    const result = await addOrderSvc(payload);

    if (!result?.success) {
      return res.status(400).json({
        success: false,
        message: result?.message || "Order placement failed",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: result.order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Something went wrong",
    });
  }
};

export const handleFindOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    const result = await findSingleOrderSvc(orderId);
    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (!(await getOrderRole(result, req.user))) {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this order",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const handleDeleteOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;
    // Customers may only clear their own orders that never went through
    const deleted = await Order.findOneAndDelete({
      _id: orderId,
      customer_id: req.user.sub,
      order_status: { $in: ["rejected", "cancelled"] },
      payment_status: { $nin: ["paid", "refunded"] },
    });
    if (!deleted) {
      return res.status(400).json({
        success: false,
        message: "This order cannot be deleted",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
