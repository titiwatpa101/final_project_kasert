"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Zap, ArrowRight, Sparkles, Eye, Palette } from "lucide-react";

const features = [
  { icon: Zap, label: "AI Analysis", desc: "Gemini vision identifies your outfit instantly" },
  { icon: Eye, label: "Style Match", desc: "Get curated looks that fit your aesthetic" },
  { icon: Palette, label: "Skin Tone", desc: "Personalized color advice for your complexion" },
];

export default function IntroPage() {
  return (
    <main className="min-h-screen bg-[#030304] text-white overflow-hidden" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-20">
        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-semibold tracking-widest uppercase">
            <Sparkles size={12} />
            Powered by Gemini AI
          </div>
        </motion.div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }} className="text-center mb-16">
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight leading-none mb-6"
            style={{ fontFamily: "'Syne', sans-serif" }}>
            <span className="block text-white">Transform Your</span>
            <span className="block bg-gradient-to-r from-violet-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Fashion Style
            </span>
          </h1>
          <p className="text-lg text-neutral-400 max-w-xl mx-auto leading-relaxed font-light">
            Upload any outfit photo and get instant AI-powered style analysis,
            personalized recommendations, and curated visual inspiration.
          </p>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }} className="flex justify-center gap-4 mb-24">
          <Link href="/auth/register"
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-sm tracking-wide transition-all shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5">
            Start for Free
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link href="/auth/login"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 text-white font-semibold text-sm tracking-wide transition-all">
            Sign In
          </Link>
        </motion.div>

        {/* Features */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="group p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/10 transition-all">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <f.icon size={18} className="text-violet-400" />
              </div>
              <h3 className="font-bold text-white mb-1 text-sm tracking-wide uppercase"
                style={{ fontFamily: "'Syne', sans-serif" }}>{f.label}</h3>
              <p className="text-neutral-500 text-sm font-light leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}