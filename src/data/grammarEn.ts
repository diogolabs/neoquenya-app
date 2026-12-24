import type { Locale } from "@/lib/i18n";
import { GRAMMAR_GROUPS, GrammarUnitGroup } from "@/data/grammar";

export const GRAMMAR_GROUPS_EN: GrammarUnitGroup[] = [
  {
    id: "unidade-1",
    unitNumber: 1,
    badge: "Unit 1",
    title: "First Steps: Sounds, Article, and Nouns",
    subtitle:
      "Study notation, phonology, stress rules, definite article, and basic copula sentences.",
    lessons: [
      { id: "licao-1-saudacoes", label: "Lesson 1: Greetings and Nature" },
      {
        id: "licao-2-substantivos-artigo",
        label: "Lesson 2: Nouns and the Definite Article (i)",
      },
    ],
    sections: [
      {
        id: "u1-notacao",
        title: "Notation and Conventions",
        summary:
          "In Neo-Quenya materials (such as Atanquesta and Eldamo), symbols indicate how strongly each form is attested.",
        points: [
          "* (single asterisk): denotes a neologism — a word reconstructed from J.R.R. Tolkien's roots and rules, though not directly attested.",
          "** (double asterisk): denotes an incorrect or ungrammatical form, used solely as a counter-example.",
        ],
      },
      {
        id: "u1-fonologia",
        title: "Vowels, Diphthongs, and Consonants",
        summary:
          "Quenya has a clear, musical pronunciation with five pure vowels (short and long) and well-defined consonants.",
        points: [
          "Short vowels: a, e, i, o, u. Long vowels: á, é, í, ó, ú (marked with an acute accent).",
          "Final vowels are always pronounced (e.g. esse has two syllables: es-se). The optional diaeresis (ë, ö) appears in The Lord of the Rings spelling merely as a visual reminder.",
          "Diphthongs (one syllable): ai, oi, ui, au, eu, iu. Hiatuses (two syllables): ea, ie, ou, oa, eo (e.g. Eärendil, tie).",
          "Consonants: c/k are always [k]; r is always trilled; y is a consonant like 'y' in boy; qu = [kw]; ny = [ny] (as in canyon); ly = [ly] (as in million); ty = [tj]; hy = [ç].",
          "Voiced b, d, g occur only in clusters (mb, nd, ng, ld, rd). Double consonants (ll, nn, ss, tt, rr, mm, pp) are held longer.",
          "þ / th was originally [θ] (as in think) and merged into [s] in late Third Age Quenya.",
        ],
      },
      {
        id: "u1-acentuacao",
        title: "Stress Rules",
        summary:
          "Acute accents in Quenya mark vowel length, not stress. Word stress follows fixed rules:",
        points: [
          "1- or 2-syllable words: stress always falls on the first syllable.",
          "3+ syllable words: stress falls on the penultimate syllable if it is heavy (long vowel, diphthong, double consonant, or consonant cluster including qu, ly, ny, ty, hy); otherwise it falls on the antepenultimate.",
          "4+ syllable words ending in three or more short syllables lengthen the vowel immediately before the final full suffix (e.g. karuváse).",
        ],
      },
      {
        id: "u1-artigo-copula",
        title: "Definite Article (i) and Copula (ná / nar)",
        summary:
          "Quenya has no indefinite article; only the invariable definite article i.",
        points: [
          "i means 'the' and never varies for number or case.",
          "There is no 'a/an': elda means both 'elf' and 'an elf'.",
          "Copula 'to be': ná (singular) and nar (plural). In the present tense, ná/nar may be omitted when the meaning is clear.",
        ],
        examples: [
          { quenya: "i elen", pt: "the star" },
          { quenya: "Elen sila.", pt: "A star shines." },
          { quenya: "I elda ná vanya.", pt: "The elf is fair." },
        ],
      },
    ],
  },
  {
    id: "unidade-2",
    unitNumber: 2,
    badge: "Unit 2",
    title: "Plurals, Stems, Dual, and Partitive",
    subtitle:
      "How nouns inflect for number in Quenya: regular plural, special stems, dual for pairs, and partitive plural.",
    lessons: [{ id: "licao-3-plurais", label: "Lesson 3: Plurals in Quenya (-r and -i)" }],
    sections: [
      {
        id: "u2-plural-regular",
        title: "Regular Plural Formation (-r and -i)",
        summary:
          "The simple plural of a noun depends on its singular ending:",
        points: [
          "-r: after vowels -a, -o, -u, -i, -ie (e.g. alda → aldar; cirya → ciryar).",
          "-i: after a consonant (e.g. elen → eleni) or after -e, replacing the final -e (e.g. lasse → lassi).",
          "Irregular -er plurals: some nouns ending in -e keep e and add -r (e.g. malle → maller, 'streets').",
        ],
        examples: [
          { quenya: "alda → aldar", pt: "tree → trees" },
          { quenya: "elen → eleni", pt: "star → stars" },
          { quenya: "lasse → lassi", pt: "leaf → leaves" },
        ],
      },
      {
        id: "u2-radicais",
        title: "Special Noun Stems",
        summary:
          "Certain nouns reveal a different stem form when taking plural or case endings:",
        tables: [
          {
            headers: ["Singular", "Stem", "Plural", "Meaning"],
            rows: [
              ["filit", "filik-", "filiki", "small bird"],
              ["lóme", "lómi-", "lómi", "night"],
              ["nér", "ner-", "neri", "man"],
              ["nís", "niss-", "nissi", "woman"],
            ],
          },
        ],
      },
      {
        id: "u2-dual-partitivo",
        title: "Dual (-u / -t) and Partitive Plural (-li)",
        summary:
          "Beyond singular and plural, Quenya distinguishes pairs (dual) and indefinite groups (partitive).",
        points: [
          "Dual in -u: used for natural pairs (eyes, hands, feet, wings). e.g. hendu ('pair of eyes').",
          "Dual in -t: used for any two items together. e.g. ciryat ('two ships').",
          "Partitive Plural (-li after vowel, -eli after consonant, or -lli): means 'some, several, a group out of many'. e.g. eldali ('some elves').",
        ],
      },
    ],
  },
  {
    id: "unidade-3",
    unitNumber: 3,
    badge: "Unit 3",
    title: "Basic Noun Cases",
    subtitle:
      "Introduction to the Quenya case system: Nominative, Accusative, Genitive (-o), Allative (-nna), Dative (-n), and Possessive (-va).",
    lessons: [
      {
        id: "licao-4-casos-basicos",
        label: "Lesson 4: Basic Cases: Genitive and Allative",
      },
    ],
    sections: [
      {
        id: "u3-visao-geral",
        title: "How Cases Work in Quenya",
        summary:
          "Instead of relying purely on prepositions, Quenya attaches suffixes to nouns to show their role in the sentence.",
        points: [
          "Nominative and Accusative: in late Quenya both share the same form (subject and direct object).",
          "Genitive (-o sg / -on pl; -io for nouns in -ie): expresses origin, abstract relation, or 'of' (e.g. Vardo, 'of Varda'; eleno, 'of a star').",
          "Allative (-nna sg / -nnar pl; -enna after consonant): indicates motion 'to, towards' (e.g. Valinorenna, 'towards Valinor').",
          "Dative (-n / -en sg / -in pl): indirect object, 'to, for' a recipient (e.g. eldan, 'for the elf').",
          "Possessive / Adjectival (-va; -wa after l, r, n, t; -iva pl): expresses physical possession or characteristic (e.g. aldava, 'of/belonging to the tree').",
        ],
        examples: [
          { quenya: "aran eldaon", pt: "king of the elves (genitive plural)" },
          { quenya: "lenda Endorenna", pt: "journey towards Middle-earth (allative)" },
        ],
      },
    ],
  },
  {
    id: "unidade-4",
    unitNumber: 4,
    badge: "Unit 4",
    title: "Present Verbs, Pronouns, and Sentence Structure",
    subtitle:
      "Verb classes, Aorist, Present Continuous, independent and suffixed pronouns, negation, questions, and imperative.",
    lessons: [
      {
        id: "licao-5-verbos-presente",
        label: "Lesson 5: Verbs: Aorist and Present",
      },
      {
        id: "licao-6-pronomes-frases",
        label: "Lesson 6: Pronouns and Full Sentences",
      },
    ],
    sections: [
      {
        id: "u4-classes-verbais",
        title: "The Three Verb Classes",
        summary:
          "Every Quenya verb belongs to one of three morphological classes based on its stem ending:",
        points: [
          "Primary (Consonantal) Verbs: end in a consonant (e.g. kar- 'to make', mat- 'to eat', tir- 'to watch').",
          "-A Stem (Derived) Verbs: end in -a (e.g. lanta- 'to fall', kirya- 'to sail', tulta- 'to summon').",
          "-U Stem Verbs: end in -u (e.g. turu- 'to rule', hlapu- 'to stream in the wind').",
          "Number agreement: when the subject is plural (with no pronominal suffix on the verb), the verb takes -r.",
        ],
      },
      {
        id: "u4-aoristo-presente",
        title: "Aorist vs. Present Continuous",
        summary:
          "Quenya distinguishes habitual/general actions (Aorist) from actions happening right now (Present Continuous).",
        points: [
          "Aorist (general truths / habit): primary verbs take -e (pl. -ir; becomes -i- before suffixes, e.g. matinye). -A and -U verbs use the bare stem (pl. -r).",
          "Present Continuous (happening now): primary verbs lengthen the stem vowel + -a (pl. -ar), e.g. mat- → máta. -A verbs change -a to -ea (lanta → lantea). -U verbs add -a (turu → turua).",
        ],
        examples: [
          { quenya: "I elda mate.", pt: "The elf eats (in general)." },
          { quenya: "I elda máta.", pt: "The elf is eating (now)." },
        ],
      },
      {
        id: "u4-pronomes",
        title: "Independent Pronouns and Pronominal Suffixes",
        summary:
          "Subject pronouns are attached to the end of the verb. Independent pronouns serve as objects or with the copula.",
        points: [
          "Independent: ni (I/me), tye (thou), lye (you pol.), se (he/she), sa (it), me (we excl.), ve (we incl.), le (you pl.), te (they).",
          "Verbal subject suffixes: -nye/-n (I), -lye/-l (you pol.), -tye/-t (thou fam.), -s/-se/-sse (he/she), -lve (we incl.), -lme (we excl.), -lde (you pl.), -nte/-lte (they).",
          "Possessive noun suffixes: -nya (my), -lya (your), -tya (thy), -rya/-ya (his/her), -lva (our incl.), -lma (our excl.), -lda (your pl.), -nta (their).",
          "Direct object suffix after long subject suffix: -s (sg) and -t (pl). e.g. tirinye-s ('I watch him/her').",
        ],
      },
      {
        id: "u4-negacao-perguntas-imperativo",
        title: "Negation, Questions, and Imperative",
        summary:
          "Core structures for forming complete statements, requests, and questions.",
        points: [
          "Factual negation ('not'): negative verb lá- / lá / la (e.g. Lá matinye, 'I do not eat').",
          "Refusal / Negative imperative ('will not / do not!'): vá- / vá / ava (e.g. Áva kare!, 'Do not do it!').",
          "Yes/No questions: intonation or initial particle ma (e.g. Ma tirilye?, 'Do you see?').",
          "Imperative: particle á + aorist (Á kare!, 'Do!'), bare aorist, or suffix -á; with pronouns: áni ('do for me'), áse, ánin.",
          "Agreement ('yes'): ná / náto for facts; aþa- / þá for requests.",
        ],
      },
    ],
  },
  {
    id: "unidade-5",
    unitNumber: 5,
    badge: "Unit 5",
    title: "Adjectives and Spatial Cases",
    subtitle:
      "Agreement and comparison of adjectives, Locative (-sse), Ablative (-llo), Instrumental (-nen), and spatial/temporal prepositions.",
    lessons: [
      { id: "licao-7-adjetivos", label: "Lesson 7: Adjectives and Agreement" },
      {
        id: "licao-8-casos-espaciais",
        label: "Lesson 8: Spatial Cases: Locative and Ablative",
      },
    ],
    sections: [
      {
        id: "u5-adjetivos",
        title: "Adjectives: Position, Agreement, and Comparison",
        summary:
          "Adjectives agree in number with their noun and change position depending on their function.",
        points: [
          "Position: precede the noun attributively (vanya elda, 'fair elf'); follow the noun predicatively (i elda ná vanya).",
          "Plural of adjectives: ending in -a changes to -e (vanya → vanye); ending in -e or a consonant changes to -i (morne → morni).",
          "Comparative: adjective + lá ('beyond, more than'), e.g. túra lá i alda ('greater than the tree').",
          "Intensive / Superlative: prefix an- / ana- (am- before b, p, m), e.g. ancalima ('most bright'). Combined with genitive or partitive it forms the relative superlative.",
        ],
      },
      {
        id: "u5-casos-espaciais",
        title: "Locative (-sse), Ablative (-llo), and Instrumental (-nen)",
        summary:
          "The three main cases for static location, origin of motion, and means or tool.",
        points: [
          "Locative (-sse sg / -ssen pl; -esse after consonant; optional -de after l/n): 'in, inside, on' (e.g. Imladrisse, 'in Rivendell'). Short temporal locative: -s (aurës, 'on the day').",
          "Ablative (-llo sg / -llon pl): 'from, out of' (e.g. Valinorello, 'from Valinor').",
          "Instrumental (-nen sg / -inen pl): 'with, by means of' (e.g. macilnen, 'with a sword'). For company ('together with'), use as / ó.",
        ],
      },
      {
        id: "u5-preposicoes",
        title: "Prepositions and Space/Time Inversion",
        summary:
          "Prepositions complement the case system, and front/back in time works inversely compared with English:",
        points: [
          "or ('above, over'), ara ('beside'), et ('out of' + ablative), nu ('under'), ú ('without' + genitive).",
          "Space/time inversion: nó means 'before' in time, but 'behind' in space; epe / apa means 'after' in time, but 'in front of' in space.",
        ],
      },
    ],
  },
  {
    id: "unidade-6",
    unitNumber: 6,
    badge: "Unit 6",
    title: "Past and Future Tenses",
    subtitle:
      "Forming the Simple Past, Imperfect, Perfect, Pluperfect, Future (-uva), and Future-in-the-Past.",
    lessons: [
      { id: "licao-9-passado", label: "Lesson 9: Past-Tense Verbs" },
      { id: "licao-10-futuro", label: "Lesson 10: Future-Tense Verbs (-uva)" },
    ],
    sections: [
      {
        id: "u6-passado",
        title: "Simple Past, Imperfect, and Perfect",
        summary:
          "The past tense in Quenya has weak (regular) forms, nasal metathesis, and augmented perfect forms.",
        points: [
          "Weak Simple Past: suffix -ne (-le after stem in -l). In stems with -nt, -nk, -mb, -mp, -ns, nasal infixion occurs (e.g. hat- → hante; nak- → nanke).",
          "Strong Past: some primary verbs alter or lengthen the stem vowel.",
          "Past Imperfect: adds -ne to the present continuous (e.g. mátane, 'was eating'). Habitual ('used to'): -lya-ne.",
          "Present Perfect: augment prefix (copy of the stem vowel) + lengthened stem + -ie (e.g. mat- → amátie, 'has eaten').",
          "Pluperfect: ending -iélane (e.g. amátiélane).",
          "Copula in the past: náne / né; in the perfect: anaie.",
        ],
      },
      {
        id: "u6-futuro",
        title: "Future (-uva) and Variations",
        summary:
          "The future is one of the most regular tenses in Quenya, marked by -uva (plural -uvar).",
        points: [
          "Simple Future: -uva (pl. -uvar). Causative -ta verbs keep a (tultauva); -u verbs lengthen to ú (kelúva). Copula: nauva / nauvar.",
          "Future Continuous (Imperfect): -iluva / -ainuva.",
          "Future Perfect: -iéva (e.g. amátiéva).",
          "Future-in-the-Past: -uváne (and perfect -iévane).",
        ],
        examples: [
          { quenya: "Matuvan.", pt: "I will eat." },
          { quenya: "Nai hiruvalye Valimar!", pt: "Maybe you will find Valimar!" },
        ],
      },
    ],
  },
  {
    id: "unidade-7",
    unitNumber: 7,
    badge: "Unit 7",
    title: "Complementary Cases and Prepositions",
    subtitle:
      "Dative (-n/-en), Possessive (-va/-wa), Instrumental (-nen/-enen), and spatial prepositions.",
    lessons: [
      {
        id: "licao-11-dativo-possessivo",
        label: "Lesson 11: Dative and Possessive (-n / -va)",
      },
      {
        id: "licao-12-instrumental-preposicoes",
        label: "Lesson 12: Instrumental and Prepositions (-nen)",
      },
    ],
    sections: [
      {
        id: "u7-dativo-possessivo",
        title: "Dative (-n/-en) and Possessive (-va/-wa)",
        summary:
          "These complete the possession and recipient system begun by the Genitive (-o).",
        points: [
          "Dative: -n after a vowel (meldon, 'for/to the friend') and -en after a consonant (ataren, 'for/to the father').",
          "Possessive / Adjectival: -va after a vowel (aldava, 'belonging to the tree') and -wa after a consonant (aranwa).",
        ],
        examples: [
          { quenya: "i meldon", pt: "for/to the friend" },
          { quenya: "i heruva parma", pt: "the book belonging to the lord" },
        ],
      },
      {
        id: "u7-instrumental-preposicoes",
        title: "Instrumental (-nen) and Prepositions",
        summary:
          "The instrumental indicates means/tool; prepositions locate objects in space or express company.",
        points: [
          "Instrumental: -nen after a vowel (cirmanen, 'with the knife') and -enen after a consonant (macilenen, 'with the sword').",
          "Prepositions: or (above), nu (under), ara (beside), et (out of + ablative), as (with, company), ú (without + genitive).",
        ],
        examples: [
          { quenya: "nu i alda", pt: "under the tree" },
          { quenya: "et i coallo", pt: "out of the house" },
        ],
      },
    ],
  },
  {
    id: "unidade-8",
    unitNumber: 8,
    badge: "Unit 8",
    title: "Dual, Partitive, Numerals, and Comparison",
    subtitle:
      "Advanced number forms (dual and partitive), counting 1–10, and comparison with lá / an-.",
    lessons: [
      {
        id: "licao-13-dual-partitivo",
        label: "Lesson 13: Dual and Partitive Plural (-u / -t / -li)",
      },
      {
        id: "licao-14-numerais-comparacao",
        label: "Lesson 14: Numerals and Comparison (lá / an-)",
      },
    ],
    sections: [
      {
        id: "u8-dual-partitivo",
        title: "Dual (-u/-t) and Partitive Plural (-li/-eli)",
        summary:
          "Beyond singular and plural, Quenya marks exact pairs (dual) and indefinite groups (partitive).",
        points: [
          "Natural dual (-u): consonant-stem pairs such as hen (stem hend-) → hendu ('the pair of eyes').",
          "General dual (-t/-et): any two items, e.g. ciryat ('two ships'), mát ('the pair of hands').",
          "Partitive (-li after vowel, -eli after consonant): means 'some / a group of', e.g. aldali, eleneli.",
        ],
      },
      {
        id: "u8-numerais-comparacao",
        title: "Numerals and Comparatives",
        summary:
          "Counting from 1 to 10, basic ordinals, and forming comparatives and intensives.",
        points: [
          "Cardinals: 1 min, 2 atta, 3 neldë, 4 canta, 5 lempë, 6 enquë, 7 otso, 8 tolto, 9 nertë, 10 quain.",
          "Ordinals: 1st minya, 2nd attëa / tatya, 3rd neldëa, 4th cantëa.",
          "Comparative: lá ('beyond, more than'), e.g. túra lá i alda. Intensive: prefix an-/ana-, e.g. ancalima.",
        ],
      },
    ],
  },
  {
    id: "unidade-9",
    unitNumber: 9,
    badge: "Unit 9",
    title: "Negation, Questions, Imperative, and Possessives",
    subtitle:
      "Negative sentences, questions, commands, and possessive/plural verbal suffixes.",
    lessons: [
      {
        id: "licao-15-negacao-perguntas-imperativo",
        label: "Lesson 15: Negation, Questions, and Imperative",
      },
      {
        id: "licao-16-possessivos-pronomes-plurais",
        label: "Lesson 16: Possessives and Plural Pronouns",
      },
    ],
    sections: [
      {
        id: "u9-negacao-perguntas-imperativo",
        title: "Negation (lá/vá), Questions, and Imperative (á/áva)",
        summary:
          "Essential structures for real interaction in Neo-Quenya.",
        points: [
          "Factual negation: lá ('not'). Prohibition / negative imperative: áva + aorist (áva matë!, 'do not eat!').",
          "Yes/no questions begin with ma (Ma cénal i elen?). Interrogatives: man (who), mana (what), massë (where), manen (how).",
          "Affirmative imperative: á + aorist (á tulë!, 'come!').",
        ],
      },
      {
        id: "u9-possessivos-plurais",
        title: "Possessive Suffixes and Plural Verb Subjects",
        summary:
          "Attach possession directly to the noun and conjugate verbs in the plural.",
        points: [
          "Possessives on nouns: -nya (my), -lya (your), -rya (his/her), -lma (our excl.), -nta (their).",
          "Plural verbal subjects: -lvë (we incl.), -lmë (we excl.), -ldë (you pl.), -ntë (they).",
        ],
        examples: [
          { quenya: "coanya / parmalya", pt: "my house / your book" },
          { quenya: "cénalmë i elen", pt: "we (excl.) are seeing the star" },
        ],
      },
    ],
  },
  {
    id: "unidade-10",
    unitNumber: 10,
    badge: "Unit 10",
    title: "Perfect, -U Verbs, and Moods",
    subtitle:
      "Perfect tense (utúlië, acárië), -u verbs (turu-, hlapu-), optative (nai), and conditionals (qui/laqui).",
    lessons: [
      {
        id: "licao-17-perfeito-verbos-u",
        label: "Lesson 17: Perfect and -U Verbs",
      },
      {
        id: "licao-18-optativo-condicional",
        label: "Lesson 18: Optative and Conditionals",
      },
    ],
    sections: [
      {
        id: "u10-perfeito-u",
        title: "Perfect Tense and -U Conjugation",
        summary:
          "The perfect describes a completed action with present result; -u verbs follow their own paradigm.",
        points: [
          "Perfect: prefix with the stem's 1st vowel + lengthened stem vowel + -ië (-e before a suffix), e.g. tul- → utúlië / utúlien.",
          "-U verbs (turu-, hlapu-): aorist turu, present turua, past turunë, future turúva, perfect utúrië.",
        ],
        examples: [
          { quenya: "acárien i parma", pt: "I have made the book" },
          { quenya: "turúva i nórë", pt: "he/she will rule the land" },
        ],
      },
      {
        id: "u10-optativo-condicional",
        title: "Optative (nai) and Conditionals (qui / laqui)",
        summary: "Express wishes, possibilities, and conditions.",
        points: [
          "Optative: nai + future verb ('may it be that...'). e.g. Nai hiruvalyë Valimar!.",
          "Conditionals: qui ('if'), laqui ('unless'), cé ('maybe / in case').",
        ],
      },
    ],
  },
  {
    id: "unidade-11",
    unitNumber: 11,
    badge: "Unit 11",
    title: "Complex Clauses, Adverbs, and Auxiliaries",
    subtitle:
      "Demonstratives (sina/tana/enta), relatives (ya/yassë), conjunctions, adverbs, and auxiliary verbs.",
    lessons: [
      {
        id: "licao-19-demonstrativos-relativos-conjuncoes",
        label: "Lesson 19: Demonstratives, Relatives, and Conjunctions",
      },
      {
        id: "licao-20-adverbios-auxiliares",
        label: "Lesson 20: Adverbs and Auxiliary Verbs",
      },
    ],
    sections: [
      {
        id: "u11-demonstrativos-relativos",
        title: "Demonstratives, Relatives, and Conjunctions",
        summary:
          "Connect subordinate clauses and point to objects at three degrees of distance.",
        points: [
          "Demonstratives: sina (this), tana (that), enta (that yonder / another).",
          "Relatives: ya (which / that) and its locative form yassë (where / in which).",
          "Conjunctions: ar (and), an (for / because), yá (when — distinct from ya).",
        ],
        examples: [
          { quenya: "sina coa yassë cénan", pt: "this house where I see" },
          { quenya: "Anar ar Isil", pt: "the Sun and the Moon" },
        ],
      },
      {
        id: "u11-adverbios-auxiliares",
        title: "Temporal Adverbs and Auxiliaries",
        summary:
          "Place actions in time and express ability, knowledge, desire, or permission.",
        points: [
          "Adverbs: sí (now), oialë (forever), andavë (long / at great length).",
          "Auxiliaries: pol- (can, physically able), ista- (know how), mer- (wish/want), lerta- (be free/permitted).",
        ],
        examples: [
          { quenya: "polin tulë", pt: "I can come" },
          { quenya: "sí cénan i elen", pt: "now I see the star" },
        ],
      },
    ],
  },
  {
    id: "unidade-12",
    unitNumber: 12,
    badge: "Unit 12",
    title: "Participles, Gerund, Derivation, and Classic Reading",
    subtitle:
      "Active/passive participles, gerunds, productive affixes, and famous Tolkien verses.",
    lessons: [
      {
        id: "licao-21-participios-gerundios",
        label: "Lesson 21: Participles and Gerunds",
      },
      {
        id: "licao-22-derivacao-frases-classicas",
        label: "Lesson 22: Derivation and Classic Phrases",
      },
    ],
    sections: [
      {
        id: "u12-participios-gerundio",
        title: "Participles (-ila / -la / -ina) and Gerund (-ië / -rë / -yë)",
        summary: "Turn verbs into adjectives and verbal nouns.",
        points: [
          "Active Participle: primary (lengthened stem + -ila, e.g. mátila), -a (+ -ila, e.g. kiryaila), -u (+ -la, e.g. turula).",
          "Passive Participle: -ina (matina, cenina, turuina).",
          "Gerund: -ië (primary: matië), -rë (-a: lindarë), -yë (-u: turuyë).",
        ],
      },
      {
        id: "u12-derivacao-classicas",
        title: "Derivational Affixes and Classic Phrases",
        summary:
          "Expand your vocabulary with prefixes/suffixes and read real lines from Middle-earth.",
        points: [
          "Affixes: -ima ('-able/-ible', cénima, melima), -inqua ('full of', alcarinqua), ú- (negation, úcalima), -indo (agent, carindo), -nwa (perfective, vanwa).",
          "Classic phrases: Aurë entuluva! ('Day shall come again!'), Utúlie'n aurë! ('The day has come!').",
        ],
      },
    ],
  },
  {
    id: "avancado-tabelas",
    unitNumber: null,
    badge: "Advanced Reference",
    title: "Moods, Participles, Affixes, and Full Tables",
    subtitle:
      "Advanced Atanquesta topics and complete declension, conjugation, and pronoun reference charts.",
    lessons: [],
    sections: [
      {
        id: "av-numerais",
        title: "Numerals and Fractions",
        summary: "Cardinals, ordinals, and fractions in Neo-Quenya:",
        points: [
          "Cardinals (1–10): 1 min, 2 atta, 3 nelde, 4 kanta, 5 lempe, 6 enque, 7 otso, 8 toldo, 9 nerte, 10 quain / kean.",
          "Ordinals: 1st minya, 2nd attea / tatya, 3rd neldea, 4th kantea (generally formed with -ea).",
          "Fractions: suffix -sta / -ta (e.g. neldesta, 'one third').",
        ],
      },
      {
        id: "av-modos-participios",
        title: "Optative, Conditionals, Infinitives, Gerunds, and Participles",
        summary:
          "Structures for expressing wishes, hypotheses, and non-finite verb forms.",
        points: [
          "Optative (wish): nai + future ('may it be that...') or na + future/adjective.",
          "Conditionals and uncertainty: qui ('if'), ké ('maybe/in case'), kénai, kenasta, kéla / quila, ai / aike, laqui ('unless').",
          "General Infinitive: stem/aorist; Particular Infinitive (with object/subject): -ita.",
          "Gerund: -ie (primary and -ta), -re (-ya/-a), -ye (-u).",
          "Participles: Active -ila (lengthened stem; -la in -u); Passive -ina; Imperfect Passive -aina; Perfect Active/Passive -iéla / -iéna; Perfective -nwa / -nwe; Future -uvaila / -uvaina; Adverbial an(a)- + lengthened stem + -ie.",
        ],
      },
      {
        id: "av-pronomes-verbos-afixos",
        title: "Advanced Pronouns, Special Verbs, and Affixes",
        summary:
          "Emphatic, reflexive, and relative pronouns, impersonal/auxiliary verbs, and word formation.",
        points: [
          "Emphatic: inye, elye, isse, elve, elme, ilke, inte. Reflexive: imni, imle, intye, inse, insa, inwe, imme, inde, inte.",
          "Demonstratives: sina/sine (this), tana/tane (that), enta/ente (that yonder). Relatives: ya/ye/i (declinable: yasse, yan, yalle, yello, yenna, yeo); ha ('which'); sa ('that' conjunction).",
          "Impersonal verbs: kelya- (to rain), niku- (to snow), nem- (to seem), óla- (to dream), mauya- (to be needed), or- (to impel), ek- (there is/are).",
          "Auxiliaries: pol- (physical ability), ista- (know how), lerta- (be permitted), mer- (to wish/want).",
          "Nominal/adjectival affixes: negative la-/al-/ú-/il-; abstract -sse/-ie/-sta/-nde; agent -indo/-r(o)/-mo; adjectival -ea, -inqua, -enka/-lóra ('-less'), -(l)ima ('-able'), -ula; causative -ta.",
        ],
      },
      {
        id: "av-tabela-substantivos",
        title: "Full Noun Declension Table",
        summary:
          "Standard paradigms for nouns ending in -a (alda, tree), -e (lasse, leaf), and consonant (maitar, poet/craftsman).",
        tables: [
          {
            headers: [
              "Case",
              "alda (sg / pl / dual)",
              "lasse (sg / pl / dual)",
              "maitar (sg / pl / dual)",
            ],
            rows: [
              [
                "Nominative",
                "alda / aldar / aldat",
                "lasse / lassi / lasset",
                "maitar / maitari / maitat",
              ],
              [
                "Genitive",
                "aldao / aldaon / aldato",
                "lasseo / lasseon / lasseto",
                "maitaro / maitaron / maitarto",
              ],
              [
                "Possessive",
                "aldava / aldaiva / aldahta",
                "lasseva / lassiva / lassehta",
                "maitarwa / maitariva / maitarhta",
              ],
              [
                "Dative",
                "aldan / aldain / aldant",
                "lassen / lassin / lassent",
                "maitaren / maitarin / maitarent",
              ],
              [
                "Allative",
                "aldanna / aldannar / aldanta",
                "lassenna / lassennar / lassenta",
                "maitarenna / maitarinnar / maitarenta",
              ],
              [
                "Locative",
                "aldasse / aldassen / aldatse",
                "lassesse / lassessen / lassetse",
                "maitaresse / maitarissen / maitartse",
              ],
              [
                "Ablative",
                "aldallo / aldallon / aldalto",
                "lassello / lassellon / lasselto",
                "maitarello / maitarillon / maitarlto",
              ],
              [
                "Instrumental",
                "aldanen / aldainen / aldanten",
                "lassenen / lassinen / lassenten",
                "maitarenen / maitarinen / maitarenten",
              ],
            ],
          },
        ],
      },
      {
        id: "av-tabela-verbos",
        title: "Full Verb Conjugation Table",
        summary:
          "Paradigms for mat- (primary, to eat), kirya- (-a, to sail), and turu- (-u, to rule), with plural in parentheses.",
        tables: [
          {
            headers: ["Tense / Form", "mat- (Primary)", "kirya- (-A)", "turu- (-U)"],
            rows: [
              ["Aorist", "mate (matir)", "kirya (kiryar)", "turu (turur)"],
              ["Present Continuous", "máta (mátar)", "kiryea (kiryear)", "turua (turuar)"],
              ["Simple Past", "mante (manter)", "kiryane (kiryaner)", "turune (turuner)"],
              ["Past Imperfect", "mátane (mátaner)", "kiryeane (kiryeaner)", "turuane (turuaner)"],
              ["Present Perfect", "amátie (amátier)", "akiryie (akiryier)", "utúrie (utúrier)"],
              ["Pluperfect", "amátiélane", "akiryiélane", "utúriélane"],
              ["Future", "matuva (matuvar)", "kiryuva (kiryuvar)", "turúva (turúvar)"],
              ["Future Continuous", "matiluva", "kiryainuva", "turuiluva"],
              ["Future Perfect", "amátiéva", "akiryiéva", "utúriéva"],
              ["Future-in-the-Past", "matuváne", "kiryuváne", "turúváne"],
              ["Infinitive", "mate / matita", "kirya / kiryaita", "turu / turuita"],
              ["Gerund", "matie", "kiryare", "turuye"],
              ["Active Participle", "mátila", "kiryaila", "turula"],
              ["Passive Participle", "matina", "kiryaina", "turuina"],
            ],
          },
        ],
      },
      {
        id: "av-tabela-pronomes",
        title: "General Pronoun Table",
        summary: "Consolidated overview of all pronoun series by person:",
        tables: [
          {
            headers: [
              "Person",
              "Independent",
              "Verbal Suffix",
              "Possessive",
              "Emphatic",
              "Reflexive",
            ],
            rows: [
              ["1st sg", "ni", "-nye / -n", "-nya", "inye", "imni"],
              ["2nd sg (pol.)", "lye", "-lye / -l", "-lya", "elye", "imle"],
              ["2nd sg (fam.)", "tye", "-tye / -t", "-tya", "—", "intye"],
              ["3rd sg (anim.)", "se", "-s / -se / -sse", "-rya / -ya", "isse", "inse"],
              ["3rd sg (inan.)", "sa", "-s / -sa", "-rya / -ya", "—", "insa"],
              ["1st pl (incl.)", "ve", "-lve", "-lva", "elve", "inwe"],
              ["1st pl (excl.)", "me", "-lme", "-lma", "elme", "imme"],
              ["2nd pl", "le", "-lde", "-lda", "ilke", "inde"],
              ["3rd pl", "te", "-nte / -lte", "-nta", "inte", "inte"],
            ],
          },
        ],
      },
    ],
  },
];

export function getGrammarGroups(locale: Locale): GrammarUnitGroup[] {
  return locale === "en-GB" ? GRAMMAR_GROUPS_EN : GRAMMAR_GROUPS;
}
