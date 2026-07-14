import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Zap, Terminal as TerminalIcon, AlertCircle, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";

const POLL_INTERVAL_MS = 2000;

function StatusBadge({ status }) {
  const styles = {
    PROCESSING: "bg-yellow-500/10 text-yellow-400",
    SUCCESS: "bg-green-500/10 text-green-400",
    FAILED: "bg-red-500/10 text-red-400",
  };
  return (
    <span className={`text-xs px-3 py-1 rounded-full ${styles[status] || styles.PROCESSING}`}>
      {status}
    </span>
  );
}

const markdownComponents = {
  code({ inline, children, ...props }) {
    if (inline) {
      return (
        <code className="bg-black/40 px-1.5 py-0.5 rounded text-[0.9em] text-green-300" {...props}>
          {children}
        </code>
      );
    }
    return (
      <pre className="my-5 overflow-x-auto rounded-xl border border-surface-border bg-black/40 p-4">
        <code className="font-mono text-sm leading-relaxed text-green-300" {...props}>
          {children}
        </code>
      </pre>
    );
  },
  h1: (props) => <h1 className="font-syne text-3xl text-text-primary mt-8 mb-3" {...props} />,
  h2: (props) => <h2 className="font-syne text-2xl text-text-primary mt-7 mb-3" {...props} />,
  h3: (props) => <h3 className="font-syne text-xl text-text-primary mt-6 mb-2" {...props} />,
  a: (props) => <a className="text-brand-light underline" target="_blank" rel="noreferrer" {...props} />,
  p: (props) => <p className="text-text-secondary text-base leading-7 mb-4" {...props} />,
  ul: (props) => <ul className="my-4 list-disc space-y-2 pl-6 text-text-secondary" {...props} />,
  ol: (props) => <ol className="my-4 list-decimal space-y-2 pl-6 text-text-secondary" {...props} />,
  li: (props) => <li className="leading-7" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-5 border-l-2 border-brand/50 pl-4 text-text-secondary" {...props} />
  ),
  table: (props) => (
    <div className="my-5 overflow-x-auto rounded-xl border border-surface-border">
      <table className="w-full min-w-[560px] text-left text-sm" {...props} />
    </div>
  ),
  th: (props) => (
    <th className="border-b border-surface-border bg-white/[0.03] px-4 py-3 text-text-primary" {...props} />
  ),
  td: (props) => (
    <td className="border-b border-surface-border px-4 py-3 text-text-secondary" {...props} />
  ),
};

export default function AgentTerminal() {
  const location = useLocation();
  const [agents, setAgents] = useState([]);
  const [selectedAgentId, setSelectedAgentId] = useState(location.state?.agentId || null);
  const [prompt, setPrompt] = useState("");
  const [job, setJob] = useState(null);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const pollRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    axiosClient
      .get("/api/agent")
      .then((res) => {
        setAgents(res.data.data);
        if (!selectedAgentId && res.data.data.length) {
          setSelectedAgentId(res.data.data[0].id);
        }
      })
      .catch((err) => toast.error(err?.response?.data?.error || "Could not load agents"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return () => {
      clearInterval(pollRef.current);
      clearInterval(timerRef.current);
    };
  }, []);

  const pollJob = (jobId) => {
    pollRef.current = setInterval(async () => {
      try {
        const res = await axiosClient.get(`/api/agent/job/${jobId}`);
        const data = res.data.data;
        if (data.status !== "PROCESSING") {
          clearInterval(pollRef.current);
          clearInterval(timerRef.current);
          setRunning(false);
          setJob(data);
          if (data.status === "SUCCESS") {
            toast.success("Agent job complete");
          } else {
            toast.error("Agent job failed");
          }
        }
      } catch (err) {
        clearInterval(pollRef.current);
        clearInterval(timerRef.current);
        setRunning(false);
        toast.error(err?.response?.data?.error || "Could not check job status");
      }
    }, POLL_INTERVAL_MS);
  };

  const handleRun = async () => {
    if (!selectedAgentId || !prompt.trim()) return;

    setRunning(true);
    setJob(null);
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);

    try {
      const res = await axiosClient.post("/api/agent/run", {
        agent_id: selectedAgentId,
        prompt,
      });
      pollJob(res.data.data.job_id);
    } catch (err) {
      clearInterval(timerRef.current);
      setRunning(false);
      toast.error(err?.response?.data?.error || "Could not start agent");
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 animate-fade-up">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-syne text-3xl font-semibold text-text-primary">Agent Terminal</h1>
          <p className="text-text-secondary text-sm mt-1.5">
            Select an agent, describe the task, and run it.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs text-brand-light">
          <Sparkles size={14} />
          Role-based agents with optional free tools
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-4 xl:sticky xl:top-8 xl:self-start">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {agents.map((agent) => (
              <button
                key={agent.id}
                onClick={() => setSelectedAgentId(agent.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all ${
                  selectedAgentId === agent.id
                    ? "bg-brand/15 border-brand/30 text-text-primary"
                    : "border-surface-border text-text-secondary hover:bg-surface-hover"
                }`}
              >
                {agent.name}
              </button>
            ))}
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want the agent to do..."
            className="w-full min-h-[180px] resize-y bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted font-mono text-sm outline-none focus:border-brand/50 focus:ring-0 transition xl:min-h-[240px]"
          />

          <div className="flex items-center justify-between">
            <span className="text-text-muted text-xs">{prompt.length} chars</span>
          </div>

          {running ? (
            <button
              disabled
              className="w-full flex items-center justify-center gap-2 bg-brand/60 text-white font-medium px-5 py-2.5 rounded-xl cursor-not-allowed"
            >
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin-slow" />
              Agent working...
            </button>
          ) : (
            <button
              onClick={handleRun}
              disabled={!selectedAgentId || !prompt.trim()}
              className="w-full flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_#6366F140] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Zap size={16} />
              Run Agent
            </button>
          )}
        </div>

        <div className="min-w-0">
          {running && (
            <div>
              <div className="glass-card p-6 md:p-8 space-y-4 mb-3">
                <div className="h-3.5 w-3/4 rounded-md animate-shimmer" />
                <div className="h-3.5 w-1/2 rounded-md animate-shimmer" />
                <div className="h-3.5 w-5/6 rounded-md animate-shimmer" />
                <div className="h-3.5 w-2/3 rounded-md animate-shimmer" />
              </div>
              <p className="text-text-muted text-xs text-center">{elapsed}s elapsed</p>
            </div>
          )}

          {!running && !job && (
            <div className="glass-card flex min-h-[420px] flex-col items-center justify-center text-center py-20 px-6">
              <TerminalIcon size={64} className="text-surface-border mb-4" />
              <h3 className="font-syne text-lg text-text-primary mb-1">Ready when you are</h3>
              <p className="text-text-secondary text-sm">
                Select an agent and write your prompt.
              </p>
            </div>
          )}

          {!running && job && job.status === "FAILED" && (
            <div className="glass-card border border-red-500/30 p-6 flex items-start gap-3 animate-fade-up">
              <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 font-medium text-sm mb-1">Job failed</p>
                <p className="text-text-secondary text-sm">{job.error}</p>
              </div>
            </div>
          )}

          {!running && job && job.status === "SUCCESS" && (
            <article className="glass-card animate-fade-up overflow-hidden">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-surface-border px-6 py-5 md:px-8">
                <div className="flex items-center gap-2">
                  <StatusBadge status={job.status} />
                  <span className="text-text-muted text-xs">
                    {new Date(job.completed_at).toLocaleString()}
                  </span>
                </div>
                <span className="bg-brand/10 text-brand-light text-xs px-3 py-1 rounded-full">
                  ₹{Number(job.cost_charged).toFixed(2)} deducted
                </span>
              </div>
              <div className="max-w-4xl px-6 py-8 md:px-8">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {job.output}
                </ReactMarkdown>
              </div>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
