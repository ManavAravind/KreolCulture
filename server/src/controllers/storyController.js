import mongoose from "mongoose";
import { STORY_CATEGORIES } from "../config/constants.js";
import Story from "../models/Story.js";
import User from "../models/User.js";
import {
  escapeRegex,
  estimateReadTime,
  generateUniqueSlug,
} from "../utils/helpers.js";
import {
  validateStoryInput,
  validateStoryStatusInput,
} from "../utils/validators.js";

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) {
    return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
  }
  if (typeof tags === "string") {
    return [
      ...new Set(
        tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      ),
    ];
  }
  return [];
};

/**
 * GET /api/stories/categories
 * Lists all 8 magazine categories with published story counts.
 */
export const getStoryCategories = async (_req, res, next) => {
  try {
    const counts = await Story.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const countMap = counts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const categories = STORY_CATEGORIES.map((category) => ({
      category,
      count: countMap[category] || 0,
    }));

    return res.status(200).json({ categories });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/stories/admin/all
 * Lists all stories (draft + published) for editors with optional filters.
 */
export const getAdminStories = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }
    if (category) {
      filter.category = category;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { tags: regex },
        { authorName: regex },
      ];
    }

    const stories = await Story.find(filter).sort({
      updatedAt: -1,
      createdAt: -1,
    });

    return res.status(200).json({ stories });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/stories/admin/:id
 * Fetches a single story by ID for editor editing.
 */
export const getAdminStoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    return res.status(200).json({ story });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/stories
 * Public paginated list of published stories with category, search, featured, and sort options.
 */
export const getPublishedStories = async (req, res, next) => {
  try {
    const { category, search, featured, sort, page, limit } = req.query;
    const filter = { status: "published" };

    if (category && STORY_CATEGORIES.includes(category)) {
      filter.category = category;
    } else if (category) {
      return res.status(200).json({
        stories: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 9,
          totalPages: 0,
        },
      });
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { tags: regex },
        { authorName: regex },
      ];
    }

    const parsedPage = Math.max(1, Number.parseInt(page, 10) || 1);
    const parsedLimit = Math.min(
      50,
      Math.max(1, Number.parseInt(limit, 10) || 9)
    );
    const skip = (parsedPage - 1) * parsedLimit;

    let sortQuery = { publishedAt: -1, createdAt: -1 };
    if (sort === "popular") {
      sortQuery = { views: -1, publishedAt: -1 };
    } else if (sort === "shares") {
      sortQuery = { shares: -1, publishedAt: -1 };
    }

    const [stories, total] = await Promise.all([
      Story.find(filter).sort(sortQuery).skip(skip).limit(parsedLimit),
      Story.countDocuments(filter),
    ]);

    return res.status(200).json({
      stories,
      pagination: {
        total,
        page: parsedPage,
        limit: parsedLimit,
        totalPages: total === 0 ? 0 : Math.ceil(total / parsedLimit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/stories/:slug
 * Returns a single story by slug; atomically increments views for published stories.
 */
export const getStoryBySlug = async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "")
      .trim()
      .toLowerCase();

    const story = await Story.findOne({ slug });
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    if (story.status !== "published") {
      if (req.user?.role !== "editor") {
        return res.status(404).json({ message: "Story not found." });
      }
      return res.status(200).json({ story });
    }

    const updatedStory = await Story.findByIdAndUpdate(
      story._id,
      { $inc: { views: 1 } },
      { returnDocument: "after" }
    );

    return res.status(200).json({ story: updatedStory });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/stories/:slug/share
 * Atomically increments shares count on a published story.
 */
export const shareStory = async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "")
      .trim()
      .toLowerCase();

    const updatedStory = await Story.findOneAndUpdate(
      { slug, status: "published" },
      { $inc: { shares: 1 } },
      { returnDocument: "after" }
    );

    if (!updatedStory) {
      return res.status(404).json({ message: "Published story not found." });
    }

    return res.status(200).json({
      slug: updatedStory.slug,
      shares: updatedStory.shares,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/stories
 * Creates a new editorial story (editor only).
 */
export const createStory = async (req, res, next) => {
  try {
    const { valid, errors } = validateStoryInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const slugSource =
      typeof req.body.slug === "string" && req.body.slug.trim()
        ? req.body.slug
        : req.body.title;
    const slug = await generateUniqueSlug(Story, slugSource);
    const status = req.body.status || "draft";

    const story = await Story.create({
      title: req.body.title.trim(),
      slug,
      excerpt: req.body.excerpt.trim(),
      content: req.body.content.trim(),
      category: req.body.category,
      coverImage: typeof req.body.coverImage === "string" ? req.body.coverImage.trim() : "",
      authorName: req.body.authorName.trim(),
      authorId: req.user._id,
      location: typeof req.body.location === "string" ? req.body.location.trim() : "",
      tags: normalizeTags(req.body.tags),
      readTimeMinutes: estimateReadTime(req.body.content),
      status,
      featured: Boolean(req.body.featured),
      publishedAt: status === "published" ? new Date() : null,
    });

    return res.status(201).json({ story });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/stories/:id
 * Updates an existing story safely (editor only).
 */
export const updateStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const { valid, errors } = validateStoryInput(req.body, { isUpdate: true });
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    const previousTitle = story.title;
    const previousSlug = story.slug;

    if (req.body.title !== undefined) {
      story.title = req.body.title.trim();
    }
    if (req.body.excerpt !== undefined) {
      story.excerpt = req.body.excerpt.trim();
    }
    if (req.body.content !== undefined) {
      story.content = req.body.content.trim();
      story.readTimeMinutes = estimateReadTime(story.content);
    }
    if (req.body.category !== undefined) {
      story.category = req.body.category;
    }
    if (req.body.coverImage !== undefined) {
      story.coverImage =
        typeof req.body.coverImage === "string"
          ? req.body.coverImage.trim()
          : "";
    }
    if (req.body.authorName !== undefined) {
      story.authorName = req.body.authorName.trim();
    }
    if (req.body.location !== undefined) {
      story.location =
        typeof req.body.location === "string" ? req.body.location.trim() : "";
    }
    if (req.body.tags !== undefined) {
      story.tags = normalizeTags(req.body.tags);
    }
    if (req.body.featured !== undefined) {
      story.featured = Boolean(req.body.featured);
    }

    if (
      typeof req.body.slug === "string" &&
      req.body.slug.trim() &&
      req.body.slug.trim().toLowerCase() !== previousSlug
    ) {
      story.slug = await generateUniqueSlug(Story, req.body.slug, story._id);
    } else if (
      req.body.title !== undefined &&
      story.title !== previousTitle &&
      req.body.slug === undefined
    ) {
      story.slug = await generateUniqueSlug(Story, story.title, story._id);
    }

    if (req.body.status !== undefined) {
      story.status = req.body.status;
      if (story.status === "published" && !story.publishedAt) {
        story.publishedAt = new Date();
      }
    }

    await story.save();
    return res.status(200).json({ story });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/stories/:id/status
 * Switches a story's status between "draft" and "published" (editor only).
 */
export const updateStoryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const { valid, errors } = validateStoryStatusInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    story.status = req.body.status;
    if (story.status === "published" && !story.publishedAt) {
      story.publishedAt = new Date();
    }

    await story.save();
    return res.status(200).json({ story });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/stories/:id
 * Deletes a story and cleans up stale bookmarks across all users (editor only).
 */
export const deleteStory = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid story ID." });
    }

    const story = await Story.findByIdAndDelete(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found." });
    }

    await User.updateMany({}, { $pull: { savedStories: story._id } });

    return res.status(200).json({
      message: "Story deleted successfully.",
      id: story._id,
    });
  } catch (error) {
    return next(error);
  }
};
