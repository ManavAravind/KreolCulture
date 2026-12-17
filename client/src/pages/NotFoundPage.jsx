import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const NotFoundPage = () => {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
        404 • Page Not Found
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold text-ink sm:text-5xl">
        Lost between islands
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
        The editorial page you are looking for does not exist or has been moved
        to a new issue.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-semibold uppercase tracking-wider text-ivory transition hover:bg-terracotta"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Return to Front Page
      </Link>
    </div>
  );
};
