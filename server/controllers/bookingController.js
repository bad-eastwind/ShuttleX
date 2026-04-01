const { v4: uuidv4 } = require('uuid');
const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const Route = require('../models/Route');
const User = require('../models/User');
const { calculatePrice } = require('../utils/pricing');

// @desc  Create booking (lock seats)
// @route POST /api/bookings
const createBooking = async (req, res, next) => {
  try {
    const {
      tripId,
      seatsBooked,
      boardingStop,
      alightingStop,
      specialRequests,
      paymentMethod = 'mock',
    } = req.body;

    // Fetch trip with lock
    const trip = await Trip.findById(tripId).populate('routeId vehicleId');
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    if (trip.status !== 'scheduled') {
      return res.status(400).json({ error: 'This trip is no longer accepting bookings' });
    }

    const route = trip.routeId;

    // Cutoff check
    const cutoffMs = (route.settings?.bookingCutoffMinutes || 30) * 60 * 1000;
    if (new Date() >= new Date(trip.departureDateTime) - cutoffMs) {
      return res.status(400).json({
        error: `Booking closed. Cutoff is ${route.settings?.bookingCutoffMinutes || 30} minutes before departure`,
      });
    }

    // Check seat limit per booking
    if (seatsBooked > (route.settings?.maxSeatsPerBooking || 4)) {
      return res.status(400).json({
        error: `Maximum ${route.settings?.maxSeatsPerBooking || 4} seats per booking`,
      });
    }

    // Duplicate booking check (same rider on same trip)
    const duplicate = await Booking.findOne({
      riderId: req.user._id,
      tripId,
      status: { $in: ['pending', 'confirmed'] },
    });
    if (duplicate) {
      return res.status(409).json({
        error: 'You already have an active booking for this trip',
        existingBookingRef: duplicate.bookingRef,
      });
    }

    // Calculate price
    const boardingOrder = boardingStop?.order || 0;
    const alightingOrder = alightingStop?.order || route.stops.length + 1;
    const pricePerSeat = calculatePrice(trip, route, boardingOrder, alightingOrder);
    const subtotal = pricePerSeat * seatsBooked;
    const taxes = Math.round(subtotal * 0.05); // 5% GST
    const totalAmount = subtotal + taxes;

    // Lock seats (prevents race conditions)
    const lockId = uuidv4();
    const lockDurationMinutes = parseInt(process.env.SEAT_LOCK_MINUTES) || 5;

    try {
      await trip.lockSeats(req.user._id, seatsBooked, lockId, lockDurationMinutes);
    } catch (lockErr) {
      return res.status(409).json({ error: lockErr.message });
    }

    // Create booking in pending state
    const booking = await Booking.create({
      riderId: req.user._id,
      tripId,
      routeId: route._id,
      driverId: trip.driverId,
      vehicleId: trip.vehicleId._id,
      seatsBooked,
      boardingStop: boardingStop || { name: route.origin.name, coordinates: route.origin.coordinates, order: 0 },
      alightingStop: alightingStop || { name: route.destination.name, coordinates: route.destination.coordinates, order: alightingOrder },
      pricing: {
        basePrice: pricePerSeat,
        seatsBooked,
        subtotal,
        taxes,
        totalAmount,
        currency: route.pricing.currency,
      },
      payment: { status: 'pending', method: paymentMethod },
      status: 'pending',
      seatLockId: lockId,
      specialRequests,
      tripSnapshot: {
        date: trip.date,
        departureTime: trip.departureTime,
        origin: route.origin.name,
        destination: route.destination.name,
      },
    });

    // Emit real-time seat update
    const io = req.app.get('io');
    io.to(`trip:${tripId}`).emit('seats:updated', {
      tripId,
      availableSeats: trip.totalSeats - trip.bookedSeats - trip.lockedSeats,
      totalSeats: trip.totalSeats,
    });

    // For mock payment — auto-confirm
    if (paymentMethod === 'mock') {
      await confirmPayment(booking._id, 'mock_txn_' + Date.now(), req.app.get('io'));
      const updated = await Booking.findById(booking._id).populate('tripId routeId');
      return res.status(201).json({
        message: 'Booking confirmed!',
        booking: updated,
        lockExpiresIn: null,
      });
    }

    res.status(201).json({
      message: 'Seats locked. Complete payment within 5 minutes.',
      booking,
      lockExpiresAt: new Date(Date.now() + lockDurationMinutes * 60 * 1000),
      lockId,
    });
  } catch (err) {
    next(err);
  }
};

// Internal: confirm payment and finalize booking
const confirmPayment = async (bookingId, transactionId, io) => {
  const booking = await Booking.findById(bookingId);
  if (!booking || booking.status !== 'pending') return null;

  const trip = await Trip.findById(booking.tripId);
  if (!trip) return null;

  // Convert lock to booked seats
  await trip.confirmBooking(booking.seatLockId, booking.seatsBooked);

  booking.status = 'confirmed';
  booking.payment.status = 'paid';
  booking.payment.transactionId = transactionId;
  booking.payment.paidAt = new Date();
  await booking.save();

  // Update rider stats
  await User.findByIdAndUpdate(booking.riderId, {
    $inc: {
      'riderProfile.totalRides': 0, // increments on completion
      'riderProfile.totalSpent': booking.pricing.totalAmount,
    },
  });

  // Emit confirmation
  if (io) {
    io.to(`user:${booking.riderId}`).emit('booking:confirmed', {
      bookingId: booking._id,
      bookingRef: booking.bookingRef,
      tripId: booking.tripId,
    });
    io.to(`trip:${booking.tripId}`).emit('seats:updated', {
      tripId: booking.tripId,
      availableSeats: trip.totalSeats - trip.bookedSeats,
    });
  }

  return booking;
};

// @desc  Confirm payment
// @route POST /api/bookings/:id/confirm-payment
const confirmBookingPayment = async (req, res, next) => {
  try {
    const { transactionId } = req.body;
    if (!transactionId) return res.status(400).json({ error: 'Transaction ID required' });

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    if (booking.riderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ error: `Booking is already ${booking.status}` });
    }

    const confirmed = await confirmPayment(booking._id, transactionId, req.app.get('io'));
    if (!confirmed) {
      return res.status(400).json({ error: 'Could not confirm payment. Seat lock may have expired.' });
    }

    res.json({ message: 'Payment confirmed! Booking is active.', booking: confirmed });
  } catch (err) {
    next(err);
  }
};

// @desc  Get rider's bookings
// @route GET /api/bookings/my-bookings
const getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { riderId: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('tripId', 'date departureTime departureDateTime status currentLocation')
      .populate('routeId', 'title origin destination polyline')
      .populate('driverId', 'name averageRating avatar phone')
      .populate('vehicleId', 'make model licensePlate type amenities')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(query);

    res.json({ bookings, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// @desc  Cancel booking
// @route POST /api/bookings/:id/cancel
const cancelBooking = async (req, res, next) => {
  try {
    const { reason } = req.body;

    const booking = await Booking.findById(req.params.id).populate('tripId routeId');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isOwner = booking.riderId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(400).json({ error: `Cannot cancel a ${booking.status} booking` });
    }

    const trip = await Trip.findById(booking.tripId._id);
    const route = booking.routeId;

    // Cancellation policy
    const hoursUntilDeparture =
      (new Date(trip.departureDateTime) - new Date()) / (1000 * 60 * 60);
    const cancellationWindowHours = route.settings?.cancellationWindowHours || 2;
    const isFreeCancellation = hoursUntilDeparture > cancellationWindowHours;

    let refundAmount = 0;
    let penalty = 0;

    if (booking.payment.status === 'paid') {
      if (isFreeCancellation) {
        refundAmount = booking.pricing.totalAmount;
      } else {
        // 50% refund if within window
        refundAmount = Math.round(booking.pricing.totalAmount * 0.5);
        penalty = booking.pricing.totalAmount - refundAmount;
      }
    }

    // Release lock if still pending
    if (booking.status === 'pending' && booking.seatLockId) {
      await trip.releaseLock(booking.seatLockId);
    }

    // Free up booked seats if confirmed
    if (booking.status === 'confirmed') {
      trip.bookedSeats = Math.max(0, trip.bookedSeats - booking.seatsBooked);
      await trip.save();
    }

    booking.status = 'cancelled';
    booking.cancellation = {
      requestedAt: new Date(),
      reason: reason || 'User requested cancellation',
      penalty,
      refundAmount,
      processedAt: new Date(),
    };

    if (refundAmount > 0) {
      booking.payment.status = refundAmount === booking.pricing.totalAmount ? 'refunded' : 'partial_refund';
      booking.payment.refundedAt = new Date();
      booking.payment.refundAmount = refundAmount;
    }

    await booking.save();

    // Emit seat update
    const io = req.app.get('io');
    io.to(`trip:${booking.tripId._id}`).emit('seats:updated', {
      tripId: booking.tripId._id,
      availableSeats: trip.totalSeats - trip.bookedSeats,
    });

    res.json({
      message: 'Booking cancelled',
      refundAmount,
      penalty,
      isFreeCancellation,
      booking,
    });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single booking
// @route GET /api/bookings/:id
const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('tripId')
      .populate('routeId')
      .populate('driverId', 'name phone averageRating avatar')
      .populate('vehicleId')
      .populate('riderId', 'name phone');

    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Only rider, driver of the trip, or admin
    const canView =
      booking.riderId._id.toString() === req.user._id.toString() ||
      booking.driverId._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!canView) return res.status(403).json({ error: 'Not authorized' });

    res.json({ booking });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
  confirmBookingPayment,
  getMyBookings,
  cancelBooking,
  getBookingById,
};
