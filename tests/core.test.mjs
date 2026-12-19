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

test("motor morfológico suporta casos complementares, dual, partitivo, possessivos, plurais verbais e imperativo", async () => {
  const morph = await import("../src/lib/morphology.ts");

  assert.equal(morph.inflectDative("meldo"), "meldon");
  assert.equal(morph.inflectDative("atar"), "ataren");
  assert.equal(morph.inflectPossessive("alda"), "aldava");
  assert.equal(morph.inflectPossessive("aran"), "aranwa");
  assert.equal(morph.inflectInstrumental("cirma"), "cirmanen");
  assert.equal(morph.inflectInstrumental("macil"), "macilenen");

  assert.equal(morph.inflectDual("hen", "hend", true), "hendu");
  assert.equal(morph.inflectDual("cirya"), "ciryat");
  assert.equal(morph.inflectDual("má"), "mát");
  assert.equal(morph.inflectPartitivePlural("alda"), "aldali");
  assert.equal(morph.inflectPartitivePlural("elen"), "eleneli");

  assert.equal(morph.inflectPossessiveSuffix("coa", "1sg"), "coanya");
  assert.equal(morph.inflectPossessiveSuffix("parma", "2sg"), "parmalya");
  assert.equal(morph.inflectPossessiveSuffix("elen", "1sg"), "elenenya");
  assert.equal(
    morph.conjugateVerb(
      { word: "cen-", stem: "cen", type: "primary" },
      "present",
      "1pl-excl"
    ),
    "cénalmë"
  );
  assert.equal(
    morph.conjugateVerb(
      { word: "linda-", stem: "linda", type: "a-stem" },
      "present",
      "3pl"
    ),
    "líndantë"
  );
  assert.equal(
    morph.buildImperative({ word: "tul-", stem: "tul", type: "primary" }),
    "á tulë"
  );
  assert.equal(
    morph.buildImperative({ word: "mat-", stem: "mat", type: "primary" }, true),
    "áva matë"
  );
});

test("currículo do Bloco 3 tem 9 unidades, 3 blocos e IDs únicos em LESSONS", () => {
  const lessonsSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "lessons.ts"),
    "utf8"
  );
  assert.ok(lessonsSrc.includes("licao-11-dativo-possessivo"));
  assert.ok(lessonsSrc.includes("licao-12-instrumental-preposicoes"));
  assert.ok(lessonsSrc.includes("licao-13-dual-partitivo"));
  assert.ok(lessonsSrc.includes("licao-14-numerais-comparacao"));
  assert.ok(lessonsSrc.includes("licao-15-negacao-perguntas-imperativo"));
  assert.ok(lessonsSrc.includes("licao-16-possessivos-pronomes-plurais"));
  assert.ok(lessonsSrc.includes("revisao-bloco-3"));
  assert.ok(lessonsSrc.includes("export const COURSE_BLOCKS"));

  const lessonIds = [
    ...lessonsSrc.matchAll(/\n\s{4}id:\s*"([^"]+)",\n\s{4}unit:\s*\d+/g),
  ].map((m) => m[1]);
  assert.equal(lessonIds.length, 19, "16 lições + 3 revisões de bloco = 19");
  assert.equal(new Set(lessonIds).size, lessonIds.length, "IDs devem ser únicos");
});
