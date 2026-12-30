import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  buildAzureSsml,
  escapeXml,
  extractVoiceLang,
} from "../src/lib/tts/azureProvider.ts";
import { quenyaToFinnishForEdge } from "../src/lib/tts/edgeProvider.ts";
import { buildPublicR2Url } from "../src/lib/r2.ts";
import {
  computeAudioHashBrowser,
  resolveUrlFromManifest,
} from "../src/lib/audioHash.ts";

test("extractVoiceLang extrai idioma corretamente com fallback", () => {
  assert.equal(extractVoiceLang("fi-FI-NooraNeural"), "fi-FI");
  assert.equal(extractVoiceLang("pt-BR-FranciscaNeural"), "pt-BR");
  assert.equal(extractVoiceLang("invalid"), "fi-FI");
});

test("escapeXml escapa caracteres especiais XML", () => {
  assert.equal(
    escapeXml(`a & b < c > d "e" 'f'`),
    "a &amp; b &lt; c &gt; d &quot;e&quot; &apos;f&apos;"
  );
});

test("buildAzureSsml gera SSML válido para palavra única e frase", () => {
  const wordSsml = buildAzureSsml({
    text: "Namárië",
    ipa: "naˈmaːrie",
    voiceId: "fi-FI-NooraNeural",
  });
  assert.ok(wordSsml.includes('xml:lang="fi-FI"'));
  assert.ok(wordSsml.includes('<voice name="fi-FI-NooraNeural">'));
  assert.ok(
    wordSsml.includes('<phoneme alphabet="ipa" ph="naˈmaːrie">Namárië</phoneme>')
  );

  const sentenceSsml = buildAzureSsml({
    text: "I nér túla.",
    ipa: "ˈi ˈneːr ˈtuːla.",
    voiceId: "fi-FI-NooraNeural",
  });
  assert.ok(sentenceSsml.includes('<phoneme alphabet="ipa" ph="ˈi">I</phoneme>'));
  assert.ok(
    sentenceSsml.includes('<phoneme alphabet="ipa" ph="ˈneːr">nér</phoneme>')
  );
  assert.ok(
    sentenceSsml.includes('<phoneme alphabet="ipa" ph="ˈtuːla">túla</phoneme>.')
  );
});

test("buildPublicR2Url monta URL versionada corretamente", () => {
  assert.equal(
    buildPublicR2Url("audio/word/abc.mp3", 2, "https://cdn.example.com/"),
    "https://cdn.example.com/audio/word/abc.mp3?v=2"
  );
  assert.equal(
    buildPublicR2Url("audio/word/abc.mp3", 1, "https://cdn.example.com"),
    "https://cdn.example.com/audio/word/abc.mp3?v=1"
  );
});

test("computeAudioHashBrowser e resolveUrlFromManifest funcionam de forma consistente", async () => {
  const hash = await computeAudioHashBrowser("word", "Namárië");
  const expected = createHash("sha256").update("word:Namárië").digest("hex");
  assert.equal(hash, expected);

  const manifest = {
    generatedAt: "2026-12-20T00:00:00.000Z",
    baseUrl: "https://audio.neoquenya.dev",
    items: {
      [hash]: { k: `audio/word/${hash}.mp3`, v: 3 },
    },
  };

  assert.equal(
    resolveUrlFromManifest(manifest, hash),
    `https://audio.neoquenya.dev/audio/word/${hash}.mp3?v=3`
  );
  assert.equal(resolveUrlFromManifest(manifest, "missing"), null);
});

test("Service Worker sw.js suporta cache de áudio R2 com versionamento e manifesto", () => {
  const swPath = path.resolve(import.meta.dirname, "..", "public", "sw.js");
  const swContent = fs.readFileSync(swPath, "utf8");

  assert.ok(swContent.includes("AUDIO_CACHE_NAME"));
  assert.ok(swContent.includes('url.pathname.includes("/audio/")'));
  assert.ok(swContent.includes('url.pathname.endsWith(".mp3")'));
  assert.ok(swContent.includes("keyUrl.search !== url.search"));
  assert.ok(swContent.includes("/data/audio-manifest.json"));
});

test("quenyaToFinnishForEdge converte gw para gu em vez de gv", () => {
  assert.equal(quenyaToFinnishForEdge("tengwesta"), "tengguesta");
  assert.equal(quenyaToFinnishForEdge("tengwa"), "tenggua");
  assert.equal(quenyaToFinnishForEdge("Ingwë"), "ingguee");
  assert.equal(quenyaToFinnishForEdge("lingwë"), "lingguee");
});

test("quenyaToFinnishForEdge converte or para oor para evitar soletração", () => {
  assert.equal(quenyaToFinnishForEdge("or"), "oor");
  assert.equal(quenyaToFinnishForEdge("or-"), "oor");
  assert.equal(quenyaToFinnishForEdge("or i oron"), "oor i oron");
});
