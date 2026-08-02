import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Sparkles, ShieldCheck, KeyRound, ArrowLeft, CheckCircle2, AlertCircle, X } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { siteConfig } from "../config/siteConfig";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [inactivityMsg, setInactivityMsg] = useState(false);
  
  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetUsername, setResetUsername] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetStatus, setResetStatus] = useState({ type: "", message: "" });
  const [resetLoading, setResetLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem("adminInactivityLogout") === "true") {
      setInactivityMsg(true);
      sessionStorage.removeItem("adminInactivityLogout");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/admin/login", { username, password });
      login(res.data.token, {
        username: res.data.username,
        isSuperAdmin: res.data.isSuperAdmin,
      });
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Invalid credentials.");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetStatus({ type: "", message: "" });

    if (newPassword !== confirmPassword) {
      setResetStatus({ type: "error", message: "Passwords do not match." });
      return;
    }

    setResetLoading(true);
    try {
      const res = await api.post("/admin/reset-password", {
        username: resetUsername,
        recoveryKey,
        newPassword,
      });
      setResetStatus({ type: "success", message: res.data.message || "Password reset successfully!" });
      setTimeout(() => {
        setShowForgotModal(false);
        setUsername(resetUsername);
        setPassword("");
        setResetStatus({ type: "", message: "" });
      }, 2500);
    } catch (err) {
      setResetStatus({
        type: "error",
        message: err.response?.data?.message || "Unable to reset password. Verify your recovery key.",
      });
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-12">
      <div className="rounded-3xl border border-rosegold-200 bg-white/90 p-8 shadow-xl backdrop-blur-md sm:p-10">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-rosegold-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-wine shadow-xs">
            <Sparkles size={13} className="text-wine" />
            Studio Administration
          </span>
          <h1 className="font-display text-3xl font-medium tracking-tight text-ink mt-2">
            {siteConfig.brandName}
          </h1>
          <p className="text-xs text-warmgrey">
            Sign in to access your administrative studio dashboard
          </p>
        </div>

        {inactivityMsg && (
          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-medium text-amber-900 shadow-xs">
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <span>You were automatically logged out due to inactivity for security reasons. Please sign in again.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2">
              Username
            </label>
            <div className="relative flex items-center">
              <User size={18} className="absolute left-3.5 text-warmgrey/60" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full rounded-xl border border-rosegold-200 bg-white/90 pl-10 pr-4 py-3 text-sm text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20 min-h-[48px]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-2">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock size={18} className="absolute left-3.5 text-warmgrey/60" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-rosegold-200 bg-white/90 pl-10 pr-11 py-3 text-sm text-ink transition focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20 min-h-[48px]"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 text-warmgrey/70 transition hover:text-wine"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-wine py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink flex items-center justify-center gap-2"
          >
            <ShieldCheck size={16} />
            <span>Sign In to Dashboard</span>
          </button>
        </form>

        {/* Elegant Footer Row for Password Recovery */}
        <div className="mt-6 border-t border-rosegold-100 pt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setShowForgotModal(true);
              setResetUsername(username);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-200 bg-rosegold-50/70 px-4 py-2 text-xs font-semibold text-warmgrey transition hover:border-wine hover:bg-wine hover:text-white shadow-2xs"
          >
            <KeyRound size={13} />
            <span>Forgot Password / Account Recovery</span>
          </button>
        </div>
      </div>

      {/* High-End Modal Popup for Admin Password Reset */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl border border-rosegold-200 bg-white p-7 shadow-2xl space-y-5">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-5 right-5 rounded-full bg-rosegold-50 p-2 text-warmgrey hover:bg-wine hover:text-white transition"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 border-b border-rosegold-100 pb-3">
              <div className="rounded-2xl bg-rosegold-100/80 p-3 text-wine">
                <KeyRound size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-wine bg-rosegold-50 px-2 py-0.5 rounded-full border border-rosegold-200">
                  Security Recovery
                </span>
                <h3 className="font-display text-lg font-bold text-ink">Reset Admin Password</h3>
              </div>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1.5">
                  Admin Username
                </label>
                <input
                  type="text"
                  value={resetUsername}
                  onChange={(e) => setResetUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full rounded-xl border border-rosegold-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1.5">
                  Master Security Recovery Key
                </label>
                <input
                  type="password"
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  placeholder="Enter Master Recovery Key"
                  className="w-full rounded-xl border border-rosegold-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                  required
                />
                <p className="mt-1 text-[11px] text-warmgrey">
                  Default Key: <span className="font-mono font-semibold text-wine">SisterBeauty2026!RecoveryKey</span>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1.5">
                  New Strong Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters (A-Z, a-z, 0-9, symbol)"
                  className="w-full rounded-xl border border-rosegold-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full rounded-xl border border-rosegold-200 bg-white px-4 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                  required
                />
              </div>

              {resetStatus.message && (
                <div className={`rounded-xl border p-3 text-xs font-medium flex items-start gap-2 ${
                  resetStatus.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-800"
                }`}>
                  {resetStatus.type === "success" ? (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{resetStatus.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="rounded-full border border-rosegold-200 px-4 py-2 text-xs font-semibold text-warmgrey hover:bg-rosegold-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="rounded-full bg-wine px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-ink"
                >
                  {resetLoading ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}