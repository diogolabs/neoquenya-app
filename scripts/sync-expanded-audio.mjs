import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import {
  buildR2Key,
  classifyAudioType,
  normalizeAudioSourceText,
} from "../src/lib/audioHash.ts";
import {
  inflectDual,
  inflectPartitivePlural,
  pluralizeAdjective,
  pluralizeNoun,
} from "../src/lib/morphology.ts";
import { quenyaToIpa } from "../src/lib/quenyaIpa.ts";
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
loadEnvLocal(ROOT);

if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL.");
  process.exit(1);
}

const expanded = JSON.parse(
  fs.readFileSync(path.join(ROOT, "src", "data", "expandedVocab.json"), "utf8")
);

const candidates = new Set();

for (const noun of expanded.nouns) {
  candidates.add(noun.word);
  candidates.add(pluralizeNoun(noun.word));
  candidates.add(inflectDual(noun.word));
  candidates.add(inflectPartitivePlural(noun.word));
  candidates.add(`i ${noun.word}`);
}

for (const adj of expanded.adjectives) {
  candidates.add(adj.word);
  candidates.add(pluralizeAdjective(adj.word));
}

for (const adv of expanded.adverbs) {
  candidates.add(adv.quenya);
}

const sql = neon(process.env.DATABASE_URL);
const voiceId = process.env.AZURE_SPEECH_VOICE || "fi-FI-NooraNeural";

const items = [];
for (const raw of candidates) {
  const normalized = normalizeAudioSourceText(raw);
  if (!normalized) continue;
  const audioType = classifyAudioType(normalized);
  const textHash = createHash("sha256")
    .update(`${audioType}:${normalized}`)
    .digest("hex");
  const r2Key = buildR2Key(audioType, textHash);
  const ipaAuto = quenyaToIpa(normalized);
  items.push({ textHash, normalized, audioType, ipaAuto, r2Key });
}

let queued = 0;
const BATCH_SIZE = 50;
for (let i = 0; i < items.length; i += BATCH_SIZE) {
  const batch = items.slice(i, i + BATCH_SIZE);
  await Promise.all(
    batch.map(async (item) => {
      const res = await sql.query(
        `INSERT INTO audio_assets (text_hash, source_text, audio_type, ipa_auto, voice_id, r2_key, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'pending')
         ON CONFLICT (text_hash) DO NOTHING
         RETURNING id`,
        [
          item.textHash,
          item.normalized,
          item.audioType,
          item.ipaAuto,
          voiceId,
          item.r2Key,
        ]
      );
      if (res.length > 0) queued += 1;
    })
  );
}

console.log(
  `Scanned ${items.length} expanded audio items; queued ${queued} new pending asset(s).`
);
