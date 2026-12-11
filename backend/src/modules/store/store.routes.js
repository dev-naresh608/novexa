import express from "express";
import {
  handleGetAllStores,
  handlegetAllStoreProduct,
  handleGetOneStore,
  handleToggleStoreStatus,
} from "./store.controller.js";

import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireRole,
  loadOwnStore,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";

const storeRouter = express.Router();

storeRouter.param("storeId", validateObjectId);

storeRouter.get("/", handleGetAllStores);
storeRouter.get("/allproducts/:storeId", handlegetAllStoreProduct);
storeRouter.get("/:storeId", handleGetOneStore);
storeRouter.patch("/status/:storeId", authenticateAccessToken, requireRole("seller"), loadOwnStore, handleToggleStoreStatus);

export default storeRouter;
