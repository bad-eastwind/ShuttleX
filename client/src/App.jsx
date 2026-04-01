import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Suspense, lazy, Component } from 'react'
import { SocketProvider } from './context/SocketContext'
import useAuthStore from './context/authStore'

const Landing         = lazy(() => import('./pages/Landing'))
const Login           = lazy(() => import('./pages/auth/Login'))
const Register        = lazy(() => import('./pages/auth/Register'))
const RiderDashboard  = lazy(() => import('./pages/rider/Dashboard'))
const SearchResults   = lazy(() => import('./pages/rider/SearchResults'))
const BookingDetail   = lazy(() => import('./pages/rider/BookingDetail'))
const MyBookings      = lazy(() => import('./pages/rider/MyBookings'))
const DriverDashboard = lazy(() => import('./pages/driver/Dashboard'))
const DriverRoutes    = lazy(() => import('./pages/driver/Routes'))
const CreateRoute     = lazy(() => import('./pages/driver/CreateRoute'))
const DriverTrips     = lazy(() => import('./pages/driver/Trips'))
const VehicleSetup    = lazy(() => import('./pages/driver/VehicleSetup'))
const DriverEarnings  = lazy(() => import('./pages/driver/Earnings'))
const AdminDashboard  = lazy(() => import('./pages/admin/Dashboard'))
const AdminUsers      = lazy(() => import('./pages/admin/Users'))
const AdminVehicles   = lazy(() => import('./pages/admin/Vehicles'))
const AdminRoutes     = lazy(() => import('./pages/admin/Routes'))
const AdminBookings   = lazy(() => import('./pages/admin/Bookings'))
const Profile         = lazy(() => import('./pages/Profile'))
const NotFound        = lazy(() => import('./pages/NotFound'))
const AppLayout       = lazy(() => import('./components/common/AppLayout'))

function PageLoader() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <div style={{ width: 40, height: 40, border: '2px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>Loading…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) { return { hasError: true, error } }
  componentDidCatch(error, info) { console.error('ShuttleX error:', error, info) }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 16, padding: 32, maxWidth: 540, width: '100%' }}>
          <h2 style={{ color: '#f87171', fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 20, marginBottom: 8 }}>Page crashed</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, marginBottom: 16 }}>Open DevTools → Console for the full trace.</p>
          <pre style={{ background: 'rgba(0,0,0,0.5)', borderRadius: 10, padding: 14, fontSize: 12, color: '#fca5a5', overflowX: 'auto', maxHeight: 160, marginBottom: 20 }}>
            {this.state.error?.message || String(this.state.error)}
          </pre>
          <button onClick={() => this.setState({ hasError: false, error: null })}
            style={{ background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: 'white', border: 'none', borderRadius: 10, padding: '10px 20px', cursor: 'pointer', marginRight: 10 }}>
            Try again
          </button>
          <button onClick={() => { window.location.href = '/' }}
            style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '10px 20px', cursor: 'pointer' }}>
            ← Home
          </button>
        </div>
      </div>
    )
  }
}

function ProtectedRoute({ children, roles }) {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function GuestRoute({ children }) {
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
        <Toaster position="top-right" toastOptions={{
          style: { background: '#111827', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'DM Sans, sans-serif' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }} />
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

              <Route path="/ride" element={<ProtectedRoute roles={['rider']}><AppLayout /></ProtectedRoute>}>
                <Route index               element={<RiderDashboard />} />
                <Route path="search"       element={<SearchResults />} />
                <Route path="bookings"     element={<MyBookings />} />
                <Route path="bookings/:id" element={<BookingDetail />} />
                <Route path="profile"      element={<Profile />} />
              </Route>

              <Route path="/driver" element={<ProtectedRoute roles={['driver']}><AppLayout /></ProtectedRoute>}>
                <Route index             element={<DriverDashboard />} />
                <Route path="routes"     element={<DriverRoutes />} />
                <Route path="routes/new" element={<CreateRoute />} />
                <Route path="trips"      element={<DriverTrips />} />
                <Route path="vehicle"    element={<VehicleSetup />} />
                <Route path="earnings"   element={<DriverEarnings />} />
                <Route path="profile"    element={<Profile />} />
              </Route>

              <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AppLayout /></ProtectedRoute>}>
                <Route index           element={<AdminDashboard />} />
                <Route path="users"    element={<AdminUsers />} />
                <Route path="vehicles" element={<AdminVehicles />} />
                <Route path="routes"   element={<AdminRoutes />} />
                <Route path="bookings" element={<AdminBookings />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </SocketProvider>
    </BrowserRouter>
  )
}
