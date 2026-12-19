import type { ExerciseTranslation } from "@/lib/localizeExercise";

export const LESSON_EXERCISES_EN: Record<string, ExerciseTranslation> = {
  // Lesson 1
  "l1-ex1": {
    prompt: "What is the meaning of «Aiya!» in Quenya?",
    options: ["Hello! / Hail!", "Farewell!", "Thank you!", "Good night!"],
    explanation: "«Aiya» is a classic greeting of respect or salutation, equivalent to «Hail!» or «Hello!».",
  },
  "l1-ex2": {
    prompt: "How do you say «star» in Quenya?",
    explanation: "«Elen» means «star» (plural: eleni). «Alda» is tree, «nén» is water, and «anor» is sun.",
  },
  "l1-ex3": {
    prompt: "Match each Quenya word with its English meaning:",
    pairs: ["star", "tree", "water", "sun"],
    explanation: "These four nouns appear frequently in Tolkien's Elvish poetry and names.",
  },
  "l1-ex4": {
    prompt: "Build the phrase: «Hello, star!»",
    explanation: "«Aiya elen» combines the greeting «aiya» with the noun «elen» (star).",
  },
  "l1-ex5": {
    prompt: "Type the Quenya word for «farewell / goodbye»:",
    placeholder: "e.g. namarie",
    explanation: "«Namárië» (pronounced na-MAH-ri-eh) is the famous farewell from Galadriel's lament. Accents are optional when typing.",
  },
  "l1-ex6": {
    prompt: "What does «Isil» mean?",
    options: ["Sun", "Moon", "Tree", "Boat"],
    explanation: "«Isil» is the classic poetic name for the Moon in Quenya, whilst «Anor» is the Sun.",
  },
  "l1-ex7": {
    prompt: "Build the phrase: «Farewell, sun!»",
    explanation: "«Namárië anor» means «Farewell, sun!».",
  },
  "l1-ex8": {
    prompt: "Translate into Quenya: «tree»",
    placeholder: "Type in Quenya...",
    explanation: "«Alda» means «tree» (as in Aldaron or mallorn / malinornë).",
  },
  "l1-ex9": {
    prompt: "Listen to the Quenya word and choose the correct translation:",
    options: ["tree", "star", "sun", "water"],
    explanation: "You heard «elen», which means «star».",
  },
  "l1-ex10": {
    prompt: "Complete the greeting:",
    explanation: "«Aiya» is the greeting used for «Hello! / Hail!».",
  },

  // Lesson 2
  "l2-ex1": {
    prompt: "How do you say «the book» in Quenya?",
    explanation: "«I» is the definite article and «parma» means «book». Therefore «i parma» = «the book».",
  },
  "l2-ex2": {
    prompt: "Match the Quenya nouns with their translations:",
    pairs: ["book", "house", "ship", "man"],
    explanation: "Note that «c» in Quenya is always pronounced /k/: «coa» is /KO-a/ and «cirya» is /KIR-ya/.",
  },
  "l2-ex3": {
    prompt: "Build in Quenya: «the house»",
    explanation: "Since «i» is invariable, it serves for all genders and numbers: «i coa» = «the house».",
  },
  "l2-ex4": {
    prompt: "Which word means «woman»?",
    explanation: "«Nís» means «woman» (stem niss-), whilst «nér» means «man» (stem ner-).",
  },
  "l2-ex5": {
    prompt: "Translate into Quenya: «the ship»",
    placeholder: "e.g. i ...",
    explanation: "«Cirya» means «ship» (as in Círdan / Tar-Ciryatan), so with the definite article it is «i cirya».",
  },
  "l2-ex6": {
    prompt: "Build in Quenya: «the woman»",
    explanation: "«I nís» means «the woman».",
  },
  "l2-ex7": {
    prompt: "Which statement is correct about articles in Quenya?",
    options: [
      "«i» is only used for masculine singular nouns",
      "«i» is invariable for singular and plural definite nouns",
      "There is an indefinite article «a» before nouns",
      "The article always follows the noun",
    ],
    explanation: "The definite article «i» precedes the noun and never changes form in the plural.",
  },
  "l2-ex8": {
    prompt: "Translate into Quenya: «the man»",
    placeholder: "Type in Quenya...",
    explanation: "«I nér» means «the man». Typing «ner» without the accent is also accepted.",
  },
  "l2-ex9": {
    prompt: "Listen to the phrase and type what you heard in Quenya:",
    placeholder: "Type in Quenya...",
    explanation: "«I parma» means «the book».",
  },
  "l2-ex10": {
    prompt: "Complete with the definite article:",
    explanation: "In Quenya, «i» is the only definite article and is invariable.",
  },

  // Lesson 3
  "l3-ex1": {
    prompt: "What is the plural of «alda» (tree)?",
    explanation: "Nouns ending in -a form their plural with -r: alda → aldar (trees).",
  },
  "l3-ex2": {
    prompt: "What is the plural of «elen» (star)?",
    explanation: "Since «elen» ends in a consonant (-n), it forms its plural with -i: eleni (stars).",
  },
  "l3-ex3": {
    prompt: "Match each Quenya plural with its meaning:",
    pairs: ["trees", "stars", "ships", "leaves"],
    explanation: "Note that «lassë» (leaf) ends in -ë, so it replaces -ë with -i → «lassi».",
  },
  "l3-ex4": {
    prompt: "Build in Quenya: «the books»",
    explanation: "«I» is also used in the plural, and «parma» takes -r → «i parmar».",
  },
  "l3-ex5": {
    prompt: "Type the plural of «lómë» (night):",
    placeholder: "e.g. lomi",
    explanation: "Words ending in -ë replace -ë with -i in the plural: lómë → lómi (nights).",
  },
  "l3-ex6": {
    prompt: "Translate into Quenya: «the ships»",
    placeholder: "e.g. i ...",
    explanation: "«Cirya» ends in -a, so the plural is «ciryar» → «i ciryar».",
  },
  "l3-ex7": {
    prompt: "Listen to the plural word and choose its meaning:",
    options: ["trees", "leaves", "stars", "nights"],
    explanation: "«Eleni» is the plural of «elen» (stars).",
  },
  "l3-ex8": {
    prompt: "Complete with the plural of «alda»:",
    explanation: "Nouns ending in -a take -r in the plural: «aldar».",
  },

  // Lesson 4
  "l4-ex1": {
    prompt: "What does «eleno» mean?",
    explanation: "The suffix -o marks the genitive case: elen + -o = «eleno» («of the star»).",
  },
  "l4-ex2": {
    prompt: "How do you say «to the house» in Quenya?",
    explanation: "The allative case (-nna) indicates direction: i coa + -nna = «i coanna» («to the house»).",
  },
  "l4-ex3": {
    prompt: "Match each inflected form with its meaning:",
    pairs: ["of the king", "to the house", "to the ship", "of the star"],
    explanation: "Genitive (-o) expresses possession/origin; Allative (-nna) expresses destination.",
  },
  "l4-ex4": {
    prompt: "Build the phrase: «the king's book» (the book of the king)",
    explanation: "In Quenya, the possessor in the genitive usually precedes the possessed noun: «i arano parma».",
  },
  "l4-ex5": {
    prompt: "Translate into Quenya: «to the ship» (with article)",
    placeholder: "e.g. i ...",
    explanation: "«I cirya» + «-nna» = «i ciryanna» («to the ship»).",
  },
  "l4-ex6": {
    prompt: "Type the genitive form of «aran» (of the king):",
    placeholder: "Type in Quenya...",
    explanation: "Aran + -o = «arano» («of the king»).",
  },
  "l4-ex7": {
    prompt: "Listen and type in Quenya («to the house»):",
    placeholder: "Type in Quenya...",
    explanation: "«Coanna» is «coa» (house) in the allative case (-nna).",
  },
  "l4-ex8": {
    prompt: "Complete the phrase («the book of the king»):",
    explanation: "The genitive «arano» («of the king») precedes the noun «parma».",
  },

  // Lesson 5
  "l5-ex1": {
    prompt: "Match the Quenya verb stems with their meanings:",
    pairs: ["to see", "to come", "to eat", "to sing"],
    explanation: "These four verbs form the foundation of many simple sentences in the course.",
  },
  "l5-ex2": {
    prompt: "What is the present continuous form of «cen-» (is seeing)?",
    explanation: "Lengthen the stem vowel (e → é) and add -a: «céna» («is seeing»).",
  },
  "l5-ex3": {
    prompt: "What does «túla» mean?",
    options: ["is eating", "is seeing", "is coming", "is singing"],
    explanation: "From «tul-» (to come), the present continuous is «túla» («is coming»).",
  },
  "l5-ex4": {
    prompt: "Type the present continuous of «mat-» (is eating):",
    placeholder: "e.g. mata",
    explanation: "Mat- → «máta» (lengthening a → á + ending -a).",
  },
  "l5-ex5": {
    prompt: "Build the sentence: «the man is seeing»",
    explanation: "«I nér céna» = «the man is seeing».",
  },
  "l5-ex6": {
    prompt: "Translate into Quenya: «the woman is coming»",
    placeholder: "e.g. i nis ...",
    explanation: "«I nís túla» combines «i nís» (the woman) with «túla» (is coming).",
  },
  "l5-ex7": {
    prompt: "Listen to the verb form and choose its meaning:",
    options: ["is eating", "is seeing", "is coming", "is singing"],
    explanation: "«Céna» is the present continuous of «cen-» (is seeing).",
  },

  // Lesson 6
  "l6-ex1": {
    prompt: "How do you say «I am seeing» using the short suffix?",
    explanation: "The suffix -n means «I»: céna + -n = «cénan».",
  },
  "l6-ex2": {
    prompt: "What does «líndal» mean?",
    options: ["I am singing", "you are singing", "they are singing", "we are singing"],
    explanation: "The suffix -l means «you»: línda + -l = «líndal».",
  },
  "l6-ex3": {
    prompt: "Build the sentence: «I am seeing the star»",
    explanation: "«Cénan i elen» — the subject «I» is already built into the suffix -n on «cénan».",
  },
  "l6-ex4": {
    prompt: "Build the sentence: «I am coming to the house»",
    explanation: "«Túlan» (I am coming) + «i coanna» (to the house, allative case).",
  },
  "l6-ex5": {
    prompt: "Translate into Quenya: «You are seeing the ship»",
    placeholder: "e.g. cenal i ...",
    explanation: "«Cénal» (you are seeing) + «i cirya» (the ship).",
  },
  "l6-ex6": {
    prompt: "Match each Quenya phrase with its translation:",
    pairs: [
      "I am seeing the star",
      "you are coming to the house",
      "I am eating",
      "you are singing",
    ],
    explanation: "Well done! You can now combine verbs, pronouns, articles, and cases in Neo-Quenya.",
  },
  "l6-ex7": {
    prompt: "Listen to the full sentence and type it in Quenya:",
    placeholder: "Type in Quenya...",
    explanation: "«Cénan i elen» means «I am seeing the star».",
  },
  "l6-ex8": {
    prompt: "Complete the sentence («I am coming to the house»):",
    explanation: "To show destination («to the house»), use the allative «coanna».",
  },

  // Lesson 7
  "l7-ex1": {
    prompt: "Match the Quenya adjectives with their meanings:",
    pairs: ["fair / beautiful", "great / tall", "red", "lovely / fair"],
    explanation: "Common adjectives that precede the noun in Quenya.",
  },
  "l7-ex2": {
    prompt: "How do you say «fair star» in Quenya?",
    explanation: "In the singular, «vanima» keeps -a: «vanima elen».",
  },
  "l7-ex3": {
    prompt: "Complete with the correct plural («red leaves»):",
    explanation: "«Carnë» ends in -ë, so in the plural it becomes «carni».",
  },
  "l7-ex4": {
    prompt: "Build the phrase: «the great trees»",
    explanation: "«I altë aldar» — both the adjective and the noun take the plural.",
  },
  "l7-ex5": {
    prompt: "Listen to the phrase and choose its meaning:",
    options: ["fair star", "fair stars", "great trees", "red leaves"],
    explanation: "«Vanimë eleni» means «fair stars».",
  },
  "l7-ex6": {
    prompt: "Translate into Quenya: «the great book»",
    placeholder: "e.g. i ...",
    explanation: "«I alta parma» = «the great book».",
  },

  // Lesson 8
  "l8-ex1": {
    prompt: "What does «ciryassë» mean?",
    options: ["to the ship", "on/in the ship", "from the ship", "the ships"],
    explanation: "The suffix -ssë marks the locative case: «on/in the ship».",
  },
  "l8-ex2": {
    prompt: "How do you say «from the house (out of the house)» in Quenya?",
    explanation: "The ablative case (-llo) expresses origin/departure: «coallo».",
  },
  "l8-ex3": {
    prompt: "Match the spatial cases:",
    pairs: ["in the house", "from the house (origin)", "to the house", "on/in the ship"],
    explanation: "Compare the three spatial cases: -ssë (in), -nna (to), -llo (from).",
  },
  "l8-ex4": {
    prompt: "Complete («in the tree»):",
    explanation: "«Alda» + «-ssë» = «aldassë» («in the tree»).",
  },
  "l8-ex5": {
    prompt: "Listen and type in Quenya («in the house»):",
    placeholder: "Type in Quenya...",
    explanation: "«Coassë» means «in the house».",
  },
  "l8-ex6": {
    prompt: "Build the sentence: «I am coming from the house»",
    explanation: "«Túlan» (I am coming) + «i coallo» (from the house).",
  },

  // Lesson 9
  "l9-ex1": {
    prompt: "Match the past-tense verbs with their meanings:",
    pairs: ["saw", "came", "ate", "sang"],
    explanation: "Past-tense forms in Quenya.",
  },
  "l9-ex2": {
    prompt: "How do you say «I saw» in Quenya?",
    explanation: "Past «cénë» + «-n» (I) = «cénen».",
  },
  "l9-ex3": {
    prompt: "Build the sentence: «The man came to the house»",
    explanation: "«I nér túlë i coanna» = «The man came to the house».",
  },
  "l9-ex4": {
    prompt: "Complete in the past («You sang»):",
    explanation: "«Lindanë» (sang) + «-l» (you) = «lindanel».",
  },
  "l9-ex5": {
    prompt: "Listen to the past-tense sentence and choose the translation:",
    options: ["I see the ship", "I saw the ship", "I will see the ship", "you saw the ship"],
    explanation: "«Cénen i cirya» means «I saw the ship».",
  },
  "l9-ex6": {
    prompt: "Translate into Quenya: «I came»",
    placeholder: "e.g. tulen",
    explanation: "«Túlë» (came) + «-n» (I) = «túlen».",
  },

  // Lesson 10
  "l10-ex1": {
    prompt: "What is the future of «tul-» (will come)?",
    explanation: "Stem «tul-» + «-uva» = «tuluva» («will come»).",
  },
  "l10-ex2": {
    prompt: "Match the future-tense forms:",
    pairs: ["I will see", "you will come", "will eat", "I will sing"],
    explanation: "The future in -uva is highly regular in Quenya.",
  },
  "l10-ex3": {
    prompt: "Complete in the future («I will see the book»):",
    explanation: "«Cenuvan» means «I will see».",
  },
  "l10-ex4": {
    prompt: "Build in Quenya: «You will come to the ship»",
    explanation: "«Tuluval» (you will come) + «i ciryanna» (to the ship).",
  },
  "l10-ex5": {
    prompt: "Listen and type in Quenya («I will see»):",
    placeholder: "Type in Quenya...",
    explanation: "«Cenuvan» = «I will see».",
  },
  "l10-ex6": {
    prompt: "Translate into Quenya: «I will sing»",
    placeholder: "Type in Quenya...",
    explanation: "«Linda-» drops -a and adds -uva + -n → «linduvan».",
  },

  // Lesson 11
  "l11-ex1": {
    prompt: "What is the meaning of «meldon» (dative of meldo)?",
    options: ["for/to the friend", "of the friend", "in the friend", "with the friend"],
    explanation: "The dative (-n after a vowel) marks the recipient: «meldon» = «for/to the friend».",
  },
  "l11-ex2": {
    prompt: "Complete with the correct dative («for the father»):",
    explanation: "Since «atar» ends in a consonant, it takes -en: «ataren».",
  },
  "l11-ex3": {
    prompt: "How do you say «belonging to the tree» (possessive of alda)?",
    explanation: "The possessive case (-va) expresses physical possession: «aldava».",
  },
  "l11-ex4": {
    prompt: "Build in Quenya: «the lord's book» (using the possessive case)",
    explanation: "«Heruva» = «belonging to the lord»; «i heruva parma».",
  },
  "l11-ex5": {
    prompt: "Listen to the dative form and choose its meaning:",
    options: ["of the mother", "for/to the mother", "in the mother", "with the mother"],
    explanation: "«Ammë» + dative «-n» = «ammën» («for/to the mother»).",
  },
  "l11-ex6": {
    prompt: "Translate into Quenya: «for the son» (yondo + dative)",
    placeholder: "e.g. yondo...",
    explanation: "After a vowel, the dative adds -n: «yondon».",
  },

  // Lesson 12
  "l12-ex1": {
    prompt: "What is the meaning of «cirmanen»?",
    options: ["of the knife", "to the knife", "with the knife", "in the knife"],
    explanation: "The instrumental (-nen) indicates means or tool: «with the knife».",
  },
  "l12-ex2": {
    prompt: "Match the Quenya prepositions:",
    pairs: ["above / over", "under / beneath", "beside / next to", "out of"],
    explanation: "Core spatial prepositions documented in Eldamo.",
  },
  "l12-ex3": {
    prompt: "Complete with the instrumental of «macil» (sword):",
    explanation: "After a consonant, the instrumental adds -enen: «macilenen».",
  },
  "l12-ex4": {
    prompt: "Build in Quenya: «under the tree»",
    explanation: "«Nu» (under) + «i alda» (the tree).",
  },
  "l12-ex5": {
    prompt: "Listen to the phrase and choose its meaning:",
    options: ["under the mountain", "above the mountain", "beside the mountain", "without the mountain"],
    explanation: "«Or» = «above / over»; «orontë» = «mountain».",
  },
  "l12-ex6": {
    prompt: "Translate into Quenya: «out of the house» (et + ablative)",
    placeholder: "e.g. et i ...",
    explanation: "«Et» governs the ablative (-llo): «et i coallo».",
  },

  // Lesson 13
  "l13-ex1": {
    prompt: "What does «hendu» mean?",
    options: ["one eye", "the pair of eyes", "many eyes", "to the eye"],
    explanation: "«Hen» (stem hend-) forms the natural dual with -u: «hendu».",
  },
  "l13-ex2": {
    prompt: "Complete with the dual («two ships»):",
    explanation: "The general dual after a vowel takes -t: «ciryat».",
  },
  "l13-ex3": {
    prompt: "Which form means «some stars» (partitive plural of elen)?",
    explanation: "After a consonant, the partitive takes -eli: «eleneli».",
  },
  "l13-ex4": {
    prompt: "Match each number form with the correct meaning:",
    pairs: [
      "tree (singular)",
      "two trees (dual)",
      "trees (plural)",
      "some trees (partitive)",
    ],
    explanation: "The four number forms in Neo-Quenya.",
  },
  "l13-ex5": {
    prompt: "Listen and choose the meaning:",
    options: ["the pair of hands", "one hand", "some hands", "of the hand"],
    explanation: "«Má» (hand) forms the dual «mát» (the pair of hands).",
  },
  "l13-ex6": {
    prompt: "Translate into Quenya: «some trees» (partitive)",
    placeholder: "e.g. alda...",
    explanation: "After a vowel, the partitive adds -li: «aldali».",
  },

  // Lesson 14
  "l14-ex1": {
    prompt: "Match the numerals from 1 to 4:",
    pairs: ["one", "two", "three", "four"],
    explanation: "Core cardinal numerals confirmed in Eldamo.",
  },
  "l14-ex2": {
    prompt: "What does «minya» mean?",
    options: ["ten", "first", "second", "fifth"],
    explanation: "«Minya» is the ordinal of «min» (one) → «first».",
  },
  "l14-ex3": {
    prompt: "Build in Quenya: «greater than the tree»",
    explanation: "«Lá» means «beyond / more than» in comparisons.",
  },
  "l14-ex4": {
    prompt: "Complete with the numeral «ten»:",
    explanation: "«Quain» (or «cainen») means «ten».",
  },
  "l14-ex5": {
    prompt: "Listen to the intensive form and choose its meaning:",
    options: ["dimly bright", "most bright", "dark", "great"],
    explanation: "The intensive prefix «an-» turns «calima» into «ancalima».",
  },
  "l14-ex6": {
    prompt: "Translate into Quenya: «three»",
    placeholder: "e.g. nelde",
    explanation: "«Neldë» means «three» (ordinal: neldëa).",
  },

  // Lesson 15
  "l15-ex1": {
    prompt: "Match the Quenya interrogatives:",
    pairs: ["who", "what", "where", "how"],
    explanation: "Essential question words for forming interrogatives.",
  },
  "l15-ex2": {
    prompt: "Which phrase means «Do you see the star?»",
    explanation: "«Ma» introduces yes/no questions.",
  },
  "l15-ex3": {
    prompt: "Build in Quenya: «do not eat!» (negative imperative)",
    explanation: "«Áva» + aorist expresses prohibition: «áva matë!».",
  },
  "l15-ex4": {
    prompt: "Complete with the factual negation («I do not see»):",
    explanation: "«Lá» expresses factual negation («not»).",
  },
  "l15-ex5": {
    prompt: "Listen to the command and choose its meaning:",
    options: ["come!", "do not come!", "where are you?", "I came"],
    explanation: "«Á» + aorist («tulë») forms the affirmative imperative: «come!».",
  },
  "l15-ex6": {
    prompt: "Translate into Quenya: «who?»",
    placeholder: "Type in Quenya...",
    explanation: "«Man» means «who».",
  },

  // Lesson 16
  "l16-ex1": {
    prompt: "Match the possessive suffixes on «coa» (house):",
    pairs: ["my house", "your house", "his/her house", "their house"],
    explanation: "Possessive suffixes attached directly to the noun.",
  },
  "l16-ex2": {
    prompt: "What does «cénantë i elen» mean?",
    options: ["I see the star", "you (pl.) see the star", "they are seeing the star", "we see the star"],
    explanation: "The suffix «-ntë» marks the 3rd person plural («they»).",
  },
  "l16-ex3": {
    prompt: "Complete with «we (excl.) are singing»:",
    explanation: "The suffix «-lmë» represents the 1st person plural exclusive.",
  },
  "l16-ex4": {
    prompt: "Build in Quenya: «you (pl.) are coming to the house»",
    explanation: "«Túlaldë» (-ldë = you pl.) + «i coanna».",
  },
  "l16-ex5": {
    prompt: "Listen and choose the meaning:",
    options: ["my book", "your book", "his/her book", "our book"],
    explanation: "«Parma» + «-lya» = «parmalya» («your book»).",
  },
  "l16-ex6": {
    prompt: "Translate into Quenya: «my house»",
    placeholder: "e.g. coa...",
    explanation: "«Coa» (house) + «-nya» (my) = «coanya».",
  },

  // Lesson 17
  "l17-ex1": {
    prompt: "Match each verb with its perfect tense:",
    pairs: [
      "has come / arrived (tul-)",
      "made / has made (car-)",
      "ruled / has ruled (turu-)",
      "flowed / has flowed (kelu-)",
    ],
    explanation: "The perfect repeats the 1st stem vowel as a prefix and lengthens the main vowel.",
  },
  "l17-ex2": {
    prompt: "What is the future of «turu-» (to master / rule)?",
    explanation: "Verbs in -u form the future by lengthening the final -u: turu- → turúva.",
  },
  "l17-ex3": {
    prompt: "Complete with «I have made» (perfect of car-):",
    explanation: "Before a pronominal suffix (-n), -ië becomes -ie: acárien.",
  },
  "l17-ex4": {
    prompt: "Build in Quenya: «I have arrived at the land» (nórë = land)",
    explanation: "«Utúlien» (1sg perfect of tul-) + allative «nórenna».",
  },
  "l17-ex5": {
    prompt: "Listen to the -u form and choose the tense:",
    options: ["present continuous (is flowing)", "past (flowed)", "future (will flow)", "perfect"],
    explanation: "Verbs in -u form the present continuous with -a: kelu- → kelua.",
  },
  "l17-ex6": {
    prompt: "Translate into Quenya: «land / country»",
    placeholder: "e.g. nore",
    explanation: "«Nórë» means «land» or «country» (as in Númenorë).",
  },

  // Lesson 18
  "l18-ex1": {
    prompt: "Match the mood and conditional particles:",
    pairs: ["may it be that / I wish", "if (conditional)", "unless", "maybe / in case"],
    explanation: "Essential particles for wishes, hypotheses, and uncertainty.",
  },
  "l18-ex2": {
    prompt: "How do you express «may you find the house!» in Quenya?",
    explanation: "The optative mood combines «nai» with the future verb (hiruval).",
  },
  "l18-ex3": {
    prompt: "Build in Quenya: «may I see the star»",
    explanation: "«Nai» + «cenuvan» (I will see) forms the optative wish.",
  },
  "l18-ex4": {
    prompt: "Complete with «unless»:",
    explanation: "«Laqui» (lá + qui) means «unless / if not».",
  },
  "l18-ex5": {
    prompt: "Listen to the optative phrase and choose its meaning:",
    options: ["may you come!", "you did not come", "where are you?", "if you come"],
    explanation: "«Nai» + future «tuluval» = «may you come».",
  },
  "l18-ex6": {
    prompt: "Translate into Quenya: «if» (conditional conjunction)",
    placeholder: "Type in Quenya...",
    explanation: "«Qui» introduces conditional clauses («if»).",
  },

  // Lesson 19
  "l19-ex1": {
    prompt: "Match the demonstratives and relatives:",
    pairs: ["this", "that", "that yonder / another", "where / in which"],
    explanation: "Three degrees of distance plus the locative relative yassë.",
  },
  "l19-ex2": {
    prompt: "Which word means «when» (temporal conjunction)?",
    explanation: "The long vowel distinguishes «yá» (when) from the relative «ya» (which/that).",
  },
  "l19-ex3": {
    prompt: "Build in Quenya: «this house where I see»",
    explanation: "«Sina coa» (this house) + «yassë» (where) + «cénan» (I see).",
  },
  "l19-ex4": {
    prompt: "Complete with «and» («the Sun and the Moon»):",
    explanation: "«Ar» is the conjunction «and» in Quenya.",
  },
  "l19-ex5": {
    prompt: "Listen to the word and choose its meaning:",
    options: ["where / in which", "when", "for / because", "this"],
    explanation: "«Yassë» is the relative «ya» declined in the locative (-ssë).",
  },
  "l19-ex6": {
    prompt: "Translate into Quenya: «glory / splendour»",
    placeholder: "Type in Quenya...",
    explanation: "«Alcar» means «glory» or «splendour».",
  },

  // Lesson 20
  "l20-ex1": {
    prompt: "Match the Quenya auxiliary verbs:",
    pairs: ["can (physical ability)", "know how (skill)", "wish / want", "be free / permitted"],
    explanation: "Auxiliaries precede the main verb in the aorist or infinitive.",
  },
  "l20-ex2": {
    prompt: "What does the adverb «oialë» mean?",
    options: ["now", "forever", "yesterday", "unless"],
    explanation: "«Oialë» means «forever» (eternally).",
  },
  "l20-ex3": {
    prompt: "Complete with «now»:",
    explanation: "«Sí» indicates immediate present time («now»).",
  },
  "l20-ex4": {
    prompt: "Build in Quenya: «I can come»",
    explanation: "«Polin» (1sg aorist of pol-) + «tulë» (to come).",
  },
  "l20-ex5": {
    prompt: "Listen to the adverb and choose its meaning:",
    options: ["for a long time", "now", "forever", "quickly"],
    explanation: "«Andavë» comes from «anda» (long) + adverbial suffix «-vë».",
  },
  "l20-ex6": {
    prompt: "Translate into Quenya: «now»",
    placeholder: "e.g. si",
    explanation: "«Sí» means «now».",
  },

  // Lesson 21
  "l21-ex1": {
    prompt: "Match the non-finite forms of «mat-» (to eat):",
    pairs: [
      "eating (active part.)",
      "eaten (passive part.)",
      "the act of eating (gerund)",
      "ate (simple past)",
    ],
    explanation: "Essential forms for reduced clauses and verbal nouns.",
  },
  "l21-ex2": {
    prompt: "What is the passive participle of «cen-» («seen»)?",
    explanation: "The regular passive participle adds -ina to the stem: cen- → cenina.",
  },
  "l21-ex3": {
    prompt: "Complete with the active participle of «turu-» («ruling»):",
    explanation: "Verbs in -u use -la for the active participle: turu- → turula.",
  },
  "l21-ex4": {
    prompt: "Build in Quenya: «the written book» (teca- = to write)",
    explanation: "«Tecaina» (passive participle) works as an adjective before the noun.",
  },
  "l21-ex5": {
    prompt: "Listen to the gerund and choose its meaning:",
    options: ["the act of singing (gerund)", "singing (active)", "sung (passive)", "I will sing"],
    explanation: "Verbs in -a form the gerund with -rë: linda- → lindarë.",
  },
  "l21-ex6": {
    prompt: "Type the active participle of «tul-» («coming»):",
    placeholder: "e.g. tulila",
    explanation: "Lengthened stem + -ila: tul- → túlila.",
  },

  // Lesson 22
  "l22-ex1": {
    prompt: "Match each derived word with its meaning:",
    pairs: ["visible", "glorious", "dark / unbright", "maker / craftsman"],
    explanation: "Affixes let you build and recognise dozens of new words in Eldamo.",
  },
  "l22-ex2": {
    prompt: "What is the meaning of the classic phrase «Utúlie'n aurë!»?",
    options: ["The day has come!", "Night has begun!", "Farewell forever!", "This land is fair!"],
    explanation: "«Utúlië» (perfect of tul-) + «'n» (i, the) + «aurë» (day).",
  },
  "l22-ex3": {
    prompt: "Build the classic cry: «Day shall come again!»",
    explanation: "Húrin's cry in The Silmarillion: «Aurë entuluva!».",
  },
  "l22-ex4": {
    prompt: "Complete with «lovable / fair» (mel- + -ima):",
    explanation: "The suffix -ima denotes a quality: mel- (to love) → melima (lovable).",
  },
  "l22-ex5": {
    prompt: "Listen to the derived word and choose its meaning:",
    options: ["gone / lost / past", "visible", "glorious", "child"],
    explanation: "«Vanwa» (from Namárië: vanwa ná, Rómello vanwa) means «gone / lost / past».",
  },
  "l22-ex6": {
    prompt: "Translate into Quenya: «child»",
    placeholder: "e.g. hina",
    explanation: "«Hína» means «child» (plural: hínar).",
  },
};
