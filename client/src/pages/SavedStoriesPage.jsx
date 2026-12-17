import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark } from "lucide-react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/StatusFeedback.jsx";
import { StoryCard } from "../components/StoryCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchSavedStories } from "../services/userService.js";

export const SavedStoriesPage = () => {
  const { token, savedStoryIds } = useAuth();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSaved = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSavedStories(token);
      setStories(data?.savedStories || []);
    } catch (err) {
      setError(err.message || "Unable to load saved stories.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const visibleStories = stories.filter((story) =>
    savedStoryIds.includes(String(story._id))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-line pb-6">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-teal">
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          Personal Reading List
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
          Saved Stories
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Your bookmarked essays and dispatches from across International Kreol
          Magazine.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState message="Loading your saved stories..." />
        ) : error ? (
          <ErrorState
            title="Could not load saved stories"
            message={error}
            onRetry={loadSaved}
          />
        ) : visibleStories.length === 0 ? (
          <EmptyState
            title="No saved stories yet"
            message="Bookmark any story while reading to keep it in your personal archive."
            actionLabel="Browse Stories"
            onAction={() => navigate("/stories")}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleStories.map((story) => (
              <StoryCard key={story._id} story={story} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
