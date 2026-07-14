import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  History,
  Search,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";

const STATUS_STYLES = {
  success: "bg-green-500/10 text-green-400",
  failed: "bg-red-500/10 text-red-400",
};

const TYPE_LABELS = {
  agent_run: "Agent Run",
  recharge: "Recharge",
  refund: "Refund",
  manual_adjustment: "Manual Adjustment",
};

const inputCls =
  "bg-surface-card border border-surface-border rounded-xl px-3 py-2.5 text-sm text-text-primary focus:border-brand/40 outline-none";

function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAmount(value) {
  return `₹${Number(value ?? 0).toFixed(4)}`;
}

export default function TransactionHistory() {
  const [data, setData] = useState({ history: [], total: 0 });
  const [agents, setAgents] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [agentFilter, setAgentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const limit = 20;
  const totalPages = Math.max(1, Math.ceil(data.total / limit));

  const loadAgents = useCallback(async () => {
    try {
      const res = await axiosClient.get("/api/agent");
      setAgents(res.data.data || []);
    } catch {
      // Non-blocking — filters still work without agent names
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get("/api/history", {
        params: {
          page,
          limit,
          search,
          agent_id: agentFilter,
          transaction_type: typeFilter,
          status: statusFilter,
          date_from: dateFrom,
          date_to: dateTo,
        },
      });
      setData(res.data.data);
    } catch (err) {
      const message = err?.response?.data?.error || "Could not load transaction history";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [page, search, agentFilter, statusFilter, typeFilter, dateFrom, dateTo]);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const openDetail = async (transactionId) => {
    setDetailLoading(true);
    setSelectedRecord(null);
    try {
      const res = await axiosClient.get(`/api/history/${transactionId}`);
      setSelectedRecord(res.data.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || "Could not load transaction details");
    } finally {
      setDetailLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setAgentFilter("");
    setStatusFilter("");
    setTypeFilter("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const hasFilters =
    search || agentFilter || statusFilter || typeFilter || dateFrom || dateTo;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 animate-fade-up">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-syne text-3xl font-semibold text-text-primary flex items-center gap-2">
            <History size={28} className="text-brand-light" />
            History
          </h1>
          <p className="text-text-secondary text-sm mt-1.5">
            Every wallet deduction from agent runs and related transactions.
          </p>
        </div>
        {!loading && (
          <p className="text-text-muted text-sm">{data.total} total records</p>
        )}
      </div>

      <div className="glass-card p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-3 xl:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              placeholder="Search agent, remarks, transaction ID…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={`${inputCls} w-full pl-9`}
            />
          </div>

          <select
            value={agentFilter}
            onChange={(e) => {
              setAgentFilter(e.target.value);
              setPage(1);
            }}
            className={inputCls}
          >
            <option value="">All agents</option>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className={inputCls}
          >
            <option value="">All types</option>
            <option value="agent_run">Agent Run</option>
            <option value="recharge">Recharge</option>
            <option value="refund">Refund</option>
            <option value="manual_adjustment">Manual Adjustment</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={inputCls}
          >
            <option value="">All status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className={inputCls}
            title="From date"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className={inputCls}
            title="To date"
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              onClick={resetFilters}
              className="text-xs text-text-muted hover:text-text-primary transition"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="text-left text-text-muted border-b border-surface-border">
              <th className="px-5 py-3 font-normal whitespace-nowrap">Date &amp; Time</th>
              <th className="px-5 py-3 font-normal">Agent Name</th>
              <th className="px-5 py-3 font-normal">Transaction Type</th>
              <th className="px-5 py-3 font-normal">Amount Deducted</th>
              <th className="px-5 py-3 font-normal">Balance Before</th>
              <th className="px-5 py-3 font-normal">Balance After</th>
              <th className="px-5 py-3 font-normal">Status</th>
              <th className="px-5 py-3 font-normal">Remarks</th>
              <th className="px-5 py-3 font-normal">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array(5)
                .fill(0)
                .map((_, i) => (
                  <tr key={i} className="border-b border-surface-border">
                    <td colSpan={9} className="px-5 py-4">
                      <div className="animate-shimmer h-4 rounded" />
                    </td>
                  </tr>
                ))}

            {!loading && error && (
              <tr>
                <td colSpan={9} className="px-5 py-12 text-center">
                  <p className="text-red-400 mb-3">{error}</p>
                  <button
                    onClick={loadHistory}
                    className="text-sm text-brand-light hover:text-brand transition"
                  >
                    Try again
                  </button>
                </td>
              </tr>
            )}

            {!loading && !error && data.history.length === 0 && (
              <tr>
                <td colSpan={9} className="px-5 py-12 text-center text-text-muted">
                  {hasFilters
                    ? "No transactions match your filters."
                    : "No wallet transactions yet. Run an agent to see deductions here."}
                </td>
              </tr>
            )}

            {!loading &&
              !error &&
              data.history.map((record) => (
                <tr
                  key={record.transaction_id}
                  className="border-b border-surface-border last:border-0 hover:bg-white/[0.02] transition-colors cursor-pointer"
                  onClick={() => openDetail(record.transaction_id)}
                >
                  <td className="px-5 py-3 text-text-secondary whitespace-nowrap">
                    {formatDateTime(record.created_at)}
                  </td>
                  <td className="px-5 py-3 text-text-primary">
                    {record.agent_name || "—"}
                  </td>
                  <td className="px-5 py-3 text-text-secondary">
                    {TYPE_LABELS[record.transaction_type] || record.transaction_type}
                  </td>
                  <td className="px-5 py-3 text-text-primary font-mono text-xs">
                    {formatAmount(record.amount_deducted)}
                  </td>
                  <td className="px-5 py-3 text-text-secondary font-mono text-xs">
                    {formatAmount(record.balance_before)}
                  </td>
                  <td className="px-5 py-3 text-text-secondary font-mono text-xs">
                    {formatAmount(record.balance_after)}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full capitalize ${
                        STATUS_STYLES[record.execution_status] ||
                        "bg-surface text-text-muted"
                      }`}
                    >
                      {record.execution_status}
                    </span>
                  </td>
                  <td
                    className="px-5 py-3 text-text-muted max-w-[180px] truncate"
                    title={record.remarks || ""}
                  >
                    {record.remarks || "—"}
                  </td>
                  <td className="px-5 py-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetail(record.transaction_id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-brand/10 text-brand-light transition"
                      title="View details"
                    >
                      <Eye size={15} />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {!loading && !error && totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-surface-border">
            <span className="text-xs text-text-muted">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-surface-border text-text-secondary hover:bg-surface-hover disabled:opacity-40 transition"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-surface-border text-text-secondary hover:bg-surface-hover disabled:opacity-40 transition"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {(selectedRecord || detailLoading) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-6 w-full max-w-lg relative animate-fade-up">
            <button
              onClick={() => setSelectedRecord(null)}
              className="absolute top-5 right-5 text-text-muted hover:text-text-primary"
            >
              <X size={18} />
            </button>

            <h2 className="font-syne text-xl text-text-primary mb-1">
              Transaction Details
            </h2>
            <p className="text-text-muted text-xs mb-6 font-mono break-all">
              {selectedRecord?.transaction_id || "Loading…"}
            </p>

            {detailLoading ? (
              <div className="space-y-3 py-4">
                {Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <div key={i} className="animate-shimmer h-4 rounded" />
                  ))}
              </div>
            ) : (
              selectedRecord && (
                <dl className="space-y-4 text-sm">
                  {[
                    ["Agent Name", selectedRecord.agent_name || "—"],
                    ["Run ID", selectedRecord.run_id || "—"],
                    ["Transaction Type", TYPE_LABELS[selectedRecord.transaction_type]],
                    ["Wallet Before", formatAmount(selectedRecord.balance_before)],
                    ["Wallet After", formatAmount(selectedRecord.balance_after)],
                    ["Amount Deducted", formatAmount(selectedRecord.amount_deducted)],
                    [
                      "Execution Status",
                      <span
                        key="status"
                        className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                          STATUS_STYLES[selectedRecord.execution_status]
                        }`}
                      >
                        {selectedRecord.execution_status}
                      </span>,
                    ],
                    ["Timestamp", formatDateTime(selectedRecord.created_at)],
                    ["Remarks", selectedRecord.remarks || "—"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 border-b border-surface-border pb-3 last:border-0 last:pb-0"
                    >
                      <dt className="text-text-muted shrink-0">{label}</dt>
                      <dd className="text-text-primary sm:text-right break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
