import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getAllMovieSummaries,
  getMovieReviews,
  getMovieSummary,
  getMyReviews,
  getRecentReviews,
  updateReview,
} from '../controllers/reviewController.js';
import { optionalProtect, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/summaries', getAllMovieSummaries);
router.get('/recent', getRecentReviews);
router.get('/my-reviews', protect, getMyReviews);
router.get('/movie/:movieId/summary', getMovieSummary);
router.get('/movie/:movieId', optionalProtect, getMovieReviews);

router.post('/', protect, createReview);
router.put('/:reviewId', protect, updateReview);
router.delete('/:reviewId', protect, deleteReview);

export default router;
