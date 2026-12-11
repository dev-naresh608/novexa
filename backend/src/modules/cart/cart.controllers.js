import {
  getCartByUserIdSvc,
  addToCartSvc,
  updateCartQtySvc,
  removeFromCartSvc,
  clearCartSvc,
  getCartItemSvc,
} from "./cart.service.js";

const MAX_QTY = 50; // same limit as order.pricing.js
const QTY_MESSAGE = `Quantity must be a whole number from 1 to ${MAX_QTY}`;
const isValidQty = (value) => {
  const qty = Number(value);
  return Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY;
};

export const handleGetCartByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }
    const cartItems = await getCartByUserIdSvc(userId);
    return res.status(200).json({ success: true, result: cartItems });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleAddToCart = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { productId, storeId, quantity = 1 } = req.body || {};
    if (!userId || !productId || !storeId) {
      return res
        .status(400)
        .json({
          success: false,
          message: "userId, productId, and storeId are required",
        });
    }
    if (!isValidQty(quantity)) {
      return res
        .status(400)
        .json({ success: false, message: QTY_MESSAGE });
    }
    const item = await addToCartSvc(userId, productId, storeId, quantity);
    return res
      .status(200)
      .json({
        success: true,
        result: item,
        message: "Item added to cart successfully",
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleUpdateCartQty = async (req, res) => {
  try {
    const userId = req.user.sub;
    const { productId, quantity } = req.body || {};
    if (!userId || !productId || quantity === undefined) {
      return res
        .status(400)
        .json({
          success: false,
          message: "userId, productId, and quantity are required",
        });
    }
    if (!isValidQty(quantity)) {
      return res
        .status(400)
        .json({ success: false, message: QTY_MESSAGE });
    }
    const item = await updateCartQtySvc(userId, productId, quantity);
    return res
      .status(200)
      .json({
        success: true,
        result: item,
        message: "Quantity updated successfully",
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleRemoveFromCart = async (req, res) => {
  try {
    const { userId, productId } = req.params;
    if (!userId || !productId) {
      return res
        .status(400)
        .json({ success: false, message: "userId and productId are required" });
    }
    const result = await removeFromCartSvc(userId, productId);
    return res
      .status(200)
      .json({
        success: true,
        result,
        message: "Item removed from cart successfully",
      });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleClearCart = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }
    await clearCartSvc(userId);
    return res
      .status(200)
      .json({ success: true, message: "Cart cleared successfully" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const handleFindCartItemById = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product id required",
      });
    }
    const product = await getCartItemSvc(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "This product is no longer available",
      });
    }
    return res.status(200).json({
      success: true,
      message: "product fetched successfully",
      product,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
