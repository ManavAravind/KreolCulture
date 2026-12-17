import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Mail, ShoppingBag } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { StoryCard } from "../components/StoryCard.jsx";
import { fetchCategories, fetchStories } from "../services/storyService.js";
import { STORY_CATEGORIES } from "../utils/formatters.js";

export const HomePage = () => {
  const [featuredStories, setFeaturedStories] = useState([]);
  const [categories, setCategories] = useState(
    STORY_CATEGORIES.map((category) => ({ category, count: 0 }))
  );
  const [latestStories, setLatestStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHomepage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [featuredRes, categoriesRes, latestRes] = await Promise.all([
        fetchStories({ featured: true, limit: 4 }),
        fetchCategories(),
        fetchStories({ sort: "latest", limit: 6 }),
      ]);

      setFeaturedStories(featuredRes?.stories || []);
      if (Array.isArray(categoriesRes?.categories)) {
        setCategories(categoriesRes.categories);
      }
      setLatestStories(latestRes?.stories || []);
    } catch (err) {
      setError(err.message || "Unable to load magazine stories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomepage();
  }, [loadHomepage]);

  const leadStory = featuredStories[0] || latestStories[0] || null;
  const secondaryFeatured =
    featuredStories.length > 1 ? featuredStories.slice(1, 4) : [];

  return (
    <div>
      {/* Editorial Masthead Intro + Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-line pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-teal">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Global Creole Voices &amp; Heritage
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Featured Dispatches
            </h1>
          </div>
          <Link
            to="/stories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta transition hover:text-ink"
          >
            Browse All Stories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Curating featured stories..." />
        ) : error ? (
          <ErrorState
            title="Could not load featured stories"
            message={error}
            onRetry={loadHomepage}
          />
        ) : !leadStory ? (
          <EmptyState
            title="No published stories yet"
            message="Check back soon for new dispatches across the Creole world."
          />
        ) : (
          <div className="space-y-8">
            <StoryCard story={leadStory} variant="featured" />

            {secondaryFeatured.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {secondaryFeatured.map((story) => (
                  <StoryCard key={story._id} story={story} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Explore by Category */}
      <section className="border-y border-line bg-sand/65 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-ink">
              Explore by Category
            </h2>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              8 Editorial Desks
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map(({ category, count }) => (
              <Link
                key={category}
                to={`/stories?category=${encodeURIComponent(category)}`}
                className="group flex flex-col justify-between rounded-xl border border-line bg-ivory/90 p-3.5 transition hover:border-terracotta hover:bg-white"
              >
                <span className="font-display text-base font-semibold text-ink transition-colors group-hover:text-terracotta">
                  {category}
                </span>
                <span className="mt-2 text-xs font-medium text-muted">
                  {count} {count === 1 ? "story" : "stories"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Dispatches */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Fresh from the Desk
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              Latest Dispatches
            </h2>
          </div>
          <Link
            to="/stories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal transition hover:text-terracotta"
          >
            View All Stories
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading latest dispatches..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadHomepage} />
        ) : latestStories.length === 0 ? (
          <EmptyState
            title="No dispatches available"
            message="Stories will appear here once published by our editors."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestStories.map((story) => (
              <StoryCard key={story._id} story={story} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Mission / Callout Band */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-line bg-teal px-6 py-10 text-ivory shadow-sm sm:px-10 sm:py-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-ivory/75">
                About International Kreol Magazine
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-snug sm:text-3xl">
                Independent storytelling linking the Caribbean, Indian Ocean,
                Louisiana, and the Creole diaspora.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
                Support independent Creole journalism through our collector print
                editions, cultural books, and fine art prints—or pitch a dispatch
                from your community.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ink transition hover:bg-sand"
              >
                <ShoppingBag className="h-4 w-4 text-terracotta" aria-hidden="true" />
                Visit Magazine Shop
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/40 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-ivory/10"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Pitch or Contact
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
