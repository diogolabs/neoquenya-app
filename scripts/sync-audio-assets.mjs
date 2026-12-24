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
  buildActiveParticiple,
  buildGerund,
  buildImperative,
  buildOptative,
  buildPassiveParticiple,
  conjugateVerb,
  inflectAblative,
  inflectAllative,
  inflectDative,
  inflectDual,
  inflectGenitive,
  inflectInstrumental,
  inflectLocative,
  inflectPartitivePlural,
  inflectPossessive,
  inflectPossessiveSuffix,
  pluralizeAdjective,
  pluralizeNoun,
} from "../src/lib/morphology.ts";
import {
  COURSE_ADJECTIVES,
  COURSE_NOUNS,
  COURSE_VERBS,
} from "../src/data/courseVocab.ts";
import { quenyaToIpa } from "../src/lib/quenyaIpa.ts";
import { loadEnvLocal } from "./lib/env.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
loadEnvLocal(ROOT);

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const voiceArg = args.find((a) => a.startsWith("--voice="));
const voiceId =
  (voiceArg ? voiceArg.slice("--voice=".length).trim() : "") ||
  process.env.AZURE_SPEECH_VOICE ||
  "fi-FI-NooraNeural";

function computeTextHash(audioType, normalizedText) {
  return createHash("sha256")
    .update(`${audioType}:${normalizedText}`)
    .digest("hex");
}

function addCandidate(map, rawText, audioTypeOverride, sourceRef) {
  if (!rawText) return;
  const normalized = normalizeAudioSourceText(rawText);
  if (!normalized) return;

  const audioType = audioTypeOverride ?? classifyAudioType(normalized);
  const textHash = computeTextHash(audioType, normalized);

  if (!map.has(textHash)) {
    map.set(textHash, {
      text_hash: textHash,
      source_text: normalized,
      audio_type: audioType,
      source_ref: sourceRef,
      ipa_auto: quenyaToIpa(normalized),
      voice_id: voiceId,
      r2_key: buildR2Key(audioType, textHash),
    });
  }
}

function collectFromLexicon(map) {
  const lexPath = path.join(ROOT, "public", "data", "lexicon.json");
  const lexicon = JSON.parse(fs.readFileSync(lexPath, "utf8"));

  for (const entry of lexicon) {
    if (!entry?.word) continue;
    const isPhrase =
      entry.speech === "phrase" || classifyAudioType(entry.word) === "sentence";
    addCandidate(
      map,
      entry.word,
      isPhrase ? "sentence" : "word",
      `lexicon:${entry.id}`
    );
  }
}

function collectFromCourseFile(map, relPath, refPrefix) {
  const fullPath = path.join(ROOT, relPath);
  const src = fs.readFileSync(fullPath, "utf8");

  for (const m of src.matchAll(/audioText:\s*"([^"]+)"/g)) {
    addCandidate(map, m[1], null, `${refPrefix}:audioText`);
  }

  for (const m of src.matchAll(/quenya:\s*"([^"]+)"/g)) {
    addCandidate(map, m[1], null, `${refPrefix}:pair`);
  }

  for (const m of src.matchAll(/answerTokens:\s*\[([^\]]+)\]/g)) {
    const tokens = [...m[1].matchAll(/"([^"]+)"/g)].map((t) => t[1]);
    if (tokens.length > 0) {
      addCandidate(map, tokens.join(" "), null, `${refPrefix}:answerTokens`);
      for (const token of tokens) {
        addCandidate(map, token, null, `${refPrefix}:answerToken`);
      }
    }
  }

  for (const m of src.matchAll(/bank:\s*\[([^\]]+)\]/g)) {
    const tokens = [...m[1].matchAll(/"([^"]+)"/g)].map((t) => t[1]);
    for (const token of tokens) {
      addCandidate(map, token, null, `${refPrefix}:bankToken`);
    }
  }

  for (const m of src.matchAll(/acceptedAnswers:\s*\[\s*"([^"]+)"/g)) {
    addCandidate(map, m[1], null, `${refPrefix}:acceptedAnswer`);
  }

  // Collect spoken options (including wrong/distractor options) from fill-blank and Quenya multiple-choice exercises
  const optionBlockRegex =
    /type:\s*"(fill-blank|multiple-choice|listening)"[\s\S]*?prompt:\s*"([^"]+)"[\s\S]*?options:\s*\[([^\]]+)\]/g;
  for (const m of src.matchAll(optionBlockRegex)) {
    const exType = m[1];
    const prompt = m[2].toLowerCase();
    const rawOpts = [...m[3].matchAll(/"([^"]+)"/g)].map((t) => t[1]);
    const isSpokenChoice =
      exType === "fill-blank" ||
      exType === "listening" ||
      ((!prompt.includes("significado") &&
        !prompt.includes("o que significa") &&
        !prompt.includes("qual afirmação") &&
        !prompt.includes("meaning") &&
        !prompt.includes("what does") &&
        !prompt.includes("which statement")) &&
        (prompt.includes("como se diz") ||
          prompt.includes("qual palavra significa") ||
          prompt.includes("plural de") ||
          prompt.includes("presente contínuo") ||
          prompt.includes("sufixo curto") ||
          prompt.includes("how do you say") ||
          prompt.includes("which word means") ||
          prompt.includes("plural of") ||
          prompt.includes("present continuous") ||
          prompt.includes("short suffix") ||
          prompt.includes("which form") ||
          prompt.includes("which phrase")));

    if (!isSpokenChoice) continue;
    for (const opt of rawOpts) {
      if (exType === "multiple-choice" && opt.split(/\s+/).length > 4) continue;
      addCandidate(map, opt, null, `${refPrefix}:option`);
    }
  }
}

function collectFromCourseVocab(map) {
  const fullPath = path.join(ROOT, "src", "data", "courseVocab.ts");
  const src = fs.readFileSync(fullPath, "utf8");

  for (const m of src.matchAll(/\b(?:word|quenya|cardinal|ordinal):\s*"([^"]+)"/g)) {
    addCandidate(map, m[1], null, "courseVocab");
  }
}

function collectMorphologicalCourseForms(map) {
  const possPersons = ["1sg", "2sg", "3sg", "1pl-inc", "1pl-exc", "2pl", "3pl"];
  for (const noun of COURSE_NOUNS) {
    const pl = pluralizeNoun(noun.word, noun.stem);
    addCandidate(map, noun.word, "word", `morph:noun:${noun.id}`);
    addCandidate(map, pl, "word", `morph:noun-pl:${noun.id}`);
    addCandidate(map, `i ${noun.word}`, "sentence", `morph:noun-def:${noun.id}`);
    addCandidate(map, `i ${pl}`, "sentence", `morph:noun-pl-def:${noun.id}`);

    const inflectors = [
      inflectGenitive,
      inflectAllative,
      inflectLocative,
      inflectAblative,
      inflectDative,
      inflectPossessive,
      inflectInstrumental,
      inflectPartitivePlural,
    ];
    for (const fn of inflectors) {
      addCandidate(map, fn(noun.word, noun.stem), "word", `morph:case:${noun.id}`);
    }
    addCandidate(
      map,
      inflectDual(noun.word, noun.stem, noun.naturalPair),
      "word",
      `morph:dual:${noun.id}`
    );
    for (const p of possPersons) {
      addCandidate(
        map,
        inflectPossessiveSuffix(noun.word, p, noun.stem),
        "word",
        `morph:poss:${noun.id}`
      );
    }
  }

  for (const adj of COURSE_ADJECTIVES) {
    addCandidate(map, adj.word, "word", `morph:adj:${adj.id}`);
    addCandidate(map, pluralizeAdjective(adj.word), "word", `morph:adj-pl:${adj.id}`);
  }

  const tenses = ["aorist", "present", "past", "future", "perfect"];
  const verbPersons = ["none", "1sg", "2sg", "3sg", "1pl-inc", "1pl-exc", "2pl", "3pl", "pl"];
  for (const verb of COURSE_VERBS) {
    for (const tense of tenses) {
      for (const person of verbPersons) {
        addCandidate(
          map,
          conjugateVerb(verb, tense, person),
          "word",
          `morph:verb:${verb.id}`
        );
      }
    }
    addCandidate(map, buildImperative(verb), "word", `morph:imp:${verb.id}`);
    addCandidate(map, buildOptative(verb), "word", `morph:opt:${verb.id}`);
    addCandidate(map, buildActiveParticiple(verb), "word", `morph:part-act:${verb.id}`);
    addCandidate(map, buildPassiveParticiple(verb), "word", `morph:part-pass:${verb.id}`);
    addCandidate(map, buildGerund(verb), "word", `morph:ger:${verb.id}`);
  }
}

async function main() {
  const itemsMap = new Map();

  collectFromLexicon(itemsMap);
  collectFromCourseFile(itemsMap, "src/data/lessons.ts", "lesson");
  collectFromCourseFile(itemsMap, "src/data/reviewBank.ts", "review");
  collectFromCourseVocab(itemsMap);
  collectMorphologicalCourseForms(itemsMap);

  const items = Array.from(itemsMap.values());
  let wordCount = 0;
  let sentenceCount = 0;
  for (const item of items) {
    if (item.audio_type === "word") wordCount += 1;
    else sentenceCount += 1;
  }

  console.log(`Collected ${items.length} unique canonical audio assets:`);
  console.log(`  - word:     ${wordCount}`);
  console.log(`  - sentence: ${sentenceCount}`);
  console.log(`  - voice_id: ${voiceId}`);

  if (dryRun) {
    console.log("\n[dry-run] Sample (first 5 items):");
    for (const item of items.slice(0, 5)) {
      console.log(
        `  - [${item.audio_type}] "${item.source_text}" (${item.source_ref}) ipa="${item.ipa_auto}" -> ${item.r2_key}`
      );
    }

    if (process.env.DATABASE_URL) {
      try {
        const sql = neon(process.env.DATABASE_URL);
        const rows = await sql.query(
          "SELECT COUNT(*)::int AS count FROM audio_assets"
        );
        console.log(
          `\n[dry-run] Existing rows in Neon audio_assets: ${rows[0]?.count ?? 0}`
        );
      } catch (err) {
        console.log(
          `\n[dry-run] Could not query Neon audio_assets: ${
            err instanceof Error ? err.message : String(err)
          }`
        );
      }
    }
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      "ERROR: DATABASE_URL is not set. Configure it in .env.local or environment variables."
    );
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  const BATCH_SIZE = 500;
  let insertedCount = 0;

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE);
    const values = [];
    const placeholders = batch
      .map((item, idx) => {
        const base = idx * 7;
        values.push(
          item.text_hash,
          item.source_text,
          item.audio_type,
          item.source_ref,
          item.ipa_auto,
          item.voice_id,
          item.r2_key
        );
        return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, 'pending')`;
      })
      .join(", ");

    const res = await sql.query(
      `INSERT INTO audio_assets (text_hash, source_text, audio_type, source_ref, ipa_auto, voice_id, r2_key, status)
       VALUES ${placeholders}
       ON CONFLICT (text_hash) DO UPDATE
       SET ipa_auto = EXCLUDED.ipa_auto, updated_at = NOW()
       WHERE audio_assets.ipa_auto IS NULL
       RETURNING id`,
      values
    );
    insertedCount += res.length;
  }

  const skippedCount = items.length - insertedCount;
  console.log(
    `Sync complete: total=${items.length}, inserted=${insertedCount}, already_existed=${skippedCount}`
  );
}

main().catch((err) => {
  console.error("Sync failed:", err);
  process.exit(1);
});
