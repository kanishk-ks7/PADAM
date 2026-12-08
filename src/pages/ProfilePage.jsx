import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Film,
  LogOut,
  Mail,
  MessageSquare,
  MessageSquareOff,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getMovieById } from '../data/movies';
import { fetchMyReviews } from '../services/reviewService';

function formatDate(value) {
  if (!value) return 'Recently';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ProfilePage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [myReviews, setMyReviews] = useState([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState('');

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    fetchMyReviews(token)
      .then((data) => {
        if (!cancelled) {
          setMyReviews(data?.reviews || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setReviewsError(err.message || 'Unable to load your reviews.');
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
  }, [token]);

  if (!user) {
    return null;
  }

  const initials = user.username
    .split(/[\s_.-]+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently joined';

  const totalReviewsWritten = isLoadingReviews
    ? (user.reviewCount ?? 0)
    : myReviews.length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="animate-fade-in-up mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-white/[0.07] pb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
          Member Account
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Your Profile
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Manage your PADAM cinema identity and revisit every film you&apos;ve rated and reviewed.
        </p>
      </div>

      {/* Profile Card */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#111115] shadow-2xl shadow-black/60">
        {/* Top Banner */}
        <div className="relative border-b border-white/[0.07] bg-gradient-to-r from-red-950/35 via-[#15151b] to-[#111115] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-red-600/40 bg-red-600/20 font-display text-xl font-extrabold text-red-400 shadow-lg shadow-red-950/40">
                {initials}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-2xl font-bold text-white">{user.username}</h2>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Verified Member</span>
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400">{user.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-red-500/40 hover:bg-red-600/15 hover:text-white"
            >
              <LogOut className="h-4 w-4 text-red-400" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Account Details Grid */}
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8">
          <div className="rounded-xl border border-white/[0.07] bg-[#0a0a0d] p-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <User className="h-4 w-4 text-red-500" />
              <span>Username</span>
            </div>
            <p className="mt-2 font-display text-lg font-semibold text-white">{user.username}</p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#0a0a0d] p-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <Mail className="h-4 w-4 text-red-500" />
              <span>Email Address</span>
            </div>
            <p className="mt-2 break-all text-base font-medium text-zinc-100">{user.email}</p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#0a0a0d] p-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <Calendar className="h-4 w-4 text-red-500" />
              <span>Member Since</span>
            </div>
            <p className="mt-2 text-base font-medium text-zinc-100">{formattedDate}</p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#0a0a0d] p-4">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <MessageSquare className="h-4 w-4 text-red-500" />
              <span>Reviews Written</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white">
                {totalReviewsWritten}
              </span>
              <span className="text-xs text-zinc-500">
                {totalReviewsWritten === 1 ? 'Published review' : 'Published reviews'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User's Reviewed Movies Section */}
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-red-500 uppercase">
              Your Activity
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Movies You&apos;ve Reviewed ({totalReviewsWritten})
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-white"
          >
            <span>Explore more films</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {reviewsError && (
          <div
            role="alert"
            className="mt-6 flex items-center gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-sm text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{reviewsError}</span>
          </div>
        )}

        {isLoadingReviews ? (
          <div className="mt-6 space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-xl border border-white/[0.06] bg-[#111115]"
              />
            ))}
          </div>
        ) : myReviews.length > 0 ? (
          <div className="mt-6 space-y-4">
            {myReviews.map((review) => {
              const movie = getMovieById(review.movieId);
              const previewText =
                review.reviewText.length > 150
                  ? `${review.reviewText.slice(0, 150).trimEnd()}…`
                  : review.reviewText;

              return (
                <Link
                  key={review.id}
                  to={`/movies/${review.movieId}`}
                  className="group flex flex-col gap-4 rounded-xl border border-white/[0.07] bg-[#111115] p-4 transition-all duration-200 hover:border-red-600/40 hover:bg-[#15151b] sm:flex-row sm:items-center"
                >
                  {/* Poster Thumb */}
                  <div className="h-24 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-zinc-900">
                    {movie?.poster ? (
                      <img
                        src={movie.poster}
                        alt={`${review.movieTitle} poster`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Film className="h-5 w-5 text-red-500/70" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-white transition-colors group-hover:text-red-400">
                        {review.movieTitle}
                        {movie?.year ? (
                          <span className="ml-2 font-mono text-xs font-normal text-zinc-500">
                            ({movie.year})
                          </span>
                        ) : null}
                      </h3>

                      <div className="flex items-center gap-1 rounded-full border border-red-600/30 bg-red-600/10 px-2.5 py-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-mono text-xs font-semibold text-white">
                          {Number(review.rating).toFixed(1)}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-400">/10</span>
                      </div>
                    </div>

                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                      “{previewText}”
                    </p>

                    <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3 w-3" />
                        <span>Reviewed on {formatDate(review.createdAt)}</span>
                      </span>
                      <span className="font-semibold text-red-400 group-hover:text-red-300">
                        View &amp; Manage →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#111115]/60 px-6 py-12 text-center">
            <MessageSquareOff className="h-8 w-8 text-zinc-500" />
            <h3 className="mt-3 font-display text-lg font-semibold text-white">
              You haven&apos;t reviewed any movies yet
            </h3>
            <p className="mt-1 max-w-md text-sm text-zinc-400">
              Browse the PADAM catalog and share your thoughts on any film you&apos;ve watched.
            </p>
            <Link
              to="/explore"
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            >
              Explore Movies
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
