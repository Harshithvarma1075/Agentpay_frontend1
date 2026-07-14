import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Bot, Sparkles, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";
import AgentCard from "../components/AgentCard";
import { CardSkeleton } from "../components/LoadingSkeleton";

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="glass-card group flex items-center gap-4 overflow-hidden p-5 transition-all duration-300 hover:border-brand/20 hover:bg-white/[0.04]">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand/15 bg-brand/10 shadow-[0_14px_34px_#6366F118] transition-transform duration-300 group-hover:scale-105">
        <Icon size={16} className="text-brand-light" />
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">{label}</p>
        <p className="mt-1 font-syne text-2xl font-semibold text-text-primary">{value}</p>
      </div>
    </div>
  );
}

export default function MarketDashboard() {
  const navigate = useNavigate();
  const [agents, setAgents] = useState([]);
  const [balance, setBalance] = useState(null);
  const [jobsRun, setJobsRun] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [agentsRes, balanceRes, historyRes] = await Promise.all([
          axiosClient.get("/api/agent"),
          axiosClient.get("/api/wallet/balance"),
          axiosClient.get("/api/agent/history"),
        ]);
        setAgents(agentsRes.data.data);
        setBalance(balanceRes.data.data.balance);
        setJobsRun(historyRes.data.data.length);
      } catch (err) {
        toast.error(err?.response?.data?.error || "Could not load dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleRun = (agent) => {
    navigate("/terminal", { state: { agentId: agent.id } });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10 animate-fade-up">
      <div className="mb-10 flex flex-col gap-5 border-b border-white/5 pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs font-medium text-brand-light">
            <Sparkles size={14} />
            Premium AI workspace
          </div>
          <h1 className="font-syne text-4xl font-semibold text-text-primary">Market</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
            Browse available assistants and launch focused AI workflows from one polished workspace.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 text-right">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">Status</p>
          <p className="mt-1 text-sm font-medium text-green-400">Ready to run</p>
        </div>
      </div>

      <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <StatCard icon={Bot} label="Total Agents" value={agents.length} />
            <StatCard icon={Wallet} label="Your Balance" value={`Rs. ${Number(balance ?? 0).toFixed(2)}`} />
            <StatCard icon={Activity} label="Jobs Run" value={jobsRun ?? 0} />
          </>
        )}
      </div>

      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-syne text-xl font-semibold text-text-primary">Available assistants</h2>
          <p className="mt-1 text-sm text-text-muted">Each assistant has a dedicated prompt and a focused execution path.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          agents.map((agent, i) => (
            <AgentCard key={agent.id} agent={agent} index={i} onRun={handleRun} />
          ))
        )}
      </div>
    </div>
  );
}
