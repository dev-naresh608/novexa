import express from "express";
import { upload } from "../../middlewares/multer.middleware.js";
import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireRole,
  requireSelf,
  loadOwnStore,
  optionalAuth,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";

import {
  handleGetAllProducts,
  handleAddProduct,
  handleFindProductById,
  handleDeleteProductById,
  handleUpdateProductById,
} from "./product.controllers.js";

const productRouter = express.Router();

productRouter.param("userId", validateObjectId);
productRouter.param("productId", validateObjectId);

// Sellers can only ever manage the products of their own store.
const sellerOnly = [authenticateAccessToken, requireRole("seller"), loadOwnStore];

productRouter.get("/allproducts/:userId", sellerOnly, requireSelf(), handleGetAllProducts);
productRouter.post(
  "/add-product",
  sellerOnly,
  upload.single("product_img"),
  handleAddProduct,
);

productRouter
  .route("/:productId")
  .get(optionalAuth, handleFindProductById)
  .patch(sellerOnly, handleUpdateProductById)
  .delete(sellerOnly, handleDeleteProductById);

export default productRouter;
