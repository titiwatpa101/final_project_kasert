// src/hooks/useFeedback.ts

import { useState, useCallback } from "react";
import { isLoggedIn } from "@/lib/auth";

const STORAGE_KEY = "feedback_state";

function getCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return s.analyzeCount ?? 0;
  } catch {
    return 0;
  }
}

function saveCount(n: number) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ analyzeCount: n }));
}

export function useFeedback() {
  const [show, setShow] = useState(false);
  const [trigger, setTrigger] = useState("post_analysis");

  // ✅ เรียกหลังวิเคราะห์ — แสดงทุก 2 ครั้ง
  const triggerPostAnalysis = useCallback(() => {
    if (!isLoggedIn()) return;
    const newCount = getCount() + 1;
    if (newCount >= 2) {
      saveCount(0);
      setTrigger("post_analysis");
      setShow(true);
    } else {
      saveCount(newCount);
    }
  }, []);

  // ✅ เปิด popup ตรงๆ ได้เลย (สำหรับปุ่ม manual)
  const openFeedback = useCallback(() => {
    setTrigger("manual");
    setShow(true);
  }, []);

  const close = useCallback(() => setShow(false), []);

  return { show, trigger, close, triggerPostAnalysis, openFeedback };
}
