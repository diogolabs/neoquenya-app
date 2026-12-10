import { normalizeForSearch } from "@/lib/lexicon";

export type ExerciseType =
  | "multiple-choice"
  | "word-bank"
  | "matching"
  | "typing"
  | "listening"
  | "fill-blank";

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  prompt: string;
  explanation: string;
  /** Palavras em Quenya/Neo-Quenya clicáveis para consulta rápida no dicionário. */
  lookupWords?: string[];
  /** Identificadores de lexemas praticados neste exercício (para memória granular). */
  lexemeIds?: string[];
  /** Identificadores de regras gramaticais praticadas neste exercício. */
  grammarRules?: string[];
  /** Indica se o exercício foi gerado dinamicamente para a sessão. */
  isDynamic?: boolean;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: "multiple-choice";
  options: string[];
  correctIndex: number;
}

export interface WordBankExercise extends BaseExercise {
  type: "word-bank";
  /** Tokens disponíveis no banco de palavras (incluindo eventuais distratores). */
  bank: string[];
  /** Resposta esperada na ordem correta. */
  answerTokens: string[];
}

export interface MatchingPair {
  quenya: string;
  pt: string;
}

export interface MatchingExercise extends BaseExercise {
  type: "matching";
  pairs: MatchingPair[];
}

export interface TypingExercise extends BaseExercise {
  type: "typing";
  /** Respostas aceitas (a primeira é exibida como forma canônica com diacríticos). */
  acceptedAnswers: string[];
  placeholder?: string;
}

export interface ListeningExercise extends BaseExercise {
  type: "listening";
  audioText: string;
  audioFile?: string;
  mode: "choice" | "typing";
  options?: string[];
  correctIndex?: number;
  acceptedAnswers?: string[];
  placeholder?: string;
}

export interface FillBlankExercise extends BaseExercise {
  type: "fill-blank";
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctIndex: number;
}

export type Exercise =
  | MultipleChoiceExercise
  | WordBankExercise
  | MatchingExercise
  | TypingExercise
  | ListeningExercise
  | FillBlankExercise;

export interface GrammarNote {
  heading: string;
  body: string;
  examples: string[];
}

export interface Unit {
  id: number;
  title: string;
  subtitle: string;
  grammarNotes: GrammarNote[];
}

export interface Lesson {
  id: string;
  unit: number;
  order: number;
  title: string;
  description: string;
  grammarTip: string;
  xpReward: number;
  isBlockReview?: boolean;
  minLevel?: number;
  exercises: Exercise[];
}

export interface LessonProgress {
  completed: boolean;
  bestAccuracy: number;
  xpEarned: number;
  completedAt: string;
}

export type CourseProgressMap = Record<string, LessonProgress>;

function cleanAnswer(text: string): string {
  return normalizeForSearch(text)
    .replace(/[.,!?;:"'()¡¿]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isAnswerMatch(input: string, acceptedAnswers: string[]): boolean {
  const normalized = cleanAnswer(input);
  if (!normalized) return false;
  return acceptedAnswers.some((ans) => cleanAnswer(ans) === normalized);
}
