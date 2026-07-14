import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Bot, History, LayoutDashboard, Terminal, Wallet, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Market", icon: LayoutDashboard },
  { to: "/terminal", label: "Agent Terminal", icon: Terminal },
  { to: "/history", label: "History", icon: History },
  { to: "/wallet", label: "Wallet", icon: Wallet },
];

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = (user?.name || "?")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleLogout = () => {
    logout();
    onNavigate?.();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-full w-60 flex-col border-r border-white/10 bg-[#08080E] px-4 py-6 shadow-[18px_0_60px_#00000035]">
      <div className="mb-8 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.025] px-3 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/20 bg-brand/20 shadow-[0_0_24px_#6366F130]">
          <Bot size={18} className="text-brand-light" />
        </div>
        <div>
          <span className="block font-syne font-semibold leading-none text-text-primary">AgentPay</span>
          <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-brand-light/80">
            AI Workbench
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-2xl border px-3 py-3 text-sm transition-all duration-200 ${
                isActive
                  ? "border-brand/25 bg-brand/15 text-brand-light shadow-[0_10px_30px_#6366F11A]"
                  : "border-transparent text-text-secondary hover:border-white/10 hover:bg-white/[0.035] hover:text-text-primary"
              }`
            }
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.035] text-current transition-colors group-hover:bg-white/[0.06]">
              <Icon size={17} />
            </span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.025] p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand/20 text-xs font-semibold text-brand-light">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-text-primary">{user?.name}</p>
            <p className="truncate text-xs text-text-muted">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-3 py-3 text-sm text-text-secondary transition-all hover:border-red-400/25 hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </div>

      {/* Mobile hamburger */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 w-10 h-10 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-primary"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 animate-fade-up">
            <div className="relative h-full">
              <button
                onClick={() => setOpen(false)}
                className="absolute top-6 -right-11 w-9 h-9 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-text-primary"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
              <SidebarContent onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
