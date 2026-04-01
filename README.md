# 🚌 ShuttleX — Full-Stack Uber Shuttle Clone

> Production-grade route-based shuttle booking platform built with MERN stack, real-time seat management, JWT auth, and dark glassmorphism UI.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Core Business Logic](#core-business-logic)
- [Real-time Events](#real-time-events)
- [Deployment](#deployment)

---

## 🧱 Tech Stack

| Layer       | Technology                            |
|-------------|---------------------------------------|
| Frontend    | React 18, Vite, TailwindCSS, Framer Motion |
| Backend     | Node.js, Express.js                   |
| Database    | MongoDB Atlas (Mongoose ODM)          |
| Auth        | JWT (jsonwebtoken) + bcryptjs         |
| Real-time   | Socket.io                             |
| State       | Zustand                               |
| Charts      | Recharts                              |
| Validation  | Joi (server), native (client)         |
| Security    | Helmet, express-rate-limit, CORS      |
| Fonts       | Syne (display) + DM Sans (body)       |

---

## 🗂 Project Structure

```
shuttleX/
├── server/                     # Express + Socket.io backend
│   ├── server.js               # Entry point
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── models/
│   │   ├── User.js             # User (rider/driver/admin)
│   │   ├── Vehicle.js          # Driver vehicles
│   │   ├── Route.js            # Shuttle routes with stops
│   │   ├── Trip.js             # Trip instances (date-specific)
│   │   ├── Booking.js          # Seat bookings
│   │   └── Review.js           # Ratings & reviews
│   ├── controllers/
│   │   ├── authController.js   # Register, login, profile
│   │   ├── tripController.js   # Search, generate, manage trips
│   │   └── bookingController.js # Book, cancel, payment
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── vehicles.js
│   │   ├── routes.js
│   │   ├── trips.js
│   │   ├── bookings.js
│   │   ├── reviews.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js             # JWT protect + role authorize
│   │   └── validate.js         # Joi schema validation
│   ├── socket/
│   │   └── index.js            # Socket.io event handlers
│   └── utils/
│       └── pricing.js          # Dynamic pricing engine
│
└── client/                     # React + Vite frontend
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx             # Router + protected routes
        ├── index.css           # Glassmorphism design system
        ├── context/
        │   ├── authStore.js    # Zustand auth state
        │   └── SocketContext.jsx
        ├── utils/
        │   └── api.js          # Axios instance + interceptors
        ├── components/
        │   └── common/
        │       ├── AppLayout.jsx   # Sidebar layout
        │       └── UI.jsx          # Shared components
        └── pages/
            ├── Landing.jsx
            ├── Profile.jsx
            ├── NotFound.jsx
            ├── auth/
            │   ├── Login.jsx
            │   └── Register.jsx
            ├── rider/
            │   ├── Dashboard.jsx
            │   ├── SearchResults.jsx
            │   ├── MyBookings.jsx
            │   └── BookingDetail.jsx
            ├── driver/
            │   ├── Dashboard.jsx
            │   ├── Routes.jsx
            │   ├── CreateRoute.jsx
            │   ├── Trips.jsx
            │   ├── VehicleSetup.jsx
            │   └── Earnings.jsx
            └── admin/
                ├── Dashboard.jsx
                ├── Users.jsx
                ├── Vehicles.jsx
                ├── Routes.jsx
                └── Bookings.jsx
```

---

## ✨ Features

### 🧍 Rider
- Register / Login with JWT
- Search shuttles by pickup → drop + date + seats
- Real-time seat availability (Socket.io)
- One-click booking with mock payment
- Seat lock (5-min hold during payment)
- View, track, and cancel bookings
- Cancellation with refund policy
- Rate driver after completed trip

### 🚐 Driver
- Register vehicle with amenities
- Multi-step route creation (origin → stops → destination)
- Flexible schedules (daily / weekdays / weekends / custom)
- Generate trips for date ranges (up to 30 days)
- Manage trip statuses (scheduled → boarding → in_progress → completed)
- View passenger manifest per trip
- Earnings dashboard with monthly chart

### 🛡 Admin
- Platform analytics dashboard
- Vehicle verification (approve / reject)
- Route approval workflow
- User management (activate / deactivate)
- All bookings with filters
- Monthly revenue chart

### ⚡ Real-time (Socket.io)
- Live seat count updates across all connected clients
- Driver GPS location broadcast to trip room
- Booking confirmation push events
- Automatic seat lock expiration & release

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.x
- MongoDB Atlas account (free tier works)
- npm or yarn

---

### 1. Clone & Install

```bash
# Clone
git clone <your-repo-url>
cd shuttleX

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

---

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/shuttlex
JWT_SECRET=replace_with_32_char_random_string_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
SEAT_LOCK_MINUTES=5
BOOKING_CUTOFF_MINUTES=30
```

> 💡 Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

---

### 3. Seed Demo Data (Optional)

```bash
cd server
node utils/seed.js
```

This creates:
- `admin@demo.com` / `demo123` → Admin
- `driver@demo.com` / `demo123` → Driver (verified vehicle + approved route + trips)
- `rider@demo.com` / `demo123` → Rider

---

### 4. Run Development Servers

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
# Server: http://localhost:5000
# Health: http://localhost:5000/health
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
# App: http://localhost:5173
```

---

## 🔐 Environment Variables

| Variable               | Required | Description                              |
|------------------------|----------|------------------------------------------|
| `PORT`                 | No       | Server port (default: 5000)              |
| `MONGODB_URI`          | Yes      | MongoDB connection string                |
| `JWT_SECRET`           | Yes      | 32+ char secret for JWT signing          |
| `JWT_EXPIRE`           | No       | Token expiry (default: 7d)               |
| `CLIENT_URL`           | Yes      | Frontend URL for CORS                    |
| `NODE_ENV`             | No       | `development` or `production`            |
| `SEAT_LOCK_MINUTES`    | No       | Seat hold duration during payment (def: 5)|
| `BOOKING_CUTOFF_MINUTES`| No      | Cutoff before departure (default: 30)    |
| `GOOGLE_MAPS_API_KEY`  | No       | For polyline/geocoding (optional)        |

---

## 📡 API Documentation

### Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

---

### 🔐 Auth

| Method | Endpoint           | Auth | Description          |
|--------|--------------------|------|----------------------|
| POST   | `/auth/register`   | No   | Register user        |
| POST   | `/auth/login`      | No   | Login, get token     |
| GET    | `/auth/me`         | Yes  | Current user         |
| PUT    | `/auth/profile`    | Yes  | Update profile       |
| PUT    | `/auth/password`   | Yes  | Change password      |

**Register:**
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "phone": "+91 98765 43210",
  "role": "rider"   // "rider" | "driver"
}
```

**Login Response:**
```json
{
  "token": "eyJhbGci...",
  "user": { "_id": "...", "name": "John", "role": "rider", ... }
}
```

---

### 🚗 Vehicles (Driver only)

| Method | Endpoint         | Description               |
|--------|------------------|---------------------------|
| POST   | `/vehicles`      | Register vehicle          |
| GET    | `/vehicles/my`   | Get driver's vehicles     |
| GET    | `/vehicles/:id`  | Get vehicle by ID         |
| PUT    | `/vehicles/:id`  | Update vehicle            |

**Create Vehicle:**
```json
POST /api/vehicles
{
  "type": "van",
  "make": "Tata",
  "model": "Winger",
  "year": 2022,
  "color": "White",
  "licensePlate": "KA01AB1234",
  "totalSeats": 12,
  "amenities": { "ac": true, "wifi": false, "usbCharging": true }
}
```

---

### 🗺 Routes (Driver)

| Method | Endpoint               | Description             |
|--------|------------------------|-------------------------|
| POST   | `/routes`              | Create route            |
| GET    | `/routes`              | List public routes      |
| GET    | `/routes/my`           | Driver's own routes     |
| GET    | `/routes/:id`          | Route detail            |
| PUT    | `/routes/:id`          | Update route            |
| PATCH  | `/routes/:id/toggle`   | Toggle active/inactive  |

**Create Route:**
```json
POST /api/routes
{
  "vehicleId": "6789...",
  "title": "Bangalore → Chennai Express",
  "origin": {
    "name": "Bangalore",
    "coordinates": { "lat": 12.9716, "lng": 77.5946 }
  },
  "destination": {
    "name": "Chennai",
    "coordinates": { "lat": 13.0827, "lng": 80.2707 }
  },
  "stops": [
    { "name": "Electronic City", "coordinates": { "lat": 12.8399, "lng": 77.6770 }, "order": 1, "arrivalOffset": 30 }
  ],
  "schedules": [
    { "type": "daily", "departureTime": "06:00" }
  ],
  "pricing": {
    "basePrice": 350,
    "pricePerKm": 0,
    "peakHourMultiplier": 1.2,
    "peakHours": [{ "start": "07:00", "end": "10:00" }]
  },
  "totalDistanceKm": 346,
  "totalDurationMin": 360
}
```

---

### 🗓 Trips

| Method | Endpoint                    | Auth   | Description              |
|--------|-----------------------------|--------|--------------------------|
| GET    | `/trips/search`             | No     | Search available trips   |
| GET    | `/trips/driver/my-trips`    | Driver | Driver's trips           |
| POST   | `/trips/generate`           | Driver | Generate from schedule   |
| GET    | `/trips/:id`                | No     | Trip details             |
| GET    | `/trips/:id/bookings`       | Driver | Passengers for trip      |
| PATCH  | `/trips/:id/status`         | Driver | Update trip status       |

**Search Trips:**
```
GET /api/trips/search?originLat=12.9716&originLng=77.5946&destinationLat=13.0827&destinationLng=80.2707&date=2025-02-15&seats=2&sortBy=price
```

**Response:**
```json
{
  "count": 3,
  "trips": [
    {
      "tripId": "...",
      "route": { "title": "...", "origin": {...}, "destination": {...} },
      "driver": { "name": "...", "averageRating": 4.8 },
      "vehicle": { "make": "Tata", "amenities": { "ac": true } },
      "departureTime": "06:00",
      "availableSeats": 8,
      "totalSeats": 12,
      "pricing": { "pricePerSeat": 350, "totalPrice": 700, "currency": "INR" }
    }
  ]
}
```

**Generate Trips:**
```json
POST /api/trips/generate
{
  "routeId": "6789...",
  "startDate": "2025-02-15",
  "endDate": "2025-02-28"
}
```

---

### 📋 Bookings

| Method | Endpoint                          | Auth  | Description          |
|--------|-----------------------------------|-------|----------------------|
| POST   | `/bookings`                       | Rider | Create booking       |
| GET    | `/bookings/my-bookings`           | Yes   | My bookings          |
| GET    | `/bookings/:id`                   | Yes   | Booking detail       |
| POST   | `/bookings/:id/confirm-payment`   | Rider | Confirm payment      |
| POST   | `/bookings/:id/cancel`            | Yes   | Cancel booking       |

**Create Booking:**
```json
POST /api/bookings
{
  "tripId": "6789...",
  "seatsBooked": 2,
  "boardingStop": { "name": "Bangalore", "coordinates": { "lat": 12.97, "lng": 77.59 }, "order": 0 },
  "alightingStop": { "name": "Chennai", "coordinates": { "lat": 13.08, "lng": 80.27 }, "order": 2 },
  "paymentMethod": "mock"
}
```

**Response (mock payment auto-confirms):**
```json
{
  "message": "Booking confirmed!",
  "booking": {
    "bookingRef": "SX-LK3M2X-AB4C",
    "status": "confirmed",
    "seatsBooked": 2,
    "pricing": { "totalAmount": 735, "subtotal": 700, "taxes": 35 },
    "payment": { "status": "paid", "method": "mock" }
  }
}
```

**Cancel Booking:**
```json
POST /api/bookings/:id/cancel
{ "reason": "Change of plans" }

// Response
{
  "refundAmount": 735,
  "penalty": 0,
  "isFreeCancellation": true
}
```

---

### ⭐ Reviews

| Method | Endpoint              | Auth | Description        |
|--------|-----------------------|------|--------------------|
| POST   | `/reviews`            | Yes  | Submit review      |
| GET    | `/reviews/user/:id`   | No   | User's reviews     |
| GET    | `/reviews/route/:id`  | No   | Route reviews      |

```json
POST /api/reviews
{
  "bookingId": "6789...",
  "overallScore": 5,
  "subScores": { "punctuality": 5, "cleanliness": 4, "drivingSkill": 5 },
  "comment": "Smooth ride, very punctual!"
}
```

---

### 🛡 Admin

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | `/admin/stats`                  | Platform stats           |
| GET    | `/admin/users`                  | All users (paginated)    |
| PATCH  | `/admin/users/:id/toggle`       | Activate/deactivate user |
| GET    | `/admin/vehicles/pending`       | Pending verifications    |
| PATCH  | `/admin/vehicles/:id/verify`    | Verify/reject vehicle    |
| GET    | `/admin/routes/pending`         | Pending route approvals  |
| PATCH  | `/admin/routes/:id/approve`     | Approve/reject route     |
| GET    | `/admin/bookings`               | All bookings             |
| GET    | `/admin/analytics/revenue`      | Monthly revenue data     |

---

## 🗄 Database Schema

### User
```
role: rider | driver | admin
name, email, password (hashed), phone
averageRating, totalRatings
driverProfile: { licenseNumber, isProfileComplete, totalTripsCompleted, totalEarnings }
riderProfile: { totalRides, totalSpent }
isVerified, isActive
```

### Vehicle
```
driverId → User
type: sedan | suv | van | minibus | bus | luxury_van
make, model, year, color, licensePlate
totalSeats (integer, validated)
amenities: { ac, wifi, usbCharging, bottledWater, luggageSpace, musicSystem, gps }
isVerified, isActive, verifiedAt, verifiedBy
```

### Route
```
driverId → User, vehicleId → Vehicle
origin: { name, address, coordinates: { lat, lng }, placeId }
destination: { name, address, coordinates: { lat, lng } }
stops[]: { name, coordinates, order, arrivalOffset, priceFromStart }
schedules[]: { type, days[], departureTime, isActive }
pricing: { basePrice, pricePerKm, currency, peakHourMultiplier, peakHours[] }
settings: { maxSeatsPerBooking, cancellationWindowHours, bookingCutoffMinutes }
polyline, pathCoordinates[], totalDistanceKm, totalDurationMin
isActive, isApproved
```

### Trip
```
routeId → Route, driverId → User, vehicleId → Vehicle
date, departureTime, departureDateTime
totalSeats, bookedSeats, lockedSeats
seatLocks[]: { userId, seats, lockedAt, expiresAt, lockId }
status: scheduled | boarding | in_progress | completed | cancelled
fare: { basePrice, surgeMultiplier, effectivePrice }
currentLocation: { lat, lng, updatedAt }
```

### Booking
```
riderId → User, tripId → Trip, routeId → Route, driverId → User
bookingRef (auto-generated: SX-XXXXX-XXXX)
seatsBooked, boardingStop, alightingStop
pricing: { basePrice, subtotal, taxes, discount, totalAmount, currency }
payment: { status, method, transactionId, paidAt, refundedAt, refundAmount }
status: pending | confirmed | boarded | completed | cancelled | no_show | expired
cancellation: { requestedAt, reason, penalty, refundAmount }
riderRating, driverRating
tripSnapshot (denormalized for history)
```

---

## ⚙️ Core Business Logic

### 1. Route Matching (Trip Search)
```
For each scheduled trip on the requested date:
  1. Check pickup point is within 2km of any route stop
  2. Check dropoff point is within 2km of any route stop
  3. Ensure pickup stop order < dropoff stop order (correct direction)
  4. Check availableSeats >= requestedSeats
  5. Calculate partial-route price (segment fraction × base price)
```

### 2. Seat Locking (Prevents Race Conditions)
```
On booking attempt:
  1. Clean expired locks from trip document
  2. Calculate: available = totalSeats - bookedSeats - lockedSeats
  3. If available >= requested → atomically add lock with UUID + expiry
  4. Payment window: 5 minutes (configurable)
  5. On success: convert lock → booked seats
  6. On timeout: Socket.io cleanup job releases lock every 60 seconds
```

### 3. Dynamic Pricing
```
price = basePrice × segmentFraction
if (pricePerKm > 0): price += pricePerKm × segmentKm
if (isPeakHour): price × peakHourMultiplier
if (surgeMultiplier > 1): price × surgeMultiplier
```

### 4. Cancellation Policy
```
hoursUntilDeparture > cancellationWindowHours → 100% refund
hoursUntilDeparture <= cancellationWindowHours → 50% refund + 50% penalty
```

---

## ⚡ Real-time Events (Socket.io)

### Client → Server
| Event              | Payload               | Description                    |
|--------------------|-----------------------|--------------------------------|
| `trip:join`        | `tripId`              | Subscribe to trip updates      |
| `trip:leave`       | `tripId`              | Unsubscribe                    |
| `driver:location`  | `{tripId, lat, lng}`  | Driver broadcasts GPS          |
| `seats:getStatus`  | `tripId`              | Request current seat state     |
| `booking:join`     | `bookingId`           | Join booking chat room         |

### Server → Client
| Event                   | Payload                              | Description               |
|-------------------------|--------------------------------------|---------------------------|
| `seats:updated`         | `{tripId, availableSeats, total}`    | Seat count changed        |
| `driver:locationUpdated`| `{tripId, lat, lng, timestamp}`      | Driver moved              |
| `booking:confirmed`     | `{bookingId, bookingRef, tripId}`    | Payment confirmed         |
| `trip:statusUpdated`    | `{tripId, status, timestamp}`        | Trip status changed       |

---

## 🚀 Deployment

### Frontend → Vercel

```bash
cd client
npm run build

# vercel.json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Set env var in Vercel: `VITE_API_URL=https://your-backend.railway.app`

Update `client/src/utils/api.js`:
```js
baseURL: import.meta.env.VITE_API_URL + '/api'
```

---

### Backend → Railway / Render

```bash
# Render: set build command
npm install

# Start command
node server.js

# Environment variables (add all from .env.example)
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
CLIENT_URL=https://your-app.vercel.app
```

---

### MongoDB Atlas

1. Create free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create database user
3. Whitelist `0.0.0.0/0` (or specific IPs)
4. Copy connection string → `MONGODB_URI`

---

## 🔑 Default Roles & Permissions

| Action                    | Rider | Driver | Admin |
|---------------------------|-------|--------|-------|
| Search trips              | ✅    | ✅     | ✅    |
| Book seats                | ✅    | ❌     | ❌    |
| Create routes             | ❌    | ✅     | ❌    |
| Generate trips            | ❌    | ✅     | ❌    |
| Verify vehicles           | ❌    | ❌     | ✅    |
| Approve routes            | ❌    | ❌     | ✅    |
| View all bookings         | ❌    | ❌     | ✅    |
| Deactivate users          | ❌    | ❌     | ✅    |

---

## 🧪 Testing the Flow

### Complete end-to-end test:

```
1. Register as Driver → /register (role: driver)
2. Login → /driver
3. Add Vehicle → /driver/vehicle (fill form, submit)
4. Login as Admin → admin@demo.com / demo123
5. Verify Vehicle → /admin/vehicles (click Verify)
6. Back to Driver → Complete profile at /driver/profile
7. Create Route → /driver/routes/new (4-step wizard)
8. Admin Approves Route → /admin/routes
9. Driver Generates Trips → /driver/routes → Generate Trips
10. Register as Rider → /register (role: rider)
11. Search → /ride → fill form → Search Shuttles
12. Select trip → Book → Confirm (mock payment auto-succeeds)
13. View booking → /ride/bookings → click booking
14. After trip: Rate driver → Rate Ride button
```

---

## 📦 Key Dependencies

### Server
- `express` — HTTP framework
- `mongoose` — MongoDB ODM
- `socket.io` — WebSocket server
- `jsonwebtoken` — JWT auth
- `bcryptjs` — Password hashing
- `joi` — Request validation
- `helmet` — Security headers
- `express-rate-limit` — Rate limiting
- `uuid` — Seat lock IDs

### Client
- `react-router-dom` — Client routing
- `zustand` — Global state (auth)
- `axios` — HTTP client
- `socket.io-client` — Real-time
- `framer-motion` — Animations
- `recharts` — Dashboard charts
- `react-hot-toast` — Notifications
- `react-icons` — Icon set
- `date-fns` — Date formatting

---

## 🔮 Extending the Project

### Add Google Maps geocoding:
```js
// In CreateRoute.jsx, replace manual lat/lng with:
const { Loader } = require('@googlemaps/js-api-loader')
const loader = new Loader({ apiKey: import.meta.env.VITE_MAPS_KEY })
const geocoder = new google.maps.Geocoder()
geocoder.geocode({ address: form.from }, (results) => {
  const { lat, lng } = results[0].geometry.location
  setForm({ ...form, fromCoords: { lat: lat(), lng: lng() } })
})
```

### Add Razorpay payments:
```js
// server/controllers/bookingController.js
const Razorpay = require('razorpay')
const rz = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
const order = await rz.orders.create({ amount: totalAmount * 100, currency: 'INR', receipt: bookingRef })
```

### Add push notifications:
```js
// Use FCM token stored on User model
const admin = require('firebase-admin')
await admin.messaging().send({ token: user.fcmToken, notification: { title, body } })
```

---

## 📄 License

MIT — Free to use, modify, and distribute.

---

Built with ❤️ by Eastwind
