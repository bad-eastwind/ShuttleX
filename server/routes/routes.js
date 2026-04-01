const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const Route = require('../models/Route');
const Vehicle = require('../models/Vehicle');

// Create route
router.post('/', protect, authorize('driver'), validate(schemas.createRoute), async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.body.vehicleId, driverId: req.user._id, isVerified: true });
    if (!vehicle) return res.status(403).json({ error: 'Vehicle not found or not verified. Get your vehicle verified first.', code: 'VEHICLE_NOT_VERIFIED' });
    const route = await Route.create({ ...req.body, driverId: req.user._id });
    res.status(201).json({ message: 'Route created. Pending admin approval.', route });
  } catch (err) { next(err); }
});

// Get all public approved routes
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { isActive: true, isApproved: true };
    if (search) query.title = { $regex: search, $options: 'i' };
    const routes = await Route.find(query)
      .populate('driverId', 'name averageRating avatar')
      .populate('vehicleId', 'type make model amenities totalSeats')
      .sort({ 'stats.totalTrips': -1 })
      .skip((page - 1) * limit).limit(parseInt(limit));
    const total = await Route.countDocuments(query);
    res.json({ routes, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// Get driver's own routes
router.get('/my', protect, authorize('driver'), async (req, res, next) => {
  try {
    const routes = await Route.find({ driverId: req.user._id })
      .populate('vehicleId', 'type make model totalSeats licensePlate')
      .sort({ createdAt: -1 });
    res.json({ routes });
  } catch (err) { next(err); }
});

// Get single route
router.get('/:id', async (req, res, next) => {
  try {
    const route = await Route.findById(req.params.id)
      .populate('driverId', 'name averageRating totalRatings avatar phone driverProfile')
      .populate('vehicleId');
    if (!route) return res.status(404).json({ error: 'Route not found' });
    res.json({ route });
  } catch (err) { next(err); }
});

// Update route
router.put('/:id', protect, authorize('driver'), async (req, res, next) => {
  try {
    const route = await Route.findOne({ _id: req.params.id, driverId: req.user._id });
    if (!route) return res.status(404).json({ error: 'Route not found' });
    const allowed = ['title', 'schedules', 'pricing', 'settings', 'isActive'];
    allowed.forEach(f => { if (req.body[f] !== undefined) route[f] = req.body[f]; });
    route.isApproved = false; // Re-approval needed after edits
    await route.save();
    res.json({ message: 'Route updated. Re-submitted for approval.', route });
  } catch (err) { next(err); }
});

// Toggle route active status
router.patch('/:id/toggle', protect, authorize('driver'), async (req, res, next) => {
  try {
    const route = await Route.findOne({ _id: req.params.id, driverId: req.user._id });
    if (!route) return res.status(404).json({ error: 'Route not found' });
    route.isActive = !route.isActive;
    await route.save();
    res.json({ message: `Route ${route.isActive ? 'activated' : 'deactivated'}`, isActive: route.isActive });
  } catch (err) { next(err); }
});

module.exports = router;
