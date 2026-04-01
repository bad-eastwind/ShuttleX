import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { SocketProvider } from './context/SocketContext'
import useAuthStore from './context/authStore'

// Pages
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import RiderDashboard from './pages/rider/Dashboard'
import SearchResults from './pages/rider/SearchResults'
import BookingDetail from './pages/rider/BookingDetail'
import MyBookings from './pages/rider/MyBookings'
import DriverDashboard from './pages/driver/Dashboard'
import DriverRoutes from './pages/driver/Routes'
import CreateRoute from './pages/driver/CreateRoute'
import DriverTrips from './pages/driver/Trips'
import VehicleSetup from './pages/driver/VehicleSetup'
import DriverEarnings from './pages/driver/Earnings'
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminVehicles from './pages/admin/Vehicles'
import AdminRoutes from './pages/admin/Routes'
import AdminBookings from './pages/admin/Bookings'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

// Layout
import AppLayout from './components/common/AppLayout'

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

const GuestRoute = ({ children }) => {
  const { user } = useAuthStore()
  if (user) {
    if (user.role === 'driver') return <Navigate to="/driver" replace />
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    return <Navigate to="/ride" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <SocketProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#111827', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'DM Sans, sans-serif' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />

        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />

        <Routes>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

          {/* Rider */}
          <Route path="/ride" element={<ProtectedRoute roles={['rider']}><AppLayout /></ProtectedRoute>}>
            <Route index element={<RiderDashboard />} />
            <Route path="search" element={<SearchResults />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route path="bookings/:id" element={<BookingDetail />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Driver */}
          <Route path="/driver" element={<ProtectedRoute roles={['driver']}><AppLayout /></ProtectedRoute>}>
            <Route index element={<DriverDashboard />} />
            <Route path="routes" element={<DriverRoutes />} />
            <Route path="routes/new" element={<CreateRoute />} />
            <Route path="trips" element={<DriverTrips />} />
            <Route path="vehicle" element={<VehicleSetup />} />
            <Route path="earnings" element={<DriverEarnings />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AppLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="vehicles" element={<AdminVehicles />} />
            <Route path="routes" element={<AdminRoutes />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </SocketProvider>
    </BrowserRouter>
  )
}
