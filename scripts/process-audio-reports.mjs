import { createHash } from "node:crypto";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import {
  buildR2Key,
  classifyAudioType,
  normalizeAudioSourceText,
} from "../src/lib/audioHash.ts";
import { quenyaToIpa } from "../src/lib/quenyaIpa.ts";
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
loadEnvLocal(ROOT);

const resolveMode = process.argv.slice(2).includes("--resolve");

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const rows = await sql.query(
    `SELECT id, source_text, context, reported_count, updated_at
     FROM audio_reports
     WHERE status = 'open'
     ORDER BY reported_count DESC, updated_at DESC`
  );

  if (rows.length === 0) {
    console.log("No open audio reports found.");
    return;
  }

  console.log(`Found ${rows.length} open audio report(s):`);
  for (const row of rows) {
    console.log(
      `  - #${row.id} (${row.reported_count}x) "${row.source_text}" [${row.context || "unknown"}]`
    );
  }

  if (!resolveMode) {
    console.log(
      "\nRun `npm run audio:reports -- --resolve` to queue these items into audio_assets."
    );
    return;
  }

  const voiceId = process.env.AZURE_SPEECH_VOICE || "fi-FI-NooraNeural";
  let queued = 0;

  for (const row of rows) {
    const normalized = normalizeAudioSourceText(row.source_text);
    if (!normalized) continue;

    const audioType = classifyAudioType(normalized);
    const textHash = createHash("sha256")
      .update(`${audioType}:${normalized}`)
      .digest("hex");
    const r2Key = buildR2Key(audioType, textHash);
    const ipaAuto = quenyaToIpa(normalized);

    const inserted = await sql.query(
      `INSERT INTO audio_assets (text_hash, source_text, audio_type, source_ref, ipa_auto, voice_id, r2_key, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       ON CONFLICT (text_hash) DO NOTHING
       RETURNING id`,
      [
        textHash,
        normalized,
        audioType,
        `report:${row.context || row.id}`,
        ipaAuto,
        voiceId,
        r2Key,
      ]
    );
    if (inserted.length > 0) queued += 1;
  }

  await sql.query(
    `UPDATE audio_reports
     SET status = 'resolved', updated_at = NOW()
     WHERE status = 'open'`
  );

  console.log(
    `\nQueued ${queued} new item(s) into audio_assets and marked ${rows.length} report(s) as resolved.`
  );
  console.log(
    "Next: run `npm run audio:generate -- --all` and `npm run audio:export-manifest`."
  );
}

main().catch((err) => {
  console.error("Failed to process audio reports:", err);
  process.exit(1);
});
