import { MorphVerbSpec } from "@/lib/morphology";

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
  | "song";

export interface CourseNoun {
  id: string;
  word: string;
  stem?: string;
  unit: number;
  ptSg: string;
  ptPl: string;
  ptGender: "m" | "f";
  tags: SemanticTag[];
}

export interface CourseAdjective {
  id: string;
  word: string;
  unit: number;
  ptM: string;
  ptF: string;
  ptMPl: string;
  ptFPl: string;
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
  objectTags?: SemanticTag[];
  requiresAllative?: boolean;
}

export interface CourseGreeting {
  id: string;
  quenya: string;
  pt: string;
  note: string;
}

export const COURSE_GREETINGS: CourseGreeting[] = [
  { id: "lex:aiya", quenya: "Aiya!", pt: "Olá! / Salve!", note: "Saudação geral muito usada no dia a dia." },
  { id: "lex:namarie", quenya: "Namárië!", pt: "Adeus! / Passe bem!", note: "Despedida clássica em Quenya." },
  { id: "lex:mara-aure", quenya: "Mára aurë!", pt: "Bom dia!", note: "Literalmente «bom dia» (mára = bom, aurë = dia)." },
  { id: "lex:mara-lome", quenya: "Mára lómë!", pt: "Boa noite!", note: "Literalmente «boa noite»." },
  { id: "lex:hantale", quenya: "Hantalë!", pt: "Obrigado(a)!", note: "Expressão de agradecimento." },
  { id: "lex:na", quenya: "Ná!", pt: "Sim! / É!", note: "Afirmação curta derivada do verbo «ser»." },
  { id: "lex:la", quenya: "Lá!", pt: "Não!", note: "Negação direta em respostas." },
  { id: "lex:manen-lye", quenya: "Manen nályë?", pt: "Como vai você?", note: "Pergunta cotidiana de cumprimento." },
];

export const COURSE_NOUNS: CourseNoun[] = [
  // Unidade 1 & 2 (cotidiano básico)
  { id: "lex:coa", word: "coa", unit: 1, ptSg: "casa", ptPl: "casas", ptGender: "f", tags: ["place", "object"] },
  { id: "lex:parma", word: "parma", unit: 1, ptSg: "livro", ptPl: "livros", ptGender: "m", tags: ["object", "text"] },
  { id: "lex:cirya", word: "cirya", unit: 1, ptSg: "navio", ptPl: "navios", ptGender: "m", tags: ["object", "place"] },
  { id: "lex:alda", word: "alda", unit: 1, ptSg: "árvore", ptPl: "árvores", ptGender: "f", tags: ["nature"] },
  { id: "lex:elen", word: "elen", unit: 1, ptSg: "estrela", ptPl: "estrelas", ptGender: "f", tags: ["nature"] },
  { id: "lex:lasse", word: "lassë", unit: 1, ptSg: "folha", ptPl: "folhas", ptGender: "f", tags: ["nature"] },
  { id: "lex:lome", word: "lómë", unit: 1, ptSg: "noite", ptPl: "noites", ptGender: "f", tags: ["time", "nature"] },
  { id: "lex:aure", word: "aurë", unit: 1, ptSg: "dia", ptPl: "dias", ptGender: "m", tags: ["time"] },
  { id: "lex:aran", word: "aran", unit: 2, ptSg: "rei", ptPl: "reis", ptGender: "m", tags: ["person"] },
  { id: "lex:ner", word: "nér", stem: "ner", unit: 2, ptSg: "homem", ptPl: "homens", ptGender: "m", tags: ["person"] },
  { id: "lex:nis", word: "nís", stem: "niss", unit: 2, ptSg: "mulher", ptPl: "mulheres", ptGender: "f", tags: ["person"] },
  { id: "lex:masta", word: "masta", unit: 2, ptSg: "pão", ptPl: "pães", ptGender: "m", tags: ["food"] },
  { id: "lex:yave", word: "yávë", unit: 2, ptSg: "fruto", ptPl: "frutos", ptGender: "m", tags: ["food", "nature"] },
  { id: "lex:nen", word: "nén", stem: "nen", unit: 2, ptSg: "água", ptPl: "águas", ptGender: "f", tags: ["drink", "nature"] },
  { id: "lex:sava", word: "sáva", unit: 2, ptSg: "suco", ptPl: "sucos", ptGender: "m", tags: ["drink"] },
  { id: "lex:calma", word: "calma", unit: 2, ptSg: "lâmpada", ptPl: "lâmpadas", ptGender: "f", tags: ["object"] },
  { id: "lex:sar", word: "sar", unit: 2, ptSg: "pedra", ptPl: "pedras", ptGender: "f", tags: ["nature", "object"] },
  { id: "lex:huan", word: "huan", unit: 2, ptSg: "cão", ptPl: "cães", ptGender: "m", tags: ["animal"] },
  { id: "lex:rocco", word: "rocco", unit: 2, ptSg: "cavalo", ptPl: "cavalos", ptGender: "m", tags: ["animal"] },
  { id: "lex:aiwe", word: "aiwë", unit: 2, ptSg: "pássaro", ptPl: "pássaros", ptGender: "m", tags: ["animal"] },
  { id: "lex:linde", word: "lindë", unit: 2, ptSg: "canção", ptPl: "canções", ptGender: "f", tags: ["song"] },
  { id: "lex:quetta", word: "quetta", unit: 2, ptSg: "palavra", ptPl: "palavras", ptGender: "f", tags: ["text"] },

  // Unidade 3 (lugares e posse cotidiana)
  { id: "lex:taure", word: "taurë", unit: 3, ptSg: "floresta", ptPl: "florestas", ptGender: "f", tags: ["place", "nature"] },
  { id: "lex:osto", word: "osto", unit: 3, ptSg: "cidade", ptPl: "cidades", ptGender: "f", tags: ["place"] },
  { id: "lex:oronte", word: "orontë", unit: 3, ptSg: "montanha", ptPl: "montanhas", ptGender: "f", tags: ["place", "nature"] },
  { id: "lex:tar", word: "tári", unit: 3, ptSg: "rainha", ptPl: "rainhas", ptGender: "f", tags: ["person"] },
  { id: "lex:meldo", word: "meldo", unit: 3, ptSg: "amigo", ptPl: "amigos", ptGender: "m", tags: ["person"] },
  { id: "lex:seldo", word: "seldo", unit: 3, ptSg: "menino", ptPl: "meninos", ptGender: "m", tags: ["person"] },
  { id: "lex:vende", word: "vendë", unit: 3, ptSg: "donzela", ptPl: "donzelas", ptGender: "f", tags: ["person"] },
  { id: "lex:sire", word: "sírë", unit: 3, ptSg: "rio", ptPl: "rios", ptGender: "m", tags: ["place", "nature"] },
  { id: "lex:eare", word: "ëar", stem: "ear", unit: 3, ptSg: "mar", ptPl: "mares", ptGender: "m", tags: ["place", "nature"] },
  { id: "lex:malle", word: "mallë", unit: 3, ptSg: "rua", ptPl: "ruas", ptGender: "f", tags: ["place"] },
  { id: "lex:quenta", word: "quenta", unit: 3, ptSg: "história", ptPl: "histórias", ptGender: "f", tags: ["text"] },

  // Unidade 4 & 5 (objetos e natureza)
  { id: "lex:macil", word: "macil", unit: 4, ptSg: "espada", ptPl: "espadas", ptGender: "f", tags: ["object"] },
  { id: "lex:lote", word: "lótë", unit: 5, ptSg: "flor", ptPl: "flores", ptGender: "f", tags: ["nature", "object"] },
  { id: "lex:anor", word: "Anar", stem: "Anar", unit: 5, ptSg: "sol", ptPl: "sóis", ptGender: "m", tags: ["nature"] },
  { id: "lex:isil", word: "Isil", stem: "Isil", unit: 5, ptSg: "lua", ptPl: "luas", ptGender: "f", tags: ["nature"] },
  { id: "lex:falma", word: "falma", unit: 5, ptSg: "onda", ptPl: "ondas", ptGender: "f", tags: ["nature"] },
  { id: "lex:camba", word: "camba", unit: 5, ptSg: "mão", ptPl: "mãos", ptGender: "f", tags: ["object"] },
  { id: "lex:sambe", word: "sambë", unit: 5, ptSg: "quarto", ptPl: "quartos", ptGender: "m", tags: ["place"] },
  { id: "lex:tarwa", word: "tarwa", unit: 5, ptSg: "jardim", ptPl: "jardins", ptGender: "m", tags: ["place", "nature"] },
];

export const COURSE_ADJECTIVES: CourseAdjective[] = [
  {
    id: "lex:vanima",
    word: "vanima",
    unit: 5,
    ptM: "belo",
    ptF: "bela",
    ptMPl: "belos",
    ptFPl: "belas",
    compatibleTags: ["nature", "person", "place", "object"],
  },
  {
    id: "lex:alta",
    word: "alta",
    unit: 5,
    ptM: "grande",
    ptF: "grande",
    ptMPl: "grandes",
    ptFPl: "grandes",
    compatibleTags: ["place", "nature", "object", "animal"],
  },
  {
    id: "lex:carne",
    word: "carnë",
    unit: 5,
    ptM: "vermelho",
    ptF: "vermelha",
    ptMPl: "vermelhos",
    ptFPl: "vermelhas",
    compatibleTags: ["object", "nature", "food"],
  },
  {
    id: "lex:laica",
    word: "laica",
    unit: 5,
    ptM: "verde",
    ptF: "verde",
    ptMPl: "verdes",
    ptFPl: "verdes",
    compatibleTags: ["nature", "place", "food"],
  },
  {
    id: "lex:mara",
    word: "mára",
    unit: 5,
    ptM: "bom",
    ptF: "boa",
    ptMPl: "bons",
    ptFPl: "boas",
    compatibleTags: ["food", "drink", "person", "object", "time"],
  },
  {
    id: "lex:more",
    word: "morë",
    unit: 5,
    ptM: "escuro",
    ptF: "escura",
    ptMPl: "escuros",
    ptFPl: "escuras",
    compatibleTags: ["nature", "place", "time", "object"],
  },
  {
    id: "lex:calima",
    word: "calima",
    unit: 5,
    ptM: "brilhante",
    ptF: "brilhante",
    ptMPl: "brilhantes",
    ptFPl: "brilhantes",
    compatibleTags: ["nature", "object"],
  },
  {
    id: "lex:ninya",
    word: "ninya",
    unit: 5,
    ptM: "pequeno",
    ptF: "pequena",
    ptMPl: "pequenos",
    ptFPl: "pequenas",
    compatibleTags: ["object", "animal", "place", "food"],
  },
  {
    id: "lex:linya",
    word: "vinya",
    unit: 5,
    ptM: "novo",
    ptF: "nova",
    ptMPl: "novos",
    ptFPl: "novas",
    compatibleTags: ["object", "place"],
  },
  {
    id: "lex:luine",
    word: "luin",
    unit: 5,
    ptM: "azul",
    ptF: "azul",
    ptMPl: "azuis",
    ptFPl: "azuis",
    compatibleTags: ["nature", "object"],
  },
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
    objectTags: ["food"],
  },
  {
    id: "lex:suc",
    word: "suc-",
    stem: "suc",
    type: "primary",
    aorist: "sucë",
    present: "súca",
    past: "súcë",
    future: "sucuva",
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
    objectTags: ["object", "person", "animal"],
  },
  {
    id: "lex:teca",
    word: "teca-",
    stem: "teca",
    type: "a-stem",
    aorist: "teca",
    present: "téca",
    past: "tecanë",
    future: "tecuva",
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
    objectTags: ["person", "animal", "nature", "food"],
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
