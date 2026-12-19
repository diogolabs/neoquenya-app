import type { ExerciseTranslation } from "@/lib/localizeExercise";

export const REVIEW_EXERCISES_EN: Record<string, ExerciseTranslation> = {
  // Block 1 Review
  "rb1-ex1": {
    prompt: "What is the meaning of «eleni»?",
    options: ["stars", "trees", "waters", "houses"],
    explanation: "«Eleni» is the plural of «elen» (star + -i).",
  },
  "rb1-ex2": {
    prompt: "Complete with the correct plural («the leaves»):",
    explanation: "Nouns ending in -ë replace -ë with -i in the plural: lassë → lassi.",
  },
  "rb1-ex3": {
    prompt: "Build the phrase: «the king's trees»",
    explanation: "«I arano aldar» combines the genitive «arano» (of the king) with the plural «aldar».",
  },
  "rb1-ex4": {
    prompt: "Match the terms from Block 1:",
    pairs: ["night", "leaf", "king", "woman"],
    explanation: "Core vocabulary gathered across the first five lessons.",
  },
  "rb1-ex5": {
    prompt: "Listen to the inflected form and choose its meaning:",
    options: ["of the ship", "to the ship", "the ships", "on/in the ship"],
    explanation: "«Ciryanna» is in the allative case (-nna), indicating direction: «to the ship».",
  },
  "rb1-ex6": {
    prompt: "Translate into Quenya: «the man is coming»",
    placeholder: "e.g. i ner ...",
    explanation: "«I nér» (the man) + «túla» (is coming).",
  },
  "rb1-ex7": {
    prompt: "How do you say «the woman is eating» in Quenya?",
    explanation: "«Máta» is the present continuous of «mat-» (to eat).",
  },
  "rb1-ex8": {
    prompt: "Listen and type in Quenya («the night»):",
    placeholder: "Type in Quenya...",
    explanation: "«I lómë» means «the night».",
  },

  // Block 2 Review
  "rb2-ex1": {
    prompt: "What is the plural form of «vanima» (fair) agreeing with «eleni»?",
    explanation: "Adjectives ending in -a change to -ë in the plural: «vanimë eleni» (fair stars).",
  },
  "rb2-ex2": {
    prompt: "Complete with the locative («in the house»):",
    explanation: "The locative case (-ssë) indicates location: «coassë».",
  },
  "rb2-ex3": {
    prompt: "Match each verb form with the correct tense:",
    pairs: [
      "saw (past)",
      "will see (future)",
      "came (past)",
      "will come (future)",
    ],
    explanation: "The future always uses -uva; the past of verbs like cen-/tul- lengthens the vowel + -ë.",
  },
  "rb2-ex4": {
    prompt: "Build in Quenya: «I will see the star»",
    explanation: "«Cenuva» (will see) + «-n» (I) = «cenuvan» («I will see»).",
  },
  "rb2-ex5": {
    prompt: "Listen and choose the meaning of the ablative form:",
    options: ["to the ship", "from the ship (origin)", "on/in the ship", "the ships"],
    explanation: "The ablative case (-llo) indicates origin or departure: «ciryallo» = «from the ship».",
  },
  "rb2-ex6": {
    prompt: "Translate into Quenya: «I saw the tree»",
    placeholder: "e.g. cenen i ...",
    explanation: "Past «cénë» + suffix «-n» (I) = «cénen».",
  },
  "rb2-ex7": {
    prompt: "How do you say «great trees» in Quenya (alta + aldar)?",
    explanation: "«Alta» (great/tall) changes to «altë» in the plural.",
  },
  "rb2-ex8": {
    prompt: "Listen and type in Quenya («I will sing»):",
    placeholder: "Type in Quenya...",
    explanation: "«Linda-» in the future («linduva») + «-n» (I) = «linduvan».",
  },

  // Block 3 Review
  "rb3-ex1": {
    prompt: "Which form is in the dative case («for/to the friend»)?",
    explanation: "The dative after a vowel adds -n: meldo → meldon.",
  },
  "rb3-ex2": {
    prompt: "Complete with the instrumental case («with the book»):",
    explanation: "The instrumental case (-nen) indicates instrument or means: parmanen.",
  },
  "rb3-ex3": {
    prompt: "Match the intermediate concepts from Block 3:",
    pairs: [
      "the pair of eyes (dual)",
      "some trees (partitive)",
      "my house (possessive)",
      "do not eat! (neg. imperative)",
    ],
    explanation: "Summary of dual, partitive, possessive suffixes, and negative imperative.",
  },
  "rb3-ex4": {
    prompt: "Build in Quenya: «greater than the tree» (taller beyond the tree)",
    explanation: "The comparative in Quenya uses «lá» (beyond / more than).",
  },
  "rb3-ex5": {
    prompt: "Listen to the question and choose its meaning:",
    options: ["who are you?", "where is the house?", "how are you?", "what is that?"],
    explanation: "«Manen» means «how»; «manen nályë?» = «how are you?».",
  },
  "rb3-ex6": {
    prompt: "Translate into Quenya: «my book»",
    placeholder: "e.g. parma...",
    explanation: "«Parma» (book) + «-nya» (my) = «parmanya».",
  },
  "rb3-ex7": {
    prompt: "What is the numeral «four» in Quenya?",
    explanation: "min (1), atta (2), neldë (3), canta (4), lempë (5).",
  },
  "rb3-ex8": {
    prompt: "Build in Quenya: «we (excl.) see the star»",
    explanation: "The suffix «-lmë» marks the 1st person plural exclusive («we without you»).",
  },

  // Block 4 Review
  "rb4-ex1": {
    prompt: "What is the perfect tense of «car-» (to make) in the 1st person («I have made»)?",
    explanation: "The perfect uses a vowel prefix + lengthened vowel + -ië (-ie + -n = acárien).",
  },
  "rb4-ex2": {
    prompt: "Complete the optative wish «may you find the star!»:",
    explanation: "«Nai» + future expresses the optative mood (wish/hope).",
  },
  "rb4-ex3": {
    prompt: "Match the connectors and demonstratives from Block 4:",
    pairs: ["this", "where / in which", "if (conditional)", "forever"],
    explanation: "Core structures for complex clauses and time.",
  },
  "rb4-ex4": {
    prompt: "Build in Quenya: «this book which you see»",
    explanation: "«Sina» (this) + «parma» + relative «ya» + «cénal».",
  },
  "rb4-ex5": {
    prompt: "Listen to the -u form and choose its meaning:",
    options: ["he rules", "he will rule", "he ruled", "ruling"],
    explanation: "Verbs in -u lengthen the -u in the future: turu- → turúva.",
  },
  "rb4-ex6": {
    prompt: "Translate into Quenya: «visible» (derived from cen- + -ima)",
    placeholder: "e.g. cenima",
    explanation: "The suffix «-ima» forms adjectives meaning '-able/-ible': cénima.",
  },
  "rb4-ex7": {
    prompt: "What is the active participle of «mat-» («eating / who eats»)?",
    explanation: "Active participle of primary verbs: lengthened stem + -ila → mátila.",
  },
  "rb4-ex8": {
    prompt: "What does the classic phrase «Aurë entuluva!» mean?",
    options: [
      "Night has fallen!",
      "Day shall come again!",
      "Farewell to the stars!",
      "This realm is fair!",
    ],
    explanation: "«Aurë» (day) + «en-» (again) + «tuluva» (will come).",
  },

  // Vocab Pack Lv. 1
  "vn1-ex1": {
    prompt: "Match the elements of nature in Quenya:",
    pairs: ["sky / firmament", "wind / breath", "fire", "earth / soil"],
    explanation: "Four foundational words of Elvish cosmology.",
  },
  "vn1-ex2": {
    prompt: "Listen to the word and choose its meaning:",
    options: ["earth", "fire", "sky / firmament", "wind"],
    explanation: "«Menel» means «sky» or «firmament» (as in Menelmacar).",
  },
  "vn1-ex3": {
    prompt: "Complete («the fire»):",
    explanation: "«Nár» means «fire» (as in Narsil).",
  },
  "vn1-ex4": {
    prompt: "Translate into Quenya: «wind»",
    placeholder: "e.g. sule",
    explanation: "«Súlë» means «wind» or «spirit/breath».",
  },

  // Vocab Pack Lv. 2
  "vn2-ex1": {
    prompt: "Match the colours in Quenya:",
    pairs: ["white", "golden", "silver / shining", "dark / black"],
    explanation: "Classic adjectives of colour and light (e.g. Silmaril, Laurelin).",
  },
  "vn2-ex2": {
    prompt: "How do you say «white star» in Quenya?",
    explanation: "«Ninquë» (white) + «elen» (star) = «ninquë elen».",
  },
  "vn2-ex3": {
    prompt: "Listen and type in Quenya («golden»):",
    placeholder: "Type in Quenya...",
    explanation: "«Laurëa» derives from «laurë» (golden light).",
  },
  "vn2-ex4": {
    prompt: "Build in Quenya: «the golden tree»",
    explanation: "«I laurëa alda» = «the golden tree».",
  },

  // Vocab Pack Lv. 3
  "vn3-ex1": {
    prompt: "Match the time terms in Quenya:",
    pairs: ["day / daylight", "year", "spring", "winter"],
    explanation: "Terms from the Elvish calendar (Auta i lómë, Aurë entuluva!).",
  },
  "vn3-ex2": {
    prompt: "Listen to the word and choose its meaning:",
    options: ["year", "day / daylight", "winter", "spring"],
    explanation: "«Aurë» means «day» (famous in «Aurë entuluva!»).",
  },
  "vn3-ex3": {
    prompt: "Complete («the winter»):",
    explanation: "«Hrívë» means «winter».",
  },
  "vn3-ex4": {
    prompt: "Translate into Quenya: «year»",
    placeholder: "Type in Quenya...",
    explanation: "«Loa» means «year» (a full solar cycle).",
  },

  // Vocab Pack Lv. 4
  "vn4-ex1": {
    prompt: "Match the abstract nouns:",
    pairs: ["song / melody", "wisdom / lore", "heart / inner mind", "peace"],
    explanation: "Poetic and philosophical vocabulary of High Elvish.",
  },
  "vn4-ex2": {
    prompt: "What does «nólë» mean?",
    options: ["song", "wisdom / lore", "peace", "heart"],
    explanation: "«Nólë» (source of the name Noldor) means «wisdom / lore».",
  },
  "vn4-ex3": {
    prompt: "Build in Quenya: «the song of peace»",
    explanation: "«Sívo» (genitive of sívë) + «lindë» (song) = «the song of peace».",
  },
  "vn4-ex4": {
    prompt: "Listen and type in Quenya («song / melody»):",
    placeholder: "Type in Quenya...",
    explanation: "«Lindë» means «song» or «melody».",
  },

  // Vocab Pack Lv. 5
  "vn5-ex1": {
    prompt: "Match the body and voice words in Quenya:",
    pairs: ["eye", "hand", "voice", "cupped hand"],
    explanation: "Classic nouns of body and perception in Eldamo.",
  },
  "vn5-ex2": {
    prompt: "What is the natural dual of «hen» («the pair of eyes»)?",
    explanation: "Natural pairs ending in a consonant take stem + -u: hen (stem hend-) → hendu.",
  },
  "vn5-ex3": {
    prompt: "Listen and choose the meaning:",
    options: ["eye", "voice", "hand", "stone"],
    explanation: "«Óma» means «voice» or «vocal resonance».",
  },
  "vn5-ex4": {
    prompt: "Translate into Quenya: «hand»",
    placeholder: "Type in Quenya...",
    explanation: "«Má» means «hand» (dual: mát).",
  },

  // Vocab Pack Lv. 6
  "vn6-ex1": {
    prompt: "Match the family and nobility terms:",
    pairs: ["father", "mother", "son", "daughter"],
    explanation: "Essential kinship vocabulary in Quenya.",
  },
  "vn6-ex2": {
    prompt: "Complete («for the father» — dative):",
    explanation: "After a consonant, the dative takes -en: atar → ataren.",
  },
  "vn6-ex3": {
    prompt: "Build in Quenya: «my lord»",
    explanation: "«Heru» (lord) + «-nya» (my) = «herunya».",
  },
  "vn6-ex4": {
    prompt: "Listen and type in Quenya («daughter»):",
    placeholder: "Type in Quenya...",
    explanation: "«Seldë» means «daughter» in the Eldamo lexicon.",
  },

  // Vocab Pack Lv. 7
  "vn7-ex1": {
    prompt: "Match the terms of war and instruments:",
    pairs: ["war", "power / mastery", "knife", "sword"],
    explanation: "Epic words ideal for practising the instrumental case (-nen).",
  },
  "vn7-ex2": {
    prompt: "What does «macilenen» mean?",
    options: ["of the sword", "with the sword (by means of)", "for the sword", "in the sword"],
    explanation: "The instrumental case (-nen/-enen) denotes means or instrument.",
  },
  "vn7-ex3": {
    prompt: "Build in Quenya: «with the knife»",
    explanation: "«Cirma» + instrumental «-nen» = «cirmanen».",
  },
  "vn7-ex4": {
    prompt: "Translate into Quenya: «war»",
    placeholder: "Type in Quenya...",
    explanation: "«Ohta» means «war» (from root *ohtā).",
  },

  // Vocab Pack Lv. 8
  "vn8-ex1": {
    prompt: "Match the nouns of realms and glory:",
    pairs: ["land / country", "region / realm", "glory / splendour", "child"],
    explanation: "Epic and everyday vocabulary verified in Eldamo.",
  },
  "vn8-ex2": {
    prompt: "Which derived word means «glorious / full of glory»?",
    explanation: "«Alcar» (glory) + suffix «-inqua» (full of) = «alcarinqua».",
  },
  "vn8-ex3": {
    prompt: "Listen and choose the meaning:",
    options: ["child", "land / country", "fire", "war"],
    explanation: "«Nórë» means «land, country, or people» (e.g. Númenorë).",
  },
  "vn8-ex4": {
    prompt: "Translate into Quenya: «region / realm»",
    placeholder: "Type in Quenya...",
    explanation: "«Arda» means «region, realm» (and also the whole world).",
  },

  // Vocab Pack Lv. 9
  "vn9-ex1": {
    prompt: "Match the adverbs and derived forms:",
    pairs: ["now", "forever", "for a long time", "maker / craftsman"],
    explanation: "Temporal adverbs and agent noun (-indo).",
  },
  "vn9-ex2": {
    prompt: "Complete with «forever»:",
    explanation: "«Oialë» means «forever» (eternally).",
  },
  "vn9-ex3": {
    prompt: "What is the meaning of «utúlië»?",
    options: ["came (past)", "has come / arrived (perfect)", "will come (future)", "coming (participle)"],
    explanation: "The perfect tense of «tul-» is «utúlië» (e.g. Utúlie'n aurë!).",
  },
  "vn9-ex4": {
    prompt: "Translate into Quenya: «now»",
    placeholder: "e.g. si",
    explanation: "«Sí» means «now» (e.g. Sí man i yulma nin enquantuva?).",
  },

  // Vocab Pack Lv. 10
  "vn10-ex1": {
    prompt: "Match the classic Quenya phrases:",
    pairs: [
      "Day shall come again!",
      "The day has come!",
      "Maybe you will find Valimar!",
      "Hail Eärendil, brightest of stars!",
    ],
    explanation: "Actual lines from The Silmarillion and The Lord of the Rings.",
  },
  "vn10-ex2": {
    prompt: "In «Aurë entuluva!», which tense is «entuluva»?",
    options: ["aorist", "past", "future (-uva)", "gerund"],
    explanation: "«En-» (again) + «tul-» (come) + «-uva» (future) = «shall come again».",
  },
  "vn10-ex3": {
    prompt: "Listen and choose the translation of the exclamation:",
    options: ["The day has come!", "Good night!", "See you soon!", "Where is the star?"],
    explanation: "«Utúlië» (perfect of tul-) + «'n» (i, the) + «aurë» (day).",
  },
  "vn10-ex4": {
    prompt: "Build the classic phrase: «Day shall come again!»",
    explanation: "Húrin's cry in the Nirnaeth Arnoediad: «Aurë entuluva!».",
  },
};
