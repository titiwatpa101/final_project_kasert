"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import { getUser, getToken, saveAuth, isLoggedIn } from "@/lib/auth";
import { Camera, User, Mail, Save, CheckCircle2, AlertCircle, Zap, ArrowLeft } from "lucide-react";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isLoggedIn()) { router.push("/auth/login"); return; }
    const u = getUser();
    setUser(u);
    setName(u?.name ?? "");
    setAvatarPreview(u?.avatar ?? null);
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const token = getToken();
      const headers = { Authorization: `Bearer ${token}` };

      let newAvatar = user?.avatar;
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        const res = await fetch("http://localhost:3001/user/avatar", {
          method: "POST", headers, body: formData,
        });
        const data = await res.json();
        if (data.success) newAvatar = data.avatar;
      }

      const res = await fetch("http://localhost:3001/user/profile", {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!data.success) throw new Error("Update failed");

      const updatedUser = { ...user, name: data.user.name, avatar: newAvatar };
      saveAuth(token!, updatedUser);
      setUser(updatedUser);
      setAvatarFile(null);
      setStatus({ type: "success", msg: "Profile updated successfully!" });
      setTimeout(() => setStatus(null), 3000);
    } catch {
      setStatus({ type: "error", msg: "Failed to update profile. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#030304] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-violet-600/6 rounded-full blur-[140px]" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.015) 1px, transparent 0)",
          backgroundSize: "40px 40px"
        }} />
      </div>

      <Navbar />

      <div className="relative z-10 max-w-lg mx-auto px-6 pt-28 pb-16">
        {/* ✅ Back button */}
        <button
          onClick={() => router.push("/main")}
          className="flex items-center gap-2 text-neutral-500 hover:text-white transition-all text-sm font-medium mb-6 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Home
        </button>

        <div className="mb-8">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-400 mb-2 flex items-center gap-2">
            <Zap size={10} /> Account
          </p>
          <h1 className="text-4xl font-extrabold tracking-tight"
            style={{ fontFamily: "'Syne', sans-serif" }}>Edit Profile</h1>
        </div>

        <div className="bg-white/[0.03] border border-white/8 rounded-3xl p-8">
          {/* Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative group">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-white/10 bg-gradient-to-br from-violet-500/20 to-indigo-500/20">
                {avatarPreview
                  ? <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                  : <div className="w-full h-full flex items-center justify-center"><User size={32} className="text-violet-400" /></div>
                }
              </div>
              <button onClick={() => fileRef.current?.click()}
                className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                <Camera size={20} className="text-white" />
              </button>
              <button onClick={() => fileRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                <Camera size={13} className="text-white" />
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            <p className="text-[10px] text-neutral-600 mt-3">Click to upload · JPG, PNG, WEBP</p>
            {avatarFile && <p className="text-[10px] text-violet-400 mt-1 font-medium">New photo selected — save to apply</p>}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest">Display Name</label>
              <div className="relative">
                <User size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                  className="w-full bg-white/5 border border-white/8 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-violet-500/50 outline-none transition-all" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold uppercase text-neutral-500 tracking-widest">
                Email <span className="normal-case font-normal text-neutral-700">(cannot change)</span>
              </label>
              <div className="relative">
                <Mail size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-700" />
                <input type="email" value={user.email} disabled
                  className="w-full bg-white/[0.02] border border-white/5 rounded-xl pl-9 pr-4 py-3 text-sm text-neutral-600 outline-none cursor-not-allowed" />
              </div>
            </div>

            {status && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-medium ${
                  status.type === "success"
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                    : "bg-red-500/10 border border-red-500/20 text-red-400"
                }`}>
                {status.type === "success" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                {status.msg}
              </motion.div>
            )}

            <button onClick={handleSave} disabled={loading || !name.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 rounded-xl font-bold text-sm text-white transition-all flex items-center justify-center gap-2 mt-2">
              {loading
                ? <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                : <><Save size={14} /> Save Changes</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}