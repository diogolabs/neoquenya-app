"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  retryLastOfflineSpeech,
  TTS_STATUS_EVENT,
  type TtsStatus,
} from "@/lib/audio";

function formatMb(bytes?: number): string | null {
  if (typeof bytes !== "number" || bytes <= 0) return null;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function TtsStatusToast() {
  const { locale } = useLanguage();
  const [status, setStatus] = useState<TtsStatus | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const synthDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clearHideTimer = () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };

    const clearSynthDelayTimer = () => {
      if (synthDelayTimerRef.current) {
        clearTimeout(synthDelayTimerRef.current);
        synthDelayTimerRef.current = null;
      }
    };

    const handleStatus = (event: Event) => {
      const detail = (event as CustomEvent<TtsStatus>).detail;
      if (!detail) return;

      if (detail.state === "idle") {
        clearSynthDelayTimer();
        setStatus((prev) => (prev?.state === "ready" ? prev : null));
        return;
      }

      if (detail.state === "synthesizing") {
        clearSynthDelayTimer();
        setStatus((prev) =>
          prev?.state === "error" || prev?.state === "initializing"
            ? null
            : prev
        );
        // Mostra indicador discreto apenas se a síntese demorar mais de 350 ms
        synthDelayTimerRef.current = setTimeout(() => {
          setStatus((prev) =>
            prev?.state === "downloading" ||
            prev?.state === "initializing" ||
            prev?.state === "ready"
              ? prev
              : detail
          );
        }, 350);
        return;
      }

      clearHideTimer();
      clearSynthDelayTimer();
      setStatus(detail);

      if (detail.state === "ready") {
        hideTimerRef.current = setTimeout(() => {
          setStatus(null);
        }, 2500);
      }
    };

    window.addEventListener(TTS_STATUS_EVENT, handleStatus);
    return () => {
      clearHideTimer();
      clearSynthDelayTimer();
      window.removeEventListener(TTS_STATUS_EVENT, handleStatus);
    };
  }, []);

  if (!status) return null;

  const isEn = locale === "en-GB";
  const progress = typeof status.progress === "number" ? status.progress : 0;
  const loadedMb = formatMb(status.loadedBytes);
  const totalMb = formatMb(status.totalBytes);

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
            {(status.state === "initializing" ||
              status.state === "synthesizing") && (
              <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-amber-300" />
            )}
            {status.state === "ready" && (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            )}
            {status.state === "error" && (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            )}

            <div className="min-w-0 text-xs leading-relaxed">
              {status.state === "downloading" && (
                <>
                  <p className="font-medium text-amber-100">
                    {isEn
                      ? `Downloading Finnish female voice (${progress}%) — first use only...`
                      : `Baixando voz finlandesa feminina (${progress}%) — apenas no primeiro uso...`}
                  </p>
                  {loadedMb && totalMb && (
                    <p className="mt-0.5 text-[11px] text-amber-200/75">
                      {loadedMb} / {totalMb}
                    </p>
                  )}
                </>
              )}
              {status.state === "initializing" && (
                <p className="font-medium text-amber-100">
                  {isEn
                    ? "Preparing offline voice engine..."
                    : "Preparando motor de voz offline..."}
                </p>
              )}
              {status.state === "synthesizing" && (
                <p className="font-medium text-amber-100">
                  {isEn ? "Generating audio..." : "Gerando áudio..."}
                </p>
              )}
              {status.state === "ready" && (
                <p className="font-medium text-emerald-200">
                  {isEn
                    ? "Finnish female voice ready and saved offline"
                    : "Voz finlandesa feminina pronta e salva offline"}
                </p>
              )}
              {status.state === "error" && (
                <div className="space-y-2">
                  <p className="font-medium text-rose-200">
                    {isEn
                      ? "Could not download or load the offline Finnish female voice."
                      : "Não foi possível baixar ou carregar a voz finlandesa feminina offline."}
                  </p>
                  <button
                    type="button"
                    onClick={() => retryLastOfflineSpeech()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/20 px-2.5 py-1 text-[11px] font-semibold text-amber-200 border border-amber-300/35 hover:bg-amber-400/30 transition"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{isEn ? "Try again" : "Tentar novamente"}</span>
                  </button>
                </div>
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
