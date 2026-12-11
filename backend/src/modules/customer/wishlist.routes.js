import express from "express";
import { toggleWishlistStore, getWishlistStores } from "./wishlist.controllers.js";

import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireRole,
  requireSelf,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";

const wishlistRouter = express.Router();

wishlistRouter.use(authenticateAccessToken, requireRole("customer"));
wishlistRouter.param("userId", validateObjectId);

wishlistRouter.post("/toggle", toggleWishlistStore);
wishlistRouter.get("/:userId", requireSelf(), getWishlistStores);

export default wishlistRouter;
