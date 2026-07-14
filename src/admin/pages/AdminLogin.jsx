import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Eye, EyeOff } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'
import adminAxios from '../api/adminAxios'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { loginAdmin } = useAdminAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await adminAxios.post('/api/admin/login', form)
      if (data.success) {
        loginAdmin(data.data.token, data.data.admin)
        toast.success('Welcome back, Admin')
        navigate('/admin/dashboard')
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-red-500/15 flex items-center justify-center mb-4">
            <ShieldCheck size={24} className="text-red-400" />
          </div>
          <h1 className="font-syne text-2xl font-bold text-text-primary">Admin Access</h1>
          <p className="text-text-muted text-sm mt-1">Restricted to authorised personnel</p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          <div>
            <label className="text-xs text-text-muted mb-1.5 block">Email</label>
            <input
              type="email" required
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-red-500/50 outline-none transition text-sm"
              placeholder="admin@agentpay.com"
            />
          </div>
          <div>
            <label className="text-xs text-text-muted mb-1.5 block">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'} required
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                className="w-full bg-surface-card border border-surface-border rounded-xl px-4 py-3 pr-10 text-text-primary placeholder:text-text-muted focus:border-red-500/50 outline-none transition text-sm"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw(p => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2.5 rounded-xl transition-all duration-200 active:scale-95 text-sm mt-2 disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in to Admin Panel'}
          </button>
        </form>

        <p className="text-center text-xs text-text-muted mt-6">
          <a href="/login" className="hover:text-text-secondary transition">← Back to user login</a>
        </p>
      </div>
    </div>
  )
}
