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
const MANIFEST_PATH = path.join(ROOT, "public", "data", "audio-manifest.json");
loadEnvLocal(ROOT);

function getArgValue(name) {
  const prefix = `--${name}=`;
  const match = process.argv.slice(2).find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : null;
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const rawText = getArgValue("text");
const ipaOverride = getArgValue("ipa");
const typeArg = getArgValue("type");
const voiceArg = getArgValue("voice");
const voiceId =
  voiceArg || process.env.AZURE_SPEECH_VOICE || "fi-FI-NooraNeural";

if (!rawText || !ipaOverride) {
  console.error(
    'Usage: node scripts/override-audio.mjs --text="Namárië" --ipa="naˈmaːrie" [--type=word|sentence] [--voice=...] [--dry-run]'
  );
  process.exit(1);
}

if (typeArg && typeArg !== "word" && typeArg !== "sentence") {
  console.error(`ERROR: --type must be 'word' or 'sentence' (got '${typeArg}').`);
  process.exit(1);
}

const normalized = normalizeAudioSourceText(rawText);
const audioType = typeArg || classifyAudioType(normalized);
const textHash = createHash("sha256")
  .update(`${audioType}:${normalized}`)
  .digest("hex");
const r2Key = buildR2Key(audioType, textHash);

async function main() {
  const ssml = buildAzureSsml({
    text: normalized,
    ipa: ipaOverride,
    voiceId,
  });

  if (dryRun) {
    console.log("[dry-run] Override preview:");
    console.log(`  - source_text:  "${normalized}"`);
    console.log(`  - audio_type:   ${audioType}`);
    console.log(`  - text_hash:    ${textHash}`);
    console.log(`  - ipa_override: ${ipaOverride}`);
    console.log(`  - r2_key:       ${r2Key}`);
    console.log(`  - voice_id:     ${voiceId}`);
    console.log(`  - ssml:         ${ssml}`);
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
  const ipaAuto = quenyaToIpa(normalized);

  const upserted = await sql.query(
    `INSERT INTO audio_assets (text_hash, source_text, audio_type, ipa_auto, ipa_override, voice_id, r2_key, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'dirty')
     ON CONFLICT (text_hash) DO UPDATE
     SET ipa_override = EXCLUDED.ipa_override,
         voice_id = EXCLUDED.voice_id,
         status = 'dirty',
         updated_at = NOW()
     RETURNING id, version`,
    [textHash, normalized, audioType, ipaAuto, ipaOverride, voiceId, r2Key]
  );

  const recordId = upserted[0].id;
  const ttsProvider = createTtsProvider();
  const { audioBuffer, contentType } = await ttsProvider.synthesize({
    text: normalized,
    ipa: ipaOverride,
    voiceId,
    audioType,
  });

  await saveAudioAsset({
    key: r2Key,
    body: audioBuffer,
    contentType,
    rootDir: ROOT,
  });

  const finalized = await sql.query(
    `UPDATE audio_assets
     SET status = 'ready',
         version = version + 1,
         error_message = NULL,
         updated_at = NOW()
     WHERE id = $1
     RETURNING version`,
    [recordId]
  );

  const newVersion = Number(finalized[0].version);

  let manifest = {
    generatedAt: new Date().toISOString(),
    baseUrl: (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "").replace(/\/+$/, ""),
    items: {},
  };
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
      manifest.items = manifest.items || {};
    } catch {
      // Overwrite invalid manifest
    }
  }
  manifest.generatedAt = new Date().toISOString();
  if (!manifest.baseUrl && process.env.NEXT_PUBLIC_R2_PUBLIC_URL) {
    manifest.baseUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL.replace(/\/+$/, "");
  }
  manifest.items[textHash] = { k: r2Key, v: newVersion };

  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest), "utf8");

  console.log(`Override complete for "${normalized}" (id=${recordId}):`);
  console.log(`  - version: ${newVersion}`);
  console.log(`  - url:     ${buildPublicR2Url(r2Key, newVersion, manifest.baseUrl)}`);
}

main().catch((err) => {
  console.error("Override failed:", err);
  process.exit(1);
});
