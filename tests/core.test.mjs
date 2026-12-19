import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

function normalizeForSearch(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function cleanAnswer(text) {
  return normalizeForSearch(text)
    .replace(/[.,!?;:"'()¡¿]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

test("lexicon.json e lexicon-meta.json existem e são válidos", () => {
  const lexPath = path.join(ROOT, "public", "data", "lexicon.json");
  const metaPath = path.join(ROOT, "public", "data", "lexicon-meta.json");

  assert.equal(fs.existsSync(lexPath), true, "lexicon.json deve existir");
  assert.equal(fs.existsSync(metaPath), true, "lexicon-meta.json deve existir");

  const lexicon = JSON.parse(fs.readFileSync(lexPath, "utf8"));
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));

  assert.ok(Array.isArray(lexicon), "lexicon deve ser um array");
  assert.equal(
    lexicon.length,
    meta.totalEntries,
    "contagem em lexicon.json deve bater com lexicon-meta.json"
  );
  assert.ok(lexicon.length > 5000, "léxico deve conter mais de 5000 entradas");

  const sample = lexicon[0];
  assert.ok(sample.id && sample.word && sample.lang && sample.speech && sample.gloss);
});

test("léxico contém verbetes clássicos essenciais de Quenya", () => {
  const lexPath = path.join(ROOT, "public", "data", "lexicon.json");
  const lexicon = JSON.parse(fs.readFileSync(lexPath, "utf8"));
  const words = new Set(lexicon.map((e) => normalizeForSearch(e.word)));

  for (const expected of ["elen", "alda", "namarie", "aiya", "parma", "lome"]) {
    assert.ok(words.has(expected), `deve conter o verbete '${expected}'`);
  }
});

test("normalização ignora acentos e pontuação na validação de respostas", () => {
  assert.equal(cleanAnswer("Namárië!"), cleanAnswer("namarie"));
  assert.equal(cleanAnswer("  i   nér. "), cleanAnswer("i ner"));
  assert.equal(cleanAnswer("Cénan i elen"), cleanAnswer("cenan i elen"));
});

test("arquivos PWA (manifest.json, sw.js, icon.svg) existem e são válidos", () => {
  const manifestPath = path.join(ROOT, "public", "manifest.json");
  const swPath = path.join(ROOT, "public", "sw.js");
  const iconPath = path.join(ROOT, "public", "icon.svg");

  assert.equal(fs.existsSync(manifestPath), true);
  assert.equal(fs.existsSync(swPath), true);
  assert.equal(fs.existsSync(iconPath), true);

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifest.lang, "pt-BR");
  assert.equal(manifest.start_url, "/");
});

test("motor morfológico flexiona plurais, casos, adjetivos e verbos corretamente", async () => {
  const morph = await import("../src/lib/morphology.ts");

  assert.equal(morph.pluralizeNoun("alda"), "aldar");
  assert.equal(morph.pluralizeNoun("lassë"), "lassi");
  assert.equal(morph.pluralizeNoun("elen"), "eleni");
  assert.equal(morph.pluralizeNoun("nér", "ner"), "neri");

  assert.equal(morph.inflectGenitive("aran"), "arano");
  assert.equal(morph.inflectGenitive("parma"), "parmo");
  assert.equal(morph.inflectAllative("coa"), "coanna");
  assert.equal(morph.inflectAllative("elen"), "elenenna");
  assert.equal(morph.inflectLocative("coa"), "coassë");
  assert.equal(morph.inflectAblative("coa"), "coallo");

  assert.equal(morph.pluralizeAdjective("vanima"), "vanimë");
  assert.equal(morph.pluralizeAdjective("carnë"), "carni");

  assert.equal(
    morph.conjugateVerb(
      { word: "cen-", stem: "cen", type: "primary" },
      "present",
      "1sg"
    ),
    "cénan"
  );
  assert.equal(
    morph.conjugateVerb(
      { word: "linda-", stem: "linda", type: "a-stem" },
      "future",
      "2sg"
    ),
    "linduval"
  );
});

test("memória granular atualiza domínio, streak e probabilidade de lembrança", async () => {
  const mem = await import("../src/lib/lexemeMemory.ts");
  const t0 = new Date("2026-12-10T10:00:00.000Z");

  const r1 = mem.updateMemoryRecord(undefined, "lex:parma", "lexeme", true, t0);
  assert.equal(r1.rightCount, 1);
  assert.equal(r1.streak, 1);
  assert.equal(r1.mastery, 0.5);

  const r2 = mem.updateMemoryRecord(r1, "lex:parma", "lexeme", true, t0);
  assert.equal(r2.rightCount, 2);
  assert.equal(r2.streak, 2);
  assert.equal(r2.mastery, 1.5);
  assert.ok(r2.halfLifeHours > r1.halfLifeHours);

  const r3 = mem.updateMemoryRecord(r2, "lex:parma", "lexeme", false, t0);
  assert.equal(r3.wrongCount, 1);
  assert.equal(r3.streak, 0);
  assert.ok(r3.mastery < r2.mastery);

  const p0 = mem.computeRecallProbability(r2, t0.getTime());
  const pLater = mem.computeRecallProbability(
    r2,
    t0.getTime() + r2.halfLifeHours * 60 * 60 * 1000
  );
  assert.ok(Math.abs(p0 - 1) < 1e-6);
  assert.ok(Math.abs(pLater - 0.5) < 1e-6);
});

test("quenyaToFinnishTTS restaura regras da v2.4 e permite regras extras", async () => {
  const audio = await import("../src/lib/audio.ts");

  assert.equal(audio.quenyaToFinnishTTS("Namárië!"), "namaarijee");
  assert.equal(audio.quenyaToFinnishTTS("lómë"), "loomee");
  assert.equal(audio.quenyaToFinnishTTS("Quenya"), "kvenja");
  assert.equal(audio.quenyaToFinnishTTS("Manwë"), "manvee");
  assert.equal(audio.quenyaToFinnishTTS("hwirya"), "hvirja");
  assert.equal(audio.quenyaToFinnishTTS("Eärendil"), "earendil");
  assert.equal(audio.quenyaToFinnishTTS("Eämbar²"), "eambar");
  assert.equal(audio.quenyaToFinnishTTS("Erusēn"), "eruseen");

  // Suporte a ampliação futura via extraRules
  assert.equal(
    audio.quenyaToFinnishTTS("anga", [
      { pattern: /ng/g, replacement: "ngg", description: "ng medial com g" },
    ]),
    "angga"
  );
});

test("preprocessSupertonicText envolve texto em <fi> e garante pontuação final", async () => {
  const st = await import("../src/lib/supertonicTts.ts");

  assert.equal(st.preprocessSupertonicText("namaarijee"), "<fi>namaarijee.</fi>");
  assert.equal(st.preprocessSupertonicText("elen!"), "<fi>elen!</fi>");
  assert.equal(st.preprocessSupertonicText("   "), "");
});

test("encodePcm16Wav gera WAV PCM 16-bit mono 44100 Hz válido", async () => {
  const st = await import("../src/lib/supertonicTts.ts");
  const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
  const buf = st.encodePcm16Wav(samples, 44100);
  const view = new DataView(buf);

  assert.equal(buf.byteLength, 44 + samples.length * 2);
  const riff = String.fromCharCode(
    view.getUint8(0),
    view.getUint8(1),
    view.getUint8(2),
    view.getUint8(3)
  );
  const wave = String.fromCharCode(
    view.getUint8(8),
    view.getUint8(9),
    view.getUint8(10),
    view.getUint8(11)
  );
  assert.equal(riff, "RIFF");
  assert.equal(wave, "WAVE");
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 1); // mono
  assert.equal(view.getUint32(24, true), 44100);
  assert.equal(view.getUint16(34, true), 16); // 16-bit
});

test("isValidSupertonicJsonBlob valida tts.json, unicode_indexer.json e voice_F1.json", async () => {
  const st = await import("../src/lib/supertonicTts.ts");

  assert.equal(
    await st.isValidSupertonicJsonBlob(new Blob([""]), "tts.json"),
    false
  );
  assert.equal(
    await st.isValidSupertonicJsonBlob(new Blob(["{"]), "tts.json"),
    false
  );
  assert.equal(
    await st.isValidSupertonicJsonBlob(
      new Blob([
        JSON.stringify({
          ae: { sample_rate: 44100, base_chunk_size: 512 },
          ttl: { chunk_compress_factor: 6, latent_dim: 24 },
          pad: "012345678901234567890123456789",
        }),
      ]),
      "tts.json"
    ),
    true
  );

  assert.equal(
    await st.isValidSupertonicJsonBlob(
      new Blob([JSON.stringify([0, 1, 2])]),
      "unicode_indexer.json"
    ),
    false
  );
  assert.equal(
    await st.isValidSupertonicJsonBlob(
      new Blob([JSON.stringify(new Array(256).fill(0))]),
      "unicode_indexer.json"
    ),
    true
  );

  assert.equal(
    await st.isValidSupertonicJsonBlob(
      new Blob([
        JSON.stringify({
          style_ttl: { dims: [1, 1, 2], data: [[[0.1, 0.2]]] },
          style_dp: { dims: [1, 1, 2], data: [[[0.3, 0.4]]] },
        }),
      ]),
      "voice_F1.json"
    ),
    true
  );
});

test("src/lib/audio.ts não referencia vozes masculinas ou piper-tts-web", () => {
  const audioSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "audio.ts"),
    "utf8"
  );
  assert.equal(/harri/i.test(audioSrc), false, "não deve referenciar harri");
  assert.equal(/faber/i.test(audioSrc), false, "não deve referenciar faber");
  assert.equal(
    /piper-tts-web/i.test(audioSrc),
    false,
    "não deve referenciar piper-tts-web"
  );
});

test("warmOfflineVoiceIfCached e prefetchQuenyaAudio são seguros sem DOM", async () => {
  const audio = await import("../src/lib/audio.ts");
  assert.equal(typeof audio.warmOfflineVoiceIfCached, "function");
  assert.equal(typeof audio.prefetchQuenyaAudio, "function");
  assert.doesNotThrow(() => audio.warmOfflineVoiceIfCached());
  assert.doesNotThrow(() =>
    audio.prefetchQuenyaAudio([{ text: "elen" }, { text: "namárië", slow: true }])
  );
});
