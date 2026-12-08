import { apiRequest } from './api';

export function fetchAllMovieSummaries() {
  return apiRequest('/reviews/summaries');
}

export function fetchRecentReviews(limit = 6) {
  return apiRequest(`/reviews/recent?limit=${encodeURIComponent(limit)}`);
}

export function fetchMovieReviews(movieId, { page = 1, limit = 5, token } = {}) {
  return apiRequest(
    `/reviews/movie/${encodeURIComponent(movieId)}?page=${page}&limit=${limit}`,
    { token }
  );
}

export function fetchMovieSummary(movieId) {
  return apiRequest(`/reviews/movie/${encodeURIComponent(movieId)}/summary`);
}

export function fetchMyReviews(token) {
  return apiRequest('/reviews/my-reviews', { token });
}

export function createReview({ movieId, rating, reviewText }, token) {
  return apiRequest('/reviews', {
    method: 'POST',
    body: { movieId, rating, reviewText },
    token,
  });
}

export function updateReview(reviewId, { rating, reviewText }, token) {
  return apiRequest(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'PUT',
    body: { rating, reviewText },
    token,
  });
}

export function deleteReview(reviewId, token) {
  return apiRequest(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
    token,
  });
}
