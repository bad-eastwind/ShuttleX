const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validate');
const ctrl = require('../controllers/bookingController');

router.post('/', protect, authorize('rider'), validate(schemas.createBooking), ctrl.createBooking);
router.get('/my-bookings', protect, ctrl.getMyBookings);
router.get('/:id', protect, ctrl.getBookingById);
router.post('/:id/confirm-payment', protect, ctrl.confirmBookingPayment);
router.post('/:id/cancel', protect, ctrl.cancelBooking);

module.exports = router;
