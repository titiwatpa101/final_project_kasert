"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, Sparkles, Image as ImageIcon, CheckCircle2,
  Wand2, RefreshCw, AlertCircle, X, Search, Shirt, User, Star
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { getToken } from "@/lib/auth";
import { useFeedback } from "@/hooks/useFeedback";
import FeedbackPopup from "@/components/FeedbackPopup";

const SKIN_TONES = [
  { value: "",       hex: "#C8A882", label: "Auto" },
  { value: "fair",   hex: "#FDDBB4", label: "Fair" },
  { value: "light",  hex: "#EDB98A", label: "Light" },
  { value: "medium", hex: "#C68642", label: "Medium" },
  { value: "tan",    hex: "#8D5524", label: "Tan" },
  { value: "deep",   hex: "#4A2912", label: "Deep" },
];

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [inspirations, setInspirations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState("Streetwear");
  const [selectedSkinTone, setSelectedSkinTone] = useState("");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: "", type: "error" });

  const { show, trigger, close, triggerPostAnalysis, openFeedback } = useFeedback();

  const styleOptions = ["Auto", "Streetwear", "Minimal", "Old Money", "Formal", "Vintage", "Gorpcore"];

  const showAlert = (message: string, type = "error") => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert((prev) => ({ ...prev, show: false })), 5000);
  };

  const handleFile = (e: any) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setAnalysis(null);
    setInspirations([]);
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setAnalysis(null);
    setInspirations([]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("userStyle", selectedStyle);
    formData.append("weight", weight);
    formData.append("height", height);
    if (selectedSkinTone) formData.append("skinTone", selectedSkinTone);

    try {
      const token = getToken();
      const res = await fetch("http://localhost:3001/upload", {
        method: "POST",
        body: formData,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();

      if (!data.success || data.isOutfit === false) {
        showAlert(data.message || "No clothing detected in image", "error");
      } else {
        setAnalysis(data.analysis);
        triggerPostAnalysis();
        setInspirations(data.inspirations || []);
        showAlert("Analysis complete!", "success");
      }
    } catch {
      showAlert("Cannot connect to server", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050506] text-white font-sans p-6 md:p-12 relative overflow-x-hidden">
      <Navbar />

      {/* Alert */}
      <AnimatePresence>
        {alert.show && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: "-50%" }}
            animate={{ opacity: 1, y: 24, x: "-50%" }}
            exit={{ opacity: 0, y: -50, x: "-50%" }}
            className={`fixed top-0 left-1/2 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl min-w-[320px] ${
              alert.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-red-500/10 border-red-500/20 text-red-400"
            }`}
          >
            {alert.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
            <span className="text-sm font-bold">{alert.message}</span>
            <button onClick={() => setAlert({ ...alert, show: false })}><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Zoom Modal */}
      <AnimatePresence>
        {isZoomed && preview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
            onClick={() => setIsZoomed(false)}>
            <motion.img initial={{ scale: 0.9 }} animate={{ scale: 1 }} src={preview}
              className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto pt-16">
        <header className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-4 py-1 rounded-full text-[10px] font-bold tracking-widest mb-4 border border-indigo-500/20">
            <Sparkles size={14} /> FASHION INTELLIGENCE
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase italic tracking-tighter">AI Transformation</h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upload & Controls */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-neutral-900/50 border border-neutral-800 p-2 rounded-[2.5rem]">
              {preview ? (
                <div className="relative group rounded-[2rem] overflow-hidden bg-black flex items-center justify-center aspect-[4/5]">
                  <img src={preview} className="w-full h-full object-contain" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button onClick={() => setIsZoomed(true)} className="p-3 bg-black/60 rounded-full hover:bg-white/20 transition-all"><Search size={18} /></button>
                    <button onClick={() => { setFile(null); setPreview(null); setAnalysis(null); setInspirations([]); }}
                      className="p-3 bg-black/60 rounded-full hover:bg-red-500 transition-all"><RefreshCw size={18} /></button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-[4/5] cursor-pointer hover:bg-neutral-800/30 rounded-[2rem] border-2 border-dashed border-neutral-800 transition-all group">
                  <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="text-neutral-500" />
                  </div>
                  <span className="text-sm font-bold opacity-50 uppercase tracking-widest">Upload Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                </label>
              )}
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-[2.5rem] space-y-6">
              {/* Style */}
              <div>
                <label className="text-[10px] font-black uppercase text-neutral-500 tracking-widest mb-4 block">Target Style</label>
                <div className="grid grid-cols-2 gap-2">
                  {styleOptions.map(style => (
                    <button key={style} onClick={() => setSelectedStyle(style)}
                      className={`py-2 px-3 rounded-xl text-[10px] font-bold border transition-all ${
                        selectedStyle === style ? "bg-white text-black border-white" : "bg-neutral-800/50 border-neutral-700 text-neutral-400 hover:border-neutral-500"
                      }`}>{style}</button>
                  ))}
                </div>
              </div>

              {/* Skin Tone */}
              <div>
                <label className="text-[10px] font-black uppercase text-neutral-500 tracking-widest mb-3 block">
                  Skin Tone
                  {!selectedSkinTone && <span className="ml-2 text-indigo-400 normal-case font-normal">— AI analyzes</span>}
                </label>
                <div className="flex gap-3 flex-wrap">
                  {SKIN_TONES.map((tone) => (
                    <button key={tone.value} onClick={() => setSelectedSkinTone(tone.value)}
                      className="flex flex-col items-center gap-1.5">
                      <div className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedSkinTone === tone.value ? "border-white scale-110 shadow-lg" : "border-neutral-700 hover:border-neutral-400"
                      }`} style={{ backgroundColor: tone.hex }} />
                      <span className={`text-[9px] font-bold ${selectedSkinTone === tone.value ? "text-white" : "text-neutral-600"}`}>
                        {tone.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Weight / Height */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Weight (kg)</label>
                  <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="00"
                    className="w-full bg-black/40 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none transition-all" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-neutral-500 tracking-widest">Height (cm)</label>
                  <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="00"
                    className="w-full bg-black/40 border border-neutral-800 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none transition-all" />
                </div>
              </div>

              <button onClick={analyzeImage} disabled={!file || loading}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-2xl font-black uppercase transition-all flex items-center justify-center gap-2">
                {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : "Transform Now"}
              </button>

              {/* ✅ Comment This button — ใต้ปุ่ม Transform Now */}
              <button
                onClick={openFeedback}
                className="w-full py-3 rounded-2xl border border-amber-500/30 bg-amber-500/8 hover:bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <Star size={12} className="fill-amber-400" /> Comment This
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {analysis ? (
                <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">

                  {/* Main Analysis */}
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-neutral-900 border-2 border-indigo-500/40 p-10 rounded-[3rem] relative overflow-hidden shadow-2xl shadow-indigo-500/10">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[100px] -z-10" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-600/8 blur-[80px] -z-10" />
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-2 h-8 bg-gradient-to-b from-indigo-400 to-violet-600 rounded-full" />
                      <h2 className="text-5xl md:text-6xl font-black uppercase italic tracking-tighter">{analysis.targetStyle}</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="bg-black/40 p-7 rounded-3xl border border-indigo-500/10">
                        <h4 className="text-[10px] font-black text-indigo-400 mb-4 uppercase flex items-center gap-2 tracking-[0.2em]"><Wand2 size={14}/> Styling Strategy</h4>
                        <p className="text-sm text-neutral-200 leading-relaxed">{analysis.transformationPlan}</p>
                      </div>
                      <div className="bg-black/40 p-7 rounded-3xl border border-indigo-500/10">
                        <h4 className="text-[10px] font-black text-emerald-400 mb-4 uppercase flex items-center gap-2 tracking-[0.2em]"><User size={14}/> Body Advice</h4>
                        <p className="text-sm text-neutral-200 leading-relaxed italic">"{analysis.bodyAdvice}"</p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Quick Info */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex items-center gap-3 shadow-xl">
                      <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 flex-shrink-0"><Shirt size={18} /></div>
                      <div className="min-w-0">
                        <p className="text-[9px] font-black text-neutral-500 uppercase tracking-widest">Category</p>
                        <p className="text-xs font-bold uppercase truncate">{analysis.category || "Apparel"}</p>
                      </div>
                    </div>
                    <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col justify-center shadow-xl">
                      <p className="text-[9px] font-black text-neutral-500 uppercase tracking-widest mb-2">Palette</p>
                      <div className="flex gap-1.5">
                        {analysis.suggestedColorPalette?.map((color: string, i: number) => (
                          <div key={i} className="w-6 h-6 rounded-full border border-white/10 shadow-lg" style={{ backgroundColor: color }} title={color} />
                        ))}
                      </div>
                    </div>
                    <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex items-center gap-3 shadow-xl">
                      <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center text-yellow-400 font-black text-lg flex-shrink-0">{analysis.score}</div>
                      <div>
                        <p className="text-[9px] font-black text-neutral-500 uppercase tracking-widest">Score</p>
                        <p className="text-xs font-bold italic text-neutral-400">Perfect Fit</p>
                      </div>
                    </div>
                  </div>

                  {/* Skin Tone Card */}
                  {analysis.skinTone && (
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                      className="bg-neutral-900 border border-neutral-800 p-8 rounded-[3rem] shadow-2xl">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-full border-2 border-white/20 shadow-lg flex-shrink-0"
                          style={{ backgroundColor: SKIN_TONES.find(t => t.value === analysis.skinTone)?.hex ?? '#C68642' }} />
                        <div>
                          <h3 className="text-lg font-black uppercase italic tracking-tight">
                            {SKIN_TONES.find(t => t.value === analysis.skinTone)?.label ?? analysis.skinTone}
                          </h3>
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest">Skin Tone Analysis</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-black/40 p-5 rounded-3xl border border-white/5">
                          <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-3">✦ Color Advice</p>
                          <p className="text-sm text-neutral-300 leading-relaxed">{analysis.skinToneAdvice}</p>
                        </div>
                        <div className="space-y-3">
                          {analysis.skinToneColors?.length > 0 && (
                            <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-3">✓ Suits Your Skin</p>
                              <div className="flex gap-2 flex-wrap">
                                {analysis.skinToneColors.map((color: string, i: number) => (
                                  <div key={i} className="w-8 h-8 rounded-full border border-white/10 shadow" style={{ backgroundColor: color }} title={color} />
                                ))}
                              </div>
                            </div>
                          )}
                          {analysis.skinToneAvoid?.length > 0 && (
                            <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
                              <p className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-3">✗ Colors to Avoid</p>
                              <div className="flex gap-2 flex-wrap">
                                {analysis.skinToneAvoid.map((color: string, i: number) => (
                                  <div key={i} className="flex flex-col items-center gap-1">
                                    <div className="w-8 h-8 rounded-full border border-white/10 shadow relative flex items-center justify-center" style={{ backgroundColor: color }}>
                                      <X size={12} className="text-white/70" />
                                    </div>
                                    <span className="text-[8px] text-neutral-600 text-center max-w-[40px] leading-tight">
                                      {analysis.skinToneAvoidNames?.[i]}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Inspirations */}
                  <div className="pt-4">
                    <h3 className="text-[10px] font-black uppercase text-neutral-500 tracking-[0.3em] mb-4 ml-4 flex items-center gap-2">
                      <ImageIcon size={14} /> Look Inspirations
                      <span className="text-indigo-400 normal-case font-normal">({inspirations.length} photos)</span>
                    </h3>
                    {inspirations.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {inspirations.map((item: any, idx: number) => (
                          <motion.div key={idx} whileHover={{ y: -8, scale: 1.02 }}
                            className="aspect-[3/4] rounded-2xl overflow-hidden border border-neutral-800 bg-neutral-900 shadow-xl group relative">
                            <img src={item.image} alt={item.title || "inspiration"}
                              className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                if (item.thumbnail && target.src !== item.thumbnail) target.src = item.thumbnail;
                                else target.style.display = 'none';
                              }} />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                              <p className="text-[10px] font-bold truncate">{item.title}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 opacity-40">
                        <ImageIcon size={40} className="mb-3" />
                        <p className="text-xs font-bold uppercase tracking-widest">No Inspirations Found</p>
                        <p className="text-xs mt-1 text-neutral-500">Try a different style</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="empty" className="h-full min-h-[500px] border-2 border-neutral-900 border-dashed rounded-[3rem] flex flex-col items-center justify-center opacity-20">
                  <Sparkles size={48} className="mb-4 animate-pulse" />
                  <p className="font-bold uppercase tracking-[0.5em] text-xs">Waiting for Image</p>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {show && <FeedbackPopup trigger={trigger} onClose={close} />}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}