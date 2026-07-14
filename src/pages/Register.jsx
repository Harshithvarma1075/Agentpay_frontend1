import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bot, ShieldCheck, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useAdminAuth } from "../admin/context/AdminAuthContext";
import adminAxios from "../admin/api/adminAxios";

export default function Register() {
  const { register } = useAuth();
  const { loginAdmin } = useAdminAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(name, email, password, role);
      if (role === "admin" && user.admin_request_status === "approved") {
        const { data } = await adminAxios.post("/api/admin/login", { email, password });
        if (data.success) {
          loginAdmin(data.data.token, data.data.admin);
          navigate("/admin/dashboard");
          return;
        }
      }
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Registration failed");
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

          <h1 className="font-syne text-3xl text-text-primary mb-2">Create your account</h1>
          <p className="text-text-secondary text-sm mb-8">
            Start running AI agents in minutes.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand/50 focus:ring-0 outline-none w-full transition"
            />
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
              minLength={8}
              placeholder="Password (min 8 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-surface-card border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand/50 focus:ring-0 outline-none w-full transition"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`flex items-center justify-center gap-2 border rounded-xl px-3 py-2.5 text-sm transition ${
                  role === "user"
                    ? "border-brand/50 bg-brand/15 text-text-primary"
                    : "border-surface-border text-text-secondary hover:bg-surface-hover"
                }`}
              >
                <UserRound size={15} />
                User
              </button>
              <button
                type="button"
                onClick={() => setRole("admin")}
                className={`flex items-center justify-center gap-2 border rounded-xl px-3 py-2.5 text-sm transition ${
                  role === "admin"
                    ? "border-red-400/50 bg-red-500/10 text-text-primary"
                    : "border-surface-border text-text-secondary hover:bg-surface-hover"
                }`}
              >
                <ShieldCheck size={15} />
                Admin
              </button>
            </div>

            {role === "admin" && (
              <p className="text-xs text-amber-300/90 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
                If no admin exists yet, this account becomes the initial super admin. Otherwise, admin access needs approval and you can still use the app as a normal user.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_#6366F140] active:scale-95 disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-text-secondary text-sm text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-light underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex w-1/2 items-center justify-center bg-gradient-to-br from-brand/20 via-surface-card to-surface relative overflow-hidden">
        <div className="relative flex flex-col items-center">
          <div className="w-52 h-52 bg-brand/30 rounded-full blur-3xl absolute" />
          <Bot size={80} className="relative text-white" />
          <div className="relative mt-10 flex flex-col gap-3">
            {["AI-powered agents", "Metered credits", "Admin approval flow"].map(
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
