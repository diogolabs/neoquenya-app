"use client";

import { useEffect, useState } from "react";
import { Flag, VolumeX } from "lucide-react";
import { AUDIO_UNAVAILABLE_EVENT, getAudioReportContext } from "@/lib/audio";
import { useLanguage } from "@/components/LanguageProvider";

export default function AudioStatusToast() {
  const { locale } = useLanguage();
  const isEn = locale === "en-GB";
  const [text, setText] = useState<string | null>(null);
  const [reported, setReported] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ text?: string }>;
      setText(custom.detail?.text ?? "");
      setReported(false);
      setSubmitting(false);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setText(null), 5000);
    };

    window.addEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
    return () => {
      window.removeEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (text === null) return null;

  const handleReport = async () => {
    if (!text || reported || submitting) return;
    setSubmitting(true);
    try {
      const ctx = getAudioReportContext();
      const pagePath =
        ctx.pagePath ||
        (typeof window !== "undefined" ? window.location.pathname : undefined);
      const context =
        ctx.lessonId && ctx.exerciseId
          ? `toast:${ctx.mode || "app"}:${ctx.lessonId}:${ctx.exerciseId}`
          : `toast:${pagePath || "unknown"}`;

      await fetch("/api/audio-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          reportType: "missing",
          context,
          pagePath,
          mode: ctx.mode,
          lessonId: ctx.lessonId,
          exerciseId: ctx.exerciseId,
        }),
      });
      setReported(true);
    } finally {
      setSubmitting(false);
    }
  };

  const message = isEn
    ? `Audio unavailable${text ? `: "${text}"` : "."}`
    : `Áudio indisponível${text ? `: "${text}"` : "."}`;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-amber-300/40 bg-[#10261e]/95 px-3.5 py-2.5 text-xs text-amber-100 shadow-lg backdrop-blur">
      <VolumeX className="h-4 w-4 text-amber-300 shrink-0" />
      <span className="max-w-[200px] truncate">{message}</span>
      {text && (
        <button
          type="button"
          onClick={handleReport}
          disabled={reported || submitting}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300/40 bg-amber-400/15 px-2 py-1 font-medium text-amber-200 hover:bg-amber-400/25 disabled:opacity-70 transition"
        >
          <Flag className="h-3 w-3" />
          <span>
            {reported
              ? isEn
                ? "Reported ✓"
                : "Reportado ✓"
              : isEn
                ? "Report"
                : "Reportar"}
          </span>
        </button>
      )}
    </div>
  );
}
