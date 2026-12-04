"""Verify ``app/data/medical_knowledge.json`` against the model and its sources.

Checks
  1. Every disease label in the trained model has exactly one entry and no
     entry refers to a disease that the model does not know.
  2. (online, optional) Every reference URL resolves with HTTP 200, belongs to
     the stated publisher's domain, and its page text mentions the key words of
     each listed common symptom (a coarse consistency check - it does not
     replace human review).

Usage (from ``backend/``)::

    python -m tools.verify_knowledge_base            # offline checks only
    python -m tools.verify_knowledge_base --online   # also fetch every source
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import urllib.request
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
KB = BACKEND / "app" / "data" / "medical_knowledge.json"
META = BACKEND.parent / "models" / "model_metadata.json"
DOMAINS = {"WHO": "who.int", "NHS": "nhs.uk", "MedlinePlus": "medlineplus.gov", "CDC": "cdc.gov"}
STOP = {"often", "other", "about", "after", "which", "their", "these", "there", "being", "times",
        "early", "later", "cases", "people", "usually", "sometimes", "feeling", "around", "particularly",
        "where", "night", "under", "every", "spreading", "short", "several", "years", "weeks", "illness"}


def fetch_text(url: str) -> tuple[int, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            raw = resp.read().decode("utf-8", errors="ignore")
            status = resp.status
    except urllib.error.HTTPError as exc:
        return exc.code, ""
    except Exception:
        return 0, ""
    raw = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", raw)).lower()
    return status, re.sub(r"\s+", " ", text)


def key_words(phrase: str) -> list[str]:
    words = re.findall(r"[a-z]+", phrase.lower())
    return [w for w in words if len(w) >= 5 and w not in STOP]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--online", action="store_true")
    args = ap.parse_args()

    kb = json.loads(KB.read_text(encoding="utf-8"))
    labels = [d["label"] for d in kb["diseases"]]
    ok = True
    if META.exists():
        model_diseases = set(json.loads(META.read_text(encoding="utf-8"))["diseases"])
        missing = sorted(model_diseases - set(labels))
        extra = sorted(set(labels) - model_diseases)
        dup = sorted({x for x in labels if labels.count(x) > 1})
        print(f"[kb] entries: {len(labels)} | model diseases: {len(model_diseases)}")
        print(f"[kb] missing: {missing or 'none'} | unknown: {extra or 'none'} | duplicates: {dup or 'none'}")
        ok &= not (missing or extra or dup)
    else:
        print("[kb] model metadata not found - train the model first")
        ok = False

    if args.online:
        cache: dict[str, tuple[int, str]] = {}
        for d in kb["diseases"]:
            texts = []
            for ref in d["references"]:
                url = ref["url"]
                if url not in cache:
                    cache[url] = fetch_text(url)
                status, text = cache[url]
                domain_ok = DOMAINS.get(ref["publisher"], "?") in url
                flag = "OK " if status == 200 and domain_ok else "ERR"
                if flag == "ERR":
                    ok = False
                print(f"[{flag}] {status} {ref['publisher']:<11} {url}")
                texts.append(text)
            corpus = " ".join(texts)
            for sym in d["common_symptoms"]:
                kws = key_words(sym)
                hits = [w for w in kws if w[:5] in corpus]
                if kws and not hits:
                    print(f"      [check] '{d['name']}': no source keyword match for '{sym}'")
    print("[kb] RESULT:", "PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
