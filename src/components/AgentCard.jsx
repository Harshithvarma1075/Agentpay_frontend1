import {
  Bot,
  Globe,
  FileText,
  ArrowRight,
  Code2,
  MessagesSquare,
  FileSearch,
  ChartNoAxesColumnIncreasing,
  Mail,
  Search,
  Brain,
  Briefcase,
} from "lucide-react";

const ICONS = {
  Bot,
  Globe,
  FileText,
  Code2,
  MessagesSquare,
  FileSearch,
  ChartNoAxesColumnIncreasing,
  Mail,
  Search,
  Brain,
  Briefcase,
};

export default function AgentCard({ agent, index = 0, onRun }) {
  const Icon = ICONS[agent.icon] || Bot;

  return (
    <div
      className="glass-card group relative flex min-h-[260px] flex-col overflow-hidden p-7 transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:bg-white/[0.045] hover:shadow-[0_22px_70px_#00000055] animate-fade-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="mb-7 flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/25 bg-gradient-to-br from-brand to-brand-dark shadow-[0_16px_40px_#6366F130]">
          <Icon size={22} className="text-white" />
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[11px] font-medium text-text-muted">
          Built-in
        </span>
      </div>

      <h3 className="mb-3 font-syne text-xl font-semibold text-text-primary">
        {agent.name}
      </h3>
      <p className="mb-7 flex-1 text-sm leading-7 text-text-secondary">
        {agent.description}
      </p>

      <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-5">
        <span className="rounded-full border border-brand/15 bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand-light">
          Rs. {Number(agent.cost).toFixed(2)} / run
        </span>
        <button
          onClick={() => onRun(agent)}
          className="flex items-center gap-2 rounded-2xl border border-white/10 px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-brand/30 hover:bg-brand/10 hover:text-text-primary"
        >
          Run Agent
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
