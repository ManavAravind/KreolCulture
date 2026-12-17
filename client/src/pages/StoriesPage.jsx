import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { StoryCard } from "../components/StoryCard.jsx";
import { fetchStories } from "../services/storyService.js";
import { STORY_CATEGORIES } from "../utils/formatters.js";

const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Most Read" },
  { value: "shares", label: "Most Shared" },
];

export const StoriesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeSearch = searchParams.get("search") || "";
  const activeSort = searchParams.get("sort") || "latest";
  const activePage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [searchInput, setSearchInput] = useState(activeSearch);
  const [stories, setStories] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  const updateQueryParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === null || String(value) === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  const loadStories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchStories({
        category: activeCategory,
        search: activeSearch,
        sort: activeSort,
        page: activePage,
        limit: 9,
      });
      setStories(data?.stories || []);
      setPagination(
        data?.pagination || {
          total: 0,
          page: activePage,
          limit: 9,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to load stories.");
    } finally {
      setLoading(false);
    }
  }, [activeCategory, activeSearch, activeSort, activePage]);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    updateQueryParams({ search: searchInput.trim(), page: 1 });
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const pageNumbers = Array.from(
    { length: pagination.totalPages || 0 },
    (_, idx) => idx + 1
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-line pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
          Editorial Archive
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          {activeCategory ? `${activeCategory} Stories` : "All Magazine Stories"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          Explore reporting, portraits, culinary traditions, and cultural
          commentary across the Creole world.
        </p>
      </div>

      {/* Controls: Search & Sort */}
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
            placeholder="Search stories, authors, tags..."
            aria-label="Search stories"
            className="w-full rounded-full border border-line bg-white/90 py-2.5 pr-24 pl-10 text-sm text-ink placeholder:text-muted/70 focus:border-teal focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                updateQueryParams({ search: "", page: 1 });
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
            htmlFor="story-sort"
            className="text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Sort by
          </label>
          <select
            id="story-sort"
            value={activeSort}
            onChange={(e) =>
              updateQueryParams({ sort: e.target.value, page: 1 })
            }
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
      <div
        role="region"
        aria-label="Filter by category"
        className="mt-5 flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => updateQueryParams({ category: "", page: 1 })}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            !activeCategory
              ? "border-ink bg-ink text-ivory"
              : "border-line bg-white/75 text-ink hover:border-terracotta hover:text-terracotta"
          }`}
        >
          All
        </button>

        {STORY_CATEGORIES.map((category) => {
          const isSelected = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => updateQueryParams({ category, page: 1 })}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? "border-terracotta bg-terracotta text-ivory"
                  : "border-line bg-white/75 text-ink hover:border-terracotta hover:text-terracotta"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Active Result Summary */}
      {!loading && !error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p>
            Showing <span className="font-semibold text-ink">{stories.length}</span>{" "}
            of <span className="font-semibold text-ink">{pagination.total}</span>{" "}
            published {pagination.total === 1 ? "story" : "stories"}
          </p>
          {(activeCategory || activeSearch || activeSort !== "latest") && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="font-semibold text-terracotta underline-offset-4 hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Results */}
      <div className="mt-6">
        {loading ? (
          <LoadingState message="Fetching stories..." />
        ) : error ? (
          <ErrorState
            title="Could not load stories"
            message={error}
            onRetry={loadStories}
          />
        ) : stories.length === 0 ? (
          <EmptyState
            title="No matching stories"
            message="No published dispatches matched your current filters or search query."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
          />
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <StoryCard key={story._id} story={story} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={activePage <= 1}
                  onClick={() => updateQueryParams({ page: activePage - 1 })}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>

                {pageNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => updateQueryParams({ page: num })}
                    aria-current={num === activePage ? "page" : undefined}
                    className={`h-9 min-w-9 rounded-full border px-3 text-xs font-semibold transition ${
                      num === activePage
                        ? "border-ink bg-ink text-ivory"
                        : "border-line bg-white/80 text-ink hover:border-terracotta hover:text-terracotta"
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={activePage >= pagination.totalPages}
                  onClick={() => updateQueryParams({ page: activePage + 1 })}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
};
