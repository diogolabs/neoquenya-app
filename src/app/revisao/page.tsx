"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookMarked,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Lock,
  Play,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import AuthGate from "@/components/AuthGate";
import LessonPlayer from "@/components/LessonPlayer";
import {
  getCompletedBlocksCount,
  LESSONS,
} from "@/data/lessons";
import {
  buildJourneyExercises,
  buildReviewPracticeExercises,
  getJourneyExerciseCount,
  VOCABULARY_PACKS,
  VocabularyPack,
} from "@/data/reviewBank";
import { CourseProgressMap, Exercise, Lesson } from "@/lib/curriculum";
import {
  getDueReviewExercises,
  getLevelInfo,
  getUserStats,
  UserStats,
} from "@/lib/gamification";
import {
  generatePersonalizedReviewExercises,
  generateTopicReviewExercises,
  generateWeakPointsReviewExercises,
  REVIEW_TOPICS,
  ReviewTopicConfig,
} from "@/lib/exerciseGenerator";
import {
  getLexemeMemoryMap,
  getMemorySummary,
  MemorySummary,
} from "@/lib/lexemeMemory";

const PROGRESS_KEY = "neoquenya:progress:v1";

export default function RevisaoPage() {
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyGoal: 30,
    totalXp: 0,
  });
  const [progress, setProgress] = useState<CourseProgressMap>({});
  const [dueExercises, setDueExercises] = useState<Exercise[]>([]);
  const [memorySummary, setMemorySummary] = useState<MemorySummary>({
    totalTracked: 0,
    mastered: 0,
    weak: 0,
    dueForReview: 0,
  });
  const [activeSession, setActiveSession] = useState<Lesson | null>(null);

  const refreshData = useCallback(() => {
    setStats(getUserStats());
    setDueExercises(getDueReviewExercises(LESSONS, 8));
    setMemorySummary(getMemorySummary());
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      setProgress(raw ? JSON.parse(raw) : {});
    } catch {
      setProgress({});
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const levelInfo = getLevelInfo(stats.totalXp);
  const completedBlocksCount = getCompletedBlocksCount(progress);
  const journeyXpReward =
    completedBlocksCount >= 4
      ? 50
      : completedBlocksCount === 3
      ? 40
      : completedBlocksCount === 2
      ? 30
      : completedBlocksCount === 1
      ? 20
      : 0;
  const unlockedLessons = LESSONS.filter((lesson, idx) => {
    if (idx === 0) return true;
    const prev = LESSONS[idx - 1];
    return Boolean(progress[prev.id]?.completed);
  });
  const maxUnlockedUnit = unlockedLessons.reduce(
    (max, l) => Math.max(max, l.unit || 1),
    1
  );
  const journeyTargetCount = getJourneyExerciseCount(levelInfo.level);

  const startSrsReview = () => {
    const memoryMap = getLexemeMemoryMap();
    const maxUnlockedUnit = unlockedLessons.reduce(
      (max, l) => Math.max(max, l.unit || 1),
      1
    );
    const dynamicExercises = generatePersonalizedReviewExercises(
      memoryMap,
      maxUnlockedUnit,
      6,
      Date.now()
    );
    const combined = [...dueExercises, ...dynamicExercises].slice(0, 10);
    if (combined.length === 0) return;
    setActiveSession({
      id: "srs-review",
      unit: 0,
      order: 0,
      title: "Revisão Inteligente (SRS)",
      description:
        "Exercícios priorizados com base na sua memória granular de palavras e regras.",
      grammarTip: "",
      xpReward: 20,
      exercises: combined,
    });
  };

  const startQuickPractice = () => {
    const picked = buildReviewPracticeExercises(levelInfo.level, 6);
    setActiveSession({
      id: "quick-practice",
      unit: 0,
      order: 0,
      title: "Prática Rápida (Banco Inédito)",
      description: "Treino misto com questões distintas das lições principais.",
      grammarTip: "",
      xpReward: 15,
      exercises: picked,
    });
  };

  const startJourneyMode = () => {
    const exercises = buildJourneyExercises(unlockedLessons, levelInfo.level);
    setActiveSession({
      id: "modo-jornada",
      unit: 0,
      order: 0,
      title: "Modo Jornada (Revisão Progressiva)",
      description:
        "Exercícios mistos de todas as lições e vocabulários desbloqueados.",
      grammarTip: "",
      xpReward: journeyXpReward,
      exercises,
    });
  };

  const startTopicReview = (topic: ReviewTopicConfig) => {
    if (maxUnlockedUnit < topic.minUnit) return;
    const memoryMap = getLexemeMemoryMap();
    const exercises = generateTopicReviewExercises(
      topic.id,
      memoryMap,
      maxUnlockedUnit,
      6,
      Date.now()
    );
    if (exercises.length === 0) return;
    setActiveSession({
      id: `topic-${topic.id}`,
      unit: 0,
      order: 0,
      title: `Foco: ${topic.title}`,
      description: topic.description,
      grammarTip: "",
      xpReward: 15,
      exercises,
    });
  };

  const startWeakPointsReview = () => {
    const memoryMap = getLexemeMemoryMap();
    const exercises = generateWeakPointsReviewExercises(
      memoryMap,
      maxUnlockedUnit,
      6,
      Date.now()
    );
    if (exercises.length === 0) return;
    setActiveSession({
      id: "weak-points-review",
      unit: 0,
      order: 0,
      title: "Reforço de Pontos Fracos",
      description:
        "Sessão direcionada às regras e palavras com menor domínio na sua memória granular.",
      grammarTip: "",
      xpReward: 20,
      exercises,
    });
  };

  const startVocabPack = (pack: VocabularyPack) => {
    if (levelInfo.level < pack.minLevel) return;
    setActiveSession({
      id: pack.id,
      unit: 0,
      order: 0,
      title: pack.title,
      description: pack.description,
      grammarTip: "",
      xpReward: pack.xpReward,
      exercises: pack.exercises,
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
        {/* Resumo de Nível, Ofensiva e Meta Diária */}
        <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-800">
                <Brain className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Nível {levelInfo.level} — {levelInfo.title}
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-emerald-950">
                Revisão e Vocabulário
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Pratique com questões inéditas de revisão, avance no Modo
                Jornada e desbloqueie novos vocabulários por nível.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                  Nível
                </p>
                <p className="text-base font-bold text-indigo-900">
                  Nv. {levelInfo.level}
                </p>
              </div>
              <div className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-700 flex items-center justify-center gap-1">
                  <Flame className="h-3.5 w-3.5" />
                  <span>Ofensiva</span>
                </p>
                <p className="text-base font-bold text-orange-900">
                  {stats.streak}d
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center justify-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>XP</span>
                </p>
                <p className="text-base font-bold text-emerald-900">
                  {stats.totalXp}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Barra de Meta Diária */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <Target className="h-4 w-4 text-emerald-700" />
                  <span>Meta diária</span>
                </span>
                <span className="text-emerald-800">
                  {stats.dailyXp} / {stats.dailyGoal} XP ({goalPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>

            {/* Barra de Próximo Nível */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-indigo-900">Progresso de Nível</span>
                <span className="text-indigo-700">
                  {levelInfo.nextLevelXp
                    ? `${stats.totalXp} / ${levelInfo.nextLevelXp} XP`
                    : "Nível máximo!"}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Memória Granular do Usuário */}
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-emerald-950">
              <span className="font-bold">Memória Granular:</span>{" "}
              <span className="text-slate-600">
                acompanha individualmente cada palavra e regra gramatical.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white px-2.5 py-1 text-slate-700 border border-slate-200">
                {memorySummary.totalTracked} rastreados
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800 border border-emerald-200">
                {memorySummary.mastered} dominados
              </span>
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 border border-amber-200">
                {memorySummary.weak} para reforçar
              </span>
            </div>
          </div>
        </section>

        {/* Modo Jornada (Revisão Progressiva) */}
        <section className="rounded-2xl border-2 border-amber-400/50 bg-gradient-to-br from-[#10261e] to-[#1a3a2e] p-5 sm:p-6 text-stone-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200 border border-amber-300/30">
                <Compass className="h-3.5 w-3.5" />
                <span>Modo Jornada · {journeyTargetCount} exercícios</span>
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  journeyXpReward > 0
                    ? "bg-emerald-400/20 text-emerald-200 border border-emerald-300/30"
                    : "bg-white/10 text-stone-300 border border-white/15"
                }`}
              >
                {journeyXpReward > 0
                  ? `+${journeyXpReward} XP liberado (${completedBlocksCount} bloco${completedBlocksCount === 1 ? "" : "s"})!`
                  : "0 XP (conclua o Bloco 1 para liberar XP progressivo)"}
              </span>
            </div>

            <h2 className="text-xl font-bold text-amber-100">
              Revisão Progressiva da Jornada
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-2xl">
              Mistura exercícios de todas as{" "}
              <strong>{unlockedLessons.length}</strong> lições que você já
              desbloqueou e dos vocabulários do seu nível. A quantidade cresce a
              cada nível (+2 por nível).
            </p>
          </div>

          <button
            type="button"
            onClick={startJourneyMode}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-[#10261e] hover:bg-amber-300 transition shadow-sm"
          >
            <Play className="h-4 w-4" />
            <span>Iniciar Modo Jornada</span>
          </button>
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
                  {dueExercises.length + memorySummary.dueForReview} pendente
                  {dueExercises.length + memorySummary.dueForReview === 1
                    ? ""
                    : "s"}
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

            {dueExercises.length > 0 || memorySummary.totalTracked > 0 ? (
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
                  6 questões inéditas
                </span>
              </div>

              <h2 className="text-lg font-bold text-emerald-950">
                Treino misto diário
              </h2>
              <p className="text-sm text-slate-600">
                Seleção aleatória do banco de revisão (diferente das lições)
                filtrada pelo seu nível atual.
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

        {/* Foco em Regras & Pontos Fracos */}
        <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-emerald-950">
                Foco em Regras (Treino por Tópico)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Pratique isoladamente casos, verbos, plurais/dual, pronomes ou negação/perguntas conforme avança nas unidades.
              </p>
            </div>
            {memorySummary.weak > 0 && (
              <button
                type="button"
                onClick={startWeakPointsReview}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-[#10261e] hover:bg-amber-400 transition"
              >
                <Target className="h-3.5 w-3.5" />
                <span>Reforçar {memorySummary.weak} ponto{memorySummary.weak === 1 ? "" : "s"} fraco{memorySummary.weak === 1 ? "" : "s"} (+20 XP)</span>
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {REVIEW_TOPICS.map((topic) => {
              const unlocked = maxUnlockedUnit >= topic.minUnit;
              return (
                <div
                  key={topic.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    unlocked
                      ? "border-emerald-200 bg-emerald-50/25"
                      : "border-slate-200 bg-slate-50/70 opacity-75"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          unlocked
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        Unidade {topic.minUnit}+ · +15 XP
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-emerald-950">
                      {topic.title}
                    </h3>
                    <p className="text-xs text-slate-600">{topic.description}</p>
                  </div>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => startTopicReview(topic)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 transition"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Treinar tópico</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-400">
                      <Lock className="h-3 w-3" />
                      <span>Requer Unidade {topic.minUnit}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Vocabulário Desbloqueado por Nível */}
        <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-950">
              <BookMarked className="h-5 w-5 text-emerald-700" />
              <h2 className="text-lg font-bold">Vocabulário por Nível</h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Seu nível: {levelInfo.level}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {VOCABULARY_PACKS.map((pack) => {
              const unlocked = levelInfo.level >= pack.minLevel;
              return (
                <div
                  key={pack.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                    unlocked
                      ? "border-emerald-200 bg-emerald-50/30"
                      : "border-slate-200 bg-slate-50/70 opacity-75"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          unlocked
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        Nível {pack.minLevel} · +{pack.xpReward} XP
                      </span>
                      {!unlocked && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                          <Lock className="h-3 w-3" />
                          <span>Requer Nv. {pack.minLevel}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-emerald-950">
                      {pack.title}
                    </h3>
                    <p className="text-xs text-slate-600">{pack.description}</p>
                  </div>

                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => startVocabPack(pack)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#10261e] px-4 py-2.5 text-xs font-semibold text-amber-200 hover:bg-[#17362b] transition"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Praticar vocabulário</span>
                    </button>
                  ) : (
                    <div className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-400">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Bloqueado (Nível {pack.minLevel})</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AuthGate>
  );
}
