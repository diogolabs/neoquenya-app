"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Brain,
  CheckCircle2,
  Flame,
  Play,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import AuthGate from "@/components/AuthGate";
import LessonPlayer from "@/components/LessonPlayer";
import { LESSONS } from "@/data/lessons";
import { Exercise, Lesson } from "@/lib/curriculum";
import {
  buildQuickPracticeExercises,
  getDueReviewExercises,
  getUserStats,
  UserStats,
} from "@/lib/gamification";

export default function RevisaoPage() {
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyGoal: 30,
    totalXp: 0,
  });
  const [dueExercises, setDueExercises] = useState<Exercise[]>([]);
  const [activeSession, setActiveSession] = useState<Lesson | null>(null);

  const refreshData = useCallback(() => {
    setStats(getUserStats());
    setDueExercises(getDueReviewExercises(LESSONS, 8));
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const startSrsReview = () => {
    if (dueExercises.length === 0) return;
    setActiveSession({
      id: "srs-review",
      unit: 0,
      order: 0,
      title: "Revisão Inteligente (SRS)",
      description: "Exercícios priorizados com base nos seus erros anteriores.",
      grammarTip: "",
      xpReward: 20,
      exercises: dueExercises,
    });
  };

  const startQuickPractice = () => {
    const picked = buildQuickPracticeExercises(LESSONS, 6);
    setActiveSession({
      id: "quick-practice",
      unit: 0,
      order: 0,
      title: "Prática Rápida",
      description: "Treino misto para fixar vocabulário e manter sua ofensiva.",
      grammarTip: "",
      xpReward: 15,
      exercises: picked,
    });
  };

  if (activeSession) {
    return (
      <AuthGate title="Revisão e Prática">
        <LessonPlayer
          lesson={activeSession}
          mode="review"
          onExit={() => {
            setActiveSession(null);
            refreshData();
          }}
        />
      </AuthGate>
    );
  }

  const goalPct = Math.min(
    100,
    Math.round((stats.dailyXp / Math.max(1, stats.dailyGoal)) * 100)
  );

  return (
    <AuthGate title="Revisão e Prática">
    <div className="space-y-6">
      {/* Resumo de Ofensiva e Meta Diária */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800">
              <Brain className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Revisão Espaçada &amp; Treino
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-emerald-950">
              Prática e Ofensiva Diária
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Reforce os exercícios em que você teve dúvida e mantenha seu ritmo
              de estudo em Neo-Quenya.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-700 flex items-center justify-center gap-1">
                <Flame className="h-3.5 w-3.5" />
                <span>Ofensiva</span>
              </p>
              <p className="text-lg font-bold text-orange-900">
                {stats.streak} {stats.streak === 1 ? "dia" : "dias"}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center justify-center gap-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>XP Total</span>
              </p>
              <p className="text-lg font-bold text-emerald-900">
                {stats.totalXp}
              </p>
            </div>
          </div>
        </div>

        {/* Barra de Meta Diária */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-slate-700">
              <Target className="h-4 w-4 text-emerald-700" />
              <span>Meta diária</span>
            </span>
            <span className="text-emerald-800">
              {stats.dailyXp} / {stats.dailyGoal} XP ({goalPct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Cards de Revisão e Prática Rápida */}
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 border border-indigo-200">
                Revisão Inteligente (SRS)
              </span>
              <span className="text-xs font-bold text-slate-600">
                {dueExercises.length} pendente
                {dueExercises.length === 1 ? "" : "s"}
              </span>
            </div>

            <h2 className="text-lg font-bold text-emerald-950">
              Revisar pontos difíceis
            </h2>
            <p className="text-sm text-slate-600">
              Exercícios que você errou anteriormente voltam aqui com
              prioridade para fixação espaçada.
            </p>
          </div>

          {dueExercises.length > 0 ? (
            <button
              type="button"
              onClick={startSrsReview}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
            >
              <Play className="h-4 w-4" />
              <span>Iniciar revisão (+20 XP)</span>
            </button>
          ) : (
            <div className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              <span>Tudo em dia! Nenhum erro pendente.</span>
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
                Prática Rápida
              </span>
              <span className="text-xs font-bold text-slate-600">
                6 exercícios
              </span>
            </div>

            <h2 className="text-lg font-bold text-emerald-950">
              Treino misto diário
            </h2>
            <p className="text-sm text-slate-600">
              Uma seleção rápida de exercícios variados de todas as unidades
              para aquecer a memória e garantir sua ofensiva.
            </p>
          </div>

          <button
            type="button"
            onClick={startQuickPractice}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 transition"
          >
            <Zap className="h-4 w-4" />
            <span>Começar prática rápida (+15 XP)</span>
          </button>
        </article>
      </div>
    </div>
    </AuthGate>
  );
}
