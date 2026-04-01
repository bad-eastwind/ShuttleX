const Joi = require('joi');

// Generic validation middleware factory
const validate = (schema, target = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[target], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message.replace(/"/g, "'"));
      return res.status(400).json({
        error: 'Validation failed',
        details,
      });
    }

    req[target] = value;
    next();
  };
};

// ─── Schemas ──────────────────────────────────────────────────────────────────

const schemas = {
  // Auth
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(6).max(100).required(),
    phone: Joi.string()
      .pattern(/^[+]?[\d\s\-()]{8,15}$/)
      .optional(),
    role: Joi.string().valid('rider', 'driver').default('rider'),
  }),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required(),
  }),

  // Vehicle
  createVehicle: Joi.object({
    type: Joi.string()
      .valid('sedan', 'suv', 'van', 'minibus', 'bus', 'luxury_van')
      .required(),
    make: Joi.string().min(2).max(30).required(),
    model: Joi.string().min(1).max(30).required(),
    year: Joi.number()
      .integer()
      .min(2000)
      .max(new Date().getFullYear() + 1)
      .required(),
    color: Joi.string().min(2).max(20).required(),
    licensePlate: Joi.string().uppercase().min(4).max(15).required(),
    totalSeats: Joi.number().integer().min(2).max(50).required(),
    amenities: Joi.object({
      ac: Joi.boolean().default(false),
      wifi: Joi.boolean().default(false),
      usbCharging: Joi.boolean().default(false),
      bottledWater: Joi.boolean().default(false),
      luggageSpace: Joi.boolean().default(false),
      musicSystem: Joi.boolean().default(false),
      gps: Joi.boolean().default(true),
    }).default({}),
    seatLayout: Joi.object({
      rows: Joi.number().integer().min(1).max(15),
      cols: Joi.number().integer().min(1).max(6),
    }).optional(),
  }),

  // Route
  createRoute: Joi.object({
    vehicleId: Joi.string().required(),
    title: Joi.string().min(5).max(100).required(),
    origin: Joi.object({
      name: Joi.string().required(),
      address: Joi.string().optional(),
      coordinates: Joi.object({
        lat: Joi.number().min(-90).max(90).required(),
        lng: Joi.number().min(-180).max(180).required(),
      }).required(),
      placeId: Joi.string().optional(),
    }).required(),
    destination: Joi.object({
      name: Joi.string().required(),
      address: Joi.string().optional(),
      coordinates: Joi.object({
        lat: Joi.number().min(-90).max(90).required(),
        lng: Joi.number().min(-180).max(180).required(),
      }).required(),
      placeId: Joi.string().optional(),
    }).required(),
    stops: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().required(),
          address: Joi.string().optional(),
          coordinates: Joi.object({
            lat: Joi.number().required(),
            lng: Joi.number().required(),
          }).required(),
          order: Joi.number().integer().min(1).required(),
          arrivalOffset: Joi.number().min(0).default(0),
          priceFromStart: Joi.number().min(0).default(0),
        })
      )
      .default([]),
    polyline: Joi.string().optional(),
    totalDistanceKm: Joi.number().min(0).optional(),
    totalDurationMin: Joi.number().min(0).optional(),
    schedules: Joi.array()
      .items(
        Joi.object({
          type: Joi.string().valid('daily', 'weekdays', 'weekends', 'custom').default('daily'),
          days: Joi.array().items(Joi.number().integer().min(0).max(6)).optional(),
          departureTime: Joi.string()
            .pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
            .required(),
          isActive: Joi.boolean().default(true),
        })
      )
      .min(1)
      .required(),
    pricing: Joi.object({
      basePrice: Joi.number().min(1).required(),
      pricePerKm: Joi.number().min(0).default(0),
      currency: Joi.string().default('INR'),
      peakHourMultiplier: Joi.number().min(1).max(3).default(1.2),
      peakHours: Joi.array()
        .items(
          Joi.object({
            start: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
            end: Joi.string().pattern(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
          })
        )
        .default([]),
    }).required(),
    settings: Joi.object({
      maxSeatsPerBooking: Joi.number().integer().min(1).max(10).default(4),
      cancellationWindowHours: Joi.number().min(0).default(2),
      bookingCutoffMinutes: Joi.number().min(0).default(30),
      allowPartialRoute: Joi.boolean().default(true),
    }).default({}),
  }),

  // Search trips
  searchTrips: Joi.object({
    originLat: Joi.number().required(),
    originLng: Joi.number().required(),
    destinationLat: Joi.number().required(),
    destinationLng: Joi.number().required(),
    date: Joi.string().isoDate().required(),
    seats: Joi.number().integer().min(1).max(10).default(1),
    sortBy: Joi.string().valid('price', 'time', 'rating', 'availability').default('time'),
  }),

  // Create booking
  createBooking: Joi.object({
    tripId: Joi.string().required(),
    seatsBooked: Joi.number().integer().min(1).max(10).required(),
    boardingStop: Joi.object({
      name: Joi.string().required(),
      coordinates: Joi.object({
        lat: Joi.number().required(),
        lng: Joi.number().required(),
      }).required(),
      order: Joi.number().integer().default(0),
    }).optional(),
    alightingStop: Joi.object({
      name: Joi.string().required(),
      coordinates: Joi.object({
        lat: Joi.number().required(),
        lng: Joi.number().required(),
      }).required(),
      order: Joi.number().integer(),
    }).optional(),
    specialRequests: Joi.string().max(200).optional(),
    paymentMethod: Joi.string()
      .valid('card', 'upi', 'netbanking', 'wallet', 'cash', 'mock')
      .default('mock'),
  }),

  // Submit review
  createReview: Joi.object({
    bookingId: Joi.string().required(),
    overallScore: Joi.number().min(1).max(5).required(),
    subScores: Joi.object({
      punctuality: Joi.number().min(1).max(5).optional(),
      cleanliness: Joi.number().min(1).max(5).optional(),
      drivingSkill: Joi.number().min(1).max(5).optional(),
      communication: Joi.number().min(1).max(5).optional(),
    }).optional(),
    comment: Joi.string().max(500).optional(),
  }),
};

module.exports = { validate, schemas };
