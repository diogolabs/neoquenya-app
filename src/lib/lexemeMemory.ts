export interface LexemeMemoryRecord {
  id: string;
  kind: "lexeme" | "rule";
  rightCount: number;
  wrongCount: number;
  streak: number;
  /** Domínio de 0 (novo/fraco) a 5 (dominado). */
  mastery: number;
  /** Meia-vida estimada da memória em horas (estilo HLR). */
  halfLifeHours: number;
  lastSeenAt: string; // ISO timestamp
  nextReviewAt: string; // ISO timestamp
}

export interface MemorySummary {
  totalTracked: number;
  mastered: number;
  weak: number;
  dueForReview: number;
  dueLexemes: number;
  dueRules: number;
}

export const LEXEME_MEMORY_KEY = "neoquenya:lexeme-memory:v1";

const MIN_HALF_LIFE_HOURS = 6;
const MAX_HALF_LIFE_HOURS = 24 * 30;
const DEFAULT_HALF_LIFE_HOURS = 12;

export function getLexemeMemoryMap(): Record<string, LexemeMemoryRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LEXEME_MEMORY_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LexemeMemoryRecord>) : {};
  } catch {
    return {};
  }
}

export function getLexemeMastery(
  id: string,
  map?: Record<string, LexemeMemoryRecord>
): number {
  const source = map ?? getLexemeMemoryMap();
  return source[id]?.mastery ?? 0;
}

/**
 * Calcula a probabilidade estimada de lembrança (0..1) usando decaimento exponencial
 * baseado na meia-vida do item: P = 2^(-t / h).
 */
export function computeRecallProbability(
  record: LexemeMemoryRecord,
  nowMs = Date.now()
): number {
  const lastMs = new Date(record.lastSeenAt).getTime();
  if (!Number.isFinite(lastMs)) return 0.5;
  const elapsedHours = Math.max(0, (nowMs - lastMs) / (1000 * 60 * 60));
  const halfLife = Math.max(1, record.halfLifeHours || DEFAULT_HALF_LIFE_HOURS);
  return Math.pow(2, -elapsedHours / halfLife);
}

/** Atualiza um único registro de memória (função pura para facilitar testes). */
export function updateMemoryRecord(
  prev: LexemeMemoryRecord | undefined,
  id: string,
  kind: "lexeme" | "rule",
  isCorrect: boolean,
  now = new Date()
): LexemeMemoryRecord {
  const nowIso = now.toISOString();
  const base: LexemeMemoryRecord = prev ?? {
    id,
    kind,
    rightCount: 0,
    wrongCount: 0,
    streak: 0,
    mastery: 0,
    halfLifeHours: DEFAULT_HALF_LIFE_HOURS,
    lastSeenAt: nowIso,
    nextReviewAt: nowIso,
  };

  let nextStreak: number;
  let nextMastery: number;
  let nextHalfLife: number;

  if (isCorrect) {
    nextStreak = base.streak + 1;
    const step = nextStreak >= 2 ? 1 : 0.5;
    nextMastery = Math.min(5, Math.round((base.mastery + step) * 2) / 2);
    nextHalfLife = Math.min(
      MAX_HALF_LIFE_HOURS,
      Math.max(DEFAULT_HALF_LIFE_HOURS, base.halfLifeHours * 2)
    );
  } else {
    nextStreak = 0;
    nextMastery = Math.max(0, Math.round((base.mastery - 1) * 2) / 2);
    nextHalfLife = Math.max(MIN_HALF_LIFE_HOURS, base.halfLifeHours * 0.5);
  }

  const nextReviewDate = new Date(
    now.getTime() + nextHalfLife * 60 * 60 * 1000
  );

  return {
    id,
    kind,
    rightCount: base.rightCount + (isCorrect ? 1 : 0),
    wrongCount: base.wrongCount + (isCorrect ? 0 : 1),
    streak: nextStreak,
    mastery: nextMastery,
    halfLifeHours: nextHalfLife,
    lastSeenAt: nowIso,
    nextReviewAt: nextReviewDate.toISOString(),
  };
}

/**
 * Registra o resultado de uma tentativa para todos os lexemas e regras envolvidos no exercício.
 */
export function recordLexemeAttempt(
  targets: { lexemeIds?: string[]; grammarRules?: string[] },
  isCorrect: boolean
): void {
  if (typeof window === "undefined") return;
  const lexemeIds = targets.lexemeIds ?? [];
  const grammarRules = targets.grammarRules ?? [];
  if (lexemeIds.length === 0 && grammarRules.length === 0) return;

  const map = getLexemeMemoryMap();
  const now = new Date();

  for (const id of lexemeIds) {
    if (!id) continue;
    map[id] = updateMemoryRecord(map[id], id, "lexeme", isCorrect, now);
  }

  for (const ruleId of grammarRules) {
    if (!ruleId) continue;
    map[ruleId] = updateMemoryRecord(map[ruleId], ruleId, "rule", isCorrect, now);
  }

  try {
    localStorage.setItem(LEXEME_MEMORY_KEY, JSON.stringify(map));
  } catch {
    // Ignora erro de localStorage
  }
}

/** Retorna os itens mais fracos ou com menor probabilidade de lembrança. */
export function getWeakLexemes(
  limit = 12,
  map?: Record<string, LexemeMemoryRecord>,
  nowMs = Date.now()
): LexemeMemoryRecord[] {
  const source = map ?? getLexemeMemoryMap();
  return Object.values(source)
    .sort((a, b) => {
      const scoreA = a.mastery * 0.3 + computeRecallProbability(a, nowMs) - a.wrongCount * 0.1;
      const scoreB = b.mastery * 0.3 + computeRecallProbability(b, nowMs) - b.wrongCount * 0.1;
      return scoreA - scoreB;
    })
    .slice(0, limit);
}

/** Retorna os registros vencidos para revisão ordenados pela menor probabilidade de lembrança. */
export function getDueMemoryRecords(
  map?: Record<string, LexemeMemoryRecord>,
  nowMs = Date.now()
): LexemeMemoryRecord[] {
  const source = map ?? getLexemeMemoryMap();
  return Object.values(source)
    .filter((r) => {
      const nextMs = new Date(r.nextReviewAt).getTime();
      return Number.isFinite(nextMs) ? nextMs <= nowMs : true;
    })
    .sort((a, b) => {
      const probDiff =
        computeRecallProbability(a, nowMs) - computeRecallProbability(b, nowMs);
      if (Math.abs(probDiff) > 0.01) return probDiff;
      return (
        new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime()
      );
    });
}

/** Retorna o timestamp ISO da próxima revisão futura agendada na memória granular. */
export function getNextScheduledReviewAt(
  map?: Record<string, LexemeMemoryRecord>,
  nowMs = Date.now()
): string | null {
  const source = map ?? getLexemeMemoryMap();
  let earliestMs = Infinity;
  let earliestIso: string | null = null;

  for (const r of Object.values(source)) {
    const nextMs = new Date(r.nextReviewAt).getTime();
    if (Number.isFinite(nextMs) && nextMs > nowMs && nextMs < earliestMs) {
      earliestMs = nextMs;
      earliestIso = r.nextReviewAt;
    }
  }

  return earliestIso;
}

/** Resumo consolidado da memória granular do usuário. */
export function getMemorySummary(
  map?: Record<string, LexemeMemoryRecord>,
  nowMs = Date.now()
): MemorySummary {
  const source = map ?? getLexemeMemoryMap();
  const records = Object.values(source);
  const mastered = records.filter((r) => r.mastery >= 4).length;
  const weak = records.filter((r) => r.mastery < 2 || r.wrongCount > r.rightCount).length;
  const dueRecords = getDueMemoryRecords(source, nowMs);
  const dueLexemes = dueRecords.filter((r) => r.kind === "lexeme").length;
  const dueRules = dueRecords.filter((r) => r.kind === "rule").length;

  return {
    totalTracked: records.length,
    mastered,
    weak,
    dueForReview: dueLexemes + dueRules,
    dueLexemes,
    dueRules,
  };
}
