const mongoose = require('mongoose');

const seatLockSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  seats: { type: Number, required: true },
  lockedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  lockId: { type: String, required: true }, // UUID for lock tracking
});

const tripSchema = new mongoose.Schema(
  {
    routeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Route',
      required: true,
      index: true,
    },
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    // Trip date/time
    date: {
      type: Date,
      required: true,
      index: true,
    },
    departureTime: {
      type: String,
      required: true,
    },
    // Derived from route origin
    departureDateTime: {
      type: Date,
      required: true,
      index: true,
    },
    // Seat tracking
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    bookedSeats: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockedSeats: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Seat locks (temporary holds during payment)
    seatLocks: [seatLockSchema],
    // Status
    status: {
      type: String,
      enum: ['scheduled', 'boarding', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    // Fare for this specific trip (can differ from route base)
    fare: {
      basePrice: Number,
      surgeMultiplier: { type: Number, default: 1.0 },
      effectivePrice: Number,
    },
    // Actual departure/arrival (for tracking)
    actualDepartureTime: Date,
    actualArrivalTime: Date,
    // Cancellation
    cancelledAt: Date,
    cancellationReason: String,
    // Real-time driver location (updated via socket)
    currentLocation: {
      lat: Number,
      lng: Number,
      updatedAt: Date,
    },
    // Notes
    notes: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Indexes for queries
tripSchema.index({ routeId: 1, date: 1 });
tripSchema.index({ driverId: 1, status: 1 });
tripSchema.index({ departureDateTime: 1, status: 1 });

// Virtual: available seats (excluding locks)
tripSchema.virtual('availableSeats').get(function () {
  const effectiveLocked = this.seatLocks.reduce((sum, lock) => {
    if (new Date() < lock.expiresAt) return sum + lock.seats;
    return sum;
  }, 0);
  return Math.max(0, this.totalSeats - this.bookedSeats - effectiveLocked);
});

// Virtual: occupancy percentage
tripSchema.virtual('occupancyPercent').get(function () {
  return Math.round((this.bookedSeats / this.totalSeats) * 100);
});

// Clean expired locks
tripSchema.methods.cleanExpiredLocks = function () {
  const now = new Date();
  const before = this.lockedSeats;
  this.seatLocks = this.seatLocks.filter((lock) => lock.expiresAt > now);
  this.lockedSeats = this.seatLocks.reduce((sum, l) => sum + l.seats, 0);
  return before - this.lockedSeats; // seats released
};

// Lock seats atomically
tripSchema.methods.lockSeats = async function (userId, seats, lockId, durationMinutes = 5) {
  this.cleanExpiredLocks();

  const available = this.totalSeats - this.bookedSeats - this.lockedSeats;
  if (available < seats) {
    throw new Error(`Only ${available} seats available`);
  }

  const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);
  this.seatLocks.push({ userId, seats, lockedAt: new Date(), expiresAt, lockId });
  this.lockedSeats += seats;
  await this.save();
  return lockId;
};

// Release a specific lock
tripSchema.methods.releaseLock = async function (lockId) {
  const lock = this.seatLocks.find((l) => l.lockId === lockId);
  if (!lock) return false;
  this.lockedSeats = Math.max(0, this.lockedSeats - lock.seats);
  this.seatLocks = this.seatLocks.filter((l) => l.lockId !== lockId);
  await this.save();
  return true;
};

// Confirm booking (convert lock to booked)
tripSchema.methods.confirmBooking = async function (lockId, seats) {
  await this.releaseLock(lockId);
  this.bookedSeats += seats;
  await this.save();
};

module.exports = mongoose.model('Trip', tripSchema);
