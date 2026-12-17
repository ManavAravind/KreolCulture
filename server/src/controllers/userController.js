import mongoose from "mongoose";
import Story from "../models/Story.js";
import User from "../models/User.js";

/**
 * GET /api/users/saved-stories
 * Returns the authenticated user's published saved stories (newest first).
 */
export const getSavedStories = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "savedStories",
      match: { status: "published" },
      options: { sort: { publishedAt: -1, createdAt: -1 } },
    });

    const savedStories = user?.savedStories || [];
    return res.status(200).json({
      savedStories,
      count: savedStories.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/users/saved-stories/:storyId
 * Bookmarks a published story for the authenticated user.
 */
export const saveStory = async (req, res, next) => {
  try {
    const { storyId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(storyId)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Story.findOne({ _id: storyId, status: "published" });
    if (!story) {
      return res
        .status(404)
        .json({ message: "Published story not found." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedStories: story._id } },
      { returnDocument: "after" }
    );

    const savedStories = updatedUser?.savedStories || [];
    return res.status(200).json({
      savedStories,
      count: savedStories.length,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/users/saved-stories/:storyId
 * Removes a story bookmark for the authenticated user.
 */
export const unsaveStory = async (req, res, next) => {
  try {
    const { storyId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(storyId)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedStories: storyId } },
      { returnDocument: "after" }
    );

    const savedStories = updatedUser?.savedStories || [];
    return res.status(200).json({
      savedStories,
      count: savedStories.length,
    });
  } catch (error) {
    return next(error);
  }
};
