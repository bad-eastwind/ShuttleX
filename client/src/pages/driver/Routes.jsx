import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiMap, FiToggleLeft, FiToggleRight, FiClock, FiCalendar, FiAlertCircle, FiCheck } from 'react-icons/fi'
import { format, addDays } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { PageHeader, EmptyState, CardSkeleton } from '../../components/common/UI'

function GenerateModal({ route, onClose, onGenerated }) {
  const [dateRange, setDateRange] = useState({
    start: format(new Date(), 'yyyy-MM-dd'),
    end: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
  })
  const [generating, setGenerating] = useState(false)

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const { data } = await api.post('/trips/generate', {
        routeId: route._id,
        startDate: dateRange.start,
        endDate: dateRange.end,
      })
      toast.success(`${data.trips.length} trips generated!`)
      onGenerated()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Generation failed')
    } finally { setGenerating(false) }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass max-w-sm w-full p-6">
        <h3 className="font-display font-bold text-lg mb-1">Generate Trips</h3>
        <p className="text-white/40 text-sm mb-5">{route.title}</p>
        <div className="space-y-4 mb-5">
          <div><label className="input-label">Start Date</label><input type="date" className="input" value={dateRange.start} onChange={e => setDateRange({ ...dateRange, start: e.target.value })} /></div>
          <div><label className="input-label">End Date</label><input type="date" className="input" value={dateRange.end} onChange={e => setDateRange({ ...dateRange, end: e.target.value })} /></div>
        </div>
        <p className="text-xs text-white/30 mb-4">Max 30 days. Trips will be generated based on your route schedules.</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleGenerate} disabled={generating} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
            {generating ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCalendar size={14} />}
            Generate
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function DriverRoutes() {
  const navigate = useNavigate()
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [generateFor, setGenerateFor] = useState(null)
  const [toggling, setToggling] = useState(null)

  const fetchRoutes = () => {
    setLoading(true)
    api.get('/routes/my').then(r => setRoutes(r.data.routes)).catch(() => { }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchRoutes() }, [])

  const handleToggle = async (routeId) => {
    setToggling(routeId)
    try {
      const { data } = await api.patch(`/routes/${routeId}/toggle`)
      setRoutes(prev => prev.map(r => r._id === routeId ? { ...r, isActive: data.isActive } : r))
      toast.success(`Route ${data.isActive ? 'activated' : 'deactivated'}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Toggle failed')
    } finally { setToggling(null) }
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <PageHeader title="My Routes" subtitle={`${routes.length} route${routes.length !== 1 ? 's' : ''}`}
        action={<Link to="/driver/routes/new" className="btn-primary flex items-center gap-2 text-sm"><FiPlus size={15} />New Route</Link>} />

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : routes.length === 0 ? (
        <EmptyState icon={FiMap} title="No routes yet" desc="Create your first route to start accepting passengers"
          action={<Link to="/driver/routes/new" className="btn-primary">Create Route</Link>} />
      ) : (
        <div className="space-y-4">
          {routes.map((route, i) => (
            <motion.div key={route._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass p-5">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0 pr-4">
                  <h3 className="font-display font-semibold text-base truncate">{route.title}</h3>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {route.isApproved
                      ? <span className="badge badge-green text-[10px]"><FiCheck size={9} />Approved</span>
                      : <span className="badge badge-yellow text-[10px]"><FiClock size={9} />Pending Approval</span>
                    }
                    {!route.isActive && <span className="badge badge-red text-[10px]">Inactive</span>}
                  </div>
                </div>
                <button onClick={() => handleToggle(route._id)} disabled={toggling === route._id}
                  className={`shrink-0 transition-colors ${route.isActive ? 'text-blue-400 hover:text-blue-300' : 'text-white/30 hover:text-white/60'}`}>
                  {toggling === route._id
                    ? <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin block" />
                    : route.isActive ? <FiToggleRight size={26} /> : <FiToggleLeft size={26} />
                  }
                </button>
              </div>

              {/* Route visual */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                <span className="text-sm text-white/70 truncate">{route.origin.name}</span>
                <div className="flex-1 h-0.5 bg-gradient-to-r from-blue-400/30 to-violet-400/30 rounded-full min-w-4" />
                {route.stops.length > 0 && (
                  <span className="text-xs text-white/30 shrink-0">+{route.stops.length}</span>
                )}
                <div className="flex-1 h-0.5 bg-gradient-to-r from-violet-400/30 to-violet-400/30 rounded-full min-w-4" />
                <div className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                <span className="text-sm text-white/70 truncate">{route.destination.name}</span>
              </div>

              {/* Schedules */}
              <div className="flex flex-wrap gap-2 mb-4">
                {route.schedules?.slice(0, 4).map((s, si) => (
                  <span key={si} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs font-mono text-white/60">
                    <FiClock size={10} />{s.departureTime} <span className="text-white/30 capitalize">{s.type}</span>
                  </span>
                ))}
                {route.schedules?.length > 4 && <span className="text-xs text-white/30 self-center">+{route.schedules.length - 4} more</span>}
              </div>

              {/* Pricing */}
              <div className="flex items-center justify-between text-sm mb-4">
                <span className="text-white/40">Base fare</span>
                <span className="font-display font-bold text-gradient">₹{route.pricing?.basePrice}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                {route.isApproved && route.isActive ? (
                  <button onClick={() => setGenerateFor(route)} className="btn-primary flex-1 flex items-center justify-center gap-1.5 text-xs py-2">
                    <FiCalendar size={13} /> Generate Trips
                  </button>
                ) : (
                  <div className="flex-1 flex items-center gap-2 text-xs text-yellow-400/60 px-3">
                    <FiAlertCircle size={13} />
                    {!route.isApproved ? 'Awaiting admin approval' : 'Activate route to generate trips'}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {generateFor && (
          <GenerateModal route={generateFor} onClose={() => setGenerateFor(null)}
            onGenerated={() => { setGenerateFor(null); navigate('/driver/trips') }} />
        )}
      </AnimatePresence>
    </div>
  )
}
