"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lock,
  Play,
  Share2,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { CourseProgressMap, Unit } from "@/lib/curriculum";
import AuthGate from "@/components/AuthGate";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import ShareProgressCardModal from "@/components/ShareProgressCardModal";
import { COURSE_BLOCKS, LESSONS, UNITS } from "@/data/lessons";
import { getUnitGrammarNotes } from "@/data/unitNotesEn";
import {
  localizeBlock,
  localizeLessonMeta,
  localizeUnit,
} from "@/lib/i18nCatalog";
import {
  getDueReviewExercises,
  getLevelInfo,
  getUserStats,
  UserStats,
} from "@/lib/gamification";

const PROGRESS_KEY = "neoquenya:progress:v1";

export default function CursoPage() {
  const { user } = useAuth();
  const { locale, strings } = useLanguage();
  const t = strings.course;
  const [progress, setProgress] = useState<CourseProgressMap>({});
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyGoal: 30,
    totalXp: 0,
  });
  const [dueCount, setDueCount] = useState(0);
  const [activeUnitNotes, setActiveUnitNotes] = useState<Unit | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [activeBlockId, setActiveBlockId] = useState<number>(1);

  useEffect(() => {
    let loadedProgress: CourseProgressMap = {};
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        loadedProgress = JSON.parse(raw);
        setProgress(loadedProgress);
      }
    } catch {
      // Ignora erro de localStorage
    }
    setStats(getUserStats());
    setDueCount(getDueReviewExercises(LESSONS, 20).length);

    // Seleciona automaticamente o bloco com a próxima lição pendente do usuário
    const firstIncompleteBlock = COURSE_BLOCKS.find((block) =>
      block.lessonIds.some((id) => !loadedProgress[id]?.completed)
    );
    setActiveBlockId(
      firstIncompleteBlock
        ? firstIncompleteBlock.id
        : COURSE_BLOCKS[COURSE_BLOCKS.length - 1].id
    );
  }, []);

  const totalXp = Math.max(
    stats.totalXp,
    Object.values(progress).reduce(
      (sum, item) => sum + (item.completed ? item.xpEarned : 0),
      0
    )
  );
  const levelInfo = getLevelInfo(totalXp, locale);
  const goalPct = Math.min(
    100,
    Math.round((stats.dailyXp / Math.max(1, stats.dailyGoal)) * 100)
  );
  const completedCount = LESSONS.filter(
    (l) => progress[l.id]?.completed
  ).length;

  const isLessonUnlocked = (globalIndex: number): boolean => {
    if (globalIndex === 0) return true;
    const prevLesson = LESSONS[globalIndex - 1];
    return Boolean(progress[prevLesson.id]?.completed);
  };

  return (
    <AuthGate title="Curso de Neo-Quenya" titleEn="Neo-Quenya Course">
    <div className="space-y-8">
      {/* Cabeçalho do Curso */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800">
              <GraduationCap className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                {t.eyebrow}
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-emerald-950">
              {t.title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{t.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                {t.level}
              </p>
              <p className="text-base font-bold text-indigo-900">
                {t.levelShort} {levelInfo.level}
              </p>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-700 flex items-center justify-center gap-1">
                <Flame className="h-3.5 w-3.5" />
                <span>{t.streak}</span>
              </p>
              <p className="text-base font-bold text-orange-900">
                {stats.streak}d
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
                {t.totalXp}
              </p>
              <p className="text-base font-bold text-amber-900">{totalXp}</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center justify-center gap-1">
                <BookOpenCheck className="h-3.5 w-3.5" />
                <span>{t.lessons}</span>
              </p>
              <p className="text-base font-bold text-emerald-900">
                {completedCount}/{LESSONS.length}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{t.share}</span>
            </button>
          </div>
        </div>

        {/* Meta diária + Atalho de Revisão */}
        <div className="grid gap-3 sm:grid-cols-2 border-t border-slate-100 pt-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <Target className="h-3.5 w-3.5 text-emerald-700" />
                <span>{t.dailyGoal}</span>
              </span>
              <span className="text-emerald-800">
                {stats.dailyXp}/{stats.dailyGoal} XP ({goalPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
          </div>

          <Link
            href="/revisao"
            className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100 transition"
          >
            <span className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-indigo-600" />
              <span>{t.spacedReviewLink}</span>
            </span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 border border-indigo-200">
              {dueCount} {dueCount === 1 ? t.pendingSg : t.pendingPl}
            </span>
          </Link>
        </div>

      </section>

      {/* Seções por Bloco (estilo Duolingo Sections) */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            {t.sectionsTitle}
          </p>
          <span className="text-xs font-semibold text-slate-500">
            {COURSE_BLOCKS.length} {t.blocksLabel} · {UNITS.length} {t.unitsLabel}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {COURSE_BLOCKS.map((block, blockIdx) => {
            const blockMeta = localizeBlock(block, locale);
            const doneInBlock = block.lessonIds.filter(
              (id) => progress[id]?.completed
            ).length;
            const totalInBlock = block.lessonIds.length;
            const blockDone = doneInBlock === totalInBlock;
            const prevBlock = COURSE_BLOCKS[blockIdx - 1];
            const blockUnlocked =
              blockIdx === 0 ||
              Boolean(prevBlock && progress[prevBlock.reviewLessonId]?.completed);
            const selected = activeBlockId === block.id;
            const pct = Math.round((doneInBlock / Math.max(1, totalInBlock)) * 100);

            return (
              <button
                key={block.id}
                type="button"
                onClick={() => setActiveBlockId(block.id)}
                className={`text-left rounded-xl border p-3.5 transition space-y-2 ${
                  selected
                    ? "border-emerald-700 bg-emerald-50/70 ring-2 ring-emerald-600/20"
                    : blockDone
                    ? "border-emerald-200 bg-emerald-50/30 hover:border-emerald-300"
                    : "border-slate-200 bg-slate-50/60 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    {blockDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : !blockUnlocked ? (
                      <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span>{blockMeta.title}</span>
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-slate-600">
                  {blockMeta.subtitle}
                </p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>
                      {doneInBlock}/{totalInBlock} {t.lessonsCountLabel}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full transition-all ${
                        blockDone ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Trilha de Unidades do Bloco Selecionado */}
      <div className="space-y-8">
        {(() => {
          const activeBlock =
            COURSE_BLOCKS.find((b) => b.id === activeBlockId) ?? COURSE_BLOCKS[0];
          const activeLessonSet = new Set(activeBlock.lessonIds);
          return UNITS.filter((unit) =>
            activeBlock.unitIds.includes(unit.id)
          ).map((unit) => {
            const unitLessons = LESSONS.filter(
              (l) => l.unit === unit.id && activeLessonSet.has(l.id)
            );
            if (unitLessons.length === 0) return null;
            const unitMeta = localizeUnit(unit, locale);
            return (
            <section
              key={unit.id}
              className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-5"
            >
              {/* Cabeçalho da Unidade */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-emerald-950">
                    {unitMeta.title}
                  </h2>
                  <p className="text-sm text-slate-600">{unitMeta.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveUnitNotes(unit)}
                  className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>{t.grammarNotes}</span>
                </button>
              </div>

              {/* Nós da Trilha */}
              <div className="relative pl-6 sm:pl-8 space-y-4">
                {/* Linha vertical da trilha */}
                <div
                  aria-hidden="true"
                  className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-0.5 bg-emerald-100"
                />

                {unitLessons.map((lesson) => {
                  const globalIdx = LESSONS.findIndex(
                    (l) => l.id === lesson.id
                  );
                  const lessonMeta = localizeLessonMeta(lesson, locale);
                  const item = progress[lesson.id];
                  const done = Boolean(item?.completed);
                  const unlocked = isLessonUnlocked(globalIdx);

                  return (
                    <div key={lesson.id} className="relative">
                      {/* Marcador circular na linha */}
                      <span
                        className={`absolute -left-6 sm:-left-8 top-5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border-2 text-xs font-bold ${
                          done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : unlocked
                            ? "border-emerald-600 bg-white text-emerald-800"
                            : "border-slate-300 bg-slate-100 text-slate-400"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : unlocked ? (
                          lesson.isBlockReview ? (
                            "★"
                          ) : (
                            lesson.order
                          )
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                      </span>

                      {/* Card da Lição */}
                      <div
                        className={`rounded-2xl border p-4 sm:p-5 transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                          done
                            ? "border-emerald-200 bg-emerald-50/30"
                            : lesson.isBlockReview && unlocked
                            ? "border-amber-400 bg-amber-50/50 shadow-sm"
                            : unlocked
                            ? "border-emerald-500/40 bg-white shadow-sm"
                            : "border-slate-200 bg-slate-50/70 opacity-75"
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                lesson.isBlockReview
                                  ? "bg-amber-200/70 text-amber-950"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {lesson.isBlockReview
                                ? `${t.compulsoryReview} · +${lesson.xpReward} XP`
                                : `${t.lessonLabel} ${lesson.order} · +${lesson.xpReward} XP`}
                            </span>
                            {done && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                <CheckCircle2 className="h-3 w-3" />
                                <span>
                                  {t.completed} ({item.bestAccuracy}%)
                                </span>
                              </span>
                            )}
                            {!done && unlocked && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                <Sparkles className="h-3 w-3" />
                                <span>{t.available}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-emerald-950">
                            {lessonMeta.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600">
                            {lessonMeta.description}
                          </p>
                        </div>

                        {unlocked ? (
                          <Link
                            href={`/curso/${lesson.id}`}
                            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                              done
                                ? "border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50"
                                : "bg-emerald-700 text-white hover:bg-emerald-800"
                            }`}
                          >
                            <Play className="h-4 w-4" />
                            <span>{done ? t.practise : t.start}</span>
                          </Link>
                        ) : (
                          <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-400">
                            <Lock className="h-3.5 w-3.5" />
                            <span>{t.locked}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
          });
        })()}
      </div>

      {/* Modal de Notas Gramaticais da Unidade */}
      {activeUnitNotes && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setActiveUnitNotes(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full sm:max-w-lg overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  {t.grammarNotes}
                </p>
                <h3 className="text-xl font-bold text-emerald-950">
                  {localizeUnit(activeUnitNotes, locale).title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveUnitNotes(null)}
                aria-label={t.closeNotesAria}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {getUnitGrammarNotes(activeUnitNotes, locale).map((note) => (
                <div
                  key={note.heading}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                >
                  <h4 className="font-bold text-sm text-emerald-900">
                    {note.heading}
                  </h4>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                    {note.body}
                  </p>
                  <ul className="space-y-1 pt-1">
                    {note.examples.map((ex) => (
                      <li
                        key={ex}
                        className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-emerald-950 border border-slate-200/70"
                      >
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ShareProgressCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        displayName={user?.displayName || t.defaultLearnerName}
        stats={stats}
      />
    </div>
    </AuthGate>
  );
}
