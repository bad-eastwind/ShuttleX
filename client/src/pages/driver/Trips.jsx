import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiCalendar, FiUsers, FiClock, FiChevronDown, FiChevronUp, FiEdit2 } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { StatusBadge, EmptyState, CardSkeleton, PageHeader, SeatBar } from '../../components/common/UI'

const STATUSES = ['all', 'scheduled', 'boarding', 'in_progress', 'completed', 'cancelled']
const STATUS_TRANSITIONS = {
  scheduled: ['boarding', 'cancelled'],
  boarding: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
}

function TripPassengers({ tripId }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/trips/${tripId}/bookings`)
      .then(r => setBookings(r.data.bookings))
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [tripId])

  if (loading) return <div className="py-4 text-center text-white/30 text-sm">Loading passengers…</div>
  if (bookings.length === 0) return <div className="py-4 text-center text-white/30 text-sm">No confirmed bookings yet</div>

  return (
    <div className="mt-4 space-y-2">
      {bookings.map(b => (
        <div key={b._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
          <div className="w-8 h-8 rounded-lg bg-grad-neon flex items-center justify-center text-xs font-bold shrink-0">
            {b.riderId?.name?.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display font-semibold text-sm">{b.riderId?.name}</p>
            <p className="text-xs text-white/30">{b.riderId?.phone || b.bookingRef}</p>
          </div>
          <div className="text-right shrink-0">
            <p className="text-sm font-semibold">{b.seatsBooked} seat{b.seatsBooked > 1 ? 's' : ''}</p>
            <StatusBadge status={b.status} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function DriverTrips() {
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [expanded, setExpanded] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(null)

  const fetchTrips = async (status = filter, pg = page) => {
    setLoading(true)
    try {
      const params = { page: pg, limit: 10 }
      if (status !== 'all') params.status = status
      const { data } = await api.get('/trips/driver/my-trips', { params })
      setTrips(data.trips)
      setTotal(data.total)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchTrips() }, [filter, page])

  const handleStatusUpdate = async (tripId, newStatus) => {
    setUpdatingStatus(tripId)
    try {
      await api.patch(`/trips/${tripId}/status`, { status: newStatus })
      toast.success(`Trip marked as ${newStatus}`)
      fetchTrips()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status')
    } finally { setUpdatingStatus(null) }
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <PageHeader title="Trips" subtitle={`${total} total trips`} />

      <div className="flex gap-2 flex-wrap mb-6">
        {STATUSES.map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold capitalize transition-all ${
              filter === s ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'glass text-white/50 hover:text-white/80'
            }`}>{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(5)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : trips.length === 0 ? (
        <EmptyState icon={FiCalendar} title="No trips found"
          desc="Generate trips from your routes to see them here" />
      ) : (
        <div className="space-y-3">
          {trips.map((trip, i) => {
            const isOpen = expanded === trip._id
            const nextStatuses = STATUS_TRANSITIONS[trip.status] || []

            return (
              <motion.div key={trip._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <div className="glass overflow-hidden">
                  {/* Main row */}
                  <button className="w-full p-5 text-left" onClick={() => setExpanded(isOpen ? null : trip._id)}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-display font-semibold text-sm">{trip.routeId?.title || 'Route'}</p>
                        <p className="text-white/40 text-xs flex items-center gap-1 mt-0.5">
                          <FiClock size={11} />
                          {trip.date ? format(new Date(trip.date), 'EEE, dd MMM yyyy') : '—'} · {trip.departureTime}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={trip.status} />
                        {isOpen ? <FiChevronUp className="text-white/30" size={16} /> : <FiChevronDown className="text-white/30" size={16} />}
                      </div>
                    </div>
                    <SeatBar available={trip.totalSeats - trip.bookedSeats} total={trip.totalSeats} />
                  </button>

                  {/* Expanded */}
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/[0.06]">
                        <div className="p-5">
                          <div className="grid grid-cols-3 gap-3 mb-4">
                            {[
                              { label: 'Total Seats', value: trip.totalSeats },
                              { label: 'Booked', value: trip.bookedSeats },
                              { label: 'Available', value: trip.totalSeats - trip.bookedSeats },
                            ].map(({ label, value }) => (
                              <div key={label} className="bg-white/[0.03] rounded-xl p-3 text-center">
                                <p className="font-bold text-xl">{value}</p>
                                <p className="text-xs text-white/40 mt-0.5">{label}</p>
                              </div>
                            ))}
                          </div>

                          {/* Status actions */}
                          {nextStatuses.length > 0 && (
                            <div className="flex gap-2 mb-4">
                              <span className="text-xs text-white/40 self-center shrink-0">Update status:</span>
                              {nextStatuses.map(status => (
                                <button key={status} onClick={() => handleStatusUpdate(trip._id, status)}
                                  disabled={updatingStatus === trip._id}
                                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-display font-semibold capitalize transition-all disabled:opacity-60 ${
                                    status === 'cancelled' ? 'btn-danger' : 'btn-primary'
                                  }`}>
                                  {updatingStatus === trip._id ? '…' : status.replace('_', ' ')}
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Passengers */}
                          <p className="font-display font-semibold text-sm text-white/60 mb-2 flex items-center gap-2">
                            <FiUsers size={14} /> Passengers
                          </p>
                          <TripPassengers tripId={trip._id} />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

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
