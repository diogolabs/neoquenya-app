"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpenCheck,
  CheckCircle2,
  Flame,
  GraduationCap,
  Play,
  Sparkles,
} from "lucide-react";
import { CourseProgressMap } from "@/lib/curriculum";
import { LESSONS } from "@/data/lessons";

const PROGRESS_KEY = "neoquenya:progress:v1";

export default function CursoPage() {
  const [progress, setProgress] = useState<CourseProgressMap>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        setProgress(JSON.parse(raw));
      }
    } catch {
      // Ignora erro de localStorage
    }
  }, []);

  const totalXp = Object.values(progress).reduce(
    (sum, item) => sum + (item.completed ? item.xpEarned : 0),
    0
  );
  const completedCount = Object.values(progress).filter(
    (item) => item.completed
  ).length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-800">
            <GraduationCap className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Unidade 1 — Primeiros Passos
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950">
            Curso Interativo de Neo-Quenya
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pratique com exercícios de múltipla escolha, montagem de frases,
            pareamento e tradução — com consulta direta ao dicionário.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 flex items-center justify-center gap-1">
              <Flame className="h-3.5 w-3.5" />
              <span>XP Total</span>
            </p>
            <p className="text-lg font-bold text-amber-900">{totalXp}</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center justify-center gap-1">
              <BookOpenCheck className="h-3.5 w-3.5" />
              <span>Lições</span>
            </p>
            <p className="text-lg font-bold text-emerald-900">
              {completedCount}/{LESSONS.length}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {LESSONS.map((lesson) => {
          const item = progress[lesson.id];
          const done = Boolean(item?.completed);
          return (
            <article
              key={lesson.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
                    Lição {lesson.order} · +{lesson.xpReward} XP
                  </span>
                  {done && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{item.bestAccuracy}%</span>
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    {lesson.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {lesson.description}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600 flex items-start gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{lesson.grammarTip}</span>
                </div>
              </div>

              <Link
                href={`/curso/${lesson.id}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition"
              >
                <Play className="h-4 w-4" />
                <span>{done ? "Praticar novamente" : "Iniciar lição"}</span>
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
