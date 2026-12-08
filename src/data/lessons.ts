import { Lesson } from "@/lib/curriculum";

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
        explanation:
          "«Namárië anor» significa «Adeus, sol!».",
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
];

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
