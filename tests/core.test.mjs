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

test("adaptação fonética Quenya funciona para perfis FI e PT-BR", async () => {
  const audio = await import("../src/lib/audio.ts");

  assert.equal(audio.quenyaToFinnishTTS("Namárië!"), "namaarije");
  assert.equal(audio.quenyaToFinnishTTS("elen"), "elen");
  assert.equal(audio.quenyaToFinnishTTS("Quenya"), "kuenja");
  assert.equal(audio.quenyaToFinnishTTS("lómë"), "loome");

  assert.equal(audio.quenyaToPtBrTTS("Namárië!"), "namáriê");
  assert.equal(audio.quenyaToPtBrTTS("elen"), "elen");
  assert.equal(audio.quenyaToPtBrTTS("Quenya"), "cuenia");
  assert.equal(audio.quenyaToPtBrTTS("lómë"), "lômê");
});

test("isPiperConfigBlobValid rejeita configs vazios/truncados e aceita JSON válido", async () => {
  const audio = await import("../src/lib/audio.ts");

  assert.equal(await audio.isPiperConfigBlobValid(new Blob([""])), false);
  assert.equal(await audio.isPiperConfigBlobValid(new Blob(["{"])), false);
  assert.equal(
    await audio.isPiperConfigBlobValid(
      new Blob([JSON.stringify({ audio: {}, espeak: {} })])
    ),
    false
  );
  assert.equal(
    await audio.isPiperConfigBlobValid(
      new Blob([
        JSON.stringify({
          audio: { sample_rate: 22050, quality: "medium" },
          espeak: { voice: "fi" },
        }),
      ])
    ),
    true
  );
});

test("setTtsVoiceProfile e getTtsVoiceProfile persistem e notificam troca de voz", async () => {
  const audio = await import("../src/lib/audio.ts");
  const originalWindow = globalThis.window;
  const store = new Map();
  const events = [];

  globalThis.window = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => {
        store.set(key, String(value));
      },
    },
    dispatchEvent: (event) => {
      events.push(event);
      return true;
    },
  };

  try {
    assert.equal(audio.getTtsVoiceProfile(), "fi");

    audio.setTtsVoiceProfile("pt-BR");
    assert.equal(audio.getTtsVoiceProfile(), "pt-BR");
    assert.equal(store.get("neoquenya_tts_voice"), "pt-BR");
    assert.equal(events.at(-1)?.type, audio.TTS_VOICE_CHANGE_EVENT);
    assert.equal(events.at(-1)?.detail, "pt-BR");

    audio.setTtsVoiceProfile("fi");
    assert.equal(audio.getTtsVoiceProfile(), "fi");
    assert.equal(store.get("neoquenya_tts_voice"), "fi");
    assert.equal(events.at(-1)?.type, audio.TTS_VOICE_CHANGE_EVENT);
    assert.equal(events.at(-1)?.detail, "fi");
  } finally {
    if (originalWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = originalWindow;
    }
  }
});
