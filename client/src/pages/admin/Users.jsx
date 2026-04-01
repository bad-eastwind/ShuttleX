// Admin Users
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiUsers, FiSearch, FiToggleLeft, FiToggleRight, FiStar } from 'react-icons/fi'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { PageHeader, StatusBadge, CardSkeleton } from '../../components/common/UI'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [toggling, setToggling] = useState(null)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const params = { page, limit: 15, search: search || undefined }
      if (role !== 'all') params.role = role
      const { data } = await api.get('/admin/users', { params })
      setUsers(data.users)
      setTotal(data.total)
    } catch { } finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [role, page])

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers() }

  const handleToggle = async (userId) => {
    setToggling(userId)
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle`)
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: data.isActive } : u))
      toast.success(`User ${data.isActive ? 'activated' : 'deactivated'}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Toggle failed')
    } finally { setToggling(null) }
  }

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <PageHeader title="Users" subtitle={`${total} total users`} />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
          <input className="input pl-10 w-full" placeholder="Search by name or email…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </form>
        <div className="flex gap-2">
          {['all', 'rider', 'driver', 'admin'].map(r => (
            <button key={r} onClick={() => { setRole(r); setPage(1) }}
              className={`px-3 py-2 rounded-lg text-xs font-display font-semibold capitalize transition-all ${
                role === r ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'glass text-white/50 hover:text-white/80'
              }`}>{r}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(8)].map((_, i) => <CardSkeleton key={i} />)}</div>
      ) : (
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  {['User', 'Role', 'Rating', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-display font-semibold text-white/30 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-grad-neon flex items-center justify-center text-xs font-bold shrink-0">
                          {u.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-display font-semibold text-sm">{u.name}</p>
                          <p className="text-white/40 text-xs">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${u.role === 'admin' ? 'badge-violet' : u.role === 'driver' ? 'badge-blue' : 'badge-green'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-mono">{u.averageRating ? `${u.averageRating}★` : '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-[10px] ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/40 text-xs">
                      {u.createdAt ? format(new Date(u.createdAt), 'dd MMM yy') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== 'admin' && (
                        <button onClick={() => handleToggle(u._id)} disabled={toggling === u._id}
                          className={`transition-colors ${u.isActive ? 'text-blue-400 hover:text-blue-300' : 'text-white/30 hover:text-white/60'}`}>
                          {toggling === u._id
                            ? <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin block" />
                            : u.isActive ? <FiToggleRight size={22} /> : <FiToggleLeft size={22} />
                          }
                        </button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {total > 15 && (
        <div className="flex justify-center gap-3 mt-5">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary px-4 disabled:opacity-40">Prev</button>
          <span className="flex items-center text-sm text-white/40">Page {page} of {Math.ceil(total / 15)}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 15)} className="btn-secondary px-4 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  )
}
