import { motion } from 'framer-motion'
import { FiAlertCircle, FiCheckCircle, FiClock, FiX } from 'react-icons/fi'

// ─── Loading Skeleton ──────────────────────────────────────────────────────────
export const Skeleton = ({ className = '' }) => (
  <div className={`shimmer ${className}`} />
)

export const CardSkeleton = () => (
  <div className="glass p-6 space-y-4">
    <Skeleton className="h-4 w-2/3 rounded-lg" />
    <Skeleton className="h-3 w-full rounded-lg" />
    <Skeleton className="h-3 w-4/5 rounded-lg" />
    <div className="flex gap-3 pt-2">
      <Skeleton className="h-8 w-24 rounded-lg" />
      <Skeleton className="h-8 w-20 rounded-lg" />
    </div>
  </div>
)

// ─── Empty State ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, desc, action }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center px-6">
    <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-5 text-white/20">
      {Icon && <Icon size={28} />}
    </div>
    <h3 className="font-display font-semibold text-lg text-white/60 mb-2">{title}</h3>
    <p className="text-white/30 text-sm max-w-xs leading-relaxed mb-6">{desc}</p>
    {action}
  </div>
)

// ─── Status Badge ──────────────────────────────────────────────────────────────
const statusMap = {
  confirmed:   { cls: 'badge-green',  label: 'Confirmed' },
  pending:     { cls: 'badge-yellow', label: 'Pending' },
  cancelled:   { cls: 'badge-red',    label: 'Cancelled' },
  completed:   { cls: 'badge-blue',   label: 'Completed' },
  scheduled:   { cls: 'badge-blue',   label: 'Scheduled' },
  in_progress: { cls: 'badge-violet', label: 'In Progress' },
  boarding:    { cls: 'badge-yellow', label: 'Boarding' },
  no_show:     { cls: 'badge-red',    label: 'No Show' },
  expired:     { cls: 'badge-red',    label: 'Expired' },
  driver_cancelled: { cls: 'badge-red', label: 'Driver Cancelled' },
}
export const StatusBadge = ({ status }) => {
  const s = statusMap[status] || { cls: 'badge-blue', label: status }
  return <span className={s.cls}>{s.label}</span>
}

// ─── Star Rating ───────────────────────────────────────────────────────────────
export const StarRating = ({ score = 0, size = 14 }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map(i => (
      <svg key={i} width={size} height={size} viewBox="0 0 20 20" fill={i <= Math.round(score) ? '#f59e0b' : 'rgba(255,255,255,0.15)'}>
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
    <span className="text-xs text-white/40 ml-1 font-mono">{score > 0 ? score.toFixed(1) : '—'}</span>
  </div>
)

// ─── Seat Availability Bar ─────────────────────────────────────────────────────
export const SeatBar = ({ available, total }) => {
  const pct = Math.round(((total - available) / total) * 100)
  const color = available === 0 ? 'bg-red-500' : available <= 3 ? 'bg-yellow-500' : 'bg-emerald-500'
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-white/40">{available} seats left</span>
        <span className="text-white/30">{total} total</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// ─── Page Header ──────────────────────────────────────────────────────────────
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-8">
    <div>
      <h1 className="page-title mb-1">{title}</h1>
      {subtitle && <p className="text-white/40 text-sm">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
)

// ─── Stat Card ─────────────────────────────────────────────────────────────────
export const StatCard = ({ icon: Icon, label, value, sub, color = 'text-blue-400', trend }) => (
  <motion.div whileHover={{ scale: 1.02 }} className="stat-card">
    <div className={`${color} mb-3`}><Icon size={20} /></div>
    <div className="font-display font-bold text-3xl text-white mb-0.5">{value}</div>
    <div className="text-white/40 text-xs font-display uppercase tracking-wider">{label}</div>
    {sub && <div className="text-white/25 text-xs mt-1">{sub}</div>}
    {trend && (
      <div className={`text-xs font-semibold mt-2 ${trend > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}% vs last month
      </div>
    )}
  </motion.div>
)

// ─── Confirm Dialog ────────────────────────────────────────────────────────────
export const ConfirmDialog = ({ open, title, desc, onConfirm, onCancel, danger = false }) => {
  if (!open) return null
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="glass max-w-sm w-full p-6">
        <h3 className="font-display font-bold text-lg mb-2">{title}</h3>
        <p className="text-white/50 text-sm mb-6 leading-relaxed">{desc}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} className={`flex-1 ${danger ? 'btn-danger' : 'btn-primary'}`}>Confirm</button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Trip Card ─────────────────────────────────────────────────────────────────
export const TripCard = ({ trip, onBook }) => {
  const { route, driver, vehicle, departureTime, pricing, availableSeats, totalSeats, boardingStop, alightingStop } = trip

  return (
    <motion.div whileHover={{ y: -2 }} className="glass-hover p-5 cursor-pointer" onClick={onBook}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-display font-semibold text-base">{route.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-white/40 text-xs">{boardingStop?.name}</span>
            <span className="text-white/20 text-xs">→</span>
            <span className="text-white/40 text-xs">{alightingStop?.name}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display font-bold text-xl text-gradient">₹{pricing.pricePerSeat}</div>
          <div className="text-white/30 text-xs">per seat</div>
        </div>
      </div>

      {/* Time & driver */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-grad-neon flex items-center justify-center text-xs font-bold shrink-0">
            {driver?.name?.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-white/80">{driver?.name}</p>
            <StarRating score={driver?.averageRating} size={11} />
          </div>
        </div>
        <div className="ml-auto text-right">
          <p className="font-mono font-semibold text-white/80">{departureTime}</p>
          <p className="text-xs text-white/30">{vehicle?.make} {vehicle?.model}</p>
        </div>
      </div>

      {/* Amenities */}
      {vehicle?.amenities && (
        <div className="flex gap-1.5 flex-wrap mb-4">
          {vehicle.amenities.ac && <span className="badge badge-blue text-[10px]">AC</span>}
          {vehicle.amenities.wifi && <span className="badge badge-violet text-[10px]">WiFi</span>}
          {vehicle.amenities.usbCharging && <span className="badge badge-green text-[10px]">USB</span>}
          {vehicle.amenities.luggageSpace && <span className="badge badge-yellow text-[10px]">Luggage</span>}
        </div>
      )}

      <SeatBar available={availableSeats} total={totalSeats} />
    </motion.div>
  )
}
