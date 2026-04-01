const mongoose = require('mongoose');

const stopSchema = new mongoose.Schema({
  name: { type: String, required: true },
  address: String,
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  order: { type: Number, required: true },
  arrivalOffset: { type: Number, default: 0 }, // minutes from start
  priceFromStart: { type: Number, default: 0 }, // price from origin to this stop
});

const scheduleSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['daily', 'weekdays', 'weekends', 'custom'],
    default: 'daily',
  },
  days: [
    {
      type: Number,
      min: 0,
      max: 6,
    },
  ], // 0=Sun, 1=Mon, ... 6=Sat (for custom)
  departureTime: {
    type: String,
    required: true,
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Use HH:MM format'],
  },
  isActive: { type: Boolean, default: true },
});

const routeSchema = new mongoose.Schema(
  {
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
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    // Origin
    origin: {
      name: { type: String, required: true },
      address: String,
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
      },
      placeId: String,
    },
    // Destination
    destination: {
      name: { type: String, required: true },
      address: String,
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
      },
      placeId: String,
    },
    // Intermediate stops (ordered)
    stops: [stopSchema],
    // Encoded polyline from Maps API
    polyline: {
      type: String,
      default: null,
    },
    // All coordinate points (decoded from polyline for geo queries)
    pathCoordinates: [
      {
        lat: Number,
        lng: Number,
      },
    ],
    // Total route distance in km
    totalDistanceKm: {
      type: Number,
      default: 0,
    },
    // Total duration in minutes
    totalDurationMin: {
      type: Number,
      default: 0,
    },
    // Schedules
    schedules: [scheduleSchema],
    // Pricing
    pricing: {
      basePrice: {
        type: Number,
        required: [true, 'Base price is required'],
        min: [1, 'Price must be positive'],
      },
      pricePerKm: {
        type: Number,
        default: 0,
      },
      currency: {
        type: String,
        default: 'INR',
      },
      // Dynamic pricing
      peakHourMultiplier: {
        type: Number,
        default: 1.2,
      },
      peakHours: [
        {
          start: String, // "07:00"
          end: String,   // "10:00"
        },
      ],
    },
    // Booking settings
    settings: {
      maxSeatsPerBooking: { type: Number, default: 4 },
      cancellationWindowHours: { type: Number, default: 2 },
      bookingCutoffMinutes: { type: Number, default: 30 },
      allowPartialRoute: { type: Boolean, default: true }, // board/alight at intermediate stops
    },
    // Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    // Aggregated stats
    stats: {
      totalTrips: { type: Number, default: 0 },
      totalPassengers: { type: Number, default: 0 },
      averageRating: { type: Number, default: 0 },
      totalRatings: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Geo index on path for spatial queries
routeSchema.index({ 'origin.coordinates': '2d' });
routeSchema.index({ 'destination.coordinates': '2d' });
routeSchema.index({ driverId: 1, isActive: 1 });

// Check if a point lies approximately on the route
routeSchema.methods.containsPoint = function (lat, lng, toleranceKm = 0.5) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const haversine = (lat1, lng1, lat2, lng2) => {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const points = [
    this.origin.coordinates,
    ...this.stops.map((s) => s.coordinates),
    this.destination.coordinates,
  ];

  return points.some(
    (p) => haversine(lat, lng, p.lat, p.lng) <= toleranceKm
  );
};

module.exports = mongoose.model('Route', routeSchema);
