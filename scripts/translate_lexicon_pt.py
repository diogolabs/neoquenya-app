#!/usr/bin/env python3
"""
Traduz em lote todas as glosas únicas de public/data/lexicon.json (EN -> PT-BR)
e salva o resultado em data/pt_translations_cache.json para uso pelo build_lexicon.py.
"""

from __future__ import annotations

import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
LEXICON_PATH = ROOT_DIR / "public" / "data" / "lexicon.json"
GLOSSARY_PATH = ROOT_DIR / "data" / "pt_glossary.json"
CACHE_PATH = ROOT_DIR / "data" / "pt_translations_cache.json"

ENDPOINT = "https://clients5.google.com/translate_a/t"
BATCH_SIZE = 25
DELAY_SECONDS = 0.5


def translate_batch(texts: list[str]) -> list[str]:
    joined = "\n".join(t.replace("\n", " ").strip() for t in texts)
    params = urllib.parse.urlencode(
        {
            "client": "dict-chrome-ex",
            "sl": "en",
            "tl": "pt",
            "q": joined,
        }
    )
    url = f"{ENDPOINT}?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    # clients5 retorna ["texto traduzido"] para uma string
    translated_full = data[0] if isinstance(data, list) and data else ""
    if isinstance(translated_full, list):
        translated_full = translated_full[0]
    lines = [line.strip() for line in str(translated_full).split("\n")]
    if len(lines) != len(texts):
        out: list[str] = []
        for item in texts:
            p_single = urllib.parse.urlencode(
                {
                    "client": "dict-chrome-ex",
                    "sl": "en",
                    "tl": "pt",
                    "q": item,
                }
            )
            r_single = urllib.request.Request(
                f"{ENDPOINT}?{p_single}", headers={"User-Agent": "Mozilla/5.0"}
            )
            with urllib.request.urlopen(r_single, timeout=15) as r2:
                d2 = json.loads(r2.read().decode("utf-8"))
            val = d2[0] if isinstance(d2, list) and d2 else item
            out.append(str(val).strip())
            time.sleep(0.15)
        return out
    return lines


def main() -> None:
    lexicon = json.loads(LEXICON_PATH.read_text(encoding="utf-8"))
    glossary = (
        json.loads(GLOSSARY_PATH.read_text(encoding="utf-8"))
        if GLOSSARY_PATH.exists()
        else {}
    )
    glossary_lower = {k.strip().lower(): v.strip() for k, v in glossary.items()}

    cache: dict[str, str] = (
        json.loads(CACHE_PATH.read_text(encoding="utf-8"))
        if CACHE_PATH.exists()
        else {}
    )

    unique_glosses: list[str] = []
    seen: set[str] = set()
    for entry in lexicon:
        g = (entry.get("gloss") or "").strip()
        if not g:
            continue
        key = g.lower()
        if key in seen or key in glossary_lower or key in cache:
            continue
        seen.add(key)
        unique_glosses.append(g)

    total = len(unique_glosses)
    print(f"Glosas restantes para traduzir: {total} (já em cache: {len(cache)})")
    if total == 0:
        return

    for start in range(0, total, BATCH_SIZE):
        batch = unique_glosses[start : start + BATCH_SIZE]
        for attempt in range(4):
            try:
                translated = translate_batch(batch)
                for src, dst in zip(batch, translated):
                    if dst:
                        cache[src.lower()] = dst
                break
            except Exception as exc:
                wait = 2 * (attempt + 1)
                print(f"Erro no lote {start}: {exc}. Tentando novamente em {wait}s...")
                time.sleep(wait)

        if (start // BATCH_SIZE) % 10 == 0 or start + BATCH_SIZE >= total:
            CACHE_PATH.write_text(
                json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            done = min(start + BATCH_SIZE, total)
            print(f"Progresso: {done}/{total} ({len(cache)} no cache)")

        time.sleep(DELAY_SECONDS)

    CACHE_PATH.write_text(
        json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Concluído! Total no cache: {len(cache)}")


if __name__ == "__main__":
    main()
