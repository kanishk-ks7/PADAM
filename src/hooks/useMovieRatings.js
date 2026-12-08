import { useCallback, useEffect, useState } from 'react';
import { fetchAllMovieSummaries } from '../services/reviewService';

const CACHE_TTL_MS = 30_000;

let ratingsCache = {
  summaries: {},
  totalReviews: 0,
  fetchedAt: 0,
};

function isCacheFresh() {
  return ratingsCache.fetchedAt > 0 && Date.now() - ratingsCache.fetchedAt < CACHE_TTL_MS;
}

export function invalidateMovieRatingsCache() {
  ratingsCache = {
    ...ratingsCache,
    fetchedAt: 0,
  };
}

export function updateCachedMovieSummary(movieId, summary) {
  if (!movieId) return;
  const nextSummaries = { ...ratingsCache.summaries };
  const prevCount = nextSummaries[movieId]?.totalReviews || 0;
  const nextCount = summary?.totalReviews || 0;

  if (nextCount > 0) {
    nextSummaries[movieId] = summary;
  } else {
    delete nextSummaries[movieId];
  }

  ratingsCache = {
    summaries: nextSummaries,
    totalReviews: Math.max(0, ratingsCache.totalReviews - prevCount + nextCount),
    fetchedAt: Date.now(),
  };
}

export function mergeMoviesWithRatings(movies, summaries) {
  return movies.map((movie) => {
    const summary = summaries?.[movie.id];
    return {
      ...movie,
      averageRating: summary ? summary.averageRating : null,
      totalReviews: summary ? summary.totalReviews : 0,
    };
  });
}

export function sortMoviesByLiveRating(movies, direction = 'desc') {
  return [...movies].sort((a, b) => {
    const aRated = typeof a.averageRating === 'number';
    const bRated = typeof b.averageRating === 'number';

    if (aRated && !bRated) return -1;
    if (!aRated && bRated) return 1;
    if (!aRated && !bRated) return 0;

    if (a.averageRating !== b.averageRating) {
      return direction === 'asc'
        ? a.averageRating - b.averageRating
        : b.averageRating - a.averageRating;
    }

    return b.totalReviews - a.totalReviews;
  });
}

export function useMovieRatings() {
  const [summaries, setSummaries] = useState(() => ratingsCache.summaries);
  const [totalReviews, setTotalReviews] = useState(() => ratingsCache.totalReviews);
  const [isLoading, setIsLoading] = useState(() => !isCacheFresh());
  const [error, setError] = useState('');

  const refreshSummaries = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchAllMovieSummaries();
      const nextSummaries = data?.summaries || {};
      const nextTotal = data?.totalReviews || 0;
      ratingsCache = {
        summaries: nextSummaries,
        totalReviews: nextTotal,
        fetchedAt: Date.now(),
      };
      setSummaries(nextSummaries);
      setTotalReviews(nextTotal);
    } catch (err) {
      setError(err.message || 'Unable to load live ratings right now.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isCacheFresh()) {
      return undefined;
    }

    let cancelled = false;

    fetchAllMovieSummaries()
      .then((data) => {
        if (!cancelled) {
          const nextSummaries = data?.summaries || {};
          const nextTotal = data?.totalReviews || 0;
          ratingsCache = {
            summaries: nextSummaries,
            totalReviews: nextTotal,
            fetchedAt: Date.now(),
          };
          setSummaries(nextSummaries);
          setTotalReviews(nextTotal);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Unable to load live ratings right now.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { summaries, totalReviews, isLoading, error, refreshSummaries };
}
