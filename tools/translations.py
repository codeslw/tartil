#!/usr/bin/env python3
"""Writes js/lang/tr-<lang>.js: whole-ayah translations for every verse used in js/data.js.
Run after build.py:  python3 tools/translations.py
"""
import html, json, os, re, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES = {"ru": 45, "uz": 55}  # Elmir Kuliev; Muhammad Sodiq Muhammad Yusuf (Latin)

raw = open(os.path.join(ROOT, "js", "data.js"), encoding="utf-8").read()
used = set(json.loads(raw[len("window.QDATA="):].rstrip().rstrip(";"))["v"])

# chapter lengths give the verse key of each row in the full-Quran response
def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(req, timeout=90))

chapters = get("https://api.qurancdn.com/api/v4/chapters")["chapters"]
keys = [f"{c['id']}:{v}" for c in chapters for v in range(1, c["verses_count"] + 1)]

os.makedirs(os.path.join(ROOT, "js", "lang"), exist_ok=True)
for lang, rid in SOURCES.items():
    rows = get(f"https://api.qurancdn.com/api/v4/quran/translations/{rid}")["translations"]
    if len(rows) != len(keys):
        raise SystemExit(f"{lang}: expected {len(keys)} verses, got {len(rows)}")
    out = {}
    for key, row in zip(keys, rows):
        if key in used:
            text = re.sub(r"<sup[^>]*>.*?</sup>", "", row["text"])
            out[key] = html.unescape(re.sub(r"<[^>]+>", "", text)).strip()
    path = os.path.join(ROOT, "js", "lang", f"tr-{lang}.js")
    with open(path, "w", encoding="utf-8") as f:
        f.write(f"(window.TR ||= {{}}).{lang}=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(lang, len(out), os.path.getsize(path))
