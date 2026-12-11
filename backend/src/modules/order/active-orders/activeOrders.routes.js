import express from "express";
import {
  handleGetActiveOrders,
  handleUpdateOrderStatus,
  handleGetAvailableDriverRequests,
  handleDriverAcceptOrder,
  handleDriverRejectOrder,
  handleRetryDriverAllocation,
} from "./activeOrders.controllers.js";

import { authenticateAccessToken } from "../../../middlewares/auth.middleware.js";
import {
  requireRole,
  requireSelf,
  validateObjectId,
} from "../../../middlewares/authorize.middleware.js";

const activeOrdersRouter = express.Router();

activeOrdersRouter.use(authenticateAccessToken);
for (const param of ["userId", "orderId", "driverId"]) {
  activeOrdersRouter.param(param, validateObjectId);
}

activeOrdersRouter.get("/driver-requests/:driverId", requireRole("driver"), requireSelf("driverId"), handleGetAvailableDriverRequests);
activeOrdersRouter.post("/:orderId/driver-accept", requireRole("driver"), handleDriverAcceptOrder);
activeOrdersRouter.post("/:orderId/driver-reject", requireRole("driver"), handleDriverRejectOrder);
activeOrdersRouter.post("/:orderId/retry-driver", requireRole("seller"), handleRetryDriverAllocation);

activeOrdersRouter.get("/:userId", requireSelf(), handleGetActiveOrders);
activeOrdersRouter.patch("/:orderId/status", handleUpdateOrderStatus);

export default activeOrdersRouter;
