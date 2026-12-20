# Log de Atualizações — Pipeline de Áudio Fonético (20/12/2026)

Este documento registra a migração completa do sistema de áudio do **Neo-Quenya** (de Piper WASM / Web Speech API no navegador para arquivos `.mp3` pré-gerados com Control Plane no Neon, entrega via CDN e cache offline progressivo).

---

## Resumo das Etapas Concluídas

### Etapa 0 — Auditoria e Diagnóstico
- Mapeamento do fluxo legado em `src/lib/audio.ts`, `DictionaryView.tsx` e `LessonPlayer.tsx`.
- Identificado que o léxico (7.096 verbetes) e o curso (4 blocos, 12 unidades, 26 lições) vivem em arquivos estáticos (`public/data/lexicon.json`, `src/data/*.ts`), adotando o **Neon (PostgreSQL)** como Control Plane e um manifesto estático (`public/data/audio-manifest.json`) para evitar queries no banco a cada clique.

### Etapa 1 — Modelagem de Dados no Neon (Fonte da Verdade)
- **Banco Neon vinculado:** projeto `raspy-truth-42037802` (`org-gentle-scene-29155213`).
- **Migration SQL:** `db/migrations/001_create_audio_assets.sql` criando a tabela `audio_assets` (com `text_hash`, `source_text`, `audio_type`, `ipa_auto`, `ipa_override`, `voice_id`, `r2_key`, `version`, `status`, `error_message`) e índices em `text_hash`, `status` e `(audio_type, status)`.
- **Scripts criados:**
  - `scripts/migrate.mjs` (`npm run db:migrate`)
  - `scripts/sync-audio-assets.mjs` (`npm run audio:sync`) — populou **7.157** registros únicos (**6.664** `word` + **493** `sentence`) de forma idempotente.
- **Utilitário compartilhado:** `src/lib/audioHash.ts` e `src/lib/db.ts`.

### Etapa 2 — Motor Fonético Neo-Quenya → IPA
- Criado `src/lib/quenyaIpa.ts` (`quenyaToIpa`, `quenyaWordToIpa`, `syllabifyQuenyaWord`, `cleanQuenyaWordForIpa`) com:
  - Limpeza de notações lexicográficas do Eldamo;
  - Vogais longas (`ː`), ditongos vs hiatos, geminadas (`ll, nn, ss, mm, tt, pp, cc, rr`) e dígrafos (`qu, hy, hw, hl, hr, ty, ny, ly, ch, th, ng, nc, nqu`);
  - Silabação e marcação automática da sílaba tônica (`ˈ`) pela regra de peso da penúltima sílaba;
  - Suporte a frases inteiras preservando pontuação.
- Criada suíte de testes em `tests/ipa.test.mjs`.

### Etapa 3 — Pipeline de Síntese e Armazenamento
- **Provedores desacoplados (`src/lib/tts/`):**
  - `src/lib/tts/provider.ts` (interface `TtsProvider`);
  - `src/lib/tts/azureProvider.ts` (`AzureTtsProvider` com SSML + `<phoneme alphabet="ipa">`, engatilhado para uso futuro via `TTS_PROVIDER=azure`);
  - `src/lib/tts/edgeProvider.ts` (`EdgeTtsProvider` gratuito usando `edge-tts` com voz `fi-FI-NooraNeural` e adaptação fonética `quenyaToFinnishForEdge`).
- **Armazenamento (`src/lib/r2.ts` + `scripts/lib/storage.mjs`):**
  - Suporte a **Cloudflare R2** e ao modo **100% gratuito sem cartão** via repositório público no GitHub (`diogolabs/neoquenya-audio`) servido pela CDN **jsDelivr** (`https://cdn.jsdelivr.net/gh/diogolabs/neoquenya-audio@main`).
- **CLI de geração em lote:** `scripts/generate-audio.mjs` (`npm run audio:generate`) com trava de custo (`--dry-run`, `--sample=20`, `--limit`, `--type`, `--id`, `--concurrency`, `--all`).
- Criada suíte de testes em `tests/tts.test.mjs`.

### Etapa 4 — Integração no Front-end e Fluxo de Override
- Removido `@mintplex-labs/piper-tts-web` (zero WASM/ONNX no navegador) e os componentes legados (`PiperTtsStatusToast`, `FinnishVoiceModal`, `TtsVoiceToggle`).
- Reescrito `src/lib/audio.ts` e criado `src/lib/audioManifest.ts` para reproduzir MP3s direto da CDN via URL versionada (`?v=<version>`), sem queries no Neon por clique.
- Criado `src/components/AudioStatusToast.tsx` para fallback discreto quando um áudio estiver indisponível.
- Criado `scripts/override-audio.mjs` (`npm run audio:override`) e `scripts/export-audio-manifest.mjs` (`npm run audio:export-manifest`).

### Etapa 5 — Cache Offline Progressivo
- Atualizado `public/sw.js` (`neoquenya-v2.8` + `neoquenya-audio-v1`) com **Cache-First** para `.mp3` sob `/audio/` (inclusive cross-origin) com invalidação automática de versões `?v=` antigas, e **Network-First** para `/data/audio-manifest.json`.
- Criado `src/lib/audioCache.ts` e integrado prefetch em segundo plano por lição em `src/components/LessonPlayer.tsx`.
- Criado `src/components/OfflineAudioPanel.tsx` em `src/components/DictionaryView.tsx` com download completo, progresso em MB, cancelamento e limpeza de cache.

---

## Publicação e Commits

- **`diogolabs/neoquenya-app` (`main`):**
  - `cb67d71` — `feat(audio): implementa pipeline de áudio fonético (IPA + Neon + R2 + offline)`
  - `e2d61f1` — `feat(audio): adiciona EdgeTtsProvider, suporte GitHub+jsDelivr e manifesto completo (7157 itens)`
- **`diogolabs/neoquenya-audio` (`main`):**
  - `b8a2449` — `feat: add initial 20 Neo-Quenya audio samples`
  - `4bdd2bb` — `feat: add full Neo-Quenya audio catalog (7157 files)` (**89 MB**, 7.157 MP3s com status `ready` no Neon)

---

## Verificações
- `npm test`: **25/25** testes passando (`core.test.mjs`, `ipa.test.mjs`, `tts.test.mjs`).
- `npx tsc --noEmit`: **0 erros** de tipagem.
- `npm run build`: **sucesso** (35/35 páginas estáticas geradas).
