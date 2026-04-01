import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiTruck, FiCheck, FiX, FiClock } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { PageHeader, EmptyState, CardSkeleton } from '../../components/common/UI'

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectTarget, setRejectTarget] = useState(null)

  const fetchVehicles = () => {
    setLoading(true)
    api.get('/admin/vehicles/pending').then(r => setVehicles(r.data.vehicles)).catch(() => { }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchVehicles() }, [])

  const handleVerify = async (id, approved, reason) => {
    setProcessing(id)
    try {
      await api.patch(`/admin/vehicles/${id}/verify`, { approved, rejectionReason: reason })
      toast.success(approved ? 'Vehicle verified!' : 'Vehicle rejected')
      setRejectTarget(null)
      fetchVehicles()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed')
    } finally { setProcessing(null) }
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <PageHeader title="Vehicle Verification" subtitle={`${vehicles.length} pending verification`} />

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : vehicles.length === 0 ? (
        <EmptyState icon={FiCheck} title="All caught up!" desc="No vehicles pending verification." />
      ) : (
        <div className="space-y-4">
          {vehicles.map((v, i) => (
            <motion.div key={v._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center shrink-0">
                    <FiTruck className="text-violet-400" size={22} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base">{v.make} {v.model} ({v.year})</h3>
                    <p className="text-white/40 text-sm">{v.color} · {v.type} · <span className="font-mono">{v.licensePlate}</span></p>
                  </div>
                </div>
                <span className="badge badge-yellow text-[10px]"><FiClock size={9} />Pending</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'Total Seats', value: v.totalSeats },
                  { label: 'Driver', value: v.driverId?.name },
                  { label: 'Driver Email', value: v.driverId?.email },
                  { label: 'Submitted', value: v.createdAt ? format(new Date(v.createdAt), 'dd MMM yy') : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white/[0.03] rounded-xl p-3">
                    <p className="text-xs text-white/30 mb-1">{label}</p>
                    <p className="font-semibold text-sm truncate">{value}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(v.amenities || {}).filter(([, val]) => val).map(([key]) => (
                  <span key={key} className="badge badge-blue text-[10px] capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                ))}
              </div>

              {rejectTarget === v._id ? (
                <div className="space-y-3">
                  <input className="input text-sm" placeholder="Reason for rejection (optional)"
                    value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
                  <div className="flex gap-2">
                    <button onClick={() => setRejectTarget(null)} className="btn-secondary flex-1">Cancel</button>
                    <button onClick={() => handleVerify(v._id, false, rejectReason)} disabled={processing === v._id}
                      className="btn-danger flex-1 flex items-center justify-center gap-1.5 disabled:opacity-60">
                      {processing === v._id ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiX size={14} />}
                      Confirm Reject
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setRejectTarget(v._id)} className="btn-danger flex-1 flex items-center justify-center gap-1.5 text-sm">
                    <FiX size={14} /> Reject
                  </button>
                  <button onClick={() => handleVerify(v._id, true)} disabled={processing === v._id}
                    className="btn-primary flex-1 flex items-center justify-center gap-1.5 text-sm disabled:opacity-60">
                    {processing === v._id ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={14} />}
                    Verify
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
