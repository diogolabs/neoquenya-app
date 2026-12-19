import type { Locale } from "@/lib/i18n";

export interface LocalizedPair {
  title: string;
  subtitle: string;
}

export interface LocalizedTitleDesc {
  title: string;
  description: string;
}

export interface LocalizedGrammarGroupMeta {
  badge: string;
  title: string;
  subtitle: string;
  lessonLabels: Record<string, string>;
}

export const BLOCK_EN: Record<number, LocalizedPair> = {
  1: {
    title: "Block 1 — Foundations",
    subtitle: "Greetings, plurals, genitive, allative, and present-tense verbs",
  },
  2: {
    title: "Block 2 — Everyday & Tenses",
    subtitle: "Pronouns, adjectives, spatial cases, past, and future",
  },
  3: {
    title: "Block 3 — Intermediate",
    subtitle: "Dative, instrumental, dual, numerals, negation, and possessives",
  },
  4: {
    title: "Block 4 — Advanced",
    subtitle: "Perfect, -u verbs, optative, relatives, participles, and derivation",
  },
};

export const UNIT_EN: Record<number, LocalizedPair> = {
  1: {
    title: "Unit 1 — First Steps",
    subtitle: "Greetings, basic nouns, and the definite article",
  },
  2: {
    title: "Unit 2 — Plurals in Quenya",
    subtitle: "Forming regular plurals (-r and -i)",
  },
  3: {
    title: "Unit 3 — Basic Noun Cases",
    subtitle: "Genitive (-o) and Allative (-nna)",
  },
  4: {
    title: "Unit 4 — Verbs and Pronouns",
    subtitle: "Present/Aorist and pronominal suffixes (-n / -l)",
  },
  5: {
    title: "Unit 5 — Adjectives and Spatial Cases",
    subtitle: "Plural adjective agreement, locative (-ssë), and ablative (-llo)",
  },
  6: {
    title: "Unit 6 — Past and Future",
    subtitle: "Past and future (-uva) verb tenses",
  },
  7: {
    title: "Unit 7 — Complementary Cases and Prepositions",
    subtitle: "Dative (-n/-en), Possessive (-va/-wa), Instrumental (-nen), and prepositions",
  },
  8: {
    title: "Unit 8 — Dual, Partitive, Numerals, and Comparison",
    subtitle: "Pairs (-u/-t), groups (-li/-eli), counting 1–10, and comparatives (lá, an-)",
  },
  9: {
    title: "Unit 9 — Negation, Questions, Imperative, and Possessives",
    subtitle: "Negation (lá/vá), interrogatives, imperative (á/áva), and possessive/plural suffixes",
  },
  10: {
    title: "Unit 10 — Perfect, -U Verbs, and Moods",
    subtitle: "Perfect tense, -u conjugation (turu-, kelu-), optative (nai), and conditionals (qui/laqui)",
  },
  11: {
    title: "Unit 11 — Complex Clauses, Adverbs, and Auxiliaries",
    subtitle: "Demonstratives (sina/tana/enta), relatives (ya/yassë), conjunctions, adverbs, and auxiliaries",
  },
  12: {
    title: "Unit 12 — Participles, Gerund, Derivation, and Classic Reading",
    subtitle: "Non-finite verb forms, productive affixes, and classic Quenya verses",
  },
};

export const LESSON_EN: Record<string, LocalizedTitleDesc> = {
  "licao-1-saudacoes": {
    title: "Greetings and Nature",
    description: "Learn essential everyday greetings and classic Quenya words.",
  },
  "licao-2-substantivos-artigo": {
    title: "Nouns and the Definite Article (i)",
    description: "Master core nouns and the invariable definite article «i».",
  },
  "licao-3-plurais": {
    title: "Plurals in Quenya (-r and -i)",
    description: "Form regular plurals for nouns ending in vowels, -ë, and consonants.",
  },
  "licao-4-casos-basicos": {
    title: "Basic Cases: Genitive and Allative",
    description: "Express possession/origin (-o) and movement towards a place (-nna).",
  },
  "licao-5-verbos-presente": {
    title: "Verbs: Aorist and Present",
    description: "Use primary and -a stem verbs in the aorist and present continuous.",
  },
  "revisao-bloco-1": {
    title: "Block 1 Review (Lessons 1 to 5)",
    description:
      "Compulsory review of Block 1 with fresh questions covering greetings, articles, plurals, basic cases, and present verbs.",
  },
  "licao-6-pronomes-frases": {
    title: "Pronouns and Full Sentences",
    description: "Attach subject suffixes (-n/-l) and build complete everyday sentences.",
  },
  "licao-7-adjetivos": {
    title: "Adjectives and Agreement",
    description: "Combine adjectives with singular and plural nouns in Neo-Quenya.",
  },
  "licao-8-casos-espaciais": {
    title: "Spatial Cases: Locative and Ablative",
    description: "Indicate location with -ssë (in/at) and origin with -llo (from).",
  },
  "licao-9-passado": {
    title: "Past-Tense Verbs",
    description: "Conjugate common verbs in the simple past with lengthening and -në.",
  },
  "licao-10-futuro": {
    title: "Future-Tense Verbs (-uva)",
    description: "Build regular future forms using the -uva suffix across persons.",
  },
  "revisao-bloco-2": {
    title: "Block 2 Review (Lessons 6 to 10)",
    description:
      "Compulsory review of Block 2 with fresh questions on pronouns, adjectives, spatial cases, past, and future.",
  },
  "licao-11-dativo-possessivo": {
    title: "Dative and Possessive (-n / -va)",
    description: "Indicate recipients with the dative (-n/-en) and physical possession with -va/-wa.",
  },
  "licao-12-instrumental-preposicoes": {
    title: "Instrumental and Prepositions (-nen)",
    description: "Express means with -nen/-enen and space/company with prepositions.",
  },
  "licao-13-dual-partitivo": {
    title: "Dual and Partitive Plural (-u / -t / -li)",
    description: "Distinguish natural/general pairs (dual) from indefinite groups (partitive).",
  },
  "licao-14-numerais-comparacao": {
    title: "Numerals and Comparison (lá / an-)",
    description: "Count from 1 to 10, recognise ordinals, and form comparatives and intensives.",
  },
  "licao-15-negacao-perguntas-imperativo": {
    title: "Negation, Questions, and Imperative",
    description: "Form questions with ma/man/massë, negate with lá/vá, and give commands with á/áva.",
  },
  "licao-16-possessivos-pronomes-plurais": {
    title: "Possessives and Plural Pronouns",
    description: "Use possessive suffixes (-nya, -lya, -rya) and plural verb subjects (-lvë, -lmë, -ldë, -ntë).",
  },
  "revisao-bloco-3": {
    title: "Block 3 Review (Lessons 11 to 16)",
    description:
      "Compulsory final challenge of Block 3 with fresh questions on dative, possessive, instrumental, dual, partitive, numerals, negation, questions, and plural pronouns.",
  },
  "licao-17-perfeito-verbos-u": {
    title: "Perfect and -U Verbs",
    description: "Master the perfect tense (utúlië, acárië) and the conjugation of -u verbs (turu-, kelu-).",
  },
  "licao-18-optativo-condicional": {
    title: "Optative and Conditionals",
    description: "Express wishes with nai + future and hypotheses with qui, laqui, and cé.",
  },
  "licao-19-demonstrativos-relativos-conjuncoes": {
    title: "Demonstratives, Relatives, and Conjunctions",
    description: "Connect ideas using sina/tana/enta, relatives ya/yassë, and conjunctions ar, an, and yá.",
  },
  "licao-20-adverbios-auxiliares": {
    title: "Adverbs and Auxiliary Verbs",
    description: "Place actions in time (sí, oialë, andavë) and combine verbs with pol-, ista-, mer-, and lerta-.",
  },
  "licao-21-participios-gerundios": {
    title: "Participles and Gerunds",
    description: "Form active participles (-ila / -la), passive participles (-ina), and gerunds (-ië / -rë / -yë).",
  },
  "licao-22-derivacao-frases-classicas": {
    title: "Derivation and Classic Phrases",
    description: "Recognise productive affixes (-ima, -inqua, ú-, -indo, -nwa) and read famous Tolkien expressions.",
  },
  "revisao-bloco-4": {
    title: "Block 4 Review (Lessons 17 to 22)",
    description:
      "Final course challenge combining perfect, -u verbs, optative, conditionals, relatives, adverbs, auxiliaries, participles, derivation, and classic phrases.",
  },
};

export const REVIEW_TOPIC_EN: Record<string, LocalizedTitleDesc> = {
  cases: {
    title: "Noun Cases",
    description: "Genitive, allative, locative, ablative, dative, possessive, and instrumental.",
  },
  verbs: {
    title: "Verbs and Tenses",
    description: "Aorist, present continuous, past, and future (-uva).",
  },
  plurals: {
    title: "Plurals, Dual, and Partitive",
    description: "Regular number (-r/-i), dual (-u/-t), partitive (-li), and numerals.",
  },
  pronouns: {
    title: "Pronouns and Possessives",
    description: "Verbal suffixes (-n/-l/-lmë/-ntë) and possessives (-nya/-lya/-rya).",
  },
  "negation-questions": {
    title: "Negation, Questions, and Imperative",
    description: "Ma, man, mana, massë, manen, lá, á, and áva.",
  },
  "perfect-moods": {
    title: "Perfect and Moods",
    description: "Perfect tense, -u verbs (turu-, kelu-), optative (nai), and conditionals (qui/laqui).",
  },
  "clauses-participles": {
    title: "Relatives, Participles, and Derivation",
    description: "Demonstratives, relatives, adverbs, auxiliaries, participles, and affixes.",
  },
};

export const VOCAB_PACK_EN: Record<string, LocalizedTitleDesc> = {
  "pack-nv1-natureza": {
    title: "Nature and Cosmos",
    description: "Fresh vocabulary: sky, wind, fire, and earth.",
  },
  "pack-nv2-cores": {
    title: "Colours and Light",
    description: "Unlocked at Level 2: white, golden, silver, and dark.",
  },
  "pack-nv3-tempo": {
    title: "Time and Seasons",
    description: "Unlocked at Level 3: day, year, spring, and winter.",
  },
  "pack-nv4-sabedoria": {
    title: "Wisdom and Song",
    description: "Unlocked at Level 4: song, lore, heart, and peace.",
  },
  "pack-nv5-corpo-sentidos": {
    title: "Body and Senses",
    description: "Unlocked at Level 5: eye (dual hendu), hand, voice, and cupped hand.",
  },
  "pack-nv6-familia-realeza": {
    title: "Family and Royalty",
    description: "Unlocked at Level 6: father, mother, son, daughter, and lord.",
  },
  "pack-nv7-viagem-batalha": {
    title: "Journey and Battle",
    description: "Unlocked at Level 7: war, power, knife, and sword.",
  },
  "pack-nv8-reinos-terras": {
    title: "Realms and Lands",
    description: "Unlocked at Level 8: nórë, arda, alcar, and hína.",
  },
  "pack-nv9-tempo-acoes": {
    title: "Time and Advanced Actions",
    description: "Unlocked at Level 9: sí, oialë, andavë, and perfect forms.",
  },
  "pack-nv10-frases-classicas": {
    title: "Classic Elvish Phrases",
    description: "Unlocked at Level 10: immortal greetings and verses by Tolkien.",
  },
};

export const GRAMMAR_GROUP_EN: Record<string, LocalizedGrammarGroupMeta> = {
  "unidade-1": {
    badge: "Unit 1",
    title: "First Steps & Pronunciation",
    subtitle: "Greetings, core nouns, the definite article (i), phonology, stress, and basic syntax.",
    lessonLabels: {
      "licao-1-saudacoes": "Lesson 1: Greetings and Nature",
      "licao-2-substantivos-artigo": "Lesson 2: Nouns and the Definite Article (i)",
    },
  },
  "unidade-2": {
    badge: "Unit 2",
    title: "Plurals in Quenya",
    subtitle: "How nouns form the regular plural (-r and -i) and basic vowel shifts.",
    lessonLabels: {
      "licao-3-plurais": "Lesson 3: Plurals in Quenya (-r and -i)",
    },
  },
  "unidade-3": {
    badge: "Unit 3",
    title: "Basic Noun Cases",
    subtitle: "Overview of the 8 cases and introduction to the Genitive (-o) and Allative (-nna).",
    lessonLabels: {
      "licao-4-casos-basicos": "Lesson 4: Basic Cases: Genitive and Allative",
    },
  },
  "unidade-4": {
    badge: "Unit 4",
    title: "Verbs and Pronouns",
    subtitle: "Verb classes, aorist, present continuous, and independent/suffixed pronouns.",
    lessonLabels: {
      "licao-5-verbos-presente": "Lesson 5: Verbs: Aorist and Present",
      "licao-6-pronomes-frases": "Lesson 6: Pronouns and Full Sentences",
    },
  },
  "unidade-5": {
    badge: "Unit 5",
    title: "Adjectives and Spatial Cases",
    subtitle: "Adjective agreement, comparison, locative (-ssë), and ablative (-llo).",
    lessonLabels: {
      "licao-7-adjetivos": "Lesson 7: Adjectives and Agreement",
      "licao-8-casos-espaciais": "Lesson 8: Spatial Cases: Locative and Ablative",
    },
  },
  "unidade-6": {
    badge: "Unit 6",
    title: "Past and Future",
    subtitle: "Past tenses, future (-uva), perfect, negation, and imperative.",
    lessonLabels: {
      "licao-9-passado": "Lesson 9: Past-Tense Verbs",
      "licao-10-futuro": "Lesson 10: Future-Tense Verbs (-uva)",
    },
  },
  "unidade-7": {
    badge: "Unit 7",
    title: "Complementary Cases and Prepositions",
    subtitle: "Dative (-n/-en), Possessive (-va/-wa), Instrumental (-nen/-enen), and spatial prepositions.",
    lessonLabels: {
      "licao-11-dativo-possessivo": "Lesson 11: Dative and Possessive (-n / -va)",
      "licao-12-instrumental-preposicoes": "Lesson 12: Instrumental and Prepositions (-nen)",
    },
  },
  "unidade-8": {
    badge: "Unit 8",
    title: "Dual, Partitive, Numerals, and Comparison",
    subtitle: "Advanced number forms (dual and partitive), counting 1–10, and comparison with lá / an-.",
    lessonLabels: {
      "licao-13-dual-partitivo": "Lesson 13: Dual and Partitive Plural (-u / -t / -li)",
      "licao-14-numerais-comparacao": "Lesson 14: Numerals and Comparison (lá / an-)",
    },
  },
  "unidade-9": {
    badge: "Unit 9",
    title: "Negation, Questions, Imperative, and Possessives",
    subtitle: "Negative sentences, questions, commands, and possessive/plural verbal suffixes.",
    lessonLabels: {
      "licao-15-negacao-perguntas-imperativo": "Lesson 15: Negation, Questions, and Imperative",
      "licao-16-possessivos-pronomes-plurais": "Lesson 16: Possessives and Plural Pronouns",
    },
  },
  "unidade-10": {
    badge: "Unit 10",
    title: "Perfect, -U Verbs, and Moods",
    subtitle: "Perfect tense (utúlië, acárië), -u verbs (turu-, kelu-), optative (nai), and conditionals (qui/laqui).",
    lessonLabels: {
      "licao-17-perfeito-verbos-u": "Lesson 17: Perfect and -U Verbs",
      "licao-18-optativo-condicional": "Lesson 18: Optative and Conditionals",
    },
  },
  "unidade-11": {
    badge: "Unit 11",
    title: "Complex Clauses, Adverbs, and Auxiliaries",
    subtitle: "Demonstratives (sina/tana/enta), relatives (ya/yassë), conjunctions, adverbs, and auxiliary verbs.",
    lessonLabels: {
      "licao-19-demonstrativos-relativos-conjuncoes": "Lesson 19: Demonstratives, Relatives, and Conjunctions",
      "licao-20-adverbios-auxiliares": "Lesson 20: Adverbs and Auxiliary Verbs",
    },
  },
  "unidade-12": {
    badge: "Unit 12",
    title: "Participles, Gerund, Derivation, and Classic Reading",
    subtitle: "Active/passive participles, gerunds, productive affixes, and famous Tolkien verses.",
    lessonLabels: {
      "licao-21-participios-gerundios": "Lesson 21: Participles and Gerunds",
      "licao-22-derivacao-frases-classicas": "Lesson 22: Derivation and Classic Phrases",
    },
  },
  "avancado-tabelas": {
    badge: "Advanced Reference",
    title: "Moods, Participles, Affixes, and Full Tables",
    subtitle: "Advanced Atanquesta topics and complete declension, conjugation, and pronoun reference charts.",
    lessonLabels: {},
  },
};

export function localizeBlock<T extends { id: number; title: string; subtitle: string }>(
  block: T,
  locale: Locale
): LocalizedPair {
  if (locale === "en-GB" && BLOCK_EN[block.id]) {
    return BLOCK_EN[block.id];
  }
  return { title: block.title, subtitle: block.subtitle };
}

export function localizeUnit<T extends { id: number; title: string; subtitle: string }>(
  unit: T,
  locale: Locale
): LocalizedPair {
  if (locale === "en-GB" && UNIT_EN[unit.id]) {
    return UNIT_EN[unit.id];
  }
  return { title: unit.title, subtitle: unit.subtitle };
}

export function localizeLessonMeta<
  T extends { id: string; title: string; description: string }
>(lesson: T, locale: Locale): LocalizedTitleDesc {
  if (locale === "en-GB" && LESSON_EN[lesson.id]) {
    return LESSON_EN[lesson.id];
  }
  return { title: lesson.title, description: lesson.description };
}

export function localizeReviewTopic<
  T extends { id: string; title: string; description: string }
>(topic: T, locale: Locale): LocalizedTitleDesc {
  if (locale === "en-GB" && REVIEW_TOPIC_EN[topic.id]) {
    return REVIEW_TOPIC_EN[topic.id];
  }
  return { title: topic.title, description: topic.description };
}

export function localizeVocabPackMeta<
  T extends { id: string; title: string; description: string }
>(pack: T, locale: Locale): LocalizedTitleDesc {
  if (locale === "en-GB" && VOCAB_PACK_EN[pack.id]) {
    return VOCAB_PACK_EN[pack.id];
  }
  return { title: pack.title, description: pack.description };
}

export function localizeGrammarGroupMeta<
  T extends {
    id: string;
    badge: string;
    title: string;
    subtitle: string;
    lessons: { id: string; label: string }[];
  }
>(group: T, locale: Locale): LocalizedGrammarGroupMeta {
  if (locale === "en-GB" && GRAMMAR_GROUP_EN[group.id]) {
    return GRAMMAR_GROUP_EN[group.id];
  }
  const lessonLabels: Record<string, string> = {};
  for (const lesson of group.lessons) {
    lessonLabels[lesson.id] = lesson.label;
  }
  return {
    badge: group.badge,
    title: group.title,
    subtitle: group.subtitle,
    lessonLabels,
  };
}
