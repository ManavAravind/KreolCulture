import { Link } from "react-router-dom";
import { STORY_CATEGORIES } from "../utils/formatters.js";

export const Footer = () => {
  return (
    <footer className="border-t border-line bg-sand/70 text-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Blurb */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-block">
              <span className="font-display text-2xl font-bold tracking-tight text-ink">
                KreolCulture
              </span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em] text-teal">
                International Kreol Magazine
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Independent journalism, cultural essays, and visual storytelling
              celebrating Creole voices across the Caribbean, the Indian Ocean,
              Louisiana, and the global diaspora.
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Editorial Sections
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {STORY_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/stories?category=${encodeURIComponent(category)}`}
                    className="text-ink/85 transition hover:text-terracotta"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Magazine
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/stories"
                  className="text-ink/85 transition hover:text-terracotta"
                >
                  All Stories
                </Link>
              </li>
              <li>
                <Link
                  to="/shop"
                  className="text-ink/85 transition hover:text-terracotta"
                >
                  Print &amp; Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-ink/85 transition hover:text-terracotta"
                >
                  Contact &amp; Pitches
                </Link>
              </li>
              <li>
                <Link
                  to="/saved"
                  className="text-ink/85 transition hover:text-terracotta"
                >
                  Saved Reading List
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} KreolCulture — International Kreol
            Magazine. All rights reserved.
          </p>
          <p className="tracking-wide">
            Crafted for Creole Heritage &amp; Global Storytelling
          </p>
        </div>
      </div>
    </footer>
  );
};
