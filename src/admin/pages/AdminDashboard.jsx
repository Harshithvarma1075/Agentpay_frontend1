import { useEffect, useState } from 'react'
import { Users, Bot, Zap, DollarSign, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import AdminLayout from '../layouts/AdminLayout'
import adminAxios from '../api/adminAxios'

const StatCard = ({ icon: Icon, label, value, color = 'brand', delay = 0 }) => {
  const colors = {
    brand: 'text-brand-light bg-brand/10 border-brand/15 shadow-[#6366F120]',
    green: 'text-green-400 bg-green-500/10 border-green-500/15 shadow-[#22C55E18]',
    red: 'text-red-400 bg-red-500/10 border-red-500/15 shadow-[#EF444418]',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/15 shadow-[#F59E0B18]',
  }

  return (
    <div
      className="glass-card group relative overflow-hidden p-7 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/[0.045] hover:shadow-[0_20px_60px_#00000045] animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-8 flex items-start justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border shadow-[0_14px_34px_var(--tw-shadow-color)] ${colors[color]}`}>
          <Icon size={18} />
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-text-muted">
          Live
        </span>
      </div>
      <p className="font-syne text-3xl font-bold text-text-primary">{value}</p>
      <p className="mt-2 text-sm text-text-muted">{label}</p>
    </div>
  )
}

function ChartCard({ title, children }) {
  return (
    <div className="glass-card overflow-hidden p-7">
      <div className="mb-5 flex items-center justify-between">
        <p className="font-syne text-lg font-semibold text-text-primary">{title}</p>
        <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[11px] text-text-muted">
          7 days
        </span>
      </div>
      {children}
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminAxios.get('/api/admin/dashboard')
      .then(r => setStats(r.data.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <AdminLayout>
        <div className="animate-shimmer h-40 rounded-2xl" />
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="mb-10 flex flex-col gap-5 border-b border-white/5 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300">
            <ShieldCheck size={14} />
            Admin command center
          </div>
          <h1 className="font-syne text-4xl font-bold text-text-primary">Overview</h1>
          <p className="mt-2 text-sm leading-6 text-text-muted">Platform health, revenue, and agent activity at a glance.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 text-right">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">System</p>
          <p className="mt-1 text-sm font-medium text-green-400">Operational</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Users} label="Total users" value={stats.total_users} color="brand" delay={0} />
        <StatCard icon={Zap} label="Jobs completed" value={stats.completed_jobs} color="green" delay={60} />
        <StatCard icon={AlertTriangle} label="Jobs failed" value={stats.failed_jobs} color="red" delay={120} />
        <StatCard icon={DollarSign} label="Total revenue" value={`Rs. ${stats.total_revenue.toFixed(2)}`} color="green" delay={180} />
        <StatCard icon={Bot} label="Credits consumed" value={stats.total_cost.toFixed(2)} color="amber" delay={240} />
        <StatCard icon={TrendingUp} label="Active users" value={stats.active_users} color="brand" delay={300} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard title="Jobs trend">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.jobs_chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6F6F80' }} axisLine={{ stroke: '#ffffff12' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6F6F80' }} axisLine={{ stroke: '#ffffff12' }} tickLine={false} />
              <Tooltip contentStyle={{ background: '#16161D', border: '1px solid #ffffff12', borderRadius: 14, color: '#F4F4F6' }} />
              <Line type="monotone" dataKey="jobs" stroke="#818CF8" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revenue trend">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats.revenue_chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#6F6F80' }} axisLine={{ stroke: '#ffffff12' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#6F6F80' }} axisLine={{ stroke: '#ffffff12' }} tickLine={false} />
              <Tooltip contentStyle={{ background: '#16161D', border: '1px solid #ffffff12', borderRadius: 14, color: '#F4F4F6' }} />
              <Line type="monotone" dataKey="revenue" stroke="#4ade80" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </AdminLayout>
  )
}
