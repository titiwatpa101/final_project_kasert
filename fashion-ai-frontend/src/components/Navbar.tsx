"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { getUser, clearAuth, isLoggedIn } from "@/lib/auth";
import { User, History, LogOut, Zap, MessageSquare } from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoggedIn()) setUser(getUser());
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logout = () => {
    clearAuth();
    setUser(null);
    router.push("/");
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      scrolled ? "bg-[#030304]/95 backdrop-blur-2xl shadow-2xl shadow-black/50 border-b border-white/5" : "bg-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all">
            <Zap size={16} className="text-white" fill="white" />
          </div>
          <span className="text-white font-bold tracking-tight" style={{ fontFamily: "'Syne', sans-serif" }}>
            AI<span className="text-indigo-400">Fashion</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Feedback — แสดงตลอด */}
          <Link href="/feedback"
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
              pathname === "/feedback"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                : "text-neutral-400 hover:text-white hover:bg-white/5"
            }`}>
            <MessageSquare size={13} /> Feedback
          </Link>

          {user ? (
            <>
              <Link href="/history"
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  pathname === "/history"
                    ? "bg-white/10 text-white"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}>
                <History size={14} /> History
              </Link>

              {/* ✅ คลิกที่รูป/ชื่อ → ไปหน้า Profile */}
              <Link href="/profile"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border transition-all hover:border-violet-500/30 ${
                  pathname === "/profile"
                    ? "bg-violet-500/10 border-violet-500/20"
                    : "bg-white/5 border-white/10 hover:bg-white/8"
                }`}>
                {user.avatar
                  ? <img src={user.avatar} className="w-6 h-6 rounded-full ring-1 ring-white/20 object-cover" />
                  : <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                      <User size={12} className="text-white" />
                    </div>}
                <span className="text-xs font-medium text-white max-w-[100px] truncate">{user.name}</span>
              </Link>

              <button onClick={logout}
                className="p-2 rounded-xl text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login"
                className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white transition-all">
                Sign In
              </Link>
              <Link href="/auth/register"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white transition-all shadow-lg shadow-indigo-500/25">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}