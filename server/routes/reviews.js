const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Route = require('../models/Route');

// Submit review
router.post('/', protect, validate(schemas.createReview), async (req, res, next) => {
  try {
    const { bookingId, overallScore, subScores, comment } = req.body;
    const booking = await Booking.findById(bookingId).populate('tripId routeId');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (!['completed'].includes(booking.status)) return res.status(400).json({ error: 'Can only review completed bookings' });

    const isRider = booking.riderId.toString() === req.user._id.toString();
    const isDriver = booking.driverId.toString() === req.user._id.toString();
    if (!isRider && !isDriver) return res.status(403).json({ error: 'Not authorized' });

    const reviewerRole = isRider ? 'rider' : 'driver';
    const revieweeId = isRider ? booking.driverId : booking.riderId;

    const existing = await Review.findOne({ bookingId, reviewerRole });
    if (existing) return res.status(409).json({ error: 'You already reviewed this booking' });

    const review = await Review.create({
      bookingId, tripId: booking.tripId._id, routeId: booking.routeId._id,
      reviewerId: req.user._id, reviewerRole, revieweeId,
      overallScore, subScores, comment,
    });

    // Update reviewee rating
    await User.findById(revieweeId).then(u => u && u.updateRating(overallScore));

    // Update route stats if rider reviewed driver
    if (isRider && booking.routeId) {
      const routeDoc = await Route.findById(booking.routeId._id);
      if (routeDoc) {
        const total = routeDoc.stats.averageRating * routeDoc.stats.totalRatings + overallScore;
        routeDoc.stats.totalRatings += 1;
        routeDoc.stats.averageRating = parseFloat((total / routeDoc.stats.totalRatings).toFixed(2));
        await routeDoc.save();
      }
    }

    // Save rating on booking
    if (isRider) {
      booking.riderRating = { score: overallScore, comment, givenAt: new Date() };
    } else {
      booking.driverRating = { score: overallScore, comment, givenAt: new Date() };
    }
    await booking.save();

    res.status(201).json({ message: 'Review submitted', review });
  } catch (err) { next(err); }
});

// Get reviews for a user
router.get('/user/:userId', async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const reviews = await Review.find({ revieweeId: req.params.userId, isApproved: true })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Review.countDocuments({ revieweeId: req.params.userId, isApproved: true });
    res.json({ reviews, total });
  } catch (err) { next(err); }
});

// Get reviews for a route
router.get('/route/:routeId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ routeId: req.params.routeId, reviewerRole: 'rider', isApproved: true })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 }).limit(20);
    res.json({ reviews });
  } catch (err) { next(err); }
});

module.exports = router;
