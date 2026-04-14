import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import useAuthStore from '../../context/authStore'
import {
  FiTruck, FiSearch, FiCalendar, FiMap, FiTruck, FiDollarSign,
  FiUsers, FiShield, FiBarChart2, FiUser, FiLogOut, FiMenu, FiX,
  FiHome, FiList
} from 'react-icons/fi'

const navConfig = {
  rider: [
    { to: '/ride', icon: FiHome, label: 'Dashboard', end: true },
    { to: '/ride/search', icon: FiSearch, label: 'Find Shuttle' },
    { to: '/ride/bookings', icon: FiCalendar, label: 'My Bookings' },
    { to: '/ride/profile', icon: FiUser, label: 'Profile' },
  ],
  driver: [
    { to: '/driver', icon: FiHome, label: 'Dashboard', end: true },
    { to: '/driver/routes', icon: FiMap, label: 'My Routes' },
    { to: '/driver/trips', icon: FiCalendar, label: 'Trips' },
    { to: '/driver/vehicle', icon: FiTruck, label: 'Vehicle' },
    { to: '/driver/earnings', icon: FiDollarSign, label: 'Earnings' },
    { to: '/driver/profile', icon: FiUser, label: 'Profile' },
  ],
  admin: [
    { to: '/admin', icon: FiBarChart2, label: 'Overview', end: true },
    { to: '/admin/users', icon: FiUsers, label: 'Users' },
    { to: '/admin/vehicles', icon: FiTruck, label: 'Vehicles' },
    { to: '/admin/routes', icon: FiMap, label: 'Routes' },
    { to: '/admin/bookings', icon: FiList, label: 'Bookings' },
  ],
}

export default function AppLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navItems = navConfig[user?.role] || []

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-grad-neon flex items-center justify-center shadow-glow-blue">
            <FiTruck className="text-white text-lg" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight">ShuttleX</span>
        </div>
      </div>

      <div className="px-3 mb-2">
        <div className="neon-line" />
      </div>

      {/* Role badge */}
      <div className="px-4 mb-4">
        <span className={`badge text-[10px] uppercase tracking-widest ${
          user?.role === 'admin' ? 'badge-violet' :
          user?.role === 'driver' ? 'badge-blue' : 'badge-green'
        }`}>
          {user?.role === 'admin' ? <FiShield size={10} /> : null}
          {user?.role}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to} to={to} end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-display font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/[0.05]'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="p-3 mt-auto">
        <div className="neon-line mb-3" />
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-2">
          <div className="w-8 h-8 rounded-lg bg-grad-neon flex items-center justify-center text-xs font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-display font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-display font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200">
          <FiLogOut size={15} />
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden relative z-10">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white/[0.025] border-r border-white/[0.06] backdrop-blur-sm">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 h-full w-64 z-50 lg:hidden bg-[#0a0f1a] border-r border-white/[0.08]">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-4 px-4 py-3 border-b border-white/[0.06] bg-white/[0.02] backdrop-blur-sm">
          <button onClick={() => setMobileOpen(true)} className="btn-ghost p-2">
            <FiMenu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-grad-neon flex items-center justify-center">
              <FiTruck className="text-white text-sm" />
            </div>
            <span className="font-display font-bold text-lg">ShuttleX</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
