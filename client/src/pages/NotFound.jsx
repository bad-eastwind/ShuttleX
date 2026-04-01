import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiTruck, FiArrowLeft } from 'react-icons/fi'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6 relative z-10">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <div className="w-20 h-20 rounded-3xl bg-grad-neon flex items-center justify-center mx-auto mb-8 shadow-glow-blue animate-float">
          <FiTruck size={36} className="text-white" />
        </div>
        <h1 className="font-display font-extrabold text-8xl text-gradient mb-4">404</h1>
        <h2 className="font-display font-bold text-2xl mb-3">Route Not Found</h2>
        <p className="text-white/40 text-base mb-8 max-w-sm mx-auto leading-relaxed">
          This shuttle doesn't run here. Head back and find the right route.
        </p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2 px-8 py-3.5 text-base">
          <FiArrowLeft size={18} /> Back to Home
        </Link>
      </motion.div>
    </div>
  )
}
