import express from "express";

import {
  handleGetCartByUser,
  handleAddToCart,
  handleUpdateCartQty,
  handleRemoveFromCart,
  handleClearCart,
  handleFindCartItemById,
} from "./cart.controllers.js";

import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireSelf,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";

const cartRouter = express.Router();

cartRouter.param("userId", validateObjectId);
cartRouter.param("productId", validateObjectId);

const ownCart = [authenticateAccessToken, requireSelf()];

cartRouter.get("/user/:userId", ownCart, handleGetCartByUser);
cartRouter.post("/add", authenticateAccessToken, handleAddToCart);
cartRouter.patch("/update", authenticateAccessToken, handleUpdateCartQty);
cartRouter.delete("/remove/:userId/:productId", ownCart, handleRemoveFromCart);
cartRouter.delete("/clear/:userId", ownCart, handleClearCart);
// Public: guests look a product up here before adding it to their local cart.
cartRouter.get("/:productId", handleFindCartItemById);

export default cartRouter;
