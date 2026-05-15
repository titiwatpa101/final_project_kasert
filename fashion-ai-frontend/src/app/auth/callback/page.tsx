"use client";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { saveAuth } from "@/lib/auth";
import { Sparkles } from "lucide-react";

export default function CallbackPage() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get("token");
    const userStr = params.get("user");
    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        saveAuth(token, user);
        router.replace("/");
      } catch {
        router.replace("/auth/login");
      }
    } else {
      router.replace("/auth/login");
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#050506] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-white opacity-50">
        <Sparkles size={32} className="animate-pulse text-indigo-400" />
        <p className="text-xs font-bold uppercase tracking-widest">Signing in...</p>
      </div>
    </div>
  );
}
