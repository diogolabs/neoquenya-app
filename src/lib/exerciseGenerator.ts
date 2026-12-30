import {
  COURSE_ADJECTIVES,
  COURSE_ADVERBS,
  COURSE_AUXILIARIES,
  COURSE_CONJUNCTIONS_RELATIVES,
  COURSE_DERIVATIONS,
  COURSE_GREETINGS,
  COURSE_INTERROGATIVES,
  COURSE_NOUNS,
  COURSE_NUMERALS,
  COURSE_PREPOSITIONS,
  COURSE_VERBS,
  CourseAdjective,
  CourseNoun,
  CourseVerb,
  enBelongingToSg,
  enDefPl,
  enDefSg,
  enDual,
  enInSg,
  enNounWithAdjPl,
  enNounWithAdjSg,
  enOfSg,
  enPartitive,
  enPossessivePerson,
  enPrepWithNoun,
  enToSg,
  enWithSg,
  ptAdjPl,
  ptComSg,
  ptDefPl,
  ptDefSg,
  ptDeSg,
  ptDual,
  ptEmSg,
  ptNounWithAdjPl,
  ptNounWithAdjSg,
  ptParaSg,
  ptPartitivo,
  ptPosseSg,
  ptPossessivoPessoa,
  ptPrepWithNoun,
} from "@/data/courseVocab";
import { Exercise, Lesson } from "@/lib/curriculum";
import type { Locale } from "@/lib/i18n";
import { LexemeMemoryRecord } from "@/lib/lexemeMemory";
import { localizeExercise } from "@/lib/localizeExercise";
import {
  buildActiveParticiple,
  buildGerund,
  buildImperative,
  buildOptative,
  buildPassiveParticiple,
  conjugateVerb,
  getCaseDistractors,
  getDualPartitiveDistractors,
  getParticipleDistractors,
  getPluralDistractors,
  getPossessiveDistractors,
  getVerbDistractors,
  inflectAblative,
  inflectAllative,
  inflectDative,
  inflectDual,
  inflectGenitive,
  inflectInstrumental,
  inflectLocative,
  inflectPartitivePlural,
  inflectPossessive,
  inflectPossessiveSuffix,
  pluralizeAdjective,
  pluralizeNoun,
  PossessivePerson,
  VerbSubject,
  VerbTense,
} from "@/lib/morphology";

/** PRNG determinístico por semente (mulberry32). */
export function createRng(seed: number): () => number {
  let t = (seed >>> 0) || 1;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom<T>(items: T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getAverageMastery(
  ids: string[],
  memoryMap: Record<string, LexemeMemoryRecord>
): number {
  if (ids.length === 0) return 0;
  const sum = ids.reduce((acc, id) => acc + (memoryMap[id]?.mastery ?? 0), 0);
  return sum / ids.length;
}

/**
 * Ordena candidatos priorizando itens com menor domínio ou nunca vistos,
 * mantendo aleatoriedade controlada via rng.
 */
function pickAdaptiveItem<T extends { id: string }>(
  items: T[],
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  excludeIds?: Set<string>
): T {
  const pool = excludeIds
    ? items.filter((item) => !excludeIds.has(item.id))
    : items;
  const source = pool.length > 0 ? pool : items;

  const nowMs = Date.now();
  const scored = source.map((item) => {
    const rec = memoryMap[item.id];
    const mastery = rec?.mastery ?? 0;
    const wrongBias = (rec?.wrongCount ?? 0) * 0.4;
    const isDue =
      rec !== undefined &&
      Number.isFinite(new Date(rec.nextReviewAt).getTime()) &&
      new Date(rec.nextReviewAt).getTime() <= nowMs;
    const dueBonus = isDue ? 5 : 0;
    // Menor score = maior prioridade; itens vencidos têm prioridade máxima sobre itens nunca vistos
    const score = mastery - wrongBias - dueBonus + rng() * 2.2;
    return { item, score };
  });

  scored.sort((a, b) => a.score - b.score);
  return scored[0].item;
}

function pickCompatibleNounForVerb(
  verb: CourseVerb,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  excludeId?: string
): CourseNoun {
  const byUnit = COURSE_NOUNS.filter(
    (n) => n.unit <= maxUnit && n.id !== excludeId
  );
  const compatible = verb.objectTags
    ? byUnit.filter((n) => n.tags.some((t) => verb.objectTags!.includes(t)))
    : byUnit;
  return pickAdaptiveItem(
    compatible.length > 0 ? compatible : byUnit,
    memoryMap,
    rng
  );
}

function pickCompatibleAdjectiveForNoun(
  noun: CourseNoun,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number
): CourseAdjective {
  const compatible = COURSE_ADJECTIVES.filter((a) =>
    a.compatibleTags.some((t) => noun.tags.includes(t))
  );
  return pickAdaptiveItem(
    compatible.length > 0 ? compatible : COURSE_ADJECTIVES,
    memoryMap,
    rng
  );
}

function getVerbTranslation(
  verb: CourseVerb,
  tense: VerbTense,
  subject: VerbSubject,
  locale: Locale
): string {
  if (locale === "en-GB") {
    if (tense === "aorist") {
      return subject === "1sg"
        ? verb.enAorist1sg
        : subject === "2sg"
        ? verb.enAorist2sg
        : verb.enAorist3sg;
    }
    if (tense === "present") {
      return subject === "1sg"
        ? verb.enPresent1sg
        : subject === "2sg"
        ? verb.enPresent2sg
        : verb.enPresent3sg;
    }
    if (tense === "past") {
      return subject === "1sg"
        ? verb.enPast1sg
        : subject === "2sg"
        ? verb.enPast2sg
        : verb.enPast3sg;
    }
    return subject === "1sg"
      ? verb.enFuture1sg
      : subject === "2sg"
      ? verb.enFuture2sg
      : verb.enFuture3sg;
  }
  if (tense === "aorist") {
    return subject === "1sg"
      ? verb.ptAorist1sg
      : subject === "2sg"
      ? verb.ptAorist2sg
      : verb.ptAorist3sg;
  }
  if (tense === "present") {
    return subject === "1sg"
      ? verb.ptPresent1sg
      : subject === "2sg"
      ? verb.ptPresent2sg
      : verb.ptPresent3sg;
  }
  if (tense === "past") {
    return subject === "1sg"
      ? verb.ptPast1sg
      : subject === "2sg"
      ? verb.ptPast2sg
      : verb.ptPast3sg;
  }
  return subject === "1sg"
    ? verb.ptFuture1sg
    : subject === "2sg"
    ? verb.ptFuture2sg
    : verb.ptFuture3sg;
}

function buildChoiceOptions(
  correct: string,
  distractors: string[],
  rng: () => number
): { options: string[]; correctIndex: number } {
  const uniqueDistractors = Array.from(new Set(distractors))
    .filter((d) => d !== correct)
    .slice(0, 3);
  const options = shuffleWithRng([correct, ...uniqueDistractors], rng);
  return {
    options,
    correctIndex: options.indexOf(correct),
  };
}

function buildGreetingExercise(
  idx: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const target = pickAdaptiveItem(COURSE_GREETINGS, memoryMap, rng);
  const targetGloss = isEn ? target.en : target.pt;
  const targetNote = isEn ? target.noteEn : target.note;
  const mastery = getAverageMastery([target.id, "rule:greetings"], memoryMap);
  const others = shuffleWithRng(
    COURSE_GREETINGS.filter((g) => g.id !== target.id),
    rng
  ).slice(0, 3);

  if (mastery >= 3.2 && rng() > 0.4) {
    return {
      id: `dyn-greet-${idx}-${target.id}`,
      type: "listening",
      mode: "typing",
      prompt: isEn
        ? "Listen to the Quenya greeting and type what you heard:"
        : "Ouça a saudação em Quenya e digite o que você ouviu:",
      audioText: target.quenya.replace(/[!?]/g, ""),
      acceptedAnswers: [target.quenya, target.quenya.replace(/[!?]/g, "")],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `${target.quenya} means «${targetGloss}». ${targetNote}`
        : `${target.quenya} significa «${targetGloss}». ${targetNote}`,
      lookupWords: target.quenya.replace(/[!?]/g, "").split(/\s+/),
      lexemeIds: [target.id],
      grammarRules: ["rule:greetings"],
      isDynamic: true,
    };
  }

  if (idx % 3 === 2) {
    const pairItems = shuffleWithRng(COURSE_GREETINGS, rng).slice(0, 4);
    return {
      id: `dyn-greet-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the everyday Quenya expressions:"
        : "Relacione as expressões cotidianas em Quenya:",
      pairs: pairItems.map((g) => ({ quenya: g.quenya, pt: isEn ? g.en : g.pt })),
      explanation: isEn
        ? "Everyday greeting and response expressions."
        : "Expressões de saudação e resposta usadas no cotidiano.",
      lookupWords: pairItems.flatMap((g) =>
        g.quenya.replace(/[!?]/g, "").split(/\s+/)
      ),
      lexemeIds: pairItems.map((g) => g.id),
      grammarRules: ["rule:greetings"],
      isDynamic: true,
    };
  }

  const { options, correctIndex } = buildChoiceOptions(
    targetGloss,
    others.map((o) => (isEn ? o.en : o.pt)),
    rng
  );
  return {
    id: `dyn-greet-mc-${idx}-${target.id}`,
    type: "multiple-choice",
    prompt: isEn
      ? `What is the meaning of «${target.quenya}»?`
      : `Qual é o significado de «${target.quenya}»?`,
    options,
    correctIndex,
    explanation: `${target.quenya} = ${targetGloss}. ${targetNote}`,
    lookupWords: target.quenya.replace(/[!?]/g, "").split(/\s+/),
    lexemeIds: [target.id],
    grammarRules: ["rule:greetings"],
    isDynamic: true,
  };
}

function buildNounArticleExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const mastery = getAverageMastery([noun.id, "rule:article-i"], memoryMap);
  const quenyaPhrase = `i ${noun.word}`;
  const localPhrase = isEn ? enDefSg(noun) : ptDefSg(noun);

  if (mastery >= 3.2) {
    return {
      id: `dyn-art-type-${idx}-${noun.id}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya: «${localPhrase}»`
        : `Traduza para Quenya: «${localPhrase}»`,
      acceptedAnswers: [quenyaPhrase],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `The definite article «i» is invariable: ${quenyaPhrase} = ${localPhrase}.`
        : `O artigo definido «i» é invariável: ${quenyaPhrase} = ${localPhrase}.`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: ["rule:article-i"],
      isDynamic: true,
    };
  }

  if (mastery >= 1.5 || idx % 2 === 1) {
    const distractor = pickRandom(
      pool.filter((n) => n.id !== noun.id),
      rng
    );
    return {
      id: `dyn-art-wb-${idx}-${noun.id}`,
      type: "word-bank",
      prompt: isEn
        ? `Build in Quenya: «${localPhrase}»`
        : `Monte em Quenya: «${localPhrase}»`,
      bank: shuffleWithRng(["i", noun.word, distractor.word], rng),
      answerTokens: ["i", noun.word],
      explanation: isEn
        ? `In Quenya, «i» precedes the noun: ${quenyaPhrase} (${localPhrase}).`
        : `Em Quenya usa-se «i» antes do substantivo: ${quenyaPhrase} (${localPhrase}).`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: ["rule:article-i"],
      isDynamic: true,
    };
  }

  const others = shuffleWithRng(
    pool.filter((n) => n.id !== noun.id),
    rng
  ).slice(0, 3);
  const { options, correctIndex } = buildChoiceOptions(
    localPhrase,
    others.map((o) => (isEn ? enDefSg(o) : ptDefSg(o))),
    rng
  );
  return {
    id: `dyn-art-mc-${idx}-${noun.id}`,
    type: "multiple-choice",
    prompt: isEn
      ? `What does «${quenyaPhrase}» mean?`
      : `O que significa «${quenyaPhrase}»?`,
    options,
    correctIndex,
    explanation: isEn
      ? `«i» is the definite article and «${noun.word}» means «${noun.enSg}».`
      : `«i» é o artigo definido e «${noun.word}» significa «${noun.ptSg}».`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: ["rule:article-i"],
    isDynamic: true,
  };
}

function buildPluralExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const plural = pluralizeNoun(noun.word, noun.stem);
  const ruleId = /ë$/i.test(noun.word) || !/[aeiouáéíóú]$/i.test(noun.stem ?? noun.word)
    ? "rule:plural-i"
    : "rule:plural-r";
  const mastery = getAverageMastery([noun.id, ruleId], memoryMap);
  const localPl = isEn ? enDefPl(noun) : ptDefPl(noun);

  if (mastery >= 3.2) {
    return {
      id: `dyn-pl-type-${idx}-${noun.id}`,
      type: "typing",
      prompt: isEn
        ? `Type in Quenya: «${localPl}»`
        : `Digite em Quenya: «${localPl}»`,
      acceptedAnswers: [`i ${plural}`, plural],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `The plural of «${noun.word}» is «${plural}» (${localPl}).`
        : `Plural de «${noun.word}» é «${plural}» (${localPl}).`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId, "rule:article-i"],
      isDynamic: true,
    };
  }

  if (mastery >= 1.5 || idx % 2 === 1) {
    const distractors = getPluralDistractors(noun.word, noun.stem);
    const { options, correctIndex } = buildChoiceOptions(
      plural,
      distractors,
      rng
    );
    return {
      id: `dyn-pl-fb-${idx}-${noun.id}`,
      type: "fill-blank",
      prompt: isEn
        ? `Complete with the correct plural of «${noun.word}» (${localPl}):`
        : `Complete com o plural correto de «${noun.word}» (${localPl}):`,
      sentenceBefore: "i ",
      sentenceAfter: "",
      options,
      correctIndex,
      explanation: isEn
        ? `Nouns like «${noun.word}» form their plural as «${plural}».`
        : `Substantivos como «${noun.word}» formam o plural como «${plural}».`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const distractors = getPluralDistractors(noun.word, noun.stem);
  const { options, correctIndex } = buildChoiceOptions(plural, distractors, rng);
  return {
    id: `dyn-pl-mc-${idx}-${noun.id}`,
    type: "multiple-choice",
    prompt: isEn
      ? `What is the plural of «${noun.word}» (${noun.enSg})?`
      : `Qual é o plural de «${noun.word}» (${noun.ptSg})?`,
    options,
    correctIndex,
    explanation: isEn
      ? `«${noun.word}» in the plural is «${plural}» (${noun.enPl}).`
      : `«${noun.word}» no plural fica «${plural}» (${noun.ptPl}).`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildNominalCaseExercise(
  idx: number,
  targetCase: "genitive" | "allative" | "locative" | "ablative",
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const places = COURSE_NOUNS.filter(
    (n) => n.unit <= maxUnit && n.tags.includes("place")
  );
  const peopleOrObjects = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);

  if (targetCase === "genitive") {
    const NATURAL_GENITIVE_PAIRS: Array<{ ownerId: string; possessedId: string }> = [
      { ownerId: "lex:lome", possessedId: "lex:elen" },
      { ownerId: "lex:alda", possessedId: "lex:lasse" },
      { ownerId: "lex:alda", possessedId: "lex:yave" },
      { ownerId: "lex:eare", possessedId: "lex:cirya" },
      { ownerId: "lex:taure", possessedId: "lex:malle" },
    ];
    const availableCurated = NATURAL_GENITIVE_PAIRS.filter((pair) => {
      const o = peopleOrObjects.find((n) => n.id === pair.ownerId);
      const p = peopleOrObjects.find((n) => n.id === pair.possessedId);
      return Boolean(o && p);
    });

    let owner: CourseNoun;
    let possessed: CourseNoun;
    if (availableCurated.length > 0 && idx % 4 === 0) {
      const picked = pickRandom(availableCurated, rng);
      owner = peopleOrObjects.find((n) => n.id === picked.ownerId)!;
      possessed = peopleOrObjects.find((n) => n.id === picked.possessedId)!;
    } else {
      const personOwners = peopleOrObjects.filter((n) =>
        n.tags.includes("person")
      );
      owner = pickAdaptiveItem(
        personOwners.length > 0 ? personOwners : peopleOrObjects,
        memoryMap,
        rng
      );
      const possessable = peopleOrObjects.filter(
        (n) =>
          n.id !== owner.id &&
          !n.tags.includes("person") &&
          !n.tags.includes("time") &&
          n.id !== "lex:eare" &&
          n.id !== "lex:malle" &&
          n.tags.some((t) =>
            ["object", "place", "food", "drink", "animal"].includes(t)
          )
      );
      possessed = pickRandom(
        possessable.length > 0
          ? possessable
          : peopleOrObjects.filter((n) => n.id !== owner.id),
        rng
      );
    }
    const ownerGen = inflectGenitive(owner.word, owner.stem);
    const quenyaPhrase = `i ${ownerGen} ${possessed.word}`;
    const localPhrase = isEn
      ? `${enDefSg(possessed)} ${enOfSg(owner)}`
      : `${ptDefSg(possessed)} ${ptDeSg(owner)}`;
    const ownerOf = isEn ? enOfSg(owner) : ptDeSg(owner);
    const mastery = getAverageMastery(
      [owner.id, possessed.id, "rule:genitive"],
      memoryMap
    );

    if (mastery >= 3.2) {
      return {
        id: `dyn-gen-type-${idx}-${owner.id}-${possessed.id}`,
        type: "typing",
        prompt: isEn
          ? `Translate into Quenya: «${localPhrase}»`
          : `Traduza para Quenya: «${localPhrase}»`,
        acceptedAnswers: [quenyaPhrase],
        placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
        explanation: isEn
          ? `The genitive in -o marks possession: «${ownerGen}» (${ownerOf}).`
          : `O genitivo em -o indica posse: «${ownerGen}» (${ownerOf}).`,
        lookupWords: [owner.word, possessed.word],
        lexemeIds: [owner.id, possessed.id],
        grammarRules: ["rule:genitive"],
        isDynamic: true,
      };
    }

    const distractors = getCaseDistractors(owner.word, "genitive", owner.stem);
    const { options, correctIndex } = buildChoiceOptions(
      ownerGen,
      distractors,
      rng
    );
    return {
      id: `dyn-gen-fb-${idx}-${owner.id}-${possessed.id}`,
      type: "fill-blank",
      prompt: isEn
        ? `Complete with the genitive to form «${localPhrase}»:`
        : `Complete com o genitivo para formar «${localPhrase}»:`,
      sentenceBefore: "i ",
      sentenceAfter: ` ${possessed.word}`,
      options,
      correctIndex,
      explanation: isEn
        ? `«${owner.word}» in the genitive is «${ownerGen}» (${ownerOf}).`
        : `«${owner.word}» no genitivo fica «${ownerGen}» (${ownerOf}).`,
      lookupWords: [owner.word, possessed.word],
      lexemeIds: [owner.id, possessed.id],
      grammarRules: ["rule:genitive"],
      isDynamic: true,
    };
  }

  // allative, locative, ablative with places
  const place = pickAdaptiveItem(places, memoryMap, rng);
  const inflected =
    targetCase === "allative"
      ? inflectAllative(place.word, place.stem)
      : targetCase === "locative"
      ? inflectLocative(place.word, place.stem)
      : inflectAblative(place.word, place.stem);

  const ruleId = `rule:${targetCase}`;
  const localPhrase = isEn
    ? targetCase === "allative"
      ? enToSg(place)
      : targetCase === "locative"
      ? enInSg(place)
      : `from the ${place.enSg} (origin)`
    : targetCase === "allative"
    ? ptParaSg(place)
    : targetCase === "locative"
    ? ptEmSg(place)
    : `${ptDeSg(place)} (saindo de)`;

  const mastery = getAverageMastery([place.id, ruleId], memoryMap);
  if (mastery >= 3.2) {
    return {
      id: `dyn-${targetCase}-type-${idx}-${place.id}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya: «${localPhrase}»`
        : `Traduza para Quenya: «${localPhrase}»`,
      acceptedAnswers: [`i ${inflected}`, inflected],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `«${place.word}» inflected is «${inflected}» (${localPhrase}).`
        : `«${place.word}» flexionado fica «${inflected}» (${localPhrase}).`,
      lookupWords: [place.word],
      lexemeIds: [place.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const distractors = getCaseDistractors(place.word, targetCase, place.stem);
  const { options, correctIndex } = buildChoiceOptions(
    inflected,
    distractors,
    rng
  );
  return {
    id: `dyn-${targetCase}-fb-${idx}-${place.id}`,
    type: "fill-blank",
    prompt: isEn
      ? `Choose the correct form for «${localPhrase}»:`
      : `Escolha a forma correta para «${localPhrase}»:`,
    sentenceBefore: "i ",
    sentenceAfter: "",
    options,
    correctIndex,
    explanation: isEn
      ? `The proper suffix turns «${place.word}» into «${inflected}».`
      : `O sufixo adequado transforma «${place.word}» em «${inflected}».`,
    lookupWords: [place.word],
    lexemeIds: [place.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildVerbSentenceExercise(
  idx: number,
  tense: VerbTense,
  maxUnit: number,
  includePronoun: boolean,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
  const verb = pickAdaptiveItem(verbs, memoryMap, rng);
  const subject: VerbSubject = includePronoun
    ? pickRandom(["1sg", "2sg"], rng)
    : "3sg";
  const noun = pickCompatibleNounForVerb(
    verb,
    maxUnit,
    memoryMap,
    rng,
    subject === "3sg" ? "lex:aran" : undefined
  );
  const conjugated = conjugateVerb(verb, tense, subject);

  const objectQuenya = verb.requiresAllative
    ? `i ${inflectAllative(noun.word, noun.stem)}`
    : `i ${noun.word}`;
  const objectLocal = isEn
    ? verb.requiresAllative
      ? enToSg(noun)
      : enDefSg(noun)
    : verb.requiresAllative
    ? ptParaSg(noun)
    : ptDefSg(noun);

  const quenyaSentence =
    subject === "3sg"
      ? `i aran ${conjugated} ${objectQuenya}`
      : `${conjugated} ${objectQuenya}`;
  const localVerb = getVerbTranslation(verb, tense, subject, locale);
  const localSentence = isEn
    ? subject === "3sg"
      ? `the king ${localVerb} ${objectLocal}`
      : `${subject === "1sg" ? "I " : ""}${localVerb} ${objectLocal}`.trim()
    : subject === "3sg"
    ? `o rei ${localVerb} ${objectLocal}`
    : `${subject === "1sg" ? "eu " : ""}${localVerb} ${objectLocal}`.trim();

  const ruleId = `rule:tense-${tense}`;
  const targetIds = [verb.id, noun.id, ruleId];
  if (includePronoun) targetIds.push(`rule:pronoun-${subject}`);
  const mastery = getAverageMastery(targetIds, memoryMap);

  if (mastery >= 3.2) {
    return {
      id: `dyn-verb-type-${idx}-${verb.id}-${noun.id}-${tense}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya: «${localSentence}»`
        : `Traduza para Quenya: «${localSentence}»`,
      acceptedAnswers: [quenyaSentence],
      placeholder: isEn
        ? "Type the sentence in Quenya..."
        : "Digite a frase em Quenya...",
      explanation: `«${conjugated}» (${localVerb}) + «${objectQuenya}» (${objectLocal}).`,
      lookupWords: [verb.word.replace(/-$/, ""), noun.word],
      lexemeIds: [verb.id, noun.id],
      grammarRules: includePronoun
        ? [ruleId, `rule:pronoun-${subject}`]
        : [ruleId],
      isDynamic: true,
    };
  }

  if (mastery >= 1.8 && idx % 2 === 0) {
    return {
      id: `dyn-verb-listen-${idx}-${verb.id}-${noun.id}-${tense}`,
      type: "listening",
      mode: "typing",
      prompt: isEn
        ? "Listen to the Quenya sentence and type what you heard:"
        : "Ouça a frase em Quenya e digite o que você ouviu:",
      audioText: quenyaSentence,
      acceptedAnswers: [quenyaSentence],
      placeholder: isEn
        ? "Type the sentence in Quenya..."
        : "Digite a frase em Quenya...",
      explanation: isEn
        ? `«${quenyaSentence}» means «${localSentence}».`
        : `«${quenyaSentence}» significa «${localSentence}».`,
      lookupWords: [verb.word.replace(/-$/, ""), noun.word],
      lexemeIds: [verb.id, noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  if (idx % 2 === 1) {
    const distractors = getVerbDistractors(verb, tense, subject);
    const { options, correctIndex } = buildChoiceOptions(
      conjugated,
      distractors,
      rng
    );
    return {
      id: `dyn-verb-fb-${idx}-${verb.id}-${noun.id}-${tense}`,
      type: "fill-blank",
      prompt: isEn
        ? `Complete the sentence for «${localSentence}»:`
        : `Complete a frase para «${localSentence}»:`,
      sentenceBefore: subject === "3sg" ? "i aran " : "",
      sentenceAfter: ` ${objectQuenya}`,
      options,
      correctIndex,
      explanation: isEn
        ? `The correct form of «${verb.word}» here is «${conjugated}» (${localVerb}).`
        : `A forma correta do verbo «${verb.word}» aqui é «${conjugated}» (${localVerb}).`,
      lookupWords: [verb.word.replace(/-$/, ""), noun.word],
      lexemeIds: [verb.id, noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const distractors = getVerbDistractors(verb, tense, subject).slice(0, 2);
  const bankTokens = quenyaSentence.split(" ");
  return {
    id: `dyn-verb-wb-${idx}-${verb.id}-${noun.id}-${tense}`,
    type: "word-bank",
    prompt: isEn
      ? `Build in Quenya: «${localSentence}»`
      : `Monte em Quenya: «${localSentence}»`,
    bank: shuffleWithRng([...bankTokens, ...distractors], rng),
    answerTokens: bankTokens,
    explanation: `«${quenyaSentence}» = «${localSentence}».`,
    lookupWords: [verb.word.replace(/-$/, ""), noun.word],
    lexemeIds: [verb.id, noun.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildAdjectiveExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const adj = pickCompatibleAdjectiveForNoun(noun, memoryMap, rng);
  const isPlural = idx % 2 === 1;

  const quenyaAdj = isPlural ? pluralizeAdjective(adj.word) : adj.word;
  const quenyaNoun = isPlural ? pluralizeNoun(noun.word, noun.stem) : noun.word;
  const quenyaPhrase = `i ${quenyaAdj} ${quenyaNoun}`;
  const localPhrase = isEn
    ? isPlural
      ? enNounWithAdjPl(noun, adj)
      : enNounWithAdjSg(noun, adj)
    : isPlural
    ? ptNounWithAdjPl(noun, adj)
    : ptNounWithAdjSg(noun, adj);

  const mastery = getAverageMastery(
    [adj.id, noun.id, "rule:adj-agreement"],
    memoryMap
  );

  if (mastery >= 3.0) {
    return {
      id: `dyn-adj-type-${idx}-${adj.id}-${noun.id}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya: «${localPhrase}»`
        : `Traduza para Quenya: «${localPhrase}»`,
      acceptedAnswers: [quenyaPhrase],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `In Quenya, the adjective precedes the noun and agrees in number: «${quenyaPhrase}» (${localPhrase}).`
        : `Em Quenya o adjetivo vem antes do substantivo e concorda em número: «${quenyaPhrase}» (${localPhrase}).`,
      lookupWords: [adj.word, noun.word],
      lexemeIds: [adj.id, noun.id],
      grammarRules: ["rule:adj-agreement"],
      isDynamic: true,
    };
  }

  const wrongAdj = isPlural ? adj.word : pluralizeAdjective(adj.word);
  const otherAdjs = shuffleWithRng(
    COURSE_ADJECTIVES.filter((a) => a.id !== adj.id),
    rng
  )
    .slice(0, 2)
    .map((a) => (isPlural ? pluralizeAdjective(a.word) : a.word));

  const { options, correctIndex } = buildChoiceOptions(
    quenyaAdj,
    [wrongAdj, ...otherAdjs],
    rng
  );
  return {
    id: `dyn-adj-fb-${idx}-${adj.id}-${noun.id}`,
    type: "fill-blank",
    prompt: isEn
      ? `Complete with the agreeing adjective for «${localPhrase}»:`
      : `Complete com o adjetivo concordando para «${localPhrase}»:`,
    sentenceBefore: "i ",
    sentenceAfter: ` ${quenyaNoun}`,
    options,
    correctIndex,
    explanation: isEn
      ? `Since «${quenyaNoun}» is ${isPlural ? "plural" : "singular"}, the adjective becomes «${quenyaAdj}» (${adj.en}).`
      : `Como «${quenyaNoun}» está no ${isPlural ? "plural" : "singular"}, o adjetivo fica «${quenyaAdj}» (${isPlural ? ptAdjPl(adj, noun) : noun.ptGender === "f" ? adj.ptF : adj.ptM}).`,
    lookupWords: [adj.word, noun.word],
    lexemeIds: [adj.id, noun.id],
    grammarRules: ["rule:adj-agreement"],
    isDynamic: true,
  };
}

function buildComplementaryCaseExercise(
  idx: number,
  targetCase: "dative" | "possessive" | "instrumental",
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form =
    targetCase === "dative"
      ? inflectDative(noun.word, noun.stem)
      : targetCase === "possessive"
      ? inflectPossessive(noun.word, noun.stem)
      : inflectInstrumental(noun.word, noun.stem);
  const localLabel = isEn
    ? targetCase === "dative"
      ? enToSg(noun)
      : targetCase === "possessive"
      ? enBelongingToSg(noun)
      : enWithSg(noun)
    : targetCase === "dative"
    ? ptParaSg(noun)
    : targetCase === "possessive"
    ? ptPosseSg(noun)
    : ptComSg(noun);
  const caseLabel = isEn
    ? targetCase === "dative"
      ? "dative"
      : targetCase === "possessive"
      ? "possessive"
      : "instrumental"
    : targetCase === "dative"
    ? "dativo"
    : targetCase === "possessive"
    ? "possessivo"
    : "instrumental";
  const caseWithSuffix = isEn
    ? targetCase === "dative"
      ? "dative (-n/-en)"
      : targetCase === "possessive"
      ? "possessive (-va/-wa)"
      : "instrumental (-nen/-enen)"
    : targetCase === "dative"
    ? "dativo (-n/-en)"
    : targetCase === "possessive"
    ? "possessivo (-va/-wa)"
    : "instrumental (-nen/-enen)";
  const ruleId = `rule:case-${targetCase}`;
  const mastery = getAverageMastery([noun.id, ruleId], memoryMap);
  const distractors = getCaseDistractors(noun.word, targetCase, noun.stem);

  const dativeFunctionNote =
    targetCase === "dative"
      ? isEn
        ? " (recipient / dative)"
        : " (destinatário / dativo)"
      : "";

  if (idx % 3 === 1) {
    return {
      id: `dyn-ccase-type-${idx}-${targetCase}-${noun.id}`,
      type: "typing",
      prompt:
        mastery < 1.5
          ? isEn
            ? `Inflect «${noun.word}» in the ${caseLabel} case («${localLabel}»):`
            : `Flexione «${noun.word}» no caso ${caseLabel} («${localLabel}»):`
          : isEn
          ? `Translate into Quenya${dativeFunctionNote}: «${localLabel}»`
          : `Traduza para Quenya${dativeFunctionNote}: «${localLabel}»`,
      acceptedAnswers: [form, `i ${form}`],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `In the ${caseWithSuffix} case, «${noun.word}» becomes «${form}» (${localLabel}).`
        : `No ${caseWithSuffix}, «${noun.word}» torna-se «${form}» (${localLabel}).`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  if (idx % 3 === 2) {
    const candidates = isEn
      ? [enOfSg(noun), enInSg(noun), enDefPl(noun), enWithSg(noun), enToSg(noun)]
      : [ptDeSg(noun), ptEmSg(noun), ptDefPl(noun), ptComSg(noun), ptParaSg(noun)];
    const { options, correctIndex } = buildChoiceOptions(
      localLabel,
      candidates,
      rng
    );
    return {
      id: `dyn-ccase-listen-${idx}-${targetCase}-${noun.id}`,
      type: "listening",
      mode: "choice",
      prompt: isEn
        ? "Listen to the Quenya form and choose its meaning:"
        : "Ouça a forma em Quenya e escolha o significado:",
      audioText: form,
      options,
      correctIndex,
      explanation: isEn
        ? `«${form}» is the ${caseWithSuffix} of «${noun.word}» (${localLabel}).`
        : `«${form}» é o ${caseWithSuffix} de «${noun.word}» (${localLabel}).`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
  return {
    id: `dyn-ccase-fb-${idx}-${targetCase}-${noun.id}`,
    type: "fill-blank",
    prompt:
      mastery < 1.5
        ? isEn
          ? `Complete with the ${caseLabel} case («${localLabel}»):`
          : `Complete com o caso ${caseLabel} («${localLabel}»):`
        : isEn
        ? `Complete the phrase for «${localLabel}»${dativeFunctionNote}:`
        : `Complete a frase para «${localLabel}»${dativeFunctionNote}:`,
    sentenceBefore: "i",
    sentenceAfter: "",
    options,
    correctIndex,
    explanation: isEn
      ? `«${noun.word}» in the ${caseWithSuffix} is «${form}».`
      : `«${noun.word}» no ${caseWithSuffix} é «${form}».`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildPrepositionExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 2 === 0) {
    const pairs = shuffleWithRng(COURSE_PREPOSITIONS, rng).slice(0, 4);
    return {
      id: `dyn-prep-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the Quenya prepositions:"
        : "Relacione as preposições do Quenya:",
      pairs: pairs.map((p) => ({ quenya: p.quenya, pt: isEn ? p.en : p.pt })),
      explanation: isEn
        ? "Spatial and comitative prepositions documented in Eldamo."
        : "Preposições espaciais e de companhia validadas no Eldamo.",
      lookupWords: pairs.map((p) => p.quenya),
      lexemeIds: pairs.map((p) => p.id),
      grammarRules: ["rule:prepositions"],
      isDynamic: true,
    };
  }

  const prep = pickAdaptiveItem(COURSE_PREPOSITIONS, memoryMap, rng);
  const nounPool =
    prep.id === "prep:as"
      ? COURSE_NOUNS.filter(
          (n) =>
            n.unit <= maxUnit &&
            (n.tags.includes("person") || n.tags.includes("animal"))
        )
      : COURSE_NOUNS.filter(
          (n) => n.unit <= maxUnit && n.tags.includes("place")
        );
  const noun = pickAdaptiveItem(
    nounPool.length > 0 ? nounPool : COURSE_NOUNS,
    memoryMap,
    rng
  );
  const nounForm =
    prep.governsCase === "ablative"
      ? inflectAblative(noun.word, noun.stem)
      : prep.governsCase === "genitive"
      ? inflectGenitive(noun.word, noun.stem)
      : noun.word;
  const answerTokens = [prep.quenya, "i", nounForm];
  const distractors = COURSE_PREPOSITIONS.filter((p) => p.id !== prep.id)
    .slice(0, 2)
    .map((p) => p.quenya);
  const prepGloss = isEn ? prep.en : prep.pt;
  const prepPhrase = isEn
    ? enPrepWithNoun(prep, noun)
    : ptPrepWithNoun(prep, noun);
  const prepNote = isEn ? prep.noteEn : prep.note;

  return {
    id: `dyn-prep-wb-${idx}-${prep.id}-${noun.id}`,
    type: "word-bank",
    prompt: isEn
      ? `Build in Quenya: «${prepPhrase}»`
      : `Monte em Quenya: «${prepPhrase}»`,
    bank: shuffleWithRng([...answerTokens, ...distractors], rng),
    answerTokens,
    explanation: isEn
      ? `«${prep.quenya}» means «${prepGloss}». ${prepNote}`
      : `«${prep.quenya}» significa «${prepGloss}». ${prepNote}`,
    lookupWords: [prep.quenya, noun.word],
    lexemeIds: [prep.id, noun.id],
    grammarRules: ["rule:prepositions"],
    isDynamic: true,
  };
}

function buildDualPartitiveExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const isDual = idx % 2 === 0;
  const concretePool = COURSE_NOUNS.filter(
    (n) => n.unit <= maxUnit && !n.tags.includes("abstract")
  );
  const pool =
    concretePool.length > 0
      ? concretePool
      : COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form = isDual
    ? inflectDual(noun.word, noun.stem, Boolean(noun.naturalPair))
    : inflectPartitivePlural(noun.word, noun.stem);
  const localLabel = isEn
    ? isDual
      ? enDual(noun)
      : enPartitive(noun)
    : isDual
    ? ptDual(noun)
    : ptPartitivo(noun);
  const ruleId = isDual ? "rule:dual" : "rule:partitive";
  const distractors = getDualPartitiveDistractors(
    noun.word,
    form,
    noun.stem,
    Boolean(noun.naturalPair)
  );

  if (idx % 4 === 3) {
    return {
      id: `dyn-dp-type-${idx}-${noun.id}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya («${localLabel}» — ${isDual ? "dual" : "partitive"}):`
        : `Traduza para Quenya («${localLabel}» — ${isDual ? "dual" : "partitivo"}):`,
      acceptedAnswers: [form, `i ${form}`],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `«${form}» is the ${isDual ? "dual (-u/-t)" : "partitive (-li/-eli)"} form of «${noun.word}».`
        : `«${form}» é a forma ${isDual ? "dual (-u/-t)" : "partitiva (-li/-eli)"} de «${noun.word}».`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
  return {
    id: `dyn-dp-mc-${idx}-${noun.id}`,
    type: "multiple-choice",
    prompt: isEn
      ? `Which form expresses «${localLabel}» (${isDual ? "dual" : "partitive plural"} of «${noun.word}»)?`
      : `Qual forma expressa «${localLabel}» (${isDual ? "dual" : "plural partitivo"} de «${noun.word}»)?`,
    options,
    correctIndex,
    explanation: `«${noun.word}» → «${form}» (${localLabel}).`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildNumeralComparisonExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    const picked = shuffleWithRng(COURSE_NUMERALS, rng).slice(0, 4);
    return {
      id: `dyn-num-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the Quenya numerals:"
        : "Relacione os numerais em Quenya:",
      pairs: picked.map((n) => ({
        quenya: n.cardinal,
        pt: `${isEn ? n.enCard : n.ptCard} (${n.value})`,
      })),
      explanation: isEn
        ? "Cardinals from 1 to 10 verified in Eldamo."
        : "Cardinais de 1 a 10 conforme o Eldamo.",
      lookupWords: picked.map((n) => n.cardinal),
      lexemeIds: picked.map((n) => n.id),
      grammarRules: ["rule:numerals"],
      isDynamic: true,
    };
  }

  if (idx % 3 === 1) {
    const num = pickAdaptiveItem(COURSE_NUMERALS, memoryMap, rng);
    const others = COURSE_NUMERALS.filter((n) => n.id !== num.id).map(
      (n) => n.cardinal
    );
    const { options, correctIndex } = buildChoiceOptions(
      num.cardinal,
      others,
      rng
    );
    const card = isEn ? num.enCard : num.ptCard;
    const ord = isEn ? num.enOrd : num.ptOrd;
    return {
      id: `dyn-num-mc-${idx}-${num.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? `How do you say the number «${card}» (${num.value}) in Quenya?`
        : `Como se diz o número «${card}» (${num.value}) em Quenya?`,
      options,
      correctIndex,
      explanation: `«${num.cardinal}» = ${card}${num.ordinal ? ` (ordinal: ${num.ordinal} = ${ord})` : ""}.`,
      lookupWords: [num.cardinal],
      lexemeIds: [num.id],
      grammarRules: ["rule:numerals"],
      isDynamic: true,
    };
  }

  const adj = pickAdaptiveItem(COURSE_ADJECTIVES, memoryMap, rng);
  const nounPool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const compatiblePool = nounPool.filter((n) =>
    n.tags.some((t) => adj.compatibleTags.includes(t))
  );
  const noun = pickAdaptiveItem(
    compatiblePool.length > 0 ? compatiblePool : nounPool,
    memoryMap,
    rng
  );
  const answerTokens = [adj.word, "lá", "i", noun.word];
  return {
    id: `dyn-comp-wb-${idx}-${adj.id}-${noun.id}`,
    type: "word-bank",
    prompt: isEn
      ? `Build the comparison in Quenya: «more ${adj.en} than ${enDefSg(noun)}»`
      : `Monte a comparação em Quenya: «mais ${adj.ptM} que ${ptDefSg(noun)}»`,
    bank: shuffleWithRng([...answerTokens, "or", "nu"], rng),
    answerTokens,
    explanation: isEn
      ? `Comparatives in Quenya use «lá» («beyond / more than»): ${answerTokens.join(" ")}.`
      : `O comparativo em Quenya usa «lá» («além de / mais que»): ${answerTokens.join(" ")}.`,
    lookupWords: [adj.word, noun.word],
    lexemeIds: [adj.id, noun.id],
    grammarRules: ["rule:comparative"],
    isDynamic: true,
  };
}

function buildNegationQuestionImperativeExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    const pairs = shuffleWithRng(COURSE_INTERROGATIVES, rng).slice(0, 4);
    return {
      id: `dyn-int-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the interrogative terms:"
        : "Relacione os termos interrogativos:",
      pairs: pairs.map((p) => ({ quenya: p.quenya, pt: isEn ? p.en : p.pt })),
      explanation: isEn
        ? "Words used to form questions in Quenya."
        : "Palavras usadas para formular perguntas em Quenya.",
      lookupWords: pairs.map((p) => p.quenya),
      lexemeIds: pairs.map((p) => p.id),
      grammarRules: ["rule:questions"],
      isDynamic: true,
    };
  }

  const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
  const verb = pickAdaptiveItem(verbs, memoryMap, rng);
  const isNegative = idx % 2 === 1;
  const imp = buildImperative(verb, isNegative);
  const distractors = [
    buildImperative(verb, !isNegative),
    conjugateVerb(verb, "present", "1sg"),
    conjugateVerb(verb, "future", "2sg"),
  ];

  if (idx % 3 === 1) {
    const { options, correctIndex } = buildChoiceOptions(imp, distractors, rng);
    const bareInf = verb.enInf.replace(/^to /, "");
    return {
      id: `dyn-imp-mc-${idx}-${verb.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? isNegative
          ? `Which phrase is the negative imperative («do not ${bareInf}!»)?`
          : `Which phrase is the affirmative imperative («${bareInf}!»)?`
        : isNegative
        ? `Qual frase é o imperativo negativo («não ${verb.ptInf}!»)?`
        : `Qual frase é o imperativo afirmativo («${verb.ptInf}!»)?`,
      options,
      correctIndex,
      explanation: isEn
        ? isNegative
          ? `Use «áva» + aorist to forbid: «${imp}!».`
          : `Use «á» + aorist to command/request: «${imp}!».`
        : isNegative
        ? `Use «áva» + aoristo para proibir: «${imp}!».`
        : `Use «á» + aoristo para ordenar/pedir: «${imp}!».`,
      lookupWords: [verb.word],
      lexemeIds: [verb.id],
      grammarRules: [isNegative ? "rule:negation" : "rule:imperative"],
      isDynamic: true,
    };
  }

  const noun = pickCompatibleNounForVerb(verb, maxUnit, memoryMap, rng);
  const vForm = conjugateVerb(verb, "present", "2sg");
  const objForm = verb.requiresAllative
    ? inflectAllative(noun.word, noun.stem)
    : noun.word;
  const answerTokens = ["ma", vForm, "i", objForm];
  return {
    id: `dyn-q-wb-${idx}-${verb.id}-${noun.id}`,
    type: "word-bank",
    prompt: isEn
      ? `Build the question in Quenya: «${verb.enPresent2sg.replace(/^you are /, "are you ")} ${verb.requiresAllative ? enToSg(noun) : enDefSg(noun)}?»`
      : `Monte a pergunta em Quenya: «${verb.ptPresent2sg} ${verb.requiresAllative ? ptParaSg(noun) : ptDefSg(noun)}?»`,
    bank: shuffleWithRng([...answerTokens, "lá", "áva"], rng),
    answerTokens,
    explanation: isEn
      ? `«Ma» introduces yes/no questions in Quenya: ${answerTokens.join(" ")}?`
      : `«Ma» inicia perguntas de sim/não em Quenya: ${answerTokens.join(" ")}?`,
    lookupWords: [verb.word, noun.word],
    lexemeIds: [verb.id, noun.id],
    grammarRules: ["rule:questions"],
    isDynamic: true,
  };
}

function buildPossessivePronounExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const persons: PossessivePerson[] = ["1sg", "2sg", "3sg", "1pl-excl", "3pl"];
  const person = persons[idx % persons.length];
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form = inflectPossessiveSuffix(noun.word, person, noun.stem);
  const localLabel = isEn
    ? enPossessivePerson(noun, person)
    : ptPossessivoPessoa(noun, person);

  if (idx % 3 === 1) {
    const pluralSubjects: Array<{
      sub: VerbSubject;
      label: string;
    }> = isEn
      ? [
          { sub: "1pl-incl", label: "we (incl.)" },
          { sub: "1pl-excl", label: "we (excl.)" },
          { sub: "2pl", label: "you (pl.)" },
          { sub: "3pl", label: "they" },
        ]
      : [
          { sub: "1pl-incl", label: "nós (incl.)" },
          { sub: "1pl-excl", label: "nós (excl.)" },
          { sub: "2pl", label: "vocês" },
          { sub: "3pl", label: "eles(as)" },
        ];
    const picked = pluralSubjects[idx % pluralSubjects.length];
    const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
    const verb = pickAdaptiveItem(verbs, memoryMap, rng);
    const vForm = conjugateVerb(verb, "present", picked.sub);
    const others = pluralSubjects
      .filter((s) => s.sub !== picked.sub)
      .map((s) => conjugateVerb(verb, "present", s.sub));
    const { options, correctIndex } = buildChoiceOptions(vForm, others, rng);

    return {
      id: `dyn-plsubj-mc-${idx}-${verb.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? `Which form expresses «${picked.label}» with «${verb.enInf}» (present)?`
        : `Qual forma expressa «${picked.label}» com o verbo «${verb.ptInf}» (presente)?`,
      options,
      correctIndex,
      explanation: isEn
        ? `In the present with subject «${picked.label}», «${verb.word}» takes a plural suffix → «${vForm}».`
        : `No presente com sujeito «${picked.label}», «${verb.word}» recebe sufixo plural → «${vForm}».`,
      lookupWords: [verb.word],
      lexemeIds: [verb.id],
      grammarRules: ["rule:plural-pronouns"],
      isDynamic: true,
    };
  }

  const distractors = getPossessiveDistractors(noun.word, person, noun.stem);
  if (idx % 3 === 2) {
    return {
      id: `dyn-poss-type-${idx}-${noun.id}-${person}`,
      type: "typing",
      prompt: isEn
        ? `Translate into Quenya: «${localLabel}»`
        : `Traduza para Quenya: «${localLabel}»`,
      acceptedAnswers: [form],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `Possessive suffix attached to «${noun.word}» → «${form}».`
        : `Sufixo possessivo anexado a «${noun.word}» → «${form}».`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: ["rule:possessive-suffix"],
      isDynamic: true,
    };
  }

  const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
  return {
    id: `dyn-poss-mc-${idx}-${noun.id}-${person}`,
    type: "multiple-choice",
    prompt: isEn
      ? `How do you say «${localLabel}» in Quenya?`
      : `Como se diz «${localLabel}» em Quenya?`,
    options,
    correctIndex,
    explanation: isEn
      ? `«${noun.word}» + possessive suffix → «${form}».`
      : `«${noun.word}» + sufixo possessivo → «${form}».`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: ["rule:possessive-suffix"],
    isDynamic: true,
  };
}

function buildPerfectAndUVerbExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
  const uVerbs = verbs.filter((v) => v.type === "u-stem");
  const isUVerbTense = idx % 2 === 1 && uVerbs.length > 0;

  if (isUVerbTense) {
    const verb = pickAdaptiveItem(uVerbs, memoryMap, rng);
    const tenses: VerbTense[] = ["present", "past", "future", "perfect"];
    const tense = tenses[idx % tenses.length];
    const form = conjugateVerb(verb, tense, "3sg");
    const distractors = getVerbDistractors(verb, tense, "3sg");
    const tenseLabel = isEn
      ? tense === "present"
        ? "present continuous"
        : tense === "past"
        ? "past"
        : tense === "future"
        ? "future"
        : "perfect"
      : tense === "present"
      ? "presente contínuo"
      : tense === "past"
      ? "passado"
      : tense === "future"
      ? "futuro"
      : "perfeito";
    const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
    return {
      id: `dyn-uverb-mc-${idx}-${verb.id}-${tense}`,
      type: "multiple-choice",
      prompt: isEn
        ? `What is the ${tenseLabel} (3rd sg.) of the -u verb «${verb.word}» (${verb.enInf})?`
        : `Qual é o ${tenseLabel} (3ª sg.) do verbo em -u «${verb.word}» (${verb.ptInf})?`,
      options,
      correctIndex,
      explanation: isEn
        ? `For -u verbs like «${verb.word}», the ${tenseLabel} is «${form}».`
        : `Para verbos em -u como «${verb.word}», o ${tenseLabel} é «${form}».`,
      lookupWords: [verb.word.replace(/-$/, "")],
      lexemeIds: [verb.id],
      grammarRules: ["rule:u-stem-verbs"],
      isDynamic: true,
    };
  }

  const verb = pickAdaptiveItem(verbs, memoryMap, rng);
  const subject: VerbSubject = idx % 3 === 0 ? "1sg" : idx % 3 === 1 ? "2sg" : "3sg";
  const form = conjugateVerb(verb, "perfect", subject);
  const subLabel = isEn
    ? subject === "1sg"
      ? "1st sg. (I)"
      : subject === "2sg"
      ? "2nd sg. (you)"
      : "3rd sg."
    : subject === "1sg"
    ? "1ª sg. (eu)"
    : subject === "2sg"
    ? "2ª sg. (você)"
    : "3ª sg.";
  if (idx % 4 === 2) {
    return {
      id: `dyn-perf-type-${idx}-${verb.id}-${subject}`,
      type: "typing",
      prompt: isEn
        ? `Type the perfect tense (${subLabel}) of «${verb.word}» (${verb.enInf}):`
        : `Digite o tempo perfeito (${subLabel}) de «${verb.word}» (${verb.ptInf}):`,
      acceptedAnswers: [form],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `The perfect of «${verb.word}» (${subLabel}) is «${form}».`
        : `O perfeito de «${verb.word}» (${subLabel}) é «${form}».`,
      lookupWords: [verb.word.replace(/-$/, "")],
      lexemeIds: [verb.id],
      grammarRules: ["rule:tense-perfect"],
      isDynamic: true,
    };
  }
  const distractors = getVerbDistractors(verb, "perfect", subject);
  const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
  return {
    id: `dyn-perf-mc-${idx}-${verb.id}-${subject}`,
    type: "multiple-choice",
    prompt: isEn
      ? `Which form is the perfect (${subLabel}) of «${verb.word}» (${verb.enInf})?`
      : `Qual forma está no perfeito (${subLabel}) de «${verb.word}» (${verb.ptInf})?`,
    options,
    correctIndex,
    explanation: isEn
      ? `The perfect of «${verb.word}» (${subLabel}) is «${form}».`
      : `O perfeito de «${verb.word}» (${subLabel}) é «${form}».`,
    lookupWords: [verb.word.replace(/-$/, "")],
    lexemeIds: [verb.id],
    grammarRules: ["rule:tense-perfect"],
    isDynamic: true,
  };
}

function buildOptativeConditionalExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
    const verb = pickAdaptiveItem(verbs, memoryMap, rng);
    const noun = pickCompatibleNounForVerb(verb, maxUnit, memoryMap, rng);
    const opt = buildOptative(verb, "2sg");
    const obj = verb.requiresAllative
      ? inflectAllative(noun.word, noun.stem)
      : noun.word;
    const answerTokens = [...opt.split(" "), "i", obj];
    return {
      id: `dyn-opt-wb-${idx}-${verb.id}-${noun.id}`,
      type: "word-bank",
      prompt: isEn
        ? `Build the optative wish: «may ${verb.enFuture2sg} ${verb.requiresAllative ? enToSg(noun) : enDefSg(noun)}!»`
        : `Monte o desejo optativo: «que ${verb.ptFuture2sg} ${verb.requiresAllative ? ptParaSg(noun) : ptDefSg(noun)}!»`,
      bank: shuffleWithRng([...answerTokens, "qui", "lá"], rng),
      answerTokens,
      explanation: isEn
        ? `The optative mood uses «nai» + future: ${answerTokens.join(" ")}.`
        : `O modo optativo usa «nai» + futuro: ${answerTokens.join(" ")}.`,
      lookupWords: ["nai", verb.word.replace(/-$/, ""), noun.word],
      lexemeIds: [verb.id, noun.id],
      grammarRules: ["rule:optative"],
      isDynamic: true,
    };
  }

  const moodPairs = isEn
    ? [
        { quenya: "nai", pt: "may it be that / I wish" },
        { quenya: "qui", pt: "if (conditional)" },
        { quenya: "laqui", pt: "unless" },
        { quenya: "cé", pt: "maybe / in case" },
      ]
    : [
        { quenya: "nai", pt: "possa ser que / tomara" },
        { quenya: "qui", pt: "se (condicional)" },
        { quenya: "laqui", pt: "a menos que" },
        { quenya: "cé", pt: "talvez / caso" },
      ];
  if (idx % 3 === 1) {
    return {
      id: `dyn-mood-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the optative and conditional particles:"
        : "Relacione as partículas de optativo e condição:",
      pairs: moodPairs,
      explanation: isEn
        ? "Essential particles for wishes and hypotheses."
        : "Partículas fundamentais para desejos e hipóteses.",
      lookupWords: moodPairs.map((p) => p.quenya),
      lexemeIds: moodPairs.map((p) => `mood:${p.quenya}`),
      grammarRules: ["rule:conditional"],
      isDynamic: true,
    };
  }

  const target = pickRandom(moodPairs, rng);
  const { options, correctIndex } = buildChoiceOptions(
    target.pt,
    moodPairs.filter((p) => p.quenya !== target.quenya).map((p) => p.pt),
    rng
  );
  return {
    id: `dyn-mood-mc-${idx}-${target.quenya}`,
    type: "multiple-choice",
    prompt: isEn
      ? `What is the meaning of the particle «${target.quenya}»?`
      : `Qual é o significado da partícula «${target.quenya}»?`,
    options,
    correctIndex,
    explanation: isEn
      ? `«${target.quenya}» means «${target.pt}».`
      : `«${target.quenya}» significa «${target.pt}».`,
    lookupWords: [target.quenya],
    lexemeIds: [`mood:${target.quenya}`],
    grammarRules: ["rule:conditional"],
    isDynamic: true,
  };
}

function buildDemonstrativeRelativeExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    const picked = shuffleWithRng(COURSE_CONJUNCTIONS_RELATIVES, rng).slice(0, 4);
    return {
      id: `dyn-cl-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the demonstratives, relatives, and conjunctions:"
        : "Relacione os demonstrativos, relativos e conjunções:",
      pairs: picked.map((p) => ({ quenya: p.quenya, pt: isEn ? p.en : p.pt })),
      explanation: isEn
        ? "Essential connectors for subordinate and complex clauses."
        : "Conectores essenciais para orações subordinadas e complexas.",
      lookupWords: picked.map((p) => p.quenya),
      lexemeIds: picked.map((p) => p.id),
      grammarRules: ["rule:relatives"],
      isDynamic: true,
    };
  }

  if (idx % 3 === 1) {
    const item = pickAdaptiveItem(COURSE_CONJUNCTIONS_RELATIVES, memoryMap, rng);
    const others = COURSE_CONJUNCTIONS_RELATIVES.filter(
      (c) => c.id !== item.id
    ).map((c) => c.quenya);
    const { options, correctIndex } = buildChoiceOptions(
      item.quenya,
      others,
      rng
    );
    const gloss = isEn ? item.en : item.pt;
    const note = isEn ? item.noteEn : item.note;
    return {
      id: `dyn-cl-mc-${idx}-${item.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? `Which Quenya term means «${gloss}»?`
        : `Qual termo em Quenya significa «${gloss}»?`,
      options,
      correctIndex,
      explanation: `«${item.quenya}» = ${gloss}. ${note}`,
      lookupWords: [item.quenya],
      lexemeIds: [item.id],
      grammarRules: ["rule:relatives"],
      isDynamic: true,
    };
  }

  const demo = pickRandom(
    COURSE_CONJUNCTIONS_RELATIVES.filter((c) => c.category === "demonstrative"),
    rng
  );
  const nouns = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(nouns, memoryMap, rng);
  const answerTokens = [demo.quenya, noun.word];
  const demoGloss = isEn ? demo.en : demo.pt;
  const nounGloss = isEn ? noun.enSg : noun.ptSg;
  return {
    id: `dyn-demo-wb-${idx}-${demo.id}-${noun.id}`,
    type: "word-bank",
    prompt: isEn
      ? `Build in Quenya: «${demoGloss} ${nounGloss}»`
      : `Monte em Quenya: «${demoGloss} ${nounGloss}»`,
    bank: shuffleWithRng([...answerTokens, "ar", "yá"], rng),
    answerTokens,
    explanation: `«${demo.quenya}» (${demoGloss}) + «${noun.word}» (${nounGloss}).`,
    lookupWords: [demo.quenya, noun.word],
    lexemeIds: [demo.id, noun.id],
    grammarRules: ["rule:demonstratives"],
    isDynamic: true,
  };
}

function buildAdverbAuxiliaryExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    return {
      id: `dyn-aux-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the Quenya auxiliary verbs:"
        : "Conecte os verbos auxiliares em Quenya:",
      pairs: COURSE_AUXILIARIES.map((a) => ({
        quenya: a.quenya,
        pt: isEn ? a.en : a.pt,
      })),
      explanation: isEn
        ? "Auxiliaries are followed by the main verb in the aorist/infinitive."
        : "Auxiliares são seguidos pelo verbo principal no aoristo/infinitivo.",
      lookupWords: COURSE_AUXILIARIES.map((a) => a.stem),
      lexemeIds: COURSE_AUXILIARIES.map((a) => a.id),
      grammarRules: ["rule:auxiliaries"],
      isDynamic: true,
    };
  }

  if (idx % 3 === 1) {
    const adv = pickAdaptiveItem(COURSE_ADVERBS, memoryMap, rng);
    const gloss = isEn ? adv.en : adv.pt;
    const note = isEn ? adv.noteEn : adv.note;
    const others = [
      ...COURSE_ADVERBS.filter((a) => a.id !== adv.id).map((a) =>
        isEn ? a.en : a.pt
      ),
      isEn ? "yesterday" : "ontem",
      isEn ? "underneath" : "debaixo",
    ];
    const { options, correctIndex } = buildChoiceOptions(gloss, others, rng);
    return {
      id: `dyn-adv-mc-${idx}-${adv.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? `What is the meaning of the adverb «${adv.quenya}»?`
        : `Qual é o significado do advérbio «${adv.quenya}»?`,
      options,
      correctIndex,
      explanation: `«${adv.quenya}» = ${gloss}. ${note}`,
      lookupWords: [adv.quenya],
      lexemeIds: [adv.id],
      grammarRules: ["rule:adverbs"],
      isDynamic: true,
    };
  }

  const aux = pickAdaptiveItem(COURSE_AUXILIARIES, memoryMap, rng);
  const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit && v.type === "primary");
  const verb = pickAdaptiveItem(verbs, memoryMap, rng);
  const aux1sg = `${aux.stem}${aux.quenya.endsWith("a-") ? "n" : "in"}`;
  const vAor = conjugateVerb(verb, "aorist", "3sg");
  const answerTokens = [aux1sg, vAor];
  const bareEn = verb.enInf.replace(/^to /, "");
  const auxMastery = getAverageMastery([aux.id, "rule:auxiliaries"], memoryMap);
  const auxHintEn = auxMastery < 1.5 ? ` (using ${aux.quenya})` : "";
  const auxHintPt = auxMastery < 1.5 ? ` (usando ${aux.quenya})` : "";
  return {
    id: `dyn-aux-wb-${idx}-${aux.id}-${verb.id}`,
    type: "word-bank",
    prompt: isEn
      ? `Build in Quenya: «I can ${bareEn}»${auxHintEn}`
      : `Monte em Quenya: «eu consigo/posso ${verb.ptInf}»${auxHintPt}`,
    bank: shuffleWithRng([...answerTokens, "lá", "sí"], rng),
    answerTokens,
    explanation: isEn
      ? `Conjugated auxiliary («${aux1sg}») + aorist («${vAor}»). ${aux.noteEn}`
      : `Auxiliar conjugado («${aux1sg}») + aoristo («${vAor}»). ${aux.note}`,
    lookupWords: [aux.stem, verb.word.replace(/-$/, "")],
    lexemeIds: [aux.id, verb.id],
    grammarRules: ["rule:auxiliaries"],
    isDynamic: true,
  };
}

function buildParticipleGerundExercise(
  idx: number,
  maxUnit: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  const verbs = COURSE_VERBS.filter((v) => v.unit <= maxUnit);
  const verb = pickAdaptiveItem(verbs, memoryMap, rng);
  const mode = idx % 3 === 0 ? "active" : idx % 3 === 1 ? "passive" : "gerund";
  const form =
    mode === "active"
      ? buildActiveParticiple(verb)
      : mode === "passive"
      ? buildPassiveParticiple(verb)
      : buildGerund(verb);
  const label = isEn
    ? mode === "active"
      ? "active participle"
      : mode === "passive"
      ? "passive participle"
      : "gerund"
    : mode === "active"
    ? "particípio ativo"
    : mode === "passive"
    ? "particípio passivo"
    : "gerúndio";
  const ruleId = mode === "gerund" ? "rule:gerund" : "rule:participles";
  const inf = isEn ? verb.enInf : verb.ptInf;

  if (idx % 4 === 3) {
    return {
      id: `dyn-part-type-${idx}-${verb.id}-${mode}`,
      type: "typing",
      prompt: isEn
        ? `Type the ${label} of «${verb.word}» (${inf}):`
        : `Digite o ${label} de «${verb.word}» (${inf}):`,
      acceptedAnswers: [form],
      placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
      explanation: isEn
        ? `The ${label} of «${verb.word}» is «${form}».`
        : `O ${label} de «${verb.word}» é «${form}».`,
      lookupWords: [verb.word.replace(/-$/, "")],
      lexemeIds: [verb.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  const distractors = getParticipleDistractors(verb, form);
  const { options, correctIndex } = buildChoiceOptions(form, distractors, rng);
  return {
    id: `dyn-part-mc-${idx}-${verb.id}-${mode}`,
    type: "multiple-choice",
    prompt: isEn
      ? `Which form is the ${label} of «${verb.word}» (${inf})?`
      : `Qual forma é o ${label} de «${verb.word}» (${inf})?`,
    options,
    correctIndex,
    explanation: isEn
      ? `The regular ${label} of «${verb.word}» is «${form}».`
      : `O ${label} regular de «${verb.word}» é «${form}».`,
    lookupWords: [verb.word.replace(/-$/, "")],
    lexemeIds: [verb.id],
    grammarRules: [ruleId],
    isDynamic: true,
  };
}

function buildDerivationExercise(
  idx: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  const isEn = locale === "en-GB";
  if (idx % 3 === 0) {
    const picked = shuffleWithRng(COURSE_DERIVATIONS, rng).slice(0, 4);
    return {
      id: `dyn-der-match-${idx}`,
      type: "matching",
      prompt: isEn
        ? "Match the derived words with their meanings:"
        : "Relacione as palavras derivadas aos seus significados:",
      pairs: picked.map((d) => ({ quenya: d.derived, pt: isEn ? d.en : d.pt })),
      explanation: isEn
        ? "Productive affixes (-ima, -inqua, ú-, -indo, -nwa) expand the lexicon."
        : "Afixos produtivos (-ima, -inqua, ú-, -indo, -nwa) ampliam o léxico.",
      lookupWords: picked.map((d) => d.derived),
      lexemeIds: picked.map((d) => d.id),
      grammarRules: ["rule:derivation"],
      isDynamic: true,
    };
  }

  const item = pickAdaptiveItem(COURSE_DERIVATIONS, memoryMap, rng);
  const gloss = isEn ? item.en : item.pt;
  const base = isEn ? item.baseEn : item.base;
  const note = isEn ? item.noteEn : item.note;
  if (idx % 3 === 1) {
    const others = COURSE_DERIVATIONS.filter((d) => d.id !== item.id).map(
      (d) => (isEn ? d.en : d.pt)
    );
    const { options, correctIndex } = buildChoiceOptions(gloss, others, rng);
    return {
      id: `dyn-der-mc-${idx}-${item.id}`,
      type: "multiple-choice",
      prompt: isEn
        ? `From «${base}» + affix «${item.affix}», what does «${item.derived}» mean?`
        : `A partir de «${base}» + afixo «${item.affix}», o que significa «${item.derived}»?`,
      options,
      correctIndex,
      explanation: note,
      lookupWords: [item.derived],
      lexemeIds: [item.id],
      grammarRules: ["rule:derivation"],
      isDynamic: true,
    };
  }

  return {
    id: `dyn-der-type-${idx}-${item.id}`,
    type: "typing",
    prompt: isEn
      ? `Translate into Quenya (derived from «${base}»): «${gloss}»`
      : `Traduza para o Quenya (derivado de «${base}»): «${gloss}»`,
    acceptedAnswers: [item.derived],
    placeholder: isEn ? "Type in Quenya..." : "Digite em Quenya...",
    explanation: `${item.derived} = ${gloss}. ${note}`,
    lookupWords: [item.derived],
    lexemeIds: [item.id],
    grammarRules: ["rule:derivation"],
    isDynamic: true,
  };
}

function generateDynamicForLessonId(
  lessonId: string,
  idx: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number,
  locale: Locale
): Exercise {
  switch (lessonId) {
    case "licao-1-saudacoes":
      return buildGreetingExercise(idx, memoryMap, rng, locale);
    case "licao-2-substantivos-artigo":
      return buildNounArticleExercise(idx, 2, memoryMap, rng, locale);
    case "licao-3-plurais":
      return buildPluralExercise(idx, 3, memoryMap, rng, locale);
    case "licao-4-casos-basicos":
      return buildNominalCaseExercise(
        idx,
        idx % 2 === 0 ? "genitive" : "allative",
        3,
        memoryMap,
        rng,
        locale
      );
    case "licao-5-verbos-presente":
      return buildVerbSentenceExercise(
        idx,
        idx % 2 === 0 ? "present" : "aorist",
        4,
        false,
        memoryMap,
        rng,
        locale
      );
    case "licao-6-pronomes-frases":
      return buildVerbSentenceExercise(idx, "present", 5, true, memoryMap, rng, locale);
    case "licao-7-adjetivos":
      return buildAdjectiveExercise(idx, 5, memoryMap, rng, locale);
    case "licao-8-casos-espaciais":
      return buildNominalCaseExercise(
        idx,
        idx % 2 === 0 ? "locative" : "ablative",
        5,
        memoryMap,
        rng,
        locale
      );
    case "licao-9-passado":
      return buildVerbSentenceExercise(idx, "past", 6, true, memoryMap, rng, locale);
    case "licao-10-futuro":
      return buildVerbSentenceExercise(idx, "future", 6, true, memoryMap, rng, locale);
    case "revisao-bloco-1": {
      const pool = [
        "licao-1-saudacoes",
        "licao-2-substantivos-artigo",
        "licao-3-plurais",
        "licao-4-casos-basicos",
        "licao-5-verbos-presente",
      ];
      return generateDynamicForLessonId(
        pool[idx % pool.length],
        idx,
        memoryMap,
        rng,
        locale
      );
    }
    case "revisao-bloco-2": {
      const pool = [
        "licao-6-pronomes-frases",
        "licao-7-adjetivos",
        "licao-8-casos-espaciais",
        "licao-9-passado",
        "licao-10-futuro",
      ];
      return generateDynamicForLessonId(
        pool[idx % pool.length],
        idx,
        memoryMap,
        rng,
        locale
      );
    }
    case "licao-11-dativo-possessivo":
      return buildComplementaryCaseExercise(
        idx,
        idx % 2 === 0 ? "dative" : "possessive",
        7,
        memoryMap,
        rng,
        locale
      );
    case "licao-12-instrumental-preposicoes":
      return idx % 2 === 0
        ? buildComplementaryCaseExercise(idx, "instrumental", 7, memoryMap, rng, locale)
        : buildPrepositionExercise(idx, 7, memoryMap, rng, locale);
    case "licao-13-dual-partitivo":
      return buildDualPartitiveExercise(idx, 8, memoryMap, rng, locale);
    case "licao-14-numerais-comparacao":
      return buildNumeralComparisonExercise(idx, 8, memoryMap, rng, locale);
    case "licao-15-negacao-perguntas-imperativo":
      return buildNegationQuestionImperativeExercise(idx, 9, memoryMap, rng, locale);
    case "licao-16-possessivos-pronomes-plurais":
      return buildPossessivePronounExercise(idx, 9, memoryMap, rng, locale);
    case "revisao-bloco-3": {
      const pool = [
        "licao-11-dativo-possessivo",
        "licao-12-instrumental-preposicoes",
        "licao-13-dual-partitivo",
        "licao-14-numerais-comparacao",
        "licao-15-negacao-perguntas-imperativo",
        "licao-16-possessivos-pronomes-plurais",
      ];
      return generateDynamicForLessonId(
        pool[idx % pool.length],
        idx,
        memoryMap,
        rng,
        locale
      );
    }
    case "licao-17-perfeito-verbos-u":
      return buildPerfectAndUVerbExercise(idx, 10, memoryMap, rng, locale);
    case "licao-18-optativo-condicional":
      return buildOptativeConditionalExercise(idx, 10, memoryMap, rng, locale);
    case "licao-19-demonstrativos-relativos-conjuncoes":
      return buildDemonstrativeRelativeExercise(idx, 11, memoryMap, rng, locale);
    case "licao-20-adverbios-auxiliares":
      return buildAdverbAuxiliaryExercise(idx, 11, memoryMap, rng, locale);
    case "licao-21-participios-gerundios":
      return buildParticipleGerundExercise(idx, 12, memoryMap, rng, locale);
    case "licao-22-derivacao-frases-classicas":
      return buildDerivationExercise(idx, memoryMap, rng, locale);
    case "revisao-bloco-4": {
      const pool = [
        "licao-17-perfeito-verbos-u",
        "licao-18-optativo-condicional",
        "licao-19-demonstrativos-relativos-conjuncoes",
        "licao-20-adverbios-auxiliares",
        "licao-21-participios-gerundios",
        "licao-22-derivacao-frases-classicas",
      ];
      return generateDynamicForLessonId(
        pool[idx % pool.length],
        idx,
        memoryMap,
        rng,
        locale
      );
    }
    default:
      return buildVerbSentenceExercise(idx, "present", 6, true, memoryMap, rng, locale);
  }
}

/**
 * Monta uma sessão híbrida para a lição:
 * - Mantém os 2 primeiros exercícios fixos introdutórios de cada lição/unidade
 * - Gera dinamicamente os demais exercícios (6 para lições normais, 8 para revisões de bloco)
 *   usando a memória granular do usuário e evitando prompts repetidos.
 */
export function buildLessonSession(
  lesson: Lesson,
  memoryMap: Record<string, LexemeMemoryRecord>,
  seed: number,
  locale: Locale = "pt-BR"
): Exercise[] {
  const rng = createRng(seed);
  const introCount = Math.min(2, lesson.exercises.length);
  const introExercises = lesson.exercises
    .slice(0, introCount)
    .map((ex) => localizeExercise(ex, locale));
  const dynamicTarget = lesson.id.startsWith("revisao-bloco") ? 8 : 6;

  const seenPrompts = new Set(introExercises.map((e) => e.prompt));
  const generated: Exercise[] = [];

  let attempts = 0;
  while (generated.length < dynamicTarget && attempts < dynamicTarget * 5) {
    const candidate = generateDynamicForLessonId(
      lesson.id,
      attempts,
      memoryMap,
      rng,
      locale
    );
    attempts++;
    if (!seenPrompts.has(candidate.prompt)) {
      seenPrompts.add(candidate.prompt);
      generated.push({
        ...candidate,
        id: `${lesson.id}-${candidate.id}-${generated.length}`,
      });
    }
  }

  return [...introExercises, ...generated];
}

export const RULE_TO_LESSON: Record<string, string> = {
  "rule:greetings": "licao-1-saudacoes",
  "rule:article-i": "licao-2-substantivos-artigo",
  "rule:plural": "licao-3-plurais",
  "rule:plural-r": "licao-3-plurais",
  "rule:plural-i": "licao-3-plurais",
  "rule:case-genitive": "licao-4-casos-basicos",
  "rule:genitive": "licao-4-casos-basicos",
  "rule:case-allative": "licao-4-casos-basicos",
  "rule:allative": "licao-4-casos-basicos",
  "rule:tense-aorist": "licao-5-verbos-presente",
  "rule:tense-present": "licao-5-verbos-presente",
  "rule:pronoun-1sg": "licao-6-pronomes-frases",
  "rule:pronoun-2sg": "licao-6-pronomes-frases",
  "rule:pronoun-3sg": "licao-6-pronomes-frases",
  "rule:adj-agreement": "licao-7-adjetivos",
  "rule:case-locative": "licao-8-casos-espaciais",
  "rule:locative": "licao-8-casos-espaciais",
  "rule:case-ablative": "licao-8-casos-espaciais",
  "rule:ablative": "licao-8-casos-espaciais",
  "rule:tense-past": "licao-9-passado",
  "rule:tense-future": "licao-10-futuro",
  "rule:case-dative": "licao-11-dativo-possessivo",
  "rule:case-possessive": "licao-11-dativo-possessivo",
  "rule:case-instrumental": "licao-12-instrumental-preposicoes",
  "rule:prepositions": "licao-12-instrumental-preposicoes",
  "rule:dual": "licao-13-dual-partitivo",
  "rule:partitive": "licao-13-dual-partitivo",
  "rule:numerals": "licao-14-numerais-comparacao",
  "rule:comparative": "licao-14-numerais-comparacao",
  "rule:negation": "licao-15-negacao-perguntas-imperativo",
  "rule:questions": "licao-15-negacao-perguntas-imperativo",
  "rule:imperative": "licao-15-negacao-perguntas-imperativo",
  "rule:possessive-suffix": "licao-16-possessivos-pronomes-plurais",
  "rule:plural-pronouns": "licao-16-possessivos-pronomes-plurais",
  "rule:tense-perfect": "licao-17-perfeito-verbos-u",
  "rule:u-stem-verbs": "licao-17-perfeito-verbos-u",
  "rule:optative": "licao-18-optativo-condicional",
  "rule:conditional": "licao-18-optativo-condicional",
  "rule:demonstratives": "licao-19-demonstrativos-relativos-conjuncoes",
  "rule:relatives": "licao-19-demonstrativos-relativos-conjuncoes",
  "rule:adverbs": "licao-20-adverbios-auxiliares",
  "rule:auxiliaries": "licao-20-adverbios-auxiliares",
  "rule:participles": "licao-21-participios-gerundios",
  "rule:gerund": "licao-21-participios-gerundios",
  "rule:derivation": "licao-22-derivacao-frases-classicas",
};

const RULE_LABELS: Record<string, { pt: string; en: string }> = {
  "rule:greetings": { pt: "Saudações", en: "Greetings" },
  "rule:article-i": { pt: "Artigo «i»", en: "Article «i»" },
  "rule:plural": { pt: "Plurais", en: "Plurals" },
  "rule:plural-r": { pt: "Plural em -r", en: "Plural in -r" },
  "rule:plural-i": { pt: "Plural em -i", en: "Plural in -i" },
  "rule:case-genitive": { pt: "Caso Genitivo", en: "Genitive Case" },
  "rule:genitive": { pt: "Caso Genitivo", en: "Genitive Case" },
  "rule:case-allative": { pt: "Caso Alativo", en: "Allative Case" },
  "rule:allative": { pt: "Caso Alativo", en: "Allative Case" },
  "rule:tense-aorist": { pt: "Aoristo", en: "Aorist Tense" },
  "rule:tense-present": { pt: "Presente Contínuo", en: "Present Continuous" },
  "rule:pronoun-1sg": { pt: "Pronome 1ª sg (-n)", en: "1st sg Pronoun (-n)" },
  "rule:pronoun-2sg": { pt: "Pronome 2ª sg (-l)", en: "2nd sg Pronoun (-l)" },
  "rule:pronoun-3sg": { pt: "Pronome 3ª sg (-s)", en: "3rd sg Pronoun (-s)" },
  "rule:adj-agreement": { pt: "Concordância de Adjetivos", en: "Adjective Agreement" },
  "rule:case-locative": { pt: "Caso Locativo", en: "Locative Case" },
  "rule:locative": { pt: "Caso Locativo", en: "Locative Case" },
  "rule:case-ablative": { pt: "Caso Ablativo", en: "Ablative Case" },
  "rule:ablative": { pt: "Caso Ablativo", en: "Ablative Case" },
  "rule:tense-past": { pt: "Passado", en: "Past Tense" },
  "rule:tense-future": { pt: "Futuro (-uva)", en: "Future Tense (-uva)" },
  "rule:case-dative": { pt: "Caso Dativo", en: "Dative Case" },
  "rule:case-possessive": { pt: "Caso Possessivo", en: "Possessive Case" },
  "rule:case-instrumental": { pt: "Caso Instrumental", en: "Instrumental Case" },
  "rule:prepositions": { pt: "Preposições", en: "Prepositions" },
  "rule:dual": { pt: "Dual (-u/-t)", en: "Dual (-u/-t)" },
  "rule:partitive": { pt: "Plural Partitivo", en: "Partitive Plural" },
  "rule:numerals": { pt: "Numerais", en: "Numerals" },
  "rule:comparative": { pt: "Comparação", en: "Comparison" },
  "rule:negation": { pt: "Negação (lá/áva)", en: "Negation (lá/áva)" },
  "rule:questions": { pt: "Perguntas (ma/man)", en: "Questions (ma/man)" },
  "rule:imperative": { pt: "Imperativo (á)", en: "Imperative (á)" },
  "rule:possessive-suffix": { pt: "Sufixos Possessivos", en: "Possessive Suffixes" },
  "rule:plural-pronouns": { pt: "Pronomes Plurais", en: "Plural Pronouns" },
  "rule:tense-perfect": { pt: "Tempo Perfeito", en: "Perfect Tense" },
  "rule:u-stem-verbs": { pt: "Verbos em -u", en: "-u Stem Verbs" },
  "rule:optative": { pt: "Optativo (nai)", en: "Optative (nai)" },
  "rule:conditional": { pt: "Condicional (qui)", en: "Conditional (qui)" },
  "rule:demonstratives": { pt: "Demonstrativos", en: "Demonstratives" },
  "rule:relatives": { pt: "Relativos", en: "Relatives" },
  "rule:adverbs": { pt: "Advérbios", en: "Adverbs" },
  "rule:auxiliaries": { pt: "Verbos Auxiliares", en: "Auxiliary Verbs" },
  "rule:participles": { pt: "Particípios", en: "Participles" },
  "rule:gerund": { pt: "Gerúndio (-ië)", en: "Gerund (-ië)" },
  "rule:derivation": { pt: "Derivação", en: "Derivation" },
};

function getLexemeLessonId(id: string): string | null {
  if (COURSE_GREETINGS.some((g) => g.id === id)) return "licao-1-saudacoes";
  const noun = COURSE_NOUNS.find((n) => n.id === id);
  if (noun) {
    if (noun.unit <= 1) return "licao-2-substantivos-artigo";
    if (noun.unit === 2) return "licao-3-plurais";
    if (noun.unit === 3) return "licao-4-casos-basicos";
    if (noun.unit === 5) return "licao-8-casos-espaciais";
    if (noun.unit === 7) return "licao-11-dativo-possessivo";
    return "licao-13-dual-partitivo";
  }
  const verb = COURSE_VERBS.find((v) => v.id === id);
  if (verb) {
    if (verb.unit <= 4) return "licao-5-verbos-presente";
    if (verb.unit <= 6) return "licao-9-passado";
    return "licao-17-perfeito-verbos-u";
  }
  if (COURSE_ADJECTIVES.some((a) => a.id === id)) return "licao-7-adjetivos";
  if (COURSE_PREPOSITIONS.some((p) => p.id === id)) return "licao-12-instrumental-preposicoes";
  if (COURSE_NUMERALS.some((n) => n.id === id)) return "licao-14-numerais-comparacao";
  if (COURSE_INTERROGATIVES.some((i) => i.id === id)) return "licao-15-negacao-perguntas-imperativo";
  if (COURSE_CONJUNCTIONS_RELATIVES.some((c) => c.id === id)) return "licao-19-demonstrativos-relativos-conjuncoes";
  if (COURSE_ADVERBS.some((a) => a.id === id) || COURSE_AUXILIARIES.some((a) => a.id === id)) {
    return "licao-20-adverbios-auxiliares";
  }
  if (COURSE_DERIVATIONS.some((d) => d.id === id)) return "licao-22-derivacao-frases-classicas";
  return null;
}

/** Retorna um rótulo legível (PT-BR ou EN-GB) para um registro da memória granular. */
export function getMemoryRecordLabel(
  record: LexemeMemoryRecord,
  locale: Locale = "pt-BR"
): string {
  if (record.kind === "rule") {
    const entry = RULE_LABELS[record.id];
    if (entry) return locale === "en-GB" ? entry.en : entry.pt;
    return record.id.replace(/^rule:/, "").replace(/-/g, " ");
  }

  const greeting = COURSE_GREETINGS.find((g) => g.id === record.id);
  if (greeting) return greeting.quenya;
  const noun = COURSE_NOUNS.find((n) => n.id === record.id);
  if (noun) return noun.word;
  const verb = COURSE_VERBS.find((v) => v.id === record.id);
  if (verb) return verb.word;
  const adj = COURSE_ADJECTIVES.find((a) => a.id === record.id);
  if (adj) return adj.word;
  const prep = COURSE_PREPOSITIONS.find((p) => p.id === record.id);
  if (prep) return prep.quenya;
  const num = COURSE_NUMERALS.find((n) => n.id === record.id);
  if (num) return num.cardinal;
  const inter = COURSE_INTERROGATIVES.find((i) => i.id === record.id);
  if (inter) return inter.quenya;
  const aux = COURSE_AUXILIARIES.find((a) => a.id === record.id);
  if (aux) return aux.quenya;
  const clause = COURSE_CONJUNCTIONS_RELATIVES.find((c) => c.id === record.id);
  if (clause) return clause.quenya;
  const adv = COURSE_ADVERBS.find((a) => a.id === record.id);
  if (adv) return adv.quenya;
  const der = COURSE_DERIVATIONS.find((d) => d.id === record.id);
  if (der) return der.derived;

  return record.id.replace(/^(lex|prep|num|int|aux|cl|adv|der):/, "");
}

/**
 * Gera exercícios personalizados para a aba Revisão focando nas palavras/regras
 * mais fracas ou vencidas da memória granular do usuário.
 */
export function generatePersonalizedReviewExercises(
  memoryMap: Record<string, LexemeMemoryRecord>,
  maxUnit: number,
  count: number,
  seed: number,
  locale: Locale = "pt-BR"
): Exercise[] {
  const rng = createRng(seed);
  const nowMs = Date.now();
  const lessonIdsByUnit: Array<{ unit: number; lessonId: string }> = [
    { unit: 1, lessonId: "licao-1-saudacoes" },
    { unit: 1, lessonId: "licao-2-substantivos-artigo" },
    { unit: 2, lessonId: "licao-3-plurais" },
    { unit: 3, lessonId: "licao-4-casos-basicos" },
    { unit: 4, lessonId: "licao-5-verbos-presente" },
    { unit: 4, lessonId: "licao-6-pronomes-frases" },
    { unit: 5, lessonId: "licao-7-adjetivos" },
    { unit: 5, lessonId: "licao-8-casos-espaciais" },
    { unit: 6, lessonId: "licao-9-passado" },
    { unit: 6, lessonId: "licao-10-futuro" },
    { unit: 7, lessonId: "licao-11-dativo-possessivo" },
    { unit: 7, lessonId: "licao-12-instrumental-preposicoes" },
    { unit: 8, lessonId: "licao-13-dual-partitivo" },
    { unit: 8, lessonId: "licao-14-numerais-comparacao" },
    { unit: 9, lessonId: "licao-15-negacao-perguntas-imperativo" },
    { unit: 9, lessonId: "licao-16-possessivos-pronomes-plurais" },
    { unit: 10, lessonId: "licao-17-perfeito-verbos-u" },
    { unit: 10, lessonId: "licao-18-optativo-condicional" },
    { unit: 11, lessonId: "licao-19-demonstrativos-relativos-conjuncoes" },
    { unit: 11, lessonId: "licao-20-adverbios-auxiliares" },
    { unit: 12, lessonId: "licao-21-participios-gerundios" },
    { unit: 12, lessonId: "licao-22-derivacao-frases-classicas" },
  ];

  const safeMaxUnit = Math.max(1, maxUnit);
  const eligible = lessonIdsByUnit
    .filter((entry) => entry.unit <= safeMaxUnit)
    .map((entry) => entry.lessonId);
  const eligibleSet = new Set(eligible);

  // Prioriza lições com regras ou lexemas vencidos na memória granular
  const dueRecords = Object.values(memoryMap)
    .filter((rec) => {
      const nextMs = new Date(rec.nextReviewAt).getTime();
      return Number.isFinite(nextMs) ? nextMs <= nowMs : true;
    })
    .sort((a, b) => a.mastery - b.mastery || b.wrongCount - a.wrongCount);

  const prioritizedLessons: string[] = [];
  for (const rec of dueRecords) {
    const mapped =
      rec.kind === "rule" ? RULE_TO_LESSON[rec.id] : getLexemeLessonId(rec.id);
    if (mapped && eligibleSet.has(mapped) && !prioritizedLessons.includes(mapped)) {
      prioritizedLessons.push(mapped);
    }
  }

  const remainingLessons = shuffleWithRng(
    eligible.filter((id) => !prioritizedLessons.includes(id)),
    rng
  );
  const lessonPool = [...prioritizedLessons, ...remainingLessons];

  const seenPrompts = new Set<string>();
  const result: Exercise[] = [];
  let attempts = 0;

  while (result.length < count && attempts < count * 5) {
    const lessonId = lessonPool[attempts % lessonPool.length];
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng, locale);
    attempts++;
    if (!seenPrompts.has(ex.prompt)) {
      seenPrompts.add(ex.prompt);
      result.push({
        ...ex,
        id: `rev-${ex.id}-${result.length}`,
      });
    }
  }

  return result;
}

export type ReviewTopicId =
  | "cases"
  | "verbs"
  | "plurals"
  | "pronouns"
  | "negation-questions"
  | "perfect-moods"
  | "clauses-participles";

export interface ReviewTopicConfig {
  id: ReviewTopicId;
  title: string;
  description: string;
  minUnit: number;
  lessonIds: string[];
}

export const REVIEW_TOPICS: readonly ReviewTopicConfig[] = [
  {
    id: "cases",
    title: "Casos Nominais",
    description: "Genitivo, alativo, locativo, ablativo, dativo, possessivo e instrumental.",
    minUnit: 3,
    lessonIds: [
      "licao-4-casos-basicos",
      "licao-8-casos-espaciais",
      "licao-11-dativo-possessivo",
      "licao-12-instrumental-preposicoes",
    ],
  },
  {
    id: "verbs",
    title: "Verbos e Tempos",
    description: "Aoristo, presente contínuo, passado e futuro (-uva).",
    minUnit: 4,
    lessonIds: [
      "licao-5-verbos-presente",
      "licao-9-passado",
      "licao-10-futuro",
    ],
  },
  {
    id: "plurals",
    title: "Plurais, Dual e Partitivo",
    description: "Número regular (-r/-i), dual (-u/-t), partitivo (-li) e numerais.",
    minUnit: 2,
    lessonIds: [
      "licao-3-plurais",
      "licao-13-dual-partitivo",
      "licao-14-numerais-comparacao",
    ],
  },
  {
    id: "pronouns",
    title: "Pronomes e Possessivos",
    description: "Sufixos verbais (-n/-l/-lmë/-ntë) e possessivos (-nya/-lya/-rya).",
    minUnit: 4,
    lessonIds: [
      "licao-6-pronomes-frases",
      "licao-16-possessivos-pronomes-plurais",
    ],
  },
  {
    id: "negation-questions",
    title: "Negação, Perguntas e Imperativo",
    description: "Ma, man, mana, massë, manen, lá, á e áva.",
    minUnit: 9,
    lessonIds: ["licao-15-negacao-perguntas-imperativo"],
  },
  {
    id: "perfect-moods",
    title: "Perfeito e Modos",
    description: "Tempo perfeito, verbos em -u (turu-, hlapu-), optativo (nai) e condicionais (qui/laqui).",
    minUnit: 10,
    lessonIds: [
      "licao-17-perfeito-verbos-u",
      "licao-18-optativo-condicional",
    ],
  },
  {
    id: "clauses-participles",
    title: "Relativos, Particípios e Derivação",
    description: "Demonstrativos, relativos, advérbios, auxiliares, particípios e afixos.",
    minUnit: 11,
    lessonIds: [
      "licao-19-demonstrativos-relativos-conjuncoes",
      "licao-20-adverbios-auxiliares",
      "licao-21-participios-gerundios",
      "licao-22-derivacao-frases-classicas",
    ],
  },
];

const LESSON_UNIT_MAP: Record<string, number> = {
  "licao-1-saudacoes": 1,
  "licao-2-substantivos-artigo": 1,
  "licao-3-plurais": 2,
  "licao-4-casos-basicos": 3,
  "licao-5-verbos-presente": 4,
  "licao-6-pronomes-frases": 4,
  "licao-7-adjetivos": 5,
  "licao-8-casos-espaciais": 5,
  "licao-9-passado": 6,
  "licao-10-futuro": 6,
  "licao-11-dativo-possessivo": 7,
  "licao-12-instrumental-preposicoes": 7,
  "licao-13-dual-partitivo": 8,
  "licao-14-numerais-comparacao": 8,
  "licao-15-negacao-perguntas-imperativo": 9,
  "licao-16-possessivos-pronomes-plurais": 9,
  "licao-17-perfeito-verbos-u": 10,
  "licao-18-optativo-condicional": 10,
  "licao-19-demonstrativos-relativos-conjuncoes": 11,
  "licao-20-adverbios-auxiliares": 11,
  "licao-21-participios-gerundios": 12,
  "licao-22-derivacao-frases-classicas": 12,
};

export function generateTopicReviewExercises(
  topicId: ReviewTopicId,
  memoryMap: Record<string, LexemeMemoryRecord>,
  maxUnit: number,
  count: number,
  seed: number,
  locale: Locale = "pt-BR"
): Exercise[] {
  const topic = REVIEW_TOPICS.find((t) => t.id === topicId);
  if (!topic) return [];

  const eligible = topic.lessonIds.filter(
    (id) => (LESSON_UNIT_MAP[id] ?? 1) <= Math.max(1, maxUnit)
  );
  const pool = eligible.length > 0 ? eligible : topic.lessonIds;
  const rng = createRng(seed);
  const seenPrompts = new Set<string>();
  const result: Exercise[] = [];
  let attempts = 0;

  while (result.length < count && attempts < count * 6) {
    const lessonId = pool[attempts % pool.length];
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng, locale);
    attempts++;
    if (!seenPrompts.has(ex.prompt)) {
      seenPrompts.add(ex.prompt);
      result.push({
        ...ex,
        id: `topic-${topicId}-${ex.id}-${result.length}`,
      });
    }
  }

  return result;
}

/**
 * Gera exercícios priorizando as lições/regras com menor domínio ou mais erros
 * na memória granular do usuário.
 */
export function generateWeakPointsReviewExercises(
  memoryMap: Record<string, LexemeMemoryRecord>,
  maxUnit: number,
  count: number,
  seed: number,
  locale: Locale = "pt-BR"
): Exercise[] {
  const weakLessons = Object.values(memoryMap)
    .filter((rec) => rec.kind === "rule" && RULE_TO_LESSON[rec.id])
    .filter((rec) => (LESSON_UNIT_MAP[RULE_TO_LESSON[rec.id]] ?? 1) <= maxUnit)
    .sort((a, b) => a.mastery - b.mastery || b.wrongCount - a.wrongCount)
    .map((rec) => RULE_TO_LESSON[rec.id]);

  const uniqueWeak = Array.from(new Set(weakLessons));
  if (uniqueWeak.length === 0) {
    return generatePersonalizedReviewExercises(memoryMap, maxUnit, count, seed, locale);
  }

  const rng = createRng(seed);
  const seenPrompts = new Set<string>();
  const result: Exercise[] = [];
  let attempts = 0;

  while (result.length < count && attempts < count * 6) {
    const lessonId = uniqueWeak[attempts % uniqueWeak.length];
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng, locale);
    attempts++;
    if (!seenPrompts.has(ex.prompt)) {
      seenPrompts.add(ex.prompt);
      result.push({
        ...ex,
        id: `weak-${ex.id}-${result.length}`,
      });
    }
  }

  return result;
}
