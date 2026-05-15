"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, CheckCircle2, AlertCircle, Zap, ArrowRight } from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const params = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const t = params.get("token");
    if (!t) setError("Invalid or missing token. Please request a new reset link.");
    else setToken(t);
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:3001/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccess(true);
      setTimeout(() => router.push("/auth/login"), 3000);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030304] flex items-center justify-center p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-violet-600/8 rounded-full blur-[140px]" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }} className="w-full max-w-sm relative">

        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8">
            <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Zap size={17} className="text-white" fill="white" />
            </div>
            <span className="text-white font-bold text-lg" style={{ fontFamily: "'Syne', sans-serif" }}>
              AI<span className="text-indigo-400">Fashion</span>
            </span>
          </Link>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2"
            style={{ fontFamily: "'Syne', sans-serif" }}>New password</h1>
          <p className="text-neutral-500 text-sm">Choose a strong password for your account</p>
        </div>

        <div className="bg-white/[0.03] border border-white/8 rounded-3xl p-7 backdrop-blur-xl">
          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                <CheckCircle2 size={28} className="text-emerald-400" />
              </div>
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Password updated!</h3>
              <p className="text-neutral-500 text-sm">Redirecting to sign in...</p>
            </motion.div>
          ) : (
            <>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-medium mb-4">
                  <AlertCircle size={14} /> {error}
                </motion.div>
              )}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest">New Password</label>
                  <div className="relative">
                    <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600" />
                    <input type="password" required minLength={6} value={password}
                      onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-indigo-500/50 outline-none transition-all" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest">Confirm Password</label>
                  <div className="relative">
                    <Lock size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600" />
                    <input type="password" required minLength={6} value={confirm}
                      onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat password"
                      className={`w-full bg-white/5 border rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-neutral-600 outline-none transition-all ${
                        confirm && password !== confirm ? "border-red-500/40" : "border-white/8 focus:border-indigo-500/50"
                      }`} />
                  </div>
                  {confirm && password !== confirm && (
                    <p className="text-red-400 text-[10px] font-medium">Passwords do not match</p>
                  )}
                </div>
                <button type="submit" disabled={loading || !token}
                  className="group w-full py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2 mt-1">
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    : <>Update Password <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" /></>}
                </button>
              </form>
              <p className="text-center text-neutral-600 text-xs mt-5">
                <Link href="/auth/forgot-password" className="text-indigo-400 hover:text-indigo-300 font-semibold">
                  Request a new link
                </Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}