import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";
import {
  buildR2Key,
  classifyAudioType,
  normalizeAudioSourceText,
} from "../src/lib/audioHash.ts";
import { quenyaToIpa } from "../src/lib/quenyaIpa.ts";
import { buildPublicR2Url } from "../src/lib/r2.ts";
import { buildAzureSsml } from "../src/lib/tts/azureProvider.ts";
import {
  createTtsProvider,
  getActiveTtsProviderName,
} from "./lib/ttsFactory.mjs";
import { loadEnvLocal } from "./lib/env.mjs";
import { getMissingStorageEnvVars, saveAudioAsset } from "./lib/storage.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
loadEnvLocal(ROOT);

function getArgValue(name) {
  const prefix = `--${name}=`;
  const match = process.argv.slice(2).find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : null;
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const runAll = args.includes("--all");
const sampleArg = getArgValue("sample");
const limitArg = getArgValue("limit");
const typeArg = getArgValue("type");
const idArg = getArgValue("id");
const concurrencyArg = getArgValue("concurrency");
const voiceArg = getArgValue("voice");

const voiceId =
  voiceArg || process.env.AZURE_SPEECH_VOICE || "fi-FI-NooraNeural";

const rawLimit = sampleArg ?? limitArg;
const limit = rawLimit ? Number.parseInt(rawLimit, 10) : null;
const concurrency = Math.min(
  20,
  Math.max(1, Number.parseInt(concurrencyArg ?? "5", 10) || 5)
);

if (typeArg && typeArg !== "word" && typeArg !== "sentence") {
  console.error(`ERROR: --type must be 'word' or 'sentence' (got '${typeArg}').`);
  process.exit(1);
}

if (rawLimit !== null && (!Number.isFinite(limit) || limit <= 0)) {
  console.error(`ERROR: --sample/--limit must be a positive integer.`);
  process.exit(1);
}

if (!dryRun && limit === null && !idArg && !runAll) {
  console.error(
    "COST GUARD: Refusing to process all records without explicit confirmation.\n" +
      "Use --dry-run, --sample=20, --limit=N, --id=<id>, or pass --all to process everything."
  );
  process.exit(1);
}

async function fetchCandidatesFromNeon(sql) {
  const conditions = ["status IN ('pending', 'dirty')"];
  const params = [];

  if (typeArg) {
    params.push(typeArg);
    conditions.push(`audio_type = $${params.length}`);
  }
  if (idArg) {
    const numericId = Number.parseInt(idArg, 10);
    if (!Number.isFinite(numericId)) {
      throw new Error(`Invalid --id value: ${idArg}`);
    }
    params.push(numericId);
    conditions.push(`id = $${params.length}`);
  }

  let limitClause = "";
  if (limit !== null) {
    params.push(limit);
    limitClause = `LIMIT $${params.length}`;
  }

  const query = `
    SELECT id, text_hash, source_text, audio_type, ipa_auto, ipa_override,
           COALESCE(ipa_override, ipa_auto) AS effective_ipa,
           voice_id, r2_key, version, status
    FROM audio_assets
    WHERE ${conditions.join(" AND ")}
    ORDER BY audio_type DESC, id ASC
    ${limitClause}
  `;

  return sql.query(query, params);
}

function loadLocalDryRunSample(maxCount) {
  const lexPath = path.join(ROOT, "public", "data", "lexicon.json");
  const lexicon = JSON.parse(fs.readFileSync(lexPath, "utf8"));
  const items = [];

  for (const entry of lexicon) {
    if (!entry?.word) continue;
    const normalized = normalizeAudioSourceText(entry.word);
    const audioType =
      entry.speech === "phrase" || classifyAudioType(normalized) === "sentence"
        ? "sentence"
        : "word";
    if (typeArg && audioType !== typeArg) continue;

    const hash = createHash("sha256")
      .update(`${audioType}:${normalized}`)
      .digest("hex");

    items.push({
      id: entry.id,
      source_text: normalized,
      audio_type: audioType,
      effective_ipa: quenyaToIpa(normalized),
      r2_key: buildR2Key(audioType, hash),
      version: 1,
      status: "pending",
    });

    if (items.length >= maxCount) break;
  }
  return items;
}

async function runPool(items, workerCount, workerFn) {
  let index = 0;
  async function next() {
    while (index < items.length) {
      const currentIdx = index++;
      await workerFn(items[currentIdx], currentIdx);
    }
  }
  const workers = Array.from(
    { length: Math.min(workerCount, items.length) },
    () => next()
  );
  await Promise.all(workers);
}

async function main() {
  if (dryRun) {
    const sampleLimit = limit ?? 5;
    let rows = [];
    let sourceLabel = "local lexicon sample (DATABASE_URL not set)";

    if (process.env.DATABASE_URL) {
      const sql = neon(process.env.DATABASE_URL);
      rows = await fetchCandidatesFromNeon(sql);
      sourceLabel = "Neon audio_assets";
    } else {
      rows = loadLocalDryRunSample(sampleLimit);
    }

    console.log(
      `[dry-run] Selected ${rows.length} item(s) from ${sourceLabel} (voice=${voiceId}, concurrency=${concurrency}):`
    );
    for (const row of rows.slice(0, 10)) {
      const ipa = row.effective_ipa || quenyaToIpa(row.source_text);
      console.log(
        `  - #${row.id} [${row.audio_type}:${row.status}] "${row.source_text}" ipa="${ipa}" -> ${row.r2_key}`
      );
    }
    if (rows.length > 0) {
      const first = rows[0];
      const firstIpa = first.effective_ipa || quenyaToIpa(first.source_text);
      const sampleSsml = buildAzureSsml({
        text: first.source_text,
        ipa: firstIpa,
        voiceId,
      });
      console.log("\n[dry-run] Sample SSML (first item):");
      console.log(sampleSsml);
    }
    return;
  }

  const providerName = getActiveTtsProviderName();
  const requiredVars = ["DATABASE_URL"];
  if (providerName === "azure") {
    requiredVars.push("AZURE_SPEECH_KEY", "AZURE_SPEECH_REGION");
  }
  const missing = [
    ...requiredVars.filter((v) => !process.env[v]),
    ...getMissingStorageEnvVars(),
  ];
  if (missing.length > 0) {
    console.error(
      `ERROR: Missing required environment variables: ${missing.join(", ")}`
    );
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);
  const ttsProvider = createTtsProvider();
  const rows = await fetchCandidatesFromNeon(sql);

  if (rows.length === 0) {
    console.log("No pending or dirty audio_assets matched the filters.");
    return;
  }

  console.log(
    `Generating ${rows.length} audio asset(s) using ${ttsProvider.name} (voice=${voiceId}, concurrency=${concurrency})...`
  );

  let succeeded = 0;
  let failed = 0;
  const sampleUrls = [];

  await runPool(rows, concurrency, async (row) => {
    const ipa = row.effective_ipa || quenyaToIpa(row.source_text);
    try {
      const { audioBuffer, contentType } = await ttsProvider.synthesize({
        text: row.source_text,
        ipa,
        voiceId,
        audioType: row.audio_type,
      });

      await saveAudioAsset({
        key: row.r2_key,
        body: audioBuffer,
        contentType,
        rootDir: ROOT,
      });

      const updated = await sql.query(
        `UPDATE audio_assets
         SET status = 'ready',
             ipa_auto = COALESCE(ipa_auto, $2),
             voice_id = $3,
             version = CASE WHEN status = 'dirty' THEN version + 1 ELSE version END,
             error_message = NULL,
             updated_at = NOW()
         WHERE id = $1
         RETURNING version`,
        [row.id, ipa, voiceId]
      );

      const newVersion = updated[0]?.version ?? row.version;
      if (sampleUrls.length < 5) {
        sampleUrls.push(buildPublicR2Url(row.r2_key, newVersion));
      }
      succeeded += 1;
    } catch (err) {
      failed += 1;
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`Failed #${row.id} ("${row.source_text}"): ${msg}`);
      await sql.query(
        `UPDATE audio_assets
         SET status = 'error',
             error_message = $2,
             updated_at = NOW()
         WHERE id = $1`,
        [row.id, msg.slice(0, 1000)]
      );
    }
  });

  console.log(
    `\nGeneration finished: processed=${rows.length}, succeeded=${succeeded}, failed=${failed}`
  );
  if (sampleUrls.length > 0 && process.env.NEXT_PUBLIC_R2_PUBLIC_URL) {
    console.log("Sample R2 URLs:");
    for (const url of sampleUrls) {
      console.log(`  - ${url}`);
    }
  }
}

main().catch((err) => {
  console.error("Generation pipeline failed:", err);
  process.exit(1);
});
