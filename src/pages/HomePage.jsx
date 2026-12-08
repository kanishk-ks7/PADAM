import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Film,
  MessageSquare,
  MessageSquareOff,
  RefreshCw,
  Sparkles,
  Star,
} from 'lucide-react';
import MovieCard from '../components/MovieCard';
import ReviewCard from '../components/ReviewCard';
import { MOVIES } from '../data/movies';
import {
  mergeMoviesWithRatings,
  sortMoviesByLiveRating,
  useMovieRatings,
} from '../hooks/useMovieRatings';
import { fetchRecentReviews } from '../services/reviewService';

export default function HomePage() {
  const { summaries, totalReviews, error: ratingsError, refreshSummaries } = useMovieRatings();
  const [recentReviews, setRecentReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState('');

  const loadRecent = () => {
    setIsLoadingReviews(true);
    setReviewsError('');
    fetchRecentReviews(6)
      .then((data) => {
        setRecentReviews(data?.reviews || []);
      })
      .catch((err) => {
        setRecentReviews([]);
        setReviewsError(err.message || 'Unable to load recent reviews right now.');
      })
      .finally(() => {
        setIsLoadingReviews(false);
      });
  };

  useEffect(() => {
    let cancelled = false;

    fetchRecentReviews(6)
      .then((data) => {
        if (!cancelled) {
          setRecentReviews(data?.reviews || []);
          setReviewsError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRecentReviews([]);
          setReviewsError(err.message || 'Unable to load recent reviews right now.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingReviews(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const moviesWithRatings = useMemo(
    () => mergeMoviesWithRatings(MOVIES, summaries),
    [summaries]
  );

  const featuredMovies = useMemo(
    () => moviesWithRatings.filter((movie) => movie.featured),
    [moviesWithRatings]
  );

  const topRatedMovies = useMemo(
    () => sortMoviesByLiveRating(moviesWithRatings, 'desc').slice(0, 4),
    [moviesWithRatings]
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#08080a]">
        {/* Cinematic Projector & Angled Poster Collage Backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {/* Deep Crimson Projector Glow */}
          <div className="absolute -top-32 right-0 h-[520px] w-[520px] rounded-full bg-red-700/20 blur-[140px]" />
          <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-red-900/10 blur-[120px]" />

          {/* Tilted Poster Wall on Right Side (Desktop) */}
          <div className="absolute -top-12 -right-12 hidden w-[56%] rotate-[-8deg] grid-cols-3 gap-4 opacity-25 lg:grid">
            {featuredMovies.slice(0, 6).map((movie) => (
              <div
                key={movie.id}
                className="aspect-[2/3] overflow-hidden rounded-xl border border-white/10 shadow-2xl"
              >
                <img
                  src={movie.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover grayscale-[25%] contrast-110"
                />
              </div>
            ))}
          </div>

          {/* Vignette & Readability Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-[#08080a]/92 to-[#08080a]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-[#08080a]/80" />
          <div className="film-grain absolute inset-0" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-600/35 bg-red-600/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.18em] text-red-400 uppercase backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Watch. Rate. Review.</span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Discover Movies.{' '}
              <span className="bg-gradient-to-r from-white via-zinc-200 to-red-400 bg-clip-text text-transparent">
                Share Your Perspective.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              PADAM is your curated cinema journal—explore acclaimed films across eras and genres,
              inspect honest ratings out of ten, and read sharp community critiques crafted by
              passionate filmgoers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2.5 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-950/60 transition-all duration-200 hover:bg-red-500 hover:shadow-red-900/70 active:scale-[0.98]"
              >
                <span>Explore Movies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/top-rated"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-zinc-200 backdrop-blur-sm transition-all duration-200 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
              >
                <Award className="h-4 w-4 text-red-500" />
                <span>View Top Rated</span>
              </Link>
            </div>

            {/* Subtle Editorial Stats */}
            <div className="mt-12 flex flex-wrap items-center gap-8 border-t border-white/[0.08] pt-8 text-sm">
              <div className="flex items-center gap-2.5">
                <Film className="h-4 w-4 text-red-500" />
                <span className="font-mono font-semibold text-white">{MOVIES.length}</span>
                <span className="text-zinc-400">Curated Films</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="h-4 w-4 text-red-500" />
                <span className="font-mono font-semibold text-white">{totalReviews}</span>
                <span className="text-zinc-400">Member Reviews</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-mono font-semibold text-white">10-Point</span>
                <span className="text-zinc-400">Live Community Scale</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Movies Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
              Curated Spotlight
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Featured Movies
            </h2>
          </div>
          <Link
            to="/explore"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <span>Browse all {MOVIES.length} films</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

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

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-6">
          {featuredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </section>

      {/* Top Rated Section */}
      <section className="border-y border-white/[0.06] bg-[#0b0b0f]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
                Critically Acclaimed
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Top Rated Cinema
              </h2>
            </div>
            <Link
              to="/top-rated"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-white"
            >
              <span>Full leaderboard</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {topRatedMovies.map((movie, index) => (
              <MovieCard key={movie.id} movie={movie} rank={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Recent Reviews Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
              Community Voices
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Recently Reviewed Movies
            </h2>
          </div>
          <p className="text-sm text-zinc-400">
            Select any film title to read full details and critiques
          </p>
        </div>

        {isLoadingReviews ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-xl border border-white/[0.06] bg-[#111115]"
              />
            ))}
          </div>
        ) : reviewsError ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-red-500/30 bg-red-950/20 px-6 py-10 text-center">
            <AlertCircle className="h-7 w-7 text-red-400" />
            <p className="mt-3 text-sm text-red-200">{reviewsError}</p>
            <button
              type="button"
              onClick={loadRecent}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        ) : recentReviews.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {recentReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111115]/60 px-6 py-12 text-center">
            <MessageSquareOff className="h-8 w-8 text-zinc-500" />
            <h3 className="mt-3 font-display text-lg font-semibold text-white">
              No community reviews yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-zinc-400">
              Explore the catalog and be the first member to rate and review a movie on PADAM.
            </p>
            <Link
              to="/explore"
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              Browse Movies
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
