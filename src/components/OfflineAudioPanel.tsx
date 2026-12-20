"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Trash2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  clearOfflineAudioCache,
  downloadAllOfflineAudio,
  getOfflineAudioStats,
} from "@/lib/audioCache";

export default function OfflineAudioPanel() {
  const { locale } = useLanguage();
  const isEn = locale === "en-GB";

  const [cachedCount, setCachedCount] = useState(0);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, cachedBytes: 0 });
  const abortRef = useRef<AbortController | null>(null);

  const refreshStats = useCallback(async () => {
    try {
      const stats = await getOfflineAudioStats();
      setCachedCount(stats.cachedCount);
      setTotalAvailable(stats.totalAvailable);
    } catch {
      // Ignore cache API errors in unsupported contexts
    }
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  if (totalAvailable === 0 && cachedCount === 0) {
    return null;
  }

  const handleDownload = async () => {
    if (downloading) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setDownloading(true);
    setProgress({ done: 0, total: totalAvailable, cachedBytes: 0 });

    try {
      await downloadAllOfflineAudio({
        concurrency: 4,
        signal: controller.signal,
        onProgress: (state) => setProgress(state),
      });
    } finally {
      abortRef.current = null;
      setDownloading(false);
      await refreshStats();
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleClear = async () => {
    await clearOfflineAudioCache();
    await refreshStats();
  };

  const mb = (progress.cachedBytes / (1024 * 1024)).toFixed(1);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/10 bg-emerald-50/50 px-3.5 py-2.5 text-xs text-slate-700">
      <div>
        <span className="font-semibold text-emerald-950">
          {isEn ? "Offline audio:" : "Áudio offline:"}
        </span>{" "}
        <span>
          {downloading
            ? isEn
              ? `Downloading ${progress.done} / ${progress.total} files (~${mb} MB)...`
              : `Baixando ${progress.done} / ${progress.total} arquivos (~${mb} MB)...`
            : isEn
              ? `${cachedCount} / ${totalAvailable} files cached`
              : `${cachedCount} / ${totalAvailable} arquivos em cache`}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {downloading ? (
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 font-medium text-rose-700 hover:bg-rose-50 transition"
          >
            <X className="h-3.5 w-3.5" />
            <span>{isEn ? "Cancel" : "Cancelar"}</span>
          </button>
        ) : (
          <>
            {totalAvailable > 0 && cachedCount < totalAvailable && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 font-medium text-white hover:bg-emerald-900 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>
                  {isEn ? "Download offline audio" : "Baixar áudios offline"}
                </span>
              </button>
            )}
            {cachedCount > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isEn ? "Clear cache" : "Limpar cache"}</span>
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
