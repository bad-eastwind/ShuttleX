import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTruck, FiMap, FiCalendar, FiDollarSign, FiPlus, FiArrowRight, FiAlertCircle, FiCheckCircle, FiUsers, FiClock } from 'react-icons/fi'
import { format } from 'date-fns'
import api from '../../utils/api'
import useAuthStore from '../../context/authStore'
import { StatCard, StatusBadge, CardSkeleton, EmptyState } from '../../components/common/UI'

export default function DriverDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [data, setData] = useState({ trips: [], vehicle: null, routes: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/trips/driver/my-trips?limit=5&status=scheduled'),
      api.get('/vehicles/my'),
      api.get('/routes/my'),
    ]).then(([trips, vehicles, routes]) => {
      setData({
        trips: trips.data.trips,
        vehicle: vehicles.data.vehicles?.[0] || null,
        routes: routes.data.routes || [],
      })
    }).catch(() => { }).finally(() => setLoading(false))
  }, [])

  const isProfileComplete = user?.driverProfile?.isProfileComplete
  const hasVerifiedVehicle = data.vehicle?.isVerified
  const hasActiveRoute = data.routes.some(r => r.isActive && r.isApproved)

  const stats = [
    { icon: FiCalendar, label: 'Trips Completed', value: user?.driverProfile?.totalTripsCompleted || 0, color: 'text-blue-400' },
    { icon: FiDollarSign, label: 'Total Earnings', value: `₹${user?.driverProfile?.totalEarnings || 0}`, color: 'text-emerald-400' },
    { icon: FiUsers, label: 'Rating', value: user?.averageRating ? `${user.averageRating}★` : '—', color: 'text-yellow-400' },
    { icon: FiMap, label: 'Active Routes', value: data.routes.filter(r => r.isActive && r.isApproved).length, color: 'text-violet-400' },
  ]

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl mb-1">
          Driver Hub,{' '}
          <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
        </h1>
        <p className="text-white/40 text-sm">{format(new Date(), 'EEEE, MMMM do yyyy')}</p>
      </div>

      {/* Setup checklist */}
      {(!isProfileComplete || !hasVerifiedVehicle || !hasActiveRoute) && !loading && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="glass p-5 mb-8 border border-yellow-500/20">
          <h2 className="font-display font-semibold text-sm text-yellow-400 mb-4 flex items-center gap-2">
            <FiAlertCircle size={15} /> Complete setup to start earning
          </h2>
          <div className="space-y-3">
            {[
              { done: isProfileComplete, label: 'Complete driver profile', link: '/driver/profile' },
              { done: hasVerifiedVehicle, label: 'Register & verify your vehicle', link: '/driver/vehicle' },
              { done: hasActiveRoute, label: 'Create and activate a route', link: '/driver/routes/new' },
            ].map(({ done, label, link }) => (
              <Link key={label} to={link} className={`flex items-center gap-3 text-sm transition-colors ${done ? 'text-white/30 pointer-events-none' : 'text-white/70 hover:text-white'}`}>
                {done
                  ? <FiCheckCircle className="text-emerald-400 shrink-0" size={16} />
                  : <div className="w-4 h-4 rounded-full border border-white/30 shrink-0 flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-white/30" /></div>
                }
                <span className={done ? 'line-through' : ''}>{label}</span>
                {!done && <FiArrowRight size={13} className="ml-auto" />}
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </motion.div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { to: '/driver/routes/new', icon: FiPlus, label: 'New Route', color: 'text-blue-400' },
          { to: '/driver/trips', icon: FiCalendar, label: 'View Trips', color: 'text-violet-400' },
          { to: '/driver/vehicle', icon: FiTruck, label: 'Vehicle', color: 'text-emerald-400' },
          { to: '/driver/earnings', icon: FiDollarSign, label: 'Earnings', color: 'text-yellow-400' },
        ].map(({ to, icon: Icon, label, color }) => (
          <Link key={to} to={to}>
            <motion.div whileHover={{ scale: 1.03, y: -2 }} className="glass-hover p-4 flex flex-col items-center gap-2 text-center cursor-pointer">
              <Icon className={color} size={22} />
              <span className="font-display font-semibold text-xs text-white/70">{label}</span>
            </motion.div>
          </Link>
        ))}
      </motion.div>

      {/* Upcoming Trips */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg">Upcoming Trips</h2>
          <Link to="/driver/trips" className="text-blue-400 text-sm font-display font-medium flex items-center gap-1 hover:text-blue-300 transition-colors">
            View all <FiArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
        ) : data.trips.length === 0 ? (
          <EmptyState icon={FiCalendar} title="No upcoming trips"
            desc="Generate trips from your active routes to see them here"
            action={<Link to="/driver/trips" className="btn-primary text-sm">Manage Trips</Link>} />
        ) : (
          <div className="space-y-3">
            {data.trips.map(trip => (
              <motion.div key={trip._id} whileHover={{ x: 3 }} className="glass-hover p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-grad-neon flex items-center justify-center shrink-0 font-mono font-bold text-sm">
                  {trip.departureTime?.split(':')[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-sm">{trip.routeId?.title || 'Route'}</p>
                  <p className="text-white/40 text-xs flex items-center gap-1 mt-0.5">
                    <FiClock size={11} />
                    {trip.date ? format(new Date(trip.date), 'dd MMM') : '—'} · {trip.departureTime}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-semibold text-sm">{trip.bookedSeats}/{trip.totalSeats}</p>
                  <p className="text-white/30 text-xs">seats</p>
                </div>
                <StatusBadge status={trip.status} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
