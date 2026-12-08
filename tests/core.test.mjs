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
