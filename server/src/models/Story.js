import mongoose from "mongoose";
import { STORY_CATEGORIES, STORY_STATUSES } from "../config/constants.js";

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      required: [true, "Excerpt is required"],
      trim: true,
      maxlength: [320, "Excerpt cannot exceed 320 characters"],
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    category: {
      type: String,
      enum: STORY_CATEGORIES,
      required: [true, "Category is required"],
    },
    coverImage: {
      type: String,
      default: "",
      trim: true,
    },
    authorName: {
      type: String,
      required: [true, "Author name is required"],
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    readTimeMinutes: {
      type: Number,
      default: 4,
      min: 1,
    },
    status: {
      type: String,
      enum: STORY_STATUSES,
      default: "draft",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    shares: {
      type: Number,
      default: 0,
      min: 0,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

storySchema.index({ status: 1, category: 1, publishedAt: -1 });

const Story = mongoose.model("Story", storySchema);

export default Story;
