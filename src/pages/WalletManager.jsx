import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import confetti from "canvas-confetti";
import toast from "react-hot-toast";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

const PRESET_AMOUNTS = [100, 250, 500, 1000];

const STATUS_STYLES = {
  SUCCESS: "bg-green-500/10 text-green-400",
  INITIATED: "bg-yellow-500/10 text-yellow-400",
  FAILED: "bg-red-500/10 text-red-400",
};

export default function WalletManager() {
  const { user, setUser } = useAuth();
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [amount, setAmount] = useState("");
  const [paying, setPaying] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [balanceRes, txnRes] = await Promise.all([
        axiosClient.get("/api/wallet/balance"),
        axiosClient.get("/api/wallet/history"),
      ]);
      setBalance(balanceRes.data.data.balance);
      setTransactions(txnRes.data.data);
    } catch (err) {
      toast.error(err?.response?.data?.error || "Could not load wallet");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pollForBalanceChange = (startingBalance) => {
    let attempts = 0;
    const maxAttempts = 10; // ~30s at 3s interval

    const interval = setInterval(async () => {
      attempts += 1;
      try {
        const res = await axiosClient.get("/api/wallet/balance");
        const newBalance = res.data.data.balance;

        if (newBalance !== startingBalance) {
          clearInterval(interval);
          setBalance(newBalance);
          setPaying(false);
          setShowModal(false);
          if (user) setUser({ ...user, wallet_balance: newBalance });
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
          toast.success("Wallet credited");
          loadData();
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setPaying(false);
          toast.error("Payment is still processing — check back shortly");
        }
      } catch {
        clearInterval(interval);
        setPaying(false);
      }
    }, 3000);
  };

  const handlePay = async () => {
    const amt = Number(amount);
    if (!amt || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    try {
      const orderRes = await axiosClient.post("/api/wallet/create-order", { amount: amt });
      const { order_id, amount: amountPaise, currency, key_id } = orderRes.data.data;

      const options = {
        key: key_id,
        amount: amountPaise,
        currency,
        order_id,
        name: "AgentPay",
        description: "Wallet top-up",
        theme: { color: "#6366F1" },
        handler: async (response) => {
          setPaying(true);
          try {
            await axiosClient.post("/api/wallet/verify-payment", response);
            await loadData();
            const balanceRes = await axiosClient.get("/api/wallet/balance");
            const newBalance = balanceRes.data.data.balance;
            setBalance(newBalance);
            if (user) setUser({ ...user, wallet_balance: newBalance });
            setPaying(false);
            setShowModal(false);
            confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
            toast.success("Wallet credited");
          } catch (err) {
            toast.error(err?.response?.data?.error || "Payment verification pending");
            pollForBalanceChange(balance);
          }
        },
        modal: {
          ondismiss: () => {
            // User closed the checkout without completing payment.
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Could not start payment");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 animate-fade-up">
      <h1 className="font-syne text-3xl font-semibold text-text-primary">Wallet</h1>
      <p className="text-text-secondary text-sm mt-1.5 mb-8">
        Manage your credits and top up any time.
      </p>

      <div className="glass-card p-8 flex items-center justify-between flex-wrap gap-6 mb-8">
        <div>
          <p className="font-syne text-4xl font-bold text-text-primary">
            ₹{loading ? "…" : Number(balance ?? 0).toFixed(4)}
          </p>
          <p className="text-text-muted mt-1">Available credits</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_#6366F140] active:scale-95"
        >
          <Plus size={16} />
          Add Credits
        </button>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-text-muted border-b border-surface-border">
              <th className="px-5 py-3 font-normal">Date</th>
              <th className="px-5 py-3 font-normal">Amount</th>
              <th className="px-5 py-3 font-normal">Status</th>
              <th className="px-5 py-3 font-normal">Payment ID</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 && !loading && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-text-muted">
                  No transactions yet.
                </td>
              </tr>
            )}
            {transactions.map((t) => (
              <tr key={t.id} className="border-b border-surface-border last:border-0">
                <td className="px-5 py-3 text-text-secondary">
                  {new Date(t.created_at).toLocaleDateString()}
                </td>
                <td className="px-5 py-3 text-text-primary">₹{Number(t.amount).toFixed(2)}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-3 py-1 rounded-full ${STATUS_STYLES[t.status]}`}>
                    {t.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-text-secondary font-mono text-xs">
                  {t.razorpay_payment_id || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-surface-card border border-surface-border rounded-2xl p-8 w-full max-w-md relative animate-fade-up">
            <button
              onClick={() => !paying && setShowModal(false)}
              className="absolute top-5 right-5 text-text-muted hover:text-text-primary"
            >
              <X size={18} />
            </button>

            <h2 className="font-syne text-xl text-text-primary mb-6">Add credits</h2>

            {paying ? (
              <div className="flex flex-col items-center py-8">
                <span className="w-8 h-8 border-2 border-brand/40 border-t-brand rounded-full animate-spin-slow mb-4" />
                <p className="text-text-secondary text-sm">Payment processing…</p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-4">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setAmount(String(preset))}
                      className={`px-4 py-1.5 rounded-full text-sm border transition-all ${
                        String(preset) === amount
                          ? "bg-brand/15 border-brand/30 text-text-primary"
                          : "border-surface-border text-text-secondary hover:bg-surface-hover"
                      }`}
                    >
                      ₹{preset}
                    </button>
                  ))}
                </div>

                <input
                  type="number"
                  min="1"
                  placeholder="Custom amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="bg-surface w-full border border-surface-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand/50 focus:ring-0 outline-none transition mb-6"
                />

                <button
                  onClick={handlePay}
                  className="w-full bg-brand hover:bg-brand-dark text-white font-medium px-5 py-2.5 rounded-xl transition-all duration-200 hover:shadow-[0_0_20px_#6366F140] active:scale-95"
                >
                  Proceed to Pay
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
