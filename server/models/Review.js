const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
    },
    // Who wrote it
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewerRole: {
      type: String,
      enum: ['rider', 'driver'],
      required: true,
    },
    // Who is reviewed
    revieweeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Scores
    overallScore: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    // Sub-scores (rider reviewing driver)
    subScores: {
      punctuality: { type: Number, min: 1, max: 5 },
      cleanliness: { type: Number, min: 1, max: 5 },
      drivingSkill: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
    },
    comment: {
      type: String,
      maxlength: 500,
      trim: true,
    },
    // Moderation
    isApproved: {
      type: Boolean,
      default: true,
    },
    isReported: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// One review per booking per role
reviewSchema.index({ bookingId: 1, reviewerRole: 1 }, { unique: true });
reviewSchema.index({ revieweeId: 1 });

module.exports = mongoose.model('Review', reviewSchema);
