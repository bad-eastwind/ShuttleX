const Trip = require('../models/Trip');

const initSocket = (io) => {
  // Auth middleware for socket
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      // Allow unauthenticated for trip tracking
      socket.userId = null;
      return next();
    }

    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      socket.userId = null;
      next(); // Allow with no auth (for public seat updates)
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} (user: ${socket.userId || 'guest'})`);

    // Join user's personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // ─── Trip Room ────────────────────────────────────────────────────────────
    socket.on('trip:join', (tripId) => {
      socket.join(`trip:${tripId}`);
      console.log(`👤 ${socket.id} joined trip:${tripId}`);
    });

    socket.on('trip:leave', (tripId) => {
      socket.leave(`trip:${tripId}`);
    });

    // ─── Driver Location ──────────────────────────────────────────────────────
    socket.on('driver:location', async ({ tripId, lat, lng }) => {
      if (!socket.userId || socket.userRole !== 'driver') return;

      try {
        await Trip.findOneAndUpdate(
          { _id: tripId, driverId: socket.userId },
          {
            currentLocation: { lat, lng, updatedAt: new Date() },
          }
        );

        // Broadcast to everyone tracking this trip
        io.to(`trip:${tripId}`).emit('driver:locationUpdated', {
          tripId,
          lat,
          lng,
          timestamp: new Date(),
        });
      } catch (err) {
        console.error('Location update error:', err);
      }
    });

    // ─── Seat Status Request ──────────────────────────────────────────────────
    socket.on('seats:getStatus', async (tripId) => {
      try {
        const trip = await Trip.findById(tripId);
        if (!trip) return;

        trip.cleanExpiredLocks();
        const available = trip.totalSeats - trip.bookedSeats - trip.lockedSeats;

        socket.emit('seats:status', {
          tripId,
          totalSeats: trip.totalSeats,
          bookedSeats: trip.bookedSeats,
          lockedSeats: trip.lockedSeats,
          availableSeats: available,
        });
      } catch (err) {
        console.error('Seat status error:', err);
      }
    });

    // ─── Booking Chat ─────────────────────────────────────────────────────────
    socket.on('booking:message', ({ bookingId, message }) => {
      // Simple message relay between rider and driver
      io.to(`booking:${bookingId}`).emit('booking:message', {
        from: socket.userId,
        message,
        timestamp: new Date(),
      });
    });

    socket.on('booking:join', (bookingId) => {
      socket.join(`booking:${bookingId}`);
    });

    // ─── Disconnect ───────────────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.id} (${reason})`);
    });

    // ─── Error ────────────────────────────────────────────────────────────────
    socket.on('error', (err) => {
      console.error('Socket error:', err);
    });
  });

  // Cleanup expired seat locks periodically
  setInterval(async () => {
    try {
      const trips = await Trip.find({
        status: 'scheduled',
        lockedSeats: { $gt: 0 },
      });

      for (const trip of trips) {
        const released = trip.cleanExpiredLocks();
        if (released > 0) {
          await trip.save();
          io.to(`trip:${trip._id}`).emit('seats:updated', {
            tripId: trip._id,
            availableSeats: trip.totalSeats - trip.bookedSeats - trip.lockedSeats,
            totalSeats: trip.totalSeats,
          });
        }
      }
    } catch (err) {
      console.error('Lock cleanup error:', err);
    }
  }, 60 * 1000); // Every minute
};

module.exports = { initSocket };
