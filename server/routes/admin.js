const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Route = require('../models/Route');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

const adminOnly = [protect, authorize('admin')];

// Dashboard stats
router.get('/stats', ...adminOnly, async (req, res, next) => {
  try {
    const [users, drivers, riders, vehicles, routes, bookings, trips, revenue] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'driver' }),
      User.countDocuments({ role: 'rider' }),
      Vehicle.countDocuments({ isVerified: true }),
      Route.countDocuments({ isApproved: true }),
      Booking.countDocuments({ status: 'confirmed' }),
      Trip.countDocuments({ status: 'completed' }),
      Booking.aggregate([{ $match: { 'payment.status': 'paid' } }, { $group: { _id: null, total: { $sum: '$pricing.totalAmount' } } }]),
    ]);
    res.json({ users, drivers, riders, vehicles, routes, bookings, trips, revenue: revenue[0]?.total || 0 });
  } catch (err) { next(err); }
});

// List all users
router.get('/users', ...adminOnly, async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    const users = await User.find(query).select('-password -refreshTokens').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    const total = await User.countDocuments(query);
    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// Toggle user active/inactive
router.patch('/users/:id/toggle', ...adminOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot deactivate admin' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) { next(err); }
});

// Pending vehicle verifications
router.get('/vehicles/pending', ...adminOnly, async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ isVerified: false, isActive: true }).populate('driverId', 'name email phone');
    res.json({ vehicles });
  } catch (err) { next(err); }
});

// Verify / reject vehicle
router.patch('/vehicles/:id/verify', ...adminOnly, async (req, res, next) => {
  try {
    const { approved, rejectionReason } = req.body;
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    vehicle.isVerified = approved;
    vehicle.verifiedAt = approved ? new Date() : undefined;
    vehicle.verifiedBy = req.user._id;
    if (!approved) vehicle.rejectionReason = rejectionReason;
    await vehicle.save();
    res.json({ message: `Vehicle ${approved ? 'verified' : 'rejected'}`, vehicle });
  } catch (err) { next(err); }
});

// Pending route approvals
router.get('/routes/pending', ...adminOnly, async (req, res, next) => {
  try {
    const routes = await Route.find({ isApproved: false, isActive: true }).populate('driverId', 'name email').populate('vehicleId', 'make model licensePlate');
    res.json({ routes });
  } catch (err) { next(err); }
});

// Approve / reject route
router.patch('/routes/:id/approve', ...adminOnly, async (req, res, next) => {
  try {
    const { approved } = req.body;
    const route = await Route.findById(req.params.id);
    if (!route) return res.status(404).json({ error: 'Route not found' });
    route.isApproved = approved;
    if (!approved) route.isActive = false;
    await route.save();
    res.json({ message: `Route ${approved ? 'approved' : 'rejected'}`, route });
  } catch (err) { next(err); }
});

// All bookings
router.get('/bookings', ...adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = status ? { status } : {};
    const bookings = await Booking.find(query)
      .populate('riderId', 'name email').populate('driverId', 'name email')
      .populate('routeId', 'title').sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Booking.countDocuments(query);
    res.json({ bookings, total });
  } catch (err) { next(err); }
});

// Monthly revenue analytics
router.get('/analytics/revenue', ...adminOnly, async (req, res, next) => {
  try {
    const monthly = await Booking.aggregate([
      { $match: { 'payment.status': 'paid' } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, revenue: { $sum: '$pricing.totalAmount' }, bookings: { $sum: 1 }, seats: { $sum: '$seatsBooked' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }, { $limit: 12 }
    ]);
    res.json({ monthly });
  } catch (err) { next(err); }
});

module.exports = router;
