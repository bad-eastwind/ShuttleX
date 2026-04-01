import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiMap, FiCheck, FiX, FiClock, FiMapPin } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { PageHeader, EmptyState, CardSkeleton } from '../../components/common/UI'

export default function AdminRoutes() {
  const [routes, setRoutes] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)

  const fetchRoutes = () => {
    setLoading(true)
    api.get('/admin/routes/pending').then(r => setRoutes(r.data.routes)).catch(() => { }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchRoutes() }, [])

  const handleApprove = async (id, approved) => {
    setProcessing(id)
    try {
      await api.patch(`/admin/routes/${id}/approve`, { approved })
      toast.success(approved ? 'Route approved!' : 'Route rejected')
      fetchRoutes()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed')
    } finally { setProcessing(null) }
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <PageHeader title="Route Approvals" subtitle={`${routes.length} pending approval`} />

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : routes.length === 0 ? (
        <EmptyState icon={FiCheck} title="No pending routes" desc="All routes have been reviewed." />
      ) : (
        <div className="space-y-4">
          {routes.map((route, i) => (
            <motion.div key={route._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass p-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-bold text-base pr-4">{route.title}</h3>
                <span className="badge badge-yellow text-[10px] shrink-0"><FiClock size={9} />Pending</span>
              </div>

              {/* Route path */}
              <div className="flex items-center gap-2 mb-4">
                <FiMapPin className="text-blue-400 shrink-0" size={14} />
                <span className="text-sm text-white/70">{route.origin?.name}</span>
                <div className="flex-1 h-0.5 bg-gradient-to-r from-blue-400/30 to-violet-400/30 rounded-full" />
                {route.stops?.length > 0 && <span className="text-xs text-white/30 shrink-0">+{route.stops.length} stops</span>}
                <div className="flex-1 h-0.5 bg-gradient-to-r from-violet-400/30 to-violet-400/30 rounded-full" />
                <FiMapPin className="text-violet-400 shrink-0" size={14} />
                <span className="text-sm text-white/70">{route.destination?.name}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Driver', value: route.driverId?.name },
                  { label: 'Vehicle', value: route.vehicleId ? `${route.vehicleId.make} ${route.vehicleId.model}` : '—' },
                  { label: 'Base Price', value: `₹${route.pricing?.basePrice}` },
                  { label: 'Schedules', value: `${route.schedules?.length} schedule${route.schedules?.length !== 1 ? 's' : ''}` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/[0.03] rounded-xl p-3">
                    <p className="text-xs text-white/30 mb-1">{label}</p>
                    <p className="font-semibold text-sm truncate">{value}</p>
                  </div>
                ))}
              </div>

              {/* Schedules */}
              <div className="flex flex-wrap gap-2 mb-4">
                {route.schedules?.map((s, si) => (
                  <span key={si} className="px-2 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs font-mono text-white/60 capitalize">
                    {s.type} · {s.departureTime}
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <button onClick={() => handleApprove(route._id, false)} disabled={processing === route._id}
                  className="btn-danger flex-1 flex items-center justify-center gap-1.5 text-sm disabled:opacity-60">
                  <FiX size={14} /> Reject
                </button>
                <button onClick={() => handleApprove(route._id, true)} disabled={processing === route._id}
                  className="btn-primary flex-1 flex items-center justify-center gap-1.5 text-sm disabled:opacity-60">
                  {processing === route._id ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={14} />}
                  Approve
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
