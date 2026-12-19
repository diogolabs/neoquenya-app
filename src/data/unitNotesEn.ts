import type { GrammarNote, Unit } from "@/lib/curriculum";
import type { Locale } from "@/lib/i18n";

export const UNIT_NOTES_EN: Record<number, GrammarNote[]> = {
  1: [
    {
      heading: "Pronunciation and the diaeresis (ë)",
      body: "In Quenya every vowel is pronounced. The diaeresis over a final vowel (-ë, as in namárië) reminds the reader that the sound is articulated clearly and never silent.",
      examples: [
        "Aiya! — Hello! / Hail!",
        "Namárië! — Farewell! / Goodbye!",
        "c = always pronounced /k/ (e.g. coa, cirya)",
      ],
    },
    {
      heading: "Definite article (i)",
      body: "Quenya has only the definite article «i», which is invariable (serving for singular and plural). There is no indefinite article («a/an»).",
      examples: [
        "parma (book) → i parma (the book)",
        "coa (house) → i coa (the house)",
        "cirya (ship) → i cirya (the ship)",
      ],
    },
  ],
  2: [
    {
      heading: "Plural in -r",
      body: "Nouns ending in a vowel (other than -ë) generally form the plural by adding -r.",
      examples: [
        "alda (tree) → aldar (trees)",
        "cirya (ship) → ciryar (ships)",
        "parma (book) → parmar (books)",
      ],
    },
    {
      heading: "Plural in -i",
      body: "Nouns ending in a consonant add -i, and nouns ending in -ë replace -ë with -i.",
      examples: [
        "elen (star) → eleni (stars)",
        "lassë (leaf) → lassi (leaves)",
        "lómë (night) → lómi (nights)",
      ],
    },
  ],
  3: [
    {
      heading: "Genitive Case (-o)",
      body: "Indicates possession or origin («of», «from»). Add -o to the noun (replacing final -a or -o where applicable).",
      examples: [
        "elen (star) → eleno (of the star)",
        "aran (king) → arano (of the king)",
        "i arano parma — the king's book",
      ],
    },
    {
      heading: "Allative Case (-nna)",
      body: "Indicates movement towards something («to», «towards»). Add -nna after a vowel (or -enna after a consonant).",
      examples: [
        "coa (house) → coanna (to the house)",
        "cirya (ship) → ciryanna (to the ship)",
        "i coanna — to the house",
      ],
    },
  ],
  4: [
    {
      heading: "Aorist and Present continuous",
      body: "Primary verbs (without -a in the stem, such as mat-, cen-, tul-) form the aorist (general/habitual truth) with -ë (becoming -i- before suffixes) and the present continuous by lengthening the stem vowel + -a.",
      examples: [
        "mat- (to eat) → matë / máta (is eating)",
        "cen- (to see) → cenë / céna (is seeing)",
        "tul- (to come) → tulë / túla (is coming)",
      ],
    },
    {
      heading: "Pronominal suffixes (-n / -nyë and -l / -lyë)",
      body: "Subject pronouns are normally attached to the end of the verb: -n or -nyë for «I», and -l or -lyë for «you».",
      examples: [
        "cénan i elen — I am seeing the star",
        "túlan i coanna — I am coming to the house",
        "líndal — you are singing",
      ],
    },
  ],
  5: [
    {
      heading: "Plural of adjectives (-a → -ë, -ë → -i)",
      body: "Adjectives usually precede the noun and agree in number: those ending in -a change to -ë, and those ending in -ë change to -i.",
      examples: [
        "vanima elen (fair star) → vanimë eleni (fair stars)",
        "alta alda (great tree) → altë aldar (great trees)",
        "carnë lassë (red leaf) → carni lassi (red leaves)",
      ],
    },
    {
      heading: "Locative (-ssë) and Ablative (-llo)",
      body: "The locative (-ssë) means «in / inside / at» and the ablative (-llo) indicates origin: «from / out of».",
      examples: [
        "coassë — in the house",
        "coallo — from the house",
        "ciryassë — on/in the ship",
      ],
    },
  ],
  6: [
    {
      heading: "Simple past",
      body: "Many primary verbs form the past by lengthening the stem vowel + -ë (or with -në in stems ending in -n/-l/-r).",
      examples: [
        "cen- (to see) → cénë (saw) / cénen (I saw)",
        "tul- (to come) → túlë (came) / túlen (I came)",
        "linda- (to sing) → lindanë (sang)",
      ],
    },
    {
      heading: "Future (-uva)",
      body: "The future tense is very regular in Quenya: add -uva to the verb stem (dropping final -a if present).",
      examples: [
        "cen- → cenuva (will see) / cenuvan (I will see)",
        "tul- → tuluva (will come) / tuluval (you will come)",
        "linda- → linduva (will sing)",
      ],
    },
  ],
  7: [
    {
      heading: "Dative (-n / -en) and Possessive (-va / -wa)",
      body: "The dative marks the recipient or indirect object («to / for»). The possessive (-va after a vowel, -wa after a consonant) indicates physical possession or characteristic.",
      examples: [
        "meldo (friend) → meldon (for/to the friend)",
        "atar (father) → ataren (for/to the father)",
        "alda (tree) → aldava (belonging to the tree)",
      ],
    },
    {
      heading: "Instrumental (-nen) and Prepositions",
      body: "The instrumental indicates means or tool («with / by means of»). Prepositions such as «or» (above), «nu» (under), «ara» (beside), «et» (out of), and «ú» (without) add spatial clarity.",
      examples: [
        "cirma → cirmanen (with the knife)",
        "macil → macilenen (with the sword)",
        "or i alda — above the tree / et i coallo — out of the house",
      ],
    },
  ],
  8: [
    {
      heading: "Dual (-u / -t) and Partitive Plural (-li)",
      body: "The dual marks exactly two items: -u for natural pairs ending in a consonant (hen → hendu) and -t/-et for general pairs. The partitive (-li/-eli) means «some / a group of».",
      examples: [
        "hen (stem hend-) → hendu (the pair of eyes)",
        "cirya → ciryat (two ships)",
        "alda → aldali (some trees)",
      ],
    },
    {
      heading: "Numerals and Comparison",
      body: "Core cardinals: min (1), atta (2), neldë (3), canta (4), lempë (5), enquë (6), otso (7), tolto (8), nertë (9), quain (10). To compare, use «lá» (more than) and to intensify, the prefix «an- / ana-».",
      examples: [
        "minya (first), attëa (second), neldëa (third)",
        "alta lá i alda — greater than the tree",
        "ancalima — most bright",
      ],
    },
  ],
  9: [
    {
      heading: "Negation, Questions, and Imperative",
      body: "Use «lá» for factual negation and «vá/áva» for refusal or negative command. Yes/no questions start with «ma»; open questions use man (who), mana (what), massë (where), and manen (how). The imperative uses «á» + aorist.",
      examples: [
        "Ma cénal i elen? — Do you see the star?",
        "á matë! — eat! / áva matë! — do not eat!",
        "Manen nályë? — How are you?",
      ],
    },
    {
      heading: "Possessive Suffixes and Plural Pronouns",
      body: "Possession is attached directly to the noun (-nya my, -lya your, -rya his/her, -lma our excl., -nta their). Plural subjects appear on verbs (-lvë incl., -lmë excl., -ldë you pl., -ntë they).",
      examples: [
        "coanya (my house) / parmalya (your book)",
        "cénalmë i elen — we (excl.) are seeing the star",
        "lindantë — they are singing",
      ],
    },
  ],
  10: [
    {
      heading: "Perfect Tense and -U Verbs",
      body: "The perfect expresses a completed action with present relevance: prefix with the stem's 1st vowel + lengthened stem vowel + -ië (e.g. tul- → utúlië; car- → acárië). Before suffixes, -ë becomes -e (utúlien). Verbs in -u have present -ua (turua), past -unë (turunë), and future -úva (turúva).",
      examples: [
        "utúlien — I have come / arrived (perfect)",
        "acárien — I have made / done",
        "turúva — will rule (future of turu-)",
      ],
    },
    {
      heading: "Optative (nai) and Conditionals (qui / laqui)",
      body: "To express a wish or hope («may it be that...»), use «nai» followed by a future verb. Conditional clauses use «qui» («if»), «laqui» («unless»), and «cé» («maybe / in case»).",
      examples: [
        "Nai hiruvalyë Valimar! — Maybe you will find Valimar!",
        "Qui cénal i elen... — If you see the star...",
        "laqui tuluvantë — unless they come",
      ],
    },
  ],
  11: [
    {
      heading: "Demonstratives, Relatives, and Conjunctions",
      body: "Demonstratives mark three distances: sina (this), tana (that), and enta (that yonder). The relative «ya» (which/that) takes cases such as «yassë» (where / in which). Common conjunctions: ar (and), an (for/because), yá (when), qui (if).",
      examples: [
        "sina nórë — this land",
        "i coa yassë cénan — the house where I see",
        "yá túlal — when you come",
      ],
    },
    {
      heading: "Adverbs and Auxiliary Verbs",
      body: "Key temporal adverbs include «sí» (now), «oialë» (forever), and «andavë» (long / at great length). Auxiliaries combine with the aorist/infinitive: pol- (can, physically able), ista- (know how), mer- (wish/want), and lerta- (be free/permitted).",
      examples: [
        "sí cénan — now I see",
        "oialë — forever",
        "polin tulë — I can come",
      ],
    },
  ],
  12: [
    {
      heading: "Participles and Gerund",
      body: "The active participle describes the doer (mátila, kiryaila, turula). The passive participle uses -ina (matina, turuina). The gerund («the act of...») uses -ië (primary), -rë (-a), and -yë (-u).",
      examples: [
        "mátila (eating) / matina (eaten)",
        "turula (ruling) / turuina (ruled)",
        "matië (the act of eating) / turuyë (ruling)",
      ],
    },
    {
      heading: "Word Derivation and Classic Phrases",
      body: "Productive affixes expand vocabulary: -ima («-able/-ible», cénima), -inqua («full of», alcarinqua), ú- (negation, úcalima), -indo (agent, carindo), and -nwa (perfective, vanwa).",
      examples: [
        "cénima (visible) / melima (lovable)",
        "Aurë entuluva! — Day shall come again!",
        "Utúlie'n aurë! — The day has come!",
      ],
    },
  ],
};

export function getUnitGrammarNotes(unit: Unit, locale: Locale): GrammarNote[] {
  if (locale === "en-GB" && UNIT_NOTES_EN[unit.id]) {
    return UNIT_NOTES_EN[unit.id];
  }
  return unit.grammarNotes;
}
