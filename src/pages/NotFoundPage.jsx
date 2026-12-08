import { Link } from 'react-router-dom';
import { ArrowLeft, Film } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-600/30 bg-red-600/10 text-red-500">
        <Film className="h-7 w-7" />
      </div>
      <p className="mt-5 font-mono text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
        404 — Scene Missing
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-white">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        The page you requested isn’t on the reel. Return home or browse the movie catalog.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back Home</span>
        </Link>
        <Link
          to="/explore"
          className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
        >
          Explore Movies
        </Link>
      </div>
    </div>
  );
}
