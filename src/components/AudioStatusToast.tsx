"use client";

import { useEffect, useState } from "react";
import { VolumeX } from "lucide-react";
import { AUDIO_UNAVAILABLE_EVENT } from "@/lib/audio";
import { useLanguage } from "@/components/LanguageProvider";

export default function AudioStatusToast() {
  const { locale } = useLanguage();
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ text?: string }>;
      setText(custom.detail?.text ?? "");
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setText(null), 2500);
    };

    window.addEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
    return () => {
      window.removeEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (text === null) return null;

  const message =
    locale === "en-GB"
      ? "Audio for this item is not available yet."
      : "Áudio ainda não disponível para este item.";

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 flex items-center gap-2 rounded-xl border border-amber-300/40 bg-[#10261e]/95 px-3.5 py-2.5 text-xs text-amber-100 shadow-lg backdrop-blur">
      <VolumeX className="h-4 w-4 text-amber-300 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
