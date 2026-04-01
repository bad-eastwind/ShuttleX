import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiCalendar, FiClock, FiArrowRight, FiRefreshCw } from 'react-icons/fi'
import { format } from 'date-fns'
import api from '../../utils/api'
import { StatusBadge, EmptyState, CardSkeleton, PageHeader } from '../../components/common/UI'

const STATUSES = ['all', 'confirmed', 'pending', 'completed', 'cancelled']

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchBookings = async (status = filter, pg = page) => {
    setLoading(true)
    try {
      const params = { page: pg, limit: 10 }
      if (status !== 'all') params.status = status
      const { data } = await api.get('/bookings/my-bookings', { params })
      setBookings(data.bookings)
      setTotal(data.total)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchBookings() }, [filter, page])

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <PageHeader title="My Bookings" subtitle={`${total} total bookings`}
        action={<button onClick={() => fetchBookings()} className="btn-ghost flex items-center gap-2 text-sm"><FiRefreshCw size={14} />Refresh</button>} />

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {STATUSES.map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold capitalize transition-all ${
              filter === s ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'glass text-white/50 hover:text-white/80'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(5)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : bookings.length === 0 ? (
        <EmptyState icon={FiCalendar} title="No bookings found"
          desc={filter !== 'all' ? `No ${filter} bookings` : 'Book your first shuttle ride!'}
          action={filter !== 'all' ? <button onClick={() => setFilter('all')} className="btn-ghost">Clear filter</button> : null} />
      ) : (
        <div className="space-y-3">
          {bookings.map((b, i) => (
            <motion.div key={b._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Link to={`/ride/bookings/${b._id}`}>
                <div className="glass-hover p-5">
                  {/* Ref + status */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs text-white/40 bg-white/[0.05] px-2 py-0.5 rounded">{b.bookingRef}</span>
                    <StatusBadge status={b.status} />
                  </div>

                  {/* Route */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                        <span className="font-display font-semibold text-sm truncate">{b.tripSnapshot?.origin}</span>
                      </div>
                      <div className="ml-1 w-0.5 h-3 bg-white/10 my-0.5" />
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                        <span className="font-display font-semibold text-sm truncate">{b.tripSnapshot?.destination}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display font-bold text-lg text-gradient">₹{b.pricing?.totalAmount}</p>
                      <p className="text-white/30 text-xs">{b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-xs text-white/40">
                    <span className="flex items-center gap-1">
                      <FiClock size={11} />
                      {b.tripSnapshot?.date ? format(new Date(b.tripSnapshot.date), 'dd MMM yyyy') : '—'}
                      {b.tripSnapshot?.departureTime ? ` · ${b.tripSnapshot.departureTime}` : ''}
                    </span>
                    <span className="flex items-center gap-1 text-blue-400/60 hover:text-blue-400 transition-colors">
                      Details <FiArrowRight size={11} />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 10 && (
        <div className="flex justify-center gap-3 mt-6">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 disabled:opacity-40">Prev</button>
          <span className="flex items-center text-sm text-white/40">Page {page} of {Math.ceil(total / 10)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 10)} className="btn-secondary px-4 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  )
}
