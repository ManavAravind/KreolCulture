import express from "express";
import cors from "cors";
import { requireDbConnection } from "./middleware/dbGuard.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Health check stays open even when MongoDB is disconnected
app.use("/api/health", healthRoutes);

// Data routers require an active MongoDB connection
app.use("/api/auth", requireDbConnection, authRoutes);
app.use("/api/users", requireDbConnection, userRoutes);
app.use("/api/stories", requireDbConnection, storyRoutes);
app.use("/api/products", requireDbConnection, productRoutes);
app.use("/api/contact", requireDbConnection, contactRoutes);
app.use("/api/admin", requireDbConnection, adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
