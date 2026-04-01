import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiTruck, FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff, FiArrowRight, FiCheck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import useAuthStore from '../../context/authStore'

const RoleCard = ({ role, title, desc, icon, selected, onSelect }) => (
  <button type="button" onClick={() => onSelect(role)}
    className={`relative p-4 rounded-xl border text-left transition-all duration-200 ${
      selected
        ? 'border-blue-500/50 bg-blue-500/10 shadow-glow-blue'
        : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
    }`}>
    <div className="text-2xl mb-2">{icon}</div>
    <p className={`font-display font-semibold text-sm mb-0.5 ${selected ? 'text-blue-300' : 'text-white'}`}>{title}</p>
    <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
    {selected && (
      <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
        <FiCheck size={11} className="text-white" />
      </div>
    )}
  </button>
)

export default function Register() {
  const navigate = useNavigate()
  const { register, loading } = useAuthStore()
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'rider' })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    try {
      const user = await register(form)
      toast.success(`Account created! Welcome, ${user.name.split(' ')[0]}!`)
      if (user.role === 'driver') navigate('/driver')
      else navigate('/ride')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 relative z-10">
      <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md">

        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-grad-neon flex items-center justify-center shadow-glow-blue animate-float">
              <FiTruck className="text-white text-xl" />
            </div>
            <span className="font-display font-bold text-2xl">ShuttleX</span>
          </Link>
          <h1 className="font-display font-bold text-3xl mb-2">Create account</h1>
          <p className="text-white/40 text-sm">Join thousands of commuters & drivers</p>
        </div>

        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role picker */}
            <div>
              <label className="input-label mb-3">I want to</label>
              <div className="grid grid-cols-2 gap-3">
                <RoleCard role="rider" title="Book Rides" desc="Find & book shuttle seats" icon="🧍" selected={form.role === 'rider'} onSelect={r => setForm({ ...form, role: r })} />
                <RoleCard role="driver" title="Drive & Earn" desc="List routes & earn" icon="🚐" selected={form.role === 'driver'} onSelect={r => setForm({ ...form, role: r })} />
              </div>
            </div>

            <div className="neon-line" />

            <div>
              <label className="input-label">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input className="input pl-10" placeholder="Your full name"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="input-label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input type="email" className="input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="input-label">Phone (optional)</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input className="input pl-10" placeholder="+91 98765 43210"
                  value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>

            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input type={showPass ? 'text' : 'password'} className="input pl-10 pr-10"
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
              <div className="mt-2 flex gap-1">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${
                    form.password.length > i * 3
                      ? form.password.length >= 10 ? 'bg-emerald-500' : form.password.length >= 6 ? 'bg-yellow-500' : 'bg-red-500'
                      : 'bg-white/10'
                  }`} />
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </span>
              ) : (<><span>Create account</span><FiArrowRight size={16} /></>)}
            </button>
          </form>

          <div className="mt-5 text-center">
            <div className="neon-line mb-5" />
            <p className="text-white/40 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
