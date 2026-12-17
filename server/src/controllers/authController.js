import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sanitizeUser } from "../utils/helpers.js";
import {
  validateLoginInput,
  validateRegisterInput,
} from "../utils/validators.js";

const signAuthToken = (user) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    const error = new Error(
      "Server authentication is not configured (missing JWT_SECRET)."
    );
    error.statusCode = 500;
    throw error;
  }

  return jwt.sign({ userId: user._id, role: user.role }, jwtSecret, {
    expiresIn: "7d",
  });
};

/**
 * POST /api/auth/register
 * Registers a new reader account (always forces role: "reader").
 */
export const register = async (req, res, next) => {
  try {
    const { valid, errors } = validateRegisterInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const email = req.body.email.trim().toLowerCase();
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({
      name: req.body.name.trim(),
      email,
      passwordHash,
      role: "reader",
    });

    const token = signAuthToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates a reader or editor using email and password.
 */
export const login = async (req, res, next) => {
  try {
    const { valid, errors } = validateLoginInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const passwordMatches = await bcrypt.compare(
      req.body.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signAuthToken(user);
    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile and saved stories count.
 */
export const getMe = async (req, res, next) => {
  try {
    const safeUser = sanitizeUser(req.user);
    return res.status(200).json({
      user: safeUser,
      savedCount: safeUser.savedStories.length,
    });
  } catch (error) {
    return next(error);
  }
};
