const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const Vehicle = require('../models/Vehicle');

// Create vehicle
router.post('/', protect, authorize('driver'), validate(schemas.createVehicle), async (req, res, next) => {
  try {
    const existing = await Vehicle.findOne({ driverId: req.user._id, isActive: true });
    if (existing) {
      return res.status(400).json({ error: 'You already have an active vehicle. Update or deactivate it first.' });
    }
    const vehicle = await Vehicle.create({ ...req.body, driverId: req.user._id });
    res.status(201).json({ message: 'Vehicle registered. Pending admin verification.', vehicle });
  } catch (err) { next(err); }
});

// Get my vehicles
router.get('/my', protect, authorize('driver'), async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ driverId: req.user._id });
    res.json({ vehicles });
  } catch (err) { next(err); }
});

// Get single vehicle
router.get('/:id', protect, async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate('driverId', 'name averageRating');
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ vehicle });
  } catch (err) { next(err); }
});

// Update vehicle
router.put('/:id', protect, authorize('driver'), async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findOne({ _id: req.params.id, driverId: req.user._id });
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    if (vehicle.isVerified) return res.status(400).json({ error: 'Cannot edit a verified vehicle. Contact support.' });
    const allowed = ['make', 'model', 'year', 'color', 'amenities', 'photos', 'seatLayout'];
    allowed.forEach(f => { if (req.body[f] !== undefined) vehicle[f] = req.body[f]; });
    await vehicle.save();
    res.json({ message: 'Vehicle updated', vehicle });
  } catch (err) { next(err); }
});

module.exports = router;
