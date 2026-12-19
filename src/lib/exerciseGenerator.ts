import {
  COURSE_ADJECTIVES,
  COURSE_GREETINGS,
  COURSE_INTERROGATIVES,
  COURSE_NOUNS,
  COURSE_NUMERALS,
  COURSE_PREPOSITIONS,
  COURSE_VERBS,
  CourseAdjective,
  CourseNoun,
  CourseVerb,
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
} from "@/data/courseVocab";
import { Exercise, Lesson } from "@/lib/curriculum";
import { LexemeMemoryRecord } from "@/lib/lexemeMemory";
import {
  buildImperative,
  conjugateVerb,
  getCaseDistractors,
  getDualPartitiveDistractors,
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

  const scored = source.map((item) => {
    const rec = memoryMap[item.id];
    const mastery = rec?.mastery ?? 0;
    const wrongBias = (rec?.wrongCount ?? 0) * 0.4;
    // Menor score = maior prioridade; soma pequeno ruído aleatório para variar entre sessões
    const score = mastery - wrongBias + rng() * 2.2;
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

function getVerbPtTranslation(
  verb: CourseVerb,
  tense: VerbTense,
  subject: VerbSubject
): string {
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
  rng: () => number
): Exercise {
  const target = pickAdaptiveItem(COURSE_GREETINGS, memoryMap, rng);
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
      prompt: "Ouça a saudação em Quenya e digite o que você ouviu:",
      audioText: target.quenya.replace(/[!?]/g, ""),
      acceptedAnswers: [target.quenya, target.quenya.replace(/[!?]/g, "")],
      placeholder: "Digite em Quenya...",
      explanation: `${target.quenya} significa «${target.pt}». ${target.note}`,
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
      prompt: "Relacione as expressões cotidianas em Quenya:",
      pairs: pairItems.map((g) => ({ quenya: g.quenya, pt: g.pt })),
      explanation: "Expressões de saudação e resposta usadas no cotidiano.",
      lookupWords: pairItems.flatMap((g) =>
        g.quenya.replace(/[!?]/g, "").split(/\s+/)
      ),
      lexemeIds: pairItems.map((g) => g.id),
      grammarRules: ["rule:greetings"],
      isDynamic: true,
    };
  }

  const { options, correctIndex } = buildChoiceOptions(
    target.pt,
    others.map((o) => o.pt),
    rng
  );
  return {
    id: `dyn-greet-mc-${idx}-${target.id}`,
    type: "multiple-choice",
    prompt: `Qual é o significado de «${target.quenya}»?`,
    options,
    correctIndex,
    explanation: `${target.quenya} = ${target.pt}. ${target.note}`,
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
  rng: () => number
): Exercise {
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const mastery = getAverageMastery([noun.id, "rule:article-i"], memoryMap);
  const quenyaPhrase = `i ${noun.word}`;
  const ptPhrase = ptDefSg(noun);

  if (mastery >= 3.2) {
    return {
      id: `dyn-art-type-${idx}-${noun.id}`,
      type: "typing",
      prompt: `Traduza para Quenya: «${ptPhrase}»`,
      acceptedAnswers: [quenyaPhrase],
      placeholder: "Ex.: i parma",
      explanation: `O artigo definido «i» é invariável: ${quenyaPhrase} = ${ptPhrase}.`,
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
      prompt: `Monte em Quenya: «${ptPhrase}»`,
      bank: shuffleWithRng(["i", noun.word, distractor.word], rng),
      answerTokens: ["i", noun.word],
      explanation: `Em Quenya usa-se «i» antes do substantivo: ${quenyaPhrase} (${ptPhrase}).`,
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
    ptPhrase,
    others.map((o) => ptDefSg(o)),
    rng
  );
  return {
    id: `dyn-art-mc-${idx}-${noun.id}`,
    type: "multiple-choice",
    prompt: `O que significa «${quenyaPhrase}»?`,
    options,
    correctIndex,
    explanation: `«i» é o artigo definido e «${noun.word}» significa «${noun.ptSg}».`,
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
  rng: () => number
): Exercise {
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const plural = pluralizeNoun(noun.word, noun.stem);
  const ruleId = /ë$/i.test(noun.word) || !/[aeiouáéíóú]$/i.test(noun.stem ?? noun.word)
    ? "rule:plural-i"
    : "rule:plural-r";
  const mastery = getAverageMastery([noun.id, ruleId], memoryMap);

  if (mastery >= 3.2) {
    return {
      id: `dyn-pl-type-${idx}-${noun.id}`,
      type: "typing",
      prompt: `Digite em Quenya: «${ptDefPl(noun)}»`,
      acceptedAnswers: [`i ${plural}`, plural],
      placeholder: `Ex.: i ${plural}`,
      explanation: `Plural de «${noun.word}» é «${plural}» (${ptDefPl(noun)}).`,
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
      prompt: `Complete com o plural correto de «${noun.word}» (${ptDefPl(noun)}):`,
      sentenceBefore: "i ",
      sentenceAfter: "",
      options,
      correctIndex,
      explanation: `Substantivos como «${noun.word}» formam o plural como «${plural}».`,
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
    prompt: `Qual é o plural de «${noun.word}» (${noun.ptSg})?`,
    options,
    correctIndex,
    explanation: `«${noun.word}» no plural fica «${plural}» (${noun.ptPl}).`,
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
  rng: () => number
): Exercise {
  const places = COURSE_NOUNS.filter(
    (n) => n.unit <= maxUnit && n.tags.includes("place")
  );
  const peopleOrObjects = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);

  if (targetCase === "genitive") {
    const owner = pickAdaptiveItem(
      peopleOrObjects.filter((n) => n.tags.includes("person") || n.unit <= 3),
      memoryMap,
      rng
    );
    const possessed = pickRandom(
      peopleOrObjects.filter((n) => n.id !== owner.id && !n.tags.includes("person")),
      rng
    );
    const ownerGen = inflectGenitive(owner.word, owner.stem);
    const quenyaPhrase = `i ${ownerGen} ${possessed.word}`;
    const ptPhrase = `${ptDefSg(possessed)} ${ptDeSg(owner)}`;
    const mastery = getAverageMastery(
      [owner.id, possessed.id, "rule:genitive"],
      memoryMap
    );

    if (mastery >= 3.2) {
      return {
        id: `dyn-gen-type-${idx}-${owner.id}-${possessed.id}`,
        type: "typing",
        prompt: `Traduza para Quenya: «${ptPhrase}»`,
        acceptedAnswers: [quenyaPhrase],
        placeholder: "Ex.: i arano parma",
        explanation: `O genitivo em -o indica posse: «${ownerGen}» (${ptDeSg(owner)}).`,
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
      prompt: `Complete com o genitivo para formar «${ptPhrase}»:`,
      sentenceBefore: "i ",
      sentenceAfter: ` ${possessed.word}`,
      options,
      correctIndex,
      explanation: `«${owner.word}» no genitivo fica «${ownerGen}» (${ptDeSg(owner)}).`,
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
  const ptPhrase =
    targetCase === "allative"
      ? ptParaSg(place)
      : targetCase === "locative"
      ? ptEmSg(place)
      : `${ptDeSg(place)} (saindo de)`;

  const mastery = getAverageMastery([place.id, ruleId], memoryMap);
  if (mastery >= 3.2) {
    return {
      id: `dyn-${targetCase}-type-${idx}-${place.id}`,
      type: "typing",
      prompt: `Traduza para Quenya: «${ptPhrase}»`,
      acceptedAnswers: [`i ${inflected}`, inflected],
      placeholder: `Ex.: i ${inflected}`,
      explanation: `«${place.word}» flexionado fica «${inflected}» (${ptPhrase}).`,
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
    prompt: `Escolha a forma correta para «${ptPhrase}»:`,
    sentenceBefore: "i ",
    sentenceAfter: "",
    options,
    correctIndex,
    explanation: `O sufixo adequado transforma «${place.word}» em «${inflected}».`,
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
  rng: () => number
): Exercise {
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
  const objectPt = verb.requiresAllative ? ptParaSg(noun) : ptDefSg(noun);

  const quenyaSentence =
    subject === "3sg"
      ? `i aran ${conjugated} ${objectQuenya}`
      : `${conjugated} ${objectQuenya}`;
  const ptVerb = getVerbPtTranslation(verb, tense, subject);
  const ptSentence =
    subject === "3sg"
      ? `o rei ${ptVerb} ${objectPt}`
      : `${subject === "1sg" ? "eu " : ""}${ptVerb} ${objectPt}`.trim();

  const ruleId = `rule:tense-${tense}`;
  const targetIds = [verb.id, noun.id, ruleId];
  if (includePronoun) targetIds.push(`rule:pronoun-${subject}`);
  const mastery = getAverageMastery(targetIds, memoryMap);

  if (mastery >= 3.2) {
    return {
      id: `dyn-verb-type-${idx}-${verb.id}-${noun.id}-${tense}`,
      type: "typing",
      prompt: `Traduza para Quenya: «${ptSentence}»`,
      acceptedAnswers: [quenyaSentence],
      placeholder: "Digite a frase em Quenya...",
      explanation: `«${conjugated}» (${ptVerb}) + «${objectQuenya}» (${objectPt}).`,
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
      prompt: "Ouça a frase em Quenya e digite o que você ouviu:",
      audioText: quenyaSentence,
      acceptedAnswers: [quenyaSentence],
      placeholder: "Digite a frase em Quenya...",
      explanation: `«${quenyaSentence}» significa «${ptSentence}».`,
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
      prompt: `Complete a frase para «${ptSentence}»:`,
      sentenceBefore: subject === "3sg" ? "i aran " : "",
      sentenceAfter: ` ${objectQuenya}`,
      options,
      correctIndex,
      explanation: `A forma correta do verbo «${verb.word}» aqui é «${conjugated}» (${ptVerb}).`,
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
    prompt: `Monte em Quenya: «${ptSentence}»`,
    bank: shuffleWithRng([...bankTokens, ...distractors], rng),
    answerTokens: bankTokens,
    explanation: `«${quenyaSentence}» = «${ptSentence}».`,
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
  rng: () => number
): Exercise {
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const adj = pickCompatibleAdjectiveForNoun(noun, memoryMap, rng);
  const isPlural = idx % 2 === 1;

  const quenyaAdj = isPlural ? pluralizeAdjective(adj.word) : adj.word;
  const quenyaNoun = isPlural ? pluralizeNoun(noun.word, noun.stem) : noun.word;
  const quenyaPhrase = `i ${quenyaAdj} ${quenyaNoun}`;
  const ptPhrase = isPlural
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
      prompt: `Traduza para Quenya: «${ptPhrase}»`,
      acceptedAnswers: [quenyaPhrase],
      placeholder: `Ex.: ${quenyaPhrase}`,
      explanation: `Em Quenya o adjetivo vem antes do substantivo e concorda em número: «${quenyaPhrase}» (${ptPhrase}).`,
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
    prompt: `Complete com o adjetivo concordando para «${ptPhrase}»:`,
    sentenceBefore: "i ",
    sentenceAfter: ` ${quenyaNoun}`,
    options,
    correctIndex,
    explanation: `Como «${quenyaNoun}» está no ${isPlural ? "plural" : "singular"}, o adjetivo fica «${quenyaAdj}» (${ptAdjPl(adj, noun)}).`,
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
  rng: () => number
): Exercise {
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form =
    targetCase === "dative"
      ? inflectDative(noun.word, noun.stem)
      : targetCase === "possessive"
      ? inflectPossessive(noun.word, noun.stem)
      : inflectInstrumental(noun.word, noun.stem);
  const ptLabel =
    targetCase === "dative"
      ? ptParaSg(noun)
      : targetCase === "possessive"
      ? ptPosseSg(noun)
      : ptComSg(noun);
  const caseName =
    targetCase === "dative"
      ? "dativo (-n/-en)"
      : targetCase === "possessive"
      ? "possessivo (-va/-wa)"
      : "instrumental (-nen/-enen)";
  const ruleId = `rule:case-${targetCase}`;
  const distractors = getCaseDistractors(noun.word, targetCase, noun.stem);

  if (idx % 3 === 1) {
    return {
      id: `dyn-ccase-type-${idx}-${targetCase}-${noun.id}`,
      type: "typing",
      prompt: `Flexione «${noun.word}» no caso ${caseName} («${ptLabel}»):`,
      acceptedAnswers: [form, `i ${form}`],
      placeholder: "Digite em Quenya...",
      explanation: `No ${caseName}, «${noun.word}» torna-se «${form}» (${ptLabel}).`,
      lookupWords: [noun.word],
      lexemeIds: [noun.id],
      grammarRules: [ruleId],
      isDynamic: true,
    };
  }

  if (idx % 3 === 2) {
    const { options, correctIndex } = buildChoiceOptions(
      ptLabel,
      [ptDeSg(noun), ptEmSg(noun), ptDefPl(noun), ptComSg(noun), ptParaSg(noun)],
      rng
    );
    return {
      id: `dyn-ccase-listen-${idx}-${targetCase}-${noun.id}`,
      type: "listening",
      mode: "choice",
      prompt: `Ouça a forma no caso ${caseName} e escolha o significado:`,
      audioText: form,
      options,
      correctIndex,
      explanation: `«${form}» é o ${caseName} de «${noun.word}» (${ptLabel}).`,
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
    prompt: `Complete com o caso ${caseName} («${ptLabel}»):`,
    sentenceBefore: "i",
    sentenceAfter: "",
    options,
    correctIndex,
    explanation: `«${noun.word}» no ${caseName} é «${form}».`,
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
  rng: () => number
): Exercise {
  if (idx % 2 === 0) {
    const pairs = shuffleWithRng(COURSE_PREPOSITIONS, rng).slice(0, 4);
    return {
      id: `dyn-prep-match-${idx}`,
      type: "matching",
      prompt: "Relacione as preposições do Quenya:",
      pairs: pairs.map((p) => ({ quenya: p.quenya, pt: p.pt })),
      explanation: "Preposições espaciais e de companhia validadas no Eldamo.",
      lookupWords: pairs.map((p) => p.quenya),
      lexemeIds: pairs.map((p) => p.id),
      grammarRules: ["rule:prepositions"],
      isDynamic: true,
    };
  }

  const prep = pickAdaptiveItem(COURSE_PREPOSITIONS, memoryMap, rng);
  const nounPool = COURSE_NOUNS.filter(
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

  return {
    id: `dyn-prep-wb-${idx}-${prep.id}-${noun.id}`,
    type: "word-bank",
    prompt: `Monte em Quenya: «${prep.pt} ${ptDefSg(noun)}»`,
    bank: shuffleWithRng([...answerTokens, ...distractors], rng),
    answerTokens,
    explanation: `«${prep.quenya}» significa «${prep.pt}». ${prep.note}`,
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
  rng: () => number
): Exercise {
  const isDual = idx % 2 === 0;
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form = isDual
    ? inflectDual(noun.word, noun.stem, Boolean(noun.naturalPair))
    : inflectPartitivePlural(noun.word, noun.stem);
  const ptLabel = isDual ? ptDual(noun) : ptPartitivo(noun);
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
      prompt: `Traduza para Quenya («${ptLabel}» — ${isDual ? "dual" : "partitivo"}):`,
      acceptedAnswers: [form, `i ${form}`],
      placeholder: "Digite em Quenya...",
      explanation: `«${form}» é a forma ${isDual ? "dual (-u/-t)" : "partitiva (-li/-eli)"} de «${noun.word}».`,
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
    prompt: `Qual forma expressa «${ptLabel}» (${isDual ? "dual" : "plural partitivo"} de «${noun.word}»)?`,
    options,
    correctIndex,
    explanation: `«${noun.word}» → «${form}» (${ptLabel}).`,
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
  rng: () => number
): Exercise {
  if (idx % 3 === 0) {
    const picked = shuffleWithRng(COURSE_NUMERALS, rng).slice(0, 4);
    return {
      id: `dyn-num-match-${idx}`,
      type: "matching",
      prompt: "Relacione os numerais em Quenya:",
      pairs: picked.map((n) => ({ quenya: n.cardinal, pt: `${n.ptCard} (${n.value})` })),
      explanation: "Cardinais de 1 a 10 conforme o Eldamo.",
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
    return {
      id: `dyn-num-mc-${idx}-${num.id}`,
      type: "multiple-choice",
      prompt: `Como se diz o número «${num.ptCard}» (${num.value}) em Quenya?`,
      options,
      correctIndex,
      explanation: `«${num.cardinal}» = ${num.ptCard}${num.ordinal ? ` (ordinal: ${num.ordinal} = ${num.ptOrd})` : ""}.`,
      lookupWords: [num.cardinal],
      lexemeIds: [num.id],
      grammarRules: ["rule:numerals"],
      isDynamic: true,
    };
  }

  const adj = pickAdaptiveItem(COURSE_ADJECTIVES, memoryMap, rng);
  const nounPool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(nounPool, memoryMap, rng);
  const answerTokens = [adj.word, "lá", "i", noun.word];
  return {
    id: `dyn-comp-wb-${idx}-${adj.id}-${noun.id}`,
    type: "word-bank",
    prompt: `Monte a comparação em Quenya: «mais ${adj.ptM} que ${ptDefSg(noun)}»`,
    bank: shuffleWithRng([...answerTokens, "or", "nu"], rng),
    answerTokens,
    explanation: `O comparativo em Quenya usa «lá» («além de / mais que»): ${answerTokens.join(" ")}.`,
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
  rng: () => number
): Exercise {
  if (idx % 3 === 0) {
    const pairs = shuffleWithRng(COURSE_INTERROGATIVES, rng).slice(0, 4);
    return {
      id: `dyn-int-match-${idx}`,
      type: "matching",
      prompt: "Relacione os termos interrogativos:",
      pairs: pairs.map((p) => ({ quenya: p.quenya, pt: p.pt })),
      explanation: "Palavras usadas para formular perguntas em Quenya.",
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
    return {
      id: `dyn-imp-mc-${idx}-${verb.id}`,
      type: "multiple-choice",
      prompt: isNegative
        ? `Qual frase é o imperativo negativo («não ${verb.ptInf}!»)?`
        : `Qual frase é o imperativo afirmativo («${verb.ptInf}!»)?`,
      options,
      correctIndex,
      explanation: isNegative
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
    prompt: `Monte a pergunta em Quenya: «${verb.ptPresent2sg} ${verb.requiresAllative ? ptParaSg(noun) : ptDefSg(noun)}?»`,
    bank: shuffleWithRng([...answerTokens, "lá", "áva"], rng),
    answerTokens,
    explanation: `«Ma» inicia perguntas de sim/não em Quenya: ${answerTokens.join(" ")}?`,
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
  rng: () => number
): Exercise {
  const persons: PossessivePerson[] = ["1sg", "2sg", "3sg", "1pl-excl", "3pl"];
  const person = persons[idx % persons.length];
  const pool = COURSE_NOUNS.filter((n) => n.unit <= maxUnit);
  const noun = pickAdaptiveItem(pool, memoryMap, rng);
  const form = inflectPossessiveSuffix(noun.word, person, noun.stem);
  const ptLabel = ptPossessivoPessoa(noun, person);

  if (idx % 3 === 1) {
    const pluralSubjects: Array<{
      sub: VerbSubject;
      label: string;
    }> = [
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
      prompt: `Qual forma expressa «${picked.label}» com o verbo «${verb.ptInf}» (presente)?`,
      options,
      correctIndex,
      explanation: `No presente com sujeito «${picked.label}», «${verb.word}» recebe sufixo plural → «${vForm}».`,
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
      prompt: `Traduza para Quenya: «${ptLabel}»`,
      acceptedAnswers: [form],
      placeholder: "Digite em Quenya...",
      explanation: `Sufixo possessivo anexado a «${noun.word}» → «${form}».`,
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
    prompt: `Como se diz «${ptLabel}» em Quenya?`,
    options,
    correctIndex,
    explanation: `«${noun.word}» + sufixo possessivo → «${form}».`,
    lookupWords: [noun.word],
    lexemeIds: [noun.id],
    grammarRules: ["rule:possessive-suffix"],
    isDynamic: true,
  };
}

function generateDynamicForLessonId(
  lessonId: string,
  idx: number,
  memoryMap: Record<string, LexemeMemoryRecord>,
  rng: () => number
): Exercise {
  switch (lessonId) {
    case "licao-1-saudacoes":
      return buildGreetingExercise(idx, memoryMap, rng);
    case "licao-2-substantivos-artigo":
      return buildNounArticleExercise(idx, 2, memoryMap, rng);
    case "licao-3-plurais":
      return buildPluralExercise(idx, 3, memoryMap, rng);
    case "licao-4-casos-basicos":
      return buildNominalCaseExercise(
        idx,
        idx % 2 === 0 ? "genitive" : "allative",
        3,
        memoryMap,
        rng
      );
    case "licao-5-verbos-presente":
      return buildVerbSentenceExercise(
        idx,
        idx % 2 === 0 ? "present" : "aorist",
        4,
        false,
        memoryMap,
        rng
      );
    case "licao-6-pronomes-frases":
      return buildVerbSentenceExercise(idx, "present", 5, true, memoryMap, rng);
    case "licao-7-adjetivos":
      return buildAdjectiveExercise(idx, 5, memoryMap, rng);
    case "licao-8-casos-espaciais":
      return buildNominalCaseExercise(
        idx,
        idx % 2 === 0 ? "locative" : "ablative",
        5,
        memoryMap,
        rng
      );
    case "licao-9-passado":
      return buildVerbSentenceExercise(idx, "past", 6, true, memoryMap, rng);
    case "licao-10-futuro":
      return buildVerbSentenceExercise(idx, "future", 6, true, memoryMap, rng);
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
        rng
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
        rng
      );
    }
    case "licao-11-dativo-possessivo":
      return buildComplementaryCaseExercise(
        idx,
        idx % 2 === 0 ? "dative" : "possessive",
        7,
        memoryMap,
        rng
      );
    case "licao-12-instrumental-preposicoes":
      return idx % 2 === 0
        ? buildComplementaryCaseExercise(idx, "instrumental", 7, memoryMap, rng)
        : buildPrepositionExercise(idx, 7, memoryMap, rng);
    case "licao-13-dual-partitivo":
      return buildDualPartitiveExercise(idx, 8, memoryMap, rng);
    case "licao-14-numerais-comparacao":
      return buildNumeralComparisonExercise(idx, 8, memoryMap, rng);
    case "licao-15-negacao-perguntas-imperativo":
      return buildNegationQuestionImperativeExercise(idx, 9, memoryMap, rng);
    case "licao-16-possessivos-pronomes-plurais":
      return buildPossessivePronounExercise(idx, 9, memoryMap, rng);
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
        rng
      );
    }
    default:
      return buildVerbSentenceExercise(idx, "present", 6, true, memoryMap, rng);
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
  seed: number
): Exercise[] {
  const rng = createRng(seed);
  const introCount = Math.min(2, lesson.exercises.length);
  const introExercises = lesson.exercises.slice(0, introCount);
  const dynamicTarget = lesson.id.startsWith("revisao-bloco") ? 8 : 6;

  const seenPrompts = new Set(introExercises.map((e) => e.prompt));
  const generated: Exercise[] = [];

  let attempts = 0;
  while (generated.length < dynamicTarget && attempts < dynamicTarget * 5) {
    const candidate = generateDynamicForLessonId(
      lesson.id,
      attempts,
      memoryMap,
      rng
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

/**
 * Gera exercícios personalizados para a aba Revisão focando nas palavras/regras
 * mais fracas ou vencidas da memória granular do usuário.
 */
export function generatePersonalizedReviewExercises(
  memoryMap: Record<string, LexemeMemoryRecord>,
  maxUnit: number,
  count: number,
  seed: number
): Exercise[] {
  const rng = createRng(seed);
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
  ];

  const eligible = lessonIdsByUnit
    .filter((entry) => entry.unit <= Math.max(1, maxUnit))
    .map((entry) => entry.lessonId);

  const seenPrompts = new Set<string>();
  const result: Exercise[] = [];
  let attempts = 0;

  while (result.length < count && attempts < count * 5) {
    const lessonId = eligible[attempts % eligible.length];
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng);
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
  | "negation-questions";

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
};

export function generateTopicReviewExercises(
  topicId: ReviewTopicId,
  memoryMap: Record<string, LexemeMemoryRecord>,
  maxUnit: number,
  count: number,
  seed: number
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
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng);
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
  seed: number
): Exercise[] {
  const ruleToLesson: Record<string, string> = {
    "rule:greetings": "licao-1-saudacoes",
    "rule:article-i": "licao-2-substantivos-artigo",
    "rule:plural": "licao-3-plurais",
    "rule:case-genitive": "licao-4-casos-basicos",
    "rule:case-allative": "licao-4-casos-basicos",
    "rule:case-locative": "licao-8-casos-espaciais",
    "rule:case-ablative": "licao-8-casos-espaciais",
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
    "rule:adj-agreement": "licao-7-adjetivos",
  };

  const weakLessons = Object.values(memoryMap)
    .filter((rec) => rec.kind === "rule" && ruleToLesson[rec.id])
    .filter((rec) => (LESSON_UNIT_MAP[ruleToLesson[rec.id]] ?? 1) <= maxUnit)
    .sort((a, b) => a.mastery - b.mastery || b.wrongCount - a.wrongCount)
    .map((rec) => ruleToLesson[rec.id]);

  const uniqueWeak = Array.from(new Set(weakLessons));
  if (uniqueWeak.length === 0) {
    return generatePersonalizedReviewExercises(memoryMap, maxUnit, count, seed);
  }

  const rng = createRng(seed);
  const seenPrompts = new Set<string>();
  const result: Exercise[] = [];
  let attempts = 0;

  while (result.length < count && attempts < count * 6) {
    const lessonId = uniqueWeak[attempts % uniqueWeak.length];
    const ex = generateDynamicForLessonId(lessonId, attempts, memoryMap, rng);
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
