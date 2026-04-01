import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTruck, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi'
import toast from 'react-hot-toast'
import useAuthStore from '../../context/authStore'

export default function Login() {
  const navigate = useNavigate()
  const { login, loading } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const user = await login(form.email, form.password)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`)
      if (user.role === 'driver') navigate('/driver')
      else if (user.role === 'admin') navigate('/admin')
      else navigate('/ride')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
      <motion.div initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-grad-neon flex items-center justify-center shadow-glow-blue animate-float">
              <FiTruck className="text-white text-xl" />
            </div>
            <span className="font-display font-bold text-2xl">ShuttleX</span>
          </Link>
          <h1 className="font-display font-bold text-3xl mb-2">Welcome back</h1>
          <p className="text-white/40 text-sm">Sign in to continue your journey</p>
        </div>

        {/* Card */}
        <div className="glass p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="input-label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input type="email" className="input pl-10" placeholder="you@example.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input type={showPass ? 'text' : 'password'} className="input pl-10 pr-10"
                  placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <FiEyeOff size={15} /> : <FiEye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : (<><span>Sign in</span><FiArrowRight size={16} /></>)}
            </button>
          </form>

          <div className="mt-6 text-center">
            <div className="neon-line mb-5" />
            <p className="text-white/40 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                Create one free
              </Link>
            </p>
          </div>
        </div>

        {/* Demo accounts */}
        <div className="mt-5 glass p-4">
          <p className="text-xs text-white/30 font-display uppercase tracking-wider text-center mb-3">Demo Accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Rider', email: 'rider@demo.com', pass: 'demo123' },
              { label: 'Driver', email: 'driver@demo.com', pass: 'demo123' },
              { label: 'Admin', email: 'admin@demo.com', pass: 'demo123' },
            ].map(({ label, email, pass }) => (
              <button key={label} onClick={() => setForm({ email, password: pass })}
                className="text-xs py-2 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] transition-all text-white/60 hover:text-white font-display font-medium">
                {label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
