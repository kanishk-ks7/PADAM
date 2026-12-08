import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-white/[0.07] bg-[#060608]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Description */}
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-600/40 bg-red-600/15 text-red-500">
                <Film className="h-4.5 w-4.5" />
              </span>
              <span className="font-display text-xl font-extrabold tracking-[0.18em] text-white">
                PADAM
              </span>
            </Link>
            <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
              Watch. Rate. Review.
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              A curated cinema discovery and review platform built for film lovers to explore
              essential movies, track ratings, and share thoughtful perspectives.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Discover
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/explore" className="transition-colors hover:text-white">
                  Explore Movies
                </Link>
              </li>
              <li>
                <Link to="/top-rated" className="transition-colors hover:text-white">
                  Top Rated
                </Link>
              </li>
            </ul>
          </div>

          {/* Account Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              {isAuthenticated ? (
                <li>
                  <Link to="/profile" className="transition-colors hover:text-white">
                    Your Profile
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      Create Account
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-zinc-500 sm:flex-row">
          <p>© {CURRENT_YEAR} PADAM Cinema Platform. All rights reserved.</p>
          <p className="text-zinc-600">Watch. Rate. Review.</p>
        </div>
      </div>
    </footer>
  );
}
