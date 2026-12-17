import mongoose from "mongoose";
import { PRODUCT_CATEGORIES } from "../config/constants.js";
import Product from "../models/Product.js";
import { escapeRegex, generateUniqueSlug } from "../utils/helpers.js";
import { validateProductInput } from "../utils/validators.js";

/**
 * GET /api/products/admin/all
 * Lists all products (including out-of-stock) for editors.
 */
export const getAdminProducts = async (_req, res, next) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ products });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/products
 * Public shop catalog with optional inStock, category, search, featured, and sort filters.
 */
export const getProducts = async (req, res, next) => {
  try {
    const { inStock, category, search, featured, sort } = req.query;
    const filter = {};

    if (inStock === "true") {
      filter.inStock = true;
    }

    if (category) {
      if (!PRODUCT_CATEGORIES.includes(category)) {
        return res.status(200).json({ products: [] });
      }
      filter.category = category;
    }

    if (featured === "true") {
      filter.featured = true;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [{ name: regex }, { description: regex }, { edition: regex }];
    }

    let sortQuery = { featured: -1, createdAt: -1 };
    if (sort === "price-asc") {
      sortQuery = { price: 1 };
    } else if (sort === "price-desc") {
      sortQuery = { price: -1 };
    } else if (sort === "latest") {
      sortQuery = { createdAt: -1 };
    }

    const products = await Product.find(filter).sort(sortQuery);
    return res.status(200).json({ products });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/products/:slug
 * Returns a single product by slug.
 */
export const getProductBySlug = async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "")
      .trim()
      .toLowerCase();

    const product = await Product.findOne({ slug });
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json({ product });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/products
 * Creates a new shop product with a unique slug (editor only).
 */
export const createProduct = async (req, res, next) => {
  try {
    const { valid, errors } = validateProductInput(req.body);
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const slugSource =
      typeof req.body.slug === "string" && req.body.slug.trim()
        ? req.body.slug
        : req.body.name;
    const slug = await generateUniqueSlug(Product, slugSource);

    const product = await Product.create({
      name: req.body.name.trim(),
      slug,
      description: req.body.description.trim(),
      category: req.body.category,
      price: Number(req.body.price),
      image: typeof req.body.image === "string" ? req.body.image.trim() : "",
      inStock: req.body.inStock === undefined ? true : Boolean(req.body.inStock),
      featured: Boolean(req.body.featured),
      edition: typeof req.body.edition === "string" ? req.body.edition.trim() : "",
    });

    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/products/:id
 * Updates an existing shop product (editor only).
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const { valid, errors } = validateProductInput(req.body, { isUpdate: true });
    if (!valid) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const previousName = product.name;
    const previousSlug = product.slug;

    if (req.body.name !== undefined) {
      product.name = req.body.name.trim();
    }
    if (req.body.description !== undefined) {
      product.description = req.body.description.trim();
    }
    if (req.body.category !== undefined) {
      product.category = req.body.category;
    }
    if (req.body.price !== undefined) {
      product.price = Number(req.body.price);
    }
    if (req.body.image !== undefined) {
      product.image =
        typeof req.body.image === "string" ? req.body.image.trim() : "";
    }
    if (req.body.inStock !== undefined) {
      product.inStock = Boolean(req.body.inStock);
    }
    if (req.body.featured !== undefined) {
      product.featured = Boolean(req.body.featured);
    }
    if (req.body.edition !== undefined) {
      product.edition =
        typeof req.body.edition === "string" ? req.body.edition.trim() : "";
    }

    if (
      typeof req.body.slug === "string" &&
      req.body.slug.trim() &&
      req.body.slug.trim().toLowerCase() !== previousSlug
    ) {
      product.slug = await generateUniqueSlug(
        Product,
        req.body.slug,
        product._id
      );
    } else if (
      req.body.name !== undefined &&
      product.name !== previousName &&
      req.body.slug === undefined
    ) {
      product.slug = await generateUniqueSlug(
        Product,
        product.name,
        product._id
      );
    }

    await product.save();
    return res.status(200).json({ product });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/products/:id
 * Deletes a shop product (editor only).
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json({
      message: "Product deleted successfully.",
      id: product._id,
    });
  } catch (error) {
    return next(error);
  }
};
