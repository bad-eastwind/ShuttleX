import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTruck, FiSearch, FiMapPin, FiCalendar, FiUsers, FiStar, FiShield, FiZap, FiArrowRight } from 'react-icons/fi'

const fade = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } }

const features = [
  { icon: FiZap, title: 'Real-time Seats', desc: 'Live availability with instant lock', color: 'text-blue-400' },
  { icon: FiShield, title: 'Verified Drivers', desc: 'Every driver & vehicle checked', color: 'text-violet-400' },
  { icon: FiStar, title: 'Rated Routes', desc: 'Transparent reviews & ratings', color: 'text-yellow-400' },
  { icon: FiMapPin, title: 'Route Matching', desc: 'Board & alight anywhere en route', color: 'text-emerald-400' },
]

const stats = [
  { value: '50K+', label: 'Happy Riders' },
  { value: '2K+', label: 'Active Routes' },
  { value: '98%', label: 'On-time Rate' },
  { value: '4.8★', label: 'Avg Rating' },
]

export default function Landing() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ from: '', to: '', date: new Date().toISOString().split('T')[0], seats: 1 })

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/login`)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Nav */}
      <nav className="relative z-20 flex items-center justify-between px-6 md:px-12 py-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-grad-neon flex items-center justify-center shadow-glow-blue animate-float">
            <FiTruck className="text-white text-lg" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">ShuttleX</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost">Sign in</Link>
          <Link to="/register" className="btn-primary">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-32">
        <motion.div variants={stagger} initial="hidden" animate="show" className="text-center mb-16">
          <motion.div variants={fade} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-blue-500/20 text-blue-300 text-xs font-display font-semibold mb-8">
            <FiZap size={12} />
            Real-time shuttle booking platform
          </motion.div>

          <motion.h1 variants={fade} className="font-display font-extrabold text-5xl md:text-7xl lg:text-8xl leading-none tracking-tight mb-6">
            Shuttle travel,{' '}
            <span className="text-gradient">reimagined.</span>
          </motion.h1>

          <motion.p variants={fade} className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-body">
            Book seats on verified shuttle routes. Real-time availability, transparent pricing,
            and route-based travel that gets you exactly where you need to go.
          </motion.p>
        </motion.div>

        {/* Search card */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="max-w-4xl mx-auto glass p-6 md:p-8 mb-20">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
              <div className="md:col-span-1">
                <label className="input-label">From</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400 text-sm" />
                  <input className="input pl-9" placeholder="Pickup city" value={form.from} onChange={e => setForm({ ...form, from: e.target.value })} />
                </div>
              </div>
              <div className="md:col-span-1">
                <label className="input-label">To</label>
                <div className="relative">
                  <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-violet-400 text-sm" />
                  <input className="input pl-9" placeholder="Drop city" value={form.to} onChange={e => setForm({ ...form, to: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="input-label">Date</label>
                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm" />
                  <input type="date" className="input pl-9" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="input-label">Seats</label>
                <div className="relative">
                  <FiUsers className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm" />
                  <select className="input pl-9 appearance-none" value={form.seats} onChange={e => setForm({ ...form, seats: e.target.value })}>
                    {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} seat{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full md:w-auto px-10 text-base py-3.5 flex items-center gap-2 mx-auto">
              <FiSearch size={16} />
              Search Shuttles
              <FiArrowRight size={16} />
            </button>
          </form>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto mb-24">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center glass py-5 px-4">
              <div className="font-display font-bold text-3xl text-gradient mb-1">{value}</div>
              <div className="text-xs text-white/40 font-display uppercase tracking-wider">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Features */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="glass-hover p-6">
              <div className={`${color} mb-4`}><Icon size={24} /></div>
              <h3 className="font-display font-semibold text-base mb-2">{title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="relative z-10 border-t border-white/[0.06] py-20 text-center px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="font-display font-bold text-4xl md:text-5xl mb-4">
            Drive the route. <span className="text-gradient">Earn every seat.</span>
          </h2>
          <p className="text-white/40 mb-8 text-lg">List your shuttle, set your schedule, and start earning today.</p>
          <Link to="/register" className="btn-primary text-base px-10 py-4 inline-flex items-center gap-2">
            Register as Driver <FiArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  )
}
