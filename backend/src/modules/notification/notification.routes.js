import express from "express";
import {
  handleGetUserNotifications,
  handleGetUnreadNotifications,
  handleMarkAsRead,
  handleMarkAsUnread,
  handleMarkAllAsRead,
  handleDeleteNotification,
  handleClearNotifications,
  handleCreateNotification,
} from "./notification.controllers.js";

import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import {
  requireSelf,
  validateObjectId,
} from "../../middlewares/authorize.middleware.js";

const notificationRouter = express.Router();

notificationRouter.use(authenticateAccessToken);
notificationRouter.param("userId", validateObjectId);
notificationRouter.param("notificationId", validateObjectId);

// User notifications
notificationRouter.get("/user/:userId", requireSelf(), handleGetUserNotifications);
notificationRouter.get("/unread/:userId", requireSelf(), handleGetUnreadNotifications);
notificationRouter.patch("/read/:notificationId", handleMarkAsRead);
notificationRouter.patch("/unread/:notificationId", handleMarkAsUnread);
notificationRouter.patch("/read-all/:userId", requireSelf(), handleMarkAllAsRead);
notificationRouter.delete("/delete/:notificationId", handleDeleteNotification);
notificationRouter.delete("/clear/:userId", requireSelf(), handleClearNotifications);
notificationRouter.post("/create", handleCreateNotification);

export default notificationRouter;
