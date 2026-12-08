# Plano de Implementação em Sprints — Aplicativo de Curso de Neo-Quenya

> Documento de planejamento inicial para criação de um aplicativo de ensino de **Neo-Quenya** no estilo Duolingo, com **dicionário** e **busca de palavras** integrados, utilizando a base de dados do **Eldamo** (`eldamo-data.xml`) e referência pedagógica baseada em `atanquesta-pr.pdf`.

---

## 1. Visão Geral do Produto

- **Objetivo:** Ensinar Neo-Quenya de forma progressiva, interativa e gamificada (lições curtas, exercícios variados, revisão espaçada, XP e ofensiva/streak), com consulta imediata ao dicionário dentro e fora das lições.
- **Público-alvo:** Estudantes iniciantes e intermediários de Neo-Quenya (em português, com suporte futuro a inglês).
- **Fontes de Dados e Referência:**
  - **Base lexical e etimológica:** `eldamo-data.xml` (Eldamo — Paul Strack, licença **CC BY 4.0**).
  - **Referência pedagógica/estrutural:** `documentos/atanquesta-pr.pdf` (usado como referência para sequência didática, sem reprodução literal sem verificação de licença).

---

## 2. Arquitetura e Stack Recomendada

- **Frontend / App:** Multiplataforma *offline-first* (ex.: React Native / Expo ou Flutter) ou Web App responsivo (Next.js / React + PWA) caso o foco inicial seja entrega rápida no navegador e celular.
- **Banco de Dados Local:** SQLite com índice **FTS5** (Full-Text Search) — ou JSON indexado em memória para protótipo web — gerado a partir do `eldamo-data.xml`.
- **Pipeline de Dados (ETL):** Script em Python ou Node.js para:
  1. Ler `eldamo-data.xml`.
  2. Filtrar entradas relevantes para Quenya Clássico (`Q.`) e Neo-Quenya (`ᴺQ.`), preservando marcações de neologismos (`*`), avisos (`⚠️`) e referências.
  3. Gerar o banco local (`dictionary.sqlite` ou `lexicon.json`) versionado no projeto.
- **Currículo Declarativo:** Unidades, lições e exercícios descritos em arquivos **JSON/YAML** versionados, vinculando cada palavra dos exercícios ao seu ID no dicionário do Eldamo.

---

## 3. Plano de Implementação em Sprints

> Sugestão de cadência: **6 Sprints de 1 a 2 semanas** cada (ajustável conforme disponibilidade da equipe).

### Sprint 0 — Fundação, ETL do Eldamo e Mapeamento do Currículo
**Objetivo:** Preparar a base técnica, o banco lexical e a estrutura pedagógica antes da UI.
- [ ] Inicializar repositório e estrutura do projeto (app + pasta `scripts/` para ETL + pasta `curriculum/`).
- [ ] Criar script de ingestão do `eldamo-data.xml` extraindo:
  - Termo em Quenya/Neo-Quenya, classe gramatical, glosa/tradução, nível de confiabilidade (atestada vs. `ᴺQ.` vs. reconstruída `*`), alertas (`⚠️`) e raízes/etimologia.
- [ ] Definir o schema do banco local (tabelas de palavras, glosas, raízes, referências e índice de busca FTS5).
- [ ] Mapear a progressão das primeiras unidades do curso usando `atanquesta-pr.pdf` como guia temático.
- [ ] Criar tela/seção de **Créditos e Licenças** (incluindo atribuição obrigatória **CC BY 4.0** a Paul Strack / Eldamo).
- **Critério de Pronto:** Banco lexical gerado com sucesso e validado com buscas de teste via CLI/script.

### Sprint 1 — Dicionário e Busca Integrada
**Objetivo:** Entregar um dicionário funcional e rápido, que será o coração de consulta do app.
- [ ] Implementar tela de **Dicionário & Busca** com pesquisa instantânea (por termo em Quenya ou tradução em português/inglês, ignorando acentos/diacríticos na busca).
- [ ] Adicionar filtros essenciais:
  - Todas as palavras / Apenas atestadas por Tolkien (`Q.`) / Neo-Quenya (`ᴺQ.`).
  - Classe gramatical (substantivo, verbo, adjetivo, pronome, partícula).
- [ ] Implementar **Card de Detalhes da Palavra**:
  - Significados, classe gramatical, forma radical/flexões principais, etimologia/raiz, citações e badge visual para neologismos (`ᴺQ.`) ou alertas (`⚠️`).
- [ ] Implementar **Favoritos / Palavras Salvas** localmente.
- **Critério de Pronto:** Usuário consegue buscar, filtrar, abrir detalhes completos e salvar palavras mesmo offline.

### Sprint 2 — Motor de Lições Interativas
**Objetivo:** Construir o *core* estilo Duolingo capaz de rodar qualquer lição definida em JSON/YAML.
- [ ] Definir formato declarativo de lição e tipos de exercício:
  1. **Múltipla escolha** (Quenya → PT e PT → Quenya).
  2. **Montar frase com blocos** (banco de palavras clicáveis).
  3. **Pareamento de pares** (ligar palavra ao significado).
  4. **Tradução digitada** (com tolerância para diacríticos opcionais, ex.: `ë`/`é`).
- [ ] Implementar barra de progresso da lição, feedback imediato (acerto/erro com explicação gramatical curta) e tela de conclusão.
- [ ] **Integração com o Dicionário:** Tocar em qualquer palavra durante a lição ou no feedback abre um *bottom sheet* / modal rápido com a entrada do dicionário.
- **Critério de Pronto:** Uma lição de teste completa (8–12 exercícios) roda do início ao fim com consulta integrada ao dicionário.

### Sprint 3 — Trilha de Aprendizado e Primeiras Unidades
**Objetivo:** Dar forma à jornada de aprendizado com conteúdo real e notas gramaticais.
- [ ] Construir a **Trilha de Unidades** (mapa visual vertical com nós de lições, estados: bloqueado, disponível, concluído).
- [ ] Produzir o conteúdo inicial (ex.: **Unidades 1 a 4**):
  - **Unidade 1:** Ortografia, pronúncia e saudações básicas.
  - **Unidade 2:** Substantivos, artigo definido (`i`) e plurais.
  - **Unidade 3:** Casos nominais básicos (nominativo, genitivo, alativo/locativo).
  - **Unidade 4:** Verbos no aoristo e presente, pronomes básicos.
- [ ] Adicionar **Notas Gramaticais ("Dicas da Unidade")** acessíveis antes de iniciar cada unidade.
- **Critério de Pronto:** Usuário percorre 4 unidades completas com desbloqueio progressivo e notas gramaticais.

### Sprint 4 — Gamificação e Revisão Espaçada (SRS)
**Objetivo:** Aumentar retenção e engajamento diário.
- [ ] Implementar sistema de **XP**, **Ofensiva (Streak diário)** e **Meta Diária** persistidos localmente.
- [ ] Implementar **Revisão Inteligente (SRS)**:
  - Registrar palavras erradas ou difíceis nas lições.
  - Gerar sessões de revisão priorizando itens com maior chance de esquecimento.
- [ ] Criar modo **"Prática Rápida / Treino de Vocabulário"** conectado às palavras já desbloqueadas e aos favoritos do dicionário.
- **Critério de Pronto:** Erros em lições alimentam a fila de revisão e o progresso diário (XP/streak) é atualizado corretamente.

### Sprint 5 — Offline-First, Polimento, Tengwar (Opcional) e Beta
**Objetivo:** Preparar o app para uso real e distribuição inicial.
- [ ] Garantir funcionamento **100% offline** (conteúdo, progresso e dicionário locais).
- [ ] (Opcional) Suporte visual opcional a **Tengwar** nos cards do dicionário/lições usando fonte compatível.
- [ ] Testes automatizados (ETL do XML, motor de validação de respostas, busca FTS5) e testes de usabilidade em dispositivos reais.
- [ ] Revisão de acessibilidade, performance da busca e empacotamento para **Beta Fechado**.
- **Critério de Pronto:** Build beta estável, testada e pronta para feedback de usuários.

---

## 4. Direitos Autorais: Uso de Neo-Quenya em Livros, Poesias e no Aplicativo

> **Aviso:** Este resumo tem caráter informativo e não substitui aconselhamento jurídico profissional.

### 4.1. Posição Oficial do Tolkien Estate
- O **Tolkien Estate** declara em suas diretrizes oficiais que as línguas inventadas por J.R.R. Tolkien (como Quenya e Sindarin) e seus sistemas de escrita (como Tengwar) são tratados como protegidos por direitos autorais.
- **Uso privado permitido:** Estudos pessoais, anotações privadas, aprendizado da gramática e uso recreativo privado (inclusive tatuagens) são permitidos.
- **Publicação / uso comercial:** O Estate proíbe a reprodução pública, comercial ou mesmo em atividades coletivas sem autorização expressa.

### 4.2. Zona Cinzenta Jurídica (Línguas Construídas vs. Obras Literárias)
- Pela teoria geral do direito autoral, ideias puras, palavras isoladas e regras gramaticais abstratas em si dificilmente são monopolizáveis como "obra". Contudo, **não existe precedente judicial definitivo** testando o Quenya isoladamente.
- Como o vocabulário e os poemas em Quenya foram publicados dentro de obras literárias protegidas (*O Senhor dos Anéis*, *O Silmarillion*, *The History of Middle-earth*, etc.), o Tolkien Estate trata o corpus da língua como parte integrante ou derivada dessas obras protegidas e atua ativamente na defesa desses direitos.

### 4.3. Uso em Livros e Poesias
- **Poemas originais de Tolkien (ex.: *Namárië*):** São obras literárias protegidas por direito autoral. Reproduzi-los, publicá-los ou musicá-los para lançamento público sem licença configura violação de direitos autorais.
- **Livros ou poesias autorais escritos em Neo-Quenya:**
  - **Projetos não comerciais / acadêmicos / de fãs:** Historicamente, o Tolkien Estate tem tolerado dicionários online, análises linguísticas e estudos sem fins lucrativos (como *Ardalambion*, *Parma Eldalamberon*, *Vinyar Tengwar*, *Eldamo*).
  - **Publicação comercial (livros, e-books pagos, músicas comerciais):** Há **risco jurídico relevante** de notificação ou ação do Tolkien Estate — especialmente se o livro usar vocabulário atestado de Tolkien, referências à Terra-média ou estética associada ao legendário. Para publicação comercial, a recomendação segura é obter autorização formal do Estate ou não utilizar a língua/cenário protegido.

### 4.4. Cuidados Específicos para este Aplicativo
1. **Eldamo (`eldamo-data.xml`):** O modelo de dados e textos compilados por Paul Strack são disponibilizados sob licença **CC BY 4.0**, exigindo **atribuição clara** ao autor dentro do app e na documentação.
2. **Material didático de terceiros (`atanquesta-pr.pdf`):** Não copiar textos, explicações ou exercícios literalmente sem verificar a licença específica do autor do PDF; crie explicações, frases e exercícios originais.
3. **Modelo do aplicativo:** Manter o projeto com caráter **educacional e sem fins lucrativos** reduz significativamente o risco frente às práticas históricas do Tolkien Estate; caso haja qualquer plano de monetização futura, recomenda-se consulta jurídica especializada e/ou licenciamento.
