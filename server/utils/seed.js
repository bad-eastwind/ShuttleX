/**
 * ShuttleX — Demo Data Seeder
 * Run: node utils/seed.js
 */

require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const User = require('../models/User')
const Vehicle = require('../models/Vehicle')
const Route = require('../models/Route')
const Trip = require('../models/Trip')
const Booking = require('../models/Booking')

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shuttlex'

async function seed() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('✅ Connected to MongoDB')

    // Clear existing demo data
    await Promise.all([
      User.deleteMany({ email: { $in: ['admin@demo.com', 'driver@demo.com', 'rider@demo.com'] } }),
      Vehicle.deleteMany({ licensePlate: 'KA01SX9999' }),
    ])
    console.log('🧹 Cleared old demo data')

    // ── Create Users ───────────────────────────────────────────────────────────
    const adminUser = await User.create({
      name: 'Super Admin',
      email: 'admin@demo.com',
      password: 'demo123',
      role: 'admin',
      isVerified: true,
      isActive: true,
    })

    const driverUser = await User.create({
      name: 'Rajesh Kumar',
      email: 'driver@demo.com',
      password: 'demo123',
      role: 'driver',
      phone: '+91 98765 11111',
      isVerified: true,
      isActive: true,
      averageRating: 4.7,
      totalRatings: 124,
      driverProfile: {
        licenseNumber: 'KA0120230012345',
        isProfileComplete: true,
        totalTripsCompleted: 248,
        totalEarnings: 87400,
      },
    })

    const riderUser = await User.create({
      name: 'Priya Sharma',
      email: 'rider@demo.com',
      password: 'demo123',
      role: 'rider',
      phone: '+91 98765 22222',
      isVerified: true,
      isActive: true,
      averageRating: 4.9,
      totalRatings: 32,
      riderProfile: { totalRides: 18, totalSpent: 6300 },
    })

    console.log('👤 Users created')

    // ── Create Vehicle ─────────────────────────────────────────────────────────
    const vehicle = await Vehicle.create({
      driverId: driverUser._id,
      type: 'van',
      make: 'Tata',
      model: 'Winger',
      year: 2022,
      color: 'White',
      licensePlate: 'KA01SX9999',
      totalSeats: 12,
      amenities: { ac: true, wifi: true, usbCharging: true, luggageSpace: true, gps: true },
      isVerified: true,
      verifiedAt: new Date(),
      verifiedBy: adminUser._id,
      seatLayout: { rows: 3, cols: 4 },
    })

    console.log('🚐 Vehicle created')

    // ── Update driver profile ──────────────────────────────────────────────────
    await User.findByIdAndUpdate(driverUser._id, { 'driverProfile.isProfileComplete': true })

    // ── Create Route ───────────────────────────────────────────────────────────
    const route = await Route.create({
      driverId: driverUser._id,
      vehicleId: vehicle._id,
      title: 'Bangalore → Chennai Express',
      origin: {
        name: 'Bangalore (Majestic)',
        address: 'Majestic Bus Stand, Bangalore',
        coordinates: { lat: 12.9766, lng: 77.5713 },
        placeId: 'ChIJ...',
      },
      destination: {
        name: 'Chennai (CMBT)',
        address: 'Koyambedu Bus Stand, Chennai',
        coordinates: { lat: 13.0694, lng: 80.2119 },
        placeId: 'ChIJ...',
      },
      stops: [
        { name: 'Electronic City', address: 'Electronic City Phase 1', coordinates: { lat: 12.8399, lng: 77.6770 }, order: 1, arrivalOffset: 40, priceFromStart: 80 },
        { name: 'Hosur', address: 'Hosur Bus Stand', coordinates: { lat: 12.7409, lng: 77.8253 }, order: 2, arrivalOffset: 90, priceFromStart: 150 },
        { name: 'Krishnagiri', address: 'Krishnagiri Toll', coordinates: { lat: 12.5266, lng: 78.2139 }, order: 3, arrivalOffset: 150, priceFromStart: 200 },
        { name: 'Vellore', address: 'Vellore Bus Stand', coordinates: { lat: 12.9165, lng: 79.1325 }, order: 4, arrivalOffset: 240, priceFromStart: 270 },
      ],
      totalDistanceKm: 346,
      totalDurationMin: 360,
      schedules: [
        { type: 'daily', departureTime: '06:00', isActive: true },
        { type: 'daily', departureTime: '22:00', isActive: true },
      ],
      pricing: {
        basePrice: 350,
        pricePerKm: 0.5,
        currency: 'INR',
        peakHourMultiplier: 1.2,
        peakHours: [{ start: '07:00', end: '10:00' }, { start: '17:00', end: '20:00' }],
      },
      settings: {
        maxSeatsPerBooking: 4,
        cancellationWindowHours: 2,
        bookingCutoffMinutes: 30,
        allowPartialRoute: true,
      },
      isActive: true,
      isApproved: true,
      stats: { totalTrips: 248, totalPassengers: 1240, averageRating: 4.7, totalRatings: 124 },
    })

    console.log('🗺  Route created')

    // ── Generate Trips ─────────────────────────────────────────────────────────
    const today = new Date()
    const trips = []

    for (let d = 0; d < 14; d++) {
      const date = new Date(today)
      date.setDate(today.getDate() + d)

      for (const sched of route.schedules) {
        const [hours, minutes] = sched.departureTime.split(':').map(Number)
        const departureDateTime = new Date(date)
        departureDateTime.setHours(hours, minutes, 0, 0)

        const bookedSeats = Math.floor(Math.random() * 6)
        const trip = await Trip.create({
          routeId: route._id,
          driverId: driverUser._id,
          vehicleId: vehicle._id,
          date,
          departureTime: sched.departureTime,
          departureDateTime,
          totalSeats: vehicle.totalSeats,
          bookedSeats,
          fare: { basePrice: 350, surgeMultiplier: 1.0, effectivePrice: 350 },
          status: 'scheduled',
        })
        trips.push(trip)
      }
    }

    console.log(`📅 ${trips.length} trips generated`)

    // ── Create a sample completed booking ─────────────────────────────────────
    const pastDate = new Date()
    pastDate.setDate(pastDate.getDate() - 3)
    const pastTrip = await Trip.create({
      routeId: route._id,
      driverId: driverUser._id,
      vehicleId: vehicle._id,
      date: pastDate,
      departureTime: '06:00',
      departureDateTime: pastDate,
      totalSeats: 12,
      bookedSeats: 2,
      fare: { basePrice: 350, surgeMultiplier: 1.0, effectivePrice: 350 },
      status: 'completed',
      actualDepartureTime: pastDate,
      actualArrivalTime: new Date(pastDate.getTime() + 6 * 60 * 60 * 1000),
    })

    const booking = await Booking.create({
      riderId: riderUser._id,
      tripId: pastTrip._id,
      routeId: route._id,
      driverId: driverUser._id,
      vehicleId: vehicle._id,
      seatsBooked: 2,
      boardingStop: { name: 'Bangalore (Majestic)', coordinates: { lat: 12.9766, lng: 77.5713 }, order: 0 },
      alightingStop: { name: 'Chennai (CMBT)', coordinates: { lat: 13.0694, lng: 80.2119 }, order: 5 },
      pricing: { basePrice: 350, seatsBooked: 2, subtotal: 700, taxes: 35, totalAmount: 735, currency: 'INR' },
      payment: { status: 'paid', method: 'mock', transactionId: 'mock_seed_txn_001', paidAt: pastDate },
      status: 'completed',
      tripSnapshot: {
        date: pastDate,
        departureTime: '06:00',
        origin: 'Bangalore (Majestic)',
        destination: 'Chennai (CMBT)',
        driverName: driverUser.name,
        vehicleInfo: 'Tata Winger (KA01SX9999)',
      },
    })

    console.log('📋 Sample booking created')

    // ── Summary ────────────────────────────────────────────────────────────────
    console.log('\n✅ Seed complete!\n')
    console.log('═══════════════════════════════════════')
    console.log('  Demo Accounts')
    console.log('═══════════════════════════════════════')
    console.log('  Admin  →  admin@demo.com  / demo123')
    console.log('  Driver →  driver@demo.com / demo123')
    console.log('  Rider  →  rider@demo.com  / demo123')
    console.log('═══════════════════════════════════════')
    console.log(`  Route: Bangalore → Chennai`)
    console.log(`  Trips: ${trips.length} (next 14 days, 2/day)`)
    console.log(`  Bookings: 1 completed`)
    console.log('═══════════════════════════════════════\n')

    process.exit(0)
  } catch (err) {
    console.error('❌ Seed failed:', err)
    process.exit(1)
  }
}

seed()
