interface PhonemeToken {
  ipa: string;
  isVowel: boolean;
  isLong?: boolean;
  isDiphthong?: boolean;
  isGeminate?: boolean;
}

interface SyllableData {
  text: string;
  isHeavy: boolean;
}

const DIPHTHONGS = new Set(["ai", "ei", "oi", "ui", "au", "eu", "iu"]);

const LONG_VOWELS: Record<string, string> = {
  á: "aː",
  é: "eː",
  í: "iː",
  ó: "oː",
  ú: "uː",
};

const SHORT_VOWELS = new Set(["a", "e", "i", "o", "u"]);

const GEMINATES: Record<string, string> = {
  ll: "lː",
  nn: "nː",
  ss: "sː",
  mm: "mː",
  tt: "tː",
  pp: "pː",
  cc: "kː",
  rr: "rː",
};

const DIGRAPHS: Record<string, string> = {
  qu: "kʷ",
  hy: "ç",
  hw: "ʍ",
  hl: "l̥",
  hr: "r̥",
  ty: "tʲ",
  ny: "ɲ",
  ly: "ʎ",
  ch: "x",
  th: "θ",
};

const SIMPLE_CONSONANTS: Record<string, string> = {
  c: "k",
  q: "k",
  y: "j",
  ñ: "ŋ",
  þ: "θ",
  w: "w",
  r: "r",
  h: "h",
  b: "b",
  d: "d",
  f: "f",
  g: "ɡ",
  k: "k",
  l: "l",
  m: "m",
  n: "n",
  p: "p",
  s: "s",
  t: "t",
  v: "v",
  z: "z",
};

/**
 * Cleans Eldamo lexicographic notations and normalizes Quenya orthography for IPA conversion.
 */
export function cleanQuenyaWordForIpa(word: string): string {
  return word
    .normalize("NFC")
    .toLowerCase()
    .replace(/[¹²³⁴⁵⁶⁷⁸⁹⁰*·/«»()[\]\-'’]/g, "")
    .replace(/[āâ]/g, "á")
    .replace(/[ēê]/g, "é")
    .replace(/[īî]/g, "í")
    .replace(/[ōô]/g, "ó")
    .replace(/[ūû]/g, "ú")
    .replace(/ë/g, "e")
    .replace(/ï/g, "i")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/χ/g, "ch")
    .trim();
}

function tokenizeQuenyaWord(cleaned: string): PhonemeToken[] {
  const tokens: PhonemeToken[] = [];
  let i = 0;

  while (i < cleaned.length) {
    const tri = cleaned.slice(i, i + 3);
    if (tri === "nqu") {
      tokens.push({ ipa: "ŋ", isVowel: false });
      tokens.push({ ipa: "kʷ", isVowel: false });
      i += 3;
      continue;
    }

    const di = cleaned.slice(i, i + 2);
    if (DIPHTHONGS.has(di)) {
      tokens.push({ ipa: di, isVowel: true, isDiphthong: true });
      i += 2;
      continue;
    }

    if (GEMINATES[di]) {
      tokens.push({ ipa: GEMINATES[di], isVowel: false, isGeminate: true });
      i += 2;
      continue;
    }

    if (di === "ng") {
      if (i === 0) {
        tokens.push({ ipa: "ŋ", isVowel: false });
      } else {
        tokens.push({ ipa: "ŋ", isVowel: false });
        tokens.push({ ipa: "ɡ", isVowel: false });
      }
      i += 2;
      continue;
    }

    if (di === "nc") {
      tokens.push({ ipa: "ŋ", isVowel: false });
      tokens.push({ ipa: "k", isVowel: false });
      i += 2;
      continue;
    }

    if (DIGRAPHS[di]) {
      tokens.push({ ipa: DIGRAPHS[di], isVowel: false });
      i += 2;
      continue;
    }

    const ch = cleaned[i];
    if (LONG_VOWELS[ch]) {
      tokens.push({ ipa: LONG_VOWELS[ch], isVowel: true, isLong: true });
      i += 1;
      continue;
    }

    if (SHORT_VOWELS.has(ch)) {
      tokens.push({ ipa: ch, isVowel: true });
      i += 1;
      continue;
    }

    if (ch === "x") {
      tokens.push({ ipa: "k", isVowel: false });
      tokens.push({ ipa: "s", isVowel: false });
      i += 1;
      continue;
    }

    if (SIMPLE_CONSONANTS[ch]) {
      tokens.push({ ipa: SIMPLE_CONSONANTS[ch], isVowel: false });
      i += 1;
      continue;
    }

    i += 1;
  }

  return tokens;
}

/**
 * Syllabifies a Quenya word into IPA syllables and determines the primary stress index.
 */
export function syllabifyQuenyaWord(word: string): {
  syllables: string[];
  stressIndex: number;
} {
  const cleaned = cleanQuenyaWordForIpa(word);
  if (!cleaned) return { syllables: [], stressIndex: -1 };

  const tokens = tokenizeQuenyaWord(cleaned);
  if (tokens.length === 0) return { syllables: [], stressIndex: -1 };

  const vowelIndices: number[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    if (tokens[idx].isVowel) {
      vowelIndices.push(idx);
    }
  }

  if (vowelIndices.length === 0) {
    return {
      syllables: [tokens.map((t) => t.ipa).join("")],
      stressIndex: 0,
    };
  }

  const syllables: SyllableData[] = [];
  let nextOnset: PhonemeToken[] = tokens.slice(0, vowelIndices[0]);

  for (let s = 0; s < vowelIndices.length; s++) {
    const vIdx = vowelIndices[s];
    const nucleus = tokens[vIdx];
    const onset = nextOnset;
    let coda: PhonemeToken[] = [];
    let closedByGeminate = false;

    if (s < vowelIndices.length - 1) {
      const nextVIdx = vowelIndices[s + 1];
      const cluster = tokens.slice(vIdx + 1, nextVIdx);

      if (cluster.length === 0) {
        nextOnset = [];
      } else if (cluster.length === 1) {
        if (cluster[0].isGeminate) {
          closedByGeminate = true;
        }
        nextOnset = [cluster[0]];
      } else {
        coda = [cluster[0]];
        nextOnset = cluster.slice(1);
      }
    } else {
      coda = tokens.slice(vIdx + 1);
      nextOnset = [];
    }

    const isHeavy = Boolean(
      nucleus.isLong ||
        nucleus.isDiphthong ||
        coda.length > 0 ||
        closedByGeminate
    );

    const text =
      onset.map((t) => t.ipa).join("") +
      nucleus.ipa +
      coda.map((t) => t.ipa).join("");

    syllables.push({ text, isHeavy });
  }

  const len = syllables.length;
  let stressIndex = 0;
  if (len >= 3) {
    stressIndex = syllables[len - 2].isHeavy ? len - 2 : len - 3;
  }

  return {
    syllables: syllables.map((s) => s.text),
    stressIndex,
  };
}

/**
 * Converts a single Neo-Quenya word into IPA with primary stress marker ˈ.
 */
export function quenyaWordToIpa(word: string): string {
  const { syllables, stressIndex } = syllabifyQuenyaWord(word);
  if (syllables.length === 0) return "";

  return syllables
    .map((syl, idx) => (idx === stressIndex ? `ˈ${syl}` : syl))
    .join("");
}

/**
 * Converts a Neo-Quenya word or full sentence into IPA, preserving punctuation and spaces.
 */
export function quenyaToIpa(text: string): string {
  if (!text) return "";

  const normalized = text.normalize("NFC");
  // Matches word tokens (including Eldamo markers attached to words) vs separators/punctuation
  return normalized.replace(
    /[^\s.,!?;:"«»—–]+/g,
    (segment) => {
      const ipa = quenyaWordToIpa(segment);
      return ipa || segment;
    }
  );
}
