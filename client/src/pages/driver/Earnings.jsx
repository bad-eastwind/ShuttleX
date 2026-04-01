import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts'
import { FiDollarSign, FiTrendingUp, FiCalendar, FiUsers } from 'react-icons/fi'
import api from '../../utils/api'
import useAuthStore from '../../context/authStore'
import { StatCard, PageHeader, CardSkeleton } from '../../components/common/UI'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass px-3 py-2 text-sm">
      <p className="text-white/50 text-xs mb-1">{label}</p>
      <p className="font-display font-bold text-gradient">₹{payload[0]?.value?.toLocaleString()}</p>
    </div>
  )
}

export default function DriverEarnings() {
  const { user } = useAuthStore()
  const [chartData, setChartData] = useState([])
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      // Fetch driver's own completed bookings for the chart
      api.get('/bookings/my-bookings?limit=50').catch(() => ({ data: { bookings: [] } })),
    ]).then(([bookingsRes]) => {
      const bookings = bookingsRes.data.bookings || []

      // Build monthly chart from driver's bookings where they are the driver
      const monthMap = {}
      bookings
        .filter(b => b.status === 'completed' && b.payment?.status === 'paid')
        .forEach(b => {
          const month = MONTHS[new Date(b.createdAt).getMonth()]
          if (!monthMap[month]) monthMap[month] = { month, revenue: 0, trips: 0 }
          monthMap[month].revenue += Math.round((b.pricing?.totalAmount || 0) * 0.92)
          monthMap[month].trips += 1
        })

      setChartData(Object.values(monthMap))
      setRecentBookings(bookings.filter(b => b.status === 'completed').slice(0, 6))
    }).finally(() => setLoading(false))
  }, [])

  const totalEarnings = user?.driverProfile?.totalEarnings || 0
  const tripsCompleted = user?.driverProfile?.totalTripsCompleted || 0
  const avgPerTrip = tripsCompleted > 0 ? Math.round(totalEarnings / tripsCompleted) : 0

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <PageHeader title="Earnings" subtitle="Track your income and trip performance" />

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiDollarSign} label="Total Earned"  value={`₹${totalEarnings.toLocaleString()}`} color="text-emerald-400" />
        <StatCard icon={FiCalendar}   label="Trips Done"    value={tripsCompleted}                        color="text-blue-400" />
        <StatCard icon={FiTrendingUp} label="Avg per Trip"  value={`₹${avgPerTrip}`}                     color="text-violet-400" />
        <StatCard icon={FiUsers}      label="Rating"        value={user?.averageRating ? `${user.averageRating}★` : '—'} color="text-yellow-400" />
      </motion.div>

      {/* Chart */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass p-6 mb-8">
        <h2 className="font-display font-semibold text-base mb-6">Monthly Revenue (after platform fee)</h2>
        {loading ? (
          <div className="h-48 flex items-center justify-center">
            <span className="w-6 h-6 border-2 border-white/20 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-white/30 text-sm">
            No completed trips yet — earnings will appear here once trips are marked complete.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#earningsGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Payout info */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="glass p-5 mb-8 border border-emerald-500/10">
        <h3 className="font-display font-semibold text-sm text-emerald-400 mb-2">💳 Payout Info</h3>
        <p className="text-white/50 text-sm leading-relaxed">
          Earnings are settled weekly every Monday. Platform fee: <strong className="text-white/80">8%</strong>.
          Add your bank account in settings to enable automatic payouts.
        </p>
        <button className="btn-secondary text-xs mt-3 px-4 py-2">Add Bank Account →</button>
      </motion.div>

      {/* Recent */}
      <div>
        <h2 className="font-display font-semibold text-base mb-4">Recent Completed Trips</h2>
        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
        ) : recentBookings.length === 0 ? (
          <div className="text-center text-white/30 text-sm py-8 glass rounded-2xl">
            No completed trips yet. Trips appear here after you mark them as completed.
          </div>
        ) : (
          <div className="space-y-2">
            {recentBookings.map(b => (
              <div key={b._id} className="glass-hover p-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 flex items-center justify-center shrink-0">
                  <FiDollarSign className="text-emerald-400" size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-sm truncate">
                    {b.tripSnapshot?.origin} → {b.tripSnapshot?.destination}
                  </p>
                  <p className="text-white/40 text-xs">{b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''} · {b.bookingRef}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-emerald-400">
                    +₹{Math.round((b.pricing?.totalAmount || 0) * 0.92)}
                  </p>
                  <p className="text-white/30 text-xs">after 8% fee</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
