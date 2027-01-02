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
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
loadEnvLocal(ROOT);

const resolveMode = process.argv.slice(2).includes("--resolve");

function formatTimestamp(ts) {
  if (!ts) return "unknown";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toISOString().replace("T", " ").slice(0, 19) + "Z";
}

function loadManifestHashes() {
  const manifestPath = path.join(ROOT, "public", "data", "audio-manifest.json");
  if (!fs.existsSync(manifestPath)) return new Set();
  const data = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const entries = data?.entries ?? data ?? {};
  return new Set(Object.keys(entries));
}

function hasAudioInManifest(manifestHashes, rawText) {
  const normalized = normalizeAudioSourceText(rawText);
  if (!normalized) return true;
  const audioType = classifyAudioType(normalized);
  const key = `${audioType}:${normalized}`;
  return manifestHashes.has(key) || manifestHashes.has(normalized);
}

function collectCourseExerciseAudits() {
  const files = ["src/data/lessons.ts", "src/data/reviewBank.ts"];
  const exercises = [];

  for (const relPath of files) {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) continue;
    const src = fs.readFileSync(fullPath, "utf8");
    const blocks = src.split(/(?=\{\s*\n?\s*id:\s*")/g);
    for (const block of blocks) {
      const idMatch = block.match(/id:\s*"([^"]+)"/);
      if (!idMatch) continue;
      const texts = new Set();
      for (const m of block.matchAll(/audioText:\s*"([^"]+)"/g)) texts.add(m[1]);
      for (const m of block.matchAll(/quenya:\s*"([^"]+)"/g)) texts.add(m[1]);
      for (const m of block.matchAll(/answerTokens:\s*\[([^\]]+)\]/g)) {
        const tokens = [...m[1].matchAll(/"([^"]+)"/g)].map((t) => t[1]);
        if (tokens.length > 0) texts.add(tokens.join(" "));
        for (const t of tokens) texts.add(t);
      }
      for (const m of block.matchAll(/bank:\s*\[([^\]]+)\]/g)) {
        for (const t of m[1].matchAll(/"([^"]+)"/g)) texts.add(t[1]);
      }
      for (const m of block.matchAll(/options:\s*\[([^\]]+)\]/g)) {
        if (
          block.includes('type: "fill-blank"') ||
          block.includes("como se diz") ||
          block.includes("plural de") ||
          block.includes("qual palavra significa")
        ) {
          for (const t of m[1].matchAll(/"([^"]+)"/g)) texts.add(t[1]);
        }
      }
      if (texts.size > 0) {
        exercises.push({
          file: relPath,
          id: idMatch[1],
          texts: [...texts],
        });
      }
    }
  }
  return exercises;
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is not set.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const rows = await sql.query(
    `SELECT id, source_text, report_type, note, context, page_path, mode, lesson_id, exercise_id, reported_count, created_at, updated_at
     FROM audio_reports
     WHERE status = 'open'
     ORDER BY reported_count DESC, updated_at DESC`
  );

  if (rows.length === 0) {
    console.log("No open audio reports found.");
    return;
  }

  const manifestHashes = loadManifestHashes();
  const courseExercises = collectCourseExerciseAudits();

  console.log(`Found ${rows.length} open audio report(s):`);
  for (const row of rows) {
    const locParts = [
      row.page_path ? `page=${row.page_path}` : null,
      row.mode ? `mode=${row.mode}` : null,
      row.lesson_id ? `lesson=${row.lesson_id}` : null,
      row.exercise_id ? `exercise=${row.exercise_id}` : null,
    ].filter(Boolean);
    const location =
      locParts.length > 0 ? locParts.join(" ") : row.context || "unknown";
    const created = formatTimestamp(row.created_at);
    const updated = formatTimestamp(row.updated_at);

    const typeTag =
      row.report_type === "pronunciation" ? "[PRONUNCIATION]" : "[MISSING]";
    console.log(
      `  - #${row.id} ${typeTag} (${row.reported_count}x) "${row.source_text}" [${location}] (first: ${created}, last: ${updated})`
    );
    if (row.note) {
      console.log(`      note: ${row.note}`);
    }

    const normalized = normalizeAudioSourceText(row.source_text);
    if (normalized && !normalized.startsWith("ex:")) {
      const related = courseExercises.filter((ex) =>
        ex.texts.some(
          (t) =>
            normalizeAudioSourceText(t) === normalized ||
            normalizeAudioSourceText(t).split(/\s+/).includes(normalized)
        )
      );
      if (related.length > 0) {
        const missingSiblings = new Set();
        for (const ex of related) {
          for (const t of ex.texts) {
            if (!hasAudioInManifest(manifestHashes, t)) {
              missingSiblings.add(t);
            }
          }
        }
        console.log(
          `      used in ${related.length} static exercise(s): ${related
            .slice(0, 5)
            .map((e) => e.id)
            .join(", ")}${related.length > 5 ? "..." : ""}`
        );
        if (missingSiblings.size > 0) {
          console.log(
            `      missing sibling audio in those exercises: ${[
              ...missingSiblings,
            ].join(", ")}`
          );
        }
      }
    }
  }

  if (!resolveMode) {
    console.log(
      "\nRun `npm run audio:reports -- --resolve` to queue these items into audio_assets."
    );
    return;
  }

  const voiceId = process.env.AZURE_SPEECH_VOICE || "fi-FI-NooraNeural";
  let queued = 0;
  let skippedSynthetic = 0;
  let skippedPronunciation = 0;
  const resolvedIds = [];

  for (const row of rows) {
    if (row.report_type === "pronunciation") {
      console.warn(
        `  ! Skipping pronunciation report #${row.id} ("${row.source_text}") — verify against Eldamo rules before using \`npm run audio:override\`.`
      );
      skippedPronunciation += 1;
      continue;
    }

    const normalized = normalizeAudioSourceText(row.source_text);
    if (!normalized) continue;

    if (normalized.startsWith("ex:")) {
      console.warn(
        `  ! Skipping synthetic exercise ID "${normalized}" (#${row.id}) — not queuing for TTS.`
      );
      skippedSynthetic += 1;
      resolvedIds.push(row.id);
      continue;
    }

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
    resolvedIds.push(row.id);
  }

  if (resolvedIds.length > 0) {
    await sql.query(
      `UPDATE audio_reports
       SET status = 'resolved', updated_at = NOW()
       WHERE id = ANY($1::bigint[])`,
      [resolvedIds]
    );
  }

  console.log(
    `\nQueued ${queued} new item(s) into audio_assets (skipped ${skippedSynthetic} synthetic ID, ${skippedPronunciation} pronunciation report(s) pending Eldamo verification) and marked ${resolvedIds.length} report(s) as resolved.`
  );
  console.log(
    "Next: run `npm run audio:generate -- --all` and `npm run audio:export-manifest`."
  );
}

main().catch((err) => {
  console.error("Failed to process audio reports:", err);
  process.exit(1);
});
