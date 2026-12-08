# Neo-Quenya — Curso Interativo e Dicionário

Aplicativo web em português (estilo Duolingo) para aprendizado de **Neo-Quenya**, com **dicionário e busca de palavras integrados** baseados no **Eldamo** (`eldamo-data.xml`).

Projeto estruturado com **Next.js (App Router) + TypeScript + Tailwind CSS**, pronto para deploy na **Vercel**.

---

## Status Atual: v1.0 Beta (Todas as 5 Sprints Concluídas)

### Sprint 1 — Dicionário e Busca Integrada
- Pipeline ETL (`scripts/build_lexicon.py`) que extrai verbetes de Quenya (`Q.`) e Neo-Quenya (`ᴺQ.`) do `eldamo-data.xml`.
- Interface 100% em português (`pt-BR`) com busca sem acentos/diacríticos, filtros por tipo e classe gramatical, favoritos e modal de detalhes com link para o Eldamo.
- Página de Créditos e Licenças (CC BY 4.0 — Paul Strack / Eldamo).

### Sprint 2 — Motor de Lições Interativas
- Rota `/curso` e `/curso/[lessonId]` com 4 tipos de exercício: múltipla escolha, montagem de frase com banco de palavras, pareamento e tradução digitada (tolerante a acentos).
- Consulta rápida ao dicionário integrada dentro de cada exercício e progresso salvo em `localStorage`.

### Sprint 3 — Trilha de Aprendizado e Unidades 1 a 4
- Trilha visual vertical com desbloqueio progressivo (e opção de modo livre) em `/curso`.
- 4 unidades e 6 lições completas cobrindo saudações, artigo definido (`i`), plurais (`-r`, `-i`), casos básicos (genitivo `-o`, alativo `-nna`), verbos no presente e sufixos pronominais (`-n`, `-l`).
- Modal de **Notas Gramaticais** com regras e exemplos por unidade.

### Sprint 4 — Gamificação e Revisão Espaçada (SRS)
- Sistema de **XP Total**, **Ofensiva (Streak diário)** e **Meta Diária** persistidos localmente (`localStorage`).
- Rota `/revisao` com **Revisão Inteligente (SRS)** priorizando exercícios errados com agendamento espaçado (1d, 3d, 7d, 14d) e **Prática Rápida** mista.

### Sprint 5 — PWA Offline-First, Testes e Beta v1.0
- Manifest (`public/manifest.json`), ícone (`public/icon.svg`) e Service Worker (`public/sw.js`) para cache offline das rotas e do léxico.
- Testes automatizados com `npm test` (`tests/core.test.mjs`).

### Sprint 6 — Gamificação Avançada (`v1.1`)
- **Ligas** progressivas (`Bronze`, `Prata`, `Ouro`, `Mithril`, `Valinor`) baseadas no XP total.
- **Ranking Global (Top 25)** em `/ranking` via Firestore (`leaderboard`) com pódio e destaque do usuário logado.
- **Conquistas** desbloqueáveis e **Combo de acertos** (`🔥 X seguidas!`) + **Bônus Perfeito (+5 XP)** nas lições.

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

### Atualizar o léxico a partir do Eldamo

Caso atualize `referencias/eldamo/src/data/eldamo-data.xml`, regenere os arquivos em `public/data/`:

```bash
npm run build:lexicon
```

---

## Deploy na Vercel

1. Conecte este repositório Git na Vercel.
2. Framework Preset: **Next.js** (detectado automaticamente).
3. Build Command: `npm run build` | Output: padrão Next.js.

---

## Sincronização na Nuvem (Firebase Gratuito)

O aplicativo funciona normalmente **sem login** (salvando no `localStorage`). Para ativar o **login com Google** e sincronização gratuita entre dispositivos usando o plano **Spark (gratuito)** do Firebase:

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Em **Authentication → Sign-in method**, ative o provedor **Google**.
3. Em **Authentication → Settings → Authorized domains**, adicione o seu domínio da Vercel (e seu domínio próprio, quando configurar).
4. Crie um banco **Cloud Firestore** em modo produção e publique as regras de [firestore.rules](firestore.rules).
5. Copie as 6 chaves do app Web para `.env.local` (ou nas **Environment Variables** da Vercel), conforme `.env.example`.

---

## Licenças e Créditos

- **Dados lexicais:** [Eldamo](https://eldamo.org/) por Paul Strack — licença **CC BY 4.0**.
- **Uso educacional:** Projeto sem fins lucrativos para estudo das línguas de J.R.R. Tolkien.
