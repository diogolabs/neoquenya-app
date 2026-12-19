"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Flame,
  LogIn,
  RefreshCw,
  Share2,
  Shield,
  Trophy,
} from "lucide-react";
import AuthGate from "@/components/AuthGate";
import { useAuth } from "@/components/AuthProvider";
import { useLanguage } from "@/components/LanguageProvider";
import ShareProgressCardModal from "@/components/ShareProgressCardModal";
import { CourseProgressMap } from "@/lib/curriculum";
import {
  Achievement,
  computeAchievements,
  getLeagueInfo,
  getLeagueLabel,
  getUserStats,
  LeagueName,
  UserStats,
} from "@/lib/gamification";
import {
  fetchLeaderboard,
  LEAGUE_TABS,
  LeaderboardEntry,
} from "@/lib/leaderboard";

const PROGRESS_KEY = "neoquenya:progress:v1";
const FAVORITES_KEY = "neoquenya:favorites:v1";

function getPodiumLabel(rank: number, isEn: boolean): string {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  if (isEn) {
    const mod100 = rank % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
    switch (rank % 10) {
      case 1:
        return `${rank}st`;
      case 2:
        return `${rank}nd`;
      case 3:
        return `${rank}rd`;
      default:
        return `${rank}th`;
    }
  }
  return `${rank}º`;
}

export default function RankingPage() {
  const { user, configured, signInWithGoogle, syncNow } = useAuth();
  const { locale, strings } = useLanguage();
  const rk = strings.ranking;
  const isEn = locale === "en-GB";
  const [stats, setStats] = useState<UserStats>({
    streak: 0,
    lastPracticeDate: null,
    dailyXp: 0,
    dailyGoal: 30,
    totalXp: 0,
  });
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [board, setBoard] = useState<LeaderboardEntry[]>([]);
  const [selectedLeague, setSelectedLeague] = useState<LeagueName | "all">(
    "Bronze"
  );
  const [shareOpen, setShareOpen] = useState(false);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  const loadLocalAndBoard = async () => {
    const currentStats = getUserStats();
    setStats(currentStats);
    setSelectedLeague(getLeagueInfo(currentStats.totalXp).name);

    let progress: CourseProgressMap = {};
    let favCount = 0;
    try {
      const rawProg = localStorage.getItem(PROGRESS_KEY);
      if (rawProg) progress = JSON.parse(rawProg);
      const rawFav = localStorage.getItem(FAVORITES_KEY);
      if (rawFav) {
        const arr = JSON.parse(rawFav);
        if (Array.isArray(arr)) favCount = arr.length;
      }
    } catch {
      // Ignora erro de localStorage
    }

    setAchievements(
      computeAchievements({
        stats: currentStats,
        progress,
        favoritesCount: favCount,
        locale,
      })
    );

    if (!configured) {
      setLoadingBoard(false);
      return;
    }

    setLoadingBoard(true);
    setBoardError(null);
    try {
      const entries = await fetchLeaderboard(100);
      setBoard(entries);
    } catch {
      setBoardError("loadError");
    } finally {
      setLoadingBoard(false);
    }
  };

  useEffect(() => {
    loadLocalAndBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, user, locale]);

  const league = getLeagueInfo(stats.totalXp);
  const leagueDisplayName = getLeagueLabel(league.name, locale);
  const nextLeagueDisplayName = league.nextLeague
    ? getLeagueLabel(league.nextLeague, locale)
    : null;
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const filteredBoard =
    selectedLeague === "all"
      ? board.slice(0, 25)
      : board.filter((entry) => entry.league === selectedLeague);
  const selectedRange =
    LEAGUE_TABS.find((t) => t.name === selectedLeague)?.range ?? "Top 25";
  const selectedLeagueDisplay =
    selectedLeague === "all"
      ? rk.globalTab
      : getLeagueLabel(selectedLeague, locale);

  return (
    <AuthGate title="Ranking e Conquistas" titleEn="Leaderboard & Achievements">
    <div className="space-y-8">
      {/* Liga Atual */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-800">
              <Shield className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                {rk.currentLeagueLabel}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-2xl font-bold text-emerald-950">
                {isEn
                  ? `${leagueDisplayName} League`
                  : `${rk.leaguePrefix} ${leagueDisplayName}`}
              </h1>
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-bold ${league.badgeColor}`}
              >
                {stats.totalXp} XP
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {nextLeagueDisplayName
                ? isEn
                  ? `${rk.xpMissingPrefix} ${Math.max(
                      0,
                      (league.nextMinXp ?? 0) - stats.totalXp
                    )} ${rk.xpMissingMid} ${nextLeagueDisplayName} League.`
                  : `${rk.xpMissingPrefix} ${Math.max(
                      0,
                      (league.nextMinXp ?? 0) - stats.totalXp
                    )} ${rk.xpMissingMid} ${nextLeagueDisplayName}.`
                : rk.maxLeagueReached}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{rk.shareCard}</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={async () => {
                  await syncNow();
                  await loadLocalAndBoard();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{rk.refresh}</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${league.progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-medium text-slate-500">
            <span>
              {isEn
                ? `${leagueDisplayName} League`
                : `${rk.leaguePrefix} ${leagueDisplayName}`}
            </span>
            <span>
              {nextLeagueDisplayName
                ? `${rk.nextPrefix} ${nextLeagueDisplayName} (${league.nextMinXp} XP)`
                : rk.maxReached}
            </span>
          </div>
        </div>
      </section>

      {/* Ranking por Liga */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2 text-emerald-950">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h2 className="text-lg font-bold">
              {selectedLeague === "all"
                ? rk.globalLeaderboard
                : isEn
                ? `${rk.leagueLeaderboard} ${selectedLeagueDisplay} League`
                : `${rk.leagueLeaderboard} ${selectedLeagueDisplay}`}
            </h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
              {selectedRange}
            </span>
          </div>

          {!user && configured && (
            <button
              type="button"
              onClick={() => signInWithGoogle()}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{rk.signInToJoin}</span>
            </button>
          )}
        </div>

        {/* Abas das Ligas */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {LEAGUE_TABS.map((tab) => {
            const count = board.filter((e) => e.league === tab.name).length;
            const active = selectedLeague === tab.name;
            const isMyLeague = league.name === tab.name;
            return (
              <button
                key={tab.name}
                type="button"
                onClick={() => setSelectedLeague(tab.name)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${
                  active
                    ? "border-[#10261e] bg-[#10261e] text-amber-200 shadow-sm"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{getLeagueLabel(tab.name, locale)}</span>
                {isMyLeague && (
                  <span
                    title={rk.yourLeagueTitle}
                    className="h-1.5 w-1.5 rounded-full bg-amber-400"
                  />
                )}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-white/15 text-amber-100"
                      : "bg-white text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSelectedLeague("all")}
            className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${
              selectedLeague === "all"
                ? "border-[#10261e] bg-[#10261e] text-amber-200 shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>{rk.globalTab}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                selectedLeague === "all"
                  ? "bg-white/15 text-amber-100"
                  : "bg-white text-slate-500"
              }`}
            >
              {board.length}
            </span>
          </button>
        </div>

        {!configured ? (
          <p className="text-sm text-slate-600">{rk.configureFirebase}</p>
        ) : loadingBoard ? (
          <p className="text-sm text-slate-500 py-4">{rk.loading}</p>
        ) : boardError ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            {rk.loadError}
          </div>
        ) : filteredBoard.length === 0 ? (
          <p className="text-sm text-slate-600 py-4">
            {selectedLeague === "all"
              ? rk.emptyGlobal
              : isEn
              ? `${rk.emptyLeaguePrefix} ${selectedLeagueDisplay} League yet. ${rk.emptyLeagueSuffix}`
              : `${rk.emptyLeaguePrefix} ${selectedLeagueDisplay}. ${rk.emptyLeagueSuffix}`}
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredBoard.map((entry, idx) => {
              const rank = idx + 1;
              const isMe = user?.uid === entry.uid;
              const entryLeagueLabel = getLeagueLabel(entry.league, locale);
              return (
                <div
                  key={entry.uid}
                  className={`flex items-center justify-between gap-3 py-3 px-3 rounded-xl ${
                    isMe ? "bg-emerald-50/80 border border-emerald-200" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 text-center text-sm font-bold text-slate-700 shrink-0">
                      {getPodiumLabel(rank, isEn)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-emerald-950">
                        {entry.displayName} {isMe ? rk.youTag : ""}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {isEn
                          ? `${entryLeagueLabel} League · ${entry.completedLessons} ${entry.completedLessons === 1 ? rk.lessonSg : rk.lessonPl}`
                          : `${rk.leaguePrefix} ${entryLeagueLabel} · ${entry.completedLessons} ${entry.completedLessons === 1 ? rk.lessonSg : rk.lessonPl}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-700 border border-orange-200">
                      <Flame className="h-3 w-3" />
                      {entry.streak}d
                    </span>
                    <span className="min-w-[64px] text-right text-sm font-bold text-emerald-900">
                      {entry.totalXp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Conquistas */}
      <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-950">
            <Award className="h-5 w-5 text-emerald-700" />
            <h2 className="text-lg font-bold">{rk.achievementsTitle}</h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {unlockedCount}/{achievements.length} {rk.unlockedLabel}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-xl border p-4 flex items-start gap-3 transition ${
                ach.unlocked
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/60 opacity-60 grayscale"
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white border border-slate-200 text-lg shadow-xs">
                {ach.icon}
              </span>
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  {ach.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  {ach.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ShareProgressCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        displayName={user?.displayName || rk.defaultLearnerName}
        stats={stats}
      />
    </div>
    </AuthGate>
  );
}
