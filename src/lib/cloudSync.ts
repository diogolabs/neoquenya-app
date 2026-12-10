import { doc, getDoc, setDoc } from "firebase/firestore";
import { CourseProgressMap } from "@/lib/curriculum";
import { getFirebaseDb } from "@/lib/firebase";
import { SrsRecord, UserStats } from "@/lib/gamification";
import { LEXEME_MEMORY_KEY, LexemeMemoryRecord } from "@/lib/lexemeMemory";
import { updateLeaderboardEntry } from "@/lib/leaderboard";

const PROGRESS_KEY = "neoquenya:progress:v1";
const STATS_KEY = "neoquenya:stats:v1";
const SRS_KEY = "neoquenya:srs:v1";
const FAVORITES_KEY = "neoquenya:favorites:v1";

export const DATA_CHANGED_EVENT = "neoquenya:data-changed";

interface CloudSnapshot {
  progress?: CourseProgressMap;
  stats?: UserStats;
  srs?: Record<string, SrsRecord>;
  lexemeMemory?: Record<string, LexemeMemoryRecord>;
  favorites?: string[];
  updatedAt?: string;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignora erro de escrita no localStorage
  }
}

export function notifyDataChanged(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DATA_CHANGED_EVENT));
}

function readLocalSnapshot(): Required<Omit<CloudSnapshot, "updatedAt">> {
  return {
    progress: safeReadJson<CourseProgressMap>(PROGRESS_KEY, {}),
    stats: safeReadJson<UserStats>(STATS_KEY, {
      streak: 0,
      lastPracticeDate: null,
      dailyXp: 0,
      dailyGoal: 30,
      totalXp: 0,
    }),
    srs: safeReadJson<Record<string, SrsRecord>>(SRS_KEY, {}),
    lexemeMemory: safeReadJson<Record<string, LexemeMemoryRecord>>(
      LEXEME_MEMORY_KEY,
      {}
    ),
    favorites: safeReadJson<string[]>(FAVORITES_KEY, []),
  };
}

function mergeSnapshots(
  local: Required<Omit<CloudSnapshot, "updatedAt">>,
  remote: CloudSnapshot
): Required<Omit<CloudSnapshot, "updatedAt">> {
  // 1. Progresso das lições: mantém concluídas e maior precisão
  const mergedProgress: CourseProgressMap = { ...(remote.progress ?? {}) };
  for (const [lessonId, item] of Object.entries(local.progress)) {
    const prev = mergedProgress[lessonId];
    if (!prev) {
      mergedProgress[lessonId] = item;
    } else {
      mergedProgress[lessonId] = {
        completed: prev.completed || item.completed,
        bestAccuracy: Math.max(prev.bestAccuracy ?? 0, item.bestAccuracy ?? 0),
        xpEarned: Math.max(prev.xpEarned ?? 0, item.xpEarned ?? 0),
        completedAt:
          (item.completedAt ?? "") > (prev.completedAt ?? "")
            ? item.completedAt
            : prev.completedAt,
      };
    }
  }

  // 2. Estatísticas: mantém maior XP total, maior ofensiva e data mais recente
  const rStats = remote.stats;
  const lStats = local.stats;
  const latestDate =
    (lStats.lastPracticeDate ?? "") >= (rStats?.lastPracticeDate ?? "")
      ? lStats.lastPracticeDate
      : rStats?.lastPracticeDate ?? null;

  const mergedStats: UserStats = {
    streak: Math.max(lStats.streak ?? 0, rStats?.streak ?? 0),
    lastPracticeDate: latestDate,
    dailyXp:
      lStats.lastPracticeDate === rStats?.lastPracticeDate
        ? Math.max(lStats.dailyXp ?? 0, rStats?.dailyXp ?? 0)
        : lStats.lastPracticeDate === latestDate
        ? lStats.dailyXp ?? 0
        : rStats?.dailyXp ?? 0,
    dailyGoal: lStats.dailyGoal || rStats?.dailyGoal || 30,
    totalXp: Math.max(lStats.totalXp ?? 0, rStats?.totalXp ?? 0),
  };

  // 3. SRS: mantém registro visto mais recentemente por exercício
  const mergedSrs: Record<string, SrsRecord> = { ...(remote.srs ?? {}) };
  for (const [exId, rec] of Object.entries(local.srs)) {
    const prev = mergedSrs[exId];
    if (!prev || (rec.lastSeenAt ?? "") >= (prev.lastSeenAt ?? "")) {
      mergedSrs[exId] = rec;
    }
  }

  // 3b. Memória granular por lexema/regra: combina contagens máximas e estado mais recente
  const mergedLexemeMemory: Record<string, LexemeMemoryRecord> = {
    ...(remote.lexemeMemory ?? {}),
  };
  for (const [id, rec] of Object.entries(local.lexemeMemory)) {
    const prev = mergedLexemeMemory[id];
    if (!prev) {
      mergedLexemeMemory[id] = rec;
    } else {
      const localIsNewer = (rec.lastSeenAt ?? "") >= (prev.lastSeenAt ?? "");
      const newer = localIsNewer ? rec : prev;
      const older = localIsNewer ? prev : rec;
      mergedLexemeMemory[id] = {
        ...newer,
        rightCount: Math.max(prev.rightCount ?? 0, rec.rightCount ?? 0),
        wrongCount: Math.max(prev.wrongCount ?? 0, rec.wrongCount ?? 0),
        mastery: localIsNewer
          ? newer.mastery
          : Math.max(newer.mastery, older.mastery),
        halfLifeHours: localIsNewer
          ? newer.halfLifeHours
          : Math.max(newer.halfLifeHours, older.halfLifeHours),
      };
    }
  }

  // 4. Favoritos: união sem duplicados
  const mergedFavorites = Array.from(
    new Set([...(remote.favorites ?? []), ...local.favorites])
  );

  return {
    progress: mergedProgress,
    stats: mergedStats,
    srs: mergedSrs,
    lexemeMemory: mergedLexemeMemory,
    favorites: mergedFavorites,
  };
}

export async function syncUserCloudData(
  userOrUid: string | { uid: string; displayName: string | null }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const userObj =
    typeof userOrUid === "string"
      ? { uid: userOrUid, displayName: null }
      : userOrUid;
  const userRef = doc(db, "users", userObj.uid);
  const snap = await getDoc(userRef);
  const local = readLocalSnapshot();

  if (!snap.exists()) {
    await setDoc(userRef, {
      ...local,
      updatedAt: new Date().toISOString(),
    });
    try {
      await updateLeaderboardEntry(userObj, local.stats, local.progress);
    } catch {
      // Ignora se regras públicas ainda não foram publicadas
    }
    return;
  }

  const remote = snap.data() as CloudSnapshot;
  const merged = mergeSnapshots(local, remote);

  safeWriteJson(PROGRESS_KEY, merged.progress);
  safeWriteJson(STATS_KEY, merged.stats);
  safeWriteJson(SRS_KEY, merged.srs);
  safeWriteJson(LEXEME_MEMORY_KEY, merged.lexemeMemory);
  safeWriteJson(FAVORITES_KEY, merged.favorites);

  await setDoc(
    userRef,
    {
      ...merged,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  try {
    await updateLeaderboardEntry(userObj, merged.stats, merged.progress);
  } catch {
    // Ignora se regras públicas ainda não foram publicadas
  }
}

export async function pushLocalStateToCloud(
  userOrUid: string | { uid: string; displayName: string | null }
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const userObj =
    typeof userOrUid === "string"
      ? { uid: userOrUid, displayName: null }
      : userOrUid;
  const local = readLocalSnapshot();
  const userRef = doc(db, "users", userObj.uid);
  await setDoc(
    userRef,
    {
      ...local,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  try {
    await updateLeaderboardEntry(userObj, local.stats, local.progress);
  } catch {
    // Ignora se regras públicas ainda não foram publicadas
  }
}
