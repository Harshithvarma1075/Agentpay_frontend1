import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Bot, Terminal, CreditCard, LogOut, ShieldCheck } from 'lucide-react'
import { useAdminAuth } from '../context/AdminAuthContext'

const links = [
  { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Overview'      },
  { to: '/admin/users',        icon: Users,            label: 'Users'         },
  { to: '/admin/agents',       icon: Bot,              label: 'Agents'        },
  { to: '/admin/jobs',         icon: Terminal,         label: 'Job Logs'      },
  { to: '/admin/transactions', icon: CreditCard,       label: 'Transactions'  },
]

export default function AdminSidebar() {
  const { admin, logoutAdmin } = useAdminAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logoutAdmin(); navigate('/admin/login') }

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-60 flex-col border-r border-white/10 bg-[#08080E] shadow-[18px_0_60px_#00000035] lg:flex">
      <div className="m-4 mb-5 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.025] px-3 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/20 shadow-[0_0_24px_#EF444430]">
          <ShieldCheck size={16} className="text-red-400" />
        </div>
        <div>
          <p className="font-syne text-sm font-semibold leading-none text-text-primary">AgentPay</p>
          <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-red-400/90">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 px-4 py-2">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-2xl border px-3 py-3 text-sm transition-all duration-200 ${
                isActive
                  ? 'border-red-400/25 bg-red-500/15 text-red-300 shadow-[0_10px_30px_#EF44441A]'
                  : 'border-transparent text-text-secondary hover:border-white/10 hover:bg-white/[0.035] hover:text-text-primary'
              }`
            }
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.035] text-current transition-colors group-hover:bg-white/[0.06]">
              <Icon size={16} />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.025] p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/20 text-xs font-semibold text-red-300">
            {admin?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text-primary">{admin?.name}</p>
            <p className="truncate text-[10px] uppercase tracking-[0.14em] text-text-muted">{admin?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-3 py-3 text-xs text-red-400 transition-all hover:border-red-400/25 hover:bg-red-500/10"
        >
          <LogOut size={13} /> Sign out
        </button>
      </div>
    </aside>
  )
}
