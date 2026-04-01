import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiCalendar, FiSearch } from 'react-icons/fi'
import { format } from 'date-fns'
import api from '../../utils/api'
import { PageHeader, StatusBadge, CardSkeleton, EmptyState } from '../../components/common/UI'

const STATUSES = ['all', 'confirmed', 'pending', 'completed', 'cancelled']

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    setLoading(true)
    const params = { page, limit: 15 }
    if (filter !== 'all') params.status = filter
    api.get('/admin/bookings', { params })
      .then(r => { setBookings(r.data.bookings); setTotal(r.data.total) })
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [filter, page])

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <PageHeader title="All Bookings" subtitle={`${total} total bookings`} />

      <div className="flex gap-2 flex-wrap mb-6">
        {STATUSES.map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold capitalize transition-all ${
              filter === s ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'glass text-white/50 hover:text-white/80'
            }`}>{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : bookings.length === 0 ? (
        <EmptyState icon={FiCalendar} title="No bookings" desc="No bookings match this filter" />
      ) : (
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['Ref', 'Route', 'Rider', 'Driver', 'Seats', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-white/30 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b, i) => (
                  <motion.tr key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-white/50">{b.bookingRef}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="truncate max-w-[120px] block">{b.routeId?.title || '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-white/70">{b.riderId?.name || '—'}</td>
                    <td className="px-4 py-3 text-sm text-white/70">{b.driverId?.name || '—'}</td>
                    <td className="px-4 py-3 text-sm text-center">{b.seatsBooked}</td>
                    <td className="px-4 py-3 text-sm font-display font-semibold text-gradient">₹{b.pricing?.totalAmount}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3 text-xs text-white/40 whitespace-nowrap">
                      {b.createdAt ? format(new Date(b.createdAt), 'dd MMM yy') : '—'}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 15 && (
        <div className="flex justify-center gap-3 mt-5">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 disabled:opacity-40">Prev</button>
          <span className="flex items-center text-sm text-white/40">Page {page} of {Math.ceil(total / 15)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 15)} className="btn-secondary px-4 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  )
}
