import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowUpDown, Film, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { ALL_GENRES, MOVIES } from '../data/movies';
import {
  mergeMoviesWithRatings,
  sortMoviesByLiveRating,
  useMovieRatings,
} from '../hooks/useMovieRatings';

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const timerRef = useRef(null);

  const { summaries, error: ratingsError, refreshSummaries } = useMovieRatings();

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerFilterTransition = (updateFn) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTransitioning(true);
    updateFn();
    timerRef.current = setTimeout(() => {
      setIsTransitioning(false);
    }, 150);
  };

  const moviesWithRatings = useMemo(
    () => mergeMoviesWithRatings(MOVIES, summaries),
    [summaries]
  );

  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = moviesWithRatings.filter((movie) => {
      const matchesGenre =
        selectedGenre === 'All' || movie.genres.includes(selectedGenre);
      const matchesQuery =
        !query ||
        movie.title.toLowerCase().includes(query) ||
        movie.director.toLowerCase().includes(query) ||
        movie.genres.some((g) => g.toLowerCase().includes(query));

      return matchesGenre && matchesQuery;
    });

    switch (sortBy) {
      case 'rating-asc':
        return sortMoviesByLiveRating(filtered, 'asc');
      case 'year-desc':
        return [...filtered].sort((a, b) => b.year - a.year);
      case 'year-asc':
        return [...filtered].sort((a, b) => a.year - b.year);
      case 'title-asc':
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
      case 'rating-desc':
      default:
        return sortMoviesByLiveRating(filtered, 'desc');
    }
  }, [moviesWithRatings, searchQuery, selectedGenre, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || selectedGenre !== 'All' || sortBy !== 'rating-desc';

  const resetFilters = () => {
    triggerFilterTransition(() => {
      setSearchQuery('');
      setSelectedGenre('All');
      setSortBy('rating-desc');
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-white/[0.07] pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
          Catalog
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Explore Movies
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Search by title or director, filter by genre, and sort by rating or release year.
            </p>
          </div>
          <p className="font-mono text-xs text-zinc-400">
            Showing <span className="font-semibold text-white">{filteredMovies.length}</span> of{' '}
            {MOVIES.length} films
          </p>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="mt-8 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search movies by title, director, or genre..."
              aria-label="Search movies"
              className="w-full rounded-xl border border-white/10 bg-[#111115] py-2.5 pr-10 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded p-0.5 text-zinc-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
              <ArrowUpDown className="h-3.5 w-3.5 text-red-500" />
              <span>Sort by</span>
            </div>
            <select
              value={sortBy}
              onChange={(e) => triggerFilterTransition(() => setSortBy(e.target.value))}
              aria-label="Sort movies"
              className="rounded-xl border border-white/10 bg-[#111115] px-3.5 py-2.5 text-sm text-zinc-200 transition-colors focus:border-red-600/70 focus:outline-none"
            >
              <option value="rating-desc">Highest Rated First</option>
              <option value="rating-asc">Lowest Rated First</option>
              <option value="year-desc">Newest Releases First</option>
              <option value="year-asc">Oldest Releases First</option>
              <option value="title-asc">Title: A to Z</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Genre Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2" role="group" aria-label="Filter by genre">
          <span className="mr-1 inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-zinc-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Genre:
          </span>
          {ALL_GENRES.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                aria-pressed={active}
                onClick={() => triggerFilterTransition(() => setSelectedGenre(genre))}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  active
                    ? 'bg-red-600 text-white shadow-md shadow-red-950/60'
                    : 'border border-white/10 bg-[#111115] text-zinc-400 hover:border-white/20 hover:text-zinc-100'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Movie Grid with Smooth Transition */}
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

      {isTransitioning ? (
        <div
          aria-hidden="true"
          className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5"
        >
          {Array.from({ length: Math.min(filteredMovies.length || 5, 10) }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#111115]"
            >
              <div className="aspect-[2/3] w-full animate-pulse bg-zinc-900" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-800" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-900" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredMovies.length > 0 ? (
        <div
          key={`${selectedGenre}-${sortBy}`}
          className="animate-fade-in-up mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5"
        >
          {filteredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="animate-fade-in-up mt-14 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111115]/60 px-6 py-16 text-center">
          <Film className="h-10 w-10 text-zinc-600" />
          <h2 className="mt-4 font-display text-lg font-semibold text-white">
            No movies match your search
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
            No titles matched{' '}
            {searchQuery.trim() ? <span className="text-zinc-200">“{searchQuery.trim()}”</span> : 'the selected filters'}.
            Try another title or reset your genre filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
