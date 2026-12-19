"use client";

import { useEffect, useState } from "react";
import { Download, Loader2, Share2, X } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  getLeagueInfo,
  getLeagueLabel,
  getLevelInfo,
  UserStats,
} from "@/lib/gamification";
import { renderShareCardBlob } from "@/lib/shareCard";

interface ShareProgressCardModalProps {
  open: boolean;
  onClose: () => void;
  displayName: string;
  stats: UserStats;
}

export default function ShareProgressCardModal({
  open,
  onClose,
  displayName,
  stats,
}: ShareProgressCardModalProps) {
  const { locale } = useLanguage();
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const levelInfo = getLevelInfo(stats.totalXp, locale);
  const leagueInfo = getLeagueInfo(stats.totalXp);
  const leagueLabel = getLeagueLabel(leagueInfo.name, locale);
  const isEn = locale === "en-GB";

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let createdUrl: string | null = null;
    setGenerating(true);
    setError(null);

    renderShareCardBlob({
      displayName,
      totalXp: stats.totalXp,
      streak: stats.streak,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
      leagueName: leagueInfo.name,
      nextLeague: leagueInfo.nextLeague,
      leagueProgressPct: leagueInfo.progressPct,
      locale,
    })
      .then((blob) => {
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setImageBlob(blob);
        setPreviewUrl(createdUrl);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            isEn
              ? "Could not generate the share card image."
              : "Não foi possível gerar a imagem do card."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setGenerating(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
      setPreviewUrl(null);
      setImageBlob(null);
    };
  }, [
    open,
    displayName,
    stats.totalXp,
    stats.streak,
    levelInfo.level,
    levelInfo.title,
    leagueInfo.name,
    leagueInfo.nextLeague,
    leagueInfo.progressPct,
    locale,
    isEn,
  ]);

  if (!open) return null;

  const filename = isEn
    ? `neoquenya-level-${levelInfo.level}.png`
    : `neoquenya-nivel-${levelInfo.level}.png`;

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement("a");
    link.href = previewUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleShare = async () => {
    if (!imageBlob) return;
    const file = new File([imageBlob], filename, { type: "image/png" });

    if (
      typeof navigator !== "undefined" &&
      "share" in navigator &&
      navigator.canShare?.({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: isEn ? "My Neo-Quenya Progress" : "Meu progresso no Neo-Quenya",
          text: isEn
            ? `Level ${levelInfo.level} (${levelInfo.title}) • ${stats.totalXp} XP • ${leagueLabel} League`
            : `Nível ${levelInfo.level} (${levelInfo.title}) • ${stats.totalXp} XP • Liga ${leagueLabel}`,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    handleDownload();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-[#fbf7ee] p-5 text-stone-800 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="share-card-modal-title"
            className="text-lg font-bold text-emerald-950"
          >
            {isEn ? "Share Progress Card" : "Compartilhar Card de Progresso"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? "Close" : "Fechar"}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="aspect-square w-full overflow-hidden rounded-xl border border-emerald-900/15 bg-[#0c1d17] flex items-center justify-center">
          {generating && (
            <div className="flex flex-col items-center gap-2 text-amber-200 text-xs">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>{isEn ? "Generating card..." : "Gerando imagem..."}</span>
            </div>
          )}
          {!generating && error && (
            <p className="px-4 text-center text-xs text-rose-300">{error}</p>
          )}
          {!generating && previewUrl && (
            <img
              src={previewUrl}
              alt={
                isEn
                  ? "Neo-Quenya progress share card"
                  : "Card de compartilhamento de progresso no Neo-Quenya"
              }
              className="h-full w-full object-contain"
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!imageBlob || generating}
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 transition"
          >
            <Share2 className="h-4 w-4" />
            <span>{isEn ? "Share Image" : "Compartilhar"}</span>
          </button>
          <button
            type="button"
            disabled={!previewUrl || generating}
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-900/20 bg-white px-4 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50 transition"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? "Download PNG" : "Baixar PNG"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
