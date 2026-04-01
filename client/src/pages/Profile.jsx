import { useState } from 'react'
import { motion } from 'framer-motion'
import { FiUser, FiMail, FiPhone, FiLock, FiSave, FiShield, FiStar } from 'react-icons/fi'
import toast from 'react-hot-toast'
import api from '../utils/api'
import useAuthStore from '../context/authStore'
import { StarRating, PageHeader } from '../components/common/UI'

export default function Profile() {
  const { user, updateUser } = useAuthStore()
  const [tab, setTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' })
  const [driverInfo, setDriverInfo] = useState({ licenseNumber: user?.driverProfile?.licenseNumber || '' })
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })

  const handleProfileSave = async () => {
    setSaving(true)
    try {
      const payload = { ...profile }
      if (user?.role === 'driver') payload.driverProfile = driverInfo
      const { data } = await api.put('/auth/profile', payload)
      updateUser(data.user)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed')
    } finally { setSaving(false) }
  }

  const handlePasswordChange = async () => {
    if (passwords.new !== passwords.confirm) return toast.error('New passwords do not match')
    if (passwords.new.length < 6) return toast.error('Password must be at least 6 characters')
    setSaving(true)
    try {
      await api.put('/auth/password', { currentPassword: passwords.current, newPassword: passwords.new })
      toast.success('Password changed!')
      setPasswords({ current: '', new: '', confirm: '' })
    } catch (err) {
      toast.error(err.response?.data?.error || 'Password change failed')
    } finally { setSaving(false) }
  }

  const TABS = [
    { id: 'profile', label: 'Profile', icon: FiUser },
    { id: 'security', label: 'Security', icon: FiShield },
  ]

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <PageHeader title="My Profile" subtitle="Manage your account settings" />

      {/* Avatar */}
      <div className="flex items-center gap-5 mb-8 glass p-5">
        <div className="w-16 h-16 rounded-2xl bg-grad-neon flex items-center justify-center text-2xl font-bold shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-display font-bold text-xl">{user?.name}</h2>
          <p className="text-white/40 text-sm">{user?.email}</p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className={`badge text-[10px] uppercase tracking-widest ${
              user?.role === 'admin' ? 'badge-violet' : user?.role === 'driver' ? 'badge-blue' : 'badge-green'
            }`}>{user?.role}</span>
            {user?.averageRating > 0 && <StarRating score={user.averageRating} size={13} />}
            {user?.isVerified && <span className="badge badge-green text-[10px]">✓ Verified</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 glass p-1 rounded-xl">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-display font-semibold transition-all ${
              tab === id ? 'bg-blue-500/20 text-blue-300' : 'text-white/50 hover:text-white/80'
            }`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="glass p-5 space-y-4">
            <h3 className="font-display font-semibold text-sm text-white/60">Personal Information</h3>
            <div>
              <label className="input-label">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input className="input pl-10" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="input-label">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input className="input pl-10 opacity-50 cursor-not-allowed" value={user?.email} disabled />
              </div>
              <p className="text-xs text-white/30 mt-1">Email cannot be changed</p>
            </div>
            <div>
              <label className="input-label">Phone</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                <input className="input pl-10" placeholder="+91 98765 43210" value={profile.phone}
                  onChange={e => setProfile({ ...profile, phone: e.target.value })} />
              </div>
            </div>
          </div>

          {user?.role === 'driver' && (
            <div className="glass p-5 space-y-4">
              <h3 className="font-display font-semibold text-sm text-white/60">Driver Information</h3>
              <div>
                <label className="input-label">License Number</label>
                <input className="input" placeholder="DL1234567890123" value={driverInfo.licenseNumber}
                  onChange={e => setDriverInfo({ ...driverInfo, licenseNumber: e.target.value })} />
              </div>
              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                Complete all fields to get your profile marked as complete, enabling route creation.
              </div>
            </div>
          )}

          {/* Stats */}
          {user?.role === 'rider' && (
            <div className="glass p-5">
              <h3 className="font-display font-semibold text-sm text-white/60 mb-4">Ride Statistics</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                  <p className="font-bold text-2xl">{user?.riderProfile?.totalRides || 0}</p>
                  <p className="text-xs text-white/40 mt-1">Total Rides</p>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                  <p className="font-bold text-2xl">₹{user?.riderProfile?.totalSpent || 0}</p>
                  <p className="text-xs text-white/40 mt-1">Total Spent</p>
                </div>
              </div>
            </div>
          )}

          <button onClick={handleProfileSave} disabled={saving}
            className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-60">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSave size={15} />}
            Save Changes
          </button>
        </motion.div>
      )}

      {tab === 'security' && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="glass p-5 space-y-4">
            <h3 className="font-display font-semibold text-sm text-white/60">Change Password</h3>
            {['current', 'new', 'confirm'].map(field => (
              <div key={field}>
                <label className="input-label">{field === 'current' ? 'Current Password' : field === 'new' ? 'New Password' : 'Confirm New Password'}</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                  <input type="password" className="input pl-10" placeholder="••••••••"
                    value={passwords[field]} onChange={e => setPasswords({ ...passwords, [field]: e.target.value })} />
                </div>
              </div>
            ))}
            <button onClick={handlePasswordChange} disabled={saving || !passwords.current || !passwords.new}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiShield size={15} />}
              Update Password
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
