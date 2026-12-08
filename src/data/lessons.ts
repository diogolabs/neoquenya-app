import { Lesson, Unit } from "@/lib/curriculum";

export const UNITS: Unit[] = [
  {
    id: 1,
    title: "Unidade 1 — Primeiros Passos",
    subtitle: "Saudações, substantivos básicos e o artigo definido",
    grammarNotes: [
      {
        heading: "Pronúncia e o trema (ë)",
        body: "Em Quenya todas as vogais são pronunciadas. O trema sobre a vogal final (-ë, como em namárië) lembra o leitor de que o som deve ser articulado claramente, nunca mudo.",
        examples: [
          "Aiya! — Olá! / Salve!",
          "Namárië! — Adeus! / Passe bem!",
          "c = sempre som de /k/ (ex.: coa, cirya)",
        ],
      },
      {
        heading: "Artigo definido (i)",
        body: "O Quenya tem apenas o artigo definido «i», que é invariável (vale para o, a, os, as). Não existe artigo indefinido («um/uma»).",
        examples: [
          "parma (livro) → i parma (o livro)",
          "coa (casa) → i coa (a casa)",
          "cirya (navio) → i cirya (o navio)",
        ],
      },
    ],
  },
  {
    id: 2,
    title: "Unidade 2 — Plurais em Quenya",
    subtitle: "Formação do plural regular (-r e -i)",
    grammarNotes: [
      {
        heading: "Plural em -r",
        body: "Substantivos terminados em vogal (exceto -ë) geralmente formam o plural adicionando -r.",
        examples: [
          "alda (árvore) → aldar (árvores)",
          "cirya (navio) → ciryar (navios)",
          "parma (livro) → parmar (livros)",
        ],
      },
      {
        heading: "Plural em -i",
        body: "Substantivos terminados em consoante adicionam -i, e os terminados em -ë trocam o -ë por -i.",
        examples: [
          "elen (estrela) → eleni (estrelas)",
          "lassë (folha) → lassi (folhas)",
          "lómë (noite) → lómi (noites)",
        ],
      },
    ],
  },
  {
    id: 3,
    title: "Unidade 3 — Casos Nominais Básicos",
    subtitle: "Genitivo (-o) e Alativo (-nna)",
    grammarNotes: [
      {
        heading: "Caso Genitivo (-o)",
        body: "Indica posse ou origem («de», «do/da»). Adiciona-se -o ao substantivo (substituindo -a ou -o final, quando aplicável).",
        examples: [
          "elen (estrela) → eleno (da estrela)",
          "aran (rei) → arano (do rei)",
          "i arano parma — o livro do rei",
        ],
      },
      {
        heading: "Caso Alativo (-nna)",
        body: "Indica movimento em direção a algo («para», «em direção a»). Adiciona-se -nna após vogal (ou -enna após consoante).",
        examples: [
          "coa (casa) → coanna (para a casa)",
          "cirya (navio) → ciryanna (para o navio)",
          "i coanna — para a casa",
        ],
      },
    ],
  },
  {
    id: 4,
    title: "Unidade 4 — Verbos e Pronomes",
    subtitle: "Presente/Aoristo e sufixos pronominais (-n / -l)",
    grammarNotes: [
      {
        heading: "Aoristo e Presente contínuo",
        body: "Verbos primários (sem -a no radical, como mat-, cen-, tul-) formam o aoristo (verdade geral/habitual) com -ë (ou -i- antes de sufixos) e o presente contínuo alongando a vogal radical + -a.",
        examples: [
          "mat- (comer) → mátë / máta (está comendo)",
          "cen- (ver) → cenë / céna (está vendo)",
          "tul- (vir) → tulë / túla (está vindo)",
        ],
      },
      {
        heading: "Sufixos pronominais (-n / -nyë e -l / -lyë)",
        body: "Os pronomes sujeito são normalmente anexados ao final do verbo: -n ou -nyë para «eu», e -l ou -lyë para «você/tu».",
        examples: [
          "cénan i elen — (eu) estou vendo a estrela",
          "túlan i coanna — (eu) estou vindo para a casa",
          "líndal — você está cantando",
        ],
      },
    ],
  },
];

export const LESSONS: Lesson[] = [
  {
    id: "licao-1-saudacoes",
    unit: 1,
    order: 1,
    title: "Saudações e Natureza",
    description:
      "Aprenda cumprimentos clássicos em Quenya e palavras essenciais da natureza.",
    grammarTip:
      "Em Quenya, o trema em vogais finais como 'ë' (ex.: namárië) indica que a vogal deve ser pronunciada separadamente, nunca muda.",
    xpReward: 20,
    exercises: [
      {
        id: "l1-ex1",
        type: "multiple-choice",
        prompt: "Qual é o significado de «Aiya!» em Quenya?",
        options: ["Olá! / Salve!", "Adeus!", "Obrigado!", "Boa noite!"],
        correctIndex: 0,
        lookupWords: ["aiya"],
        explanation:
          "«Aiya» é uma saudação clássica de respeito ou cumprimento, equivalente a «Salve!» ou «Olá!».",
      },
      {
        id: "l1-ex2",
        type: "multiple-choice",
        prompt: "Como se diz «estrela» em Quenya?",
        options: ["alda", "elen", "nén", "anor"],
        correctIndex: 1,
        lookupWords: ["elen", "alda", "nén", "anor"],
        explanation:
          "«Elen» significa «estrela» (plural: eleni). «Alda» é árvore, «nén» é água e «anor» é sol.",
      },
      {
        id: "l1-ex3",
        type: "matching",
        prompt: "Conecte cada palavra em Quenya ao seu significado em português:",
        pairs: [
          { quenya: "elen", pt: "estrela" },
          { quenya: "alda", pt: "árvore" },
          { quenya: "nén", pt: "água" },
          { quenya: "anor", pt: "sol" },
        ],
        lookupWords: ["elen", "alda", "nén", "anor"],
        explanation:
          "Esses quatro substantivos aparecem com frequência na poesia e nos nomes élficos de Tolkien.",
      },
      {
        id: "l1-ex4",
        type: "word-bank",
        prompt: "Monte a frase: «Olá, estrela!»",
        bank: ["Aiya", "elen", "Namárië", "nén", "alda"],
        answerTokens: ["Aiya", "elen"],
        lookupWords: ["aiya", "elen"],
        explanation:
          "«Aiya elen» combina a saudação «aiya» com o substantivo «elen» (estrela).",
      },
      {
        id: "l1-ex5",
        type: "typing",
        prompt: "Digite em Quenya a palavra para «adeus / passe bem»:",
        acceptedAnswers: ["namárië", "namarie"],
        placeholder: "Ex.: namarie",
        lookupWords: ["namárië"],
        explanation:
          "«Namárië» (pronuncia-se na-MÁ-ri-ê) é a despedida famosa do poema de Galadriel. Você pode digitar com ou sem acentos.",
      },
      {
        id: "l1-ex6",
        type: "multiple-choice",
        prompt: "O que significa «Isil»?",
        options: ["Sol", "Lua", "Árvore", "Barco"],
        correctIndex: 1,
        lookupWords: ["isil"],
        explanation:
          "«Isil» é o nome poético e clássico da Lua em Quenya, enquanto «Anor» é o Sol.",
      },
      {
        id: "l1-ex7",
        type: "word-bank",
        prompt: "Monte a frase: «Adeus, sol!»",
        bank: ["Namárië", "anor", "Aiya", "isil", "cirya"],
        answerTokens: ["Namárië", "anor"],
        lookupWords: ["namárië", "anor"],
        explanation: "«Namárië anor» significa «Adeus, sol!».",
      },
      {
        id: "l1-ex8",
        type: "typing",
        prompt: "Traduza para o Quenya: «árvore»",
        acceptedAnswers: ["alda"],
        placeholder: "Digite em Quenya...",
        lookupWords: ["alda"],
        explanation:
          "«Alda» é «árvore» (como em Aldaron ou Mallorn / malinornë).",
      },
    ],
  },
  {
    id: "licao-2-substantivos-artigo",
    unit: 1,
    order: 2,
    title: "Substantivos e o Artigo Definido (i)",
    description:
      "Use o artigo definido «i» (o, a, os, as) com substantivos do cotidiano em Quenya.",
    grammarTip:
      "O Quenya possui apenas o artigo definido «i» (invariável para gênero e número: o, a, os, as). Não existe artigo indefinido («um/uma»).",
    xpReward: 25,
    exercises: [
      {
        id: "l2-ex1",
        type: "multiple-choice",
        prompt: "Como se diz «o livro» em Quenya?",
        options: ["parma", "i parma", "i coa", "i cirya"],
        correctIndex: 1,
        lookupWords: ["i", "parma"],
        explanation:
          "«I» é o artigo definido e «parma» significa «livro». Logo, «i parma» = «o livro».",
      },
      {
        id: "l2-ex2",
        type: "matching",
        prompt: "Relacione os substantivos em Quenya com suas traduções:",
        pairs: [
          { quenya: "parma", pt: "livro" },
          { quenya: "coa", pt: "casa" },
          { quenya: "cirya", pt: "navio" },
          { quenya: "nér", pt: "homem" },
        ],
        lookupWords: ["parma", "coa", "cirya", "nér"],
        explanation:
          "Note que «c» em Quenya sempre tem som de /k/ (como em «casa»): «coa» lê-se /KO-a/ e «cirya» lê-se /KIR-ya/.",
      },
      {
        id: "l2-ex3",
        type: "word-bank",
        prompt: "Monte em Quenya: «a casa»",
        bank: ["i", "coa", "parma", "nís", "elen"],
        answerTokens: ["i", "coa"],
        lookupWords: ["i", "coa"],
        explanation:
          "Como «i» é invariável, serve tanto para masculino («o») quanto para feminino («a»): «i coa» = «a casa».",
      },
      {
        id: "l2-ex4",
        type: "multiple-choice",
        prompt: "Qual palavra significa «mulher»?",
        options: ["nér", "nís", "coa", "cirya"],
        correctIndex: 1,
        lookupWords: ["nís", "nér"],
        explanation:
          "«Nís» significa «mulher» (radical niss-), enquanto «nér» significa «homem» (radical ner-).",
      },
      {
        id: "l2-ex5",
        type: "typing",
        prompt: "Traduza para o Quenya: «o navio»",
        acceptedAnswers: ["i cirya"],
        placeholder: "Ex.: i ...",
        lookupWords: ["i", "cirya"],
        explanation:
          "«Cirya» significa «navio» (como em Círdan/Tar-Ciryatan), e com o artigo definido fica «i cirya».",
      },
      {
        id: "l2-ex6",
        type: "word-bank",
        prompt: "Monte em Quenya: «a mulher»",
        bank: ["i", "nís", "nér", "alda", "parma"],
        answerTokens: ["i", "nís"],
        lookupWords: ["i", "nís"],
        explanation: "«I nís» significa «a mulher».",
      },
      {
        id: "l2-ex7",
        type: "multiple-choice",
        prompt: "Qual afirmação está correta sobre os artigos em Quenya?",
        options: [
          "«i» serve apenas para o masculino singular",
          "«i» é invariável e serve para o, a, os, as",
          "Existe o artigo indefinido «a» antes de substantivos",
          "O artigo vem sempre depois do substantivo",
        ],
        correctIndex: 1,
        lookupWords: ["i"],
        explanation:
          "O artigo definido «i» antecede o substantivo e não muda de forma no feminino nem no plural.",
      },
      {
        id: "l2-ex8",
        type: "typing",
        prompt: "Traduza para o Quenya: «o homem»",
        acceptedAnswers: ["i nér", "i ner"],
        placeholder: "Digite em Quenya...",
        lookupWords: ["i", "nér"],
        explanation:
          "«I nér» significa «o homem». Aceitamos «ner» sem acento na digitação.",
      },
    ],
  },
  {
    id: "licao-3-plurais",
    unit: 2,
    order: 3,
    title: "Plurais em Quenya (-r e -i)",
    description:
      "Aprenda a transformar substantivos no plural usando as terminações -r e -i.",
    grammarTip:
      "Substantivos terminados em -a, -o, -u, -i recebem -r (aldar); terminados em consoante recebem -i (eleni); terminados em -ë trocam -ë por -i (lassi).",
    xpReward: 25,
    exercises: [
      {
        id: "l3-ex1",
        type: "multiple-choice",
        prompt: "Qual é o plural de «alda» (árvore)?",
        options: ["aldai", "aldar", "aldan", "aldas"],
        correctIndex: 1,
        lookupWords: ["alda"],
        explanation:
          "Substantivos terminados em -a formam o plural com -r: alda → aldar (árvores).",
      },
      {
        id: "l3-ex2",
        type: "multiple-choice",
        prompt: "Qual é o plural de «elen» (estrela)?",
        options: ["elenr", "elenar", "eleni", "elenë"],
        correctIndex: 2,
        lookupWords: ["elen"],
        explanation:
          "Como «elen» termina em consoante (-n), forma o plural com -i: eleni (estrelas).",
      },
      {
        id: "l3-ex3",
        type: "matching",
        prompt: "Associe cada plural em Quenya ao seu significado:",
        pairs: [
          { quenya: "aldar", pt: "árvores" },
          { quenya: "eleni", pt: "estrelas" },
          { quenya: "ciryar", pt: "navios" },
          { quenya: "lassi", pt: "folhas" },
        ],
        lookupWords: ["alda", "elen", "cirya", "lassë"],
        explanation:
          "Note que «lassë» (folha) termina em -ë, então troca o -ë por -i → «lassi».",
      },
      {
        id: "l3-ex4",
        type: "word-bank",
        prompt: "Monte em Quenya: «os livros»",
        bank: ["i", "parmar", "parma", "parmai", "ciryar"],
        answerTokens: ["i", "parmar"],
        lookupWords: ["i", "parma"],
        explanation:
          "«I» também é usado no plural («os/as»), e «parma» recebe -r → «i parmar».",
      },
      {
        id: "l3-ex5",
        type: "typing",
        prompt: "Digite o plural de «lómë» (noite):",
        acceptedAnswers: ["lómi", "lomi"],
        placeholder: "Ex.: lomi",
        lookupWords: ["lómë"],
        explanation:
          "Palavras terminadas em -ë trocam o -ë por -i no plural: lómë → lómi (noites).",
      },
      {
        id: "l3-ex6",
        type: "typing",
        prompt: "Traduza para o Quenya: «os navios»",
        acceptedAnswers: ["i ciryar"],
        placeholder: "Ex.: i ...",
        lookupWords: ["i", "cirya"],
        explanation: "«Cirya» termina em -a, logo o plural é «ciryar» → «i ciryar».",
      },
    ],
  },
  {
    id: "licao-4-casos-basicos",
    unit: 3,
    order: 4,
    title: "Casos Básicos: Genitivo e Alativo",
    description:
      "Expresse posse com o genitivo (-o) e direção com o alativo (-nna).",
    grammarTip:
      "O genitivo (-o) significa «de/do/da» (ex.: arano = do rei). O alativo (-nna) significa «para/em direção a» (ex.: coanna = para a casa).",
    xpReward: 30,
    exercises: [
      {
        id: "l4-ex1",
        type: "multiple-choice",
        prompt: "O que significa «eleno»?",
        options: ["para a estrela", "da estrela", "com a estrela", "na estrela"],
        correctIndex: 1,
        lookupWords: ["elen"],
        explanation:
          "O sufixo -o marca o caso genitivo: elen + -o = «eleno» («da estrela»).",
      },
      {
        id: "l4-ex2",
        type: "multiple-choice",
        prompt: "Como se diz «para a casa» em Quenya?",
        options: ["i coao", "i coanna", "i coar", "i coanen"],
        correctIndex: 1,
        lookupWords: ["i", "coa"],
        explanation:
          "O caso alativo (-nna) indica direção: i coa + -nna = «i coanna» («para a casa»).",
      },
      {
        id: "l4-ex3",
        type: "matching",
        prompt: "Conecte cada forma flexionada ao seu significado:",
        pairs: [
          { quenya: "arano", pt: "do rei" },
          { quenya: "coanna", pt: "para a casa" },
          { quenya: "ciryanna", pt: "para o navio" },
          { quenya: "eleno", pt: "da estrela" },
        ],
        lookupWords: ["aran", "coa", "cirya", "elen"],
        explanation:
          "Genitivo (-o) expressa posse/origem; Alativo (-nna) expressa destino.",
      },
      {
        id: "l4-ex4",
        type: "word-bank",
        prompt: "Monte a expressão: «o livro do rei»",
        bank: ["i", "arano", "parma", "aran", "parmar"],
        answerTokens: ["i", "arano", "parma"],
        lookupWords: ["i", "aran", "parma"],
        explanation:
          "Em Quenya, o possuidor no genitivo costuma vir antes do objeto possuído: «i arano parma».",
      },
      {
        id: "l4-ex5",
        type: "typing",
        prompt: "Traduza para o Quenya: «para o navio» (com artigo)",
        acceptedAnswers: ["i ciryanna"],
        placeholder: "Ex.: i ...",
        lookupWords: ["i", "cirya"],
        explanation: "«I cirya» + «-nna» = «i ciryanna» («para o navio»).",
      },
      {
        id: "l4-ex6",
        type: "typing",
        prompt: "Digite a forma genitiva de «aran» (do rei):",
        acceptedAnswers: ["arano"],
        placeholder: "Digite em Quenya...",
        lookupWords: ["aran"],
        explanation: "Aran + -o = «arano» («do rei»).",
      },
    ],
  },
  {
    id: "licao-5-verbos-presente",
    unit: 4,
    order: 5,
    title: "Verbos: Aoristo e Presente",
    description:
      "Conheça verbos essenciais (ver, vir, comer, cantar) no aoristo e no presente contínuo.",
    grammarTip:
      "No presente contínuo, verbos primários alongam a vogal do radical e ganham -a (ex.: cen- → céna, tul- → túla, mat- → máta).",
    xpReward: 30,
    exercises: [
      {
        id: "l5-ex1",
        type: "matching",
        prompt: "Relacione os radicais verbais em Quenya aos significados:",
        pairs: [
          { quenya: "cen-", pt: "ver" },
          { quenya: "tul-", pt: "vir" },
          { quenya: "mat-", pt: "comer" },
          { quenya: "linda-", pt: "cantar" },
        ],
        lookupWords: ["cen-", "tul-", "mat-", "linda-"],
        explanation:
          "Esses quatro verbos formam a base de muitas frases simples no curso.",
      },
      {
        id: "l5-ex2",
        type: "multiple-choice",
        prompt: "Qual é a forma de presente contínuo de «cen-» (está vendo)?",
        options: ["cenë", "céna", "cenin", "cénë"],
        correctIndex: 1,
        lookupWords: ["cen-"],
        explanation:
          "Alonga-se a vogal radical (e → é) e adiciona-se -a: «céna» («está vendo»).",
      },
      {
        id: "l5-ex3",
        type: "multiple-choice",
        prompt: "O que significa «túla»?",
        options: ["está comendo", "está vendo", "está vindo", "está cantando"],
        correctIndex: 2,
        lookupWords: ["tul-"],
        explanation:
          "De «tul-» (vir), o presente contínuo é «túla» («está vindo»).",
      },
      {
        id: "l5-ex4",
        type: "typing",
        prompt: "Digite o presente contínuo de «mat-» (está comendo):",
        acceptedAnswers: ["máta", "mata"],
        placeholder: "Ex.: mata",
        lookupWords: ["mat-"],
        explanation: "Mat- → «máta» (alongamento a → á + terminação -a).",
      },
      {
        id: "l5-ex5",
        type: "word-bank",
        prompt: "Monte a frase: «o homem está vendo»",
        bank: ["i", "nér", "céna", "túla", "nís"],
        answerTokens: ["i", "nér", "céna"],
        lookupWords: ["i", "nér", "cen-"],
        explanation: "«I nér céna» = «o homem está vendo».",
      },
      {
        id: "l5-ex6",
        type: "typing",
        prompt: "Traduza para o Quenya: «a mulher está vindo»",
        acceptedAnswers: ["i nís túla", "i nis tula"],
        placeholder: "Ex.: i nis ...",
        lookupWords: ["i", "nís", "tul-"],
        explanation: "«I nís túla» combina «i nís» (a mulher) com «túla» (está vindo).",
      },
    ],
  },
  {
    id: "licao-6-pronomes-frases",
    unit: 4,
    order: 6,
    title: "Pronomes e Frases Completas",
    description:
      "Junte sujeito, verbo, artigo e casos usando os sufixos -n (eu) e -l (você).",
    grammarTip:
      "Anexe -n ao verbo para «eu» (ex.: cénan = eu estou vendo) e -l para «você» (ex.: cénal = você está vendo).",
    xpReward: 35,
    exercises: [
      {
        id: "l6-ex1",
        type: "multiple-choice",
        prompt: "Como se diz «eu estou vendo» usando o sufixo curto?",
        options: ["cénal", "cénan", "cénar", "cénas"],
        correctIndex: 1,
        lookupWords: ["cen-"],
        explanation: "O sufixo -n indica «eu»: céna + -n = «cénan».",
      },
      {
        id: "l6-ex2",
        type: "multiple-choice",
        prompt: "O que significa «líndal»?",
        options: [
          "eu estou cantando",
          "você está cantando",
          "eles estão cantando",
          "nós estamos cantando",
        ],
        correctIndex: 1,
        lookupWords: ["linda-"],
        explanation: "O sufixo -l indica «você»: línda + -l = «líndal».",
      },
      {
        id: "l6-ex3",
        type: "word-bank",
        prompt: "Monte a frase: «Eu estou vendo a estrela»",
        bank: ["cénan", "i", "elen", "túlan", "alda"],
        answerTokens: ["cénan", "i", "elen"],
        lookupWords: ["cen-", "i", "elen"],
        explanation:
          "«Cénan i elen» — o sujeito «eu» já está embutido no sufixo -n de «cénan».",
      },
      {
        id: "l6-ex4",
        type: "word-bank",
        prompt: "Monte a frase: «Eu estou vindo para a casa»",
        bank: ["túlan", "i", "coanna", "cénan", "coa"],
        answerTokens: ["túlan", "i", "coanna"],
        lookupWords: ["tul-", "i", "coa"],
        explanation:
          "«Túlan» (estou vindo) + «i coanna» (para a casa, no caso alativo).",
      },
      {
        id: "l6-ex5",
        type: "typing",
        prompt: "Traduza para o Quenya: «Você está vendo o navio»",
        acceptedAnswers: ["cénal i cirya", "cenal i cirya"],
        placeholder: "Ex.: cenal i ...",
        lookupWords: ["cen-", "i", "cirya"],
        explanation: "«Cénal» (você está vendo) + «i cirya» (o navio).",
      },
      {
        id: "l6-ex6",
        type: "matching",
        prompt: "Conecte cada frase em Quenya à sua tradução:",
        pairs: [
          { quenya: "cénan i elen", pt: "eu estou vendo a estrela" },
          { quenya: "túlal i coanna", pt: "você está vindo para a casa" },
          { quenya: "mátan", pt: "eu estou comendo" },
          { quenya: "líndal", pt: "você está cantando" },
        ],
        lookupWords: ["cen-", "tul-", "mat-", "linda-"],
        explanation:
          "Parabéns! Você já consegue combinar verbos, pronomes, artigos e casos em Neo-Quenya.",
      },
    ],
  },
];

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
