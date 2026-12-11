import express from "express";
import mongoose from "mongoose";
import { getKeepAliveStatus } from "./keepAlive.service.js";

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

const healthRouter = express.Router();

// Lightweight health check: no DB query, so it stays fast and cheap even when
// it's hit every few minutes by the keep-alive pinger or an uptime monitor.
healthRouter.get("/", (req, res) => {
  const dbState = DB_STATES[mongoose.connection.readyState] || "unknown";
  res.set("Cache-Control", "no-store");
  res.status(200).json({
    success: true,
    status: "ok",
    uptimeSeconds: Math.round(process.uptime()),
    database: dbState,
    keepAlive: getKeepAliveStatus(),
    timestamp: new Date().toISOString(),
  });
});

export default healthRouter;
