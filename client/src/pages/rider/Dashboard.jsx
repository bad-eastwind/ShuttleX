import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiSearch, FiCalendar, FiMapPin, FiClock, FiArrowRight, FiUsers } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import useAuthStore from '../../context/authStore'
import { StatCard, StatusBadge, CardSkeleton, EmptyState } from '../../components/common/UI'

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const fade = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }

export default function RiderDashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchForm, setSearchForm] = useState({
    from: '', to: '',
    date: new Date().toISOString().split('T')[0],
    seats: 1,
    fromCoords: null, toCoords: null,
  })

  useEffect(() => {
    api.get('/bookings/my-bookings?limit=4')
      .then(r => setRecentBookings(r.data.bookings))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    // For demo: use Bangalore coords if no geocode
    const params = new URLSearchParams({
      originLat: searchForm.fromCoords?.lat || 12.9716,
      originLng: searchForm.fromCoords?.lng || 77.5946,
      destinationLat: searchForm.toCoords?.lat || 13.0827,
      destinationLng: searchForm.toCoords?.lng || 80.2707,
      date: searchForm.date,
      seats: searchForm.seats,
      sortBy: 'time',
      fromName: searchForm.from,
      toName: searchForm.to,
    })
    navigate(`/ride/search?${params}`)
  }

  const stats = [
    { icon: FiCalendar, label: 'Total Rides', value: user?.riderProfile?.totalRides || 0, color: 'text-blue-400' },
    { icon: FiMapPin, label: 'Total Spent', value: `₹${user?.riderProfile?.totalSpent || 0}`, color: 'text-violet-400' },
    { icon: FiUsers, label: 'Rating', value: user?.averageRating ? `${user.averageRating}★` : '—', color: 'text-yellow-400' },
  ]

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      {/* Greeting */}
      <motion.div variants={stagger} initial="hidden" animate="show" className="mb-8">
        <motion.div variants={fade}>
          <h1 className="font-display font-bold text-3xl md:text-4xl mb-1">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-white/40 text-sm">{format(new Date(), 'EEEE, MMMM do yyyy')}</p>
        </motion.div>
      </motion.div>

      {/* Search Card */}
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass p-6 md:p-8 mb-8">
        <h2 className="font-display font-semibold text-lg mb-5 flex items-center gap-2">
          <FiSearch className="text-blue-400" size={18} /> Find your shuttle
        </h2>
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="input-label">From</label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 text-sm" />
                <input className="input pl-9" placeholder="Origin city"
                  value={searchForm.from} onChange={e => setSearchForm({ ...searchForm, from: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="input-label">To</label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-violet-400 text-sm" />
                <input className="input pl-9" placeholder="Destination city"
                  value={searchForm.to} onChange={e => setSearchForm({ ...searchForm, to: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="input-label">Date</label>
              <div className="relative">
                <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input type="date" className="input pl-9" value={searchForm.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setSearchForm({ ...searchForm, date: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="input-label">Seats</label>
              <select className="input" value={searchForm.seats}
                onChange={e => setSearchForm({ ...searchForm, seats: e.target.value })}>
                {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2 px-8">
            <FiSearch size={15} /> Search Shuttles <FiArrowRight size={15} />
          </button>
        </form>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-4 mb-8">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </motion.div>

      {/* Recent Bookings */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg">Recent Bookings</h2>
          <Link to="/ride/bookings" className="text-blue-400 hover:text-blue-300 text-sm font-display font-medium flex items-center gap-1 transition-colors">
            View all <FiArrowRight size={13} />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
        ) : recentBookings.length === 0 ? (
          <EmptyState icon={FiCalendar} title="No bookings yet"
            desc="Search for a shuttle route and book your first ride"
            action={<button onClick={() => navigate('/ride/search?fromName=Bangalore&toName=Chennai&date=' + new Date().toISOString().split('T')[0] + '&seats=1&originLat=12.9716&originLng=77.5946&destinationLat=13.0827&destinationLng=80.2707')} className="btn-primary">Find a Shuttle</button>} />
        ) : (
          <div className="space-y-3">
            {recentBookings.map(b => (
              <Link key={b._id} to={`/ride/bookings/${b._id}`}>
                <motion.div whileHover={{ x: 4 }} className="glass-hover p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-grad-neon flex items-center justify-center shrink-0 text-sm font-bold">
                    {b.tripSnapshot?.origin?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-sm truncate">
                      {b.tripSnapshot?.origin} → {b.tripSnapshot?.destination}
                    </p>
                    <p className="text-white/40 text-xs flex items-center gap-1 mt-0.5">
                      <FiClock size={11} />
                      {b.tripSnapshot?.date ? format(new Date(b.tripSnapshot.date), 'dd MMM yyyy') : '—'} · {b.tripSnapshot?.departureTime}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusBadge status={b.status} />
                    <p className="text-white/40 text-xs mt-1">₹{b.pricing?.totalAmount}</p>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
