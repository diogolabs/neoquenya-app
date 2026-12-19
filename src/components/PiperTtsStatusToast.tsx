"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  PIPER_TTS_STATUS_EVENT,
  TTS_VOICE_CHANGE_EVENT,
  type PiperTtsStatus,
} from "@/lib/audio";

export default function PiperTtsStatusToast() {
  const { locale } = useLanguage();
  const [status, setStatus] = useState<PiperTtsStatus | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const handleStatus = (event: Event) => {
      const detail = (event as CustomEvent<PiperTtsStatus>).detail;
      if (!detail) return;
      if (detail.state === "synthesizing") {
        setStatus((prev) => (prev?.state === "error" ? null : prev));
        return;
      }

      clearHideTimer();
      setStatus(detail);

      if (detail.state === "ready") {
        hideTimerRef.current = setTimeout(() => {
          setStatus(null);
        }, 2000);
      }
    };

    const handleVoiceChange = () => {
      clearHideTimer();
      setStatus(null);
    };

    window.addEventListener(PIPER_TTS_STATUS_EVENT, handleStatus);
    window.addEventListener(TTS_VOICE_CHANGE_EVENT, handleVoiceChange);
    return () => {
      clearHideTimer();
      window.removeEventListener(PIPER_TTS_STATUS_EVENT, handleStatus);
      window.removeEventListener(TTS_VOICE_CHANGE_EVENT, handleVoiceChange);
    };
  }, []);

  if (!status) return null;

  const isEn = locale === "en-GB";
  const isPtBrVoice = status.voiceProfile === "pt-BR";
  const voiceLabelPt = isPtBrVoice ? "voz PT-BR" : "voz finlandesa";
  const voiceLabelEn = isPtBrVoice ? "PT-BR voice" : "Finnish voice";
  const progress = typeof status.progress === "number" ? status.progress : 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 left-4 z-40 sm:bottom-5 sm:left-auto sm:w-96"
    >
      <div className="rounded-2xl border border-amber-400/35 bg-[#10261e]/95 px-4 py-3 text-amber-50 shadow-xl backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            {status.state === "downloading" && (
              <Download className="mt-0.5 h-4 w-4 shrink-0 animate-pulse text-amber-300" />
            )}
            {status.state === "ready" && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            )}
            {status.state === "error" && (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}

            <div className="min-w-0 text-xs leading-relaxed">
              {status.state === "downloading" && (
                <p className="font-medium text-amber-100">
                  {isEn
                    ? `Downloading ${voiceLabelEn} (${progress}%) — first use only...`
                    : `Baixando ${voiceLabelPt} (${progress}%) — apenas no primeiro uso...`}
                </p>
              )}
              {status.state === "ready" && (
                <p className="font-medium text-emerald-200">
                  {isEn
                    ? `${isPtBrVoice ? "PT-BR" : "Finnish"} voice ready and saved in cache`
                    : `${isPtBrVoice ? "Voz PT-BR" : "Voz finlandesa"} pronta e salva em cache`}
                </p>
              )}
              {status.state === "error" && (
                <p className="font-medium text-rose-200">
                  {isEn
                    ? "Could not load offline voice; trying system voice."
                    : "Não foi possível carregar a voz offline; tentando voz do sistema."}
                </p>
              )}
            </div>
          </div>

          {status.state === "error" && (
            <button
              type="button"
              onClick={() => setStatus(null)}
              aria-label={isEn ? "Close notice" : "Fechar aviso"}
              className="rounded-lg p-1 text-amber-200/70 hover:bg-white/10 hover:text-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {status.state === "downloading" && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-400 transition-all duration-200"
              style={{ width: `${Math.max(4, progress)}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
