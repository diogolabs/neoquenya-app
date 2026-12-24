export interface GrammarTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface GrammarSection {
  id: string;
  title: string;
  summary: string;
  points?: string[];
  examples?: { quenya: string; pt: string }[];
  note?: string;
  tables?: GrammarTable[];
}

export interface GrammarLessonRef {
  id: string;
  label: string;
}

export interface GrammarUnitGroup {
  id: string;
  unitNumber: number | null;
  badge: string;
  title: string;
  subtitle: string;
  lessons: GrammarLessonRef[];
  sections: GrammarSection[];
}

export const GRAMMAR_GROUPS: GrammarUnitGroup[] = [
  {
    id: "unidade-1",
    unitNumber: 1,
    badge: "Unidade 1",
    title: "Primeiros Passos: Sons, Artigo e Substantivos",
    subtitle:
      "Notação de estudo, fonologia, regras de acentuação, artigo definido e estrutura básica de frases com cópula.",
    lessons: [
      { id: "licao-1-saudacoes", label: "Lição 1: Saudações e Natureza" },
      {
        id: "licao-2-substantivos-artigo",
        label: "Lição 2: Substantivos e o Artigo Definido (i)",
      },
    ],
    sections: [
      {
        id: "u1-notacao",
        title: "Notação e Convenções",
        summary:
          "Nos materiais de Neo-Quenya (como o Atanquesta e o Eldamo), símbolos indicam o grau de atestação das formas.",
        points: [
          "* (asterisco simples): indica um neologismo — palavra reconstruída a partir das raízes e regras de J.R.R. Tolkien, mas não atestada diretamente.",
          "** (asterisco duplo): indica uma forma incorreta ou agramatical, usada apenas como contraexemplo.",
        ],
      },
      {
        id: "u1-fonologia",
        title: "Vogais, Ditongos e Consoantes",
        summary:
          "O Quenya tem pronúncia clara e musical, com cinco vogais puras (curtas e longas) e consoantes bem definidas.",
        points: [
          "Vogais curtas: a, e, i, o, u. Vogais longas: á, é, í, ó, ú (marcadas com acento agudo).",
          "Vogais finais são sempre pronunciadas (ex.: esse tem duas sílabas: es-se). O trema opcional (ë, ö) aparece na ortografia de O Senhor dos Anéis apenas como lembrete visual.",
          "Ditongos (uma sílaba): ai, oi, ui, au, eu, iu. Hiatos (duas sílabas): ea, ie, ou, oa, eo (ex.: Eärendil, tie).",
          "Consoantes: c/k têm sempre som de [k]; r é sempre vibrante (como em espanhol); y equivale a 'i' consonantal (como em boy); qu = [kw]; ny = [nh]; ly = [lh]; ty = [c]; hy = [ç].",
          "Sonoras b, d, g só ocorrem em encontros (mb, nd, ng, ld, rd). Consoantes duplas (ll, nn, ss, tt, rr, mm, pp) são pronunciadas de forma alongada.",
          "þ / th originalmente soava [θ] (th inglês de think) e evoluiu para [s] no Quenya tardio da Terceira Era.",
        ],
      },
      {
        id: "u1-acentuacao",
        title: "Regras de Acentuação (Tonicidade)",
        summary:
          "O acento gráfico em Quenya indica duração da vogal, não tonicidade. A sílaba tônica segue regras fixas:",
        points: [
          "Palavras de 1 ou 2 sílabas: a tônica cai sempre na primeira sílaba.",
          "Palavras de 3 ou mais sílabas: a tônica cai na penúltima sílaba se ela for pesada (vogal longa, ditongo, consoante dupla ou encontro consonantal, incluindo qu, ly, ny, ty, hy); caso contrário, cai na antepenúltima.",
          "Palavras de 4+ sílabas terminadas em 3 ou mais sílabas curtas alongam a vogal imediatamente anterior ao último sufixo pleno (ex.: karuváse).",
        ],
      },
      {
        id: "u1-artigo-copula",
        title: "Artigo Definido (i) e Cópula (ná / nar)",
        summary:
          "O Quenya não possui artigo indefinido; apenas o artigo definido invariável i.",
        points: [
          "i significa 'o, a, os, as' e nunca varia em número ou caso.",
          "Não existe 'um/uma': elda significa tanto 'elfo' quanto 'um elfo'.",
          "Cópula 'ser/estar': ná (singular) e nar (plural). No tempo presente, ná/nar pode ser omitido quando o sentido é óbvio.",
        ],
        examples: [
          { quenya: "i elen", pt: "a estrela" },
          { quenya: "Elen sila.", pt: "Uma estrela brilha." },
          { quenya: "I elda ná vanya.", pt: "O elfo é belo." },
        ],
      },
    ],
  },
  {
    id: "unidade-2",
    unitNumber: 2,
    badge: "Unidade 2",
    title: "Plurais, Radicais, Dual e Partitivo",
    subtitle:
      "Como os substantivos variam em número no Quenya: plural regular, radicais especiais, dual para pares e plural partitivo.",
    lessons: [{ id: "licao-3-plurais", label: "Lição 3: Plurais em Quenya (-r e -i)" }],
    sections: [
      {
        id: "u2-plural-regular",
        title: "Formação do Plural Regular (-r e -i)",
        summary:
          "O plural simples dos substantivos depende da terminação da palavra no singular:",
        points: [
          "-r: após vogais -a, -o, -u, -i, -ie (ex.: alda → aldar; cirya → ciryar).",
          "-i: após consoante (ex.: elen → eleni) ou após -e, substituindo o -e final (ex.: lasse → lassi).",
          "Irregulares em -er: alguns substantivos terminados em -e formam plural mantendo o e + r (ex.: malle → maller, 'estradas').",
        ],
        examples: [
          { quenya: "alda → aldar", pt: "árvore → árvores" },
          { quenya: "elen → eleni", pt: "estrela → estrelas" },
          { quenya: "lasse → lassi", pt: "folha → folhas" },
        ],
      },
      {
        id: "u2-radicais",
        title: "Radicais (Temas) Especiais",
        summary:
          "Certos substantivos revelam uma forma de radical diferente ao receberem sufixos de plural ou de caso:",
        tables: [
          {
            headers: ["Singular", "Radical (Tema)", "Plural", "Significado"],
            rows: [
              ["filit", "filik-", "filiki", "pássaro"],
              ["lóme", "lómi-", "lómi", "noite"],
              ["nér", "ner-", "neri", "homem"],
              ["nís", "niss-", "nissi", "mulher"],
            ],
          },
        ],
      },
      {
        id: "u2-dual-partitivo",
        title: "Dual (-u / -t) e Plural Partitivo (-li)",
        summary:
          "Além de singular e plural, o Quenya distingue pares (dual) e grupos indefinidos (partitivo).",
        points: [
          "Dual em -u: usado para pares naturais (olhos, mãos, pés, asas). Ex.: hendu ('par de olhos').",
          "Dual em -t: usado para quaisquer dois itens juntos. Ex.: ciryat ('dois navios').",
          "Plural Partitivo (-li após vogal, -eli após consoante, ou -lli): indica 'alguns, vários, um grupo dentre muitos'. Ex.: eldali ('alguns elfos').",
        ],
      },
    ],
  },
  {
    id: "unidade-3",
    unitNumber: 3,
    badge: "Unidade 3",
    title: "Casos Nominais Básicos",
    subtitle:
      "Introdução ao sistema de casos do Quenya: Nominativo, Acusativo, Genitivo (-o), Alativo (-nna), Dativo (-n) e Possessivo (-va).",
    lessons: [
      {
        id: "licao-4-casos-basicos",
        label: "Lição 4: Casos Básicos: Genitivo e Alativo",
      },
    ],
    sections: [
      {
        id: "u3-visao-geral",
        title: "Como Funcionam os Casos em Quenya",
        summary:
          "Em vez de depender apenas de preposições como o português, o Quenya adiciona sufixos ao substantivo para indicar sua função na frase.",
        points: [
          "Nominativo e Acusativo: no Quenya tardio, ambos têm a mesma forma (sujeito e objeto direto).",
          "Genitivo (-o sg / -on pl; -io para nomes em -ie): expressa origem, relação abstrata ou 'de' (ex.: Vardo, 'de Varda'; eleno, 'de uma estrela').",
          "Alativo (-nna sg / -nnar pl; -enna após consoante): indica movimento 'para, em direção a, rumo a' (ex.: Valinorenna, 'rumo a Valinor').",
          "Dativo (-n / -en sg / -in pl): objeto indireto, 'para, a' quem recebe algo (ex.: eldan, 'para o elfo').",
          "Possessivo / Adjetival (-va; -wa após l, r, n, t; -iva no plural): indica posse física ou característica (ex.: aldava, 'da árvore').",
        ],
        examples: [
          { quenya: "aran eldaon", pt: "rei dos elfos (genitivo plural)" },
          { quenya: "lenda Endorenna", pt: "jornada rumo à Terra-média (alativo)" },
        ],
      },
    ],
  },
  {
    id: "unidade-4",
    unitNumber: 4,
    badge: "Unidade 4",
    title: "Verbos no Presente, Pronomes e Estrutura de Frase",
    subtitle:
      "Classes verbais, Aoristo, Presente Contínuo, pronomes independentes, sufixos pronominais, negação, perguntas e imperativo.",
    lessons: [
      {
        id: "licao-5-verbos-presente",
        label: "Lição 5: Verbos: Aoristo e Presente",
      },
      {
        id: "licao-6-pronomes-frases",
        label: "Lição 6: Pronomes e Frases Completas",
      },
    ],
    sections: [
      {
        id: "u4-classes-verbais",
        title: "As Três Classes de Verbos",
        summary:
          "Todo verbo em Quenya pertence a um de três grupos morfológicos conforme a terminação de seu radical:",
        points: [
          "Verbos Primitivos (Consonantais): terminam em consoante (ex.: kar- 'fazer', mat- 'comer', tir- 'olhar').",
          "Verbos em -A (Derivados): terminam em -a (ex.: lanta- 'cair', kirya- 'navegar', tulta- 'convocar').",
          "Verbos em -U: terminam em -u (ex.: turu- 'governar', hlapu- 'fluir ao vento').",
          "Concordância de número: quando o sujeito está no plural (sem sufixo pronominal no verbo), o verbo recebe -r.",
        ],
      },
      {
        id: "u4-aoristo-presente",
        title: "Aoristo vs. Presente Contínuo",
        summary:
          "O Quenya distingue ações habituais/gerais (Aoristo) de ações em andamento agora (Presente Contínuo).",
        points: [
          "Aoristo (verdades gerais / hábito): primitivos recebem -e (pl. -ir; vira -i- antes de sufixos pronominais, ex.: matinye). Verbos em -A e -U usam o próprio radical (pl. -r).",
          "Presente Contínuo (acontecendo agora): primitivos alongam a vogal do radical + -a (pl. -ar), ex.: mat- → máta. Verbos em -A trocam -a por -ea (lanta → lantea). Verbos em -U recebem -a (turu → turua).",
        ],
        examples: [
          { quenya: "I elda mate.", pt: "O elfo come (em geral)." },
          { quenya: "I elda máta.", pt: "O elfo está comendo (agora)." },
        ],
      },
      {
        id: "u4-pronomes",
        title: "Pronomes Independentes e Sufixos Pronominais",
        summary:
          "Sujeitos pronominais são anexados ao final do verbo como sufixos. Os pronomes independentes servem apenas como objetos ou com a cópula.",
        points: [
          "Independentes: ni (eu/me), tye (tu), lye (você polido), se (ele/ela), sa (isso), me (nós excl.), ve (nós incl.), le (vocês), te (eles).",
          "Sufixos verbais de sujeito: -nye/-n (eu), -lye/-l (você pol.), -tye/-t (tu fam.), -s/-se/-sse (ele/ela), -lve (nós incl.), -lme (nós excl.), -lde (vocês), -nte/-lte (eles).",
          "Sufixos possessivos nos substantivos: -nya (meu), -lya (seu), -tya (teu), -rya/-ya (dele/dela), -lva (nosso incl.), -lma (nosso excl.), -lda (de vocês), -nta (deles).",
          "Sufixo de objeto direto acoplado após sufixo de sujeito longo: -s (sg) e -t (pl). Ex.: tirinye-s ('eu o observo').",
        ],
      },
      {
        id: "u4-negacao-perguntas-imperativo",
        title: "Negação, Perguntas e Imperativo",
        summary:
          "Elementos essenciais para construir frases completas, pedidos e interrogações.",
        points: [
          "Negação factual ('não'): verbo negativo lá- / lá / la (ex.: Lá matinye, 'Eu não como').",
          "Recusa / Imperativo negativo ('não quero / não faça!'): vá- / vá / ava (ex.: Áva kare!, 'Não faça!').",
          "Perguntas Sim/Não: entonação ou partícula inicial ma (ex.: Ma tirilye?, 'Você vê?').",
          "Imperativo: partícula á + aoristo (Á kare!, 'Faça!'), aoristo puro, ou sufixo -á; com pronomes: áni ('faça-me'), áse, ánin.",
          "Concordância ('sim'): ná / náto para fatos; aþa- / þá para pedidos.",
        ],
      },
    ],
  },
  {
    id: "unidade-5",
    unitNumber: 5,
    badge: "Unidade 5",
    title: "Adjetivos e Casos Espaciais",
    subtitle:
      "Concordância e comparação de adjetivos, Locativo (-sse), Ablativo (-llo), Instrumental (-nen) e preposições de espaço/tempo.",
    lessons: [
      { id: "licao-7-adjetivos", label: "Lição 7: Adjetivos e Concordância" },
      {
        id: "licao-8-casos-espaciais",
        label: "Lição 8: Casos Espaciais: Locativo e Ablativo",
      },
    ],
    sections: [
      {
        id: "u5-adjetivos",
        title: "Adjetivos: Posição, Concordância e Comparação",
        summary:
          "Os adjetivos concordam em número com o substantivo e mudam de posição conforme sua função.",
        points: [
          "Posição: precedem o substantivo como atributo (vanya elda, 'belo elfo'); seguem o substantivo como predicado (i elda ná vanya).",
          "Plural dos adjetivos: terminados em -a mudam para -e (vanya → vanye); terminados em -e ou consoante mudam para -i (morne → morni).",
          "Comparativo: adjetivo + lá ('além de, mais que'), ex.: túra lá i alda ('maior que a árvore').",
          "Intensivo / Superlativo: prefixo an- / ana- (am- antes de b, p, m), ex.: ancalima ('brilhantíssimo'). Combinado com genitivo ou partitivo forma o superlativo relativo.",
        ],
      },
      {
        id: "u5-casos-espaciais",
        title: "Locativo (-sse), Ablativo (-llo) e Instrumental (-nen)",
        summary:
          "Os três casos principais para indicar localização estática, origem de movimento e meio/instrumento.",
        points: [
          "Locativo (-sse sg / -ssen pl; -esse após consoante; -de opcional após l/n): 'em, dentro de, sobre' (ex.: Imladrisse, 'em Valfenda'). Locativo curto temporal: -s (aurës, 'no dia').",
          "Ablativo (-llo sg / -llon pl): 'de, desde, para fora de' (ex.: Valinorello, 'de Valinor').",
          "Instrumental (-nen sg / -inen pl): 'com, por meio de' (ex.: macilnen, 'com uma espada'). Para companhia ('junto com'), usa-se as / ó.",
        ],
      },
      {
        id: "u5-preposicoes",
        title: "Preposições e Inversão Espaço/Tempo",
        summary:
          "Preposições complementam os casos, e a noção de frente/trás no tempo funciona de modo inverso ao português:",
        points: [
          "or ('sobre, acima de'), ara ('ao lado de'), et ('para fora de' + ablativo), nu ('sob'), ú ('sem' + genitivo).",
          "Inversão espaço/tempo: nó significa 'antes' no tempo, mas 'atrás' no espaço; epe / apa significa 'depois' no tempo, mas 'à frente' no espaço.",
        ],
      },
    ],
  },
  {
    id: "unidade-6",
    unitNumber: 6,
    badge: "Unidade 6",
    title: "Tempos do Passado e do Futuro",
    subtitle:
      "Formação do Passado Simples, Imperfeito, Perfeito, Mais-que-Perfeito, Futuro (-uva) e Futuro do Pretérito.",
    lessons: [
      { id: "licao-9-passado", label: "Lição 9: Verbos no Passado" },
      { id: "licao-10-futuro", label: "Lição 10: Verbos no Futuro (-uva)" },
    ],
    sections: [
      {
        id: "u6-passado",
        title: "Passado Simples, Imperfeito e Perfeito",
        summary:
          "O passado em Quenya possui formas fracas (regulares), metátese nasal e formas perfeitas com prefixo aumentativo.",
        points: [
          "Passado Simples Fraco: sufixo -ne (-le após tema em -l). Em temas com -nt, -nk, -mb, -mp, -ns, ocorre metátese nasal (ex.: hat- → hante; nak- → nanke).",
          "Passado Forte: alguns verbos primitivos alteram ou alongam o radical.",
          "Imperfeito Passado: adiciona -ne ao presente contínuo (ex.: mátane, 'estava comendo'). Consuetudinal ('costumava'): -lya-ne.",
          "Presente Perfeito: prefixo aumentativo (cópia da vogal do radical) + radical alongado + -ie (ex.: mat- → amátie, 'comeu / tem comido').",
          "Mais-que-Perfeito: terminação -iélane (ex.: amátiélane).",
          "Cópula no passado: náne / né; no perfeito: anaie.",
        ],
      },
      {
        id: "u6-futuro",
        title: "Futuro (-uva) e Variações",
        summary:
          "O futuro é um dos tempos mais regulares do Quenya, marcado pelo sufixo -uva (plural -uvar).",
        points: [
          "Futuro Simples: -uva (pl. -uvar). Verbos causativos em -ta mantêm o a (tultauva); verbos em -u alongam para ú (kelúva). Cópula: nauva / nauvar.",
          "Futuro Contínuo (Imperfeito): -iluva / -ainuva.",
          "Futuro Perfeito: -iéva (ex.: amátiéva).",
          "Futuro do Pretérito (Past Future): -uváne (e perfeito -iévane).",
        ],
        examples: [
          { quenya: "Matuvan.", pt: "Eu comerei." },
          { quenya: "Nai hiruvalye Valimar!", pt: "Que você encontre Valimar!" },
        ],
      },
    ],
  },
  {
    id: "unidade-7",
    unitNumber: 7,
    badge: "Unidade 7",
    title: "Casos Complementares e Preposições",
    subtitle:
      "Dativo (-n/-en), Possessivo (-va/-wa), Instrumental (-nen/-enen) e preposições espaciais.",
    lessons: [
      {
        id: "licao-11-dativo-possessivo",
        label: "Lição 11: Dativo e Possessivo (-n / -va)",
      },
      {
        id: "licao-12-instrumental-preposicoes",
        label: "Lição 12: Instrumental e Preposições (-nen)",
      },
    ],
    sections: [
      {
        id: "u7-dativo-possessivo",
        title: "Dativo (-n/-en) e Possessivo (-va/-wa)",
        summary:
          "Completam o sistema de posse e destinatário iniciado pelo Genitivo (-o).",
        points: [
          "Dativo: -n após vogal (meldon, 'para o amigo') e -en após consoante (ataren, 'para o pai').",
          "Possessivo / Adjetival: -va após vogal (aldava, 'pertencente à árvore') e -wa após consoante (aranwa).",
        ],
        examples: [
          { quenya: "i meldon", pt: "para o amigo" },
          { quenya: "i heruva parma", pt: "o livro pertencente ao senhor" },
        ],
      },
      {
        id: "u7-instrumental-preposicoes",
        title: "Instrumental (-nen) e Preposições",
        summary:
          "O instrumental indica meio/ferramenta; preposições situam objetos no espaço ou indicam companhia.",
        points: [
          "Instrumental: -nen após vogal (cirmanen, 'com a faca') e -enen após consoante (macilenen, 'com a espada').",
          "Preposições: or (acima de), nu (sob), ara (ao lado de), et (para fora de + ablativo), as (com, companhia), ú (sem + genitivo).",
        ],
        examples: [
          { quenya: "nu i alda", pt: "sob a árvore" },
          { quenya: "et i coallo", pt: "para fora da casa" },
        ],
      },
    ],
  },
  {
    id: "unidade-8",
    unitNumber: 8,
    badge: "Unidade 8",
    title: "Dual, Partitivo, Numerais e Comparação",
    subtitle:
      "Formas de número avançadas (dual e partitivo), contagem 1–10 e comparação com lá / an-.",
    lessons: [
      {
        id: "licao-13-dual-partitivo",
        label: "Lição 13: Dual e Plural Partitivo (-u / -t / -li)",
      },
      {
        id: "licao-14-numerais-comparacao",
        label: "Lição 14: Numerais e Comparação (lá / an-)",
      },
    ],
    sections: [
      {
        id: "u8-dual-partitivo",
        title: "Dual (-u/-t) e Plural Partitivo (-li/-eli)",
        summary:
          "Além de singular e plural, o Quenya marca pares exatos (dual) e grupos indefinidos (partitivo).",
        points: [
          "Dual natural (-u): pares em consoante como hen (tema hend-) → hendu ('o par de olhos').",
          "Dual geral (-t/-et): dois itens quaisquer, ex.: ciryat ('dois navios'), mát ('o par de mãos').",
          "Partitivo (-li após vogal, -eli após consoante): indica 'alguns / um grupo de', ex.: aldali, eleneli.",
        ],
      },
      {
        id: "u8-numerais-comparacao",
        title: "Numerais e Comparativos",
        summary:
          "Contagem de 1 a 10, ordinais básicos e formação de comparativos e intensivos.",
        points: [
          "Cardinais: 1 min, 2 atta, 3 neldë, 4 canta, 5 lempë, 6 enquë, 7 otso, 8 tolto, 9 nertë, 10 quain.",
          "Ordinais: 1º minya, 2º attëa / tatya, 3º neldëa, 4º cantëa.",
          "Comparativo: lá ('além de, mais que'), ex.: túra lá i alda. Intensivo: prefixo an-/ana-, ex.: ancalima.",
        ],
      },
    ],
  },
  {
    id: "unidade-9",
    unitNumber: 9,
    badge: "Unidade 9",
    title: "Negação, Perguntas, Imperativo e Possessivos",
    subtitle:
      "Frases negativas, interrogativas, ordens e sufixos possessivos/verbais plurais.",
    lessons: [
      {
        id: "licao-15-negacao-perguntas-imperativo",
        label: "Lição 15: Negação, Perguntas e Imperativo",
      },
      {
        id: "licao-16-possessivos-pronomes-plurais",
        label: "Lição 16: Possessivos e Pronomes Plurais",
      },
    ],
    sections: [
      {
        id: "u9-negacao-perguntas-imperativo",
        title: "Negação (lá/vá), Perguntas e Imperativo (á/áva)",
        summary:
          "Estruturas essenciais para interação real em Neo-Quenya.",
        points: [
          "Negação factual: lá ('não'). Proibição / imperativo negativo: áva + aoristo (áva matë!, 'não coma!').",
          "Perguntas sim/não começam com ma (Ma cénal i elen?). Interrogativos: man (quem), mana (o quê), massë (onde), manen (como).",
          "Imperativo afirmativo: á + aoristo (á tulë!, 'venha!').",
        ],
      },
      {
        id: "u9-possessivos-plurais",
        title: "Sufixos Possessivos e Sujeitos Verbais Plurais",
        summary:
          "Anexe a posse diretamente ao substantivo e conjugue verbos no plural.",
        points: [
          "Possessivos nos substantivos: -nya (meu), -lya (seu), -rya (dele/dela), -lma (nosso excl.), -nta (deles).",
          "Sujeitos verbais plurais: -lvë (nós incl.), -lmë (nós excl.), -ldë (vocês), -ntë (eles).",
        ],
        examples: [
          { quenya: "coanya / parmalya", pt: "minha casa / seu livro" },
          { quenya: "cénalmë i elen", pt: "nós (excl.) estamos vendo a estrela" },
        ],
      },
    ],
  },
  {
    id: "unidade-10",
    unitNumber: 10,
    badge: "Unidade 10",
    title: "Perfeito, Verbos em -U e Modos",
    subtitle:
      "Tempo perfeito (utúlië, acárië), verbos em -u (turu-, hlapu-), optativo (nai) e condicionais (qui/laqui).",
    lessons: [
      {
        id: "licao-17-perfeito-verbos-u",
        label: "Lição 17: Perfeito e Verbos em -U",
      },
      {
        id: "licao-18-optativo-condicional",
        label: "Lição 18: Optativo e Condicionais",
      },
    ],
    sections: [
      {
        id: "u10-perfeito-u",
        title: "Tempo Perfeito e Conjugação em -U",
        summary:
          "O perfeito descreve ação concluída com resultado presente; verbos em -u seguem paradigma próprio.",
        points: [
          "Perfeito: prefixo com a 1ª vogal do radical + vogal alongada + -ië (-e antes de sufixo), ex.: tul- → utúlië / utúlien.",
          "Verbos em -u (turu-, hlapu-): aoristo turu, presente turua, passado turunë, futuro turúva, perfeito utúrië.",
        ],
        examples: [
          { quenya: "acárien i parma", pt: "eu fiz / tenho feito o livro" },
          { quenya: "turúva i nórë", pt: "ele dominará a terra" },
        ],
      },
      {
        id: "u10-optativo-condicional",
        title: "Optativo (nai) e Condicionais (qui / laqui)",
        summary:
          "Expresse desejos, possibilidades e condições.",
        points: [
          "Optativo: nai + verbo no futuro ('possa acontecer que...'). Ex.: Nai hiruvalyë Valimar!.",
          "Condicionais: qui ('se'), laqui ('a menos que'), cé ('talvez / caso').",
        ],
      },
    ],
  },
  {
    id: "unidade-11",
    unitNumber: 11,
    badge: "Unidade 11",
    title: "Orações Complexas, Advérbios e Auxiliares",
    subtitle:
      "Demonstrativos (sina/tana/enta), relativos (ya/yassë), conjunções, advérbios e verbos auxiliares.",
    lessons: [
      {
        id: "licao-19-demonstrativos-relativos-conjuncoes",
        label: "Lição 19: Demonstrativos, Relativos e Conjunções",
      },
      {
        id: "licao-20-adverbios-auxiliares",
        label: "Lição 20: Advérbios e Verbos Auxiliares",
      },
    ],
    sections: [
      {
        id: "u11-demonstrativos-relativos",
        title: "Demonstrativos, Relativos e Conjunções",
        summary:
          "Conecte orações subordinadas e aponte objetos em três graus de distância.",
        points: [
          "Demonstrativos: sina (este), tana (esse/aquele), enta (aquele lá / outro).",
          "Relativos: ya (que / o qual) e sua forma locativa yassë (onde / no qual).",
          "Conjunções: ar (e), an (pois / porque), yá (quando — diferente de ya).",
        ],
        examples: [
          { quenya: "sina coa yassë cénan", pt: "esta casa onde eu vejo" },
          { quenya: "Anar ar Isil", pt: "o Sol e a Lua" },
        ],
      },
      {
        id: "u11-adverbios-auxiliares",
        title: "Advérbios Temporais e Auxiliares",
        summary:
          "Situe ações no tempo e expresse capacidade, saber, desejo ou permissão.",
        points: [
          "Advérbios: sí (agora), oialë (para sempre), andavë (por muito tempo).",
          "Auxiliares: pol- (poder físico), ista- (saber fazer), mer- (desejar/querer), lerta- (ter permissão).",
        ],
        examples: [
          { quenya: "polin tulë", pt: "eu posso vir" },
          { quenya: "sí cénan i elen", pt: "agora vejo a estrela" },
        ],
      },
    ],
  },
  {
    id: "unidade-12",
    unitNumber: 12,
    badge: "Unidade 12",
    title: "Particípios, Gerúndio, Derivação e Leitura Clássica",
    subtitle:
      "Particípios ativos/passivos, gerúndios, afixos produtivos e versos célebres de Tolkien.",
    lessons: [
      {
        id: "licao-21-participios-gerundios",
        label: "Lição 21: Particípios e Gerúndios",
      },
      {
        id: "licao-22-derivacao-frases-classicas",
        label: "Lição 22: Derivação e Frases Clássicas",
      },
    ],
    sections: [
      {
        id: "u12-participios-gerundio",
        title: "Particípios (-ila / -la / -ina) e Gerúndio (-ië / -rë / -yë)",
        summary:
          "Transforme verbos em adjetivos e substantivos de ação.",
        points: [
          "Particípio Ativo: primários (radical alongado + -ila, ex.: mátila), -a (+ -ila, ex.: kiryaila), -u (+ -la, ex.: turula).",
          "Particípio Passivo: -ina (matina, cenina, turuina).",
          "Gerúndio: -ië (primários: matië), -rë (-a: lindarë), -yë (-u: turuyë).",
        ],
      },
      {
        id: "u12-derivacao-classicas",
        title: "Afixos Derivacionais e Frases Clássicas",
        summary:
          "Amplie seu vocabulário com prefixos/sufixos e leia expressões reais da Terra-média.",
        points: [
          "Afixos: -ima ('-ável/-ível', cénima, melima), -inqua ('cheio de', alcarinqua), ú- (negação, úcalima), -indo (agente, carindo), -nwa (perfectivo, vanwa).",
          "Frases clássicas: Aurë entuluva! ('O dia virá novamente!'), Utúlie'n aurë! ('O dia chegou!').",
        ],
      },
    ],
  },
  {
    id: "avancado-tabelas",
    unitNumber: null,
    badge: "Referência Avançada",
    title: "Modos, Particípios, Afixos e Tabelas Completas",
    subtitle:
      "Tópicos avançados do Atanquesta e quadros completos de declinação, conjugação e pronomes para consulta rápida.",
    lessons: [],
    sections: [
      {
        id: "av-numerais",
        title: "Numerais e Frações",
        summary: "Cardinais, ordinais e frações em Neo-Quenya:",
        points: [
          "Cardinais (1–10): 1 min, 2 atta, 3 nelde, 4 kanta, 5 lempe, 6 enque, 7 otso, 8 toldo, 9 nerte, 10 quain / kean.",
          "Ordinais: 1º minya, 2º attea / tatya, 3º neldea, 4º kantea (geralmente formados com -ea).",
          "Frações: sufixo -sta / -ta (ex.: neldesta, 'um terço').",
        ],
      },
      {
        id: "av-modos-participios",
        title: "Optativo, Condicionais, Infinitivos, Gerúndios e Particípios",
        summary:
          "Estruturas para expressar desejos, hipóteses e formas nominais do verbo.",
        points: [
          "Optativo (desejo): nai + futuro ('possa acontecer que...') ou na + futuro/adjetivo.",
          "Condicionais e incerteza: qui ('se'), ké ('talvez/caso'), kénai, kenasta, kéla / quila, ai / aike, laqui ('a menos que').",
          "Infinitivo Geral: tema/aoristo; Infinitivo Particular (com objeto/sujeito): -ita.",
          "Gerúndio: -ie (primitivos e -ta), -re (-ya/-a), -ye (-u).",
          "Particípios: Ativo -ila (com radical alongado; -la em -u); Passivo -ina; Passivo Imperfeito -aina; Perfeito Ativo/Passivo -iéla / -iéna; Perfectivo -nwa / -nwe; Futuro -uvaila / -uvaina; Adverbial an(a)- + radical alongado + -ie.",
        ],
      },
      {
        id: "av-pronomes-verbos-afixos",
        title: "Pronomes Avançados, Verbos Especiais e Afixos",
        summary:
          "Pronomes enfáticos, reflexivos, relativos, verbos impessoais/auxiliares e formação de palavras.",
        points: [
          "Enfáticos: inye, elye, isse, elve, elme, ilke, inte. Reflexivos: imni, imle, intye, inse, insa, inwe, imme, inde, inte.",
          "Demonstrativos: sina/sine (este), tana/tane (esse/aquele), enta/ente (aquele lá). Relativos: ya/ye/i (declinável: yasse, yan, yalle, yello, yenna, yeo); ha ('o que/o qual'); sa ('que' conjunção).",
          "Verbos impessoais: kelya- (chover), niku- (nevar), nem- (parecer), óla- (sonhar), mauya- (ser preciso), or- (impelir), ek- (haver).",
          "Auxiliares: pol- (poder físico), ista- (saber fazer), lerta- (ter permissão), mer- (querer).",
          "Afixos nominais/adjetivais: negativos la-/al-/ú-/il-; abstratos -sse/-ie/-sta/-nde; agentes -indo/-r(o)/-mo; adjetivais -ea, -inqua, -enka/-lóra ('sem'), -(l)ima ('-ável'), -ula; causativo -ta.",
        ],
      },
      {
        id: "av-tabela-substantivos",
        title: "Tabela Completa de Declinação Nominal",
        summary:
          "Modelos padrão para substantivos em -a (alda, árvore), -e (lasse, folha) e consoante (maitar, poeta/artesão).",
        tables: [
          {
            headers: [
              "Caso",
              "alda (sg / pl / dual)",
              "lasse (sg / pl / dual)",
              "maitar (sg / pl / dual)",
            ],
            rows: [
              [
                "Nominativo",
                "alda / aldar / aldat",
                "lasse / lassi / lasset",
                "maitar / maitari / maitat",
              ],
              [
                "Genitivo",
                "aldao / aldaon / aldato",
                "lasseo / lasseon / lasseto",
                "maitaro / maitaron / maitarto",
              ],
              [
                "Possessivo",
                "aldava / aldaiva / aldahta",
                "lasseva / lassiva / lassehta",
                "maitarwa / maitariva / maitarhta",
              ],
              [
                "Dativo",
                "aldan / aldain / aldant",
                "lassen / lassin / lassent",
                "maitaren / maitarin / maitarent",
              ],
              [
                "Alativo",
                "aldanna / aldannar / aldanta",
                "lassenna / lassennar / lassenta",
                "maitarenna / maitarinnar / maitarenta",
              ],
              [
                "Locativo",
                "aldasse / aldassen / aldatse",
                "lassesse / lassessen / lassetse",
                "maitaresse / maitarissen / maitartse",
              ],
              [
                "Ablativo",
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
        title: "Tabela Completa de Conjugação Verbal",
        summary:
          "Paradigmas para mat- (primitivo, comer), kirya- (-a, navegar) e turu- (-u, governar), com plural entre parênteses.",
        tables: [
          {
            headers: ["Tempo / Forma", "mat- (Primitivo)", "kirya- (-A)", "turu- (-U)"],
            rows: [
              ["Aoristo", "mate (matir)", "kirya (kiryar)", "turu (turur)"],
              ["Presente Contínuo", "máta (mátar)", "kiryea (kiryear)", "turua (turuar)"],
              ["Passado Simples", "mante (manter)", "kiryane (kiryaner)", "turune (turuner)"],
              ["Imperfeito Passado", "mátane (mátaner)", "kiryeane (kiryeaner)", "turuane (turuaner)"],
              ["Presente Perfeito", "amátie (amátier)", "akiryie (akiryier)", "utúrie (utúrier)"],
              ["Mais-que-Perfeito", "amátiélane", "akiryiélane", "utúriélane"],
              ["Futuro", "matuva (matuvar)", "kiryuva (kiryuvar)", "turúva (turúvar)"],
              ["Futuro Contínuo", "matiluva", "kiryainuva", "turuiluva"],
              ["Futuro Perfeito", "amátiéva", "akiryiéva", "utúriéva"],
              ["Futuro do Pretérito", "matuváne", "kiryuváne", "turúváne"],
              ["Infinitivo", "mate / matita", "kirya / kiryaita", "turu / turuita"],
              ["Gerúndio", "matie", "kiryare", "turuye"],
              ["Particípio Ativo", "mátila", "kiryaila", "turula"],
              ["Particípio Passivo", "matina", "kiryaina", "turuina"],
            ],
          },
        ],
      },
      {
        id: "av-tabela-pronomes",
        title: "Tabela Geral de Pronomes",
        summary: "Visão consolidada de todas as séries pronominais por pessoa:",
        tables: [
          {
            headers: [
              "Pessoa",
              "Independente",
              "Sufixo Verbal",
              "Possessivo",
              "Enfático",
              "Reflexivo",
            ],
            rows: [
              ["1ª sg", "ni", "-nye / -n", "-nya", "inye", "imni"],
              ["2ª sg (pol.)", "lye", "-lye / -l", "-lya", "elye", "imle"],
              ["2ª sg (fam.)", "tye", "-tye / -t", "-tya", "—", "intye"],
              ["3ª sg (anim.)", "se", "-s / -se / -sse", "-rya / -ya", "isse", "inse"],
              ["3ª sg (inan.)", "sa", "-s / -sa", "-rya / -ya", "—", "insa"],
              ["1ª pl (incl.)", "ve", "-lve", "-lva", "elve", "inwe"],
              ["1ª pl (excl.)", "me", "-lme", "-lma", "elme", "imme"],
              ["2ª pl", "le", "-lde", "-lda", "ilke", "inde"],
              ["3ª pl", "te", "-nte / -lte", "-nta", "inte", "inte"],
            ],
          },
        ],
      },
    ],
  },
];
