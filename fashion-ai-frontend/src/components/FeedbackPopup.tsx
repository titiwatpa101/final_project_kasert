"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Send, Sparkles } from "lucide-react";
import { getToken } from "@/lib/auth";

interface Props {
  trigger?: string;
  onClose: () => void;
}

const EMOJIS = [
  { value: "😍", label: "Love it" },
  { value: "😊", label: "Good" },
  { value: "😐", label: "Okay" },
  { value: "😕", label: "Not great" },
  { value: "😤", label: "Poor" },
];

export default function FeedbackPopup({ trigger = "post_analysis", onClose }: Props) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [emoji, setEmoji] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!rating) return;
    setLoading(true);
    try {
      const token = getToken();
      await fetch("http://localhost:3001/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ rating, emoji: emoji || null, comment: comment || null, trigger }),
      });
      setDone(true);
      setTimeout(onClose, 2000);
    } catch {
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", damping: 20 }}
        className="w-full max-w-sm bg-[#0d0d0f] border border-white/10 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-violet-600/15 rounded-full blur-[60px] pointer-events-none" />

        {/* Close */}
        <button onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-600 hover:text-white hover:bg-white/8 transition-all">
          <X size={16} />
        </button>

        <AnimatePresence mode="wait">
          {done ? (
            // Success state
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }}
                className="text-5xl mb-4">🎉</motion.div>
              <h3 className="font-bold text-white text-lg mb-1"
                style={{ fontFamily: "'Syne', sans-serif" }}>Thank you!</h3>
              <p className="text-neutral-500 text-sm">Your feedback means a lot to us</p>
            </motion.div>
          ) : (
            <motion.div key="form" className="relative z-10">
              {/* Header */}
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-violet-500/20 flex items-center justify-center">
                  <Sparkles size={14} className="text-violet-400" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm"
                    style={{ fontFamily: "'Syne', sans-serif" }}>How was your experience?</h3>
                  <p className="text-neutral-600 text-[10px]">Help us improve AI Fashion</p>
                </div>
              </div>

              {/* Star Rating */}
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest mb-2.5">Rating</p>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="transition-all hover:scale-110 active:scale-95">
                      <Star size={28}
                        className={`transition-all ${
                          star <= (hoverRating || rating)
                            ? "text-amber-400 fill-amber-400"
                            : "text-neutral-700"
                        }`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Emoji Reaction */}
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest mb-2.5">Reaction</p>
                <div className="flex gap-2">
                  {EMOJIS.map((e) => (
                    <button key={e.value} onClick={() => setEmoji(emoji === e.value ? "" : e.value)}
                      title={e.label}
                      className={`text-2xl p-2 rounded-xl transition-all hover:scale-110 active:scale-95 ${
                        emoji === e.value
                          ? "bg-white/15 ring-1 ring-white/30 scale-110"
                          : "bg-white/5 hover:bg-white/10"
                      }`}>
                      {e.value}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment */}
              <div className="mb-5">
                <p className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest mb-2.5">
                  Comment <span className="normal-case font-normal text-neutral-700">(optional)</span>
                </p>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us what you think..."
                  rows={2}
                  className="w-full bg-white/5 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-700 focus:border-violet-500/40 focus:bg-white/8 outline-none transition-all resize-none"
                />
              </div>

              {/* Submit */}
              <div className="flex gap-2">
                <button onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-white/8 text-neutral-500 hover:text-white hover:bg-white/5 text-xs font-semibold transition-all">
                  Skip
                </button>
                <button onClick={handleSubmit} disabled={!rating || loading}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/20">
                  {loading
                    ? <span className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    : <><Send size={12} /> Submit</>}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
