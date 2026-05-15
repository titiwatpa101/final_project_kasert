"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch, isLoggedIn } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import { Shirt, Trash2, Clock, Image as ImageIcon, Sparkles, ChevronDown, ChevronUp, X } from "lucide-react";

const SKIN_TONES: Record<string, string> = {
  fair: "#FDDBB4", light: "#EDB98A", medium: "#C68642", tan: "#8D5524", deep: "#4A2912",
};

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn()) { router.push("/auth/login"); return; }
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/history");
      const data = await res.json();
      setHistory(Array.isArray(data) ? data : []);
    } catch {
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteRecord = async (id: number) => {
    await apiFetch(`/history/${id}`, { method: "DELETE" });
    setHistory((prev) => prev.filter((h) => h.id !== id));
    if (expanded === id) setExpanded(null);
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <div className="min-h-screen bg-[#030304] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.015) 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }} />
      </div>

      <Navbar />

      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-28 pb-16">
        {/* Header */}
        <div className="mb-10">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-400 mb-2 flex items-center gap-2">
            <Clock size={10} /> Analysis History
          </p>
          <h1 className="text-5xl font-extrabold tracking-tight mb-2"
            style={{ fontFamily: "'Syne', sans-serif" }}>My Looks</h1>
          <p className="text-neutral-500 text-sm">Up to 5 records — oldest entries auto-replaced</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-32">
            <div className="w-8 h-8 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          </div>
        ) : history.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center mb-4">
              <ImageIcon size={24} className="text-neutral-600" />
            </div>
            <p className="font-semibold text-neutral-400 mb-1">No analyses yet</p>
            <p className="text-sm text-neutral-600">Upload an outfit to get started</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {/* Slot progress */}
            <div className="flex items-center gap-2 mb-6">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                  i < history.length ? "bg-gradient-to-r from-violet-500 to-indigo-500" : "bg-white/5"
                }`} />
              ))}
              <span className="text-[10px] text-neutral-600 font-semibold ml-1">{history.length}/5</span>
            </div>

            {history.map((item, idx) => (
              <motion.div key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white/[0.03] border border-white/8 rounded-2xl overflow-hidden hover:border-white/12 transition-all">

                <div className="flex items-center gap-4 p-4">
                  {/* Thumbnail */}
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-white/5 flex-shrink-0 border border-white/8">
                    <img src={item.imageUrl} alt="" className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-bold uppercase text-violet-400 flex items-center gap-1">
                        <Shirt size={10} /> {item.analysis?.category ?? 'Unknown'}
                      </span>
                      <span className="text-white/20">·</span>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-wider">{item.analysis?.targetStyle}</span>
                      {item.analysis?.skinTone && (
                        <>
                          <span className="text-white/20">·</span>
                          <div className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: SKIN_TONES[item.analysis.skinTone] ?? '#C68642' }} />
                        </>
                      )}
                    </div>
                    <p className="text-sm font-medium text-white truncate">{item.analysis?.originalItem}</p>
                    <p className="text-[10px] text-neutral-600 mt-0.5">{formatDate(item.createdAt)}</p>
                  </div>

                  {/* Score */}
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-sm flex-shrink-0">
                    {item.analysis?.score ?? '-'}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                      className="p-2 rounded-lg text-neutral-600 hover:text-white hover:bg-white/8 transition-all">
                      {expanded === item.id ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                    <button onClick={() => deleteRecord(item.id)}
                      className="p-2 rounded-lg text-neutral-700 hover:text-red-400 hover:bg-red-500/10 transition-all">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Expanded */}
                <AnimatePresence>
                  {expanded === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden">
                      <div className="px-4 pb-4 pt-3 border-t border-white/5 space-y-4">
                        {/* Palette */}
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider">Palette</span>
                          <div className="flex gap-1.5">
                            {item.analysis?.suggestedColorPalette?.map((c: string, i: number) => (
                              <div key={i} className="w-5 h-5 rounded-full border border-white/10 shadow-sm" style={{ backgroundColor: c }} title={c} />
                            ))}
                          </div>
                        </div>

                        {/* Plan */}
                        <p className="text-sm text-neutral-400 leading-relaxed">{item.analysis?.transformationPlan}</p>

                        {/* Skin tone advice */}
                        {item.analysis?.skinToneAdvice && (
                          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/15">
                            <p className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider mb-1">✦ Skin Tone Advice</p>
                            <p className="text-sm text-neutral-400">{item.analysis.skinToneAdvice}</p>
                          </div>
                        )}

                        {/* Inspirations */}
                        {item.inspirations?.length > 0 && (
                          <div>
                            <p className="text-[10px] font-semibold text-neutral-500 uppercase tracking-wider mb-2">Inspirations</p>
                            <div className="grid grid-cols-4 gap-2">
                              {item.inspirations.slice(0, 4).map((insp: any, i: number) => (
                                <div key={i} className="aspect-[3/4] rounded-xl overflow-hidden bg-white/5">
                                  <img src={insp.image} alt={insp.title}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}