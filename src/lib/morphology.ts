export type NominalCase =
  | "nominative"
  | "genitive"
  | "allative"
  | "locative"
  | "ablative"
  | "dative"
  | "possessive"
  | "instrumental";
export type VerbTense = "aorist" | "present" | "past" | "future" | "perfect";
export type VerbSubject =
  | "1sg"
  | "2sg"
  | "3sg"
  | "1pl-incl"
  | "1pl-excl"
  | "2pl"
  | "3pl";
export type PossessivePerson = "1sg" | "2sg" | "3sg" | "1pl-excl" | "3pl";

export interface MorphVerbSpec {
  word: string;
  stem: string;
  type: "primary" | "a-stem" | "u-stem";
  aorist?: string;
  present?: string;
  past?: string;
  future?: string;
  perfect?: string;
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

function extractFirstVowel(stem: string): string {
  const plain = stem
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const match = plain.match(/[aeiou]/);
  return match ? match[0] : "a";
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

/** Caso Dativo (-n / -en): objeto indireto ("para / a"). */
export function inflectDative(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "n";
  }
  return base + "en";
}

/** Caso Possessivo / Adjetival (-va / -wa): posse física ou característica. */
export function inflectPossessive(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "va";
  }
  return base + "wa";
}

/** Caso Instrumental (-nen / -enen): meio ou instrumento ("com / por meio de"). */
export function inflectInstrumental(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "nen";
  }
  return base + "enen";
}

/** Dual (-u para pares naturais em consoante, -t/-et para demais pares). */
export function inflectDual(
  word: string,
  stem?: string,
  naturalPair = false
): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (naturalPair && !VOWEL_END_RE.test(base)) {
    return base + "u";
  }
  if (/[td]$/i.test(base)) {
    return base + "u";
  }
  if (VOWEL_END_RE.test(base)) {
    return base + "t";
  }
  return base + "et";
}

/** Plural Partitivo (-li / -eli): "alguns / um grupo de". */
export function inflectPartitivePlural(word: string, stem?: string): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  if (VOWEL_END_RE.test(base)) {
    return base + "li";
  }
  return base + "eli";
}

/** Sufixo possessivo anexado ao substantivo (-nya, -lya, -rya, -lma, -nta). */
export function inflectPossessiveSuffix(
  word: string,
  person: PossessivePerson,
  stem?: string
): string {
  const base = stem && stem.trim() ? stem.trim() : word.trim();
  const suffixMap: Record<PossessivePerson, string> = {
    "1sg": "nya",
    "2sg": "lya",
    "3sg": "rya",
    "1pl-excl": "lma",
    "3pl": "nta",
  };
  const link = VOWEL_END_RE.test(base) ? "" : "e";
  return base + link + suffixMap[person];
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
    case "dative":
      return inflectDative(word, stem);
    case "possessive":
      return inflectPossessive(word, stem);
    case "instrumental":
      return inflectInstrumental(word, stem);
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

function getSubjectSuffix(subject: VerbSubject): string {
  switch (subject) {
    case "1sg":
      return "n";
    case "2sg":
      return "l";
    case "1pl-incl":
      return "lvë";
    case "1pl-excl":
      return "lmë";
    case "2pl":
      return "ldë";
    case "3pl":
      return "ntë";
    default:
      return "";
  }
}

/**
 * Conjugação verbal simplificada e regular para Neo-Quenya (tempos do curso).
 */
export function conjugateVerb(
  verb: MorphVerbSpec,
  tense: VerbTense,
  subject: VerbSubject = "3sg"
): string {
  const suffix = getSubjectSuffix(subject);
  const cleanStem = verb.stem.replace(/-$/, "");

  if (tense === "aorist") {
    if (verb.type === "a-stem" || verb.type === "u-stem") {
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
        : verb.type === "u-stem"
        ? `${cleanStem}a`
        : `${lengthenFirstVowel(cleanStem)}a`);
    return base + suffix;
  }

  if (tense === "past") {
    let base = verb.past;
    if (!base) {
      if (verb.type === "a-stem" || verb.type === "u-stem") {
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

  if (tense === "perfect") {
    let base = verb.perfect;
    if (!base) {
      const stemRoot =
        verb.type === "a-stem"
          ? cleanStem.replace(/a$/i, "")
          : verb.type === "u-stem"
          ? cleanStem.replace(/u$/i, "")
          : cleanStem;
      const prefix = extractFirstVowel(stemRoot);
      base = `${prefix}${lengthenFirstVowel(stemRoot)}ië`;
    }
    if (suffix && /ë$/i.test(base)) {
      return base.slice(0, -1) + "e" + suffix;
    }
    return base + suffix;
  }

  // future (-uva / -úva)
  if (verb.type === "u-stem") {
    const baseRoot = cleanStem.replace(/u$/i, "");
    const futureBase = verb.future ?? `${baseRoot}úva`;
    return futureBase + suffix;
  }
  const baseRoot =
    verb.type === "a-stem" ? cleanStem.replace(/a$/i, "") : cleanStem;
  const futureBase = verb.future ?? `${baseRoot}uva`;
  return futureBase + suffix;
}

/** Imperativo afirmativo (á + aoristo) ou negativo (áva + aoristo). */
export function buildImperative(
  verb: MorphVerbSpec,
  negative = false
): string {
  const aorist = conjugateVerb(verb, "aorist", "3sg");
  return `${negative ? "áva" : "á"} ${aorist}`;
}

/** Optativo (desejo): nai + futuro. */
export function buildOptative(
  verb: MorphVerbSpec,
  subject: VerbSubject = "3sg"
): string {
  return `nai ${conjugateVerb(verb, "future", subject)}`;
}

/** Particípio ativo: primário (radical alongado + -ila), -a (+ -ila), -u (+ -la). */
export function buildActiveParticiple(verb: MorphVerbSpec): string {
  const cleanStem = verb.stem.replace(/-$/, "");
  if (verb.type === "u-stem") {
    return `${cleanStem}la`;
  }
  if (verb.type === "a-stem") {
    return `${cleanStem}ila`;
  }
  return `${lengthenFirstVowel(cleanStem)}ila`;
}

/** Particípio passivo regular (-ina). */
export function buildPassiveParticiple(verb: MorphVerbSpec): string {
  const cleanStem = verb.stem.replace(/-$/, "");
  return `${cleanStem}ina`;
}

/** Gerúndio regular: primário (-ië), -a (-rë), -u (-yë). */
export function buildGerund(verb: MorphVerbSpec): string {
  const cleanStem = verb.stem.replace(/-$/, "");
  if (verb.type === "u-stem") {
    return `${cleanStem}yë`;
  }
  if (verb.type === "a-stem") {
    return `${cleanStem}rë`;
  }
  return `${cleanStem}ië`;
}

/** Gera distratores plausíveis para particípios e gerúndio. */
export function getParticipleDistractors(
  verb: MorphVerbSpec,
  correct: string
): string[] {
  const candidates = [
    buildActiveParticiple(verb),
    buildPassiveParticiple(verb),
    buildGerund(verb),
    conjugateVerb(verb, "aorist", "3sg"),
    conjugateVerb(verb, "present", "3sg"),
    conjugateVerb(verb, "future", "3sg"),
  ];
  return Array.from(new Set(candidates)).filter((c) => c !== correct);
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

/** Gera distratores plausíveis para casos nominais. */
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
    "dative",
    "possessive",
    "instrumental",
  ];
  const candidates = allCases
    .filter((c) => c !== targetCase)
    .map((c) => inflectNounCase(word, c, stem));
  candidates.push(pluralizeNoun(word, stem));
  return Array.from(new Set(candidates)).filter((c) => c !== correct);
}

/** Gera distratores plausíveis para dual e plural partitivo. */
export function getDualPartitiveDistractors(
  word: string,
  correct: string,
  stem?: string,
  naturalPair = false
): string[] {
  const candidates = [
    pluralizeNoun(word, stem),
    inflectDual(word, stem, naturalPair),
    inflectPartitivePlural(word, stem),
    inflectGenitive(word, stem),
    inflectDative(word, stem),
  ];
  return Array.from(new Set(candidates)).filter(
    (c) => c !== correct && c !== word
  );
}

/** Gera distratores plausíveis para sufixos possessivos (-nya, -lya, -rya, -lma, -nta). */
export function getPossessiveDistractors(
  word: string,
  targetPerson: PossessivePerson,
  stem?: string
): string[] {
  const correct = inflectPossessiveSuffix(word, targetPerson, stem);
  const persons: PossessivePerson[] = ["1sg", "2sg", "3sg", "1pl-excl", "3pl"];
  const candidates = persons
    .filter((p) => p !== targetPerson)
    .map((p) => inflectPossessiveSuffix(word, p, stem));
  candidates.push(inflectPossessive(word, stem));
  return Array.from(new Set(candidates)).filter((c) => c !== correct);
}

/** Gera distratores plausíveis para verbos (outros tempos ou pessoas). */
export function getVerbDistractors(
  verb: MorphVerbSpec,
  tense: VerbTense,
  subject: VerbSubject
): string[] {
  const correct = conjugateVerb(verb, tense, subject);
  const tenses: VerbTense[] =
    tense === "perfect"
      ? ["aorist", "present", "past", "future", "perfect"]
      : ["aorist", "present", "past", "future"];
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
