export interface LexiconEntry {
  id: string;
  word: string;
  lang: "q" | "nq";
  speech: string;
  gloss: string;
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

export function formatSpeechPt(speech: string): string {
  if (SPEECH_LABELS_PT[speech]) {
    return SPEECH_LABELS_PT[speech];
  }
  return speech;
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

export function searchAndRankLexicon(
  entries: LexiconEntry[],
  query: string,
  options: {
    langFilter: LangFilter;
    speechFilter: SpeechFilter;
    onlyFavorites: boolean;
    hideDeprecated: boolean;
    favorites: Set<string>;
  }
): LexiconEntry[] {
  const normQuery = normalizeForSearch(query);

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
    if (!normQuery) return true;

    const w = normalizeForSearch(entry.word);
    const g = normalizeForSearch(entry.gloss);
    const s = entry.stem ? normalizeForSearch(entry.stem) : "";
    return w.includes(normQuery) || g.includes(normQuery) || s.includes(normQuery);
  });

  if (!normQuery) {
    return filtered;
  }

  return filtered.sort((a, b) => {
    const aw = normalizeForSearch(a.word);
    const bw = normalizeForSearch(b.word);
    const ag = normalizeForSearch(a.gloss);
    const bg = normalizeForSearch(b.gloss);

    const score = (w: string, g: string): number => {
      if (w === normQuery) return 0;
      if (w.startsWith(normQuery)) return 1;
      if (w.includes(normQuery)) return 2;
      if (g === normQuery) return 3;
      if (g.startsWith(normQuery)) return 4;
      return 5;
    };

    const sa = score(aw, ag);
    const sb = score(bw, bg);
    if (sa !== sb) return sa - sb;
    return aw.localeCompare(bw);
  });
}
