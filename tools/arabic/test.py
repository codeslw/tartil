#!/usr/bin/env python3
"""Checks everything in js/arabic/. Run after every build: python3 tools/arabic/test.py"""
import json, os, re, sys, collections
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.dirname(os.path.dirname(HERE)) + "/js/arabic/"
fails = []
def ok(c, m): c or fails.append(m)
def load(f): t = open(A + f, encoding="utf8").read().strip().rstrip(";"); return json.loads(t[re.match(r"(\(window\.\w+\|\|=\{\}\)\[[^\]]*\]|window\.\w+)=", t).end():])
W, X = load("words.js"), load("index.js")
D = [d for c in range((len(W) + X["chunk"] - 1) // X["chunk"]) for d in load(f"w/{c}.js")]
vkey = lambda s: re.sub("[\u0652\u0640\u0670]", "", s).replace("ٱ", "ا")
text = open(A + "../arabic-text.js", encoding="utf8").read(); topics = set(re.findall(r"^\s*(\w+): \[\"", text[text.index("ATOPICS"):text.index("AUNITS")], re.M)) | set(re.findall(r"(\w+): \[\"[^\"]*\", \"", text[text.index("ATOPICS"):text.index("AUNITS")]))
ok(len(W) == 7000 == len(D), f"{len(W)} words, {len(D)} details")
ok(all(a[5] >= b[5] for a, b in zip(W, W[1:])), "not sorted by usage")
seen = collections.Counter((vkey(w[0]), "verb" in w[2]) for w in W)
same = collections.Counter((vkey(w[0]), "verb" in w[2], w[3]) for w in W); ok(max(same.values()) == 1, f"repeated headwords: {[k for k, v in same.items() if v > 1][:20]}")
for n, w in enumerate(W, 1):
    ok(re.fullmatch("[\u0621-\u0652\u0670\u0671]+", w[0]) and (len(w[0]) < 3 or re.search("[\u064b-\u0652]", w[0])), f"{n} {w[0]}: spelling or vowels")
    ok(re.fullmatch("([ء-ي](-[ء-ي]){1,4})?", w[3]), f"{n} {w[0]}: root {w[3]}"); ok(w[4] in topics, f"{n} topic {w[4]}")
    ok(all(w[6:9]) and re.search("[а-яё]", w[7]) and not re.search("[а-яё]", w[6] + w[8]), f"{n} {w[0]}: translations")
full = sum(w[9] for w in W); ok(all(w[9] for w in W[:1000]), f"top 1000 without a full entry: {[n + 1 for n, w in enumerate(W[:1000]) if not w[9]][:20]}")
for w, d in zip(W, D):
    if w[9]: ok(len(d.get("d", [])) == 3 and len(d.get("s", [])) == 2 and all(all(s[1]) for s in d["s"]), f"{w[0]}: full entry incomplete")
# known paradigms
at = {(vkey(w[0]), "verb" in w[2]): d for w, d in zip(W, D)}
def verb(w, **k):
    c = at.get((vkey(w), True), {}).get("c", {})
    for t, (i, f) in k.items(): ok(vkey(f) in [vkey(x) for x in c.get(t, [""] * 13)[i].split("/")], f"{w} {t}[{i}] = {c.get(t, ['?'] * 13)[i]}, expected {f}")
verb("كَتَبَ", pa=(11, "كَتَبْتُ"), pr=(2, "يَكْتُبُونَ"), su=(8, "تَكْتُبُوا"), ju=(0, "يَكْتُبْ"), im=(6, "اُكْتُبْ"), ppa=(0, "كُتِبَ"))
verb("قَالَ", pa=(5, "قُلْنَ"), pr=(0, "يَقُولُ"), ju=(0, "يَقُلْ"), im=(6, "قُلْ"), ppa=(0, "قِيلَ")); verb("رَمَى", pa=(2, "رَمَوْا"), pr=(9, "تَرْمِينَ"), ju=(0, "يَرْمِ"))
verb("وَصَلَ", pr=(11, "أَصِلُ"), im=(6, "صِلْ")); verb("مَدَّ", pa=(11, "مَدَدْتُ"), pr=(5, "يَمْدُدْنَ")); verb("اِسْتَعْمَلَ", pr=(12, "نَسْتَعْمِلُ"), pa=(3, "اِسْتَعْمَلَتْ"))
def plural(w, p): k = at.get((vkey(w), False), {}).get("k", {}); ok(vkey(p) in map(vkey, k.get("pl", [])), f"plural of {w}: {k.get('pl')}, expected {p}")
for a, b in {"كِتَاب": "كُتُب", "بَيْت": "بُيُوت", "رَجُل": "رِجَال", "مَدْرَسَة": "مَدَارِس", "مِفْتَاح": "مَفَاتِيح", "صَدِيق": "أَصْدِقَاء", "سَيَّارَة": "سَيَّارَات"}.items(): plural(a, b)
# lessons
order = [l.split("|")[1].strip() for l in open(HERE + "/CURRICULUM.md", encoding="utf8") if re.match(r"\d\d \|", l)]
ok([l["id"] for l in X["lessons"]] == order, f"lessons missing or out of order: {[i for i in order if i not in {l['id'] for l in X['lessons']}]}")
heads = {k[0] for k in seen}
for l in X["lessons"]:
    ok(all(vkey(v) in heads for v in l["v"]), f"{l['id']}: vocab not in word list {[v for v in l['v'] if vkey(v) not in heads]}"); ok(len(load(f"g/{l['id']}.js")["q"]) >= 9, l["id"] + ": exercises")
sys.argv = ["x"]; exec(open(HERE + "/check_lesson.py", encoding="utf8").read().split("ids=sys.argv")[0].replace("__file__", repr(HERE + "/check_lesson.py")))
for l in X["lessons"]:
    E, _ = run(l["id"]); fails.extend(f"{l['id']}: {e}" for e in E)
print(f"{len(W)} words, {len({w[3] for w in W if w[3]})} roots, {full} full entries, {sum('s' in d for d in D)} with sentences, {len(X['lessons'])} lessons")
print("ALL OK" if not fails else f"{len(fails)} PROBLEMS\n" + "\n".join(fails[:int(os.environ.get('MAX', 40))])); sys.exit(bool(fails))
