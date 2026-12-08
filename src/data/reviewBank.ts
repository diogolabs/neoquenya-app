import { Exercise, Lesson } from "@/lib/curriculum";

export interface VocabularyPack {
  id: string;
  title: string;
  description: string;
  minLevel: number;
  xpReward: number;
  exercises: Exercise[];
}

/**
 * Banco inédito para a Revisão Obrigatória do Bloco 1 (após as 5 primeiras lições).
 * Nenhuma pergunta aqui repete literalmente as lições 1 a 5.
 */
export const BLOCK_1_REVIEW_EXERCISES: Exercise[] = [
  {
    id: "rb1-ex1",
    type: "multiple-choice",
    prompt: "Qual é o significado de «eleni»?",
    options: ["estrelas", "árvores", "águas", "casas"],
    correctIndex: 0,
    explanation: "«Eleni» é o plural de «elen» (estrela + -i).",
  },
  {
    id: "rb1-ex2",
    type: "fill-blank",
    prompt: "Complete com o plural correto («as folhas»):",
    sentenceBefore: "i",
    sentenceAfter: "",
    options: ["lassi", "lassë", "lasser", "lasso"],
    correctIndex: 0,
    explanation: "Substantivos em -ë trocam -ë por -i no plural: lassë → lassi.",
  },
  {
    id: "rb1-ex3",
    type: "word-bank",
    prompt: "Monte a expressão: «as árvores do rei»",
    bank: ["i", "arano", "aldar", "alda", "coanna"],
    answerTokens: ["i", "arano", "aldar"],
    explanation: "«I arano aldar» combina o genitivo «arano» (do rei) com o plural «aldar».",
  },
  {
    id: "rb1-ex4",
    type: "matching",
    prompt: "Relacione os termos do Bloco 1:",
    pairs: [
      { quenya: "lómë", pt: "noite" },
      { quenya: "lassë", pt: "folha" },
      { quenya: "aran", pt: "rei" },
      { quenya: "nís", pt: "mulher" },
    ],
    explanation: "Vocabulário essencial acumulado nas cinco primeiras lições.",
  },
  {
    id: "rb1-ex5",
    type: "listening",
    prompt: "Ouça a forma flexionada e escolha o significado:",
    audioText: "ciryanna",
    mode: "choice",
    options: ["do navio", "para o navio", "os navios", "no navio"],
    correctIndex: 1,
    explanation: "«Ciryanna» está no caso alativo (-nna), indicando direção: «para o navio».",
  },
  {
    id: "rb1-ex6",
    type: "typing",
    prompt: "Traduza para o Quenya: «o homem está vindo»",
    acceptedAnswers: ["i nér túla", "i ner tula"],
    placeholder: "Ex.: i ner ...",
    explanation: "«I nér» (o homem) + «túla» (está vindo).",
  },
  {
    id: "rb1-ex7",
    type: "multiple-choice",
    prompt: "Como se diz «a mulher está comendo» em Quenya?",
    options: ["i nís máta", "i nér céna", "i nís túla", "i nís línda"],
    correctIndex: 0,
    explanation: "«Máta» é o presente contínuo de «mat-» (comer).",
  },
  {
    id: "rb1-ex8",
    type: "listening",
    prompt: "Ouça e digite em Quenya («a noite»):",
    audioText: "i lómë",
    mode: "typing",
    acceptedAnswers: ["i lómë", "i lome"],
    placeholder: "Digite em Quenya...",
    explanation: "«I lómë» significa «a noite».",
  },
];

/**
 * Pacotes de vocabulário desbloqueados por nível do usuário (mecânica de níveis).
 */
export const VOCABULARY_PACKS: VocabularyPack[] = [
  {
    id: "pack-nv1-natureza",
    title: "Natureza e Cosmos",
    description: "Vocabulário inédito: céu, vento, fogo e terra.",
    minLevel: 1,
    xpReward: 15,
    exercises: [
      {
        id: "vn1-ex1",
        type: "matching",
        prompt: "Conecte os elementos da natureza em Quenya:",
        pairs: [
          { quenya: "menel", pt: "céu / firmamento" },
          { quenya: "súlë", pt: "vento / sopro" },
          { quenya: "nár", pt: "fogo" },
          { quenya: "cemen", pt: "terra / solo" },
        ],
        explanation: "Quatro palavras fundamentais da cosmologia élfica.",
      },
      {
        id: "vn1-ex2",
        type: "listening",
        prompt: "Ouça a palavra e escolha seu significado:",
        audioText: "menel",
        mode: "choice",
        options: ["terra", "fogo", "céu / firmamento", "vento"],
        correctIndex: 2,
        explanation: "«Menel» significa «céu» ou «firmamento» (como em Menelmacar).",
      },
      {
        id: "vn1-ex3",
        type: "fill-blank",
        prompt: "Complete («o fogo»):",
        sentenceBefore: "i",
        sentenceAfter: "",
        options: ["nár", "menel", "cemen", "súlë"],
        correctIndex: 0,
        explanation: "«Nár» significa «fogo» (como em Narsil).",
      },
      {
        id: "vn1-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «vento»",
        acceptedAnswers: ["súlë", "sule"],
        placeholder: "Ex.: sule",
        explanation: "«Súlë» significa «vento» ou «espírito/sopro».",
      },
    ],
  },
  {
    id: "pack-nv2-cores",
    title: "Cores e Luz",
    description: "Desbloqueado no Nível 2: branco, dourado, prateado e negro.",
    minLevel: 2,
    xpReward: 20,
    exercises: [
      {
        id: "vn2-ex1",
        type: "matching",
        prompt: "Relacione as cores em Quenya:",
        pairs: [
          { quenya: "ninquë", pt: "branco" },
          { quenya: "laurëa", pt: "dourado" },
          { quenya: "silma", pt: "prateado / brilhante" },
          { quenya: "morna", pt: "negro / escuro" },
        ],
        explanation: "Adjetivos clássicos de cor e luz (ex.: Silmaril, Laurelin).",
      },
      {
        id: "vn2-ex2",
        type: "multiple-choice",
        prompt: "Como se diz «estrela branca» em Quenya?",
        options: ["ninquë elen", "morna elen", "laurëa alda", "silma coa"],
        correctIndex: 0,
        explanation: "«Ninquë» (branco) + «elen» (estrela) = «ninquë elen».",
      },
      {
        id: "vn2-ex3",
        type: "listening",
        prompt: "Ouça e digite em Quenya («dourado»):",
        audioText: "laurëa",
        mode: "typing",
        acceptedAnswers: ["laurëa", "laurea"],
        placeholder: "Digite em Quenya...",
        explanation: "«Laurëa» vem de «laurë» (luz dourada).",
      },
      {
        id: "vn2-ex4",
        type: "word-bank",
        prompt: "Monte em Quenya: «a árvore dourada»",
        bank: ["i", "laurëa", "alda", "morna", "elen"],
        answerTokens: ["i", "laurëa", "alda"],
        explanation: "«I laurëa alda» = «a árvore dourada».",
      },
    ],
  },
  {
    id: "pack-nv3-tempo",
    title: "Tempo e Estações",
    description: "Desbloqueado no Nível 3: dia, ano, primavera e inverno.",
    minLevel: 3,
    xpReward: 25,
    exercises: [
      {
        id: "vn3-ex1",
        type: "matching",
        prompt: "Conecte os termos de tempo em Quenya:",
        pairs: [
          { quenya: "aurë", pt: "dia / luz do dia" },
          { quenya: "loa", pt: "ano" },
          { quenya: "tuilë", pt: "primavera" },
          { quenya: "hrívë", pt: "inverno" },
        ],
        explanation: "Termos do calendário élfico (Auta i lómë, Aurë entuluva!).",
      },
      {
        id: "vn3-ex2",
        type: "listening",
        prompt: "Ouça a palavra e escolha o significado:",
        audioText: "aurë",
        mode: "choice",
        options: ["ano", "dia / luz do dia", "inverno", "primavera"],
        correctIndex: 1,
        explanation: "«Aurë» é «dia» (famosa na frase «Aurë entuluva!»).",
      },
      {
        id: "vn3-ex3",
        type: "fill-blank",
        prompt: "Complete («o inverno»):",
        sentenceBefore: "i",
        sentenceAfter: "",
        options: ["hrívë", "tuilë", "loa", "aurë"],
        correctIndex: 0,
        explanation: "«Hrívë» significa «inverno».",
      },
      {
        id: "vn3-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «ano»",
        acceptedAnswers: ["loa"],
        placeholder: "Digite em Quenya...",
        explanation: "«Loa» significa «ano» (ou ciclo solar completo).",
      },
    ],
  },
  {
    id: "pack-nv4-sabedoria",
    title: "Sabedoria e Cantos",
    description: "Desbloqueado no Nível 4: canção, sabedoria, coração e paz.",
    minLevel: 4,
    xpReward: 30,
    exercises: [
      {
        id: "vn4-ex1",
        type: "matching",
        prompt: "Relacione os substantivos abstratos:",
        pairs: [
          { quenya: "lindë", pt: "canção / melodia" },
          { quenya: "nólë", pt: "sabedoria / conhecimento" },
          { quenya: "óre", pt: "coração / mente interior" },
          { quenya: "sívë", pt: "paz" },
        ],
        explanation: "Vocabulário poético e filosófico do Alto Élfico.",
      },
      {
        id: "vn4-ex2",
        type: "multiple-choice",
        prompt: "O que significa «nólë»?",
        options: ["canção", "sabedoria / conhecimento", "paz", "coração"],
        correctIndex: 1,
        explanation: "«Nólë» (de onde vem o nome dos Noldor) significa «sabedoria / lore».",
      },
      {
        id: "vn4-ex3",
        type: "word-bank",
        prompt: "Monte em Quenya: «a canção da paz»",
        bank: ["i", "sívo", "lindë", "nólë", "óre"],
        answerTokens: ["i", "sívo", "lindë"],
        explanation: "«Sívo» (genitivo de sívë) + «lindë» (canção) = «a canção da paz».",
      },
      {
        id: "vn4-ex4",
        type: "listening",
        prompt: "Ouça e digite em Quenya («canção / melodia»):",
        audioText: "lindë",
        mode: "typing",
        acceptedAnswers: ["lindë", "linde"],
        placeholder: "Digite em Quenya...",
        explanation: "«Lindë» significa «canção» ou «melodia».",
      },
    ],
  },
];

export function buildReviewPracticeExercises(
  userLevel: number,
  count = 6
): Exercise[] {
  const unlockedPool = [
    ...BLOCK_1_REVIEW_EXERCISES,
    ...BLOCK_2_REVIEW_EXERCISES,
    ...VOCABULARY_PACKS.filter((p) => p.minLevel <= userLevel).flatMap(
      (p) => p.exercises
    ),
  ];
  const shuffled = [...unlockedPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Banco inédito para a Revisão Obrigatória do Bloco 2 (após a Lição 10).
 */
export const BLOCK_2_REVIEW_EXERCISES: Exercise[] = [
  {
    id: "rb2-ex1",
    type: "multiple-choice",
    prompt: "Qual é a forma plural de «vanima» (belo) concordando com «eleni»?",
    options: ["vanimar", "vanimë", "vanimi", "vanimo"],
    correctIndex: 1,
    explanation:
      "Adjetivos terminados em -a mudam para -ë no plural: «vanimë eleni» (estrelas belas).",
  },
  {
    id: "rb2-ex2",
    type: "fill-blank",
    prompt: "Complete com o locativo («na casa»):",
    sentenceBefore: "i",
    sentenceAfter: "",
    options: ["coassë", "coanna", "coallo", "coao"],
    correctIndex: 0,
    explanation: "O caso locativo (-ssë) indica lugar onde algo está: «coassë».",
  },
  {
    id: "rb2-ex3",
    type: "matching",
    prompt: "Conecte cada forma verbal ao tempo correto:",
    pairs: [
      { quenya: "cénë", pt: "viu (passado)" },
      { quenya: "cenuva", pt: "verá (futuro)" },
      { quenya: "túlë", pt: "veio (passado)" },
      { quenya: "tuluva", pt: "viera / virá (futuro)" },
    ],
    explanation:
      "Futuro sempre usa -uva; passado em verbos como cen-/tul- alonga a vogal + -ë.",
  },
  {
    id: "rb2-ex4",
    type: "word-bank",
    prompt: "Monte em Quenya: «Eu verei a estrela»",
    bank: ["cenuvan", "i", "elen", "cénen", "cénan"],
    answerTokens: ["cenuvan", "i", "elen"],
    explanation: "«Cenuva» (verá) + «-n» (eu) = «cenuvan» («eu verei»).",
  },
  {
    id: "rb2-ex5",
    type: "listening",
    prompt: "Ouça e escolha o significado da palavra no ablativo:",
    audioText: "ciryallo",
    mode: "choice",
    options: ["para o navio", "do navio (origem)", "no navio", "os navios"],
    correctIndex: 1,
    explanation:
      "O caso ablativo (-llo) indica origem ou afastamento: «ciryallo» = «do/a partir do navio».",
  },
  {
    id: "rb2-ex6",
    type: "typing",
    prompt: "Traduza para o Quenya: «Eu vi a árvore»",
    acceptedAnswers: ["cénen i alda", "cenen i alda"],
    placeholder: "Ex.: cenen i ...",
    explanation: "Passado «cénë» + sufixo «-n» (eu) = «cénen».",
  },
  {
    id: "rb2-ex7",
    type: "multiple-choice",
    prompt: "Como se diz «grandes árvores» em Quenya (alta + aldar)?",
    options: ["altë aldar", "alta aldar", "altar aldar", "alti aldar"],
    correctIndex: 0,
    explanation: "«Alta» (grande/alto) muda para «altë» no plural.",
  },
  {
    id: "rb2-ex8",
    type: "listening",
    prompt: "Ouça e digite em Quenya («eu cantarei»):",
    audioText: "linduvan",
    mode: "typing",
    acceptedAnswers: ["linduvan"],
    placeholder: "Digite em Quenya...",
    explanation: "«Linda-» no futuro («linduva») + «-n» (eu) = «linduvan».",
  },
];

export function getJourneyExerciseCount(userLevel: number): number {
  return 10 + Math.max(0, userLevel - 1) * 2;
}

export function buildJourneyExercises(
  unlockedLessons: Lesson[],
  userLevel: number
): Exercise[] {
  const targetCount = getJourneyExerciseCount(userLevel);
  const pool: Exercise[] = [
    ...unlockedLessons.flatMap((l) => l.exercises),
    ...VOCABULARY_PACKS.filter((p) => p.minLevel <= userLevel).flatMap(
      (p) => p.exercises
    ),
  ];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(targetCount, shuffled.length));
}
