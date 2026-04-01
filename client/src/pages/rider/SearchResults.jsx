import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiFilter, FiX, FiMapPin, FiClock, FiUsers, FiCheckCircle, FiArrowRight, FiAlertCircle } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { useSocket } from '../../context/SocketContext'
import { TripCard, SeatBar, StarRating, EmptyState, CardSkeleton } from '../../components/common/UI'

const SORT_OPTIONS = [
  { value: 'time', label: 'Departure Time' },
  { value: 'price', label: 'Lowest Price' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'availability', label: 'Most Seats' },
]

function BookingModal({ trip, seats, onClose, onBooked }) {
  const [confirming, setConfirming] = useState(false)
  const totalPrice = trip.pricing.pricePerSeat * seats
  const taxes = Math.round(totalPrice * 0.05)

  const handleBook = async () => {
    setConfirming(true)
    try {
      const payload = {
        tripId: trip.tripId,
        seatsBooked: seats,
        boardingStop: trip.boardingStop ? {
          name: trip.boardingStop.name,
          coordinates: trip.boardingStop.coordinates || { lat: 0, lng: 0 },
          order: trip.boardingStop.order || 0,
        } : undefined,
        alightingStop: trip.alightingStop ? {
          name: trip.alightingStop.name,
          coordinates: trip.alightingStop.coordinates || { lat: 0, lng: 0 },
          order: trip.alightingStop.order || 0,
        } : undefined,
        paymentMethod: 'mock',
      }
      const { data } = await api.post('/bookings', payload)
      toast.success(`🎉 Booking confirmed! Ref: ${data.booking?.bookingRef}`)
      onBooked(data.booking)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Booking failed')
    } finally {
      setConfirming(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-0 sm:px-4 bg-black/70 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="glass w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">

        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl">Confirm Booking</h2>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl"><FiX size={18} /></button>
        </div>

        {/* Route summary */}
        <div className="glass p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-sm text-white/70">{trip.boardingStop?.name || trip.route.origin.name}</span>
          </div>
          <div className="ml-1 w-0.5 h-4 bg-white/10 mb-1" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-violet-400" />
            <span className="text-sm text-white/70">{trip.alightingStop?.name || trip.route.destination.name}</span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-3 mb-5">
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Date & Time</span>
            <span className="font-medium">{format(new Date(trip.date), 'dd MMM yyyy')} · {trip.departureTime}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Driver</span>
            <span className="font-medium">{trip.driver?.name}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Vehicle</span>
            <span className="font-medium">{trip.vehicle?.make} {trip.vehicle?.model}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Seats</span>
            <span className="font-medium">{seats} seat{seats > 1 ? 's' : ''}</span>
          </div>
        </div>

        <div className="neon-line mb-4" />

        {/* Pricing */}
        <div className="space-y-2 mb-5">
          <div className="flex justify-between text-sm">
            <span className="text-white/50">Fare (₹{trip.pricing.pricePerSeat} × {seats})</span>
            <span>₹{totalPrice}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/50">GST (5%)</span>
            <span>₹{taxes}</span>
          </div>
          <div className="flex justify-between font-display font-bold text-base pt-2 border-t border-white/10">
            <span>Total</span>
            <span className="text-gradient">₹{totalPrice + taxes}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-5">
          <FiCheckCircle className="text-emerald-400 shrink-0" size={15} />
          <p className="text-xs text-emerald-300">Payment processed via mock gateway. Free cancellation 2h before departure.</p>
        </div>

        <button onClick={handleBook} disabled={confirming} className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 disabled:opacity-60">
          {confirming ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing…</>
          ) : (
            <>Pay ₹{totalPrice + taxes} & Confirm <FiArrowRight size={16} /></>
          )}
        </button>
      </motion.div>
    </motion.div>
  )
}

export default function SearchResults() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const socketRef = useSocket()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('time')
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [seats] = useState(parseInt(params.get('seats') || '1'))
  const liveSeatMap = useRef({})

  const fetchTrips = async (sort = sortBy) => {
    setLoading(true)
    try {
      const { data } = await api.get('/trips/search', {
        params: {
          originLat: params.get('originLat'),
          originLng: params.get('originLng'),
          destinationLat: params.get('destinationLat'),
          destinationLng: params.get('destinationLng'),
          date: params.get('date'),
          seats: params.get('seats') || 1,
          sortBy: sort,
        },
      })
      setTrips(data.trips)
    } catch (err) {
      toast.error('Search failed. Try adjusting your route.')
      setTrips([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTrips() }, [])

  // Real-time seat updates
  useEffect(() => {
    const socket = socketRef?.current
    if (!socket) return
    trips.forEach(t => socket.emit('trip:join', t.tripId))
    socket.on('seats:updated', ({ tripId, availableSeats }) => {
      setTrips(prev => prev.map(t => t.tripId === tripId ? { ...t, availableSeats } : t))
    })
    return () => { socket.off('seats:updated') }
  }, [trips.length])

  const handleSort = (val) => { setSortBy(val); fetchTrips(val) }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-bold text-2xl md:text-3xl mb-1">
          {params.get('fromName') || 'Origin'} → {params.get('toName') || 'Destination'}
        </h1>
        <p className="text-white/40 text-sm">
          {params.get('date') ? format(new Date(params.get('date')), 'EEEE, dd MMMM yyyy') : ''} · {seats} seat{seats > 1 ? 's' : ''}
        </p>
      </div>

      {/* Sort */}
      <div className="flex gap-2 flex-wrap mb-6">
        {SORT_OPTIONS.map(o => (
          <button key={o.value} onClick={() => handleSort(o.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold transition-all ${
              sortBy === o.value ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'glass text-white/50 hover:text-white/80'
            }`}>
            {o.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-white/30 self-center">{trips.length} routes</span>
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-4">{[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : trips.length === 0 ? (
        <EmptyState icon={FiMapPin} title="No shuttles found"
          desc="No routes match your search. Try a different date or adjust pickup/drop locations."
          action={<button onClick={() => navigate('/ride')} className="btn-secondary">Back to Search</button>} />
      ) : (
        <div className="space-y-4">
          {trips.map((trip, i) => (
            <motion.div key={trip.tripId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <TripCard trip={trip} onBook={() => setSelectedTrip(trip)} />
            </motion.div>
          ))}
        </div>
      )}

      {/* Booking modal */}
      <AnimatePresence>
        {selectedTrip && (
          <BookingModal trip={selectedTrip} seats={seats} onClose={() => setSelectedTrip(null)}
            onBooked={() => { setSelectedTrip(null); navigate('/ride/bookings') }} />
        )}
      </AnimatePresence>
    </div>
  )
}
