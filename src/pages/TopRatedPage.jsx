import { useMemo } from 'react';
import { AlertCircle, Award, RefreshCw } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { MOVIES } from '../data/movies';
import {
  mergeMoviesWithRatings,
  sortMoviesByLiveRating,
  useMovieRatings,
} from '../hooks/useMovieRatings';

export default function TopRatedPage() {
  const { summaries, error: ratingsError, refreshSummaries } = useMovieRatings();

  const rankedMovies = useMemo(() => {
    const merged = mergeMoviesWithRatings(MOVIES, summaries);
    return sortMoviesByLiveRating(merged, 'desc');
  }, [summaries]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/[0.07] pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-red-600/30 bg-red-600/10 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-red-400 uppercase">
          <Award className="h-3.5 w-3.5" />
          <span>Highest Rated</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Top Rated Movies on PADAM
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-400">
          Ranked dynamically by average community score out of 10. Click any title to explore full
          synopsis, metadata, and user reviews.
        </p>
      </div>

      {/* Ranked Grid */}
      {ratingsError && (
        <div
          role="status"
          className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-950/25 px-4 py-3 text-xs text-amber-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
            <span>{ratingsError}</span>
          </div>
          <button
            type="button"
            onClick={refreshSummaries}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1 font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
        {rankedMovies.map((movie, index) => (
          <MovieCard key={movie.id} movie={movie} rank={index + 1} />
        ))}
      </div>
    </div>
  );
}
