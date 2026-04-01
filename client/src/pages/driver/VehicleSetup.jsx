import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiTruck, FiCheck, FiAlertCircle, FiClock, FiEdit3 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { PageHeader } from '../../components/common/UI'

const AMENITIES = [
  { key: 'ac', label: '❄️ Air Conditioning' },
  { key: 'wifi', label: '📶 WiFi' },
  { key: 'usbCharging', label: '🔌 USB Charging' },
  { key: 'bottledWater', label: '💧 Bottled Water' },
  { key: 'luggageSpace', label: '🧳 Luggage Space' },
  { key: 'musicSystem', label: '🎵 Music System' },
]

const VEHICLE_TYPES = ['sedan', 'suv', 'van', 'minibus', 'bus', 'luxury_van']

export default function VehicleSetup() {
  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    type: 'van', make: '', model: '', year: new Date().getFullYear(),
    color: '', licensePlate: '', totalSeats: 8,
    amenities: { ac: true, wifi: false, usbCharging: false, bottledWater: false, luggageSpace: true, musicSystem: false },
    seatLayout: { rows: 2, cols: 4 },
  })

  useEffect(() => {
    api.get('/vehicles/my')
      .then(r => {
        if (r.data.vehicles?.length > 0) {
          setVehicle(r.data.vehicles[0])
          const v = r.data.vehicles[0]
          setForm({ type: v.type, make: v.make, model: v.model, year: v.year, color: v.color, licensePlate: v.licensePlate, totalSeats: v.totalSeats, amenities: v.amenities, seatLayout: v.seatLayout || { rows: 2, cols: 4 } })
        }
      }).catch(() => { }).finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (vehicle && !vehicle.isVerified) {
        await api.put(`/vehicles/${vehicle._id}`, form)
        toast.success('Vehicle updated')
      } else if (!vehicle) {
        const { data } = await api.post('/vehicles', form)
        setVehicle(data.vehicle)
        toast.success('Vehicle registered! Pending admin verification.')
      }
      setEditing(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save vehicle')
    } finally { setSaving(false) }
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-white/20 border-t-blue-500 rounded-full animate-spin" />
    </div>
  )

  const showForm = !vehicle || editing

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <PageHeader title="My Vehicle" subtitle="Register and manage your shuttle vehicle" />

      {/* Verification status banner */}
      {vehicle && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 p-4 rounded-xl mb-6 border ${
            vehicle.isVerified
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
          }`}>
          {vehicle.isVerified ? <FiCheck size={18} /> : <FiClock size={18} />}
          <div>
            <p className="font-display font-semibold text-sm">{vehicle.isVerified ? 'Vehicle Verified ✓' : 'Pending Admin Verification'}</p>
            <p className="text-xs opacity-70 mt-0.5">
              {vehicle.isVerified ? 'You can now create routes and accept passengers.' : 'Usually takes 24–48 hours. You\'ll be notified once approved.'}
            </p>
          </div>
          {!vehicle.isVerified && !editing && (
            <button onClick={() => setEditing(true)} className="ml-auto btn-ghost text-xs flex items-center gap-1">
              <FiEdit3 size={13} /> Edit
            </button>
          )}
        </motion.div>
      )}

      {/* Existing vehicle display */}
      {vehicle && !editing && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <div className="glass p-6">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-14 h-14 rounded-2xl bg-grad-neon flex items-center justify-center">
                <FiTruck size={28} className="text-white" />
              </div>
              <div>
                <h2 className="font-display font-bold text-xl">{vehicle.make} {vehicle.model}</h2>
                <p className="text-white/40 text-sm">{vehicle.year} · {vehicle.color} · {vehicle.type}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              {[
                { label: 'License Plate', value: vehicle.licensePlate, mono: true },
                { label: 'Total Seats', value: vehicle.totalSeats },
                { label: 'Vehicle Type', value: vehicle.type.replace('_', ' ').toUpperCase() },
                { label: 'Year', value: vehicle.year },
              ].map(({ label, value, mono }) => (
                <div key={label} className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-3">
                  <p className="text-xs text-white/30 font-display uppercase tracking-wider mb-1">{label}</p>
                  <p className={`font-semibold text-sm ${mono ? 'font-mono' : 'font-display'}`}>{value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="text-xs text-white/30 font-display uppercase tracking-wider mb-2">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.filter(a => vehicle.amenities?.[a.key]).map(a => (
                  <span key={a.key} className="badge badge-blue text-xs">{a.label}</span>
                ))}
                {Object.values(vehicle.amenities || {}).every(v => !v) && <span className="text-white/30 text-xs">No amenities listed</span>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setEditing(true)} disabled={vehicle.isVerified}
              className="btn-secondary flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
              <FiEdit3 size={14} /> Edit Vehicle
            </button>
          </div>
          {vehicle.isVerified && <p className="text-xs text-white/30 text-center">Verified vehicles cannot be edited. Contact support for changes.</p>}
        </motion.div>
      )}

      {/* Registration / Edit Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Vehicle Type */}
            <div className="glass p-5">
              <h3 className="font-display font-semibold text-sm text-white/70 mb-4">Vehicle Type</h3>
              <div className="grid grid-cols-3 gap-2">
                {VEHICLE_TYPES.map(type => (
                  <button key={type} type="button" onClick={() => setForm({ ...form, type })}
                    className={`p-3 rounded-xl border text-xs font-display font-semibold capitalize transition-all ${
                      form.type === type ? 'border-blue-500/50 bg-blue-500/10 text-blue-300' : 'border-white/10 bg-white/[0.03] text-white/50 hover:border-white/20'
                    }`}>
                    {type.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Info */}
            <div className="glass p-5 space-y-4">
              <h3 className="font-display font-semibold text-sm text-white/70">Vehicle Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="input-label">Make</label><input className="input" placeholder="Tata, Force, Toyota…" value={form.make} onChange={e => setForm({ ...form, make: e.target.value })} required /></div>
                <div><label className="input-label">Model</label><input className="input" placeholder="Winger, Innova…" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} required /></div>
                <div><label className="input-label">Year</label><input type="number" className="input" min={2000} max={2026} value={form.year} onChange={e => setForm({ ...form, year: parseInt(e.target.value) })} required /></div>
                <div><label className="input-label">Color</label><input className="input" placeholder="White, Silver…" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} required /></div>
                <div><label className="input-label">License Plate</label><input className="input uppercase" placeholder="KA01AB1234" value={form.licensePlate} onChange={e => setForm({ ...form, licensePlate: e.target.value.toUpperCase() })} required /></div>
                <div>
                  <label className="input-label">Total Seats</label>
                  <input type="number" className="input" min={2} max={50} value={form.totalSeats} onChange={e => setForm({ ...form, totalSeats: parseInt(e.target.value) })} required />
                </div>
              </div>
            </div>

            {/* Amenities */}
            <div className="glass p-5">
              <h3 className="font-display font-semibold text-sm text-white/70 mb-4">Amenities</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {AMENITIES.map(({ key, label }) => (
                  <button key={key} type="button"
                    onClick={() => setForm({ ...form, amenities: { ...form.amenities, [key]: !form.amenities[key] } })}
                    className={`p-3 rounded-xl border text-left text-xs font-display transition-all ${
                      form.amenities[key] ? 'border-blue-500/40 bg-blue-500/10 text-blue-300' : 'border-white/10 bg-white/[0.03] text-white/50 hover:border-white/20'
                    }`}>
                    {label}
                    {form.amenities[key] && <FiCheck className="float-right mt-0.5" size={12} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              {editing && <button type="button" onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>}
              <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={15} />}
                {vehicle ? 'Save Changes' : 'Register Vehicle'}
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  )
}
