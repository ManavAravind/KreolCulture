import mongoose from "mongoose";

const PLACEHOLDER_TOKENS = ["<username>", "<password>", "<cluster-url>"];

/**
 * Connects to MongoDB Atlas via Mongoose when a valid MONGO_URI is configured.
 * Leaves the server running in a disconnected state if MONGO_URI is absent or
 * still contains placeholder credentials so health checks can still succeed.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.warn(
      "[db] MONGO_URI is not set. Running in disconnected state until configured."
    );
    return null;
  }

  const hasPlaceholder = PLACEHOLDER_TOKENS.some((token) =>
    mongoUri.includes(token)
  );
  if (hasPlaceholder) {
    console.warn(
      "[db] MONGO_URI still contains placeholder credentials. Running in disconnected state."
    );
    return null;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[db] MongoDB connection error: ${error.message}`);
    return null;
  }
};
