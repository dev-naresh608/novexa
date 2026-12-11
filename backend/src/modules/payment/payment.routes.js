import express from "express";
import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireSelf,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";
import { handleGetPaymentHistory } from "./payment.controllers.js";

const paymentRouter = express.Router();

paymentRouter.param("userId", validateObjectId);

// Payment history of the logged-in customer, seller or driver
paymentRouter.get(
  "/history/:userId",
  authenticateAccessToken,
  requireSelf(),
  handleGetPaymentHistory,
);

export default paymentRouter;
