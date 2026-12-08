import { useState } from 'react';
import { AlertCircle, Loader2, Star, X } from 'lucide-react';

const MAX_REVIEW_LENGTH = 1000;
const MIN_REVIEW_LENGTH = 10;

export default function ReviewForm({
  mode = 'create',
  movieTitle,
  initialRating = 0,
  initialText = '',
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
}) {
  const [rating, setRating] = useState(initialRating);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState(initialText);
  const [validationError, setValidationError] = useState('');

  const activeRating = hoveredRating || rating;
  const trimmedLength = reviewText.trim().length;
  const errorMessage = validationError || serverError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      setValidationError('Please select a rating from 1 to 10.');
      return;
    }

    const trimmed = reviewText.trim();
    if (!trimmed) {
      setValidationError('Please write your review before publishing.');
      return;
    }

    if (trimmed.length < MIN_REVIEW_LENGTH) {
      setValidationError(`Review must be at least ${MIN_REVIEW_LENGTH} characters long.`);
      return;
    }

    if (trimmed.length > MAX_REVIEW_LENGTH) {
      setValidationError(`Review cannot exceed ${MAX_REVIEW_LENGTH} characters.`);
      return;
    }

    setValidationError('');
    await onSubmit({ rating, reviewText: trimmed });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="animate-fade-in-up rounded-2xl border border-red-600/30 bg-[#111115] p-6 shadow-2xl shadow-black/50 sm:p-7"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-red-500 uppercase">
            {mode === 'edit' ? 'Edit Your Review' : 'Write a Review'}
          </p>
          <h3 className="mt-1 font-display text-xl font-bold text-white">
            {movieTitle}
          </h3>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close review form"
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/35 px-4 py-3 text-xs leading-relaxed text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Rating Selector (1 - 10) */}
      <div className="mt-6">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
            Your Rating (1–10)
          </label>
          <span className="font-mono text-sm font-bold text-white">
            {activeRating > 0 ? (
              <>
                <span className="text-red-400">{activeRating}</span>
                <span className="text-zinc-500"> / 10</span>
              </>
            ) : (
              <span className="text-xs font-normal text-zinc-500">Select score</span>
            )}
          </span>
        </div>

        <div
          className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10"
          role="radiogroup"
          aria-label="Movie rating from 1 to 10"
        >
          {Array.from({ length: 10 }, (_, idx) => idx + 1).map((score) => {
            const isSelected = rating === score;
            const isLit = activeRating >= score;
            return (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`Rate ${score} out of 10`}
                onClick={() => {
                  setRating(score);
                  if (validationError) setValidationError('');
                }}
                onMouseEnter={() => setHoveredRating(score)}
                onMouseLeave={() => setHoveredRating(0)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition-all duration-150 ${
                  isSelected
                    ? 'border-red-500 bg-red-600 text-white shadow-md shadow-red-950/60 scale-[1.03]'
                    : isLit
                      ? 'border-red-500/40 bg-red-600/20 text-white'
                      : 'border-white/10 bg-[#08080a] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <Star
                  className={`h-3.5 w-3.5 ${
                    isLit
                      ? isSelected
                        ? 'fill-white text-white'
                        : 'fill-amber-400 text-amber-400'
                      : 'text-zinc-600'
                  }`}
                />
                <span className="font-mono">{score}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Review Textarea */}
      <div className="mt-6">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="review-textarea"
            className="text-xs font-semibold tracking-wider text-zinc-300 uppercase"
          >
            Your Review
          </label>
          <span
            className={`font-mono text-xs ${
              reviewText.length > MAX_REVIEW_LENGTH
                ? 'text-red-400'
                : trimmedLength > 0 && trimmedLength < MIN_REVIEW_LENGTH
                  ? 'text-amber-400'
                  : 'text-zinc-500'
            }`}
          >
            {reviewText.length} / {MAX_REVIEW_LENGTH}
          </span>
        </div>

        <textarea
          id="review-textarea"
          rows={4}
          maxLength={MAX_REVIEW_LENGTH}
          value={reviewText}
          onChange={(e) => {
            setReviewText(e.target.value);
            if (validationError) setValidationError('');
          }}
          placeholder="Share your thoughts about this movie..."
          className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#08080a] px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-500 transition-colors focus:border-red-600/70 focus:outline-none focus:ring-1 focus:ring-red-600/50"
        />

        <p className="mt-1.5 text-[11px] text-zinc-500">
          Minimum {MIN_REVIEW_LENGTH} characters required.
        </p>
      </div>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/60 transition-all duration-200 hover:bg-red-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{mode === 'edit' ? 'Saving...' : 'Publishing...'}</span>
            </>
          ) : (
            <span>{mode === 'edit' ? 'Save Changes' : 'Publish Review'}</span>
          )}
        </button>
      </div>
    </form>
  );
}
