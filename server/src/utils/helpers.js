/**
 * Converts text into a URL-safe lowercase kebab-case slug.
 */
export const slugify = (text) => {
  return String(text || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

/**
 * Generates a unique slug for a Mongoose model by appending -2, -3, etc. if taken.
 */
export const generateUniqueSlug = async (Model, title, excludeId = null) => {
  const baseSlug = slugify(title) || "item";
  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Model.exists(query);
    if (!existing) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
};

/**
 * Estimates article read time in minutes at ~200 words per minute (minimum 1).
 */
export const estimateReadTime = (content) => {
  const words = String(content || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / 200));
};

/**
 * Escapes special regular expression characters in user-supplied search strings.
 */
export const escapeRegex = (text) => {
  return String(text || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Returns public/safe user fields, stripping passwordHash and internal metadata.
 */
export const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;

  return {
    _id: userDoc._id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    savedStories: Array.isArray(userDoc.savedStories)
      ? userDoc.savedStories
      : [],
    createdAt: userDoc.createdAt,
  };
};
