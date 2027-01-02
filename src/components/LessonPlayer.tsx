"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  RotateCcw,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import AudioReportModal, {
  AudioReportType,
} from "@/components/AudioReportModal";
import ExerciseReportModal, {
  ExerciseErrorType,
} from "@/components/ExerciseReportModal";
import {
  AUDIO_UNAVAILABLE_EVENT,
  setAudioReportContext,
  speakQuenya,
} from "@/lib/audio";
import { prefetchAudioTexts } from "@/lib/audioCache";
import {
  CourseProgressMap,
  isAnswerMatch,
  Lesson,
  MatchingExercise,
} from "@/lib/curriculum";
import { localizeLessonMeta } from "@/lib/i18nCatalog";
import {
  recordExerciseResult,
  recordPracticeSession,
} from "@/lib/gamification";
import { notifyDataChanged } from "@/lib/cloudSync";
import { buildLessonSession } from "@/lib/exerciseGenerator";
import { getLexemeMemoryMap, recordLexemeAttempt } from "@/lib/lexemeMemory";
import { localizeExercises } from "@/lib/localizeExercise";

const PROGRESS_KEY = "neoquenya:progress:v1";

function extractPromptQuenya(prompt: string): string | null {
  const p = prompt.toLowerCase();
  const isQuenyaQuote =
    p.includes("significado de «") ||
    p.includes("o que significa «") ||
    p.includes("plural de «") ||
    p.includes("presente contínuo de «") ||
    p.includes("genitiva de «") ||
    p.includes("meaning of «") ||
    p.includes("what does «") ||
    p.includes("plural of «") ||
    p.includes("present continuous of «") ||
    p.includes("genitive form of «") ||
    p.includes("future of «") ||
    p.includes("participle of «");
  if (!isQuenyaQuote) {
    return null;
  }
  const match = prompt.match(/«([^»]+)»/);
  return match ? match[1] : null;
}

function shouldSpeakChoiceOption(prompt: string, option: string): boolean {
  const p = prompt.toLowerCase();
  if (
    p.includes("significado") ||
    p.includes("o que significa") ||
    p.includes("qual afirmação") ||
    p.includes("meaning") ||
    p.includes("what does") ||
    p.includes("which statement")
  ) {
    return false;
  }
  if (
    p.includes("como se diz") ||
    p.includes("qual palavra significa") ||
    p.includes("plural de") ||
    p.includes("presente contínuo") ||
    p.includes("sufixo curto") ||
    p.includes("how do you say") ||
    p.includes("which word means") ||
    p.includes("plural of") ||
    p.includes("present continuous") ||
    p.includes("short suffix") ||
    p.includes("which form") ||
    p.includes("which phrase")
  ) {
    return option.split(/\s+/).length <= 4;
  }
  return false;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getSafePlaceholder(
  placeholder: string | undefined,
  fallback: string
): string {
  const trimmed = placeholder?.trim();
  if (!trimmed) return fallback;
  if (/^(ex\.?:|e\.g\.)/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function collectExerciseAudioTexts(
  exercise: Lesson["exercises"][number],
  lastMissingAudioText: string | null
): string[] {
  const items = new Set<string>();
  const add = (val: string | null | undefined) => {
    const trimmed = val?.trim();
    if (trimmed) items.add(trimmed);
  };

  add(lastMissingAudioText);
  if ("audioText" in exercise && typeof exercise.audioText === "string") {
    add(exercise.audioText);
  }
  add(extractPromptQuenya(exercise.prompt));

  if ("answerTokens" in exercise && Array.isArray(exercise.answerTokens)) {
    add(exercise.answerTokens.join(" "));
    for (const token of exercise.answerTokens) add(token);
  }
  if ("bank" in exercise && Array.isArray(exercise.bank)) {
    for (const token of exercise.bank) add(token);
  }
  if ("pairs" in exercise && Array.isArray(exercise.pairs)) {
    for (const pair of exercise.pairs) add(pair.quenya);
  }
  if ("options" in exercise && Array.isArray(exercise.options)) {
    for (const opt of exercise.options) {
      if (
        exercise.type === "fill-blank" ||
        shouldSpeakChoiceOption(exercise.prompt, opt)
      ) {
        add(opt);
      }
    }
  }

  return [...items];
}

export default function LessonPlayer({
  lesson,
  mode = "lesson",
  onExit,
}: {
  lesson: Lesson;
  mode?: "lesson" | "review";
  onExit?: () => void;
}) {
  const { locale, strings } = useLanguage();
  const lp = strings.lessonPlayer;
  const lessonMeta = localizeLessonMeta(lesson, locale);
  const [index, setIndex] = useState(0);
  const [sessionSeed, setSessionSeed] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    if (mode === "lesson") {
      setSessionSeed(Date.now());
    }
  }, [lesson.id, mode]);

  const activeExercises = useMemo(() => {
    if (mode !== "lesson") {
      return localizeExercises(lesson.exercises, locale);
    }
    const seed = sessionSeed > 0 ? sessionSeed : 1;
    const memoryMap =
      typeof window !== "undefined" && sessionSeed > 0
        ? getLexemeMemoryMap()
        : {};
    return buildLessonSession(lesson, memoryMap, seed, locale);
  }, [lesson, mode, sessionSeed, locale]);

  // Pré-cache progressivo em background dos áudios desta lição
  useEffect(() => {
    const controller = new AbortController();
    const texts: string[] = [];

    for (const ex of activeExercises) {
      if ("audioText" in ex && ex.audioText) {
        texts.push(ex.audioText);
      }
      if ("pairs" in ex && Array.isArray(ex.pairs)) {
        for (const p of ex.pairs) {
          if (p.quenya) texts.push(p.quenya);
        }
      }
      if ("answerTokens" in ex && Array.isArray(ex.answerTokens)) {
        const sentence = ex.answerTokens.join(" ").trim();
        if (sentence) texts.push(sentence);
      }
    }

    void prefetchAudioTexts(texts, {
      concurrency: 2,
      signal: controller.signal,
    });

    return () => controller.abort();
  }, [lesson.id, activeExercises]);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [completionSummary, setCompletionSummary] = useState<{
    accuracy: number;
    earnedXp: number;
    perfectBonus: number;
    isRepeat: boolean;
  } | null>(null);

  // Estado da resposta por tipo de exercício
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [bankSelection, setBankSelection] = useState<number[]>([]);
  const [typedAnswer, setTypedAnswer] = useState("");

  // Estado do pareamento (matching)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedLefts, setMatchedLefts] = useState<Set<string>>(new Set());
  const [matchErrorPair, setMatchErrorPair] = useState<[string, string] | null>(
    null
  );

  // Feedback da questão atual
  const [checked, setChecked] = useState<null | {
    isCorrect: boolean;
    expectedText: string;
  }>(null);

  const [lastMissingAudioText, setLastMissingAudioText] = useState<string | null>(
    null
  );
  const [reportState, setReportState] = useState<
    "idle" | "sending" | "done" | "fallback"
  >("idle");
  const [audioModalOpen, setAudioModalOpen] = useState(false);
  const [exerciseReportState, setExerciseReportState] = useState<
    "idle" | "sending" | "done" | "fallback"
  >("idle");
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);

  const exercise = activeExercises[index];

  useEffect(() => {
    setLastMissingAudioText(null);
    setReportState("idle");
    setAudioModalOpen(false);
    setExerciseReportState("idle");
    setExerciseModalOpen(false);
  }, [index, exercise?.id]);

  useEffect(() => {
    if (!exercise) return;
    setAudioReportContext({
      pagePath:
        typeof window !== "undefined" ? window.location.pathname : undefined,
      mode,
      lessonId: lesson.id,
      exerciseId: exercise.id,
    });
    return () => {
      setAudioReportContext({});
    };
  }, [mode, lesson.id, exercise]);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ text?: string }>;
      if (custom.detail?.text) {
        setLastMissingAudioText(custom.detail.text);
        setReportState("idle");
      }
    };
    window.addEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
    return () => window.removeEventListener(AUDIO_UNAVAILABLE_EVENT, handler);
  }, []);

  // Embaralha opções, banco de palavras e colunas de pareamento a cada questão/tentativa
  const shuffledOptions = useMemo(() => {
    if (
      exercise?.type !== "multiple-choice" &&
      exercise?.type !== "fill-blank" &&
      !(exercise?.type === "listening" && exercise.mode === "choice")
    ) {
      return [];
    }
    const opts = exercise.options ?? [];
    return shuffleArray(
      opts.map((text, originalIndex) => ({ text, originalIndex }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, sessionSeed]);

  const shuffledBank = useMemo(() => {
    if (exercise?.type !== "word-bank") return [];
    return shuffleArray(exercise.bank);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, sessionSeed]);

  const shuffledLeftPairs = useMemo(() => {
    if (exercise?.type !== "matching") return [];
    return shuffleArray(exercise.pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, sessionSeed]);

  const shuffledRightPairs = useMemo(() => {
    if (exercise?.type !== "matching") return [];
    return shuffleArray(exercise.pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise, sessionSeed]);

  const resetExerciseState = () => {
    setSelectedChoice(null);
    setBankSelection([]);
    setTypedAnswer("");
    setSelectedLeft(null);
    setMatchedLefts(new Set());
    setMatchErrorPair(null);
    setChecked(null);
  };

  const canCheck = useMemo(() => {
    if (checked) return false;
    if (!exercise) return false;
    switch (exercise.type) {
      case "multiple-choice":
      case "fill-blank":
        return selectedChoice !== null;
      case "word-bank":
        return bankSelection.length > 0;
      case "typing":
        return typedAnswer.trim().length > 0;
      case "listening":
        return exercise.mode === "choice"
          ? selectedChoice !== null
          : typedAnswer.trim().length > 0;
      case "matching":
        return matchedLefts.size === exercise.pairs.length;
    }
  }, [
    checked,
    exercise,
    selectedChoice,
    bankSelection,
    typedAnswer,
    matchedLefts,
  ]);

  const handleCheck = () => {
    if (!exercise || checked) return;

    let isCorrect = false;
    let expectedText = "";

    if (exercise.type === "multiple-choice") {
      isCorrect = selectedChoice === exercise.correctIndex;
      expectedText = exercise.options[exercise.correctIndex];
    } else if (exercise.type === "fill-blank") {
      isCorrect = selectedChoice === exercise.correctIndex;
      expectedText = exercise.options[exercise.correctIndex];
    } else if (exercise.type === "listening") {
      if (exercise.mode === "choice") {
        isCorrect = selectedChoice === exercise.correctIndex;
        expectedText = exercise.options?.[exercise.correctIndex ?? 0] ?? "";
      } else {
        isCorrect = isAnswerMatch(
          typedAnswer,
          exercise.acceptedAnswers ?? [exercise.audioText]
        );
        expectedText = (exercise.acceptedAnswers ?? [exercise.audioText])[0];
      }
    } else if (exercise.type === "word-bank") {
      const userTokens = bankSelection.map((i) => shuffledBank[i]);
      isCorrect =
        userTokens.length === exercise.answerTokens.length &&
        userTokens.every((tok, idx) => tok === exercise.answerTokens[idx]);
      expectedText = exercise.answerTokens.join(" ");
    } else if (exercise.type === "typing") {
      isCorrect = isAnswerMatch(typedAnswer, exercise.acceptedAnswers);
      expectedText = exercise.acceptedAnswers[0];
    } else if (exercise.type === "matching") {
      isCorrect = matchedLefts.size === exercise.pairs.length;
      expectedText = exercise.pairs
        .map((p) => `${p.quenya} = ${p.pt}`)
        .join(" · ");
    }

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setCombo((c) => c + 1);
    } else {
      setCombo(0);
    }
    recordExerciseResult(lesson.id, exercise.id, isCorrect);
    recordLexemeAttempt(
      {
        lexemeIds: exercise.lexemeIds,
        grammarRules: exercise.grammarRules,
      },
      isCorrect
    );
    notifyDataChanged();
    setChecked({ isCorrect, expectedText });
  };

  const handleMatchRightClick = (pt: string, ex: MatchingExercise) => {
    if (checked || !selectedLeft) return;
    const pair = ex.pairs.find((p) => p.quenya === selectedLeft);
    if (!pair) return;

    if (pair.pt === pt) {
      const next = new Set(matchedLefts);
      next.add(selectedLeft);
      setMatchedLefts(next);
      setSelectedLeft(null);
      setMatchErrorPair(null);

      // Se completou todos os pares, já marca como verificado e correto
      if (next.size === ex.pairs.length) {
        setCorrectCount((c) => c + 1);
        setCombo((c) => c + 1);
        recordExerciseResult(lesson.id, ex.id, true);
        recordLexemeAttempt(
          {
            lexemeIds: ex.lexemeIds,
            grammarRules: ex.grammarRules,
          },
          true
        );
        notifyDataChanged();
        setChecked({
          isCorrect: true,
          expectedText: ex.pairs
            .map((p) => `${p.quenya} = ${p.pt}`)
            .join(" · "),
        });
      }
    } else {
      setMatchErrorPair([selectedLeft, pt]);
      setTimeout(() => setMatchErrorPair(null), 650);
      setSelectedLeft(null);
    }
  };

  const handleContinue = () => {
    if (index + 1 < activeExercises.length) {
      setIndex((i) => i + 1);
      resetExerciseState();
    } else {
      const accuracy = Math.round(
        (correctCount / activeExercises.length) * 100
      );

      let isRepeat = false;
      if (mode === "lesson") {
        try {
          const raw = localStorage.getItem(PROGRESS_KEY);
          const progress: CourseProgressMap = raw ? JSON.parse(raw) : {};
          const prev = progress[lesson.id];
          isRepeat = Boolean(prev?.completed);

          const perfectBonus = !isRepeat && accuracy === 100 ? 5 : 0;
          const earnedXp = isRepeat
            ? Math.max(1, Math.floor(lesson.xpReward * 0.1))
            : lesson.xpReward + perfectBonus;

          recordPracticeSession(earnedXp);
          progress[lesson.id] = {
            completed: true,
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
            xpEarned: Math.max(prev?.xpEarned ?? 0, earnedXp),
            completedAt: new Date().toISOString(),
          };
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
          setCompletionSummary({ accuracy, earnedXp, perfectBonus, isRepeat });
        } catch {
          const perfectBonus = accuracy === 100 ? 5 : 0;
          const earnedXp = lesson.xpReward + perfectBonus;
          recordPracticeSession(earnedXp);
          setCompletionSummary({
            accuracy,
            earnedXp,
            perfectBonus,
            isRepeat: false,
          });
        }
      } else {
        const isZeroXp = lesson.xpReward === 0;
        const perfectBonus = !isZeroXp && accuracy === 100 ? 5 : 0;
        const earnedXp = isZeroXp ? 0 : lesson.xpReward + perfectBonus;
        recordPracticeSession(earnedXp);
        setCompletionSummary({
          accuracy,
          earnedXp,
          perfectBonus,
          isRepeat: false,
        });
      }

      setFinished(true);
      notifyDataChanged();
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSessionSeed((s) => (mode === "lesson" ? Date.now() : s + 1));
    setCorrectCount(0);
    setCombo(0);
    setFinished(false);
    setCompletionSummary(null);
    resetExerciseState();
  };

  if (finished && completionSummary) {
    const { accuracy, earnedXp, perfectBonus, isRepeat } = completionSummary;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Trophy className="h-8 w-8" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-emerald-950">
            {lp.completedTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{lessonMeta.title}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {lp.xpEarned}
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">
              {earnedXp === 0 ? "0 XP" : `+${earnedXp} XP`}
            </p>
            {earnedXp === 0 && (
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                {lp.trainingModeHint}
              </p>
            )}
            {perfectBonus > 0 && (
              <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                {lp.perfectBonusPrefix}
                {perfectBonus} {lp.perfectBonusSuffix}
              </p>
            )}
            {isRepeat && (
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">
                {lp.repeatHint}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {lp.accuracy}
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {accuracy}%
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{lp.retryLesson}</span>
          </button>
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <span>{lp.backToReview}</span>
            </button>
          ) : (
            <Link
              href="/curso"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <span>{lp.backToCourse}</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    ((index + (checked ? 1 : 0)) / activeExercises.length) * 100
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Barra superior da lição */}
      <div className="flex items-center gap-3">
        {onExit ? (
          <button
            type="button"
            onClick={onExit}
            aria-label={lp.exitSessionAria}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <Link
            href="/curso"
            aria-label={lp.exitLessonAria}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
        )}
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-slate-500 tabular-nums">
          {index + 1}/{activeExercises.length}
        </span>
        {combo >= 2 && (
          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800 border border-orange-200">
            🔥 {combo} {lp.comboSuffix}
          </span>
        )}
      </div>

      {/* Card do exercício */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
              {lessonMeta.title}
            </span>
            {mode === "lesson" && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                  exercise.isDynamic
                    ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {exercise.isDynamic ? lp.dynamicBadge : lp.introBadge}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Volume2 className="h-3.5 w-3.5 text-emerald-700" />
            <span>{lp.tapToListen}</span>
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold text-emerald-950">
            {exercise.prompt}
          </h2>
          {extractPromptQuenya(exercise.prompt) && (
            <button
              type="button"
              onClick={() => speakQuenya(extractPromptQuenya(exercise.prompt)!)}
              aria-label={lp.listenPromptAria}
              className="shrink-0 rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-800 hover:bg-emerald-100 transition"
            >
              <Volume2 className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Múltipla escolha */}
        {exercise.type === "multiple-choice" && (
          <div className="grid gap-2.5">
            {shuffledOptions.map((opt, displayIdx) => {
              const isSelected = selectedChoice === opt.originalIndex;
              const isRight =
                checked && opt.originalIndex === exercise.correctIndex;
              const isWrong = checked && isSelected && !isRight;
              return (
                <button
                  key={`${opt.originalIndex}-${opt.text}`}
                  type="button"
                  disabled={Boolean(checked)}
                  onClick={() => {
                    setSelectedChoice(opt.originalIndex);
                    if (shouldSpeakChoiceOption(exercise.prompt, opt.text)) {
                      speakQuenya(opt.text);
                    }
                  }}
                  className={`w-full rounded-xl border p-4 text-left text-sm font-medium transition ${
                    isRight
                      ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                      : isWrong
                      ? "border-rose-400 bg-rose-50 text-rose-900"
                      : isSelected
                      ? "border-emerald-700 bg-emerald-50/70 text-emerald-950 ring-2 ring-emerald-600/20"
                      : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    {displayIdx + 1}
                  </span>
                  {opt.text}
                </button>
              );
            })}
          </div>
        )}

        {/* Banco de palavras */}
        {exercise.type === "word-bank" && (
          <div className="space-y-5">
            <div className="min-h-[60px] rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-3 flex flex-wrap gap-2 items-center">
              {bankSelection.length === 0 ? (
                <span className="text-xs text-slate-400">
                  {lp.wordBankHint}
                </span>
              ) : (
                bankSelection.map((bankIdx, pos) => (
                  <button
                    key={`${bankIdx}-${pos}`}
                    type="button"
                    disabled={Boolean(checked)}
                    onClick={() =>
                      setBankSelection((prev) =>
                        prev.filter((_, i) => i !== pos)
                      )
                    }
                    className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-sm font-semibold text-emerald-950 shadow-sm hover:bg-rose-50"
                  >
                    {shuffledBank[bankIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {shuffledBank.map((token, idx) => {
                const used = bankSelection.includes(idx);
                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    disabled={used || Boolean(checked)}
                    onClick={() => {
                      speakQuenya(token);
                      setBankSelection((prev) => [...prev, idx]);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                      used
                        ? "border-slate-200 bg-slate-100 text-transparent select-none"
                        : "border-slate-200 bg-white text-slate-800 shadow-sm hover:border-emerald-400 hover:bg-emerald-50/50"
                    }`}
                  >
                    {token}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Pareamento */}
        {exercise.type === "matching" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2.5">
              {shuffledLeftPairs.map((pair) => {
                const isMatched = matchedLefts.has(pair.quenya);
                const isSel = selectedLeft === pair.quenya;
                const isErr = matchErrorPair?.[0] === pair.quenya;
                return (
                  <button
                    key={pair.quenya}
                    type="button"
                    disabled={isMatched || Boolean(checked)}
                    onClick={() => {
                      speakQuenya(pair.quenya);
                      setSelectedLeft(pair.quenya);
                    }}
                    className={`w-full rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      isMatched
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-70"
                        : isErr
                        ? "border-rose-400 bg-rose-50 text-rose-800"
                        : isSel
                        ? "border-emerald-700 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {pair.quenya}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {shuffledRightPairs.map((pair) => {
                const isMatched = matchedLefts.has(pair.quenya);
                const isErr = matchErrorPair?.[1] === pair.pt;
                return (
                  <button
                    key={pair.pt}
                    type="button"
                    disabled={isMatched || Boolean(checked) || !selectedLeft}
                    onClick={() => handleMatchRightClick(pair.pt, exercise)}
                    className={`w-full rounded-xl border px-3 py-3 text-sm font-medium transition ${
                      isMatched
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 opacity-70"
                        : isErr
                        ? "border-rose-400 bg-rose-50 text-rose-800"
                        : selectedLeft
                        ? "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {pair.pt}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tradução digitada */}
        {exercise.type === "typing" && (
          <div className="space-y-2">
            <input
              type="text"
              value={typedAnswer}
              disabled={Boolean(checked)}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (!checked && canCheck) handleCheck();
                  else if (checked) handleContinue();
                }
              }}
              placeholder={getSafePlaceholder(
                exercise.placeholder,
                lp.typingPlaceholder
              )}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <p className="text-xs text-slate-500">
              {lp.diacriticsTipPrefix} <code>á</code> {lp.diacriticsTipMid}{" "}
              <code>ë</code>
              {lp.diacriticsTipSuffix}
            </p>
          </div>
        )}

        {/* Complete a lacuna */}
        {exercise.type === "fill-blank" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-base sm:text-lg font-medium text-emerald-950 flex flex-wrap items-center gap-2">
              {exercise.sentenceBefore && <span>{exercise.sentenceBefore}</span>}
              <span className="inline-flex min-w-[84px] justify-center rounded-lg border-2 border-dashed border-emerald-500 bg-white px-3 py-1 text-sm font-bold text-emerald-800">
                {selectedChoice !== null
                  ? exercise.options[selectedChoice]
                  : "_____"}
              </span>
              {exercise.sentenceAfter && <span>{exercise.sentenceAfter}</span>}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {shuffledOptions.map((opt) => {
                const isSelected = selectedChoice === opt.originalIndex;
                const isRight =
                  checked && opt.originalIndex === exercise.correctIndex;
                const isWrong = checked && isSelected && !isRight;
                return (
                  <button
                    key={`${opt.originalIndex}-${opt.text}`}
                    type="button"
                    disabled={Boolean(checked)}
                    onClick={() => {
                      speakQuenya(opt.text);
                      setSelectedChoice(opt.originalIndex);
                    }}
                    className={`rounded-xl border p-3.5 text-center text-sm font-semibold transition ${
                      isRight
                        ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                        : isWrong
                        ? "border-rose-400 bg-rose-50 text-rose-900"
                        : isSelected
                        ? "border-emerald-700 bg-emerald-50/70 text-emerald-950 ring-2 ring-emerald-600/20"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Exercício de escuta (áudio) */}
        {exercise.type === "listening" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  speakQuenya(exercise.audioText, {
                    audioFile: exercise.audioFile,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 active:scale-[0.98] transition"
              >
                <Volume2 className="h-5 w-5" />
                <span>{lp.listenQuenya}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakQuenya(exercise.audioText, {
                    slow: true,
                    audioFile: exercise.audioFile,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <span>🐢 {lp.slow}</span>
              </button>
            </div>

            {exercise.mode === "choice" && exercise.options ? (
              <div className="grid gap-2.5">
                {shuffledOptions.map((opt, displayIdx) => {
                  const isSelected = selectedChoice === opt.originalIndex;
                  const isRight =
                    checked && opt.originalIndex === exercise.correctIndex;
                  const isWrong = checked && isSelected && !isRight;
                  return (
                    <button
                      key={`${opt.originalIndex}-${opt.text}`}
                      type="button"
                      disabled={Boolean(checked)}
                      onClick={() => setSelectedChoice(opt.originalIndex)}
                      className={`w-full rounded-xl border p-4 text-left text-sm font-medium transition ${
                        isRight
                          ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                          : isWrong
                          ? "border-rose-400 bg-rose-50 text-rose-900"
                          : isSelected
                          ? "border-emerald-700 bg-emerald-50/70 text-emerald-950 ring-2 ring-emerald-600/20"
                          : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                      }`}
                    >
                      <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                        {displayIdx + 1}
                      </span>
                      {opt.text}
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                value={typedAnswer}
                disabled={Boolean(checked)}
                onChange={(e) => setTypedAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (!checked && canCheck) handleCheck();
                    else if (checked) handleContinue();
                  }
                }}
                placeholder={getSafePlaceholder(
                  exercise.placeholder,
                  lp.listeningPlaceholder
                )}
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            )}
          </div>
        )}

        {/* Área de verificação / feedback */}
        {!checked ? (
          exercise.type !== "matching" && (
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                disabled={!canCheck}
                onClick={handleCheck}
                className="w-full sm:w-auto rounded-xl bg-emerald-700 px-6 py-3.5 sm:py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
              >
                {lp.check}
              </button>
            </div>
          )
        ) : (
          <div
            className={`rounded-xl border p-4 space-y-3 ${
              checked.isCorrect
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-rose-300 bg-rose-50 text-rose-950"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {checked.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              )}
              <div className="space-y-1 text-sm">
                <p className="font-bold">
                  {checked.isCorrect
                    ? lp.correct
                    : `${lp.expectedAnswer} ${checked.expectedText}`}
                </p>
                <p className="text-xs leading-relaxed opacity-90">
                  {exercise.explanation}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleContinue}
                className={`w-full sm:w-auto rounded-xl px-5 py-3.5 sm:py-2.5 text-sm font-semibold text-white transition ${
                  checked.isCorrect
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {index + 1 < activeExercises.length
                  ? lp.continue
                  : lp.finishLesson}
              </button>
            </div>
          </div>
        )}

        {/* Reportes discretos: áudio faltante e erro no exercício/frase */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={reportState === "sending" || reportState === "done"}
              onClick={() => setAudioModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-70 transition"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>
                {reportState === "done"
                  ? locale === "en-GB"
                    ? "Audio reported ✓"
                    : "Áudio reportado ✓"
                  : reportState === "sending"
                    ? locale === "en-GB"
                      ? "Sending..."
                      : "Enviando..."
                    : locale === "en-GB"
                      ? "Report audio"
                      : "Reportar áudio"}
              </span>
            </button>

            <AudioReportModal
              open={audioModalOpen}
              onClose={() => setAudioModalOpen(false)}
              audioItems={collectExerciseAudioTexts(
                exercise,
                lastMissingAudioText
              )}
              defaultSelected={
                lastMissingAudioText ? [lastMissingAudioText] : undefined
              }
              defaultType="missing"
              locale={locale}
              onSubmit={async ({
                reportType,
                texts,
                note,
              }: {
                reportType: AudioReportType;
                texts: string[];
                note: string;
              }) => {
                const pagePath =
                  typeof window !== "undefined"
                    ? window.location.pathname
                    : undefined;
                setReportState("sending");
                try {
                  const res = await fetch("/api/audio-report", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      texts,
                      reportType,
                      note: note || undefined,
                      context: `${mode}:${lesson.id}:${exercise.id}`,
                      pagePath,
                      mode,
                      lessonId: lesson.id,
                      exerciseId: exercise.id,
                    }),
                  });
                  const data = (await res.json().catch(() => ({}))) as {
                    savedToDb?: boolean;
                  };
                  setReportState(data.savedToDb === false ? "fallback" : "done");
                } catch {
                  setReportState("fallback");
                } finally {
                  setAudioModalOpen(false);
                }
              }}
            />

            <button
              type="button"
              disabled={
                exerciseReportState === "sending" ||
                exerciseReportState === "done"
              }
              onClick={() => setExerciseModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 hover:bg-amber-50 hover:text-amber-800 disabled:opacity-70 transition"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>
                {exerciseReportState === "done"
                  ? lp.reportExerciseDone
                  : exerciseReportState === "sending"
                    ? lp.reportExerciseSending
                    : lp.reportExerciseBtn}
              </span>
            </button>

            <ExerciseReportModal
              open={exerciseModalOpen}
              onClose={() => setExerciseModalOpen(false)}
              prompt={exercise.prompt}
              locale={locale}
              onSubmit={async ({
                errorType,
                note,
              }: {
                errorType: ExerciseErrorType;
                note: string;
              }) => {
                let expectedAnswer = "";
                if (
                  exercise.type === "multiple-choice" ||
                  exercise.type === "fill-blank"
                ) {
                  expectedAnswer = exercise.options[exercise.correctIndex] ?? "";
                } else if (exercise.type === "word-bank") {
                  expectedAnswer = exercise.answerTokens.join(" ");
                } else if (exercise.type === "typing") {
                  expectedAnswer = exercise.acceptedAnswers[0] ?? "";
                } else if (exercise.type === "listening") {
                  expectedAnswer =
                    exercise.mode === "choice"
                      ? exercise.options?.[exercise.correctIndex ?? 0] ?? ""
                      : (exercise.acceptedAnswers ?? [exercise.audioText])[0] ??
                        "";
                } else if (exercise.type === "matching") {
                  expectedAnswer = exercise.pairs
                    .map((p) => `${p.quenya} = ${p.pt}`)
                    .join(" · ");
                }

                setExerciseReportState("sending");
                try {
                  const res = await fetch("/api/exercise-report", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      exerciseId: exercise.id,
                      lessonId: lesson.id,
                      mode,
                      prompt: exercise.prompt,
                      expectedAnswer,
                      errorType,
                      note: note || undefined,
                      locale,
                    }),
                  });
                  const data = (await res.json().catch(() => ({}))) as {
                    savedToDb?: boolean;
                  };
                  setExerciseReportState(
                    data.savedToDb === false ? "fallback" : "done"
                  );
                } catch {
                  setExerciseReportState("fallback");
                } finally {
                  setExerciseModalOpen(false);
                }
              }}
            />
          </div>

          {(reportState === "fallback" ||
            exerciseReportState === "fallback") && (
            <a
              href={`https://github.com/diogolabs/neoquenya-app/issues/new?title=${encodeURIComponent(
                exerciseReportState === "fallback"
                  ? `Erro no exercício (${lesson.id}/${exercise.id}): ${exercise.prompt.slice(0, 80)}`
                  : `Áudio faltante: ${
                      lastMissingAudioText ||
                      ("audioText" in exercise && exercise.audioText) ||
                      exercise.id
                    }`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="text-emerald-700 underline hover:text-emerald-900"
            >
              {locale === "en-GB" ? "Open GitHub issue" : "Abrir issue no GitHub"}
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
