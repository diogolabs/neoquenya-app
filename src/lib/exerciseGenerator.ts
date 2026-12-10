import {
  COURSE_ADJECTIVES,
  COURSE_GREETINGS,
  COURSE_NOUNS,
  COURSE_VERBS,
  CourseAdjective,
  CourseNoun,
  CourseVerb,
  ptAdjPl,
  ptDefPl,
  ptDefSg,
  ptDeSg,
  ptEmSg,
  ptNounWithAdjPl,
  ptNounWithAdjSg,
  ptParaSg,
} from "@/data/courseVocab";
import { Exercise, Lesson } from "@/lib/curriculum";
import { LexemeMemoryRecord } from "@/lib/lexemeMemory";
import {
  conjugateVerb,
  getCaseDistractors,
  getPluralDistractors,
  getVerbDistractors,
  inflectAblative,
  inflectAllative,
  inflectGenitive,
  inflectLocative,
  pluralizeAdjective,
  pluralizeNoun,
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
