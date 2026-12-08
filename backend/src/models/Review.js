import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true,
    },
    movieId: {
      type: String,
      required: [true, 'Movie ID is required.'],
      trim: true,
      index: true,
    },
    username: {
      type: String,
      required: [true, 'Username is required.'],
      trim: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required.'],
      min: [1, 'Rating must be between 1 and 10.'],
      max: [10, 'Rating must be between 1 and 10.'],
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be a whole number between 1 and 10.',
      },
    },
    reviewText: {
      type: String,
      required: [true, 'Review text is required.'],
      trim: true,
      minlength: [10, 'Review must be at least 10 characters long.'],
      maxlength: [1000, 'Review cannot exceed 1000 characters.'],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.userId = ret.userId.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Enforce one review per user per movie at the database level
reviewSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const Review = mongoose.model('Review', reviewSchema);

export default Review;
