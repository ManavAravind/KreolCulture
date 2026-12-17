import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bookmark, Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { formatEditorialDate } from "../utils/formatters.js";

export const StoryCard = ({ story, variant = "standard" }) => {
  const { savedStoryIds, toggleSaveStory } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [imgFailed, setImgFailed] = useState(false);

  if (!story) return null;

  const isSaved = savedStoryIds.includes(String(story._id));
  const isFeatured = variant === "featured";
  const displayDate = formatEditorialDate(
    story.publishedAt || story.createdAt
  );

  const handleBookmarkClick = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const result = await toggleSaveStory(story._id);
    if (result?.requiresAuth) {
      navigate("/login", { state: { from: location } });
    }
  };

  if (isFeatured) {
    return (
      <Link
        to={`/stories/${story.slug}`}
        className="group grid overflow-hidden rounded-2xl border border-line bg-white/75 shadow-sm transition hover:border-ink/25 hover:shadow-md lg:grid-cols-12"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-sand lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
          {story.coverImage && !imgFailed ? (
            <img
              src={story.coverImage}
              alt={story.title}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-sand p-6 text-center">
              <span className="font-display text-xl italic text-muted">
                KreolCulture Feature
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleBookmarkClick}
            aria-label={isSaved ? "Remove from saved stories" : "Save story"}
            className={`absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition ${
              isSaved
                ? "border-teal bg-teal text-ivory"
                : "border-white/50 bg-ivory/90 text-ink hover:border-terracotta hover:text-terracotta"
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-full bg-terracotta/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta">
                {story.category}
              </span>
              <span className="text-xs font-medium uppercase tracking-widest text-teal">
                Cover Story
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold leading-tight text-ink transition-colors group-hover:text-terracotta sm:text-3xl lg:text-[2.15rem]">
              {story.title}
            </h2>

            <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-muted sm:text-base">
              {story.excerpt}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs text-muted">
            <div>
              <p className="font-semibold text-ink">{story.authorName}</p>
              {story.location && <p className="mt-0.5">{story.location}</p>}
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {story.readTimeMinutes || 4} min read
              </span>
              {displayDate && <span>{displayDate}</span>}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white/75 shadow-sm transition hover:border-ink/25 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-sand">
        {story.coverImage && !imgFailed ? (
          <img
            src={story.coverImage}
            alt={story.title}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-sand p-4 text-center">
            <span className="font-display text-base italic text-muted">
              KreolCulture
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={isSaved ? "Remove from saved stories" : "Save story"}
          className={`absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
            isSaved
              ? "border-teal bg-teal text-ivory"
              : "border-white/50 bg-ivory/90 text-ink hover:border-terracotta hover:text-terracotta"
          }`}
        >
          <Bookmark
            className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <span className="inline-flex items-center rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">
            {story.category}
          </span>

          <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-terracotta">
            {story.title}
          </h3>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
            {story.excerpt}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5 text-xs text-muted">
          <span className="font-medium text-ink">{story.authorName}</span>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {story.readTimeMinutes || 4} min
            </span>
            {displayDate && <span>{displayDate}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
};
