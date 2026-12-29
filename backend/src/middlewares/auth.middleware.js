import jwt from "jsonwebtoken";
import { config } from "../configs/config.js";

export const authenticateAccessToken = (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Valid Bearer token is required",
      });
    }

    const decoded = jwt.verify(
      token,
      config.auth.accessTokenSecret
    );

    if (decoded.type !== "access") {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
};

/**
 * The app asks for a fresh token on every page load. A visitor who never logged
 * in has no cookie, which is normal and not an error, so answer "no session".
 * Only for clients that say they understand this answer (allowGuest).
 */
export const skipIfNoSession = (req, res, next) => {
  if (req.cookies?.refreshToken || !req.body?.allowGuest) return next();
  return res.status(200).json({
    success: true,
    message: "No active session",
    accessToken: null,
    user: null,
  });
};

export const authenticateRefreshToken = (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token not found",
      });
    }

    const decoded = jwt.verify(
      token,
      config.auth.refreshTokenSecret
    );

    if (decoded.type !== "refresh") {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
};