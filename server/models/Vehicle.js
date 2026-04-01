const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    driverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['sedan', 'suv', 'van', 'minibus', 'bus', 'luxury_van'],
      required: [true, 'Vehicle type is required'],
    },
    make: {
      type: String,
      required: [true, 'Vehicle make is required'],
      trim: true,
    },
    model: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
    },
    year: {
      type: Number,
      required: true,
      min: [2000, 'Vehicle must be 2000 or newer'],
      max: [new Date().getFullYear() + 1, 'Invalid year'],
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },
    licensePlate: {
      type: String,
      required: [true, 'License plate is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats is required'],
      min: [2, 'Must have at least 2 seats'],
      max: [50, 'Cannot exceed 50 seats'],
      validate: {
        validator: Number.isInteger,
        message: 'Total seats must be a whole number',
      },
    },
    // Amenities flags
    amenities: {
      ac: { type: Boolean, default: false },
      wifi: { type: Boolean, default: false },
      usbCharging: { type: Boolean, default: false },
      bottledWater: { type: Boolean, default: false },
      luggageSpace: { type: Boolean, default: false },
      musicSystem: { type: Boolean, default: false },
      gps: { type: Boolean, default: true },
    },
    // Documents
    documents: {
      registrationCertificate: String,
      insuranceCertificate: String,
      fitnessCertificate: String,
    },
    // Status
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    verifiedAt: Date,
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rejectionReason: String,
    // Photos
    photos: [String],
    // Seat layout config (row x col)
    seatLayout: {
      rows: { type: Number, default: null },
      cols: { type: Number, default: null },
    },
  },
  { timestamps: true }
);

vehicleSchema.virtual('amenitiesList').get(function () {
  return Object.entries(this.amenities)
    .filter(([, val]) => val)
    .map(([key]) => key);
});

module.exports = mongoose.model('Vehicle', vehicleSchema);
