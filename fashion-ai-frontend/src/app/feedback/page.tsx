"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Star, MessageSquare, Sparkles, TrendingUp, Users, Award } from "lucide-react";

const EMOJI_LABELS: Record<string, string> = {
  "😍": "Love it", "😊": "Good", "😐": "Okay", "😕": "Not great", "😤": "Poor",
};

function StarDisplay({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size}
          className={s <= rating ? "text-amber-400 fill-amber-400" : "text-neutral-700"} />
      ))}
    </div>
  );
}

export default function FeedbackDashboard() {
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("http://localhost:3001/feedback").then((r) => r.json()),
      fetch("http://localhost:3001/feedback/stats").then((r) => r.json()),
    ]).then(([fb, st]) => {
      setFeedbacks(Array.isArray(fb) ? fb : []);
      setStats(st);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = filter ? feedbacks.filter((f) => f.rating === filter) : feedbacks;

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-[#030304] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[600px] h-[400px] bg-amber-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[400px] bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.015) 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }} />
      </div>

      <Navbar />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-28 pb-16">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-400 mb-2 flex items-center gap-2">
            <MessageSquare size={10} /> User Feedback
          </p>
          <h1 className="text-5xl font-extrabold tracking-tight mb-2"
            style={{ fontFamily: "'Syne', sans-serif" }}>What People Say</h1>
          <p className="text-neutral-500 text-sm">Real feedback from real users</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-32">
            <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {/* Average Rating */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  className="col-span-2 md:col-span-1 bg-white/[0.03] border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                      <Star size={14} className="text-amber-400 fill-amber-400" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-neutral-500 tracking-wider">Avg Rating</span>
                  </div>
                  <p className="text-4xl font-extrabold text-white mb-1"
                    style={{ fontFamily: "'Syne', sans-serif" }}>{stats.avg}</p>
                  <StarDisplay rating={Math.round(stats.avg)} size={12} />
                </motion.div>

                {/* Total */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="bg-white/[0.03] border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                      <Users size={14} className="text-violet-400" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-neutral-500 tracking-wider">Total</span>
                  </div>
                  <p className="text-4xl font-extrabold text-white"
                    style={{ fontFamily: "'Syne', sans-serif" }}>{stats.total}</p>
                  <p className="text-xs text-neutral-600 mt-1">responses</p>
                </motion.div>

                {/* Top Emoji */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white/[0.03] border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center">
                      <Sparkles size={14} className="text-pink-400" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-neutral-500 tracking-wider">Top Mood</span>
                  </div>
                  {Object.keys(stats.emojiCount).length > 0 ? (
                    <>
                      <p className="text-4xl mb-1">
                        {Object.entries(stats.emojiCount).sort((a: any, b: any) => b[1] - a[1])[0]?.[0]}
                      </p>
                      <p className="text-xs text-neutral-600">
                        {EMOJI_LABELS[Object.entries(stats.emojiCount).sort((a: any, b: any) => b[1] - a[1])[0]?.[0]]}
                      </p>
                    </>
                  ) : <p className="text-neutral-600 text-sm">No data</p>}
                </motion.div>

                {/* Rating Distribution */}
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="bg-white/[0.03] border border-white/8 rounded-2xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <TrendingUp size={14} className="text-emerald-400" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase text-neutral-500 tracking-wider">Distribution</span>
                  </div>
                  <div className="space-y-1">
                    {[5, 4, 3, 2, 1].map((r) => {
                      const count = stats.dist.find((d: any) => d.rating === r)?.count ?? 0;
                      const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
                      return (
                        <div key={r} className="flex items-center gap-2">
                          <span className="text-[10px] text-neutral-600 w-2">{r}</span>
                          <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                              transition={{ delay: 0.3, duration: 0.6 }}
                              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full" />
                          </div>
                          <span className="text-[10px] text-neutral-600 w-4 text-right">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            )}

            {/* Filter by rating */}
            <div className="flex items-center gap-2 mb-6">
              <span className="text-[10px] text-neutral-500 uppercase tracking-wider font-semibold mr-1">Filter:</span>
              <button onClick={() => setFilter(null)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                  !filter ? "bg-white text-black" : "bg-white/5 text-neutral-500 hover:bg-white/10"
                }`}>All</button>
              {[5, 4, 3, 2, 1].map((r) => (
                <button key={r} onClick={() => setFilter(filter === r ? null : r)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all ${
                    filter === r ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-white/5 text-neutral-500 hover:bg-white/10"
                  }`}>
                  <Star size={10} className={filter === r ? "fill-amber-400" : ""} /> {r}
                </button>
              ))}
              <span className="ml-auto text-[10px] text-neutral-600">{filtered.length} results</span>
            </div>

            {/* Feedback Grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-20 text-neutral-600">
                <MessageSquare size={32} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No feedback yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {filtered.map((fb, idx) => (
                    <motion.div key={fb.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.03 }}
                      className="group bg-white/[0.03] border border-white/8 rounded-2xl p-5 hover:border-white/15 hover:bg-white/[0.05] transition-all">

                      {/* Top row */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          {/* Avatar */}
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/30 to-indigo-500/30 border border-violet-500/20 flex items-center justify-center text-sm font-bold text-violet-300">
                            {fb.userName?.charAt(0).toUpperCase() ?? "?"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white leading-tight">{fb.userName}</p>
                            <p className="text-[10px] text-neutral-600">{formatDate(fb.createdAt)}</p>
                          </div>
                        </div>
                        {fb.emoji && (
                          <span className="text-2xl" title={EMOJI_LABELS[fb.emoji]}>{fb.emoji}</span>
                        )}
                      </div>

                      {/* Stars */}
                      <StarDisplay rating={fb.rating} size={13} />

                      {/* Comment */}
                      {fb.comment && (
                        <p className="mt-3 text-sm text-neutral-400 leading-relaxed line-clamp-3 italic">
                          "{fb.comment}"
                        </p>
                      )}

                      {/* Trigger badge */}
                      <div className="mt-3">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-[9px] font-semibold uppercase tracking-wider ${
                          fb.trigger === 'post_analysis'
                            ? 'bg-indigo-500/10 text-indigo-400'
                            : fb.trigger === 'daily'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-neutral-500/10 text-neutral-500'
                        }`}>
                          {fb.trigger === 'post_analysis' ? '⚡ After Analysis'
                            : fb.trigger === 'daily' ? '🌅 Daily Check-in'
                            : '⏱ Periodic'}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
