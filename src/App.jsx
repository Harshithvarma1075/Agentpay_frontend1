import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MarketDashboard from "./pages/MarketDashboard";
import AgentTerminal from "./pages/AgentTerminal";
import WalletManager from "./pages/WalletManager";
import TransactionHistory from "./pages/TransactionHistory";

import { AdminAuthProvider } from "./admin/context/AdminAuthContext";
import AdminPrivateRoute from "./admin/components/AdminPrivateRoute";
import AdminLogin from "./admin/pages/AdminLogin";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminAgents from "./admin/pages/AdminAgents";
import AdminJobs from "./admin/pages/AdminJobs";
import AdminTransactions from "./admin/pages/AdminTransactions";

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-surface">
      <Sidebar />
      <main className="lg:pl-60 min-h-screen overflow-y-auto">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#16161D",
              color: "#F4F4F6",
              border: "1px solid #FFFFFF0D",
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <AppShell>
                  <MarketDashboard />
                </AppShell>
              </PrivateRoute>
            }
          />
          <Route
            path="/terminal"
            element={
              <PrivateRoute>
                <AppShell>
                  <AgentTerminal />
                </AppShell>
              </PrivateRoute>
            }
          />
          <Route
            path="/history"
            element={
              <PrivateRoute>
                <AppShell>
                  <TransactionHistory />
                </AppShell>
              </PrivateRoute>
            }
          />
          <Route
            path="/wallet"
            element={
              <PrivateRoute>
                <AppShell>
                  <WalletManager />
                </AppShell>
              </PrivateRoute>
            }
          />

          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminPrivateRoute><AdminDashboard /></AdminPrivateRoute>} />
          <Route path="/admin/users" element={<AdminPrivateRoute><AdminUsers /></AdminPrivateRoute>} />
          <Route path="/admin/agents" element={<AdminPrivateRoute><AdminAgents /></AdminPrivateRoute>} />
          <Route path="/admin/jobs" element={<AdminPrivateRoute><AdminJobs /></AdminPrivateRoute>} />
          <Route path="/admin/transactions" element={<AdminPrivateRoute><AdminTransactions /></AdminPrivateRoute>} />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </AdminAuthProvider>
  );
}
