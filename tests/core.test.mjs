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

test("motor morfológico suporta verbos em -u, perfeito, optativo, particípios e gerúndio", async () => {
  const morph = await import("../src/lib/morphology.ts");

  const turu = { word: "turu-", stem: "turu", type: "u-stem" };
  assert.equal(morph.conjugateVerb(turu, "aorist", "3sg"), "turu");
  assert.equal(morph.conjugateVerb(turu, "present", "3sg"), "turua");
  assert.equal(morph.conjugateVerb(turu, "past", "3sg"), "turunë");
  assert.equal(morph.conjugateVerb(turu, "future", "3sg"), "turúva");
  assert.equal(morph.conjugateVerb(turu, "perfect", "1sg"), "utúrien");

  const tul = { word: "tul-", stem: "tul", type: "primary" };
  assert.equal(morph.conjugateVerb(tul, "perfect", "3sg"), "utúlië");
  assert.equal(morph.conjugateVerb(tul, "perfect", "1sg"), "utúlien");

  const hir = { word: "hir-", stem: "hir", type: "primary" };
  assert.equal(morph.buildOptative(hir, "2sg"), "nai hiruval");

  const mat = { word: "mat-", stem: "mat", type: "primary" };
  assert.equal(morph.buildActiveParticiple(mat), "mátila");
  assert.equal(morph.buildPassiveParticiple(mat), "matina");
  assert.equal(morph.buildGerund(mat), "matië");

  assert.equal(morph.buildActiveParticiple(turu), "turula");
  assert.equal(morph.buildPassiveParticiple(turu), "turuina");
  assert.equal(morph.buildGerund(turu), "turuyë");

  const linda = { word: "linda-", stem: "linda", type: "a-stem" };
  assert.equal(morph.buildActiveParticiple(linda), "lindaila");
  assert.equal(morph.buildGerund(linda), "lindarë");
});

test("currículo dos Blocos 3 e 4 tem 12 unidades, 4 blocos e 26 IDs únicos em LESSONS", () => {
  const lessonsSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "lessons.ts"),
    "utf8"
  );
  for (const id of [
    "licao-11-dativo-possessivo",
    "licao-12-instrumental-preposicoes",
    "licao-13-dual-partitivo",
    "licao-14-numerais-comparacao",
    "licao-15-negacao-perguntas-imperativo",
    "licao-16-possessivos-pronomes-plurais",
    "revisao-bloco-3",
    "licao-17-perfeito-verbos-u",
    "licao-18-optativo-condicional",
    "licao-19-demonstrativos-relativos-conjuncoes",
    "licao-20-adverbios-auxiliares",
    "licao-21-participios-gerundios",
    "licao-22-derivacao-frases-classicas",
    "revisao-bloco-4",
  ]) {
    assert.ok(lessonsSrc.includes(id), `deve conter '${id}'`);
  }
  assert.ok(lessonsSrc.includes("export const COURSE_BLOCKS"));

  const unitIds = [...lessonsSrc.matchAll(/\n\s{4}id:\s*(\d+),\n\s{4}title:\s*"Unidade /g)].map(
    (m) => Number(m[1])
  );
  assert.equal(unitIds.length, 12, "deve haver 12 unidades");

  const lessonIds = [
    ...lessonsSrc.matchAll(/\n\s{4}id:\s*"([^"]+)",\n\s{4}unit:\s*\d+/g),
  ].map((m) => m[1]);
  assert.equal(lessonIds.length, 26, "22 lições + 4 revisões de bloco = 26");
  assert.equal(new Set(lessonIds).size, lessonIds.length, "IDs devem ser únicos");
});

test("catálogo EN-UK cobre todos os blocos, unidades, lições, tópicos, pacotes e grupos gramaticais", () => {
  const catSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "i18nCatalog.ts"),
    "utf8"
  );
  const lessonsSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "lessons.ts"),
    "utf8"
  );
  const reviewSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "reviewBank.ts"),
    "utf8"
  );
  const grammarSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "grammar.ts"),
    "utf8"
  );
  const genSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "exerciseGenerator.ts"),
    "utf8"
  );
  const gamSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "gamification.ts"),
    "utf8"
  );

  // 4 blocks & 12 units
  for (let b = 1; b <= 4; b++) {
    assert.ok(catSrc.includes(`\n  ${b}: {`), `BLOCK_EN/UNIT_EN deve cobrir id ${b}`);
  }
  for (let u = 1; u <= 12; u++) {
    assert.ok(
      new RegExp(`UNIT_EN[\\s\\S]*?\\n  ${u}: \\{`).test(catSrc),
      `UNIT_EN deve cobrir unidade ${u}`
    );
  }

  // All 26 lesson IDs
  const lessonIds = [
    ...lessonsSrc.matchAll(/\n\s{4}id:\s*"([^"]+)",\n\s{4}unit:\s*\d+/g),
  ].map((m) => m[1]);
  assert.equal(lessonIds.length, 26);
  for (const id of lessonIds) {
    assert.ok(catSrc.includes(`"${id}": {`), `LESSON_EN deve cobrir '${id}'`);
  }

  // All 10 vocab packs
  const packIds = [...reviewSrc.matchAll(/id:\s*"(pack-[^"]+)"/g)].map((m) => m[1]);
  assert.equal(packIds.length, 10);
  for (const id of packIds) {
    assert.ok(catSrc.includes(`"${id}": {`), `VOCAB_PACK_EN deve cobrir '${id}'`);
  }

  // All 7 review topics
  const topicBlock = genSrc.match(/export const REVIEW_TOPICS[\s\S]*?\n\];/)?.[0] ?? "";
  const topicIds = [...topicBlock.matchAll(/^\s{4}id:\s*"([^"]+)",/gm)].map((m) => m[1]);
  assert.equal(topicIds.length, 7);
  for (const id of topicIds) {
    assert.ok(
      catSrc.includes(`"${id}": {`) || catSrc.includes(`\n  ${id}: {`),
      `REVIEW_TOPIC_EN deve cobrir '${id}'`
    );
  }

  // All 13 grammar groups
  const groupIds = [...grammarSrc.matchAll(/\n  \{\n    id:\s*"([^"]+)",/g)].map(
    (m) => m[1]
  );
  assert.equal(groupIds.length, 13);
  for (const id of groupIds) {
    assert.ok(catSrc.includes(`"${id}": {`), `GRAMMAR_GROUP_EN deve cobrir '${id}'`);
  }

  // Gamification EN-UK labels
  assert.ok(gamSrc.includes('Prata: "Silver"'));
  assert.ok(gamSrc.includes('Ouro: "Gold"'));
  assert.ok(gamSrc.includes("export function getLeagueLabel"));
  const titleEnCount = (gamSrc.match(/titleEn:\s*"[^"]+"/g) ?? []).length;
  assert.equal(titleEnCount, 20, "todos os 20 títulos élficos devem ter titleEn");
});

test("tradução EN-UK Etapa 2 cobre 100% da gramática, notas das unidades, exercícios curados e vocabulário", () => {
  const grammarPt = fs.readFileSync(
    path.join(ROOT, "src", "data", "grammar.ts"),
    "utf8"
  );
  const grammarEn = fs.readFileSync(
    path.join(ROOT, "src", "data", "grammarEn.ts"),
    "utf8"
  );
  const unitNotesEn = fs.readFileSync(
    path.join(ROOT, "src", "data", "unitNotesEn.ts"),
    "utf8"
  );
  const lessonsSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "lessons.ts"),
    "utf8"
  );
  const lessonExEn = fs.readFileSync(
    path.join(ROOT, "src", "data", "lessonExercisesEn.ts"),
    "utf8"
  );
  const reviewSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "reviewBank.ts"),
    "utf8"
  );
  const reviewExEn = fs.readFileSync(
    path.join(ROOT, "src", "data", "reviewExercisesEn.ts"),
    "utf8"
  );
  const vocabSrc = fs.readFileSync(
    path.join(ROOT, "src", "data", "courseVocab.ts"),
    "utf8"
  );

  // All grammar section IDs match 1:1
  const ptGroupIds = [...grammarPt.matchAll(/\n  \{\n    id:\s*"([^"]+)",/g)].map(
    (m) => m[1]
  );
  const enGroupIds = [...grammarEn.matchAll(/\n  \{\n    id:\s*"([^"]+)",/g)].map(
    (m) => m[1]
  );
  assert.deepEqual(enGroupIds, ptGroupIds, "GRAMMAR_GROUPS_EN deve ter os mesmos grupos");

  const ptSecIds = [...grammarPt.matchAll(/\n      \{\n        id:\s*"([^"]+)",/g)].map(
    (m) => m[1]
  );
  const enSecIds = [...grammarEn.matchAll(/\n      \{\n        id:\s*"([^"]+)",/g)].map(
    (m) => m[1]
  );
  assert.deepEqual(enSecIds, ptSecIds, "GRAMMAR_GROUPS_EN deve cobrir todas as seções 1:1");

  // All 12 unit grammar notes
  for (let u = 1; u <= 12; u++) {
    assert.ok(
      new RegExp(`\\n  ${u}: \\[`).test(unitNotesEn),
      `UNIT_NOTES_EN deve cobrir unidade ${u}`
    );
  }

  // All 147 curated lesson exercises
  const lessonExIds = [...lessonsSrc.matchAll(/id:\s*"(l\d+-ex\d+)"/g)].map(
    (m) => m[1]
  );
  assert.equal(lessonExIds.length, 147);
  for (const id of lessonExIds) {
    assert.ok(lessonExEn.includes(`"${id}": {`), `LESSON_EXERCISES_EN deve cobrir '${id}'`);
  }

  // All 72 review & vocab pack exercises
  const reviewExIds = [...reviewSrc.matchAll(/id:\s*"((?:rb|vn)\d+-ex\d+)"/g)].map(
    (m) => m[1]
  );
  assert.equal(reviewExIds.length, 72);
  for (const id of reviewExIds) {
    assert.ok(reviewExEn.includes(`"${id}": {`), `REVIEW_EXERCISES_EN deve cobrir '${id}'`);
  }

  // EN glosses present on courseVocab catalogs
  const nounCount = (vocabSrc.match(/ptSg:\s*"/g) ?? []).length;
  const nounEnCount = (vocabSrc.match(/enSg:\s*"/g) ?? []).length;
  assert.equal(nounEnCount, nounCount, "todos os substantivos devem ter enSg");

  const verbCount = (vocabSrc.match(/ptInf:\s*"/g) ?? []).length;
  const verbEnCount = (vocabSrc.match(/enInf:\s*"/g) ?? []).length;
  assert.equal(verbEnCount, verbCount, "todos os verbos devem ter enInf");

  const adjCount = (vocabSrc.match(/ptM:\s*"/g) ?? []).length;
  const adjEnCount = (vocabSrc.match(/\ben:\s*"/g) ?? []).length;
  assert.ok(adjEnCount >= adjCount, "adjetivos e catálogos devem ter glossa EN");
});

test("audioHash e migration 001_create_audio_assets.sql são válidos", async () => {
  const {
    normalizeAudioSourceText,
    classifyAudioType,
    buildR2Key,
  } = await import("../src/lib/audioHash.ts");

  assert.equal(normalizeAudioSourceText("  i   nér "), "i nér");
  assert.equal(classifyAudioType("elen"), "word");
  assert.equal(classifyAudioType("i nér túla"), "sentence");
  assert.equal(classifyAudioType("Namárië!"), "sentence");
  assert.equal(
    buildR2Key("word", "abc123"),
    "audio/word/abc123.mp3"
  );

  const migPath = path.join(
    ROOT,
    "db",
    "migrations",
    "001_create_audio_assets.sql"
  );
  assert.equal(fs.existsSync(migPath), true, "migration SQL deve existir");
  const sql = fs.readFileSync(migPath, "utf8");
  assert.ok(sql.includes("CREATE TABLE IF NOT EXISTS audio_assets"));
  assert.ok(sql.includes("idx_audio_assets_text_hash"));
  assert.ok(sql.includes("idx_audio_assets_status"));
});

test("lexemeMemory separa pendências de lexemas/regras e calcula próxima revisão", async () => {
  const mem = await import("../src/lib/lexemeMemory.ts");
  const nowMs = Date.now();
  const pastIso = new Date(nowMs - 2 * 60 * 60 * 1000).toISOString();
  const futureIso = new Date(nowMs + 8 * 60 * 60 * 1000).toISOString();

  const map = {
    "lex:elen": {
      id: "lex:elen",
      kind: "lexeme",
      rightCount: 1,
      wrongCount: 1,
      streak: 0,
      mastery: 1,
      halfLifeHours: 12,
      lastSeenAt: pastIso,
      nextReviewAt: pastIso,
    },
    "rule:case-genitive": {
      id: "rule:case-genitive",
      kind: "rule",
      rightCount: 1,
      wrongCount: 0,
      streak: 1,
      mastery: 2,
      halfLifeHours: 12,
      lastSeenAt: pastIso,
      nextReviewAt: pastIso,
    },
    "lex:alda": {
      id: "lex:alda",
      kind: "lexeme",
      rightCount: 3,
      wrongCount: 0,
      streak: 3,
      mastery: 4,
      halfLifeHours: 24,
      lastSeenAt: new Date(nowMs).toISOString(),
      nextReviewAt: futureIso,
    },
  };

  const summary = mem.getMemorySummary(map, nowMs);
  assert.equal(summary.dueLexemes, 1);
  assert.equal(summary.dueRules, 1);
  assert.equal(summary.dueForReview, 2);

  const dueRecords = mem.getDueMemoryRecords(map, nowMs);
  assert.equal(dueRecords.length, 2);
  assert.equal(mem.getNextScheduledReviewAt(map, nowMs), futureIso);
});

test("updateMemoryRecord reduz pendências após acerto e RULE_TO_LESSON cobre todas as regras", async () => {
  const mem = await import("../src/lib/lexemeMemory.ts");
  const now = new Date();
  const pastIso = new Date(now.getTime() - 4 * 60 * 60 * 1000).toISOString();

  const map = {
    "rule:tense-past": {
      id: "rule:tense-past",
      kind: "rule",
      rightCount: 1,
      wrongCount: 1,
      streak: 0,
      mastery: 1,
      halfLifeHours: 12,
      lastSeenAt: pastIso,
      nextReviewAt: pastIso,
    },
  };

  assert.equal(mem.getMemorySummary(map, now.getTime()).dueForReview, 1);

  // Simula acerto na revisão: pendência deve zerar
  map["rule:tense-past"] = mem.updateMemoryRecord(
    map["rule:tense-past"],
    "rule:tense-past",
    "rule",
    true,
    now
  );
  const after = mem.getMemorySummary(map, now.getTime());
  assert.equal(after.dueForReview, 0);
  assert.equal(after.dueRules, 0);

  const genSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "exerciseGenerator.ts"),
    "utf8"
  );
  for (const ruleId of [
    "rule:tense-past",
    "rule:tense-future",
    "rule:tense-aorist",
    "rule:tense-present",
    "rule:genitive",
    "rule:case-genitive",
    "rule:plural-r",
    "rule:plural-i",
    "rule:pronoun-1sg",
  ]) {
    assert.ok(
      genSrc.includes(`"${ruleId}":`),
      `RULE_TO_LESSON deve mapear ${ruleId}`
    );
  }
});

test("ptPrepWithNoun e ptPosseSg contraem preposições com artigos em português", async () => {
  const vocab = await import("../src/data/courseVocab.ts");
  const garden = {
    id: "lex:tarwa",
    word: "tarwa",
    unit: 1,
    ptSg: "jardim",
    ptPl: "jardins",
    enSg: "garden",
    enPl: "gardens",
    ptGender: "m",
    tags: ["place"],
  };
  const house = {
    id: "lex:coa",
    word: "coa",
    unit: 1,
    ptSg: "casa",
    ptPl: "casas",
    enSg: "house",
    enPl: "houses",
    ptGender: "f",
    tags: ["place"],
  };
  const etPrep = vocab.COURSE_PREPOSITIONS.find((p) => p.id === "prep:et");
  const orPrep = vocab.COURSE_PREPOSITIONS.find((p) => p.id === "prep:or");
  const nuPrep = vocab.COURSE_PREPOSITIONS.find((p) => p.id === "prep:nu");

  assert.equal(vocab.ptPrepWithNoun(etPrep, garden), "para fora do jardim");
  assert.equal(vocab.ptPrepWithNoun(etPrep, house), "para fora da casa");
  assert.equal(vocab.ptPrepWithNoun(orPrep, house), "acima da casa");
  assert.equal(vocab.ptPrepWithNoun(nuPrep, garden), "sob o jardim");
  assert.equal(vocab.ptPosseSg(garden), "pertencente ao jardim");
  assert.equal(vocab.ptPosseSg(house), "pertencente à casa");

  const migPath = path.join(
    ROOT,
    "db",
    "migrations",
    "003_create_exercise_reports.sql"
  );
  assert.equal(fs.existsSync(migPath), true, "migration 003 deve existir");
  const sql = fs.readFileSync(migPath, "utf8");
  assert.ok(sql.includes("CREATE TABLE IF NOT EXISTS exercise_reports"));
});

test("enunciados dinâmicos não expõem sufixos entre parênteses", () => {
  const genSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "exerciseGenerator.ts"),
    "utf8"
  );
  // caseLabel e tenseLabel não devem conter sufixos entre parênteses
  const caseLabelMatch = genSrc.match(/const caseLabel =[\s\S]*?;\n/);
  assert.ok(caseLabelMatch, "caseLabel deve existir");
  assert.equal(
    /\(-[a-z/]+\)/i.test(caseLabelMatch[0]),
    false,
    "caseLabel não deve conter sufixo entre parênteses"
  );

  // Listening de casos complementares não deve mencionar o nome do caso no enunciado
  assert.equal(
    genSrc.includes("Ouça a forma no caso"),
    false,
    "listening não deve revelar o caso no enunciado"
  );
});

test("gamification suporta níveis 1..100 com 20 Títulos Élficos a cada 5 níveis", () => {
  const gamSrc = fs.readFileSync(
    path.join(ROOT, "src", "lib", "gamification.ts"),
    "utf8"
  );
  assert.ok(gamSrc.includes("export const MAX_LEVEL = 100;"));
  const tierCount = (gamSrc.match(/minLevel:\s*\d+,\s*maxLevel:\s*\d+/g) ?? []).length;
  assert.equal(tierCount, 20, "deve haver 20 Títulos Élficos (a cada 5 níveis até 100)");
  assert.ok(gamSrc.includes("Aratar de Arda"));
  assert.ok(gamSrc.includes("Aratar of Arda"));
});

test("expandedVocab.json expande o vocabulário do curso com >400 novas palavras", () => {
  const expPath = path.join(ROOT, "src", "data", "expandedVocab.json");
  assert.equal(fs.existsSync(expPath), true, "expandedVocab.json deve existir");
  const exp = JSON.parse(fs.readFileSync(expPath, "utf8"));
  const total =
    (exp.nouns?.length ?? 0) +
    (exp.adjectives?.length ?? 0) +
    (exp.adverbs?.length ?? 0);
  assert.ok(total >= 400, `esperado >= 400 palavras expandidas, obteve ${total}`);
});
