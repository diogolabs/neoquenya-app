"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { speakQuenya } from "@/lib/audio";
import {
  CourseProgressMap,
  isAnswerMatch,
  Lesson,
  MatchingExercise,
} from "@/lib/curriculum";
import {
  formatSpeechPt,
  getEldamoUrl,
  LexiconEntry,
  normalizeForSearch,
} from "@/lib/lexicon";
import {
  recordExerciseResult,
  recordPracticeSession,
} from "@/lib/gamification";
import { notifyDataChanged } from "@/lib/cloudSync";

const PROGRESS_KEY = "neoquenya:progress:v1";

function findBestLexiconMatch(
  entries: LexiconEntry[],
  wordQuery: string
): LexiconEntry | null {
  const norm = normalizeForSearch(wordQuery);
  const candidates = entries.filter(
    (e) => normalizeForSearch(e.word) === norm
  );
  if (candidates.length === 0) {
    return (
      entries.find((e) => normalizeForSearch(e.word).startsWith(norm)) ?? null
    );
  }
  candidates.sort((a, b) => {
    const depA = a.deprecated ? 1 : 0;
    const depB = b.deprecated ? 1 : 0;
    if (depA !== depB) return depA - depB;
    if (a.lang !== b.lang) return a.lang === "q" ? -1 : 1;
    return 0;
  });
  return candidates[0];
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
  const [lexicon, setLexicon] = useState<LexiconEntry[]>([]);
  const [dictEntry, setDictEntry] = useState<LexiconEntry | null>(null);
  const [dictQueryNotFound, setDictQueryNotFound] = useState<string | null>(
    null
  );

  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState(false);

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

  const exercise = lesson.exercises[index];

  useEffect(() => {
    let active = true;
    fetch("/data/lexicon.json")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: LexiconEntry[]) => {
        if (active) setLexicon(data);
      })
      .catch(() => {
        // Falha silenciosa se offline sem cache
      });
    return () => {
      active = false;
    };
  }, []);

  // Embaralha a coluna direita do pareamento de forma determinística por exercício
  const shuffledRightPairs = useMemo(() => {
    if (exercise?.type !== "matching") return [];
    const items = [...exercise.pairs];
    return items.sort((a, b) => a.pt.localeCompare(b.pt));
  }, [exercise]);

  const resetExerciseState = () => {
    setSelectedChoice(null);
    setBankSelection([]);
    setTypedAnswer("");
    setSelectedLeft(null);
    setMatchedLefts(new Set());
    setMatchErrorPair(null);
    setChecked(null);
  };

  const openDictionaryWord = (word: string) => {
    const found = findBestLexiconMatch(lexicon, word);
    if (found) {
      setDictQueryNotFound(null);
      setDictEntry(found);
    } else {
      setDictEntry(null);
      setDictQueryNotFound(word);
    }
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
      const userTokens = bankSelection.map((i) => exercise.bank[i]);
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
    if (index + 1 < lesson.exercises.length) {
      setIndex((i) => i + 1);
      resetExerciseState();
    } else {
      const accuracy = Math.round(
        (correctCount / lesson.exercises.length) * 100
      );
      const perfectBonus = accuracy === 100 ? 5 : 0;
      const earnedXp = lesson.xpReward + perfectBonus;
      recordPracticeSession(earnedXp);
      if (mode === "lesson") {
        try {
          const raw = localStorage.getItem(PROGRESS_KEY);
          const progress: CourseProgressMap = raw ? JSON.parse(raw) : {};
          const prev = progress[lesson.id];
          progress[lesson.id] = {
            completed: true,
            bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
            xpEarned: Math.max(prev?.xpEarned ?? 0, earnedXp),
            completedAt: new Date().toISOString(),
          };
          localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
        } catch {
          // Ignora erro de escrita no localStorage
        }
      }
      setFinished(true);
      notifyDataChanged();
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setCorrectCount(0);
    setCombo(0);
    setFinished(false);
    resetExerciseState();
  };

  if (finished) {
    const accuracy = Math.round((correctCount / lesson.exercises.length) * 100);
    const perfectBonus = accuracy === 100 ? 5 : 0;
    const earnedXp = lesson.xpReward + perfectBonus;
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Trophy className="h-8 w-8" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-emerald-950">
            Lição concluída!
          </h1>
          <p className="mt-1 text-sm text-slate-600">{lesson.title}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              XP ganho
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">
              +{earnedXp} XP
            </p>
            {perfectBonus > 0 && (
              <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                Inclui +{perfectBonus} XP Bônus Perfeito!
              </p>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Precisão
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
            <span>Refazer lição</span>
          </button>
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <span>Voltar à Revisão</span>
            </button>
          ) : (
            <Link
              href="/curso"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <span>Voltar ao Curso</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  const progressPct = Math.round(
    ((index + (checked ? 1 : 0)) / lesson.exercises.length) * 100
  );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Barra superior da lição */}
      <div className="flex items-center gap-3">
        {onExit ? (
          <button
            type="button"
            onClick={onExit}
            aria-label="Sair da sessão"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <Link
            href="/curso"
            aria-label="Sair da lição"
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
          {index + 1}/{lesson.exercises.length}
        </span>
        {combo >= 2 && (
          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800 border border-orange-200">
            🔥 {combo} seguidas!
          </span>
        )}
      </div>

      {/* Card do exercício */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-7 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
            {lesson.title}
          </span>
          {exercise.lookupWords && exercise.lookupWords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                Dicionário:
              </span>
              {exercise.lookupWords.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => openDictionaryWord(w)}
                  className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-2 py-0.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition"
                >
                  {w}
                </button>
              ))}
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold text-emerald-950">
          {exercise.prompt}
        </h2>

        {/* Múltipla escolha */}
        {exercise.type === "multiple-choice" && (
          <div className="grid gap-2.5">
            {exercise.options.map((opt, idx) => {
              const isSelected = selectedChoice === idx;
              const isRight = checked && idx === exercise.correctIndex;
              const isWrong = checked && isSelected && !isRight;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(checked)}
                  onClick={() => setSelectedChoice(idx)}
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
                    {idx + 1}
                  </span>
                  {opt}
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
                  Toque nas palavras abaixo para montar a frase...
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
                    {exercise.bank[bankIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {exercise.bank.map((token, idx) => {
                const used = bankSelection.includes(idx);
                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    disabled={used || Boolean(checked)}
                    onClick={() =>
                      setBankSelection((prev) => [...prev, idx])
                    }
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
              {exercise.pairs.map((pair) => {
                const isMatched = matchedLefts.has(pair.quenya);
                const isSel = selectedLeft === pair.quenya;
                const isErr = matchErrorPair?.[0] === pair.quenya;
                return (
                  <button
                    key={pair.quenya}
                    type="button"
                    disabled={isMatched || Boolean(checked)}
                    onClick={() => setSelectedLeft(pair.quenya)}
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
              placeholder={exercise.placeholder ?? "Digite sua resposta..."}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <p className="text-xs text-slate-500">
              Dica: acentos e tremas (como <code>á</code>, <code>ë</code>) são
              opcionais na digitação.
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
              {exercise.options.map((opt, idx) => {
                const isSelected = selectedChoice === idx;
                const isRight = checked && idx === exercise.correctIndex;
                const isWrong = checked && isSelected && !isRight;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(checked)}
                    onClick={() => setSelectedChoice(idx)}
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
                    {opt}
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
                <span>Ouvir em Quenya</span>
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
                <span>🐢 Devagar</span>
              </button>
            </div>

            {exercise.mode === "choice" && exercise.options ? (
              <div className="grid gap-2.5">
                {exercise.options.map((opt, idx) => {
                  const isSelected = selectedChoice === idx;
                  const isRight = checked && idx === exercise.correctIndex;
                  const isWrong = checked && isSelected && !isRight;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(checked)}
                      onClick={() => setSelectedChoice(idx)}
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
                        {idx + 1}
                      </span>
                      {opt}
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
                placeholder={exercise.placeholder ?? "Digite o que você ouviu..."}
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
                Verificar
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
                    ? "Correto!"
                    : `Resposta esperada: ${checked.expectedText}`}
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
                {index + 1 < lesson.exercises.length
                  ? "Continuar"
                  : "Finalizar lição"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Modal rápido do Dicionário */}
      {(dictEntry || dictQueryNotFound) && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => {
            setDictEntry(null);
            setDictQueryNotFound(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-emerald-950">
                  {dictEntry ? dictEntry.word : dictQueryNotFound}
                </h3>
                {dictEntry && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        dictEntry.lang === "q"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-indigo-100 text-indigo-800"
                      }`}
                    >
                      {dictEntry.lang === "q"
                        ? "Q. Atestada"
                        : "ᴺQ. Neo-Quenya"}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {formatSpeechPt(dictEntry.speech)}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setDictEntry(null);
                  setDictQueryNotFound(null);
                }}
                aria-label="Fechar consulta"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {dictEntry ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Significado (Eldamo)
                  </p>
                  <p className="mt-0.5 font-medium text-slate-900">
                    “{dictEntry.gloss}”
                  </p>
                </div>
                {dictEntry.stem && (
                  <p className="text-xs text-slate-600">
                    Radical: <strong>{dictEntry.stem}</strong>
                  </p>
                )}
                {dictEntry.notes && (
                  <p className="text-xs leading-relaxed text-slate-600">
                    {dictEntry.notes}
                  </p>
                )}
                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => speakQuenya(dictEntry.word)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-emerald-700" />
                    <span>Ouvir</span>
                  </button>
                  <a
                    href={getEldamoUrl(dictEntry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Ver no Eldamo</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                Verbete não encontrado no cache local. Tente buscar diretamente
                na aba Dicionário.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
