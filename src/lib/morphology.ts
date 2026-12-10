export type NominalCase = "nominative" | "genitive" | "allative" | "locative" | "ablative";
export type VerbTense = "aorist" | "present" | "past" | "future";
export type VerbSubject = "1sg" | "2sg" | "3sg";

export interface MorphVerbSpec {
  word: string;
  stem: string;
  type: "primary" | "a-stem";
  aorist?: string;
  present?: string;
  past?: string;
  future?: string;
}

const VOWEL_END_RE = /[aeiouáéíóúë]$/i;

function lengthenFirstVowel(stem: string): string {
  const map: Record<string, string> = {
    a: "á",
    e: "é",
    i: "í",
    o: "ó",
    u: "ú",
  };
  return stem.replace(/[aeiou]/i, (ch) => map[ch.toLowerCase()] ?? ch);
}

/**
 * Plural regular em Neo-Quenya:
 * - terminado em -ë -> -i (ex.: lassë -> lassi)
 * - terminado em outra vogal -> +r (ex.: alda -> aldar, cirya -> ciryar)
 * - terminado em consoante -> +i (ex.: elen -> eleni)
 */
export function pluralizeNoun(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (/ë$/i.test(word) && !stem) {
    return word.slice(0, -1) + "i";
  }
  if (/ë$/i.test(base)) {
    return base.slice(0, -1) + "i";
  }
  if (/[aeiouáéíóú]$/i.test(base)) {
    return base + "r";
  }
  return base + "i";
}

/** Caso Genitivo (-o): indica posse/origem ("de", "do/da"). */
export function inflectGenitive(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (/[ao]$/i.test(base)) {
    return base.slice(0, -1) + "o";
  }
  if (/ë$/i.test(base)) {
    return base.slice(0, -1) + "eo";
  }
  return base + "o";
}

/** Caso Alativo (-nna / -enna): movimento em direção a ("para"). */
export function inflectAllative(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "nna";
  }
  return base + "enna";
}

/** Caso Locativo (-ssë / -essë): posição ("em / dentro de"). */
export function inflectLocative(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "ssë";
  }
  return base + "essë";
}

/** Caso Ablativo (-llo / -ello): origem/saída ("de / a partir de"). */
export function inflectAblative(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "llo";
  }
  return base + "ello";
}

export function inflectNounCase(
  word: string,
  targetCase: NominalCase,
  stem?: string
): string {
  switch (targetCase) {
    case "nominative":
      return word;
    case "genitive":
      return inflectGenitive(word, stem);
    case "allative":
      return inflectAllative(word, stem);
    case "locative":
      return inflectLocative(word, stem);
    case "ablative":
      return inflectAblative(word, stem);
  }
}

/** Plural dos adjetivos: -a -> -ë, -ë -> -i, outros -> +i. */
export function pluralizeAdjective(adj: string): string {
  const trimmed = adj.trim();
  if (/a$/i.test(trimmed)) {
    return trimmed.slice(0, -1) + "ë";
  }
  if (/ë$/i.test(trimmed)) {
    return trimmed.slice(0, -1) + "i";
  }
  return trimmed + "i";
}

/**
 * Conjugação verbal simplificada e regular para Neo-Quenya (tempos do curso).
 */
export function conjugateVerb(
  verb: MorphVerbSpec,
  tense: VerbTense,
  subject: VerbSubject = "3sg"
): string {
  const suffix = subject === "1sg" ? "n" : subject === "2sg" ? "l" : "";
  const cleanStem = verb.stem.replace(/-$/, "");

  if (tense === "aorist") {
    if (verb.type === "a-stem") {
      const base = verb.aorist ?? cleanStem;
      return base + suffix;
    }
    if (verb.aorist) {
      if (suffix && /ë$/i.test(verb.aorist)) {
        return verb.aorist.slice(0, -1) + "i" + suffix;
      }
      return verb.aorist + suffix;
    }
    return suffix ? `${cleanStem}i${suffix}` : `${cleanStem}ë`;
  }

  if (tense === "present") {
    const base =
      verb.present ??
      (verb.type === "a-stem"
        ? lengthenFirstVowel(cleanStem)
        : `${lengthenFirstVowel(cleanStem)}a`);
    return base + suffix;
  }

  if (tense === "past") {
    let base = verb.past;
    if (!base) {
      if (verb.type === "a-stem") {
        base = `${cleanStem}në`;
      } else {
        base = `${lengthenFirstVowel(cleanStem)}ë`;
      }
    }
    if (suffix && /ë$/i.test(base)) {
      return base.slice(0, -1) + "e" + suffix;
    }
    return base + suffix;
  }

  // future (-uva)
  const baseRoot =
    verb.type === "a-stem" ? cleanStem.replace(/a$/i, "") : cleanStem;
  const futureBase = verb.future ?? `${baseRoot}uva`;
  return futureBase + suffix;
}

/** Gera distratores plausíveis para plural de substantivos. */
export function getPluralDistractors(word: string, stem?: string): string[] {
  const correct = pluralizeNoun(word, stem);
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  const candidates = [
    base + "r",
    base + "i",
    base.replace(/[aeiouáéíóúë]$/i, "") + "i",
    base + "nna",
    base + "o",
  ];
  return Array.from(new Set(candidates)).filter(
    (c) => c !== correct && c !== word
  );
}

/** Gera distratores plausíveis para casos nominais (confusão entre -o, -nna, -ssë, -llo). */
export function getCaseDistractors(
  word: string,
  targetCase: Exclude<NominalCase, "nominative">,
  stem?: string
): string[] {
  const correct = inflectNounCase(word, targetCase, stem);
  const allCases: Exclude<NominalCase, "nominative">[] = [
    "genitive",
    "allative",
    "locative",
    "ablative",
  ];
  const candidates = allCases
    .filter((c) => c !== targetCase)
    .map((c) => inflectNounCase(word, c, stem));
  candidates.push(pluralizeNoun(word, stem));
  return Array.from(new Set(candidates)).filter((c) => c !== correct);
}

/** Gera distratores plausíveis para verbos (outros tempos ou pessoas). */
export function getVerbDistractors(
  verb: MorphVerbSpec,
  tense: VerbTense,
  subject: VerbSubject
): string[] {
  const correct = conjugateVerb(verb, tense, subject);
  const tenses: VerbTense[] = ["aorist", "present", "past", "future"];
  const subjects: VerbSubject[] = ["1sg", "2sg", "3sg"];
  const candidates: string[] = [];

  for (const t of tenses) {
    if (t !== tense) {
      candidates.push(conjugateVerb(verb, t, subject));
    }
  }
  for (const s of subjects) {
    if (s !== subject) {
      candidates.push(conjugateVerb(verb, tense, s));
    }
  }

  return Array.from(new Set(candidates)).filter((c) => c !== correct);
}
