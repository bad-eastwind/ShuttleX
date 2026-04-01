import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiMapPin, FiClock, FiDollarSign, FiPlus, FiTrash2, FiArrowRight, FiArrowLeft, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../../utils/api'

const STEPS = ['Route', 'Schedule', 'Pricing', 'Review']

const defaultStop = { name: '', address: '', coordinates: { lat: 0, lng: 0 }, order: 1, arrivalOffset: 0, priceFromStart: 0 }

export default function CreateRoute() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [vehicles, setVehicles] = useState([])

  const [form, setForm] = useState({
    vehicleId: '',
    title: '',
    origin: { name: '', address: '', coordinates: { lat: 12.9716, lng: 77.5946 }, placeId: '' },
    destination: { name: '', address: '', coordinates: { lat: 13.0827, lng: 80.2707 }, placeId: '' },
    stops: [],
    totalDistanceKm: 350,
    totalDurationMin: 360,
    schedules: [{ type: 'daily', departureTime: '06:00', days: [], isActive: true }],
    pricing: {
      basePrice: 350,
      pricePerKm: 0,
      currency: 'INR',
      peakHourMultiplier: 1.2,
      peakHours: [{ start: '07:00', end: '10:00' }, { start: '17:00', end: '20:00' }],
    },
    settings: {
      maxSeatsPerBooking: 4,
      cancellationWindowHours: 2,
      bookingCutoffMinutes: 30,
      allowPartialRoute: true,
    },
  })

  useEffect(() => {
    api.get('/vehicles/my').then(r => {
      const verified = r.data.vehicles?.filter(v => v.isVerified) || []
      setVehicles(verified)
      if (verified.length > 0) setForm(f => ({ ...f, vehicleId: verified[0]._id }))
    }).catch(() => { })
  }, [])

  const addStop = () => {
    const order = form.stops.length + 1
    setForm(f => ({ ...f, stops: [...f.stops, { ...defaultStop, order }] }))
  }

  const removeStop = (idx) => setForm(f => ({ ...f, stops: f.stops.filter((_, i) => i !== idx) }))

  const updateStop = (idx, field, val) => {
    const stops = [...form.stops]
    stops[idx] = { ...stops[idx], [field]: val }
    setForm(f => ({ ...f, stops }))
  }

  const addSchedule = () => setForm(f => ({ ...f, schedules: [...f.schedules, { type: 'daily', departureTime: '08:00', days: [], isActive: true }] }))
  const removeSchedule = (idx) => setForm(f => ({ ...f, schedules: f.schedules.filter((_, i) => i !== idx) }))
  const updateSchedule = (idx, field, val) => {
    const schedules = [...form.schedules]
    schedules[idx] = { ...schedules[idx], [field]: val }
    setForm(f => ({ ...f, schedules }))
  }

  const handleSubmit = async () => {
    setSaving(true)
    try {
      const payload = { ...form }
      // Ensure stops with proper coords (demo uses fixed coords)
      payload.stops = payload.stops.map((s, i) => ({
        ...s,
        order: i + 1,
        coordinates: s.coordinates.lat !== 0 ? s.coordinates : { lat: 12.9 + i * 0.1, lng: 77.6 + i * 0.1 }
      }))
      await api.post('/routes', payload)
      toast.success('Route created! Pending admin approval.')
      navigate('/driver/routes')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create route')
      if (err.response?.data?.details) err.response.data.details.forEach(d => toast.error(d))
    } finally { setSaving(false) }
  }

  const Step0 = () => (
    <div className="space-y-5">
      <div>
        <label className="input-label">Route Title</label>
        <input className="input" placeholder="e.g. Bangalore → Chennai Express" value={form.title}
          onChange={e => setForm({ ...form, title: e.target.value })} required />
      </div>

      {vehicles.length === 0 ? (
        <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-sm flex items-start gap-2">
          <FiClock size={16} className="shrink-0 mt-0.5" />
          No verified vehicles found. You need a verified vehicle to create a route.
        </div>
      ) : (
        <div>
          <label className="input-label">Vehicle</label>
          <select className="input" value={form.vehicleId} onChange={e => setForm({ ...form, vehicleId: e.target.value })}>
            {vehicles.map(v => <option key={v._id} value={v._id}>{v.make} {v.model} · {v.licensePlate} · {v.totalSeats} seats</option>)}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="glass p-4">
          <h3 className="font-display font-semibold text-sm text-blue-400 mb-3 flex items-center gap-2"><FiMapPin size={14} />Origin</h3>
          <input className="input mb-2" placeholder="City / Area name" value={form.origin.name}
            onChange={e => setForm({ ...form, origin: { ...form.origin, name: e.target.value } })} />
          <input className="input text-xs" placeholder="Full address (optional)" value={form.origin.address}
            onChange={e => setForm({ ...form, origin: { ...form.origin, address: e.target.value } })} />
          <div className="grid grid-cols-2 gap-2 mt-2">
            <input type="number" step="any" className="input text-xs font-mono" placeholder="Lat" value={form.origin.coordinates.lat}
              onChange={e => setForm({ ...form, origin: { ...form.origin, coordinates: { ...form.origin.coordinates, lat: parseFloat(e.target.value) } } })} />
            <input type="number" step="any" className="input text-xs font-mono" placeholder="Lng" value={form.origin.coordinates.lng}
              onChange={e => setForm({ ...form, origin: { ...form.origin, coordinates: { ...form.origin.coordinates, lng: parseFloat(e.target.value) } } })} />
          </div>
        </div>
        <div className="glass p-4">
          <h3 className="font-display font-semibold text-sm text-violet-400 mb-3 flex items-center gap-2"><FiMapPin size={14} />Destination</h3>
          <input className="input mb-2" placeholder="City / Area name" value={form.destination.name}
            onChange={e => setForm({ ...form, destination: { ...form.destination, name: e.target.value } })} />
          <input className="input text-xs" placeholder="Full address (optional)" value={form.destination.address}
            onChange={e => setForm({ ...form, destination: { ...form.destination, address: e.target.value } })} />
          <div className="grid grid-cols-2 gap-2 mt-2">
            <input type="number" step="any" className="input text-xs font-mono" placeholder="Lat" value={form.destination.coordinates.lat}
              onChange={e => setForm({ ...form, destination: { ...form.destination, coordinates: { ...form.destination.coordinates, lat: parseFloat(e.target.value) } } })} />
            <input type="number" step="any" className="input text-xs font-mono" placeholder="Lng" value={form.destination.coordinates.lng}
              onChange={e => setForm({ ...form, destination: { ...form.destination, coordinates: { ...form.destination.coordinates, lng: parseFloat(e.target.value) } } })} />
          </div>
        </div>
      </div>

      {/* Intermediate stops */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="input-label mb-0">Intermediate Stops</label>
          <button type="button" onClick={addStop} className="btn-ghost text-xs flex items-center gap-1"><FiPlus size={12} />Add Stop</button>
        </div>
        {form.stops.map((stop, i) => (
          <div key={i} className="glass p-3 mb-2 grid grid-cols-12 gap-2 items-center">
            <span className="col-span-1 text-center font-mono text-xs text-white/30">{i + 1}</span>
            <input className="input col-span-5 text-xs" placeholder="Stop name" value={stop.name}
              onChange={e => updateStop(i, 'name', e.target.value)} />
            <input type="number" className="input col-span-2 text-xs" placeholder="Min" value={stop.arrivalOffset}
              onChange={e => updateStop(i, 'arrivalOffset', parseInt(e.target.value))} />
            <input type="number" className="input col-span-2 text-xs" placeholder="₹" value={stop.priceFromStart}
              onChange={e => updateStop(i, 'priceFromStart', parseInt(e.target.value))} />
            <button type="button" onClick={() => removeStop(i)} className="col-span-1 text-red-400/60 hover:text-red-400 transition-colors flex justify-center">
              <FiTrash2 size={14} />
            </button>
            <p className="col-span-11 col-start-2 text-[10px] text-white/20">mins from origin · price from origin</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div><label className="input-label">Distance (km)</label><input type="number" className="input" value={form.totalDistanceKm} onChange={e => setForm({ ...form, totalDistanceKm: parseFloat(e.target.value) })} /></div>
        <div><label className="input-label">Duration (min)</label><input type="number" className="input" value={form.totalDurationMin} onChange={e => setForm({ ...form, totalDurationMin: parseInt(e.target.value) })} /></div>
      </div>
    </div>
  )

  const Step1 = () => (
    <div className="space-y-4">
      {form.schedules.map((sched, i) => (
        <div key={i} className="glass p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display font-semibold text-sm">Schedule {i + 1}</span>
            {form.schedules.length > 1 && (
              <button type="button" onClick={() => removeSchedule(i)} className="text-red-400/60 hover:text-red-400 transition-colors"><FiTrash2 size={14} /></button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">Type</label>
              <select className="input" value={sched.type} onChange={e => updateSchedule(i, 'type', e.target.value)}>
                {['daily', 'weekdays', 'weekends', 'custom'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Departure Time</label>
              <input type="time" className="input" value={sched.departureTime} onChange={e => updateSchedule(i, 'departureTime', e.target.value)} />
            </div>
          </div>
        </div>
      ))}
      <button type="button" onClick={addSchedule} className="btn-secondary w-full flex items-center justify-center gap-2">
        <FiPlus size={14} /> Add Another Schedule
      </button>
    </div>
  )

  const Step2 = () => (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="input-label">Base Price (₹)</label>
          <input type="number" className="input" min={1} value={form.pricing.basePrice}
            onChange={e => setForm({ ...form, pricing: { ...form.pricing, basePrice: parseInt(e.target.value) } })} />
          <p className="text-xs text-white/30 mt-1">Full route fare per seat</p>
        </div>
        <div>
          <label className="input-label">Price per KM (₹)</label>
          <input type="number" className="input" min={0} step="0.5" value={form.pricing.pricePerKm}
            onChange={e => setForm({ ...form, pricing: { ...form.pricing, pricePerKm: parseFloat(e.target.value) } })} />
          <p className="text-xs text-white/30 mt-1">For partial route pricing</p>
        </div>
      </div>
      <div>
        <label className="input-label">Peak Hour Multiplier</label>
        <input type="number" className="input" min={1} max={3} step="0.1" value={form.pricing.peakHourMultiplier}
          onChange={e => setForm({ ...form, pricing: { ...form.pricing, peakHourMultiplier: parseFloat(e.target.value) } })} />
        <p className="text-xs text-white/30 mt-1">1.2 = 20% surge during peak hours</p>
      </div>
      <div className="glass p-4 space-y-3">
        <h4 className="font-display font-semibold text-sm">Booking Settings</h4>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="input-label">Max Seats/Booking</label><input type="number" className="input" min={1} max={10} value={form.settings.maxSeatsPerBooking} onChange={e => setForm({ ...form, settings: { ...form.settings, maxSeatsPerBooking: parseInt(e.target.value) } })} /></div>
          <div><label className="input-label">Cancellation Window (hrs)</label><input type="number" className="input" min={0} value={form.settings.cancellationWindowHours} onChange={e => setForm({ ...form, settings: { ...form.settings, cancellationWindowHours: parseInt(e.target.value) } })} /></div>
          <div><label className="input-label">Booking Cutoff (min)</label><input type="number" className="input" min={0} value={form.settings.bookingCutoffMinutes} onChange={e => setForm({ ...form, settings: { ...form.settings, bookingCutoffMinutes: parseInt(e.target.value) } })} /></div>
        </div>
      </div>
    </div>
  )

  const Step3 = () => (
    <div className="space-y-4">
      <div className="glass p-5">
        <h3 className="font-display font-semibold mb-4">Route Summary</h3>
        <div className="space-y-2 text-sm">
          {[
            ['Title', form.title], ['Origin', form.origin.name], ['Destination', form.destination.name],
            ['Stops', form.stops.length + ' intermediate stops'],
            ['Distance', `${form.totalDistanceKm} km`], ['Duration', `${form.totalDurationMin} min`],
            ['Vehicle', vehicles.find(v => v._id === form.vehicleId)?.make + ' ' + vehicles.find(v => v._id === form.vehicleId)?.model || '—'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-white/40">{k}</span>
              <span className="font-medium">{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="glass p-5">
        <h3 className="font-display font-semibold mb-4">Schedules</h3>
        {form.schedules.map((s, i) => (
          <div key={i} className="flex justify-between text-sm mb-2">
            <span className="text-white/40 capitalize">{s.type}</span>
            <span className="font-mono font-semibold">{s.departureTime}</span>
          </div>
        ))}
      </div>
      <div className="glass p-5">
        <h3 className="font-display font-semibold mb-4">Pricing</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-white/40">Base Fare</span><span className="text-gradient font-bold">₹{form.pricing.basePrice}</span></div>
          <div className="flex justify-between"><span className="text-white/40">Peak Multiplier</span><span>×{form.pricing.peakHourMultiplier}</span></div>
        </div>
      </div>
      <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm">
        After submission, the route will be reviewed by admin (usually within 24h). You'll then be able to generate trips.
      </div>
    </div>
  )

  const steps = [<Step0 />, <Step1 />, <Step2 />, <Step3 />]

  const canNext = () => {
    if (step === 0) return form.title && form.origin.name && form.destination.name && form.vehicleId
    if (step === 1) return form.schedules.every(s => s.departureTime)
    return true
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate('/driver/routes')} className="btn-ghost p-2"><FiArrowLeft size={18} /></button>
        <div>
          <h1 className="font-display font-bold text-2xl">Create Route</h1>
          <p className="text-white/40 text-sm">Step {step + 1} of {STEPS.length}</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-display font-bold transition-all duration-300 shrink-0 ${
              i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-grad-neon text-white shadow-glow-blue' : 'bg-white/10 text-white/30'
            }`}>
              {i < step ? <FiCheck size={13} /> : i + 1}
            </div>
            <span className={`ml-2 text-xs font-display font-medium hidden sm:block ${i === step ? 'text-white' : 'text-white/30'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-3 rounded-full transition-all duration-300 ${i < step ? 'bg-emerald-500' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}>
          {steps[step]}
        </motion.div>
      </AnimatePresence>

      <div className="flex gap-3 mt-8">
        {step > 0 && <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1 flex items-center justify-center gap-2"><FiArrowLeft size={14} /> Back</button>}
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)} disabled={!canNext()} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-40">
            Next <FiArrowRight size={14} />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiCheck size={15} />}
            Submit Route
          </button>
        )}
      </div>
    </div>
  )
}
