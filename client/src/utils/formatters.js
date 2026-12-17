export const STORY_CATEGORIES = [
  "Culture",
  "People",
  "Traditions",
  "Food",
  "Arts",
  "Music",
  "Community",
  "Travel",
];

export const PRODUCT_CATEGORIES = ["Magazine", "Books", "Prints", "Merch"];

export const CONTACT_STATUSES = ["new", "read", "resolved"];

/**
 * Formats an ISO date string into an editorial date label (e.g., "Nov 18, 2026").
 */
export const formatEditorialDate = (dateValue) => {
  if (!dateValue) return "Unpublished";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/**
 * Formats a numeric price as USD currency (e.g., "$24.00").
 */
export const formatCurrency = (amount) => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return "$0.00";
  return `$${numeric.toFixed(2)}`;
};

/**
 * Resolves a safe internal redirect path from React Router location state,
 * blocking external URLs or protocol-relative paths ("//...").
 */
export const resolveSafeRedirectPath = (fromLocation, fallback = "/") => {
  if (!fromLocation) return fallback;

  let candidate = "";
  if (typeof fromLocation === "string") {
    candidate = fromLocation;
  } else if (typeof fromLocation === "object" && fromLocation.pathname) {
    candidate = `${fromLocation.pathname}${fromLocation.search || ""}`;
  }

  return /^\/(?!\/)/.test(candidate) ? candidate : fallback;
};
