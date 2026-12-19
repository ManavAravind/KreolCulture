import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { STORY_CATEGORIES } from "../utils/formatters.js";

const buildInitialState = (story) => ({
  title: story?.title || "",
  category: story?.category || STORY_CATEGORIES[0],
  excerpt: story?.excerpt || "",
  content: story?.content || "",
  authorName: story?.authorName || "",
  location: story?.location || "",
  coverImage: story?.coverImage || "",
  tags: Array.isArray(story?.tags) ? story.tags.join(", ") : "",
  featured: Boolean(story?.featured),
  status: story?.status || "draft",
});

export const StoryEditorModal = ({
  isOpen,
  story,
  onClose,
  onSubmit,
  submitting,
  apiErrors = {},
  formError = "",
}) => {
  const [form, setForm] = useState(() => buildInitialState(story));

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(story));
    }
  }, [isOpen, story]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(story?._id);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      title: form.title,
      category: form.category,
      excerpt: form.excerpt,
      content: form.content,
      authorName: form.authorName,
      location: form.location,
      coverImage: form.coverImage,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      featured: form.featured,
      status: form.status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Edit Story" : "New Story"}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-ivory p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal">
              Editorial Desk
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-ink">
              {isEditing ? "Edit Story" : "Compose New Story"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close story editor"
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
              htmlFor="story-title"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Title
            </label>
            <input
              id="story-title"
              type="text"
              required
              value={form.title}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, title: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
            />
            {apiErrors.title && (
              <p className="mt-1 text-xs text-terracotta">{apiErrors.title}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="story-category"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Category
              </label>
              <select
                id="story-category"
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              >
                {STORY_CATEGORIES.map((cat) => (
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
                htmlFor="story-status"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Status
              </label>
              <select
                id="story-status"
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="story-author"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Author Name
              </label>
              <input
                id="story-author"
                type="text"
                required
                value={form.authorName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, authorName: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
              {apiErrors.authorName && (
                <p className="mt-1 text-xs text-terracotta">
                  {apiErrors.authorName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="story-location"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Location
              </label>
              <input
                id="story-location"
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, location: e.target.value }))
                }
                placeholder="e.g., Port Louis, Mauritius"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="story-excerpt"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Excerpt (max 320 chars)
            </label>
            <textarea
              id="story-excerpt"
              rows={2}
              maxLength={320}
              required
              value={form.excerpt}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, excerpt: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
            />
            {apiErrors.excerpt && (
              <p className="mt-1 text-xs text-terracotta">
                {apiErrors.excerpt}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="story-content"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Article Body (separate paragraphs with a blank line)
            </label>
            <textarea
              id="story-content"
              rows={7}
              required
              value={form.content}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, content: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
            />
            {apiErrors.content && (
              <p className="mt-1 text-xs text-terracotta">
                {apiErrors.content}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="story-cover"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Cover Image URL
              </label>
              <input
                id="story-cover"
                type="text"
                value={form.coverImage}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, coverImage: e.target.value }))
                }
                placeholder="https://... or /images/stories/..."
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
              {apiErrors.coverImage && (
                <p className="mt-1 text-xs text-terracotta">
                  {apiErrors.coverImage}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="story-tags"
                className="block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Tags (comma-separated)
              </label>
              <input
                id="story-tags"
                type="text"
                value={form.tags}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, tags: e.target.value }))
                }
                placeholder="heritage, diaspora, music"
                className="mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-2 text-sm text-ink focus:border-teal focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 pt-1 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, featured: e.target.checked }))
              }
              className="h-4 w-4 rounded border-line accent-terracotta"
            />
            Mark as Featured Story
          </label>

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
                  ? "Save Changes"
                  : "Create Story"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
