import { Exercise, Lesson } from "@/lib/curriculum";

export interface UserStats {
  streak: number;
  lastPracticeDate: string | null; // YYYY-MM-DD (local)
  dailyXp: number;
  dailyGoal: number;
  totalXp: number;
}

export interface SrsRecord {
  exerciseId: string;
  lessonId: string;
  wrongCount: number;
  rightCount: number;
  nextReviewAt: string; // ISO timestamp
  lastSeenAt: string; // ISO timestamp
}

const STATS_KEY = "neoquenya:stats:v1";
const SRS_KEY = "neoquenya:srs:v1";
const DEFAULT_DAILY_GOAL = 30;

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

export function getUserStats(): UserStats {
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();

  const fallback: UserStats = {
    streak: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    totalXp: 0,
  };

  if (typeof window === "undefined") return fallback;

  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return fallback;
    const parsed: UserStats = JSON.parse(raw);

    const isToday = parsed.lastPracticeDate === today;
    const isYesterday = parsed.lastPracticeDate === yesterday;

    return {
      streak: isToday || isYesterday ? parsed.streak || 0 : 0,
      lastPracticeDate: parsed.lastPracticeDate ?? null,
      dailyXp: isToday ? parsed.dailyXp || 0 : 0,
      dailyGoal: parsed.dailyGoal || DEFAULT_DAILY_GOAL,
      totalXp: parsed.totalXp || 0,
    };
  } catch {
    return fallback;
  }
}

export function recordPracticeSession(xpGained: number): UserStats {
  const current = getUserStats();
  const today = getLocalDateKey();
  const yesterday = getYesterdayKey();

  let nextStreak = current.streak;
  if (current.lastPracticeDate === today) {
    nextStreak = Math.max(1, current.streak);
  } else if (current.lastPracticeDate === yesterday) {
    nextStreak = current.streak + 1;
  } else {
    nextStreak = 1;
  }

  const updated: UserStats = {
    streak: nextStreak,
    lastPracticeDate: today,
    dailyXp: current.dailyXp + xpGained,
    dailyGoal: current.dailyGoal,
    totalXp: current.totalXp + xpGained,
  };

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(updated));
  } catch {
    // Ignora erro de localStorage
  }

  return updated;
}

export function getSrsMap(): Record<string, SrsRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(SRS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function recordExerciseResult(
  lessonId: string,
  exerciseId: string,
  isCorrect: boolean
): void {
  if (typeof window === "undefined") return;
  const now = new Date();
  const map = getSrsMap();
  const prev = map[exerciseId];

  let wrongCount = prev?.wrongCount ?? 0;
  let rightCount = prev?.rightCount ?? 0;
  let nextReviewMs = now.getTime();

  if (isCorrect) {
    rightCount += 1;
    // Intervalos espaçados: 1d, 3d, 7d, 14d
    const daysByStreak = [1, 3, 7, 14];
    const step = Math.min(rightCount - 1, daysByStreak.length - 1);
    const days = daysByStreak[Math.max(0, step)];
    nextReviewMs = now.getTime() + days * 24 * 60 * 60 * 1000;
  } else {
    wrongCount += 1;
    // Errou: fica disponível imediatamente para revisão
    nextReviewMs = now.getTime();
  }

  map[exerciseId] = {
    exerciseId,
    lessonId,
    wrongCount,
    rightCount,
    nextReviewAt: new Date(nextReviewMs).toISOString(),
    lastSeenAt: now.toISOString(),
  };

  try {
    localStorage.setItem(SRS_KEY, JSON.stringify(map));
  } catch {
    // Ignora erro de localStorage
  }
}

export function getDueReviewExercises(
  lessons: Lesson[],
  limit = 8
): Exercise[] {
  const map = getSrsMap();
  const nowMs = Date.now();

  const exerciseIndex = new Map<string, Exercise>();
  for (const lesson of lessons) {
    for (const ex of lesson.exercises) {
      exerciseIndex.set(ex.id, ex);
    }
  }

  const dueRecords = Object.values(map)
    .filter((rec) => {
      if (!exerciseIndex.has(rec.exerciseId)) return false;
      const dueAt = new Date(rec.nextReviewAt).getTime();
      return rec.wrongCount > 0 && dueAt <= nowMs;
    })
    .sort((a, b) => {
      if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
      return (
        new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
      );
    });

  return dueRecords
    .slice(0, limit)
    .map((rec) => exerciseIndex.get(rec.exerciseId)!)
    .filter(Boolean);
}

export function buildQuickPracticeExercises(
  lessons: Lesson[],
  count = 6
): Exercise[] {
  const all = lessons.flatMap((l) => l.exercises);
  const shuffled = [...all].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
