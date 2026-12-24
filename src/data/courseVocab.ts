import type { MorphVerbSpec } from "@/lib/morphology";
import expandedVocab from "./expandedVocab.json" with { type: "json" };

export type SemanticTag =
  | "food"
  | "drink"
  | "place"
  | "person"
  | "object"
  | "nature"
  | "animal"
  | "time"
  | "text"
  | "song"
  | "body"
  | "family"
  | "weapon"
  | "abstract";

export interface CourseNoun {
  id: string;
  word: string;
  stem?: string;
  unit: number;
  ptSg: string;
  ptPl: string;
  enSg: string;
  enPl: string;
  ptGender: "m" | "f";
  tags: SemanticTag[];
  naturalPair?: boolean;
}

export interface CoursePreposition {
  id: string;
  quenya: string;
  pt: string;
  en: string;
  governsCase?: "nominative" | "genitive" | "ablative";
  note: string;
  noteEn: string;
}

export interface CourseNumeral {
  id: string;
  value: number;
  cardinal: string;
  ordinal?: string;
  ptCard: string;
  ptOrd?: string;
  enCard: string;
  enOrd?: string;
}

export interface CourseInterrogative {
  id: string;
  quenya: string;
  pt: string;
  en: string;
  note: string;
  noteEn: string;
}

export interface CourseAuxiliary {
  id: string;
  quenya: string;
  stem: string;
  pt: string;
  en: string;
  note: string;
  noteEn: string;
}

export interface CourseClauseWord {
  id: string;
  quenya: string;
  pt: string;
  en: string;
  category: "demonstrative" | "relative" | "conjunction";
  note: string;
  noteEn: string;
}

export interface CourseAdverb {
  id: string;
  quenya: string;
  pt: string;
  en: string;
  note: string;
  noteEn: string;
}

export interface CourseDerivation {
  id: string;
  base: string;
  baseEn: string;
  derived: string;
  affix: string;
  pt: string;
  en: string;
  note: string;
  noteEn: string;
}

export interface CourseAdjective {
  id: string;
  word: string;
  unit: number;
  ptM: string;
  ptF: string;
  ptMPl: string;
  ptFPl: string;
  en: string;
  compatibleTags: SemanticTag[];
}

export interface CourseVerb extends MorphVerbSpec {
  id: string;
  unit: number;
  ptInf: string;
  ptAorist1sg: string;
  ptAorist2sg: string;
  ptAorist3sg: string;
  ptPresent1sg: string;
  ptPresent2sg: string;
  ptPresent3sg: string;
  ptPast1sg: string;
  ptPast2sg: string;
  ptPast3sg: string;
  ptFuture1sg: string;
  ptFuture2sg: string;
  ptFuture3sg: string;
  enInf: string;
  enAorist1sg: string;
  enAorist2sg: string;
  enAorist3sg: string;
  enPresent1sg: string;
  enPresent2sg: string;
  enPresent3sg: string;
  enPast1sg: string;
  enPast2sg: string;
  enPast3sg: string;
  enFuture1sg: string;
  enFuture2sg: string;
  enFuture3sg: string;
  objectTags?: SemanticTag[];
  requiresAllative?: boolean;
}

export interface CourseGreeting {
  id: string;
  quenya: string;
  pt: string;
  en: string;
  note: string;
  noteEn: string;
}

export const COURSE_GREETINGS: CourseGreeting[] = [
  { id: "lex:aiya", quenya: "Aiya!", pt: "Olá! / Salve!", en: "Hello! / Hail!", note: "Saudação geral muito usada no dia a dia.", noteEn: "Common everyday greeting." },
  { id: "lex:namarie", quenya: "Namárië!", pt: "Adeus! / Passe bem!", en: "Farewell! / Goodbye!", note: "Despedida clássica em Quenya.", noteEn: "Classic Quenya farewell." },
  { id: "lex:mara-aure", quenya: "Mára aurë!", pt: "Bom dia!", en: "Good day!", note: "Literalmente «bom dia» (mára = bom, aurë = dia).", noteEn: "Literally «good day» (mára = good, aurë = day)." },
  { id: "lex:mara-lome", quenya: "Mára lómë!", pt: "Boa noite!", en: "Good night!", note: "Literalmente «boa noite».", noteEn: "Literally «good night»." },
  { id: "lex:hantale", quenya: "Hantalë!", pt: "Obrigado(a)!", en: "Thank you!", note: "Expressão de agradecimento.", noteEn: "Expression of gratitude." },
  { id: "lex:na", quenya: "Ná!", pt: "Sim! / É!", en: "Yes! / It is!", note: "Afirmação curta derivada do verbo «ser».", noteEn: "Short affirmation derived from the verb «to be»." },
  { id: "lex:la", quenya: "Lá!", pt: "Não!", en: "No!", note: "Negação direta em respostas.", noteEn: "Direct negation in answers." },
  { id: "lex:manen-lye", quenya: "Manen nályë?", pt: "Como vai você?", en: "How are you?", note: "Pergunta cotidiana de cumprimento.", noteEn: "Everyday greeting question." },
];

export const COURSE_NOUNS: CourseNoun[] = [
  // Unidade 1 & 2 (cotidiano básico)
  { id: "lex:coa", word: "coa", unit: 1, ptSg: "casa", ptPl: "casas", enSg: "house", enPl: "houses", ptGender: "f", tags: ["place", "object"] },
  { id: "lex:parma", word: "parma", unit: 1, ptSg: "livro", ptPl: "livros", enSg: "book", enPl: "books", ptGender: "m", tags: ["object", "text"] },
  { id: "lex:cirya", word: "cirya", unit: 1, ptSg: "navio", ptPl: "navios", enSg: "ship", enPl: "ships", ptGender: "m", tags: ["object", "place"] },
  { id: "lex:alda", word: "alda", unit: 1, ptSg: "árvore", ptPl: "árvores", enSg: "tree", enPl: "trees", ptGender: "f", tags: ["nature"] },
  { id: "lex:elen", word: "elen", unit: 1, ptSg: "estrela", ptPl: "estrelas", enSg: "star", enPl: "stars", ptGender: "f", tags: ["nature"] },
  { id: "lex:lasse", word: "lassë", unit: 1, ptSg: "folha", ptPl: "folhas", enSg: "leaf", enPl: "leaves", ptGender: "f", tags: ["nature"] },
  { id: "lex:lome", word: "lómë", unit: 1, ptSg: "noite", ptPl: "noites", enSg: "night", enPl: "nights", ptGender: "f", tags: ["time", "nature"] },
  { id: "lex:aure", word: "aurë", unit: 1, ptSg: "dia", ptPl: "dias", enSg: "day", enPl: "days", ptGender: "m", tags: ["time"] },
  { id: "lex:aran", word: "aran", unit: 2, ptSg: "rei", ptPl: "reis", enSg: "king", enPl: "kings", ptGender: "m", tags: ["person"] },
  { id: "lex:ner", word: "nér", stem: "ner", unit: 2, ptSg: "homem", ptPl: "homens", enSg: "man", enPl: "men", ptGender: "m", tags: ["person"] },
  { id: "lex:nis", word: "nís", stem: "niss", unit: 2, ptSg: "mulher", ptPl: "mulheres", enSg: "woman", enPl: "women", ptGender: "f", tags: ["person"] },
  { id: "lex:masta", word: "masta", unit: 2, ptSg: "pão", ptPl: "pães", enSg: "bread", enPl: "loaves", ptGender: "m", tags: ["food"] },
  { id: "lex:yave", word: "yávë", unit: 2, ptSg: "fruto", ptPl: "frutos", enSg: "fruit", enPl: "fruits", ptGender: "m", tags: ["food", "nature"] },
  { id: "lex:nen", word: "nén", stem: "nen", unit: 2, ptSg: "água", ptPl: "águas", enSg: "water", enPl: "waters", ptGender: "f", tags: ["drink", "nature"] },
  { id: "lex:sava", word: "miruvórë", unit: 2, ptSg: "néctar", ptPl: "néctares", enSg: "nectar", enPl: "nectars", ptGender: "m", tags: ["drink"] },
  { id: "lex:calma", word: "calma", unit: 2, ptSg: "lâmpada", ptPl: "lâmpadas", enSg: "lamp", enPl: "lamps", ptGender: "f", tags: ["object"] },
  { id: "lex:sar", word: "sar", unit: 2, ptSg: "pedra", ptPl: "pedras", enSg: "stone", enPl: "stones", ptGender: "f", tags: ["nature", "object"] },
  { id: "lex:huan", word: "röa", unit: 2, ptSg: "cão", ptPl: "cães", enSg: "dog", enPl: "dogs", ptGender: "m", tags: ["animal"] },
  { id: "lex:rocco", word: "rocco", unit: 2, ptSg: "cavalo", ptPl: "cavalos", enSg: "horse", enPl: "horses", ptGender: "m", tags: ["animal"] },
  { id: "lex:aiwe", word: "aiwë", unit: 2, ptSg: "pássaro", ptPl: "pássaros", enSg: "bird", enPl: "birds", ptGender: "m", tags: ["animal"] },
  { id: "lex:linde", word: "lindë", unit: 2, ptSg: "canção", ptPl: "canções", enSg: "song", enPl: "songs", ptGender: "f", tags: ["song"] },
  { id: "lex:quetta", word: "quetta", unit: 2, ptSg: "palavra", ptPl: "palavras", enSg: "word", enPl: "words", ptGender: "f", tags: ["text"] },

  // Unidade 3 (lugares e posse cotidiana)
  { id: "lex:taure", word: "taurë", unit: 3, ptSg: "floresta", ptPl: "florestas", enSg: "forest", enPl: "forests", ptGender: "f", tags: ["place", "nature"] },
  { id: "lex:osto", word: "osto", unit: 3, ptSg: "cidade", ptPl: "cidades", enSg: "city", enPl: "cities", ptGender: "f", tags: ["place"] },
  { id: "lex:oronte", word: "oron", stem: "oront", unit: 3, ptSg: "montanha", ptPl: "montanhas", enSg: "mountain", enPl: "mountains", ptGender: "f", tags: ["place", "nature"] },
  { id: "lex:tar", word: "tári", unit: 3, ptSg: "rainha", ptPl: "rainhas", enSg: "queen", enPl: "queens", ptGender: "f", tags: ["person"] },
  { id: "lex:meldo", word: "meldo", unit: 3, ptSg: "amigo", ptPl: "amigos", enSg: "friend", enPl: "friends", ptGender: "m", tags: ["person"] },
  { id: "lex:seldo", word: "yonyo", unit: 3, ptSg: "menino", ptPl: "meninos", enSg: "boy", enPl: "boys", ptGender: "m", tags: ["person"] },
  { id: "lex:vende", word: "vendë", unit: 3, ptSg: "donzela", ptPl: "donzelas", enSg: "maiden", enPl: "maidens", ptGender: "f", tags: ["person"] },
  { id: "lex:sire", word: "sírë", unit: 3, ptSg: "rio", ptPl: "rios", enSg: "river", enPl: "rivers", ptGender: "m", tags: ["place", "nature"] },
  { id: "lex:eare", word: "ëar", stem: "ear", unit: 3, ptSg: "mar", ptPl: "mares", enSg: "sea", enPl: "seas", ptGender: "m", tags: ["place", "nature"] },
  { id: "lex:malle", word: "tië", unit: 3, ptSg: "estrada", ptPl: "estradas", enSg: "road", enPl: "roads", ptGender: "f", tags: ["place"] },
  { id: "lex:quenta", word: "quenta", unit: 3, ptSg: "história", ptPl: "histórias", enSg: "story", enPl: "stories", ptGender: "f", tags: ["text"] },

  // Unidade 4 & 5 (objetos e natureza)
  { id: "lex:macil", word: "macil", unit: 4, ptSg: "espada", ptPl: "espadas", enSg: "sword", enPl: "swords", ptGender: "f", tags: ["object"] },
  { id: "lex:lote", word: "lótë", unit: 5, ptSg: "flor", ptPl: "flores", enSg: "flower", enPl: "flowers", ptGender: "f", tags: ["nature", "object"] },
  { id: "lex:anor", word: "Anar", stem: "Anar", unit: 5, ptSg: "sol", ptPl: "sóis", enSg: "sun", enPl: "suns", ptGender: "m", tags: ["nature"] },
  { id: "lex:isil", word: "Isil", stem: "Isil", unit: 5, ptSg: "lua", ptPl: "luas", enSg: "moon", enPl: "moons", ptGender: "f", tags: ["nature"] },
  { id: "lex:falma", word: "falma", unit: 5, ptSg: "onda", ptPl: "ondas", enSg: "wave", enPl: "waves", ptGender: "f", tags: ["nature"] },
  { id: "lex:camba", word: "camba", unit: 5, ptSg: "mão", ptPl: "mãos", enSg: "cupped hand", enPl: "cupped hands", ptGender: "f", tags: ["object"] },
  { id: "lex:sambe", word: "latsë", unit: 5, ptSg: "quarto", ptPl: "quartos", enSg: "room", enPl: "rooms", ptGender: "m", tags: ["place"] },
  { id: "lex:tarwa", word: "tarwa", unit: 5, ptSg: "jardim", ptPl: "jardins", enSg: "garden", enPl: "gardens", ptGender: "m", tags: ["place", "nature"] },

  // Unidade 7, 8 & 9 (Bloco 3 — validados no Eldamo)
  { id: "lex:atar", word: "atar", unit: 7, ptSg: "pai", ptPl: "pais", enSg: "father", enPl: "fathers", ptGender: "m", tags: ["person", "family"] },
  { id: "lex:amme", word: "ammë", unit: 7, ptSg: "mãe", ptPl: "mães", enSg: "mother", enPl: "mothers", ptGender: "f", tags: ["person", "family"] },
  { id: "lex:yondo", word: "yondo", unit: 7, ptSg: "filho", ptPl: "filhos", enSg: "son", enPl: "sons", ptGender: "m", tags: ["person", "family"] },
  { id: "lex:selde", word: "seldë", unit: 7, ptSg: "filha", ptPl: "filhas", enSg: "daughter", enPl: "daughters", ptGender: "f", tags: ["person", "family"] },
  { id: "lex:heru", word: "heru", unit: 7, ptSg: "senhor", ptPl: "senhores", enSg: "lord", enPl: "lords", ptGender: "m", tags: ["person"] },
  { id: "lex:cirma", word: "cirma", unit: 7, ptSg: "faca", ptPl: "facas", enSg: "knife", enPl: "knives", ptGender: "f", tags: ["object", "weapon"] },
  { id: "lex:hen", word: "hen", stem: "hend", unit: 8, ptSg: "olho", ptPl: "olhos", enSg: "eye", enPl: "eyes", ptGender: "m", tags: ["body"], naturalPair: true },
  { id: "lex:ma-hand", word: "má", stem: "má", unit: 8, ptSg: "mão", ptPl: "mãos", enSg: "hand", enPl: "hands", ptGender: "f", tags: ["body"], naturalPair: true },
  { id: "lex:oma", word: "óma", unit: 8, ptSg: "voz", ptPl: "vozes", enSg: "voice", enPl: "voices", ptGender: "f", tags: ["body", "song", "abstract"] },
  { id: "lex:ohta", word: "ohta", unit: 9, ptSg: "guerra", ptPl: "guerras", enSg: "war", enPl: "wars", ptGender: "f", tags: ["abstract"] },
  { id: "lex:sive", word: "sívë", unit: 9, ptSg: "paz", ptPl: "pazes", enSg: "peace", enPl: "peaces", ptGender: "f", tags: ["abstract"] },

  // Unidade 10, 11 & 12 (Bloco 4 — validados no Eldamo)
  { id: "lex:nore", word: "nórë", unit: 10, ptSg: "terra / país", ptPl: "terras / países", enSg: "land / country", enPl: "lands / countries", ptGender: "f", tags: ["place"] },
  { id: "lex:arda", word: "arda", unit: 10, ptSg: "região / reino", ptPl: "regiões / reinos", enSg: "region / realm", enPl: "regions / realms", ptGender: "m", tags: ["place"] },
  { id: "lex:alcar", word: "alcar", unit: 11, ptSg: "glória / esplendor", ptPl: "glórias", enSg: "glory / splendour", enPl: "glories", ptGender: "f", tags: ["abstract"] },
  { id: "lex:hina", word: "hína", unit: 12, ptSg: "criança", ptPl: "crianças", enSg: "child", enPl: "children", ptGender: "f", tags: ["person", "family"] },
  ...(expandedVocab.nouns as CourseNoun[]),
];

export const COURSE_PREPOSITIONS: CoursePreposition[] = [
  { id: "prep:or", quenya: "or", pt: "acima de / sobre", en: "above / over", governsCase: "nominative", note: "Indica posição superior.", noteEn: "Indicates a position above." },
  { id: "prep:nu", quenya: "nu", pt: "sob / debaixo de", en: "under / beneath", governsCase: "nominative", note: "Indica posição inferior.", noteEn: "Indicates a position underneath." },
  { id: "prep:ara", quenya: "ara", pt: "ao lado de / junto a", en: "beside / next to", governsCase: "nominative", note: "Indica proximidade lateral.", noteEn: "Indicates closeness beside something." },
  { id: "prep:et", quenya: "et", pt: "para fora de", en: "out of", governsCase: "ablative", note: "Frequentemente acompanha o caso ablativo (-llo).", noteEn: "Frequently accompanies the ablative case (-llo)." },
  { id: "prep:as", quenya: "as", pt: "com (em companhia de)", en: "with (in company of)", governsCase: "nominative", note: "Equivalente comitativo (companhia, diferente de -nen).", noteEn: "Comitative equivalent (company, distinct from -nen)." },
  { id: "prep:u", quenya: "ú", pt: "sem", en: "without", governsCase: "genitive", note: "No Eldamo, pode reger o genitivo.", noteEn: "In Eldamo, it may govern the genitive." },
];

export const COURSE_NUMERALS: CourseNumeral[] = [
  { id: "num:1", value: 1, cardinal: "min", ordinal: "minya", ptCard: "um", ptOrd: "primeiro", enCard: "one", enOrd: "first" },
  { id: "num:2", value: 2, cardinal: "atta", ordinal: "attëa", ptCard: "dois", ptOrd: "segundo", enCard: "two", enOrd: "second" },
  { id: "num:3", value: 3, cardinal: "neldë", ordinal: "neldëa", ptCard: "três", ptOrd: "terceiro", enCard: "three", enOrd: "third" },
  { id: "num:4", value: 4, cardinal: "canta", ordinal: "cantëa", ptCard: "quatro", ptOrd: "quarto", enCard: "four", enOrd: "fourth" },
  { id: "num:5", value: 5, cardinal: "lempë", ptCard: "cinco", enCard: "five" },
  { id: "num:6", value: 6, cardinal: "enquë", ptCard: "seis", enCard: "six" },
  { id: "num:7", value: 7, cardinal: "otso", ptCard: "sete", enCard: "seven" },
  { id: "num:8", value: 8, cardinal: "tolto", ptCard: "oito", enCard: "eight" },
  { id: "num:9", value: 9, cardinal: "nertë", ptCard: "nove", enCard: "nine" },
  { id: "num:10", value: 10, cardinal: "quain", ptCard: "dez", enCard: "ten" },
];

export const COURSE_INTERROGATIVES: CourseInterrogative[] = [
  { id: "int:ma", quenya: "ma", pt: "partícula de pergunta sim/não", en: "yes/no question particle", note: "Posiciona-se no início da frase interrogativa.", noteEn: "Placed at the beginning of a yes/no question." },
  { id: "int:man", quenya: "man", pt: "quem", en: "who", note: "Pergunta sobre pessoas.", noteEn: "Asks about people." },
  { id: "int:mana", quenya: "mana", pt: "o quê / qual", en: "what / which", note: "Pergunta sobre coisas ou definições.", noteEn: "Asks about things or definitions." },
  { id: "int:masse", quenya: "massë", pt: "onde", en: "where", note: "Equivale a 'em que lugar'.", noteEn: "Equivalent to 'in what place'." },
  { id: "int:manen", quenya: "manen", pt: "como", en: "how", note: "Pergunta sobre modo ou estado (ex.: Manen nályë?).", noteEn: "Asks about manner or state (e.g. Manen nályë?)." },
];

export const COURSE_AUXILIARIES: CourseAuxiliary[] = [
  { id: "aux:pol", quenya: "pol-", stem: "pol", pt: "poder (ser fisicamente capaz)", en: "can (be physically able)", note: "Usado com aoristo/infinitivo: polin lenda (posso ir).", noteEn: "Used with aorist/infinitive: polin lenda (I can go)." },
  { id: "aux:ista", quenya: "ista-", stem: "ista", pt: "saber (fazer algo)", en: "know (how to do something)", note: "Expressa habilidade aprendida ou conhecimento.", noteEn: "Expresses learned skill or knowledge." },
  { id: "aux:mer", quenya: "mer-", stem: "mer", pt: "desejar / querer", en: "wish / want", note: "No Eldamo também aparece como 'esperar / desejar'.", noteEn: "Also glossed as 'hope / wish' in Eldamo." },
  { id: "aux:lerta", quenya: "lerta-", stem: "lerta", pt: "ter liberdade / permissão para", en: "be free / permitted to", note: "Indica que não há impedimento para agir.", noteEn: "Indicates there is no obstacle to acting." },
];

export const COURSE_CONJUNCTIONS_RELATIVES: CourseClauseWord[] = [
  { id: "cl:sina", quenya: "sina", pt: "este / esta", en: "this", category: "demonstrative", note: "Demonstrativo de proximidade (ao falante).", noteEn: "Proximal demonstrative (near the speaker)." },
  { id: "cl:tana", quenya: "tana", pt: "esse / aquele", en: "that", category: "demonstrative", note: "Demonstrativo de distância média (no Atanquesta: tana/tane).", noteEn: "Medial demonstrative (in Atanquesta: tana/tane)." },
  { id: "cl:enta", quenya: "enta", pt: "aquele lá / outro", en: "that yonder / another", category: "demonstrative", note: "Demonstrativo distante (no Eldamo: 'outro / além').", noteEn: "Distal demonstrative (in Eldamo: 'another / yonder')." },
  { id: "cl:ya", quenya: "ya", pt: "que / o qual", en: "which / that", category: "relative", note: "Pronome relativo para coisas; aceita declinação.", noteEn: "Relative pronoun for things; can be declined." },
  { id: "cl:yasse", quenya: "yassë", pt: "onde / no qual", en: "where / in which", category: "relative", note: "Relativo 'ya' no caso locativo (-ssë).", noteEn: "Relative 'ya' in the locative case (-ssë)." },
  { id: "cl:ar", quenya: "ar", pt: "e", en: "and", category: "conjunction", note: "Conjunção aditiva mais comum em Quenya.", noteEn: "Most common coordinating conjunction in Quenya." },
  { id: "cl:an", quenya: "an", pt: "pois / porque", en: "for / because", category: "conjunction", note: "Introduz justificativa ou causa.", noteEn: "Introduces a reason or cause." },
  { id: "cl:ya-when", quenya: "yá", pt: "quando", en: "when", category: "conjunction", note: "Conjunção temporal (vogal longa á diferencia de 'ya').", noteEn: "Temporal conjunction (long á distinguishes it from 'ya')." },
  { id: "cl:qui", quenya: "qui", pt: "se", en: "if", category: "conjunction", note: "Introduz oração condicional.", noteEn: "Introduces a conditional clause." },
  { id: "cl:laqui", quenya: "laqui", pt: "a menos que", en: "unless", category: "conjunction", note: "Condicional negativa (lá + qui).", noteEn: "Negative conditional (lá + qui)." },
];

export const COURSE_ADVERBS: CourseAdverb[] = [
  { id: "adv:si", quenya: "sí", pt: "agora", en: "now", note: "Advérbio de tempo presente.", noteEn: "Adverb of present time." },
  { id: "adv:oiale", quenya: "oialë", pt: "para sempre", en: "forever", note: "Advérbio temporal poético (como em Namárië).", noteEn: "Poetic temporal adverb (as in Namárië)." },
  { id: "adv:andave", quenya: "andavë", pt: "por muito tempo / longamente", en: "long / at great length", note: "Derivado de 'anda' (longo) + sufixo adverbial -vë.", noteEn: "Derived from 'anda' (long) + adverbial suffix -vë." },
  ...(expandedVocab.adverbs as CourseAdverb[]),
];

export const COURSE_DERIVATIONS: CourseDerivation[] = [
  { id: "der:cenima", base: "cen- (ver)", baseEn: "cen- (to see)", derived: "cénima", affix: "-ima", pt: "visível", en: "visible", note: "Sufixo -(l)ima forma adjetivos com sentido '-ável / -ível'.", noteEn: "Suffix -(l)ima forms adjectives meaning '-able / -ible'." },
  { id: "der:melima", base: "mel- (amar)", baseEn: "mel- (to love)", derived: "melima", affix: "-ima", pt: "amável / adorável", en: "lovable / fair", note: "Raiz verbal + -ima → qualidade possível ou digna.", noteEn: "Verb root + -ima → worthy or capable quality." },
  { id: "der:alcarinqua", base: "alcar (glória)", baseEn: "alcar (glory)", derived: "alcarinqua", affix: "-inqua", pt: "glorioso", en: "glorious", note: "Sufixo -inqua significa 'cheio de / abundante em'.", noteEn: "Suffix -inqua means 'full of / abundant in'." },
  { id: "der:ucalima", base: "calima (brilhante)", baseEn: "calima (bright)", derived: "úcalima", affix: "ú-", pt: "escuro / não brilhante", en: "dark / unbright", note: "Prefixo ú- indica negação ou ausência (como 'in- / des-').", noteEn: "Prefix ú- indicates negation or absence (like 'un- / in-')." },
  { id: "der:vanwa", base: "auta- (partir)", baseEn: "auta- (to pass away)", derived: "vanwa", affix: "-nwa", pt: "ido / perdido / passado", en: "gone / lost / past", note: "Forma perfectiva/particípio em -nwa (como em Namárië).", noteEn: "Perfective participle in -nwa (as in Namárië)." },
  { id: "der:carindo", base: "car- (fazer)", baseEn: "car- (to make)", derived: "carindo", affix: "-indo", pt: "fazedor / artesão", en: "maker / craftsman", note: "Sufixo -indo designa o agente masculino/geral de uma ação.", noteEn: "Suffix -indo denotes the agent of an action." },
];

export const COURSE_ADJECTIVES: CourseAdjective[] = [
  { id: "lex:vanima", word: "vanima", unit: 5, ptM: "belo", ptF: "bela", ptMPl: "belos", ptFPl: "belas", en: "fair", compatibleTags: ["nature", "person", "place", "object"] },
  { id: "lex:alta", word: "túra", unit: 5, ptM: "grande", ptF: "grande", ptMPl: "grandes", ptFPl: "grandes", en: "great", compatibleTags: ["place", "nature", "object", "animal"] },
  { id: "lex:carne", word: "carnë", unit: 5, ptM: "vermelho", ptF: "vermelha", ptMPl: "vermelhos", ptFPl: "vermelhas", en: "red", compatibleTags: ["object", "nature", "food"] },
  { id: "lex:laica", word: "laica", unit: 5, ptM: "verde", ptF: "verde", ptMPl: "verdes", ptFPl: "verdes", en: "green", compatibleTags: ["nature", "place", "food"] },
  { id: "lex:mara", word: "mára", unit: 5, ptM: "bom", ptF: "boa", ptMPl: "bons", ptFPl: "boas", en: "good", compatibleTags: ["food", "drink", "person", "object", "time"] },
  { id: "lex:more", word: "morë", unit: 5, ptM: "escuro", ptF: "escura", ptMPl: "escuros", ptFPl: "escuras", en: "dark", compatibleTags: ["nature", "place", "time", "object"] },
  { id: "lex:calima", word: "calima", unit: 5, ptM: "brilhante", ptF: "brilhante", ptMPl: "brilhantes", ptFPl: "brilhantes", en: "bright", compatibleTags: ["nature", "object"] },
  { id: "lex:ninya", word: "níca", unit: 5, ptM: "pequeno", ptF: "pequena", ptMPl: "pequenos", ptFPl: "pequenas", en: "small", compatibleTags: ["object", "animal", "place", "food"] },
  { id: "lex:linya", word: "vinya", unit: 5, ptM: "novo", ptF: "nova", ptMPl: "novos", ptFPl: "novas", en: "new", compatibleTags: ["object", "place"] },
  { id: "lex:luine", word: "luinë", unit: 5, ptM: "azul", ptF: "azul", ptMPl: "azuis", ptFPl: "azuis", en: "blue", compatibleTags: ["nature", "object"] },
  ...(expandedVocab.adjectives as CourseAdjective[]),
];

export const COURSE_VERBS: CourseVerb[] = [
  {
    id: "lex:mat",
    word: "mat-",
    stem: "mat",
    type: "primary",
    aorist: "matë",
    present: "máta",
    past: "mantë",
    future: "matuva",
    unit: 4,
    ptInf: "comer",
    ptAorist1sg: "como",
    ptAorist2sg: "você come",
    ptAorist3sg: "come",
    ptPresent1sg: "estou comendo",
    ptPresent2sg: "você está comendo",
    ptPresent3sg: "está comendo",
    ptPast1sg: "comi",
    ptPast2sg: "você comeu",
    ptPast3sg: "comeu",
    ptFuture1sg: "comerei",
    ptFuture2sg: "você comerá",
    ptFuture3sg: "comerá",
    enInf: "to eat",
    enAorist1sg: "eat",
    enAorist2sg: "you eat",
    enAorist3sg: "eats",
    enPresent1sg: "am eating",
    enPresent2sg: "you are eating",
    enPresent3sg: "is eating",
    enPast1sg: "ate",
    enPast2sg: "you ate",
    enPast3sg: "ate",
    enFuture1sg: "will eat",
    enFuture2sg: "you will eat",
    enFuture3sg: "will eat",
    objectTags: ["food"],
  },
  {
    id: "lex:suc",
    word: "yul-",
    stem: "yul",
    type: "primary",
    aorist: "yulë",
    present: "yúla",
    past: "yúlë",
    future: "yuluva",
    unit: 4,
    ptInf: "beber",
    ptAorist1sg: "bebo",
    ptAorist2sg: "você bebe",
    ptAorist3sg: "bebe",
    ptPresent1sg: "estou bebendo",
    ptPresent2sg: "você está bebendo",
    ptPresent3sg: "está bebendo",
    ptPast1sg: "bebi",
    ptPast2sg: "você bebeu",
    ptPast3sg: "bebeu",
    ptFuture1sg: "beberei",
    ptFuture2sg: "você beberá",
    ptFuture3sg: "beberá",
    enInf: "to drink",
    enAorist1sg: "drink",
    enAorist2sg: "you drink",
    enAorist3sg: "drinks",
    enPresent1sg: "am drinking",
    enPresent2sg: "you are drinking",
    enPresent3sg: "is drinking",
    enPast1sg: "drank",
    enPast2sg: "you drank",
    enPast3sg: "drank",
    enFuture1sg: "will drink",
    enFuture2sg: "you will drink",
    enFuture3sg: "will drink",
    objectTags: ["drink"],
  },
  {
    id: "lex:cen",
    word: "cen-",
    stem: "cen",
    type: "primary",
    aorist: "cenë",
    present: "céna",
    past: "cénë",
    future: "cenuva",
    unit: 4,
    ptInf: "ver",
    ptAorist1sg: "vejo",
    ptAorist2sg: "você vê",
    ptAorist3sg: "vê",
    ptPresent1sg: "estou vendo",
    ptPresent2sg: "você está vendo",
    ptPresent3sg: "está vendo",
    ptPast1sg: "vi",
    ptPast2sg: "você viu",
    ptPast3sg: "viu",
    ptFuture1sg: "verei",
    ptFuture2sg: "você verá",
    ptFuture3sg: "verá",
    enInf: "to see",
    enAorist1sg: "see",
    enAorist2sg: "you see",
    enAorist3sg: "sees",
    enPresent1sg: "am seeing",
    enPresent2sg: "you are seeing",
    enPresent3sg: "is seeing",
    enPast1sg: "saw",
    enPast2sg: "you saw",
    enPast3sg: "saw",
    enFuture1sg: "will see",
    enFuture2sg: "you will see",
    enFuture3sg: "will see",
    objectTags: ["object", "nature", "animal", "person", "place"],
  },
  {
    id: "lex:tul",
    word: "tul-",
    stem: "tul",
    type: "primary",
    aorist: "tulë",
    present: "túla",
    past: "túlë",
    future: "tuluva",
    unit: 4,
    ptInf: "vir",
    ptAorist1sg: "venho",
    ptAorist2sg: "você vem",
    ptAorist3sg: "vem",
    ptPresent1sg: "estou vindo",
    ptPresent2sg: "você está vindo",
    ptPresent3sg: "está vindo",
    ptPast1sg: "vim",
    ptPast2sg: "você veio",
    ptPast3sg: "veio",
    ptFuture1sg: "virei",
    ptFuture2sg: "você virá",
    ptFuture3sg: "virá",
    enInf: "to come",
    enAorist1sg: "come",
    enAorist2sg: "you come",
    enAorist3sg: "comes",
    enPresent1sg: "am coming",
    enPresent2sg: "you are coming",
    enPresent3sg: "is coming",
    enPast1sg: "came",
    enPast2sg: "you came",
    enPast3sg: "came",
    enFuture1sg: "will come",
    enFuture2sg: "you will come",
    enFuture3sg: "will come",
    objectTags: ["place"],
    requiresAllative: true,
  },
  {
    id: "lex:lelya",
    word: "lelya-",
    stem: "lelya",
    type: "a-stem",
    aorist: "lelya",
    present: "lélya",
    past: "lelyanë",
    future: "lelyuva",
    unit: 4,
    ptInf: "ir / viajar",
    ptAorist1sg: "vou",
    ptAorist2sg: "você vai",
    ptAorist3sg: "vai",
    ptPresent1sg: "estou indo",
    ptPresent2sg: "você está indo",
    ptPresent3sg: "está indo",
    ptPast1sg: "fui",
    ptPast2sg: "você foi",
    ptPast3sg: "foi",
    ptFuture1sg: "irei",
    ptFuture2sg: "você irá",
    ptFuture3sg: "irá",
    enInf: "to go / travel",
    enAorist1sg: "go",
    enAorist2sg: "you go",
    enAorist3sg: "goes",
    enPresent1sg: "am going",
    enPresent2sg: "you are going",
    enPresent3sg: "is going",
    enPast1sg: "went",
    enPast2sg: "you went",
    enPast3sg: "went",
    enFuture1sg: "will go",
    enFuture2sg: "you will go",
    enFuture3sg: "will go",
    objectTags: ["place"],
    requiresAllative: true,
  },
  {
    id: "lex:linda",
    word: "linda-",
    stem: "linda",
    type: "a-stem",
    aorist: "linda",
    present: "línda",
    past: "lindanë",
    future: "linduva",
    unit: 4,
    ptInf: "cantar",
    ptAorist1sg: "canto",
    ptAorist2sg: "você canta",
    ptAorist3sg: "canta",
    ptPresent1sg: "estou cantando",
    ptPresent2sg: "você está cantando",
    ptPresent3sg: "está cantando",
    ptPast1sg: "cantei",
    ptPast2sg: "você cantou",
    ptPast3sg: "cantou",
    ptFuture1sg: "cantarei",
    ptFuture2sg: "você cantará",
    ptFuture3sg: "cantará",
    enInf: "to sing",
    enAorist1sg: "sing",
    enAorist2sg: "you sing",
    enAorist3sg: "sings",
    enPresent1sg: "am singing",
    enPresent2sg: "you are singing",
    enPresent3sg: "is singing",
    enPast1sg: "sang",
    enPast2sg: "you sang",
    enPast3sg: "sang",
    enFuture1sg: "will sing",
    enFuture2sg: "you will sing",
    enFuture3sg: "will sing",
    objectTags: ["song"],
  },
  {
    id: "lex:cenda",
    word: "cenda-",
    stem: "cenda",
    type: "a-stem",
    aorist: "cenda",
    present: "cénda",
    past: "cendanë",
    future: "cenduva",
    unit: 4,
    ptInf: "ler",
    ptAorist1sg: "leio",
    ptAorist2sg: "você lê",
    ptAorist3sg: "lê",
    ptPresent1sg: "estou lendo",
    ptPresent2sg: "você está lendo",
    ptPresent3sg: "está lendo",
    ptPast1sg: "li",
    ptPast2sg: "você leu",
    ptPast3sg: "leu",
    ptFuture1sg: "lerei",
    ptFuture2sg: "você lerá",
    ptFuture3sg: "lerá",
    enInf: "to read",
    enAorist1sg: "read",
    enAorist2sg: "you read",
    enAorist3sg: "reads",
    enPresent1sg: "am reading",
    enPresent2sg: "you are reading",
    enPresent3sg: "is reading",
    enPast1sg: "read",
    enPast2sg: "you read",
    enPast3sg: "read",
    enFuture1sg: "will read",
    enFuture2sg: "you will read",
    enFuture3sg: "will read",
    objectTags: ["text"],
  },
  {
    id: "lex:hir",
    word: "hir-",
    stem: "hir",
    type: "primary",
    aorist: "hirë",
    present: "híra",
    past: "hírë",
    future: "hiruva",
    unit: 4,
    ptInf: "encontrar",
    ptAorist1sg: "encontro",
    ptAorist2sg: "você encontra",
    ptAorist3sg: "encontra",
    ptPresent1sg: "estou encontrando",
    ptPresent2sg: "você está encontrando",
    ptPresent3sg: "está encontrando",
    ptPast1sg: "encontrei",
    ptPast2sg: "você encontrou",
    ptPast3sg: "encontrou",
    ptFuture1sg: "encontrarei",
    ptFuture2sg: "você encontrará",
    ptFuture3sg: "encontrará",
    enInf: "to find",
    enAorist1sg: "find",
    enAorist2sg: "you find",
    enAorist3sg: "finds",
    enPresent1sg: "am finding",
    enPresent2sg: "you are finding",
    enPresent3sg: "is finding",
    enPast1sg: "found",
    enPast2sg: "you found",
    enPast3sg: "found",
    enFuture1sg: "will find",
    enFuture2sg: "you will find",
    enFuture3sg: "will find",
    objectTags: ["object", "person", "animal"],
  },
  {
    id: "lex:teca",
    word: "sar-",
    stem: "sar",
    type: "primary",
    aorist: "sarë",
    present: "sára",
    past: "sárë",
    future: "saruva",
    unit: 6,
    ptInf: "escrever",
    ptAorist1sg: "escrevo",
    ptAorist2sg: "você escreve",
    ptAorist3sg: "escreve",
    ptPresent1sg: "estou escrevendo",
    ptPresent2sg: "você está escrevendo",
    ptPresent3sg: "está escrevendo",
    ptPast1sg: "escrevi",
    ptPast2sg: "você escreveu",
    ptPast3sg: "escreveu",
    ptFuture1sg: "escreverei",
    ptFuture2sg: "você escreverá",
    ptFuture3sg: "escreverá",
    enInf: "to write",
    enAorist1sg: "write",
    enAorist2sg: "you write",
    enAorist3sg: "writes",
    enPresent1sg: "am writing",
    enPresent2sg: "you are writing",
    enPresent3sg: "is writing",
    enPast1sg: "wrote",
    enPast2sg: "you wrote",
    enPast3sg: "wrote",
    enFuture1sg: "will write",
    enFuture2sg: "you will write",
    enFuture3sg: "will write",
    objectTags: ["text"],
  },
  {
    id: "lex:mel",
    word: "mel-",
    stem: "mel",
    type: "primary",
    aorist: "melë",
    present: "méla",
    past: "mellë",
    future: "meluva",
    unit: 6,
    ptInf: "amar",
    ptAorist1sg: "amo",
    ptAorist2sg: "você ama",
    ptAorist3sg: "ama",
    ptPresent1sg: "estou amando",
    ptPresent2sg: "você está amando",
    ptPresent3sg: "está amando",
    ptPast1sg: "amei",
    ptPast2sg: "você amou",
    ptPast3sg: "amou",
    ptFuture1sg: "amarei",
    ptFuture2sg: "você amará",
    ptFuture3sg: "amará",
    enInf: "to love",
    enAorist1sg: "love",
    enAorist2sg: "you love",
    enAorist3sg: "loves",
    enPresent1sg: "am loving",
    enPresent2sg: "you are loving",
    enPresent3sg: "is loving",
    enPast1sg: "loved",
    enPast2sg: "you loved",
    enPast3sg: "loved",
    enFuture1sg: "will love",
    enFuture2sg: "you will love",
    enFuture3sg: "will love",
    objectTags: ["person", "animal", "nature", "food"],
  },
  {
    id: "lex:turu",
    word: "turu-",
    stem: "turu",
    type: "u-stem",
    aorist: "turu",
    present: "turua",
    past: "turunë",
    future: "turúva",
    perfect: "utúrië",
    unit: 10,
    ptInf: "dominar / governar",
    ptAorist1sg: "domino",
    ptAorist2sg: "você domina",
    ptAorist3sg: "domina",
    ptPresent1sg: "estou dominando",
    ptPresent2sg: "você está dominando",
    ptPresent3sg: "está dominando",
    ptPast1sg: "dominei",
    ptPast2sg: "você dominou",
    ptPast3sg: "dominou",
    ptFuture1sg: "dominarei",
    ptFuture2sg: "você dominará",
    ptFuture3sg: "dominará",
    enInf: "to master / rule",
    enAorist1sg: "rule",
    enAorist2sg: "you rule",
    enAorist3sg: "rules",
    enPresent1sg: "am ruling",
    enPresent2sg: "you are ruling",
    enPresent3sg: "is ruling",
    enPast1sg: "ruled",
    enPast2sg: "you ruled",
    enPast3sg: "ruled",
    enFuture1sg: "will rule",
    enFuture2sg: "you will rule",
    enFuture3sg: "will rule",
    objectTags: ["place", "abstract"],
  },
  {
    id: "lex:celu",
    word: "sirya-",
    stem: "sirya",
    type: "a-stem",
    aorist: "sirya",
    present: "sírya",
    past: "siryanë",
    future: "siryuva",
    perfect: "isírië",
    unit: 10,
    ptInf: "fluir / jorrar",
    ptAorist1sg: "fluo",
    ptAorist2sg: "você flui",
    ptAorist3sg: "flui",
    ptPresent1sg: "estou fluindo",
    ptPresent2sg: "você está fluindo",
    ptPresent3sg: "está fluindo",
    ptPast1sg: "fluí",
    ptPast2sg: "você fluiu",
    ptPast3sg: "fluiu",
    ptFuture1sg: "fluirei",
    ptFuture2sg: "você fluirá",
    ptFuture3sg: "fluirá",
    enInf: "to flow / well up",
    enAorist1sg: "flow",
    enAorist2sg: "you flow",
    enAorist3sg: "flows",
    enPresent1sg: "am flowing",
    enPresent2sg: "you are flowing",
    enPresent3sg: "is flowing",
    enPast1sg: "flowed",
    enPast2sg: "you flowed",
    enPast3sg: "flowed",
    enFuture1sg: "will flow",
    enFuture2sg: "you will flow",
    enFuture3sg: "will flow",
    objectTags: ["place", "drink"],
  },
  {
    id: "lex:car",
    word: "car-",
    stem: "car",
    type: "primary",
    aorist: "carë",
    present: "cára",
    past: "carnë",
    future: "caruva",
    perfect: "acárië",
    unit: 10,
    ptInf: "fazer / construir",
    ptAorist1sg: "faço",
    ptAorist2sg: "você faz",
    ptAorist3sg: "faz",
    ptPresent1sg: "estou fazendo",
    ptPresent2sg: "você está fazendo",
    ptPresent3sg: "está fazendo",
    ptPast1sg: "fiz",
    ptPast2sg: "você fez",
    ptPast3sg: "fez",
    ptFuture1sg: "farei",
    ptFuture2sg: "você fará",
    ptFuture3sg: "fará",
    enInf: "to make / build",
    enAorist1sg: "make",
    enAorist2sg: "you make",
    enAorist3sg: "makes",
    enPresent1sg: "am making",
    enPresent2sg: "you are making",
    enPresent3sg: "is making",
    enPast1sg: "made",
    enPast2sg: "you made",
    enPast3sg: "made",
    enFuture1sg: "will make",
    enFuture2sg: "you will make",
    enFuture3sg: "will make",
    objectTags: ["object", "place", "text", "song"],
  },
];

// Helpers de artigo e contração natural em português
export function ptDefSg(noun: CourseNoun): string {
  return `${noun.ptGender === "f" ? "a" : "o"} ${noun.ptSg}`;
}

export function ptDefPl(noun: CourseNoun): string {
  return `${noun.ptGender === "f" ? "as" : "os"} ${noun.ptPl}`;
}

export function ptDeSg(noun: CourseNoun): string {
  return `${noun.ptGender === "f" ? "da" : "do"} ${noun.ptSg}`;
}

export function ptParaSg(noun: CourseNoun): string {
  return `para ${ptDefSg(noun)}`;
}

export function ptEmSg(noun: CourseNoun): string {
  return `${noun.ptGender === "f" ? "na" : "no"} ${noun.ptSg}`;
}

export function ptAdjSg(adj: CourseAdjective, noun: CourseNoun): string {
  return noun.ptGender === "f" ? adj.ptF : adj.ptM;
}

export function ptAdjPl(adj: CourseAdjective, noun: CourseNoun): string {
  return noun.ptGender === "f" ? adj.ptFPl : adj.ptMPl;
}

/** Tradução natural de sintagma nominal (substantivo + adjetivo) em português. */
export function ptNounWithAdjSg(noun: CourseNoun, adj: CourseAdjective): string {
  const art = noun.ptGender === "f" ? "a" : "o";
  return `${art} ${noun.ptSg} ${ptAdjSg(adj, noun)}`;
}

export function ptNounWithAdjPl(noun: CourseNoun, adj: CourseAdjective): string {
  const art = noun.ptGender === "f" ? "as" : "os";
  return `${art} ${noun.ptPl} ${ptAdjPl(adj, noun)}`;
}

export function ptComSg(noun: CourseNoun): string {
  return `com ${ptDefSg(noun)}`;
}

export function ptPosseSg(noun: CourseNoun): string {
  return `pertencente ${noun.ptGender === "f" ? "à" : "ao"} ${noun.ptSg}`;
}

export function ptPrepWithNoun(prep: CoursePreposition, noun: CourseNoun): string {
  const base = prep.pt.split(/[/(]/)[0].trim();
  if (base.endsWith(" de")) {
    return `${base.slice(0, -3)} ${ptDeSg(noun)}`;
  }
  if (base.endsWith(" a")) {
    const contr = noun.ptGender === "f" ? "à" : "ao";
    return `${base.slice(0, -2)} ${contr} ${noun.ptSg}`;
  }
  return `${base} ${ptDefSg(noun)}`;
}

export function enPrepWithNoun(prep: CoursePreposition, noun: CourseNoun): string {
  const base = prep.en.split(/[/(]/)[0].trim();
  return `${base} ${enDefSg(noun)}`;
}

export function ptDual(noun: CourseNoun): string {
  if (noun.naturalPair) {
    return `o par de ${noun.ptPl}`;
  }
  return `${noun.ptGender === "f" ? "duas" : "dois"} ${noun.ptPl}`;
}

export function ptPartitivo(noun: CourseNoun): string {
  return `${noun.ptGender === "f" ? "algumas" : "alguns"} ${noun.ptPl}`;
}

export function ptPossessivoPessoa(
  noun: CourseNoun,
  person: "1sg" | "2sg" | "3sg" | "1pl-excl" | "3pl"
): string {
  const f = noun.ptGender === "f";
  switch (person) {
    case "1sg":
      return `${f ? "minha" : "meu"} ${noun.ptSg}`;
    case "2sg":
      return `${f ? "sua" : "seu"} ${noun.ptSg}`;
    case "3sg":
      return `${f ? "a" : "o"} ${noun.ptSg} dele(a)`;
    case "1pl-excl":
      return `${f ? "nossa" : "nosso"} ${noun.ptSg}`;
    case "3pl":
      return `${f ? "a" : "o"} ${noun.ptSg} deles(as)`;
  }
}

// Helpers em inglês britânico (EN-UK)
export function enDefSg(noun: CourseNoun): string {
  return `the ${noun.enSg}`;
}

export function enDefPl(noun: CourseNoun): string {
  return `the ${noun.enPl}`;
}

export function enOfSg(noun: CourseNoun): string {
  return `of the ${noun.enSg}`;
}

export function enToSg(noun: CourseNoun): string {
  return `to the ${noun.enSg}`;
}

export function enInSg(noun: CourseNoun): string {
  return `in the ${noun.enSg}`;
}

export function enWithSg(noun: CourseNoun): string {
  return `with the ${noun.enSg}`;
}

export function enBelongingToSg(noun: CourseNoun): string {
  return `belonging to the ${noun.enSg}`;
}

export function enNounWithAdjSg(noun: CourseNoun, adj: CourseAdjective): string {
  return `the ${adj.en} ${noun.enSg}`;
}

export function enNounWithAdjPl(noun: CourseNoun, adj: CourseAdjective): string {
  return `the ${adj.en} ${noun.enPl}`;
}

export function enDual(noun: CourseNoun): string {
  if (noun.naturalPair) {
    return `the pair of ${noun.enPl}`;
  }
  return `two ${noun.enPl}`;
}

export function enPartitive(noun: CourseNoun): string {
  return `some ${noun.enPl}`;
}

export function enPossessivePerson(
  noun: CourseNoun,
  person: "1sg" | "2sg" | "3sg" | "1pl-excl" | "3pl"
): string {
  switch (person) {
    case "1sg":
      return `my ${noun.enSg}`;
    case "2sg":
      return `your ${noun.enSg}`;
    case "3sg":
      return `his/her ${noun.enSg}`;
    case "1pl-excl":
      return `our ${noun.enSg}`;
    case "3pl":
      return `their ${noun.enSg}`;
  }
}
