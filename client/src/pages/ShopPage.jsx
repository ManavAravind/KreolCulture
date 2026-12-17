import { useCallback, useEffect, useState } from "react";
import { Eye, Search, ShoppingBag, X } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { fetchProducts } from "../services/productService.js";
import { PRODUCT_CATEGORIES, formatCurrency } from "../utils/formatters.js";

const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export const ShopPage = () => {
  const { addToCart, openCart } = useCart();
  const { showToast } = useToast();

  const [category, setCategory] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [sort, setSort] = useState("latest");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [failedImages, setFailedImages] = useState({});

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProducts({
        category,
        search: appliedSearch,
        sort,
      });
      setProducts(data?.products || []);
    } catch (err) {
      setError(err.message || "Unable to load shop products.");
    } finally {
      setLoading(false);
    }
  }, [category, appliedSearch, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [selectedProduct]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
  };

  const handleClearFilters = () => {
    setCategory("");
    setSearchInput("");
    setAppliedSearch("");
    setSort("latest");
  };

  const handleAddToCart = (product) => {
    if (!product?.inStock) return;
    addToCart(product, 1);
    showToast(`Added "${product.name}" to your bag.`, "success");
  };

  const markImageFailed = (id) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            KreolCulture Editions &amp; Goods
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
            Magazine Shop
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Collector print issues, hardcover books, museum-grade archival
            prints, and studio merchandise supporting independent Creole
            journalism.
          </p>
        </div>

        <button
          type="button"
          onClick={openCart}
          className="inline-flex items-center gap-2 self-start rounded-full border border-line bg-sand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-terracotta hover:text-terracotta sm:self-auto"
        >
          <ShoppingBag className="h-4 w-4 text-terracotta" aria-hidden="true" />
          Open Bag
        </button>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="relative flex w-full max-w-md items-center"
        >
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search editions, books, prints..."
            aria-label="Search shop products"
            className="w-full rounded-full border border-line bg-white/90 py-2.5 pr-24 pl-10 text-sm text-ink placeholder:text-muted/70 focus:border-teal focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setAppliedSearch("");
              }}
              aria-label="Clear search"
              className="absolute right-20 rounded-full p-1 text-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-ivory transition hover:bg-terracotta"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <label
            htmlFor="shop-sort"
            className="text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Sort by
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-line bg-white/90 px-4 py-2 text-xs font-medium text-ink focus:border-teal focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            !category
              ? "border-ink bg-ink text-ivory"
              : "border-line bg-white/75 text-ink hover:border-terracotta hover:text-terracotta"
          }`}
        >
          All
        </button>

        {PRODUCT_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              category === cat
                ? "border-terracotta bg-terracotta text-ivory"
                : "border-line bg-white/75 text-ink hover:border-terracotta hover:text-terracotta"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="mt-8">
        {loading ? (
          <LoadingState message="Loading shop catalog..." />
        ) : error ? (
          <ErrorState
            title="Could not load shop catalog"
            message={error}
            onRetry={loadProducts}
          />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching items"
            message="No shop items matched your current category or search query."
            actionLabel="Reset Shop Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const hasImage =
                Boolean(product.image) && !failedImages[product._id];

              return (
                <article
                  key={product._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white/80 shadow-sm transition hover:border-ink/25 hover:shadow-md"
                >
                  <div className="relative aspect-square overflow-hidden bg-sand">
                    {hasImage ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={() => markImageFailed(product._id)}
                        className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-6 text-center">
                        <span className="font-display text-lg italic text-muted">
                          KreolCulture Edition
                        </span>
                      </div>
                    )}

                    <span
                      className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                        product.inStock
                          ? "bg-teal text-ivory"
                          : "bg-ink/85 text-ivory"
                      }`}
                    >
                      {product.inStock ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal">
                          {product.category}
                        </span>
                        <span className="font-display text-lg font-bold text-ink">
                          {formatCurrency(product.price)}
                        </span>
                      </div>

                      <h2 className="mt-3 font-display text-xl font-semibold leading-snug text-ink">
                        {product.name}
                      </h2>

                      {product.edition && (
                        <p className="mt-1 text-xs font-medium text-terracotta">
                          {product.edition}
                        </p>
                      )}

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                        {product.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 border-t border-line pt-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(product)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        View Details
                      </button>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-terracotta disabled:cursor-not-allowed disabled:bg-ink/35"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        {product.inStock ? "Add to Cart" : "Sold Out"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
        >
          <div
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
          />

          <div className="relative z-10 grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-ivory shadow-2xl md:grid-cols-12">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-10 rounded-full border border-line bg-ivory/90 p-2 text-ink transition hover:border-terracotta hover:text-terracotta"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="bg-sand md:col-span-6">
              {selectedProduct.image && !failedImages[selectedProduct._id] ? (
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="h-full min-h-64 w-full object-cover"
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center p-6 text-center md:h-full">
                  <span className="font-display text-xl italic text-muted">
                    KreolCulture Edition
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-sand px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal">
                    {selectedProduct.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      selectedProduct.inStock
                        ? "bg-teal/15 text-teal"
                        : "bg-terracotta/15 text-terracotta"
                    }`}
                  >
                    {selectedProduct.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                  {selectedProduct.name}
                </h2>

                {selectedProduct.edition && (
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-terracotta">
                    {selectedProduct.edition}
                  </p>
                )}

                <p className="mt-4 font-display text-2xl font-bold text-ink">
                  {formatCurrency(selectedProduct.price)}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {selectedProduct.description}
                </p>
              </div>

              <div className="mt-6 border-t border-line pt-5">
                <button
                  type="button"
                  disabled={!selectedProduct.inStock}
                  onClick={() => {
                    handleAddToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta disabled:cursor-not-allowed disabled:bg-ink/35"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  {selectedProduct.inStock
                    ? "Add to Cart"
                    : "Currently Out of Stock"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
