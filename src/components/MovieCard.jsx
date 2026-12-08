import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Film, Star } from 'lucide-react';

export default function MovieCard({ movie, rank }) {
  const [imgError, setImgError] = useState(false);

  const hasLiveRating = typeof movie.averageRating === 'number' && movie.totalReviews > 0;
  const displayRating = hasLiveRating ? movie.averageRating : null;

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-white/[0.07] bg-[#111115] transition-all duration-300 hover:-translate-y-1.5 hover:border-red-600/45 hover:shadow-[0_14px_34px_-12px_rgba(220,38,38,0.3)] focus:outline-none focus:ring-2 focus:ring-red-600/60"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-900">
        {!imgError ? (
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-zinc-900 via-[#151014] to-black p-4 text-center">
            <Film className="mb-3 h-10 w-10 text-red-600/70" />
            <span className="font-display text-sm font-bold text-zinc-200">{movie.title}</span>
            <span className="mt-1 font-mono text-xs text-zinc-500">{movie.year}</span>
          </div>
        )}

        {/* Cinematic Gradient Overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111115] via-transparent to-black/30 opacity-80 transition-opacity duration-300 group-hover:opacity-90" />

        {/* Optional Top Rated Rank Badge */}
        {typeof rank === 'number' && (
          <div className="absolute top-3 left-3 flex h-7 min-w-[28px] items-center justify-center rounded-md border border-red-500/40 bg-red-600/90 px-2 font-mono text-xs font-bold text-white shadow-lg">
            #{rank}
          </div>
        )}

        {/* Rating Pill */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full border border-white/10 bg-[#08080a]/85 px-2.5 py-1 backdrop-blur-md">
          {displayRating !== null ? (
            <>
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="font-mono text-xs font-semibold text-white">
                {displayRating.toFixed(1)}
              </span>
              <span className="font-mono text-[10px] text-zinc-400">/10</span>
            </>
          ) : (
            <span className="text-[10px] font-medium tracking-tight text-zinc-300">
              Not Rated Yet
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <h3 className="line-clamp-1 font-display text-base font-semibold text-zinc-100 transition-colors duration-200 group-hover:text-red-400">
            {movie.title}
          </h3>
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-zinc-400">
            <span className="truncate text-zinc-400">{movie.genres.slice(0, 2).join(' · ')}</span>
            <span className="shrink-0 font-mono text-zinc-500">{movie.year}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
