import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Clock,
  Eye,
  MapPin,
  Share2,
  Tag,
} from "lucide-react";
import { ErrorState, LoadingState } from "../components/StatusFeedback.jsx";
import { StoryCard } from "../components/StoryCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  fetchStories,
  fetchStoryBySlug,
  shareStory,
} from "../services/storyService.js";
import { formatEditorialDate } from "../utils/formatters.js";

export const StoryDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, savedStoryIds, toggleSaveStory } = useAuth();
  const { showToast } = useToast();

  const [story, setStory] = useState(null);
  const [relatedStories, setRelatedStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [sharing, setSharing] = useState(false);

  const loadStory = useCallback(async () => {
    setLoading(true);
    setError(null);
    setImgFailed(false);
    setStory(null);
    setRelatedStories([]);
    try {
      const data = await fetchStoryBySlug(slug, token);
      const loadedStory = data?.story;
      setStory(loadedStory);

      if (loadedStory?.category) {
        const relatedRes = await fetchStories({
          category: loadedStory.category,
          limit: 4,
        });
        const filtered = (relatedRes?.stories || [])
          .filter((item) => item._id !== loadedStory._id)
          .slice(0, 3);
        setRelatedStories(filtered);
      } else {
        setRelatedStories([]);
      }
    } catch (err) {
      setError(err.message || "Story could not be loaded.");
      setStory(null);
    } finally {
      setLoading(false);
    }
  }, [slug, token]);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadStory();
  }, [loadStory]);

  const handleSave = async () => {
    if (!story) return;
    const result = await toggleSaveStory(story._id);
    if (result?.requiresAuth) {
      navigate("/login", { state: { from: location } });
    }
  };

  const handleShare = async () => {
    if (!story || sharing) return;
    setSharing(true);

    const shareUrl = window.location.href;
    let sharedSuccessfully = false;

    try {
      if (navigator.share) {
        await navigator.share({
          title: story.title,
          text: story.excerpt,
          url: shareUrl,
        });
        sharedSuccessfully = true;
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast("Story link copied to clipboard.", "success");
        sharedSuccessfully = true;
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        showToast("Could not copy share link automatically.", "info");
      }
    }

    if (sharedSuccessfully && story.status === "published") {
      try {
        const res = await shareStory(story.slug);
        if (typeof res?.shares === "number") {
          setStory((prev) =>
            prev ? { ...prev, shares: res.shares } : prev
          );
        }
      } catch {
        // Keep UI resilient if share counter update fails
      }
    }

    setSharing(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <LoadingState message="Opening dispatch..." />
      </div>
    );
  }

  if (error || !story) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <ErrorState
          title="Story unavailable"
          message={error || "This story may have been moved or unpublished."}
          onRetry={loadStory}
        />
        <div className="mt-6 text-center">
          <Link
            to="/stories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal hover:text-terracotta"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Stories
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = savedStoryIds.includes(String(story._id));
  const paragraphs = String(story.content || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const displayDate = formatEditorialDate(
    story.publishedAt || story.createdAt
  );

  return (
    <article className="pb-16">
      {/* Draft Preview Banner */}
      {story.status === "draft" && (
        <div className="border-b border-terracotta/30 bg-terracotta/12 px-4 py-2.5 text-center text-xs font-semibold uppercase tracking-widest text-terracotta">
          Draft Preview — Visible to Editors Only
        </div>
      )}

      {/* Editorial Header */}
      <header className="mx-auto max-w-4xl px-4 pt-10 pb-8 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/stories?category=${encodeURIComponent(story.category)}`}
            className="inline-flex items-center rounded-full bg-terracotta/12 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta transition hover:bg-terracotta hover:text-ivory"
          >
            {story.category}
          </Link>

          {story.location && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
              <MapPin className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              {story.location}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
          {story.title}
        </h1>

        <p className="mt-5 font-display text-lg leading-relaxed text-muted italic sm:text-xl">
          {story.excerpt}
        </p>

        {/* Meta & Stats Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4 text-xs text-muted">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-ink">
              By {story.authorName}
            </span>
            {displayDate && (
              <>
                <span aria-hidden="true">•</span>
                <span>{displayDate}</span>
              </>
            )}
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {story.readTimeMinutes || 4} min read
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
              {story.views ?? 0} views
            </span>
            <span className="inline-flex items-center gap-1">
              <Share2 className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
              {story.shares ?? 0} shares
            </span>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-2xl border border-line bg-sand shadow-sm">
          {story.coverImage && !imgFailed ? (
            <img
              src={story.coverImage}
              alt={story.title}
              onError={() => setImgFailed(true)}
              className="max-h-[540px] w-full object-cover"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center bg-sand p-8 text-center sm:h-80">
              <span className="font-display text-2xl italic text-muted">
                KreolCulture — International Kreol Magazine
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to="/stories"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal transition hover:text-terracotta"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Stories
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              isSaved
                ? "border-teal bg-teal text-ivory"
                : "border-line bg-white/80 text-ink hover:border-teal hover:text-teal"
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
            {isSaved ? "Saved" : "Save"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={sharing}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/80 px-4 py-2 text-xs font-semibold text-ink transition hover:border-terracotta hover:text-terracotta disabled:opacity-60"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Share
          </button>
        </div>
      </div>

      {/* Article Body */}
      <div className="editorial-prose mx-auto mt-8 max-w-3xl px-4 sm:px-6">
        {paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      {/* Tags */}
      {Array.isArray(story.tags) && story.tags.length > 0 && (
        <div className="mx-auto mt-10 max-w-3xl border-t border-line px-4 pt-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Tags:
            </span>
            {story.tags.map((tag) => (
              <Link
                key={tag}
                to={`/stories?search=${encodeURIComponent(tag)}`}
                className="rounded-full border border-line bg-sand/70 px-3 py-1 text-xs font-medium text-ink transition hover:border-terracotta hover:text-terracotta"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Related Stories */}
      {relatedStories.length > 0 && (
        <section className="mx-auto mt-14 max-w-6xl border-t border-line px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-ink">
              More in {story.category}
            </h2>
            <Link
              to={`/stories?category=${encodeURIComponent(story.category)}`}
              className="text-xs font-semibold uppercase tracking-wider text-terracotta hover:underline"
            >
              See All
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedStories.map((related) => (
              <StoryCard key={related._id} story={related} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
};
