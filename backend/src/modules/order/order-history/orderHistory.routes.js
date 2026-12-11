import express from "express";
import {
  handleGetAllOrders,
  handleAddOrder,
  handleFindOrderById,
  handleDeleteOrderById,
} from "./orderHistory.controllers.js";

import { authenticateAccessToken } from "../../../middlewares/auth.middleware.js";
import {
  requireRole,
  requireSelf,
  validateObjectId,
} from "../../../middlewares/authorize.middleware.js";

const orderHistoryRouter = express.Router();

orderHistoryRouter.use(authenticateAccessToken);
orderHistoryRouter.param("userId", validateObjectId);
orderHistoryRouter.param("orderId", validateObjectId);

orderHistoryRouter.get("/:userId", requireSelf(), handleGetAllOrders);
orderHistoryRouter.post("/", requireRole("customer"), handleAddOrder);

orderHistoryRouter
  .route("/detail/:orderId")
  .get(handleFindOrderById)
  .delete(handleDeleteOrderById);

export default orderHistoryRouter;
