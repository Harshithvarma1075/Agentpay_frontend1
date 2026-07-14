import { useEffect, useState, useCallback } from 'react'
import { Search, ChevronLeft, ChevronRight, Ban, CheckCircle, Coins, ShieldCheck, XCircle } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import adminAxios from '../api/adminAxios'
import toast from 'react-hot-toast'

const STATUS_STYLES = {
  active:    'bg-green-500/10 text-green-400 border-green-500/20',
  suspended: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  banned:    'bg-red-500/10 text-red-400 border-red-500/20',
}

export default function AdminUsers() {
  const [data, setData] = useState({ users: [], total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [adjustModal, setAdjustModal] = useState(null)
  const [adjustDelta, setAdjustDelta] = useState('')
  const [adjustReason, setAdjustReason] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    adminAxios.get('/api/admin/users', { params: { page, per_page: 20, search, status: statusFilter } })
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [page, search, statusFilter])

  useEffect(() => { load() }, [load])

  const setStatus = async (userId, status) => {
    try {
      await adminAxios.patch(`/api/admin/users/${userId}/status`, { status })
      toast.success(`User ${status}`)
      load()
    } catch (e) { toast.error(e.response?.data?.error || 'Failed') }
  }

  const reviewAdminRequest = async (userId, status) => {
    try {
      await adminAxios.patch(`/api/admin/users/${userId}/admin-request`, { status })
      toast.success(`Admin request ${status}`)
      load()
    } catch (e) { toast.error(e.response?.data?.error || 'Failed') }
  }

  const submitAdjust = async () => {
    try {
      await adminAxios.patch(`/api/admin/users/${adjustModal.user_id}/balance`, { delta: parseFloat(adjustDelta), reason: adjustReason })
      toast.success('Balance updated')
      setAdjustModal(null); setAdjustDelta(''); setAdjustReason('')
      load()
    } catch (e) { toast.error(e.response?.data?.error || 'Failed') }
  }

  const totalPages = Math.ceil(data.total / 20)

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-text-primary">Users</h1>
          <p className="text-text-muted text-sm mt-1">{data.total} total accounts</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search name or email…"
              className="bg-surface-card border border-surface-border rounded-xl pl-8 pr-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand/40 outline-none w-56 transition" />
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
            className="bg-surface-card border border-surface-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:border-brand/40 outline-none transition">
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </select>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['User', 'Role', 'Balance', 'Status', 'Joined', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-text-muted font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="animate-shimmer h-5 rounded-lg" /></td></tr>
              ))
              : data.users.map(u => (
                <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-text-primary font-medium">{u.name}</p>
                    <p className="text-text-muted text-xs">{u.email}</p>
                    {u.admin_request_status === 'pending' && (
                      <p className="text-amber-300 text-xs mt-1">Admin access requested</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${
                      u.role === 'admin'
                        ? 'bg-red-500/10 text-red-300 border-red-500/20'
                        : 'bg-white/5 text-text-secondary border-white/10'
                    }`}>
                      {u.role || 'user'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-text-secondary">₹{u.wallet_balance.toFixed(4)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_STYLES[u.status] || STATUS_STYLES.active}`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-text-muted text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {u.status !== 'active' && (
                        <button onClick={() => setStatus(u.id, 'active')} title="Activate"
                          className="p-1.5 rounded-lg hover:bg-green-500/10 text-green-400 transition"><CheckCircle size={14} /></button>
                      )}
                      {u.status === 'active' && (
                        <button onClick={() => setStatus(u.id, 'suspended')} title="Suspend"
                          className="p-1.5 rounded-lg hover:bg-amber-500/10 text-amber-400 transition"><Ban size={14} /></button>
                      )}
                      {u.status !== 'banned' && (
                        <button onClick={() => setStatus(u.id, 'banned')} title="Ban"
                          className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition"><Ban size={14} /></button>
                      )}
                      <button onClick={() => setAdjustModal({ user_id: u.id, name: u.name })} title="Adjust balance"
                        className="p-1.5 rounded-lg hover:bg-brand/10 text-brand-light transition"><Coins size={14} /></button>
                      {u.admin_request_status === 'pending' && (
                        <>
                          <button onClick={() => reviewAdminRequest(u.id, 'approved')} title="Approve admin"
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-300 transition"><ShieldCheck size={14} /></button>
                          <button onClick={() => reviewAdminRequest(u.id, 'rejected')} title="Reject admin"
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition"><XCircle size={14} /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
            <span className="text-xs text-text-muted">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg border border-surface-border text-text-secondary hover:bg-surface-hover disabled:opacity-40 transition">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-surface-border text-text-secondary hover:bg-surface-hover disabled:opacity-40 transition">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {adjustModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-syne font-semibold text-text-primary mb-1">Adjust Balance</h3>
            <p className="text-text-muted text-sm mb-4">{adjustModal.name}</p>
            <input type="number" step="0.01" value={adjustDelta} onChange={e => setAdjustDelta(e.target.value)}
              placeholder="Amount (use negative to deduct)"
              className="w-full bg-surface border border-surface-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand/40 outline-none mb-3" />
            <input type="text" value={adjustReason} onChange={e => setAdjustReason(e.target.value)}
              placeholder="Reason (required)"
              className="w-full bg-surface border border-surface-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand/40 outline-none mb-4" />
            <div className="flex gap-2">
              <button onClick={() => setAdjustModal(null)}
                className="flex-1 border border-surface-border text-text-secondary rounded-xl py-2.5 text-sm hover:bg-surface-hover transition">Cancel</button>
              <button onClick={submitAdjust} disabled={!adjustDelta || !adjustReason}
                className="flex-1 bg-brand text-white rounded-xl py-2.5 text-sm hover:bg-brand-dark disabled:opacity-50 transition">Apply</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
