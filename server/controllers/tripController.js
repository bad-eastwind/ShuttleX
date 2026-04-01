const Trip = require('../models/Trip');
const Route = require('../models/Route');
const Booking = require('../models/Booking');
const { calculatePrice } = require('../utils/pricing');

// Haversine distance (km)
const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Check if a point is near any stop on the route (within toleranceKm)
const isPointOnRoute = (route, lat, lng, toleranceKm = 2.0) => {
  const allPoints = [
    route.origin.coordinates,
    ...route.stops.map((s) => s.coordinates),
    route.destination.coordinates,
  ];
  return allPoints.some((p) => haversine(lat, lng, p.lat, p.lng) <= toleranceKm);
};

// Find nearest stop
const nearestStop = (route, lat, lng) => {
  const allStops = [
    { name: route.origin.name, coordinates: route.origin.coordinates, order: 0 },
    ...route.stops.map((s) => ({ name: s.name, coordinates: s.coordinates, order: s.order })),
    {
      name: route.destination.name,
      coordinates: route.destination.coordinates,
      order: route.stops.length + 1,
    },
  ];

  let nearest = null;
  let minDist = Infinity;
  allStops.forEach((stop) => {
    const d = haversine(lat, lng, stop.coordinates.lat, stop.coordinates.lng);
    if (d < minDist) {
      minDist = d;
      nearest = stop;
    }
  });
  return { stop: nearest, distanceKm: minDist };
};

// @desc  Search available trips
// @route GET /api/trips/search
const searchTrips = async (req, res, next) => {
  try {
    const {
      originLat,
      originLng,
      destinationLat,
      destinationLng,
      date,
      seats = 1,
      sortBy = 'time',
    } = req.query;

    // Parse
    const oLat = parseFloat(originLat);
    const oLng = parseFloat(originLng);
    const dLat = parseFloat(destinationLat);
    const dLng = parseFloat(destinationLng);
    const seatsNeeded = parseInt(seats);

    // Find date range (whole day)
    const searchDate = new Date(date);
    const startOfDay = new Date(searchDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(searchDate.setHours(23, 59, 59, 999));

    // Get trips for date
    const trips = await Trip.find({
      date: { $gte: startOfDay, $lte: endOfDay },
      status: 'scheduled',
      totalSeats: { $exists: true },
    })
      .populate({
        path: 'routeId',
        match: { isActive: true, isApproved: true },
        populate: { path: 'vehicleId' },
      })
      .populate('driverId', 'name averageRating totalRatings avatar')
      .populate('vehicleId');

    // Filter: route must be populated (approved), seats available, points on route
    const matchingTrips = trips
      .filter((trip) => {
        if (!trip.routeId) return false;
        const route = trip.routeId;

        // Check pickup on route
        const pickupOnRoute = isPointOnRoute(route, oLat, oLng);
        if (!pickupOnRoute) return false;

        // Check dropoff on route
        const dropoffOnRoute = isPointOnRoute(route, dLat, dLng);
        if (!dropoffOnRoute) return false;

        // Direction check: pickup order must be before dropoff order
        const { stop: pickupStop } = nearestStop(route, oLat, oLng);
        const { stop: dropoffStop } = nearestStop(route, dLat, dLng);
        if (pickupStop.order >= dropoffStop.order) return false;

        // Available seats
        trip.cleanExpiredLocks();
        const available = trip.totalSeats - trip.bookedSeats - trip.lockedSeats;
        if (available < seatsNeeded) return false;

        return true;
      })
      .map((trip) => {
        const route = trip.routeId;
        const { stop: pickupStop } = nearestStop(route, oLat, oLng);
        const { stop: dropoffStop } = nearestStop(route, dLat, dLng);

        // Clean expired locks before calculating
        trip.cleanExpiredLocks();
        const available = trip.totalSeats - trip.bookedSeats - trip.lockedSeats;

        // Calculate price
        const price = calculatePrice(trip, route, pickupStop.order, dropoffStop.order);

        return {
          tripId: trip._id,
          route: {
            id: route._id,
            title: route.title,
            origin: route.origin,
            destination: route.destination,
            stops: route.stops,
            polyline: route.polyline,
            totalDistanceKm: route.totalDistanceKm,
          },
          driver: trip.driverId,
          vehicle: trip.vehicleId,
          date: trip.date,
          departureTime: trip.departureTime,
          departureDateTime: trip.departureDateTime,
          totalSeats: trip.totalSeats,
          bookedSeats: trip.bookedSeats,
          availableSeats: available,
          occupancyPercent: trip.occupancyPercent,
          boardingStop: pickupStop,
          alightingStop: dropoffStop,
          pricing: {
            pricePerSeat: price,
            totalPrice: price * seatsNeeded,
            currency: route.pricing.currency,
          },
          status: trip.status,
          amenities: trip.vehicleId?.amenities,
        };
      });

    // Sort
    const sorted = matchingTrips.sort((a, b) => {
      if (sortBy === 'price') return a.pricing.pricePerSeat - b.pricing.pricePerSeat;
      if (sortBy === 'rating') return (b.driver?.averageRating || 0) - (a.driver?.averageRating || 0);
      if (sortBy === 'availability') return b.availableSeats - a.availableSeats;
      // Default: time
      return new Date(a.departureDateTime) - new Date(b.departureDateTime);
    });

    res.json({
      count: sorted.length,
      trips: sorted,
      searchParams: { originLat: oLat, originLng: oLng, destinationLat: dLat, destinationLng: dLng, date, seats: seatsNeeded },
    });
  } catch (err) {
    next(err);
  }
};

// @desc  Get single trip details
// @route GET /api/trips/:id
const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate({
        path: 'routeId',
        populate: { path: 'vehicleId' },
      })
      .populate('driverId', 'name averageRating totalRatings avatar phone')
      .populate('vehicleId');

    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    trip.cleanExpiredLocks();

    res.json({ trip });
  } catch (err) {
    next(err);
  }
};

// @desc  Get driver's trips
// @route GET /api/trips/driver/my-trips
const getDriverTrips = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { driverId: req.user._id };
    if (status) query.status = status;

    const trips = await Trip.find(query)
      .populate('routeId', 'title origin destination')
      .populate('vehicleId', 'make model licensePlate')
      .sort({ departureDateTime: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Trip.countDocuments(query);

    res.json({ trips, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// @desc  Get trip bookings (driver only)
// @route GET /api/trips/:id/bookings
const getTripBookings = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    if (trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to view these bookings' });
    }

    const bookings = await Booking.find({ tripId: req.params.id, status: { $ne: 'expired' } })
      .populate('riderId', 'name phone averageRating avatar')
      .sort({ createdAt: -1 });

    res.json({ bookings, totalPassengers: bookings.reduce((sum, b) => sum + b.seatsBooked, 0) });
  } catch (err) {
    next(err);
  }
};

// @desc  Update trip status (driver)
// @route PATCH /api/trips/:id/status
const updateTripStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['boarding', 'in_progress', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    if (trip.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    trip.status = status;
    if (status === 'in_progress') trip.actualDepartureTime = new Date();
    if (status === 'completed') trip.actualArrivalTime = new Date();
    await trip.save();

    // Emit real-time update
    const io = req.app.get('io');
    io.to(`trip:${trip._id}`).emit('trip:statusUpdated', {
      tripId: trip._id,
      status,
      timestamp: new Date(),
    });

    res.json({ message: 'Trip status updated', trip });
  } catch (err) {
    next(err);
  }
};

// @desc  Generate trips for a route (based on schedule)
// @route POST /api/trips/generate
const generateTripsForRoute = async (req, res, next) => {
  try {
    const { routeId, startDate, endDate } = req.body;

    const route = await Route.findById(routeId).populate('vehicleId');
    if (!route) return res.status(404).json({ error: 'Route not found' });

    if (route.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const maxDays = 30;
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

    if (diffDays > maxDays) {
      return res.status(400).json({ error: `Cannot generate more than ${maxDays} days at once` });
    }

    const createdTrips = [];

    for (let d = 0; d <= diffDays; d++) {
      const date = new Date(start);
      date.setDate(date.getDate() + d);
      const dayOfWeek = date.getDay();

      for (const schedule of route.schedules) {
        if (!schedule.isActive) continue;

        // Check if this day matches schedule
        let shouldCreate = false;
        if (schedule.type === 'daily') shouldCreate = true;
        else if (schedule.type === 'weekdays' && dayOfWeek >= 1 && dayOfWeek <= 5) shouldCreate = true;
        else if (schedule.type === 'weekends' && (dayOfWeek === 0 || dayOfWeek === 6)) shouldCreate = true;
        else if (schedule.type === 'custom' && schedule.days.includes(dayOfWeek)) shouldCreate = true;

        if (!shouldCreate) continue;

        // Build departure datetime
        const [hours, minutes] = schedule.departureTime.split(':').map(Number);
        const departureDateTime = new Date(date);
        departureDateTime.setHours(hours, minutes, 0, 0);

        // Check for duplicates
        const existing = await Trip.findOne({
          routeId,
          departureDateTime,
          status: { $ne: 'cancelled' },
        });
        if (existing) continue;

        const price = calculatePrice(
          { fare: { basePrice: route.pricing.basePrice } },
          route,
          0,
          route.stops.length + 1
        );

        const trip = await Trip.create({
          routeId,
          driverId: route.driverId,
          vehicleId: route.vehicleId._id,
          date,
          departureTime: schedule.departureTime,
          departureDateTime,
          totalSeats: route.vehicleId.totalSeats,
          fare: {
            basePrice: route.pricing.basePrice,
            surgeMultiplier: 1.0,
            effectivePrice: price,
          },
        });

        createdTrips.push(trip);
      }
    }

    res.status(201).json({
      message: `${createdTrips.length} trips generated`,
      trips: createdTrips,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchTrips,
  getTripById,
  getDriverTrips,
  getTripBookings,
  updateTripStatus,
  generateTripsForRoute,
};
