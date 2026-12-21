---
name: neoquenya-audio-reports
description: >-
  Verifica, resolve, gera e publica áudios faltantes ou com erro de pronúncia
  reportados pelos usuários do Neo-Quenya na tabela audio_reports do Neon.
  Use sempre que o usuário pedir para verificar reportes de áudio, checar áudios
  faltantes no curso/dicionário ou corrigir pronúncia via override.
---

# Runbook — Verificação e Correção de Áudios (Neo-Quenya)

## 1. Consultar o log de reportes abertos no Neon
Execute na raiz do projeto (`/root/neoquenya`):

```bash
npm run audio:reports
```

- Mostra todos os registros com `status = 'open'` em `audio_reports`, ordenados por quantidade de reportes (`reported_count DESC`) e data, incluindo o termo (`source_text`) e o contexto (`mode:lessonId:exerciseId` ou `toast`).
- Se não houver reportes abertos, informe ao usuário que a fila está limpa e encerre.

## 2. Resolver e gerar os áudios faltantes (quando aprovado pelo usuário)
1. Enfileire os itens reportados em `audio_assets` e marque os reportes como `resolved`:
   ```bash
   npm run audio:reports -- --resolve
   ```
2. Gere os MP3s pendentes (usando `edge-tts` ou o provedor configurado em `.env.local`):
   ```bash
   npm run audio:generate -- --all
   ```
3. Reexporte o manifesto estático:
   ```bash
   npm run audio:export-manifest
   ```

## 3. Correção pontual de pronúncia (Override IPA)
Se o usuário pedir para ajustar a pronúncia de uma palavra ou frase específica:
```bash
npm run audio:override -- --text="TEXTO" --ipa="IPA_CORRIGIDO"
```
*(Nota: quando `TTS_PROVIDER=edge`, lembre-se de que o Edge TTS lê pela adaptação finlandesa em `src/lib/tts/edgeProvider.ts`; quando `TTS_PROVIDER=azure`, usa `<phoneme alphabet="ipa">` diretamente com o `ipa_override`.)*

## 4. Publicar nos dois repositórios
1. **Repositório de MP3s (`/root/neoquenya-audio`):**
   ```bash
   cd /root/neoquenya-audio && git status -sb
   git add . && git commit -m "feat: add reported Neo-Quenya audio files" && git push origin main
   ```
2. **Repositório da aplicação (`/root/neoquenya`):**
   ```bash
   cd /root/neoquenya
   git add public/data/audio-manifest.json
   git commit -m "chore(audio): atualiza manifesto com áudios reportados" && git push origin main
   ```

## Regras
- Nunca imprima segredos de `.env.local` (como `DATABASE_URL` ou chaves de API) no chat.
- Sempre informe ao usuário quais termos foram encontrados, quantos MP3s foram gerados e os commits enviados.
