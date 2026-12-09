import { Locale } from "@/lib/i18n";

export interface LexiconEntry {
  id: string;
  word: string;
  lang: "q" | "nq";
  speech: string;
  gloss: string;
  glossPt?: string;
  stem?: string;
  mark?: string;
  deprecated?: boolean;
  created?: string;
  notes?: string;
  refs?: string[];
  roots?: string[];
}

export interface LexiconMeta {
  source: string;
  sourceUrl: string;
  license: string;
  eldamoVersion: string;
  generatedAt: string;
  totalEntries: number;
  quenyaCount: number;
  neoQuenyaCount: number;
  deprecatedCount: number;
  translatedPtCount?: number;
}

const SPEECH_LABELS_PT: Record<string, string> = {
  n: "Substantivo",
  vb: "Verbo",
  adj: "Adjetivo",
  adv: "Advérbio",
  pron: "Pronome",
  prep: "Preposição",
  conj: "Conjunção",
  interj: "Interjeição",
  pref: "Prefixo",
  suf: "Sufixo",
  phrase: "Frase / Expressão",
  cardinal: "Numeral cardinal",
  ordinal: "Numeral ordinal",
  fraction: "Fração",
  "proper-name": "Nome próprio",
  "masc-name": "Nome masculino",
  "fem-name": "Nome feminino",
  "place-name": "Topônimo (lugar)",
  "collective-name": "Nome coletivo",
  "adj pron": "Adjetivo / Pronome",
  "adj n": "Adjetivo / Substantivo",
  "n adj": "Substantivo / Adjetivo",
  "n adv": "Substantivo / Advérbio",
  "prep adv": "Preposição / Advérbio",
  "?": "Classe incerta",
};

const SPEECH_LABELS_EN: Record<string, string> = {
  n: "Noun",
  vb: "Verb",
  adj: "Adjective",
  adv: "Adverb",
  pron: "Pronoun",
  prep: "Preposition",
  conj: "Conjunction",
  interj: "Interjection",
  pref: "Prefix",
  suf: "Suffix",
  phrase: "Phrase / Expression",
  cardinal: "Cardinal",
  ordinal: "Ordinal",
  fraction: "Fraction",
  "proper-name": "Proper name",
  "masc-name": "Masculine name",
  "fem-name": "Feminine name",
  "place-name": "Place name",
  "collective-name": "Collective name",
  "adj pron": "Adjective / Pronoun",
  "adj n": "Adjective / Noun",
  "n adj": "Noun / Adjective",
  "n adv": "Noun / Adverb",
  "prep adv": "Preposition / Adverb",
  "?": "Uncertain",
};

export function formatSpeechPt(speech: string): string {
  return SPEECH_LABELS_PT[speech] ?? speech;
}

export function formatSpeech(speech: string, locale: Locale): string {
  if (locale === "en-GB") {
    return SPEECH_LABELS_EN[speech] ?? speech;
  }
  return SPEECH_LABELS_PT[speech] ?? speech;
}

/** Normaliza texto removendo diacríticos/acentos para busca flexível (ex: ë -> e, á -> a). */
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getEldamoUrl(entry: LexiconEntry): string {
  return `https://eldamo.org/content/words/word-${entry.id}.html`;
}

export type DictionaryDirection = "q-to-local" | "local-to-q";
export type LangFilter = "all" | "q" | "nq";
export type SpeechFilter =
  | "all"
  | "n"
  | "vb"
  | "adj"
  | "adv"
  | "pron"
  | "prep"
  | "phrase"
  | "affix"
  | "name";

export function matchesSpeechFilter(speech: string, filter: SpeechFilter): boolean {
  if (filter === "all") return true;
  if (filter === "affix") return speech === "pref" || speech === "suf";
  if (filter === "name") {
    return (
      speech === "proper-name" ||
      speech === "masc-name" ||
      speech === "fem-name" ||
      speech === "place-name" ||
      speech === "collective-name"
    );
  }
  return speech === filter || speech.split(" ").includes(filter);
}

export function getDisplayTranslation(
  entry: LexiconEntry,
  locale: Locale
): string {
  if (locale === "pt-BR" && entry.glossPt) {
    return entry.glossPt;
  }
  return entry.gloss;
}

export function searchAndRankLexicon(
  entries: LexiconEntry[],
  query: string,
  options: {
    langFilter: LangFilter;
    speechFilter: SpeechFilter;
    onlyFavorites: boolean;
    hideDeprecated: boolean;
    onlyTranslatedPt?: boolean;
    direction?: DictionaryDirection;
    locale?: Locale;
    favorites: Set<string>;
  }
): LexiconEntry[] {
  const normQuery = normalizeForSearch(query);
  const direction = options.direction ?? "q-to-local";
  const locale = options.locale ?? "pt-BR";

  const filtered = entries.filter((entry) => {
    if (options.langFilter !== "all" && entry.lang !== options.langFilter) {
      return false;
    }
    if (!matchesSpeechFilter(entry.speech, options.speechFilter)) {
      return false;
    }
    if (options.onlyFavorites && !options.favorites.has(entry.id)) {
      return false;
    }
    if (options.hideDeprecated && entry.deprecated) {
      return false;
    }
    if (options.onlyTranslatedPt && !entry.glossPt) {
      return false;
    }
    // Na listagem PT -> Quenya, prioriza verbetes que possuem tradução PT-BR quando sem busca
    if (
      direction === "local-to-q" &&
      locale === "pt-BR" &&
      !normQuery &&
      !entry.glossPt
    ) {
      return false;
    }
    if (!normQuery) return true;

    const w = normalizeForSearch(entry.word);
    const g = normalizeForSearch(entry.gloss);
    const gpt = entry.glossPt ? normalizeForSearch(entry.glossPt) : "";
    const s = entry.stem ? normalizeForSearch(entry.stem) : "";

    if (direction === "local-to-q") {
      if (locale === "pt-BR") {
        return gpt.includes(normQuery);
      }
      return g.includes(normQuery);
    }

    return (
      w.includes(normQuery) ||
      gpt.includes(normQuery) ||
      g.includes(normQuery) ||
      s.includes(normQuery)
    );
  });

  if (!normQuery) {
    if (direction === "local-to-q") {
      return [...filtered].sort((a, b) =>
        getDisplayTranslation(a, locale).localeCompare(
          getDisplayTranslation(b, locale),
          locale
        )
      );
    }
    return filtered;
  }

  return filtered.sort((a, b) => {
    const aw = normalizeForSearch(a.word);
    const bw = normalizeForSearch(b.word);
    const al = normalizeForSearch(getDisplayTranslation(a, locale));
    const bl = normalizeForSearch(getDisplayTranslation(b, locale));
    const ag = normalizeForSearch(a.gloss);
    const bg = normalizeForSearch(b.gloss);

    const score = (w: string, l: string, g: string): number => {
      if (direction === "local-to-q") {
        if (l === normQuery) return 0;
        if (l.startsWith(normQuery)) return 1;
        if (l.includes(normQuery)) return 2;
        if (g.includes(normQuery)) return 3;
        if (w.startsWith(normQuery)) return 4;
        return 5;
      }
      if (w === normQuery) return 0;
      if (w.startsWith(normQuery)) return 1;
      if (w.includes(normQuery)) return 2;
      if (l === normQuery || g === normQuery) return 3;
      if (l.startsWith(normQuery) || g.startsWith(normQuery)) return 4;
      return 5;
    };

    const sa = score(aw, al, ag);
    const sb = score(bw, bl, bg);
    if (sa !== sb) return sa - sb;
    return direction === "local-to-q"
      ? al.localeCompare(bl)
      : aw.localeCompare(bw);
  });
}
