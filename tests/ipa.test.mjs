import test from "node:test";
import assert from "node:assert/strict";
import {
  quenyaToIpa,
  quenyaWordToIpa,
  syllabifyQuenyaWord,
} from "../src/lib/quenyaIpa.ts";

test("monossílabos e dissílabos têm tônica na 1ª sílaba", () => {
  assert.equal(quenyaWordToIpa("nér"), "ˈneːr");
  assert.equal(quenyaWordToIpa("elen"), "ˈelen");
  assert.equal(quenyaWordToIpa("alda"), "ˈalda");
  assert.equal(quenyaWordToIpa("lómë"), "ˈloːme");
  assert.equal(quenyaWordToIpa("Quenya"), "ˈkʷeɲa");
  assert.equal(quenyaWordToIpa("Manwë"), "ˈmanwe");
  assert.equal(quenyaWordToIpa("anga"), "ˈaŋɡa");
});

test("trissílabos respeitam peso da penúltima sílaba", () => {
  assert.equal(quenyaWordToIpa("coassë"), "koˈasːe");
  assert.equal(quenyaWordToIpa("ciryanna"), "kirˈjanːa");
  assert.equal(quenyaWordToIpa("Valinor"), "ˈvalinor");
  assert.equal(quenyaWordToIpa("hwirya"), "ˈʍirja");
  assert.equal(quenyaWordToIpa("tengwa"), "ˈteŋɡwa");
});

test("palavras de 4+ sílabas aplicam regra de tônica corretamente", () => {
  assert.equal(quenyaWordToIpa("Namárië"), "naˈmaːrie");
  assert.equal(quenyaWordToIpa("utúlien"), "uˈtuːlien");
  assert.equal(quenyaWordToIpa("Silmarilli"), "silmaˈrilːi");
  assert.equal(quenyaWordToIpa("Eärendil"), "eaˈrendil");
  assert.equal(quenyaWordToIpa("ancalima"), "aŋˈkalima");
});

test("ditongos são tratados como núcleo único pesado, diferente de hiatos", () => {
  const aiya = syllabifyQuenyaWord("Aiya");
  assert.deepEqual(aiya.syllables, ["ai", "ja"]);
  assert.equal(aiya.stressIndex, 0);

  const namarie = syllabifyQuenyaWord("Namárië");
  assert.deepEqual(namarie.syllables, ["na", "maː", "ri", "e"]);
  assert.equal(namarie.stressIndex, 1);

  assert.equal(quenyaWordToIpa("laurë"), "ˈlaure");
  assert.equal(quenyaWordToIpa("huinë"), "ˈhuine");
  assert.equal(quenyaWordToIpa("melda"), "ˈmelda");
});

test("dígrafos, encontros consonantais e geminadas", () => {
  assert.equal(quenyaWordToIpa("hyarmen"), "ˈçarmen");
  assert.equal(quenyaWordToIpa("hlócë"), "ˈl̥oːke");
  assert.equal(quenyaWordToIpa("hrívë"), "ˈr̥iːve");
  assert.equal(quenyaWordToIpa("tyelma"), "ˈtʲelma");
  assert.equal(quenyaWordToIpa("nyárë"), "ˈɲaːre");
  assert.equal(quenyaWordToIpa("lyúma"), "ˈʎuːma");
  assert.equal(quenyaWordToIpa("namba"), "ˈnamba");
  assert.equal(quenyaWordToIpa("anca"), "ˈaŋka");
  assert.equal(quenyaWordToIpa("eccë"), "ˈekːe");
  assert.equal(quenyaWordToIpa("tatta"), "ˈtatːa");
});

test("limpeza lexicográfica do Eldamo", () => {
  assert.equal(quenyaWordToIpa("(a)lá"), "ˈalaː");
  assert.equal(quenyaWordToIpa("elen¹"), "ˈelen");
  assert.equal(quenyaWordToIpa("*alda"), "ˈalda");
  assert.equal(quenyaWordToIpa("lōmë"), "ˈloːme");
});

test("frases inteiras preservam pontuação e espaços", () => {
  assert.equal(
    quenyaToIpa("Aiya Eärendil, elenion ancalima!"),
    "ˈaija eaˈrendil, eˈlenion aŋˈkalima!"
  );
  assert.equal(quenyaToIpa("I nér túla."), "ˈi ˈneːr ˈtuːla.");
});
