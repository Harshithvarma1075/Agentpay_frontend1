import { useEffect, useState, useCallback } from 'react'
import { RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import AdminLayout from '../layouts/AdminLayout'
import adminAxios from '../api/adminAxios'
import toast from 'react-hot-toast'

const STATUS_STYLES = {
  SUCCESS:    'bg-green-500/10 text-green-400',
  FAILED:     'bg-red-500/10 text-red-400',
  PROCESSING: 'bg-amber-500/10 text-amber-400',
}

export default function AdminJobs() {
  const [data, setData] = useState({ jobs: [], total: 0 })
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [refundModal, setRefundModal] = useState(null)
  const [refundReason, setRefundReason] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    adminAxios.get('/api/admin/jobs', { params: { page, per_page: 20, status: statusFilter } })
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false))
  }, [page, statusFilter])

  useEffect(() => { load() }, [load])

  const submitRefund = async () => {
    try {
      const res = await adminAxios.post(`/api/admin/jobs/${refundModal}/refund`, { reason: refundReason })
      toast.success(`Refunded ₹${res.data.data.credits_returned}`)
      setRefundModal(null); setRefundReason('')
      load()
    } catch (e) { toast.error(e.response?.data?.error || 'Refund failed') }
  }

  const totalPages = Math.ceil(data.total / 20)

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-syne text-2xl font-bold text-text-primary">Job Logs</h1>
          <p className="text-text-muted text-sm mt-1">{data.total} total executions</p>
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}
          className="bg-surface-card border border-surface-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:border-brand/40 outline-none">
          <option value="">All status</option>
          <option value="SUCCESS">Completed</option>
          <option value="FAILED">Failed</option>
          <option value="PROCESSING">Processing</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['User', 'Agent', 'Prompt', 'Status', 'Cost', 'Refunded', 'Date', ''].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-text-muted font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="animate-shimmer h-4 rounded" /></td></tr>
              ))
              : data.jobs.map(j => (
                <tr key={j.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-text-muted text-xs max-w-[120px] truncate">{j.user_email}</td>
                  <td className="px-4 py-3 font-mono text-xs text-brand-light">{j.agent_id}</td>
                  <td className="px-4 py-3 text-text-secondary text-xs max-w-[160px] truncate" title={j.prompt_preview}>{j.prompt_preview}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${STATUS_STYLES[j.status] || 'bg-surface text-text-muted'}`}>{j.status}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-text-secondary">₹{j.cost_charged}</td>
                  <td className="px-4 py-3">
                    {j.refunded
                      ? <span className="text-xs text-amber-400">Refunded</span>
                      : <span className="text-xs text-text-muted">—</span>}
                  </td>
                  <td className="px-4 py-3 text-text-muted text-xs">{new Date(j.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    {j.status === 'SUCCESS' && !j.refunded && (
                      <button onClick={() => { setRefundModal(j.id); setRefundReason('') }}
                        title="Refund" className="p-1.5 rounded-lg hover:bg-amber-500/10 text-amber-400 transition">
                        <RotateCcw size={13} />
                      </button>
                    )}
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

      {refundModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-6 w-full max-w-sm">
            <h3 className="font-syne font-semibold text-text-primary mb-1">Refund Job</h3>
            <p className="text-text-muted text-xs mb-4 font-mono">{refundModal}</p>
            <textarea value={refundReason} onChange={e => setRefundReason(e.target.value)}
              placeholder="Reason for refund"
              rows={3}
              className="w-full bg-surface border border-surface-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand/40 outline-none resize-none mb-4" />
            <div className="flex gap-2">
              <button onClick={() => setRefundModal(null)}
                className="flex-1 border border-surface-border text-text-secondary rounded-xl py-2.5 text-sm hover:bg-surface-hover transition">Cancel</button>
              <button onClick={submitRefund} disabled={!refundReason}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-black rounded-xl py-2.5 text-sm font-medium disabled:opacity-50 transition">Refund</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
