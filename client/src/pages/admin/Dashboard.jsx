import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { FiUsers, FiTruck, FiMap, FiDollarSign, FiCalendar, FiArrowRight, FiAlertCircle, FiCheckCircle } from 'react-icons/fi'
import api from '../../utils/api'
import { StatCard, PageHeader, CardSkeleton } from '../../components/common/UI'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass px-3 py-2 text-sm">
      <p className="text-white/50 text-xs">{label}</p>
      <p className="font-bold text-gradient">₹{payload[0]?.value?.toLocaleString()}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState([])
  const [pending, setPending] = useState({ vehicles: 0, routes: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/analytics/revenue'),
      api.get('/admin/vehicles/pending'),
      api.get('/admin/routes/pending'),
    ]).then(([s, a, pv, pr]) => {
      setStats(s.data)
      const chart = a.data.monthly.map(m => ({
        month: MONTHS[(m._id.month || 1) - 1],
        revenue: m.revenue,
        bookings: m.bookings,
      }))
      setAnalytics(chart)
      setPending({ vehicles: pv.data.vehicles.length, routes: pr.data.routes.length })
    }).catch(() => { }).finally(() => setLoading(false))
  }, [])

  const statCards = stats ? [
    { icon: FiUsers, label: 'Total Users', value: stats.users, sub: `${stats.drivers} drivers · ${stats.riders} riders`, color: 'text-blue-400' },
    { icon: FiTruck, label: 'Active Vehicles', value: stats.vehicles, color: 'text-violet-400' },
    { icon: FiMap, label: 'Live Routes', value: stats.routes, color: 'text-emerald-400' },
    { icon: FiDollarSign, label: 'Total Revenue', value: `₹${(stats.revenue || 0).toLocaleString()}`, color: 'text-yellow-400' },
    { icon: FiCalendar, label: 'Bookings', value: stats.bookings, color: 'text-pink-400' },
    { icon: FiCalendar, label: 'Trips Completed', value: stats.trips, color: 'text-cyan-400' },
  ] : []

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <PageHeader title="Admin Dashboard" subtitle="Platform-wide overview & moderation" />

      {/* Alerts */}
      {(pending.vehicles > 0 || pending.routes > 0) && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-3 mb-6">
          {pending.vehicles > 0 && (
            <Link to="/admin/vehicles" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-sm hover:bg-yellow-500/15 transition-colors">
              <FiAlertCircle size={15} />
              {pending.vehicles} vehicle{pending.vehicles > 1 ? 's' : ''} awaiting verification
              <FiArrowRight size={13} />
            </Link>
          )}
          {pending.routes > 0 && (
            <Link to="/admin/routes" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm hover:bg-blue-500/15 transition-colors">
              <FiAlertCircle size={15} />
              {pending.routes} route{pending.routes > 1 ? 's' : ''} awaiting approval
              <FiArrowRight size={13} />
            </Link>
          )}
        </motion.div>
      )}

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {statCards.map(s => <StatCard key={s.label} {...s} />)}
        </motion.div>
      )}

      {/* Revenue Chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass p-6 mb-8">
        <h2 className="font-display font-semibold text-base mb-6">Monthly Revenue</h2>
        {analytics.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-white/30 text-sm">No data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="url(#barGrad)" radius={[4, 4, 0, 0]} />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.6} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Quick Nav */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { to: '/admin/users', icon: FiUsers, label: 'Manage Users', color: 'text-blue-400' },
          { to: '/admin/vehicles', icon: FiTruck, label: 'Verify Vehicles', color: 'text-violet-400', alert: pending.vehicles },
          { to: '/admin/routes', icon: FiMap, label: 'Approve Routes', color: 'text-emerald-400', alert: pending.routes },
          { to: '/admin/bookings', icon: FiCalendar, label: 'All Bookings', color: 'text-yellow-400' },
        ].map(({ to, icon: Icon, label, color, alert }) => (
          <Link key={to} to={to}>
            <motion.div whileHover={{ scale: 1.03 }} className="glass-hover p-5 flex flex-col items-center gap-2 text-center cursor-pointer relative">
              {alert > 0 && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center text-[10px] font-bold text-black">{alert}</div>
              )}
              <Icon className={color} size={22} />
              <span className="font-display font-semibold text-xs text-white/70">{label}</span>
            </motion.div>
          </Link>
        ))}
      </motion.div>
    </div>
  )
}
