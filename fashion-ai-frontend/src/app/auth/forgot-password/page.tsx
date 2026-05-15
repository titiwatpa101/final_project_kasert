"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, CheckCircle2, AlertCircle, Zap, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:3001/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSent(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030304] flex items-center justify-center p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-indigo-600/8 rounded-full blur-[140px]" />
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
            style={{ fontFamily: "'Syne', sans-serif" }}>Reset password</h1>
          <p className="text-neutral-500 text-sm">Enter your email to receive a reset link</p>
        </div>

        <div className="bg-white/[0.03] border border-white/8 rounded-3xl p-7 backdrop-blur-xl">
          {sent ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-4">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                <CheckCircle2 size={28} className="text-emerald-400" />
              </div>
              <h3 className="font-bold text-white mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>Check your inbox</h3>
              <p className="text-neutral-500 text-sm leading-relaxed mb-1">
                If <span className="text-white font-medium">{email}</span> exists in our system,
                you'll receive a reset link shortly.
              </p>
              <p className="text-neutral-600 text-xs mb-6">Link expires in 15 minutes</p>
              <Link href="/auth/login"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 rounded-xl text-xs font-bold text-white transition-all">
                Back to Sign In <ArrowRight size={12} />
              </Link>
            </motion.div>
          ) : (
            <>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-medium mb-4">
                  <AlertCircle size={14} /> {error}
                </motion.div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest">Email Address</label>
                  <div className="relative">
                    <Mail size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600" />
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="w-full bg-white/5 border border-white/8 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-indigo-500/50 outline-none transition-all" />
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="group w-full py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2">
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    : <>Send Reset Link <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" /></>}
                </button>
              </form>
              <p className="text-center text-neutral-600 text-xs mt-5">
                Remembered it?{" "}
                <Link href="/auth/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">Sign in</Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}