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
  {
    id: "pack-nv5-corpo-sentidos",
    title: "Corpo e Sentidos",
    description: "Desbloqueado no Nível 5: olho (dual hendu), mão, voz e mão em concha.",
    minLevel: 5,
    xpReward: 35,
    exercises: [
      {
        id: "vn5-ex1",
        type: "matching",
        prompt: "Relacione as palavras de corpo e voz em Quenya:",
        pairs: [
          { quenya: "hen", pt: "olho" },
          { quenya: "má", pt: "mão" },
          { quenya: "óma", pt: "voz" },
          { quenya: "camba", pt: "mão em concha" },
        ],
        explanation: "Substantivos clássicos do corpo e da percepção no Eldamo.",
      },
      {
        id: "vn5-ex2",
        type: "multiple-choice",
        prompt: "Qual é o dual natural de «hen» («o par de olhos»)?",
        options: ["hendu", "heni", "henna", "henen"],
        correctIndex: 0,
        explanation: "Pares naturais em consoante usam o tema + -u: hen (tema hend-) → hendu.",
      },
      {
        id: "vn5-ex3",
        type: "listening",
        prompt: "Ouça e escolha o significado:",
        audioText: "óma",
        mode: "choice",
        options: ["olho", "voz", "mão", "pedra"],
        correctIndex: 1,
        explanation: "«Óma» significa «voz» ou «ressonância vocal».",
      },
      {
        id: "vn5-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «mão»",
        acceptedAnswers: ["má", "ma"],
        placeholder: "Digite em Quenya...",
        explanation: "«Má» significa «mão» (dual: mát).",
      },
    ],
  },
  {
    id: "pack-nv6-familia-realeza",
    title: "Família e Realeza",
    description: "Desbloqueado no Nível 6: pai, mãe, filho, filha e senhor.",
    minLevel: 6,
    xpReward: 40,
    exercises: [
      {
        id: "vn6-ex1",
        type: "matching",
        prompt: "Conecte os termos de família e nobreza:",
        pairs: [
          { quenya: "atar", pt: "pai" },
          { quenya: "ammë", pt: "mãe" },
          { quenya: "yondo", pt: "filho" },
          { quenya: "seldë", pt: "filha" },
        ],
        explanation: "Vocabulário fundamental de parentesco em Quenya.",
      },
      {
        id: "vn6-ex2",
        type: "fill-blank",
        prompt: "Complete («para o pai» — dativo):",
        sentenceBefore: "i",
        sentenceAfter: "",
        options: ["ataren", "ataro", "atarva", "atarenna"],
        correctIndex: 0,
        explanation: "Após consoante, o dativo recebe -en: atar → ataren.",
      },
      {
        id: "vn6-ex3",
        type: "word-bank",
        prompt: "Monte em Quenya: «meu senhor»",
        bank: ["herunya", "herulya", "heru", "atar", "yondo"],
        answerTokens: ["herunya"],
        explanation: "«Heru» (senhor) + «-nya» (meu) = «herunya».",
      },
      {
        id: "vn6-ex4",
        type: "listening",
        prompt: "Ouça e digite em Quenya («filha»):",
        audioText: "seldë",
        mode: "typing",
        acceptedAnswers: ["seldë", "selde"],
        placeholder: "Digite em Quenya...",
        explanation: "«Seldë» significa «filha» no léxico do Eldamo.",
      },
    ],
  },
  {
    id: "pack-nv7-viagem-batalha",
    title: "Viagem e Batalha",
    description: "Desbloqueado no Nível 7: guerra, poder, faca e espada.",
    minLevel: 7,
    xpReward: 45,
    exercises: [
      {
        id: "vn7-ex1",
        type: "matching",
        prompt: "Relacione os termos de guerra e instrumentos:",
        pairs: [
          { quenya: "ohta", pt: "guerra" },
          { quenya: "túrë", pt: "poder / maestria" },
          { quenya: "cirma", pt: "faca" },
          { quenya: "macil", pt: "espada" },
        ],
        explanation: "Palavras épicas para usar com o caso instrumental (-nen).",
      },
      {
        id: "vn7-ex2",
        type: "multiple-choice",
        prompt: "O que significa «macilenen»?",
        options: ["da espada", "com a espada (por meio de)", "para a espada", "na espada"],
        correctIndex: 1,
        explanation: "O caso instrumental (-nen/-enen) indica meio ou instrumento.",
      },
      {
        id: "vn7-ex3",
        type: "word-bank",
        prompt: "Monte em Quenya: «com a faca»",
        bank: ["i", "cirmanen", "cirman", "cirma", "cirmava"],
        answerTokens: ["i", "cirmanen"],
        explanation: "«Cirma» + instrumental «-nen» = «cirmanen».",
      },
      {
        id: "vn7-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «guerra»",
        acceptedAnswers: ["ohta"],
        placeholder: "Digite em Quenya...",
        explanation: "«Ohta» significa «guerra» (do radical *ohtā).",
      },
    ],
  },
  {
    id: "pack-nv8-reinos-terras",
    title: "Reinos e Terras",
    description: "Desbloqueado no Nível 8: nórë, arda, alcar e hína.",
    minLevel: 8,
    xpReward: 50,
    exercises: [
      {
        id: "vn8-ex1",
        type: "matching",
        prompt: "Relacione os substantivos de reinos e glória:",
        pairs: [
          { quenya: "nórë", pt: "terra / país" },
          { quenya: "arda", pt: "região / reino" },
          { quenya: "alcar", pt: "glória / esplendor" },
          { quenya: "hína", pt: "criança" },
        ],
        explanation: "Vocabulário épico e cotidiano validado no Eldamo.",
      },
      {
        id: "vn8-ex2",
        type: "multiple-choice",
        prompt: "Qual palavra derivada significa «glorioso / cheio de glória»?",
        options: ["alcarinqua", "alcar", "cénima", "vanwa"],
        correctIndex: 0,
        explanation: "«Alcar» (glória) + sufixo «-inqua» (cheio de) = «alcarinqua».",
      },
      {
        id: "vn8-ex3",
        type: "listening",
        prompt: "Ouça e escolha o significado:",
        audioText: "nórë",
        mode: "choice",
        options: ["criança", "terra / país", "fogo", "guerra"],
        correctIndex: 1,
        explanation: "«Nórë» significa «terra, país ou povo» (ex.: Númenorë).",
      },
      {
        id: "vn8-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «região / reino»",
        acceptedAnswers: ["arda"],
        placeholder: "Digite em Quenya...",
        explanation: "«Arda» significa «região, reino» (e também o mundo inteiro).",
      },
    ],
  },
  {
    id: "pack-nv9-tempo-acoes",
    title: "Tempo e Ações Avançadas",
    description: "Desbloqueado no Nível 9: sí, oialë, andavë e formas perfeitas.",
    minLevel: 9,
    xpReward: 55,
    exercises: [
      {
        id: "vn9-ex1",
        type: "matching",
        prompt: "Conecte os advérbios e formas derivadas:",
        pairs: [
          { quenya: "sí", pt: "agora" },
          { quenya: "oialë", pt: "para sempre" },
          { quenya: "andavë", pt: "por muito tempo" },
          { quenya: "carindo", pt: "fazedor / artesão" },
        ],
        explanation: "Advérbios temporais e substantivo agente (-indo).",
      },
      {
        id: "vn9-ex2",
        type: "fill-blank",
        prompt: "Complete com «para sempre»:",
        sentenceBefore: "nai tiruvatyë",
        sentenceAfter: "",
        options: ["oialë", "sí", "andavë", "vanwa"],
        correctIndex: 0,
        explanation: "«Oialë» significa «para sempre» (eternamente).",
      },
      {
        id: "vn9-ex3",
        type: "multiple-choice",
        prompt: "Qual é o significado de «utúlië»?",
        options: ["veio (passado)", "tem vindo / chegou (perfeito)", "virá (futuro)", "vindo (particípio)"],
        correctIndex: 1,
        explanation: "O tempo perfeito de «tul-» é «utúlië» (ex.: Utúlie'n aurë!).",
      },
      {
        id: "vn9-ex4",
        type: "typing",
        prompt: "Traduza para o Quenya: «agora»",
        acceptedAnswers: ["sí", "si"],
        placeholder: "Ex.: si",
        explanation: "«Sí» significa «agora» (ex.: Sí man i yulma nin enquantuva?).",
      },
    ],
  },
  {
    id: "pack-nv10-frases-classicas",
    title: "Frases Clássicas Élficas",
    description: "Desbloqueado no Nível 10: saudações e versos imortais de Tolkien.",
    minLevel: 10,
    xpReward: 60,
    exercises: [
      {
        id: "vn10-ex1",
        type: "matching",
        prompt: "Relacione as frases clássicas em Quenya:",
        pairs: [
          { quenya: "Aurë entuluva!", pt: "O dia virá novamente!" },
          { quenya: "Utúlie'n aurë!", pt: "O dia chegou!" },
          { quenya: "Nai hiruvalyë Valimar!", pt: "Talvez você encontre Valimar!" },
          { quenya: "Aiya Eärendil elenion ancalima!", pt: "Salve Eärendil, a mais brilhante das estrelas!" },
        ],
        explanation: "Versos reais de O Silmarillion e O Senhor dos Anéis.",
      },
      {
        id: "vn10-ex2",
        type: "multiple-choice",
        prompt: "Em «Aurë entuluva!», qual tempo verbal é «entuluva»?",
        options: ["aoristo", "passado", "futuro (-uva)", "gerúndio"],
        correctIndex: 2,
        explanation: "«En-» (novamente) + «tul-» (vir) + «-uva» (futuro) = «virá novamente».",
      },
      {
        id: "vn10-ex3",
        type: "listening",
        prompt: "Ouça e escolha a tradução da exclamação:",
        audioText: "Utúlie'n aurë",
        mode: "choice",
        options: ["O dia chegou!", "Boa noite!", "Até logo!", "Onde está a estrela?"],
        correctIndex: 0,
        explanation: "«Utúlië» (perfeito de tul-) + «'n» (i, o) + «aurë» (dia).",
      },
      {
        id: "vn10-ex4",
        type: "word-bank",
        prompt: "Monte a frase clássica: «O dia virá novamente!»",
        bank: ["Aurë", "entuluva", "utúlië", "lómë", "sí"],
        answerTokens: ["Aurë", "entuluva"],
        explanation: "Grito de Húrin na Nirnaeth Arnoediad: «Aurë entuluva!».",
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
    ...(userLevel >= 5 ? BLOCK_3_REVIEW_EXERCISES : []),
    ...(userLevel >= 7 ? BLOCK_4_REVIEW_EXERCISES : []),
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

/**
 * Banco inédito para a Revisão Obrigatória do Bloco 3 (Unidades 7 a 9).
 */
export const BLOCK_3_REVIEW_EXERCISES: Exercise[] = [
  {
    id: "rb3-ex1",
    type: "multiple-choice",
    prompt: "Qual forma está no caso dativo («para o amigo»)?",
    options: ["meldon", "meldo", "meldova", "meldonen"],
    correctIndex: 0,
    explanation: "O dativo após vogal adiciona -n: meldo → meldon.",
  },
  {
    id: "rb3-ex2",
    type: "fill-blank",
    prompt: "Complete com o caso instrumental («com o livro»):",
    sentenceBefore: "i",
    sentenceAfter: "",
    options: ["parmanen", "parmava", "parman", "parmallo"],
    correctIndex: 0,
    explanation: "O caso instrumental (-nen) indica instrumento ou meio: parmanen.",
  },
  {
    id: "rb3-ex3",
    type: "matching",
    prompt: "Relacione os conceitos intermediários do Bloco 3:",
    pairs: [
      { quenya: "hendu", pt: "o par de olhos (dual)" },
      { quenya: "aldali", pt: "algumas árvores (partitivo)" },
      { quenya: "coanya", pt: "minha casa (possessivo)" },
      { quenya: "áva matë", pt: "não coma! (imperativo neg.)" },
    ],
    explanation: "Resumo de dual, partitivo, sufixos possessivos e imperativo negativo.",
  },
  {
    id: "rb3-ex4",
    type: "word-bank",
    prompt: "Monte em Quenya: «alta além da árvore» (maior que a árvore)",
    bank: ["alta", "lá", "i", "alda", "nu"],
    answerTokens: ["alta", "lá", "i", "alda"],
    explanation: "O comparativo em Quenya usa «lá» (além de / mais que).",
  },
  {
    id: "rb3-ex5",
    type: "listening",
    prompt: "Ouça a pergunta e escolha o significado:",
    audioText: "manen nályë",
    mode: "choice",
    options: ["quem é você?", "onde está a casa?", "como vai você?", "o que é isso?"],
    correctIndex: 2,
    explanation: "«Manen» significa «como»; «manen nályë?» = «como vai você?».",
  },
  {
    id: "rb3-ex6",
    type: "typing",
    prompt: "Traduza para o Quenya: «meu livro»",
    acceptedAnswers: ["parmanya"],
    placeholder: "Ex.: parma...",
    explanation: "«Parma» (livro) + «-nya» (meu) = «parmanya».",
  },
  {
    id: "rb3-ex7",
    type: "multiple-choice",
    prompt: "Qual é o numeral «quatro» em Quenya?",
    options: ["neldë", "canta", "lempë", "atta"],
    correctIndex: 1,
    explanation: "min (1), atta (2), neldë (3), canta (4), lempë (5).",
  },
  {
    id: "rb3-ex8",
    type: "word-bank",
    prompt: "Monte em Quenya: «nós (excl.) vemos a estrela»",
    bank: ["cénalmë", "i", "elen", "cénan", "cénantë"],
    answerTokens: ["cénalmë", "i", "elen"],
    explanation: "O sufixo «-lmë» indica 1ª pessoa do plural exclusiva («nós sem você»).",
  },
];

/**
 * Banco inédito para a Revisão Obrigatória do Bloco 4 (Unidades 10 a 12).
 */
export const BLOCK_4_REVIEW_EXERCISES: Exercise[] = [
  {
    id: "rb4-ex1",
    type: "multiple-choice",
    prompt: "Qual é o tempo perfeito de «car-» (fazer) na 1ª pessoa («eu fiz / tenho feito»)?",
    options: ["acárien", "carnen", "cáran", "caruvan"],
    correctIndex: 0,
    explanation: "O perfeito usa prefixo vocálico + vogal alongada + -ië (-ie + -n = acárien).",
  },
  {
    id: "rb4-ex2",
    type: "fill-blank",
    prompt: "Complete o desejo (optativo) «que você encontre a estrela!»:",
    sentenceBefore: "",
    sentenceAfter: "hiruval i elen",
    options: ["nai", "lá", "qui", "ma"],
    correctIndex: 0,
    explanation: "«Nai» + futuro expressa o modo optativo (desejo/esperança).",
  },
  {
    id: "rb4-ex3",
    type: "matching",
    prompt: "Relacione os conectores e demonstrativos do Bloco 4:",
    pairs: [
      { quenya: "sina", pt: "este / esta" },
      { quenya: "yassë", pt: "onde / no qual" },
      { quenya: "qui", pt: "se (condicional)" },
      { quenya: "oialë", pt: "para sempre" },
    ],
    explanation: "Estruturas centrais para orações complexas e tempo.",
  },
  {
    id: "rb4-ex4",
    type: "word-bank",
    prompt: "Monte em Quenya: «este livro que você vê»",
    bank: ["sina", "parma", "ya", "cénal", "yassë"],
    answerTokens: ["sina", "parma", "ya", "cénal"],
    explanation: "«Sina» (este) + «parma» + relativo «ya» + «cénal».",
  },
  {
    id: "rb4-ex5",
    type: "listening",
    prompt: "Ouça a forma em -u e escolha o significado:",
    audioText: "turúva",
    mode: "choice",
    options: ["ele domina", "ele dominará", "ele dominou", "dominando"],
    correctIndex: 1,
    explanation: "Verbos em -u alongam o -u no futuro: turu- → turúva.",
  },
  {
    id: "rb4-ex6",
    type: "typing",
    prompt: "Traduza para o Quenya: «visível» (derivado de cen- + -ima)",
    acceptedAnswers: ["cénima", "cenima"],
    placeholder: "Ex.: cenima",
    explanation: "O sufixo «-ima» forma adjetivos com sentido '-ável/-ível': cénima.",
  },
  {
    id: "rb4-ex7",
    type: "multiple-choice",
    prompt: "Qual é o particípio ativo de «mat-» («comendo / que come»)?",
    options: ["mátila", "matina", "matië", "mantë"],
    correctIndex: 0,
    explanation: "Particípio ativo de verbos primários: radical alongado + -ila → mátila.",
  },
  {
    id: "rb4-ex8",
    type: "multiple-choice",
    prompt: "O que significa a frase clássica «Aurë entuluva!»?",
    options: [
      "A noite caiu!",
      "O dia virá novamente!",
      "Adeus às estrelas!",
      "Este reino é belo!",
    ],
    correctIndex: 1,
    explanation: "«Aurë» (dia) + «en-» (de novo) + «tuluva» (virá).",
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
