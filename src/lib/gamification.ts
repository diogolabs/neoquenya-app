import type { Locale } from "@/lib/i18n";
import { CourseProgressMap, Exercise, Lesson } from "@/lib/curriculum";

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

/** Retorna o timestamp ISO da próxima revisão SRS futura para exercícios errados. */
export function getNextSrsReviewAt(
  lessons: Lesson[],
  nowMs = Date.now()
): string | null {
  const map = getSrsMap();
  const validExerciseIds = new Set<string>();
  for (const lesson of lessons) {
    for (const ex of lesson.exercises) {
      validExerciseIds.add(ex.id);
    }
  }

  let earliestMs = Infinity;
  let earliestIso: string | null = null;

  for (const rec of Object.values(map)) {
    if (!validExerciseIds.has(rec.exerciseId) || rec.wrongCount <= 0) continue;
    const dueMs = new Date(rec.nextReviewAt).getTime();
    if (Number.isFinite(dueMs) && dueMs > nowMs && dueMs < earliestMs) {
      earliestMs = dueMs;
      earliestIso = rec.nextReviewAt;
    }
  }

  return earliestIso;
}

export function buildQuickPracticeExercises(
  lessons: Lesson[],
  count = 6
): Exercise[] {
  const all = lessons.flatMap((l) => l.exercises);
  const shuffled = [...all].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export type LeagueName = "Bronze" | "Prata" | "Ouro" | "Mithril" | "Valinor";

const LEAGUE_LABELS_EN: Record<LeagueName, string> = {
  Bronze: "Bronze",
  Prata: "Silver",
  Ouro: "Gold",
  Mithril: "Mithril",
  Valinor: "Valinor",
};

export function getLeagueLabel(
  name: LeagueName,
  locale: Locale = "pt-BR"
): string {
  return locale === "en-GB" ? LEAGUE_LABELS_EN[name] : name;
}

export interface LeagueInfo {
  name: LeagueName;
  minXp: number;
  badgeColor: string;
  nextLeague: LeagueName | null;
  nextMinXp: number | null;
  progressPct: number;
}

const LEAGUES: { name: LeagueName; minXp: number; badgeColor: string }[] = [
  { name: "Bronze", minXp: 0, badgeColor: "bg-amber-100 text-amber-800 border-amber-300" },
  { name: "Prata", minXp: 50, badgeColor: "bg-slate-100 text-slate-700 border-slate-300" },
  { name: "Ouro", minXp: 150, badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  { name: "Mithril", minXp: 300, badgeColor: "bg-cyan-100 text-cyan-800 border-cyan-300" },
  { name: "Valinor", minXp: 500, badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300" },
];

export function getLeagueInfo(totalXp: number): LeagueInfo {
  let currentIdx = 0;
  for (let i = LEAGUES.length - 1; i >= 0; i--) {
    if (totalXp >= LEAGUES[i].minXp) {
      currentIdx = i;
      break;
    }
  }
  const current = LEAGUES[currentIdx];
  const next = LEAGUES[currentIdx + 1] ?? null;

  let progressPct = 100;
  if (next) {
    const span = next.minXp - current.minXp;
    const gained = totalXp - current.minXp;
    progressPct = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  }

  return {
    name: current.name,
    minXp: current.minXp,
    badgeColor: current.badgeColor,
    nextLeague: next ? next.name : null,
    nextMinXp: next ? next.minXp : null,
    progressPct,
  };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export function computeAchievements(params: {
  stats: UserStats;
  progress: CourseProgressMap;
  favoritesCount: number;
  locale?: Locale;
}): Achievement[] {
  const isEn = params.locale === "en-GB";
  const completedLessons = Object.values(params.progress).filter(
    (p) => p.completed
  );
  const hasPerfect = completedLessons.some((p) => p.bestAccuracy === 100);

  return [
    {
      id: "primeira-estrela",
      title: isEn ? "First Star" : "Primeira Estrela",
      description: isEn
        ? "Complete your first Neo-Quenya lesson."
        : "Conclua sua primeira lição de Neo-Quenya.",
      icon: "✦",
      unlocked: completedLessons.length >= 1,
    },
    {
      id: "perfeccionista",
      title: isEn ? "Perfectionist" : "Perfeccionista",
      description: isEn
        ? "Finish a lesson with 100% accuracy."
        : "Finalize uma lição com 100% de precisão.",
      icon: "🎯",
      unlocked: hasPerfect,
    },
    {
      id: "chama-viva",
      title: isEn ? "Living Flame" : "Chama Viva",
      description: isEn
        ? "Reach a 3-day practice streak."
        : "Alcance 3 dias seguidos de ofensiva (streak).",
      icon: "🔥",
      unlocked: params.stats.streak >= 3,
    },
    {
      id: "estudante-dedicado",
      title: isEn ? "Dedicated Learner" : "Estudante Dedicado",
      description: isEn
        ? "Complete at least 6 course lessons."
        : "Conclua pelo menos 6 lições do curso.",
      icon: "📚",
      unlocked: completedLessons.length >= 6,
    },
    {
      id: "mestre-bloco-3",
      title: isEn ? "Intermediate Guardian" : "Guardião Intermediário",
      description: isEn
        ? "Complete the Block 3 Review (Units 7 to 9)."
        : "Conclua a Revisão do Bloco 3 (Unidades 7 a 9).",
      icon: "⚔️",
      unlocked: Boolean(params.progress["revisao-bloco-3"]?.completed),
    },
    {
      id: "mestre-bloco-4",
      title: isEn ? "Sage of Valinor" : "Sábio de Valinor",
      description: isEn
        ? "Complete the Block 4 Review (Units 10 to 12) and master the course."
        : "Conclua a Revisão do Bloco 4 (Unidades 10 a 12) e domine o curso.",
      icon: "🌟",
      unlocked: Boolean(params.progress["revisao-bloco-4"]?.completed),
    },
    {
      id: "colecionador",
      title: isEn ? "Word Collector" : "Colecionador de Palavras",
      description: isEn
        ? "Favourite at least 5 words in the dictionary."
        : "Favorite pelo menos 5 palavras no dicionário.",
      icon: "⭐",
      unlocked: params.favoritesCount >= 5,
    },
    {
      id: "centuriao-xp",
      title: isEn ? "XP Centurion" : "Centurião de XP",
      description: isEn
        ? "Earn 100 XP or more in total."
        : "Acumule 100 XP ou mais no total.",
      icon: "🏅",
      unlocked: params.stats.totalXp >= 100,
    },
    {
      id: "mestre-valinor",
      title: isEn ? "Master of Valinor" : "Mestre de Valinor",
      description: isEn
        ? "Reach the Valinor league (500 XP)."
        : "Alcance a liga Valinor (500 XP).",
      icon: "👑",
      unlocked: params.stats.totalXp >= 500,
    },
  ];
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextLevelXp: number | null;
  progressPct: number;
}

const LEVELS: { level: number; title: string; titleEn: string; minXp: number }[] = [
  { level: 1, title: "Aprendiz de Valfenda", titleEn: "Apprentice of Rivendell", minXp: 0 },
  { level: 2, title: "Viajante das Estrelas", titleEn: "Star Traveller", minXp: 50 },
  { level: 3, title: "Escriba Noldorin", titleEn: "Noldorin Scribe", minXp: 120 },
  { level: 4, title: "Guardião do Léxico", titleEn: "Keeper of the Lexicon", minXp: 220 },
  { level: 5, title: "Sábio de Tirion", titleEn: "Sage of Tirion", minXp: 350 },
  { level: 6, title: "Mestre de Valinor", titleEn: "Master of Valinor", minXp: 520 },
  { level: 7, title: "Erudito de Eldamar", titleEn: "Scholar of Eldamar", minXp: 720 },
  { level: 8, title: "Guardião de Valinor", titleEn: "Guardian of Valinor", minXp: 950 },
  { level: 9, title: "Mestre de Tirion", titleEn: "Master of Tirion", minXp: 1200 },
  { level: 10, title: "Lenda de Valinor", titleEn: "Legend of Valinor", minXp: 1500 },
];

export function getLevelInfo(
  totalXp: number,
  locale: Locale = "pt-BR"
): LevelInfo {
  let idx = 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalXp >= LEVELS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;

  let progressPct = 100;
  if (next) {
    const span = next.minXp - current.minXp;
    const gained = totalXp - current.minXp;
    progressPct = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  }

  return {
    level: current.level,
    title: locale === "en-GB" ? current.titleEn : current.title,
    minXp: current.minXp,
    nextLevelXp: next ? next.minXp : null,
    progressPct,
  };
}
