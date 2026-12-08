import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronDown, ChevronUp, Pencil, Star, Trash2 } from 'lucide-react';

const REVIEW_PREVIEW_LIMIT = 165;

function formatReviewDate(dateValue) {
  if (!dateValue) return '';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateValue);
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export default function ReviewCard({
  review,
  showMovieTitle = true,
  isOwner = false,
  onEdit,
  onDelete,
}) {
  const [expanded, setExpanded] = useState(false);

  const reviewBody = review.reviewText ?? review.comment ?? '';
  const displayDate = review.createdAt ? formatReviewDate(review.createdAt) : review.date;
  const isEdited =
    Boolean(review.createdAt && review.updatedAt) &&
    new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 2000;

  const initials = (review.username || 'U')
    .split(/[\s_.-]+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isLong = reviewBody.length > REVIEW_PREVIEW_LIMIT;
  const displayedText =
    isLong && !expanded
      ? `${reviewBody.slice(0, REVIEW_PREVIEW_LIMIT).trimEnd()}…`
      : reviewBody;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#111115] p-5 transition-all duration-300 hover:border-white/15 hover:bg-[#15151b]">
      <div>
        {/* Header: User + Rating */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-red-600/30 bg-red-600/15 font-display text-xs font-bold text-red-400">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-zinc-100">{review.username}</p>
                {isOwner && (
                  <span className="rounded-full border border-red-600/35 bg-red-600/10 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                    You
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <Calendar className="h-3 w-3" />
                <span>{displayDate}</span>
                {isEdited && <span className="text-zinc-600">(edited)</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-red-600/30 bg-red-600/10 px-2.5 py-1">
            <Star className="h-3.5 w-3.5 fill-red-500 text-red-500" />
            <span className="font-mono text-xs font-semibold text-white">
              {Number(review.rating).toFixed(1)}
            </span>
            <span className="font-mono text-[10px] text-zinc-400">/10</span>
          </div>
        </div>

        {/* Movie Title Link */}
        {showMovieTitle && review.movieTitle && (
          <div className="mt-4">
            <Link
              to={`/movies/${review.movieId}`}
              className="inline-flex items-center text-xs font-semibold tracking-wide text-red-400 uppercase transition-colors hover:text-red-300"
            >
              {review.movieTitle} →
            </Link>
          </div>
        )}

        {/* Review Text */}
        <p className="mt-3 text-sm leading-relaxed text-zinc-300">“{displayedText}”</p>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-red-400 transition-colors hover:text-red-300 focus:outline-none"
          >
            <span>{expanded ? 'Show Less' : 'Read More'}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Owner Actions */}
      {isOwner && (onEdit || onDelete) && (
        <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/[0.06] pt-3">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(review)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5 text-zinc-400" />
              <span>Edit</span>
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(review)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/25 bg-red-600/10 px-3 py-1.5 text-xs font-medium text-red-300 transition-colors hover:border-red-500/50 hover:bg-red-600/20 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
