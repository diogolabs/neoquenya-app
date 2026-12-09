#!/usr/bin/env python3
"""
ETL para extrair o léxico de Quenya (Q.) e Neo-Quenya (ᴺQ.) do eldamo-data.xml
e gerar os arquivos JSON usados pelo aplicativo web.

Fonte: Eldamo (https://eldamo.org/) — Paul Strack (CC BY 4.0)
"""

from __future__ import annotations

import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_XML_PATH = ROOT_DIR / "referencias" / "eldamo" / "src" / "data" / "eldamo-data.xml"
OUTPUT_DIR = ROOT_DIR / "public" / "data"
GLOSSARY_PATH = ROOT_DIR / "data" / "pt_glossary.json"
CACHE_PATH = ROOT_DIR / "data" / "pt_translations_cache.json"
LEXICON_OUT = OUTPUT_DIR / "lexicon.json"
META_OUT = OUTPUT_DIR / "lexicon-meta.json"

EXCLUDED_SPEECH = {"phoneme", "phonetic-rule", "phonetic-group", "grammar", "text"}
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def clean_notes(raw_text: str | None, max_len: int = 600) -> str:
    """Remove marcações HTML/XML e comentários editoriais internos (@@@)."""
    if not raw_text:
        return ""
    text = html.unescape(raw_text)
    # Remove anotações internas de revisão do Eldamo (ex: @@@ revisit)
    if "@@@" in text:
        text = text.split("@@@", 1)[0]
    text = TAG_RE.sub(" ", text)
    text = WS_RE.sub(" ", text).strip()
    if len(text) > max_len:
        text = text[: max_len - 1].rstrip() + "…"
    return text


def extract_refs(word_el: ET.Element, limit: int = 8) -> list[str]:
    """Extrai referências bibliográficas diretas (<ref source='...'>)."""
    refs: list[str] = []
    seen: set[str] = set()
    for ref_el in word_el.findall("ref"):
        src = ref_el.get("source")
        if src and src not in seen:
            seen.add(src)
            refs.append(src)
            if len(refs) >= limit:
                break
    return refs


def extract_roots(word_el: ET.Element, limit: int = 6) -> list[str]:
    """Extrai derivações e elementos etimológicos diretos (<deriv> e <element>)."""
    roots: list[str] = []
    seen: set[str] = set()

    for deriv_el in word_el.findall("deriv"):
        v = deriv_el.get("v")
        lang = deriv_el.get("l")
        if v:
            label = f"{lang.upper()}. {v}" if lang else v
            if label not in seen:
                seen.add(label)
                roots.append(label)

    for elem_el in word_el.findall("element"):
        v = elem_el.get("v")
        lang = elem_el.get("l")
        form = elem_el.get("form")
        if v:
            label = f"{lang.upper()}. {v}" if lang else v
            if form:
                label = f"{label} ({form})"
            if label not in seen:
                seen.add(label)
                roots.append(label)

    return roots[:limit]


def load_pt_glossary() -> dict[str, str]:
    merged: dict[str, str] = {}
    if CACHE_PATH.exists():
        with CACHE_PATH.open("r", encoding="utf-8") as f:
            raw_cache: dict[str, str] = json.load(f)
        for k, v in raw_cache.items():
            if k and v:
                merged[k.strip().lower()] = v.strip()

    if GLOSSARY_PATH.exists():
        with GLOSSARY_PATH.open("r", encoding="utf-8") as f:
            raw: dict[str, str] = json.load(f)
        for k, v in raw.items():
            if k and v:
                merged[k.strip().lower()] = v.strip()
    return merged


def translate_gloss_pt(gloss: str, glossary: dict[str, str]) -> str:
    """Traduz glosas em inglês para PT-BR usando cache completo + glossário curado."""
    if not gloss or not glossary:
        return ""

    raw_lower = gloss.strip().lower()
    if raw_lower in glossary:
        return glossary[raw_lower]

    # Remove marcadores editoriais entre colchetes e asteriscos iniciais
    cleaned = re.sub(r"\[[^\]]+\]", "", gloss).replace("*", "").strip()
    lower_full = cleaned.lower().strip(" .!")
    if lower_full in glossary:
        return glossary[lower_full]
    if lower_full.startswith("to ") and lower_full[3:].strip() in glossary:
        return glossary[lower_full[3:].strip()]

    parts = re.split(r"[;,]", cleaned)
    translated_parts: list[str] = []
    for part in parts:
        p = part.strip().lower()
        p = re.sub(r"\([^)]*\)", "", p).strip(" .!")
        if not p:
            continue
        if p in glossary:
            val = glossary[p]
            if val not in translated_parts:
                translated_parts.append(val)
        elif p.startswith("to ") and p[3:].strip() in glossary:
            val = glossary[p[3:].strip()]
            if val not in translated_parts:
                translated_parts.append(val)
        elif p.startswith("a ") and p[2:].strip() in glossary:
            val = glossary[p[2:].strip()]
            if val not in translated_parts:
                translated_parts.append(val)

    return ", ".join(translated_parts[:3])


def build_lexicon(xml_path: Path) -> None:
    if not xml_path.exists():
        print(f"Erro: arquivo XML não encontrado em {xml_path}", file=sys.stderr)
        sys.exit(1)

    glossary = load_pt_glossary()
    print(f"Lendo {xml_path} (glossário PT-BR: {len(glossary)} termos)...")
    tree = ET.parse(xml_path)
    root = tree.getroot()
    eldamo_version = root.get("version", "desconhecida")

    entries: list[dict] = []
    seen_ids: set[str] = set()
    q_count = 0
    nq_count = 0
    deprecated_count = 0
    translated_pt_count = 0

    for idx, word_el in enumerate(root.iter("word")):
        lang = word_el.get("l")
        if lang not in ("q", "nq"):
            continue

        word = (word_el.get("v") or "").strip()
        gloss = (word_el.get("gloss") or "").strip()
        speech = (word_el.get("speech") or "").strip()

        if not word or not gloss:
            continue
        if speech in EXCLUDED_SPEECH:
            continue

        page_id = word_el.get("page-id") or f"{lang}-{idx}"
        if page_id in seen_ids:
            page_id = f"{page_id}-{idx}"
        seen_ids.add(page_id)

        mark = (word_el.get("mark") or "").strip()
        is_deprecated = (word_el.find("deprecated") is not None) or ("⚠️" in mark)

        notes_el = word_el.find("notes")
        notes_raw = "".join(notes_el.itertext()) if notes_el is not None else ""
        notes = clean_notes(notes_raw)

        entry: dict = {
            "id": page_id,
            "word": word,
            "lang": lang,
            "speech": speech or "?",
            "gloss": gloss,
        }

        gloss_pt = translate_gloss_pt(gloss, glossary)
        if gloss_pt:
            entry["glossPt"] = gloss_pt
            translated_pt_count += 1

        stem = (word_el.get("stem") or "").strip()
        if stem:
            entry["stem"] = stem
        if mark:
            entry["mark"] = mark
        if is_deprecated:
            entry["deprecated"] = True
            deprecated_count += 1

        created = (word_el.get("created") or "").strip()
        if created:
            entry["created"] = created

        if notes:
            entry["notes"] = notes

        refs = extract_refs(word_el)
        if refs:
            entry["refs"] = refs

        roots = extract_roots(word_el)
        if roots:
            entry["roots"] = roots

        entries.append(entry)
        if lang == "q":
            q_count += 1
        else:
            nq_count += 1

    # Ordenação alfabética case-insensitive por palavra
    entries.sort(key=lambda item: item["word"].casefold())

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with LEXICON_OUT.open("w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, separators=(",", ":"))

    meta = {
        "source": "Eldamo (Elvish Data Model) — Paul Strack",
        "sourceUrl": "https://eldamo.org/",
        "license": "CC BY 4.0",
        "eldamoVersion": eldamo_version,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "totalEntries": len(entries),
        "quenyaCount": q_count,
        "neoQuenyaCount": nq_count,
        "deprecatedCount": deprecated_count,
        "translatedPtCount": translated_pt_count,
    }
    with META_OUT.open("w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    size_mb = LEXICON_OUT.stat().st_size / (1024 * 1024)
    print(f"Léxico gerado em {LEXICON_OUT} ({size_mb:.2f} MB)")
    print(
        f"Total: {len(entries)} entradas (Q.: {q_count}, ᴺQ.: {nq_count}, ⚠️: {deprecated_count}, PT-BR: {translated_pt_count})"
    )


if __name__ == "__main__":
    xml_arg = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_XML_PATH
    build_lexicon(xml_arg)
