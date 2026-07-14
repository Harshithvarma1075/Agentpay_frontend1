import { useEffect, useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import adminAxios from '../api/adminAxios'

const STATUS_STYLES = {
  SUCCESS:   'bg-green-500/10 text-green-400',
  INITIATED: 'bg-amber-500/10 text-amber-400',
  FAILED:    'bg-red-500/10 text-red-400',
}

export default function AdminTransactions() {
  const [data, setData] = useState({ transactions: [], total: 0 })
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    setLoading(true)
    adminAxios.get('/api/admin/transactions', { params: { page, per_page: 20, status: statusFilter } })
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [page, statusFilter])

  useEffect(() => { load() }, [load])

  const totalPages = Math.ceil(data.total / 20)

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-text-primary">Transactions</h1>
          <p className="text-text-muted text-sm mt-1">{data.total} total payment records</p>
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          className="bg-surface-card border border-surface-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:border-brand/40 outline-none">
          <option value="">All status</option>
          <option value="SUCCESS">Success</option>
          <option value="INITIATED">Initiated</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['User', 'Amount', 'Status', 'Razorpay Order', 'Payment ID', 'Date'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-text-muted font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="animate-shimmer h-4 rounded" /></td></tr>
              ))
              : data.transactions.map(t => (
                <tr key={t.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-text-secondary text-xs">{t.user_email}</td>
                  <td className="px-4 py-3 font-semibold text-text-primary">₹{t.amount.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${STATUS_STYLES[t.status]}`}>{t.status}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted truncate max-w-[140px]">{t.razorpay_order_id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{t.razorpay_payment_id || '—'}</td>
                  <td className="px-4 py-3 text-text-muted text-xs">{new Date(t.created_at).toLocaleDateString()}</td>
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
    </AdminLayout>
  )
}
