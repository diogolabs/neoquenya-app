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

- Mostra todos os registros com `status = 'open'` em `audio_reports`, ordenados por quantidade de reportes (`reported_count DESC`) e data, incluindo o tipo (`[MISSING]` ou `[PRONUNCIATION]`), a observação (`note`), o termo (`source_text`) e o contexto (`page`, `mode`, `lesson`, `exercise`).
- Se não houver reportes abertos, informe ao usuário que a fila está limpa e encerre.

## 2. Resolver e gerar os áudios faltantes (`[MISSING]`)
1. Enfileire os itens faltantes em `audio_assets` e marque apenas os reportes `missing` como `resolved`:
   ```bash
   npm run audio:reports -- --resolve
   ```
   *(Reportes do tipo `pronunciation` NÃO são resolvidos automaticamente pelo `--resolve`; eles exigem verificação manual.)*
2. Gere os MP3s pendentes (usando `edge-tts` ou o provedor configurado em `.env.local`):
   ```bash
   npm run audio:generate -- --all
   ```
3. Reexporte o manifesto estático:
   ```bash
   npm run audio:export-manifest
   ```

## 3. Correção pontual de pronúncia (`[PRONUNCIATION]` / Override IPA)
Antes de aplicar qualquer correção para um reporte de pronúncia errada:
1. **Verifique a veracidade da informação dada pelo usuário contra as regras fonológicas do Eldamo** (consultando a referência local em `referencias/eldamo` e o mapeamento em `src/lib/quenyaIpa.ts`).
2. Se o áudio atual já estiver correto segundo o Eldamo, **não** altere o áudio e informe o usuário da verificação (marcando o reporte como `resolved` no banco se aprovado).
3. Se o reporte estiver correto segundo o Eldamo, ajuste a pronúncia com:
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
3. **Limpar cache do jsDelivr (obrigatório ao sobrescrever MP3s existentes):**
   ```bash
   curl -s "https://purge.jsdelivr.net/gh/diogolabs/neoquenya-audio@main/<r2_key>"
   curl -sI "https://cdn.jsdelivr.net/gh/diogolabs/neoquenya-audio@main/<r2_key>" | grep -iE "http/|content-length|age|etag"
   ```

## Regras
- Nunca imprima segredos de `.env.local` (como `DATABASE_URL` ou chaves de API) no chat.
- Sempre informe ao usuário quais termos foram encontrados, quantos MP3s foram gerados e os commits enviados.
