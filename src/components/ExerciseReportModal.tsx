"use client";

import { useEffect, useState } from "react";
import { Flag, X } from "lucide-react";

export type ExerciseErrorType =
  | "wrong_answer"
  | "translation"
  | "grammar"
  | "typo"
  | "other";

interface ExerciseReportModalProps {
  open: boolean;
  onClose: () => void;
  prompt: string;
  locale: "pt-BR" | "en-GB";
  onSubmit: (payload: {
    errorType: ExerciseErrorType;
    note: string;
  }) => Promise<void>;
}

const ERROR_OPTIONS: {
  value: ExerciseErrorType;
  pt: string;
  en: string;
}[] = [
  {
    value: "wrong_answer",
    pt: "Gabarito / resposta errada",
    en: "Wrong expected answer",
  },
  {
    value: "translation",
    pt: "Erro de tradução / significado",
    en: "Translation or meaning error",
  },
  {
    value: "grammar",
    pt: "Erro de gramática / Quenya",
    en: "Quenya grammar or form error",
  },
  {
    value: "typo",
    pt: "Erro de digitação / enunciado",
    en: "Typo or unclear prompt",
  },
  {
    value: "other",
    pt: "Outro problema",
    en: "Other issue",
  },
];

export default function ExerciseReportModal({
  open,
  onClose,
  prompt,
  locale,
  onSubmit,
}: ExerciseReportModalProps) {
  const isEn = locale === "en-GB";
  const [errorType, setErrorType] = useState<ExerciseErrorType>("wrong_answer");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrorType("wrong_answer");
    setNote("");
    setSubmitting(false);
  }, [open]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        errorType,
        note: note.trim(),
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
      aria-labelledby="exercise-report-modal-title"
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
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="exercise-report-modal-title"
                className="text-base font-semibold text-slate-900"
              >
                {isEn ? "Report exercise issue" : "Reportar erro no exercício"}
              </h2>
              <p className="text-xs text-slate-500 line-clamp-1">{prompt}</p>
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
              {isEn ? "What kind of issue is it?" : "Qual é o tipo de erro?"}
            </span>
            <div className="space-y-1.5">
              {ERROR_OPTIONS.map((opt) => {
                const selected = errorType === opt.value;
                return (
                  <label
                    key={opt.value}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                      selected
                        ? "border-amber-600 bg-amber-50 text-amber-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="exercise-error-type"
                      value={opt.value}
                      checked={selected}
                      onChange={() => setErrorType(opt.value)}
                      className="h-3.5 w-3.5 border-slate-300 text-amber-600 focus:ring-amber-500"
                    />
                    <span>{isEn ? opt.en : opt.pt}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="exercise-report-note"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              {isEn ? "Details (optional)" : "Observação (opcional)"}
            </label>
            <textarea
              id="exercise-report-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                isEn
                  ? "Describe what should be corrected..."
                  : "Descreva o que deveria ser corrigido..."
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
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
              disabled={submitting}
              className="rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-50 transition"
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
