// trips.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const ctrl = require('../controllers/tripController');

router.get('/search', validate(schemas.searchTrips, 'query'), ctrl.searchTrips);
router.get('/driver/my-trips', protect, authorize('driver'), ctrl.getDriverTrips);
router.post('/generate', protect, authorize('driver'), ctrl.generateTripsForRoute);
router.get('/:id', ctrl.getTripById);
router.get('/:id/bookings', protect, authorize('driver'), ctrl.getTripBookings);
router.patch('/:id/status', protect, authorize('driver'), ctrl.updateTripStatus);

module.exports = router;
