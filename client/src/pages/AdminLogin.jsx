import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, User, Sparkles, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { siteConfig } from "../config/siteConfig";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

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

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-6 py-12">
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

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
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
      </div>
    </section>
  );
}