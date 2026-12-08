import mongoose from 'mongoose';
import { MOVIE_TITLE_BY_ID, VALID_MOVIE_IDS } from '../data/validMovies.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

function sanitizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function parseRating(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 10) {
    return null;
  }
  return num;
}

function formatReview(review) {
  return {
    id: review._id.toString(),
    userId: review.userId.toString(),
    movieId: review.movieId,
    movieTitle: MOVIE_TITLE_BY_ID[review.movieId] || review.movieId,
    username: review.username,
    rating: review.rating,
    reviewText: review.reviewText,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

async function computeMovieSummary(movieId) {
  const stats = await Review.aggregate([
    { $match: { movieId } },
    {
      $group: {
        _id: '$movieId',
        totalReviews: { $sum: 1 },
        sumRatings: { $sum: '$rating' },
      },
    },
  ]);

  if (!stats.length) {
    return {
      movieId,
      averageRating: null,
      totalReviews: 0,
    };
  }

  const { totalReviews, sumRatings } = stats[0];
  const averageRating = Number((sumRatings / totalReviews).toFixed(1));

  return {
    movieId,
    averageRating,
    totalReviews,
  };
}

async function syncUserReviewCount(userId) {
  const count = await Review.countDocuments({ userId });
  await User.findByIdAndUpdate(userId, { reviewCount: count });
  return count;
}

export async function createReview(req, res, next) {
  try {
    const movieId = sanitizeString(req.body?.movieId);
    const rating = parseRating(req.body?.rating);
    const reviewText = sanitizeString(req.body?.reviewText);

    if (!movieId || !VALID_MOVIE_IDS.has(movieId)) {
      return res.status(400).json({
        message: 'Invalid movie ID.',
      });
    }

    if (rating === null) {
      return res.status(400).json({
        message: 'Rating must be a whole number between 1 and 10.',
      });
    }

    if (!reviewText) {
      return res.status(400).json({
        message: 'Review text cannot be empty.',
      });
    }

    if (reviewText.length < 10) {
      return res.status(400).json({
        message: 'Review must be at least 10 characters long.',
      });
    }

    if (reviewText.length > 1000) {
      return res.status(400).json({
        message: 'Review cannot exceed 1000 characters.',
      });
    }

    const existing = await Review.findOne({
      userId: req.user._id,
      movieId,
    });

    if (existing) {
      return res.status(409).json({
        message: "You've already reviewed this movie.",
      });
    }

    const review = await Review.create({
      userId: req.user._id,
      movieId,
      username: req.user.username,
      rating,
      reviewText,
    });

    await syncUserReviewCount(req.user._id);
    const summary = await computeMovieSummary(movieId);

    return res.status(201).json({
      message: 'Your review has been published.',
      review: formatReview(review),
      summary,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You've already reviewed this movie.",
      });
    }

    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid review data.';
      return res.status(400).json({ message: firstError });
    }

    next(error);
  }
}

export async function getMovieReviews(req, res, next) {
  try {
    const movieId = sanitizeString(req.params.movieId);
    if (!movieId || !VALID_MOVIE_IDS.has(movieId)) {
      return res.status(404).json({
        message: 'Movie not found.',
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limitParam = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 50) : 5;
    const skip = (page - 1) * limit;

    const [reviews, summary, myReviewDoc] = await Promise.all([
      Review.find({ movieId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      computeMovieSummary(movieId),
      req.user ? Review.findOne({ movieId, userId: req.user._id }) : Promise.resolve(null),
    ]);

    const totalPages = Math.ceil(summary.totalReviews / limit);

    return res.status(200).json({
      reviews: reviews.map(formatReview),
      myReview: myReviewDoc ? formatReview(myReviewDoc) : null,
      summary,
      pagination: {
        page,
        limit,
        totalReviews: summary.totalReviews,
        totalPages,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getMovieSummary(req, res, next) {
  try {
    const movieId = sanitizeString(req.params.movieId);
    if (!movieId || !VALID_MOVIE_IDS.has(movieId)) {
      return res.status(404).json({
        message: 'Movie not found.',
      });
    }

    const summary = await computeMovieSummary(movieId);
    return res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}

export async function getAllMovieSummaries(_req, res, next) {
  try {
    const stats = await Review.aggregate([
      {
        $group: {
          _id: '$movieId',
          totalReviews: { $sum: 1 },
          sumRatings: { $sum: '$rating' },
        },
      },
    ]);

    const summaries = {};
    for (const item of stats) {
      summaries[item._id] = {
        movieId: item._id,
        totalReviews: item.totalReviews,
        averageRating: Number((item.sumRatings / item.totalReviews).toFixed(1)),
      };
    }

    const totalReviewsAll = stats.reduce((acc, item) => acc + item.totalReviews, 0);

    return res.status(200).json({
      summaries,
      totalReviews: totalReviewsAll,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecentReviews(req, res, next) {
  try {
    const limitParam = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 20) : 6;

    const reviews = await Review.find({})
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.status(200).json({
      reviews: reviews.map(formatReview),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyReviews(req, res, next) {
  try {
    const reviews = await Review.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({
      reviews: reviews.map(formatReview),
      totalReviews: reviews.length,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateReview(req, res, next) {
  try {
    const { reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    if (review.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not authorized to edit this review.',
      });
    }

    const rating = parseRating(req.body?.rating);
    const reviewText = sanitizeString(req.body?.reviewText);

    if (rating === null) {
      return res.status(400).json({
        message: 'Rating must be a whole number between 1 and 10.',
      });
    }

    if (!reviewText) {
      return res.status(400).json({
        message: 'Review text cannot be empty.',
      });
    }

    if (reviewText.length < 10) {
      return res.status(400).json({
        message: 'Review must be at least 10 characters long.',
      });
    }

    if (reviewText.length > 1000) {
      return res.status(400).json({
        message: 'Review cannot exceed 1000 characters.',
      });
    }

    review.rating = rating;
    review.reviewText = reviewText;
    await review.save();

    const summary = await computeMovieSummary(review.movieId);

    return res.status(200).json({
      message: 'Your review has been updated.',
      review: formatReview(review),
      summary,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0]?.message || 'Invalid review data.';
      return res.status(400).json({ message: firstError });
    }
    next(error);
  }
}

export async function deleteReview(req, res, next) {
  try {
    const { reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({
        message: 'Review not found.',
      });
    }

    if (review.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: 'You are not authorized to delete this review.',
      });
    }

    const { movieId } = review;
    await review.deleteOne();

    await syncUserReviewCount(req.user._id);
    const summary = await computeMovieSummary(movieId);

    return res.status(200).json({
      message: 'Your review has been deleted.',
      movieId,
      summary,
    });
  } catch (error) {
    next(error);
  }
}
