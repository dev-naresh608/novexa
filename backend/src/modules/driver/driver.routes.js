import express from "express";
import { handleUpdateDriverLocation } from "./driver.controllers.js";

import { authenticateAccessToken } from "../../middlewares/auth.middleware.js";
import { requireRole } from "../../middlewares/authorize.middleware.js";

const driverRouter = express.Router();

// Dedicated endpoint for driver live GPS location updates
driverRouter.patch("/location", authenticateAccessToken, requireRole("driver"), handleUpdateDriverLocation);

export default driverRouter;
