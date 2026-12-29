import Seller from "../seller/seller.model.js";
import Product from "../product/product.model.js";
import Order from "../order/order.model.js";
import { paginate, getPaginationParams } from "../../utils/pagination.js";
import { closeStoreSvc, openStoreSvc } from "./storeStatus.service.js";

export const handleGetAllStores = async (req, res) => {
  try {
    const { page, limit, search } = getPaginationParams(req, { limit: 100 });
    const query = search
      ? { store_name: { $regex: search, $options: "i" } }
      : {};

    const paginated = await paginate(Seller, query, {
      page,
      limit,
      select:
        "_id user_id store_name store_address store_type logo_url banner_url rating is_active is_store_open",
    });

    return res.status(200).json({
      success: true,
      message: "All stores fetched successfully",
      result: paginated.data,
      stores: paginated.data,
      pagination: paginated.pagination,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handlegetAllStoreProduct = async (req, res) => {
  try {
    const store_id = req.params.storeId;
    const { page, limit } = getPaginationParams(req, { limit: 100 });

    if (!store_id) {
      return res.status(400).json({
        success: false,
        message: "Store ID is required",
        result: [],
        pagination: null,
      });
    }

    let sellerStoreId = store_id;
    const seller = await Seller.findOne({
      $or: [{ _id: store_id }, { user_id: store_id }],
    });
    if (seller) {
      sellerStoreId = seller._id;
      if (seller.is_store_open === false) {
        return res.status(200).json({
          success: true,
          message: "Store is currently closed",
          result: [],
          products: [],
          is_store_closed: true,
          pagination: null,
        });
      }
    }

    const filter = {
      $or: [{ store_id: store_id }, { store_id: sellerStoreId }],
    };

    filter.show_in_menu = { $ne: false };

    const paginated = await paginate(Product, filter, {
      page,
      limit,
      select: "-product_cost_price",
    });

    return res.status(200).json({
      success: true,
      message: "All products fetched successfully",
      result: paginated.data,
      products: paginated.data,
      pagination: paginated.pagination,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error fetching store products: " + error.message,
      result: [],
      pagination: null,
    });
  }
};

export const handleGetOneStore = async (req, res) => {
  try {
    const { storeId } = req.params;

    const store = await Seller.findOne({
      $or: [{ _id: storeId }, { user_id: storeId }],
    });

    if (!store) {
      return res
        .status(404)
        .json({ success: false, message: "Store not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Store fetched successfully",
      store,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleToggleStoreStatus = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { is_store_open, reject_new_orders } = req.body || {};

    const isOwnStore =
      String(req.store._id) === storeId || String(req.user.sub) === storeId;
    if (!isOwnStore) {
      return res.status(403).json({
        success: false,
        message: "You can only change the status of your own store",
      });
    }

    if (is_store_open === undefined) {
      return res.status(400).json({
        success: false,
        message: "is_store_open boolean flag is required in request body",
      });
    }

    const seller = await Seller.findOne({
      $or: [{ _id: storeId }, { user_id: storeId }],
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Store not found",
      });
    }

    const shouldOpen = is_store_open === true || is_store_open === "true";
    const { store, blocker, rejectedCount = 0 } = shouldOpen
      ? await openStoreSvc(seller)
      : await closeStoreSvc(seller, req.user, reject_new_orders === true);

    if (blocker) {
      const { status, ...details } = blocker;
      return res.status(status).json({ success: false, ...details });
    }

    let message = "Store is now Active and accepting orders";
    if (!store.is_store_open) {
      message = "Store is now Inactive / Closed";
      if (rejectedCount > 0) {
        message = `${rejectedCount} new ${
          rejectedCount === 1 ? "order" : "orders"
        } rejected. ${message}`;
      }
    }

    return res.status(200).json({
      success: true,
      message,
      store,
      is_store_open: store.is_store_open,
      rejectedCount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update store status",
    });
  }
};
