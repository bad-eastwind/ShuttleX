const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    riderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tripId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
    },
    // Booking reference (human-readable)
    bookingRef: {
      type: String,
      unique: true,
      uppercase: true,
    },
    // Seat details
    seatsBooked: {
      type: Number,
      required: true,
      min: [1, 'Must book at least 1 seat'],
      max: [10, 'Cannot book more than 10 seats at once'],
      validate: {
        validator: Number.isInteger,
        message: 'Seats must be a whole number',
      },
    },
    // Pickup/dropoff (partial route)
    boardingStop: {
      name: String,
      coordinates: { lat: Number, lng: Number },
      order: Number,
    },
    alightingStop: {
      name: String,
      coordinates: { lat: Number, lng: Number },
      order: Number,
    },
    // Pricing
    pricing: {
      basePrice: { type: Number, required: true },
      seatsBooked: Number,
      subtotal: Number,
      taxes: { type: Number, default: 0 },
      discount: { type: Number, default: 0 },
      totalAmount: { type: Number, required: true },
      currency: { type: String, default: 'INR' },
    },
    // Payment
    payment: {
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded', 'partial_refund'],
        default: 'pending',
      },
      method: {
        type: String,
        enum: ['card', 'upi', 'netbanking', 'wallet', 'cash', 'mock'],
        default: 'mock',
      },
      transactionId: String,
      paidAt: Date,
      refundedAt: Date,
      refundAmount: Number,
    },
    // Booking lifecycle
    status: {
      type: String,
      enum: [
        'pending',       // seat locked, payment pending
        'confirmed',     // payment done
        'boarded',       // rider on vehicle
        'completed',     // trip done
        'cancelled',     // cancelled by rider
        'driver_cancelled', // cancelled by driver
        'no_show',       // rider didn't show up
        'expired',       // seat lock expired
      ],
      default: 'pending',
      index: true,
    },
    // Seat lock reference
    seatLockId: String,
    // Cancellation
    cancellation: {
      requestedAt: Date,
      reason: String,
      penalty: { type: Number, default: 0 },
      refundAmount: { type: Number, default: 0 },
      processedAt: Date,
    },
    // Ratings
    riderRating: {
      score: { type: Number, min: 1, max: 5 },
      comment: String,
      givenAt: Date,
    },
    driverRating: {
      score: { type: Number, min: 1, max: 5 },
      comment: String,
      givenAt: Date,
    },
    // Trip snapshot (denormalized for history)
    tripSnapshot: {
      date: Date,
      departureTime: String,
      origin: String,
      destination: String,
      driverName: String,
      vehicleInfo: String,
    },
    // Notes
    specialRequests: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Indexes
bookingSchema.index({ riderId: 1, status: 1 });
bookingSchema.index({ tripId: 1, status: 1 });
bookingSchema.index({ bookingRef: 1 });
bookingSchema.index({ driverId: 1, createdAt: -1 });

// Generate booking reference before save
bookingSchema.pre('save', function (next) {
  if (!this.bookingRef) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.bookingRef = `SX-${timestamp}-${random}`;
  }
  next();
});

// Populate snapshot
bookingSchema.methods.populateSnapshot = async function () {
  await this.populate('tripId routeId driverId vehicleId');
  const trip = this.tripId;
  const route = this.routeId;
  const driver = this.driverId;
  const vehicle = this.vehicleId;

  this.tripSnapshot = {
    date: trip.date,
    departureTime: trip.departureTime,
    origin: route.origin.name,
    destination: route.destination.name,
    driverName: driver.name,
    vehicleInfo: vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.licensePlate})` : 'N/A',
  };
  return this;
};

module.exports = mongoose.model('Booking', bookingSchema);
