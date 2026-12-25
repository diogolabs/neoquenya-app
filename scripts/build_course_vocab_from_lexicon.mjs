import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const LEXICON_PATH = path.join(ROOT, "public", "data", "lexicon.json");
const COURSE_VOCAB_PATH = path.join(ROOT, "src", "data", "courseVocab.ts");
const OUTPUT_PATH = path.join(ROOT, "src", "data", "expandedVocab.json");

const lexicon = JSON.parse(fs.readFileSync(LEXICON_PATH, "utf8"));
const courseVocabSrc = fs.readFileSync(COURSE_VOCAB_PATH, "utf8");

// Collect existing words from courseVocab.ts to avoid duplicates
const existingWords = new Set();
for (const m of courseVocabSrc.matchAll(/\b(?:word|quenya):\s*"([^"]+)"/g)) {
  existingWords.add(m[1].toLowerCase().replace(/-$/, ""));
}

function cleanPrimaryGloss(raw) {
  if (!raw || typeof raw !== "string") return "";
  let first = raw.split(/[;,/]/)[0].trim();
  first = first.replace(/\([^)]*\)/g, "").replace(/\[[^\]]*\]/g, "").trim();
  first = first.replace(/^["'“”]+|["'“”]+$/g, "").trim();
  return first;
}

function isCleanQuenyaWord(word) {
  if (!word || typeof word !== "string") return false;
  if (/[()*?¹²³⁴⁵⁶⁷⁸⁹⁰\s\-·/]/.test(word)) return false;
  if (word.length < 3 || word.length > 16) return false;
  return /^[a-zA-ZáéíóúÁÉÍÓÚëïäöñþ]+$/.test(word);
}

function inferPtGender(ptWord) {
  const w = ptWord.toLowerCase();
  if (
    [
      "ordem",
      "nuvem",
      "árvore",
      "noite",
      "morte",
      "sorte",
      "parte",
      "arte",
      "mente",
      "fonte",
      "ponte",
      "frente",
      "gente",
      "chave",
      "nave",
      "neve",
      "ave",
      "base",
      "fase",
      "frase",
      "crise",
      "sede",
      "rede",
      "parede",
      "pele",
      "torre",
      "voz",
      "luz",
      "cruz",
      "paz",
      "raiz",
      "flor",
      "cor",
      "dor",
      "mão",
      "razão",
    ].includes(w)
  ) {
    return "f";
  }
  if (
    w.endsWith("a") ||
    w.endsWith("ã") ||
    w.endsWith("ie") ||
    w.endsWith("ção") ||
    w.endsWith("são") ||
    w.endsWith("dade") ||
    w.endsWith("gem") ||
    w.endsWith("ez")
  ) {
    if (
      ["dia", "mapa", "tema", "sistema", "problema", "idioma", "poema", "clima", "planeta", "cometa", "fantasma", "monarca", "profeta"].includes(
        w
      )
    ) {
      return "m";
    }
    return "f";
  }
  return "m";
}

function pluralizePtWord(ptWord) {
  const w = ptWord.trim();
  if (!w || w.includes(" ")) return w;
  if (w.endsWith("ão")) return `${w.slice(0, -2)}ões`;
  if (w.endsWith("r") || w.endsWith("z") || w.endsWith("s")) return `${w}es`;
  if (w.endsWith("m")) return `${w.slice(0, -1)}ns`;
  if (w.endsWith("l")) return `${w.slice(0, -1)}is`;
  return `${w}s`;
}

function pluralizeEnWord(enWord) {
  const w = enWord.trim();
  if (!w || w.includes(" ")) return w;
  if (w.endsWith("s") || w.endsWith("x") || w.endsWith("ch") || w.endsWith("sh")) {
    return `${w}es`;
  }
  if (w.endsWith("y") && !/[aeiou]y$/i.test(w)) {
    return `${w.slice(0, -1)}ies`;
  }
  return `${w}s`;
}

function inferNounTags(enGloss) {
  const g = enGloss.toLowerCase();
  const tags = [];
  if (/(tree|flower|leaf|star|sun|moon|wind|rain|snow|river|sea|lake|mountain|hill|forest|wood|stone|rock|earth|sky|cloud|fire|water|ice|grass|seed|root)/.test(g)) {
    tags.push("nature");
  }
  if (/(king|queen|lord|lady|man|woman|child|son|daughter|friend|father|mother|brother|sister|warrior|guard|singer|smith|poet|wizard|hero|dwarf|elf)/.test(g)) {
    tags.push("person");
  }
  if (/(house|hall|city|town|village|tower|gate|bridge|road|path|wall|room|garden|harbour|port|island|valley|land|realm|castle|fort)/.test(g)) {
    tags.push("place");
  }
  if (/(bread|fruit|apple|meat|honey|wine|milk|cake|cheese|food|meal|feast|drink)/.test(g)) {
    tags.push("food");
  }
  if (/(horse|dog|wolf|bird|eagle|swan|deer|fox|bear|snake|fish|lion|cat|hound|raven)/.test(g)) {
    tags.push("animal");
  }
  if (tags.length === 0) tags.push("object");
  return tags;
}

function inferAdjPtForms(ptBase) {
  const w = ptBase.toLowerCase();
  if (w.endsWith("o") && !w.includes(" ")) {
    const stem = w.slice(0, -1);
    return { ptM: w, ptF: `${stem}a`, ptMPl: `${stem}os`, ptFPl: `${stem}as` };
  }
  if (w.endsWith("e") && !w.includes(" ")) {
    return { ptM: w, ptF: w, ptMPl: `${w}s`, ptFPl: `${w}s` };
  }
  if (w.endsWith("l") && !w.includes(" ")) {
    const pl = `${w.slice(0, -1)}is`;
    return { ptM: w, ptF: w, ptMPl: pl, ptFPl: pl };
  }
  return { ptM: w, ptF: w, ptMPl: pluralizePtWord(w), ptFPl: pluralizePtWord(w) };
}

const nouns = [];
const adjectives = [];
const adverbs = [];
const seenQuenya = new Set(existingWords);
const seenPt = new Set();

const MAX_NOUNS = 320;
const MAX_ADJS = 120;
const MAX_ADVS = 60;

// Prefer canonical Quenya ('q') first, then Neo-Quenya ('nq')
const sortedLex = [...lexicon].sort((a, b) => {
  if (a.lang === "q" && b.lang !== "q") return -1;
  if (a.lang !== "q" && b.lang === "q") return 1;
  return 0;
});

for (const entry of sortedLex) {
  if (entry.lang !== "q" && entry.lang !== "nq") continue;
  if (entry.deprecated) continue;
  if (entry.mark && /[\*\?†]/.test(entry.mark)) continue;
  if (!isCleanQuenyaWord(entry.word)) continue;

  const wLower = entry.word.toLowerCase();
  if (seenQuenya.has(wLower)) continue;

  const en = cleanPrimaryGloss(entry.gloss);
  const pt = cleanPrimaryGloss(entry.glossPt);
  if (!en || !pt) continue;
  if (/[*?]/.test(en) || /[*?]/.test(pt)) continue;
  if (en.length < 2 || pt.length < 2 || pt.includes(" ") || en.includes(" ")) continue;
  if (seenPt.has(pt.toLowerCase())) continue;

  if (entry.speech === "n" && nouns.length < MAX_NOUNS) {
    // Only include vowel-ending or clean-stem nouns so morphology inflects reliably
    if (!/[aeiounrlst]$/.test(wLower)) continue;
    const idx = nouns.length;
    const unit = (idx % 12) + 1;
    const ptGender = inferPtGender(pt);
    nouns.push({
      id: `lex:exp-${wLower.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`,
      word: entry.word,
      unit,
      ptSg: pt,
      ptPl: pluralizePtWord(pt),
      enSg: en,
      enPl: pluralizeEnWord(en),
      ptGender,
      tags: inferNounTags(en),
    });
    seenQuenya.add(wLower);
    seenPt.add(pt.toLowerCase());
  } else if (entry.speech === "adj" && adjectives.length < MAX_ADJS) {
    if (!/[aëei]$/.test(wLower)) continue;
    const forms = inferAdjPtForms(pt);
    adjectives.push({
      id: `lex:exp-adj-${wLower.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`,
      word: entry.word,
      unit: 5 + (adjectives.length % 7),
      ...forms,
      en,
      compatibleTags: ["nature", "person", "place", "object", "animal", "food"],
    });
    seenQuenya.add(wLower);
    seenPt.add(pt.toLowerCase());
  } else if (entry.speech === "adv" && adverbs.length < MAX_ADVS) {
    adverbs.push({
      id: `adv:exp-${wLower.normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`,
      quenya: entry.word,
      pt,
      en,
      note: `Advérbio do léxico Eldamo (${entry.word} = ${pt}).`,
      noteEn: `Adverb from Eldamo lexicon (${entry.word} = ${en}).`,
    });
    seenQuenya.add(wLower);
    seenPt.add(pt.toLowerCase());
  }

  if (
    nouns.length >= MAX_NOUNS &&
    adjectives.length >= MAX_ADJS &&
    adverbs.length >= MAX_ADVS
  ) {
    break;
  }
}

const payload = { nouns, adjectives, adverbs };
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2), "utf8");
console.log(
  `Generated expandedVocab.json: ${nouns.length} nouns, ${adjectives.length} adjectives, ${adverbs.length} adverbs (total ${nouns.length + adjectives.length + adverbs.length})`
);
