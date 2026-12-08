import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Film,
  Loader2,
  MessageSquare,
  MessageSquareOff,
  Pencil,
  PenSquare,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import ReviewCard from '../components/ReviewCard';
import ReviewForm from '../components/ReviewForm';
import { useAuth } from '../context/useAuth';
import { getMovieById } from '../data/movies';
import { updateCachedMovieSummary } from '../hooks/useMovieRatings';
import {
  createReview,
  deleteReview,
  fetchMovieReviews,
  updateReview,
} from '../services/reviewService';

const REVIEWS_PER_PAGE = 5;

function MovieDetailsContent({ movie }) {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, refreshUser } = useAuth();

  const [posterError, setPosterError] = useState(false);
  const [backdropError, setBackdropError] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [summary, setSummary] = useState({ averageRating: null, totalReviews: 0 });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [formMode, setFormMode] = useState(null); // null | 'create' | 'edit'
  const [editingReview, setEditingReview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const formSectionRef = useRef(null);

  const loadMoreReviews = useCallback(async () => {
    const nextPage = page + 1;
    setIsLoadingMore(true);
    setLoadError('');

    try {
      const data = await fetchMovieReviews(movie.id, {
        page: nextPage,
        limit: REVIEWS_PER_PAGE,
        token,
      });

      setReviews((prev) => [...prev, ...(data.reviews || [])]);
      setSummary(data.summary || { averageRating: null, totalReviews: 0 });
      setPage(data.pagination?.page || nextPage);
      setHasMore(Boolean(data.pagination?.hasMore));
    } catch (err) {
      setLoadError(err.message || 'Unable to load more reviews right now.');
    } finally {
      setIsLoadingMore(false);
    }
  }, [movie.id, page, token]);

  useEffect(() => {
    let cancelled = false;

    fetchMovieReviews(movie.id, {
      page: 1,
      limit: REVIEWS_PER_PAGE,
      token,
    })
      .then((data) => {
        if (!cancelled) {
          setReviews(data.reviews || []);
          setSummary(data.summary || { averageRating: null, totalReviews: 0 });
          setPage(data.pagination?.page || 1);
          setHasMore(Boolean(data.pagination?.hasMore));
          setMyReview(data.myReview || null);
          setLoadError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err.message || 'Unable to load reviews right now.');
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
  }, [movie.id, token]);

  const scrollToForm = () => {
    setTimeout(() => {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleWriteReviewClick = () => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: `/movies/${movie.id}`,
          message: 'Please log in before submitting a review.',
        },
      });
      return;
    }

    if (myReview) {
      setStatusMessage('');
      setFormError('');
      setEditingReview(myReview);
      setFormMode('edit');
      scrollToForm();
      return;
    }

    setStatusMessage('');
    setFormError('');
    setEditingReview(null);
    setFormMode('create');
    scrollToForm();
  };

  const handleEditClick = (review) => {
    setStatusMessage('');
    setFormError('');
    setEditingReview(review);
    setFormMode('edit');
    scrollToForm();
  };

  const handleFormSubmit = async ({ rating, reviewText }) => {
    setIsSubmitting(true);
    setFormError('');

    try {
      if (formMode === 'edit' && editingReview) {
        const data = await updateReview(editingReview.id, { rating, reviewText }, token);
        setReviews((prev) =>
          prev.map((item) => (item.id === data.review.id ? data.review : item))
        );
        setMyReview(data.review);
        setSummary(data.summary);
        updateCachedMovieSummary(movie.id, data.summary);
        setFormMode(null);
        setEditingReview(null);
        setStatusMessage(data.message || 'Your review has been updated.');
      } else {
        const data = await createReview(
          { movieId: movie.id, rating, reviewText },
          token
        );
        setReviews((prev) => [data.review, ...prev]);
        setMyReview(data.review);
        setSummary(data.summary);
        updateCachedMovieSummary(movie.id, data.summary);
        setFormMode(null);
        setStatusMessage(data.message || 'Your review has been published.');
        refreshUser();
      }
    } catch (err) {
      setFormError(err.message || 'Could not save your review. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete || isDeleting) return;

    setIsDeleting(true);
    try {
      const data = await deleteReview(reviewToDelete.id, token);
      setReviews((prev) => prev.filter((item) => item.id !== reviewToDelete.id));
      if (myReview?.id === reviewToDelete.id) {
        setMyReview(null);
      }
      if (editingReview?.id === reviewToDelete.id) {
        setFormMode(null);
        setEditingReview(null);
      }
      const nextSummary = data.summary || { averageRating: null, totalReviews: 0 };
      setSummary(nextSummary);
      updateCachedMovieSummary(movie.id, nextSummary);
      setStatusMessage(data.message || 'Your review has been deleted.');
      setReviewToDelete(null);
      refreshUser();
    } catch (err) {
      setLoadError(err.message || 'Unable to delete review.');
      setReviewToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasBackdrop = Boolean(movie.backdrop) && !backdropError;
  const hasAverageRating = typeof summary.averageRating === 'number' && summary.totalReviews > 0;

  return (
    <div className="animate-fade-in-up">
      {/* Atmospheric Banner & Details Header */}
      <section className="relative overflow-hidden border-b border-white/[0.07]">
        {/* Backdrop Image (Dedicated Widescreen Backdrop or Blurred Poster Fallback) */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {hasBackdrop ? (
            <img
              src={movie.backdrop}
              alt=""
              onError={() => setBackdropError(true)}
              className="h-full w-full object-cover object-center opacity-30"
            />
          ) : (
            !posterError && (
              <img
                src={movie.poster}
                alt=""
                className="h-full w-full scale-110 object-cover opacity-20 blur-3xl"
              />
            )
          )}
          <div
            className="absolute -top-32 left-1/3 h-96 w-96 rounded-full opacity-20 blur-[140px]"
            style={{ backgroundColor: movie.accentColor || '#dc2626' }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-[#08080a]/85 to-[#08080a]/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08080a]/70 via-[#08080a]/75 to-[#08080a]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {/* Breadcrumbs + Back to Explore */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm">
              <Link to="/" className="text-zinc-400 transition-colors hover:text-white">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
              <Link to="/explore" className="text-zinc-400 transition-colors hover:text-white">
                Explore
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
              <span className="max-w-[200px] truncate font-medium text-zinc-200 sm:max-w-xs">
                {movie.title}
              </span>
            </nav>

            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Explore</span>
            </Link>
          </div>

          {/* Main Grid: Poster + Info */}
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12">
            {/* Poster */}
            <div className="mx-auto w-full max-w-[280px] sm:max-w-xs md:col-span-4 md:max-w-none lg:col-span-3">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111115] shadow-2xl shadow-black/80">
                {!posterError ? (
                  <img
                    src={movie.poster}
                    alt={`${movie.title} poster`}
                    onError={() => setPosterError(true)}
                    className="aspect-[2/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full flex-col items-center justify-center bg-zinc-900 p-6 text-center">
                    <Film className="h-12 w-12 text-red-500/70" />
                    <span className="mt-3 font-display text-lg font-bold text-white">
                      {movie.title}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Movie Metadata & Synopsis */}
            <div className="flex flex-col justify-center md:col-span-8 lg:col-span-9">
              {/* Genres */}
              <div className="flex flex-wrap items-center gap-2">
                {movie.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-zinc-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {movie.title}
              </h1>

              {movie.tagline && (
                <p className="mt-2.5 text-base italic text-zinc-400">“{movie.tagline}”</p>
              )}

              {/* Key Metadata Strip */}
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-zinc-300">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-red-500" />
                  <span className="font-mono">{movie.year}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-red-500" />
                  <span className="font-mono">{movie.runtime}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-red-500" />
                  <span>
                    Directed by <strong className="font-semibold text-white">{movie.director}</strong>
                  </span>
                </div>
              </div>

              {/* Rating & Review Count Panel */}
              <div className="mt-7 flex flex-wrap items-center gap-4 sm:gap-5">
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111115]/90 px-4 py-3 backdrop-blur-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400/10">
                    <Star
                      className={`h-5 w-5 ${
                        hasAverageRating ? 'fill-amber-400 text-amber-400' : 'text-zinc-500'
                      }`}
                    />
                  </div>
                  <div>
                    {hasAverageRating ? (
                      <div className="flex items-baseline gap-1">
                        <span className="font-mono text-2xl font-bold text-white">
                          {summary.averageRating.toFixed(1)}
                        </span>
                        <span className="font-mono text-xs text-zinc-400">/10</span>
                      </div>
                    ) : (
                      <p className="font-display text-base font-bold text-zinc-200">
                        Not Rated Yet
                      </p>
                    )}
                    <p className="text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
                      Average Rating
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111115]/90 px-4 py-3 backdrop-blur-md">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600/15">
                    <MessageSquare className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <span className="font-mono text-2xl font-bold text-white">
                      {summary.totalReviews}
                    </span>
                    <p className="text-[11px] font-medium tracking-wide text-zinc-400 uppercase">
                      Total {summary.totalReviews === 1 ? 'Review' : 'Reviews'}
                    </p>
                  </div>
                </div>

                {/* Write a Review OR Already Reviewed Banner */}
                {!isAuthenticated || !myReview ? (
                  <button
                    type="button"
                    onClick={handleWriteReviewClick}
                    className="inline-flex items-center gap-2.5 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-950/60 transition-all duration-200 hover:bg-red-500 active:scale-[0.98]"
                  >
                    <PenSquare className="h-4 w-4" />
                    <span>Write a Review</span>
                  </button>
                ) : null}
              </div>

              {/* Already Reviewed Callout */}
              {isAuthenticated && myReview && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-600/30 bg-red-950/20 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      You&apos;ve already reviewed this movie.
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Your rating: <span className="font-mono font-semibold text-amber-400">{myReview.rating}/10</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleEditClick(myReview)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12]"
                    >
                      <Pencil className="h-3.5 w-3.5 text-red-400" />
                      <span>Edit Your Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewToDelete(myReview)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-600/15 px-3.5 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-red-600/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete Your Review</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Synopsis */}
              <div className="mt-7">
                <h2 className="text-xs font-semibold tracking-[0.2em] text-zinc-400 uppercase">
                  Synopsis
                </h2>
                <p className="mt-2.5 max-w-3xl text-base leading-relaxed text-zinc-300">
                  {movie.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Review Form & Reviews Section */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Status Message */}
        {statusMessage && (
          <div
            role="status"
            className="mb-8 flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200"
          >
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Inline Create / Edit Review Form */}
        {formMode && (
          <div ref={formSectionRef} className="mb-10">
            <ReviewForm
              key={formMode === 'edit' && editingReview ? `edit-${editingReview.id}` : 'create'}
              mode={formMode}
              movieTitle={movie.title}
              initialRating={formMode === 'edit' && editingReview ? editingReview.rating : 0}
              initialText={formMode === 'edit' && editingReview ? editingReview.reviewText : ''}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setFormMode(null);
                setEditingReview(null);
                setFormError('');
              }}
              isSubmitting={isSubmitting}
              serverError={formError}
            />
          </div>
        )}

        {/* Reviews Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
              Audience Perspectives
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Reviews for {movie.title} ({summary.totalReviews})
            </h2>
          </div>

          {!isAuthenticated || !myReview ? (
            <button
              type="button"
              onClick={handleWriteReviewClick}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-red-500/40 hover:bg-red-600/15 hover:text-white sm:self-auto"
            >
              <PenSquare className="h-3.5 w-3.5 text-red-500" />
              <span>Write a Review</span>
            </button>
          ) : null}
        </div>

        {/* Load Error */}
        {loadError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-400" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Reviews List / Loading / Empty State */}
        {isLoadingReviews ? (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-xl border border-white/[0.06] bg-[#111115]"
              />
            ))}
          </div>
        ) : reviews.length > 0 ? (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {reviews.map((review) => {
                const isOwner = Boolean(isAuthenticated && user?.id === review.userId);
                return (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    showMovieTitle={false}
                    isOwner={isOwner}
                    onEdit={handleEditClick}
                    onDelete={(rev) => setReviewToDelete(rev)}
                  />
                );
              })}
            </div>

            {hasMore && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={loadMoreReviews}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-red-500/40 hover:bg-red-600/15 hover:text-white disabled:opacity-60"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading More...</span>
                    </>
                  ) : (
                    <span>Load More Reviews</span>
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111115]/60 px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-400">
              <MessageSquareOff className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-white">
              Be the first to review this movie!
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">
              Share your rating out of 10 and let other film lovers know what stood out to you.
            </p>
            <button
              type="button"
              onClick={handleWriteReviewClick}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              <PenSquare className="h-3.5 w-3.5" />
              <span>Write a Review</span>
            </button>
          </div>
        )}
      </section>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(reviewToDelete)}
        title="Delete Review"
        message="Are you sure you want to delete this review?"
        confirmLabel="Delete Review"
        isProcessing={isDeleting}
        onCancel={() => setReviewToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function MovieDetailsPage() {
  const { id } = useParams();
  const movie = getMovieById(id);

  if (!movie) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <Film className="h-12 w-12 text-red-500/80" />
        <h1 className="mt-4 font-display text-2xl font-bold text-white">Movie not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          We couldn’t find the title you’re looking for in the PADAM catalog.
        </p>
        <Link
          to="/explore"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Explore</span>
        </Link>
      </div>
    );
  }

  return <MovieDetailsContent key={id} movie={movie} />;
}
