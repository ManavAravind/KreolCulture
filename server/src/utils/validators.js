import {
  CONTACT_STATUSES,
  PRODUCT_CATEGORIES,
  STORY_CATEGORIES,
  STORY_STATUSES,
} from "../config/constants.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (val) =>
  typeof val === "string" && val.trim().length > 0;

const isValidOptionalUrl = (val) => {
  if (val === undefined || val === null || val === "") {
    return true;
  }
  if (typeof val !== "string") {
    return false;
  }
  const trimmed = val.trim();
  if (trimmed.startsWith("/images/")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const toValidationResult = (errors) => ({
  valid: Object.keys(errors).length === 0,
  errors,
});

/**
 * Validates reader registration input.
 */
export const validateRegisterInput = (body = {}) => {
  const errors = {};

  if (!isNonEmptyString(body.name)) {
    errors.name = "Name is required.";
  }

  if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
    errors.email = "A valid email address is required.";
  }

  if (typeof body.password !== "string" || body.password.length < 6) {
    errors.password = "Password must be at least 6 characters long.";
  }

  return toValidationResult(errors);
};

/**
 * Validates user login input.
 */
export const validateLoginInput = (body = {}) => {
  const errors = {};

  if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
    errors.email = "A valid email address is required.";
  }

  if (typeof body.password !== "string" || body.password.length === 0) {
    errors.password = "Password is required.";
  }

  return toValidationResult(errors);
};

/**
 * Validates story creation or update payload.
 */
export const validateStoryInput = (body = {}, { isUpdate = false } = {}) => {
  const errors = {};

  if (!isUpdate || body.title !== undefined) {
    if (!isNonEmptyString(body.title)) {
      errors.title = "Title is required.";
    }
  }

  if (!isUpdate || body.excerpt !== undefined) {
    if (!isNonEmptyString(body.excerpt)) {
      errors.excerpt = "Excerpt is required.";
    } else if (body.excerpt.trim().length > 320) {
      errors.excerpt = "Excerpt must be 320 characters or fewer.";
    }
  }

  if (!isUpdate || body.content !== undefined) {
    if (!isNonEmptyString(body.content)) {
      errors.content = "Story content is required.";
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!STORY_CATEGORIES.includes(body.category)) {
      errors.category = `Category must be one of: ${STORY_CATEGORIES.join(", ")}.`;
    }
  }

  if (!isUpdate || body.authorName !== undefined) {
    if (!isNonEmptyString(body.authorName)) {
      errors.authorName = "Author name is required.";
    }
  }

  if (body.status !== undefined && !STORY_STATUSES.includes(body.status)) {
    errors.status = `Status must be one of: ${STORY_STATUSES.join(", ")}.`;
  }

  if (body.coverImage !== undefined && !isValidOptionalUrl(body.coverImage)) {
    errors.coverImage =
      "Cover image must be a valid http(s) URL or left empty.";
  }

  if (
    body.tags !== undefined &&
    !Array.isArray(body.tags) &&
    typeof body.tags !== "string"
  ) {
    errors.tags = "Tags must be an array of strings or comma-separated text.";
  }

  return toValidationResult(errors);
};

/**
 * Validates story status patch payload.
 */
export const validateStoryStatusInput = (body = {}) => {
  const errors = {};
  if (!STORY_STATUSES.includes(body.status)) {
    errors.status = `Status must be one of: ${STORY_STATUSES.join(", ")}.`;
  }
  return toValidationResult(errors);
};

/**
 * Validates product creation or update payload.
 */
export const validateProductInput = (body = {}, { isUpdate = false } = {}) => {
  const errors = {};

  if (!isUpdate || body.name !== undefined) {
    if (!isNonEmptyString(body.name)) {
      errors.name = "Product name is required.";
    }
  }

  if (!isUpdate || body.description !== undefined) {
    if (!isNonEmptyString(body.description)) {
      errors.description = "Product description is required.";
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (!PRODUCT_CATEGORIES.includes(body.category)) {
      errors.category = `Category must be one of: ${PRODUCT_CATEGORIES.join(", ")}.`;
    }
  }

  if (!isUpdate || body.price !== undefined) {
    const parsedPrice = Number(body.price);
    if (
      body.price === "" ||
      body.price === null ||
      Number.isNaN(parsedPrice) ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      errors.price = "Price must be a non-negative number.";
    }
  }

  if (body.image !== undefined && !isValidOptionalUrl(body.image)) {
    errors.image = "Image must be a valid http(s) URL or left empty.";
  }

  return toValidationResult(errors);
};

/**
 * Validates public contact message submission payload.
 */
export const validateContactInput = (body = {}) => {
  const errors = {};

  if (!isNonEmptyString(body.name)) {
    errors.name = "Name is required.";
  }

  if (!isNonEmptyString(body.email) || !EMAIL_REGEX.test(body.email.trim())) {
    errors.email = "A valid email address is required.";
  }

  if (!isNonEmptyString(body.subject)) {
    errors.subject = "Subject is required.";
  }

  if (!isNonEmptyString(body.message)) {
    errors.message = "Message is required.";
  }

  return toValidationResult(errors);
};

/**
 * Validates contact status update payload.
 */
export const validateContactStatusInput = (body = {}) => {
  const errors = {};
  if (!CONTACT_STATUSES.includes(body.status)) {
    errors.status = `Status must be one of: ${CONTACT_STATUSES.join(", ")}.`;
  }
  return toValidationResult(errors);
};
