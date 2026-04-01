const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

// Get public user profile
router.get('/:id/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name avatar role averageRating totalRatings driverProfile.totalTripsCompleted riderProfile.totalRides createdAt');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) { next(err); }
});

// Get driver stats
router.get('/driver/:id/stats', async (req, res, next) => {
  try {
    const completedTrips = await Trip.countDocuments({ driverId: req.params.id, status: 'completed' });
    const totalPassengers = await Booking.aggregate([
      { $match: { driverId: require('mongoose').Types.ObjectId(req.params.id), status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$seatsBooked' } } }
    ]);
    res.json({ completedTrips, totalPassengers: totalPassengers[0]?.total || 0 });
  } catch (err) { next(err); }
});

// Rider earnings history
router.get('/me/spending', protect, async (req, res, next) => {
  try {
    const result = await Booking.aggregate([
      { $match: { riderId: req.user._id, 'payment.status': 'paid' } },
      { $group: { _id: { $month: '$createdAt' }, total: { $sum: '$pricing.totalAmount' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } }
    ]);
    res.json({ spending: result });
  } catch (err) { next(err); }
});

module.exports = router;
