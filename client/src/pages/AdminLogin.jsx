import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Sparkles, ShieldCheck, CheckCircle2, AlertCircle, X, Smartphone, ArrowRight } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { siteConfig } from "../config/siteConfig";
import { getPasswordStrengthError } from "../utils/password";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loginChallengeToken, setLoginChallengeToken] = useState("");
  const [loginAuthenticatorCode, setLoginAuthenticatorCode] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [inactivityMsg, setInactivityMsg] = useState(false);
  
  // Forced First-Time Password Change State
  const [showFirstTimeModal, setShowFirstTimeModal] = useState(false);
  const [pendingToken, setPendingToken] = useState("");
  const [pendingUser, setPendingUser] = useState(null);
  const [firstTimeNewPassword, setFirstTimeNewPassword] = useState("");
  const [firstTimeConfirmPassword, setFirstTimeConfirmPassword] = useState("");
  const [showFirstTimePass1, setShowFirstTimePass1] = useState(false);
  const [showFirstTimePass2, setShowFirstTimePass2] = useState(false);
  const [firstTimeError, setFirstTimeError] = useState("");
  const [firstTimeLoading, setFirstTimeLoading] = useState(false);

  // Reset Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetUsername, setResetUsername] = useState("");
  const [authenticatorCode, setAuthenticatorCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [resetStatus, setResetStatus] = useState({ type: "", message: "" });
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const completeLogin = ({ token, username: authenticatedUsername, isSuperAdmin, mustChangePassword }) => {
    if (mustChangePassword) {
      setPendingToken(token);
      setPendingUser({ username: authenticatedUsername, isSuperAdmin });
      setShowFirstTimeModal(true);
      return;
    }
    login(token, { username: authenticatedUsername, isSuperAdmin });
    navigate("/admin/dashboard");
  };

  useEffect(() => {
    // If already authenticated, go directly to dashboard
    if (isAuthenticated) {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    if (sessionStorage.getItem("adminInactivityLogout") === "true") {
      setInactivityMsg(true);
      sessionStorage.removeItem("adminInactivityLogout");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoginLoading(true);
    try {
      const res = await api.post("/admin/login", { username, password });
      if (res.data.requiresTwoFactor) {
        setLoginChallengeToken(res.data.challengeToken);
        setLoginAuthenticatorCode("");
        return;
      }
      completeLogin(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Invalid credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLoginTwoFactor = async (event) => {
    event.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(loginAuthenticatorCode)) {
      setError("Enter the six-digit code from your authenticator app.");
      return;
    }
    setLoginLoading(true);
    try {
      const response = await api.post("/admin/login/verify-2fa", {
        challengeToken: loginChallengeToken,
        authenticatorCode: loginAuthenticatorCode,
      });
      completeLogin(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to verify the authenticator code.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleFirstTimePasswordSubmit = async (e) => {
    e.preventDefault();
    setFirstTimeError("");

    if (firstTimeNewPassword !== firstTimeConfirmPassword) {
      setFirstTimeError("Passwords do not match.");
      return;
    }
    const strengthError = getPasswordStrengthError(firstTimeNewPassword);
    if (strengthError) {
      setFirstTimeError(strengthError);
      return;
    }

    setFirstTimeLoading(true);
    try {
      const res = await api.put(
        "/admin/first-time-password",
        { newPassword: firstTimeNewPassword },
        { headers: { Authorization: `Bearer ${pendingToken}` } }
      );

      login(pendingToken, pendingUser);
      setShowFirstTimeModal(false);
      navigate("/admin/dashboard");
    } catch (err) {
      setFirstTimeError(err.response?.data?.message || "Error setting new password.");
    } finally {
      setFirstTimeLoading(false);
    }
  };

  // Step 1: Verify 2FA Code
  const handleVerify2FACode = async (e) => {
    e.preventDefault();
    setResetStatus({ type: "", message: "" });

    if (!resetUsername.trim()) {
      setResetStatus({ type: "error", message: "Please enter your admin username." });
      return;
    }

    if (!authenticatorCode.trim()) {
      setResetStatus({ type: "error", message: "Please enter the 6-digit code from your Authenticator app." });
      return;
    }

    setVerifyLoading(true);
    try {
      const res = await api.post("/admin/verify-totp", {
        username: resetUsername.trim(),
        authenticatorCode: authenticatorCode.trim(),
      });

      setResetToken(res.data.resetToken);
      setResetStep(2);
      setResetStatus({ type: "success", message: "2FA Code Verified! You can now set your new password." });
      
      // Auto-disappear success message after 3.5 seconds
      setTimeout(() => {
        setResetStatus({ type: "", message: "" });
      }, 3500);
    } catch (err) {
      setResetStatus({
        type: "error",
        message: err.response?.data?.message || "Invalid 6-digit code. Please check your Authenticator app.",
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  // Step 2: Set New Password
  const handleFinalPasswordReset = async (e) => {
    e.preventDefault();
    setResetStatus({ type: "", message: "" });

    if (newPassword !== confirmPassword) {
      setResetStatus({ type: "error", message: "New passwords do not match." });
      return;
    }
    const strengthError = getPasswordStrengthError(newPassword);
    if (strengthError) {
      setResetStatus({ type: "error", message: strengthError });
      return;
    }

    setResetLoading(true);
    try {
      const payload = {
        username: resetUsername.trim(),
        resetToken,
        newPassword,
      };

      const res = await api.post("/admin/reset-password", payload);
      setResetStatus({ type: "success", message: res.data.message || "Password reset successfully!" });
      setTimeout(() => {
        setShowForgotModal(false);
        setUsername(resetUsername);
        setPassword("");
        setAuthenticatorCode("");
        setResetToken("");
        setNewPassword("");
        setConfirmPassword("");
        setResetStep(1);
        setResetStatus({ type: "", message: "" });
      }, 2200);
    } catch (err) {
      setResetStatus({
        type: "error",
        message: err.response?.data?.message || "Unable to reset password. Please try verifying your 2FA code again.",
      });
    } finally {
      setResetLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowForgotModal(false);
    setResetStep(1);
    setResetStatus({ type: "", message: "" });
    setAuthenticatorCode("");
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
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

        <form onSubmit={loginChallengeToken ? handleLoginTwoFactor : handleSubmit} className="mt-6 space-y-5">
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
                disabled={Boolean(loginChallengeToken)}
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
                disabled={Boolean(loginChallengeToken)}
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

          {loginChallengeToken && (
            <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/60 p-4">
              <div className="flex items-start gap-2.5">
                <Smartphone size={18} className="mt-0.5 shrink-0 text-wine" />
                <div className="min-w-0 flex-1">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-wine">
                    Authenticator verification
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-warmgrey">
                    Password accepted. Enter the current six-digit code to finish signing in.
                  </p>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    autoFocus
                    value={loginAuthenticatorCode}
                    onChange={(event) => setLoginAuthenticatorCode(event.target.value.replace(/\D/g, ""))}
                    className="mt-3 w-full rounded-xl border border-rosegold-200 bg-white px-4 py-3 text-center font-mono text-lg tracking-[0.35em] text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                    placeholder="000000"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setLoginChallengeToken("");
                      setLoginAuthenticatorCode("");
                      setError("");
                    }}
                    className="mt-3 text-xs font-semibold text-warmgrey underline underline-offset-4 hover:text-wine"
                  >
                    Use a different account
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800 font-medium">
              {error}
            </div>
          )}

          {/* Action Buttons Stack */}
          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full rounded-2xl bg-wine py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink flex items-center justify-center gap-2 min-h-[48px]"
            >
              <ShieldCheck size={17} />
              <span>{loginLoading ? "Verifying…" : loginChallengeToken ? "Verify & Sign In" : "Sign In to Dashboard"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForgotModal(true);
                setResetUsername(username.trim());
              }}
              className="w-full rounded-2xl border border-rosegold-200 bg-rosegold-50/70 py-3.5 text-xs font-semibold uppercase tracking-wider text-wine shadow-2xs transition hover:bg-rosegold-100/90 hover:border-rosegold-300 flex items-center justify-center gap-2 min-h-[48px]"
            >
              <Smartphone size={16} />
              <span>Forgot Password / Reset with Authenticator</span>
            </button>
          </div>
        </form>
      </div>

      {/* High-End Modal Popup for Admin Password Reset via 2-Step Authenticator */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl border border-rosegold-200 bg-white p-6 sm:p-7 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <button
              onClick={handleCloseModal}
              className="absolute top-5 right-5 rounded-full bg-rosegold-50 p-2 text-warmgrey hover:bg-wine hover:text-white transition"
              aria-label="Close dialog"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 border-b border-rosegold-100 pb-3">
              <div className="rounded-2xl bg-rosegold-100/80 p-3 text-wine">
                <Smartphone size={22} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-wine bg-rosegold-50 px-2.5 py-0.5 rounded-full border border-rosegold-200">
                  {resetStep === 1 ? "Step 1 of 2: Verify Code" : "Step 2 of 2: New Password"}
                </span>
                <h3 className="font-display text-lg font-bold text-ink mt-0.5">Reset Admin Password</h3>
              </div>
            </div>

            {/* Single Dynamic Notification Banner (Auto-disappears) */}
            {resetStatus.message && (
              <div className={`rounded-xl border p-3 text-xs font-medium flex items-start gap-2 animate-in fade-in slide-in-from-top-1 duration-200 ${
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

            {/* Step 1: Verify 2FA Code */}
            {resetStep === 1 ? (
              <form onSubmit={handleVerify2FACode} className="space-y-4">
                <div className="rounded-2xl border border-rosegold-200 bg-rosegold-50/40 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-wine flex items-center gap-1.5">
                    <Smartphone size={14} />
                    <span>2FA Security Verification</span>
                  </p>
                  <p className="text-[11px] text-warmgrey leading-relaxed">
                    Open the <strong>Authenticator App</strong> on your phone (previously paired with your admin account) to view your 6-digit code.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1">
                    Admin Username
                  </label>
                  <div className="relative flex items-center">
                    <User size={16} className="absolute left-3 text-warmgrey/60" />
                    <input
                      type="text"
                      value={resetUsername}
                      onChange={(e) => setResetUsername(e.target.value)}
                      placeholder="Enter your admin username"
                      className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-4 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1 flex items-center justify-between">
                    <span>6-Digit Authenticator Code</span>
                    <span className="text-[10px] text-wine font-semibold normal-case">Compatible with all Authenticator Apps</span>
                  </label>
                  <div className="relative flex items-center">
                    <Smartphone size={16} className="absolute left-3 text-warmgrey/60" />
                    <input
                      type="text"
                      maxLength={7}
                      value={authenticatorCode}
                      onChange={(e) => setAuthenticatorCode(e.target.value)}
                      placeholder="e.g. 123 456"
                      className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-4 py-2.5 font-mono text-sm tracking-widest text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-full border border-rosegold-200 px-4 py-2 text-xs font-semibold text-warmgrey hover:bg-rosegold-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={verifyLoading}
                    className="rounded-full bg-wine px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-ink transition flex items-center gap-1.5"
                  >
                    <span>{verifyLoading ? "Verifying..." : "Verify Code"}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </form>
            ) : (
              /* Step 2: Set New Password (Unlocked after Code Verification) */
              <form onSubmit={handleFinalPasswordReset} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1">
                    New Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock size={16} className="absolute left-3 text-warmgrey/60" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars (A-Z, a-z, 0-9, symbol)"
                      className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-11 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 text-warmgrey/70 transition hover:text-wine"
                      aria-label={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock size={16} className="absolute left-3 text-warmgrey/60" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-11 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 text-warmgrey/70 transition hover:text-wine"
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResetStep(1);
                      setResetStatus({ type: "", message: "" });
                    }}
                    className="text-xs font-semibold text-warmgrey hover:text-wine hover:underline"
                  >
                    ← Back to Step 1
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="rounded-full border border-rosegold-200 px-4 py-2 text-xs font-semibold text-warmgrey hover:bg-rosegold-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="rounded-full bg-wine px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-ink transition"
                    >
                      {resetLoading ? "Resetting..." : "Reset & Save Password"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Forced First-Time Password Setup Modal */}
      {showFirstTimeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-3xl border border-rosegold-200 bg-white p-6 sm:p-7 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center gap-3 border-b border-rosegold-100 pb-3">
              <div className="rounded-2xl bg-amber-100 p-3 text-amber-800">
                <ShieldCheck size={24} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  First-Time Security Setup
                </span>
                <h3 className="font-display text-lg font-bold text-ink mt-0.5">Create Your Private Password</h3>
              </div>
            </div>

            <p className="text-xs text-warmgrey leading-relaxed">
              Welcome, <strong>{pendingUser?.username}</strong>! Your account was created by the Root Super Admin. For your privacy & security, please create your own private password. Once set, <strong>even the Root Super Admin will not know your password</strong>.
            </p>

            <form onSubmit={handleFirstTimePasswordSubmit} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1">
                  Create New Password
                </label>
                <div className="relative flex items-center">
                  <Lock size={16} className="absolute left-3 text-warmgrey/60" />
                  <input
                    type={showFirstTimePass1 ? "text" : "password"}
                    value={firstTimeNewPassword}
                    onChange={(e) => setFirstTimeNewPassword(e.target.value)}
                    placeholder="Min 8 chars (A-Z, a-z, 0-9, symbol)"
                    className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-11 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowFirstTimePass1((prev) => !prev)}
                    className="absolute right-3 text-warmgrey/70 transition hover:text-wine"
                    aria-label={showFirstTimePass1 ? "Hide password" : "Show password"}
                  >
                    {showFirstTimePass1 ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-warmgrey mb-1">
                  Confirm New Password
                </label>
                <div className="relative flex items-center">
                  <Lock size={16} className="absolute left-3 text-warmgrey/60" />
                  <input
                    type={showFirstTimePass2 ? "text" : "password"}
                    value={firstTimeConfirmPassword}
                    onChange={(e) => setFirstTimeConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-rosegold-200 bg-white pl-9 pr-11 py-2.5 text-sm text-ink focus:border-wine focus:outline-none focus:ring-2 focus:ring-wine/20"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowFirstTimePass2((prev) => !prev)}
                    className="absolute right-3 text-warmgrey/70 transition hover:text-wine"
                    aria-label={showFirstTimePass2 ? "Hide password" : "Show password"}
                  >
                    {showFirstTimePass2 ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {firstTimeError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 font-medium">
                  {firstTimeError}
                </div>
              )}

              <button
                type="submit"
                disabled={firstTimeLoading}
                className="w-full rounded-2xl bg-wine py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-ink flex items-center justify-center gap-2"
              >
                <ShieldCheck size={17} />
                <span>{firstTimeLoading ? "Saving Password..." : "Save Password & Proceed to Dashboard"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
