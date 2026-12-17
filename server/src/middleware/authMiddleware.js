import jwt from "jsonwebtoken";
import User from "../models/User.js";

const extractBearerToken = (authHeader) => {
  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
};

/**
 * Requires a valid JWT Bearer token and attaches the authenticated user to req.user.
 */
export const protect = async (req, res, next) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({
      message: "Server authentication is not configured (missing JWT_SECRET).",
    });
  }

  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    return res.status(401).json({
      message: "Authentication required. Please sign in.",
    });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.userId).select("-passwordHash");

    if (!user) {
      return res.status(401).json({
        message: "Authenticated user no longer exists.",
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Attaches req.user if a valid Bearer token is present; otherwise continues anonymously.
 */
export const optionalProtect = async (req, _res, next) => {
  const jwtSecret = process.env.JWT_SECRET;
  const token = extractBearerToken(req.headers.authorization);

  if (!jwtSecret || !token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired tokens on optional auth routes
  }

  return next();
};

/**
 * Restricts route access to users with the "editor" role.
 */
export const requireEditor = (req, res, next) => {
  if (req.user?.role !== "editor") {
    return res.status(403).json({
      message: "Forbidden: editor privileges are required.",
    });
  }
  return next();
};
