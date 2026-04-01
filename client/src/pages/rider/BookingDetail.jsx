import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiArrowLeft, FiMapPin, FiClock, FiUser, FiTruck, FiPhone, FiStar, FiAlertTriangle, FiCheckCircle, FiX } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { StatusBadge, StarRating, ConfirmDialog } from '../../components/common/UI'

function ReviewModal({ bookingId, onClose, onSubmitted }) {
  const [score, setScore] = useState(5)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await api.post('/reviews', { bookingId, overallScore: score, comment })
      toast.success('Review submitted!')
      onSubmitted()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review')
    } finally { setSubmitting(false) }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="glass w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-lg">Rate Your Ride</h3>
          <button onClick={onClose} className="btn-ghost p-1"><FiX size={18} /></button>
        </div>

        <div className="flex justify-center gap-2 mb-6">
          {[1,2,3,4,5].map(i => (
            <button key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => setScore(i)}>
              <svg width={36} height={36} viewBox="0 0 20 20" fill={(hover || score) >= i ? '#f59e0b' : 'rgba(255,255,255,0.15)'} className="transition-all duration-150">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          ))}
        </div>

        <textarea className="input resize-none mb-4" rows={3} placeholder="Share your experience (optional)…"
          value={comment} onChange={e => setComment(e.target.value)} />

        <button onClick={handleSubmit} disabled={submitting} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
          {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiStar size={15} />}
          Submit Review
        </button>
      </motion.div>
    </motion.div>
  )
}

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showCancel, setShowCancel] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    api.get(`/bookings/${id}`)
      .then(r => setBooking(r.data.booking))
      .catch(() => toast.error('Booking not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      const { data } = await api.post(`/bookings/${id}/cancel`, { reason: 'Cancelled by user' })
      toast.success(`Booking cancelled. Refund: ₹${data.refundAmount}`)
      setBooking(prev => ({ ...prev, status: 'cancelled', cancellation: data.booking.cancellation }))
    } catch (err) {
      toast.error(err.response?.data?.error || 'Cancellation failed')
    } finally { setCancelling(false); setShowCancel(false) }
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-white/20 border-t-blue-500 rounded-full animate-spin" />
    </div>
  )

  if (!booking) return (
    <div className="p-8 text-center text-white/40">Booking not found.</div>
  )

  const canCancel = ['confirmed', 'pending'].includes(booking.status)
  const canReview = booking.status === 'completed' && !booking.riderRating?.score

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="btn-ghost flex items-center gap-2 mb-6 -ml-2">
        <FiArrowLeft size={16} /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        {/* Header */}
        <div className="glass p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="font-mono text-xs text-white/30 mb-1">{booking.bookingRef}</p>
              <h1 className="font-display font-bold text-2xl">
                {booking.tripSnapshot?.origin} → {booking.tripSnapshot?.destination}
              </h1>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          {/* Route visual */}
          <div className="flex items-stretch gap-3 mt-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-blue-400 mt-0.5" />
              <div className="flex-1 w-0.5 bg-gradient-to-b from-blue-400 to-violet-400 my-1" />
              <div className="w-3 h-3 rounded-full bg-violet-400" />
            </div>
            <div className="flex-1">
              <p className="font-display font-semibold text-sm mb-4">{booking.boardingStop?.name || booking.tripSnapshot?.origin}</p>
              <p className="font-display font-semibold text-sm">{booking.alightingStop?.name || booking.tripSnapshot?.destination}</p>
            </div>
            <div className="text-right">
              <p className="text-white/40 text-xs flex items-center gap-1 justify-end">
                <FiClock size={11} />
                {booking.tripSnapshot?.date ? format(new Date(booking.tripSnapshot.date), 'dd MMM') : '—'}
              </p>
              <p className="font-mono font-semibold text-sm mt-3">{booking.tripSnapshot?.departureTime}</p>
            </div>
          </div>
        </div>

        {/* Trip & Vehicle */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass p-4">
            <div className="flex items-center gap-2 mb-3">
              <FiUser className="text-blue-400" size={15} />
              <span className="text-xs font-display font-semibold text-white/50 uppercase tracking-wider">Driver</span>
            </div>
            <p className="font-display font-semibold text-sm mb-1">{booking.driverId?.name}</p>
            <StarRating score={booking.driverId?.averageRating} size={12} />
            {booking.driverId?.phone && (
              <a href={`tel:${booking.driverId.phone}`} className="flex items-center gap-1 text-xs text-blue-400 mt-2 hover:text-blue-300 transition-colors">
                <FiPhone size={11} /> {booking.driverId.phone}
              </a>
            )}
          </div>
          <div className="glass p-4">
            <div className="flex items-center gap-2 mb-3">
              <FiTruck className="text-violet-400" size={15} />
              <span className="text-xs font-display font-semibold text-white/50 uppercase tracking-wider">Vehicle</span>
            </div>
            <p className="font-display font-semibold text-sm">
              {booking.vehicleId?.make} {booking.vehicleId?.model}
            </p>
            <p className="text-white/40 text-xs mt-1 font-mono">{booking.vehicleId?.licensePlate}</p>
            {booking.vehicleId?.amenities?.ac && <span className="badge badge-blue text-[10px] mt-2">AC</span>}
          </div>
        </div>

        {/* Pricing */}
        <div className="glass p-5">
          <h3 className="font-display font-semibold text-sm mb-4 text-white/70">Payment Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/50">Fare ({booking.seatsBooked} seat{booking.seatsBooked > 1 ? 's' : ''})</span>
              <span>₹{booking.pricing?.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">GST</span>
              <span>₹{booking.pricing?.taxes}</span>
            </div>
            {booking.pricing?.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount</span>
                <span>-₹{booking.pricing.discount}</span>
              </div>
            )}
            <div className="neon-line my-2" />
            <div className="flex justify-between font-display font-bold">
              <span>Total Paid</span>
              <span className="text-gradient">₹{booking.pricing?.totalAmount}</span>
            </div>
          </div>
          <div className={`flex items-center gap-2 mt-4 px-3 py-2 rounded-xl text-xs ${
            booking.payment?.status === 'paid' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' :
            booking.payment?.status === 'refunded' ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' :
            'bg-yellow-500/10 text-yellow-300 border border-yellow-500/20'
          }`}>
            <FiCheckCircle size={13} />
            Payment {booking.payment?.status} · {booking.payment?.method?.toUpperCase()}
          </div>
        </div>

        {/* Cancellation info */}
        {booking.status === 'cancelled' && booking.cancellation && (
          <div className="glass p-5 border border-red-500/20">
            <h3 className="font-display font-semibold text-sm text-red-400 mb-3 flex items-center gap-2"><FiAlertTriangle size={14} /> Cancellation Details</h3>
            <p className="text-white/50 text-sm mb-2">{booking.cancellation.reason}</p>
            {booking.cancellation.refundAmount > 0 && (
              <p className="text-emerald-400 text-sm">Refund: ₹{booking.cancellation.refundAmount}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {canCancel && (
            <button onClick={() => setShowCancel(true)} className="btn-danger flex-1">
              Cancel Booking
            </button>
          )}
          {canReview && (
            <button onClick={() => setShowReview(true)} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <FiStar size={15} /> Rate Ride
            </button>
          )}
          {booking.riderRating?.score && (
            <div className="flex-1 glass p-3 text-center">
              <p className="text-xs text-white/40 mb-1">Your Rating</p>
              <StarRating score={booking.riderRating.score} />
            </div>
          )}
        </div>
      </motion.div>

      <ConfirmDialog open={showCancel} danger title="Cancel Booking?"
        desc={`This will cancel booking ${booking.bookingRef}. You may receive a partial refund depending on cancellation timing.`}
        onConfirm={handleCancel} onCancel={() => setShowCancel(false)} />

      <AnimatePresence>
        {showReview && (
          <ReviewModal bookingId={id} onClose={() => setShowReview(false)}
            onSubmitted={() => { setShowReview(false); window.location.reload() }} />
        )}
      </AnimatePresence>
    </div>
  )
}
