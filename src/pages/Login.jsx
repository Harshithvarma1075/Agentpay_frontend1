import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bot } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useAdminAuth } from "../admin/context/AdminAuthContext";
import adminAxios from "../admin/api/adminAxios";

export default function Login() {
  const { login } = useAuth();
  const { loginAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === "admin" && user.admin_request_status === "approved") {
        const { data } = await adminAxios.post("/api/admin/login", { email, password });
        if (data.success) {
          loginAdmin(data.data.token, data.data.admin);
          navigate("/admin/dashboard");
          return;
        }
      }
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="flex items-center gap-2.5 justify-center mb-10">
            <div className="w-8 h-8 rounded-lg bg-brand/20 flex items-center justify-center">
              <Bot size={18} className="text-brand-light" />
            </div>
            <span className="font-syne font-semibold text-text-primary">AgentPay</span>
          </div>

          <h1 className="font-syne text-3xl text-text-primary mb-2">Welcome back</h1>
          <p className="text-text-secondary text-sm mb-8">
            Sign in to run agents and manage your credits.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand/50 focus:ring-0 outline-none w-full transition"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand/50 focus:ring-0 outline-none w-full transition"
            />

            <label className="flex items-center gap-2 text-sm text-text-secondary select-none cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 rounded border-surface-border bg-surface-card accent-brand"
              />
              Remember me
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_#6366F140] active:scale-95 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-text-secondary text-sm text-center mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-brand-light underline">
              Create one
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gradient-to-br from-brand/20 via-surface-card to-surface relative overflow-hidden">
        <div className="relative flex flex-col items-center">
          <div className="w-52 h-52 bg-brand/30 rounded-full blur-3xl absolute" />
          <Bot size={80} className="relative text-white" />
          <div className="relative mt-10 flex flex-col gap-3">
            {["AI-powered agents", "Metered credits", "Live web access"].map(
              (item) => (
                <span
                  key={item}
                  className="glass-card px-4 py-2 text-sm text-text-primary text-center"
                >
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
