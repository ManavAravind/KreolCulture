import { AlertCircle, BookOpen, RefreshCw } from "lucide-react";

export const LoadingState = ({ message = "Loading dispatches..." }) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-white/60 px-6 py-14 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-terracotta" />
      <p className="mt-4 text-sm font-medium text-muted">{message}</p>
    </div>
  );
};

export const ErrorState = ({
  title = "Unable to load content",
  message = "Something went wrong while contacting the server.",
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-terracotta/30 bg-terracotta/8 px-6 py-10 text-center"
    >
      <AlertCircle
        className="mx-auto h-8 w-8 text-terracotta"
        aria-hidden="true"
      />
      <h3 className="mt-3 font-display text-xl font-semibold text-ink">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  );
};

export const EmptyState = ({
  title = "Nothing found here",
  message = "Try adjusting your filters or explore another section.",
  actionLabel,
  onAction,
}) => {
  return (
    <div className="rounded-2xl border border-line bg-sand/50 px-6 py-14 text-center">
      <BookOpen
        className="mx-auto h-8 w-8 text-teal"
        aria-hidden="true"
      />
      <h3 className="mt-3 font-display text-xl font-semibold text-ink">
        {title}
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center rounded-full border border-ink/20 bg-ivory px-5 py-2 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-terracotta hover:text-terracotta"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
