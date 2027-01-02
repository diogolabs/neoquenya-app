"use client";

import { useEffect, useState } from "react";
import { Flag, Volume2, VolumeX, X } from "lucide-react";

export type AudioReportType = "missing" | "pronunciation";

interface AudioReportModalProps {
  open: boolean;
  onClose: () => void;
  audioItems: string[];
  defaultSelected?: string[];
  defaultType?: AudioReportType;
  locale: "pt-BR" | "en-GB";
  onSubmit: (payload: {
    reportType: AudioReportType;
    texts: string[];
    note: string;
  }) => Promise<void>;
}

export default function AudioReportModal({
  open,
  onClose,
  audioItems,
  defaultSelected,
  defaultType = "missing",
  locale,
  onSubmit,
}: AudioReportModalProps) {
  const isEn = locale === "en-GB";
  const [reportType, setReportType] = useState<AudioReportType>(defaultType);
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReportType(defaultType);
    if (defaultSelected && defaultSelected.length > 0) {
      setSelected(defaultSelected.filter((item) => audioItems.includes(item)));
    } else if (audioItems.length === 1) {
      setSelected([audioItems[0]]);
    } else {
      setSelected([]);
    }
    setNote("");
    setSubmitting(false);
  }, [open, defaultType, defaultSelected, audioItems]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const toggleItem = (item: string) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const trimmedNote = note.trim();
  const canSubmit = !submitting && (selected.length > 0 || trimmedNote.length > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const textsToSend =
      selected.length > 0 ? selected : [trimmedNote.slice(0, 200)];
    setSubmitting(true);
    try {
      await onSubmit({
        reportType,
        texts: textsToSend,
        note: trimmedNote,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audio-report-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="audio-report-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                {isEn ? "Report audio issue" : "Reportar problema de áudio"}
              </h2>
              <p className="text-xs text-slate-500">
                {isEn
                  ? "Select the issue type and the affected audio(s)."
                  : "Selecione o tipo de problema e os áudios afetados."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label={isEn ? "Close" : "Fechar"}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              {isEn ? "Issue type" : "Tipo de problema"}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReportType("missing")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  reportType === "missing"
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>{isEn ? "Missing audio" : "Áudio faltando"}</span>
              </button>
              <button
                type="button"
                onClick={() => setReportType("pronunciation")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  reportType === "pronunciation"
                    ? "border-amber-600 bg-amber-50 text-amber-900"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{isEn ? "Wrong pronunciation" : "Pronúncia errada"}</span>
              </button>
            </div>
          </div>

          {audioItems.length > 0 && (
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                {isEn
                  ? "Which audio(s) have an issue?"
                  : "Quais áudios estão com problema?"}
              </span>
              <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-2">
                {audioItems.map((item) => {
                  const checked = selected.includes(item);
                  return (
                    <label
                      key={item}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition ${
                        checked
                          ? "bg-white text-slate-900 shadow-2xs ring-1 ring-emerald-500/30"
                          : "text-slate-700 hover:bg-white/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="truncate font-medium">{item}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="audio-report-note"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              {reportType === "pronunciation"
                ? isEn
                  ? "Note (e.g. how it should sound / which syllable is wrong)"
                  : "Observação (ex: como deveria soar / qual sílaba está errada)"
                : isEn
                  ? "Other audio or note (optional)"
                  : "Outro áudio ou observação (opcional)"}
            </label>
            <textarea
              id="audio-report-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                reportType === "pronunciation"
                  ? isEn
                    ? "E.g. 'r' should be trilled, stress on penultimate syllable..."
                    : "Ex: o 'r' deve ser vibrante, tônica na penúltima sílaba..."
                  : isEn
                    ? "Optional details..."
                    : "Detalhes opcionais..."
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              {isEn ? "Cancel" : "Cancelar"}
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 transition"
            >
              {submitting
                ? isEn
                  ? "Sending..."
                  : "Enviando..."
                : isEn
                  ? "Send report"
                  : "Enviar reporte"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
