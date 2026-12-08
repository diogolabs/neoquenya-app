import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { CourseProgressMap } from "@/lib/curriculum";
import { getFirebaseDb } from "@/lib/firebase";
import { getLeagueInfo, LeagueName, UserStats } from "@/lib/gamification";

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  totalXp: number;
  streak: number;
  completedLessons: number;
  league: LeagueName;
  updatedAt: string;
}

export async function updateLeaderboardEntry(
  user: { uid: string; displayName: string | null },
  stats: UserStats,
  progress: CourseProgressMap
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) return;

  const completedLessons = Object.values(progress).filter(
    (p) => p.completed
  ).length;
  const totalXp = Math.max(
    stats.totalXp ?? 0,
    Object.values(progress).reduce(
      (sum, item) => sum + (item.completed ? item.xpEarned : 0),
      0
    )
  );
  const league = getLeagueInfo(totalXp).name;
  const displayName = user.displayName?.trim() || "Estudante Élfo";

  await setDoc(
    doc(db, "leaderboard", user.uid),
    {
      uid: user.uid,
      displayName,
      totalXp,
      streak: stats.streak ?? 0,
      completedLessons,
      league,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function fetchLeaderboard(topN = 25): Promise<LeaderboardEntry[]> {
  const db = getFirebaseDb();
  if (!db) return [];

  const q = query(
    collection(db, "leaderboard"),
    orderBy("totalXp", "desc"),
    limit(topN)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as LeaderboardEntry);
}
