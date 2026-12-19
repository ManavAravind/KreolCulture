import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PRODUCT_CATEGORIES } from "../utils/formatters.js";

const buildInitialProduct = (product) => ({
  name: product?.name || "",
  category: product?.category || PRODUCT_CATEGORIES[0],
  price: product?.price !== undefined ? String(product.price) : "",
  edition: product?.edition || "",
  description: product?.description || "",
  image: product?.image || "",
  inStock: product?.inStock !== undefined ? Boolean(product.inStock) : true,
  featured: Boolean(product?.featured),
});

export const ProductFormModal = ({
  isOpen,
  product,
  onClose,
  onSubmit,
  submitting,
  apiErrors = {},
  formError = "",
}) => {
  const [form, setForm] = useState(() => buildInitialProduct(product));

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialProduct(product));
    }
  }, [isOpen, product]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(product?._id);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      name: form.name,
      category: form.category,
      price: Number(form.price),
      edition: form.edition,
      description: form.description,
      image: form.image,
      inStock: form.inStock,
      featured: form.featured,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Edit Product" : "New Product"}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-line bg-ivory p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Magazine Shop Catalog
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              {isEditing ? "Edit Product" : "Add Shop Product"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="rounded-full border border-line bg-sand/70 p-2 text-ink transition hover:border-terracotta hover:text-terracotta"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-terracotta/35 bg-terracotta/10 px-4 py-3 text-sm text-terracotta"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="prod-name"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
            />
            {apiErrors.name && (
              <p className="mt-1 text-xs text-terracotta">{apiErrors.name}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-category"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Category
              </label>
              <select
                id="prod-category"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {apiErrors.category && (
                <p className="mt-1 text-xs text-terracotta">
                  {apiErrors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prod-price"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Price (USD)
              </label>
              <input
                id="prod-price"
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
              {apiErrors.price && (
                <p className="mt-1 text-xs text-terracotta">
                  {apiErrors.price}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prod-edition"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Edition Label
              </label>
              <input
                id="prod-edition"
                type="text"
                value={form.edition}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, edition: e.target.value }))
                }
                placeholder="e.g., Print Issue 15 • 2026"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prod-image"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Image URL
              </label>
              <input
                id="prod-image"
                type="text"
                value={form.image}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image: e.target.value }))
                }
                placeholder="https://... or /images/products/..."
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
              {apiErrors.image && (
                <p className="mt-1 text-xs text-terracotta">
                  {apiErrors.image}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-description"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Description
            </label>
            <textarea
              id="prod-description"
              rows={4}
              required
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
            />
            {apiErrors.description && (
              <p className="mt-1 text-xs text-terracotta">
                {apiErrors.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, inStock: e.target.checked }))
                }
                className="h-4 w-4 rounded border-line accent-teal"
              />
              In Stock
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, featured: e.target.checked }))
                }
                className="h-4 w-4 rounded border-line accent-terracotta"
              />
              Featured Item
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-line bg-ivory px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-ink px-6 py-2 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Product"
                  : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
