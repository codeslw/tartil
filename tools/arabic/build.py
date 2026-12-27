#!/usr/bin/env python3
"""Builds js/arabic/ from the reviewed word list, the full entries and the lessons.
usage: python3 tools/arabic/build.py <cache>     (cache holds work/lem.pkl, work/rank.pkl and dl/tatoeba, see README)"""
import bz2, collections, glob, json, os, pickle, re, shutil, sys, html, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); OUT = ROOT + "/js/arabic"
S = sys.argv[1]; sys.path.insert(0, HERE)
sys.argv = [sys.argv[0], S]
import rank as R
N, CH = 7000, 100
esc = lambda s: html.escape(s, quote=False).replace("—", ", ").strip()
D = pickle.load(open(S + "/work/rank.pkl", "rb")); L, order, score, total = D["L"], D["order"], D["score"], D["total"]
bare = R.bare; vkey = lambda s: re.sub("[\u0652\u0640\u0670]", "", s).replace("ٱ", "ا")

# ---- which words
def tsv(name):
    p = f"{HERE}/{name}.tsv"
    return [l.rstrip("\n").split("\t") for l in open(p, encoding="utf8") if l.strip()] if os.path.exists(p) else []
rows = {f[0]: f[1:] for f in tsv("words") if len(f) == 6}          # reviewed list: id -> topic, root, en, ru, uz
for f in tsv("fixes"):                                              # later corrections: D = drop, or a full new row
    if f[1:] == ["D"]: rows.pop(f[0], None)
    else: rows[f[0]] = f[1:]
spell = dict(f[:2] for f in tsv("spelling"))
over = {f[0]: [x.split(":") for x in f[1:]] for f in tsv("forms")}   # id -> key:value, e.g. pres:يَكَادُ picks that conjugation, pl:a/b sets plurals, pl: removes, pos: part of speech, n: usage "=id" or "~per million",
                                                                    # del:sg/pl drops tables, fix:old>new/.. respells forms and tables (fix.im+ju: only those tables)
items = []
class Item: pass
FA = re.compile("([بتثجحخدذرزسشصضطظعغفقكلمنه])(?=ا)")
fatha = lambda s: re.sub("(?<=\u0652)([وي])(?=ا)|^([وي])(?=ا)", lambda m: m[0] + "\u064e", re.sub("(?<=[بتثجحخدذرزسشصضطظعغفقكلمنهوي])(?=ة)", "\u064e", FA.sub("\\1\u064e", s)))   # the source sometimes leaves out the fatha before alif
def item(id, w, rs, g, sc, fields, li=None):
    x = Item(); w = fatha(w); x.id, x.w, x.rs, x.g, x.score, x.f, x.li = id, w, rs, g, sc, fields, li; items.append(x)
for id, f in rows.items():
    li = order[int(id)]; (k, g), rs = L[li]; item(id, spell.get(id, rs[0]["c"]), rs, g, score[li], f, li)
# words the ranking missed: usage counted from the spellings given, "=id" copies a score, "~n" is n per million at least
count = collections.Counter()
for l in open(S + "/dl/freq/ar_full.txt", encoding="utf8"):
    w, _, c = l.rpartition(" ")
    if int(c) < 20: break
    count[bare(w)] += int(c)
ix = {}
for li, ((k, g), rs) in enumerate(L): ix.setdefault((vkey(rs[0]["c"]), g), li)
for n, f in enumerate(tsv("extras")):
    w, pos, topic, root, en, ru, uz, use = f[:8]; g = "v" if "verb" == pos else "N" if pos == "name" else "n" if pos.split("/")[0] in ("noun", "adj") else "f"
    sc = 0
    for u in use.split():
        if u[0] == "=": sc += score[order[int(u[1:])]]
        elif u[0] == "~": sc = max(sc, float(u[1:]) * total / 1e6)
        else: sc += count[u]
    li = ix.get((vkey(w), g)); rs = L[li][1] if li is not None else [dict(c=w, r="", p=p, f=[], s=[], head=[], syn=[], ant=[], au="", allform=False) for p in pos.split("/")]
    if len(f) > 8 and f[8] and li is None:
        T = {"pl": ["plural"], "f": ["feminine"], "sing": ["singulative"]}
        for x in f[8].split("|"): a, b = x.split(":"); rs[0]["f"].append((b, T[a], "", ""))
    old = next((x for x in items if vkey(x.w) == vkey(w) and x.g == g), None)
    if old: print("extra already listed:", w); continue
    item(f"x{n + 1}", w, rs, g, sc, [topic, root, en, ru, uz], li)
byid = {x.id: x for x in items}; was = {x.id: x.score for x in items}
for id, o in over.items():
    for a, b in o:
        if a == "n" and id in byid: byid[id].score = sum(was[u[1:]] if u[0] == "=" else float(u[1:]) * total / 1e6 for u in b.split("+"))
lessons = {}
for p in glob.glob(HERE + "/lessons/*.json"):
    d = json.load(open(p, encoding="utf8")); lessons[d["id"]] = d
need = {vkey(w) for d in lessons.values() for w in d["vocab"]}
items.sort(key=lambda x: -x.score)
sure = lambda x: x.id[0] == "x" or vkey(x.w) in need or x.f[0] == "religion"   # these always stay
keep = items[:N]; late = [x for x in items[N:] if sure(x)]
for x in reversed(keep[:]):
    if not late: break
    if not sure(x): keep.remove(x); keep.append(late.pop())
keep.sort(key=lambda x: -x.score)
missing = sorted(need - {vkey(x.w) for x in keep})
if missing: print("lesson words not in the list:", missing)

# ---- forms
PERS = [("third-person","masculine","singular"),("third-person","masculine","dual"),("third-person","masculine","plural"),("third-person","feminine","singular"),("third-person","feminine","dual"),("third-person","feminine","plural"),
        ("second-person","masculine","singular"),("second-person","masculine","dual"),("second-person","masculine","plural"),("second-person","feminine","singular"),("second-person","feminine","plural"),("first-person","masculine","singular"),("first-person","masculine","plural")]
def tense(t):
    act = "passive" not in t
    if "imperative" in t: return "im"
    if "subjunctive" in t: return "su" if act else None
    if "jussive" in t: return "ju" if act else None
    if "past" in t: return "pa" if act else "ppa"
    if "non-past" in t and "imperfective" in t: return "pr" if act else "ppr"
def uniq(a): return list(dict.fromkeys(x for x in a if x))
def verb(r):
    k, c = {}, {}
    m = next((h for h in r["head"] if h[0] == "ar-verb"), None)
    if m:
        n = re.search(r"\) ([IVX]+q?) \(|^\S+ • \([^)]*\) ([IVX]+q?)\b", m[2]); n and k.__setitem__("form", n[1] or n[2])
    k["pres"] = uniq(f[0] for f in r["f"] if f[1] == ["non-past"])[:2]
    k["vn"] = uniq(f[0] for f in r["f"] if "noun-from-verb" in f[1])[:4]
    k["ap"] = uniq(f[0] for f in r["f"] if f[3] and {"active", "participle"} <= set(f[1]))[:2]
    k["pp"] = uniq(f[0] for f in r["f"] if f[3] and {"passive", "participle"} <= set(f[1]))[:2]
    for f, t, _, src in r["f"]:
        if src != "conjugation" or "participle" in t or "noun-from-verb" in t: continue
        x = tense(t)
        if not x: continue
        T = set(t)
        for i, p in enumerate(PERS):
            if set(p) <= T or p[0] == "first-person" and p[0] in T and p[2] in T:
                a = c.setdefault(x, [""] * 13)
                if not a[i]: a[i] = f
                break
    if "im" in c: k["imp"] = [c["im"][6]] if c["im"][6] else []
    for x in list(c):
        if sum(map(bool, c[x])) < 4: del c[x]
    return {a: b for a, b in k.items() if b}, c
CASES = [("nominative", "nom"), ("accusative", "acc"), ("genitive", "gen")]; ST = ["indefinite", "definite", "construct"]
def noun(rs):
    k = collections.defaultdict(list); t = {}
    for r in rs:
        for f, g, _, src in r["f"]:
            s = set(g)
            if not src:
                if "singulative" in s: k["sing"].append(f)
                elif "collective" in s: k["coll"].append(f)
                elif "elative" in s: k["el"].append(f)
                elif "dual" in s: k["du"].append(f) if "feminine" not in s else None
                elif "plural" in s or "paucal" in s: k["fpl" if "feminine" in s and r["p"] == "adj" else "pl"].append(f)
                elif "feminine" in s: k["f"].append(f)
                elif "masculine" in s and r["p"] == "noun" and f != r["c"]: k["m"].append(f)
    if not k["pl"]:   # irregular endings (مَعَانٍ, أَعْدَاء) stand only in the declension table
        k["pl"] = [re.sub("[\u064c\u064f]$", "", f) for r in rs for f, g, _, src in r["f"] if src == "declension" and {"plural", "nominative", "indefinite"} <= set(g) and not {"feminine", "informal"} & set(g)]
    k["f"] = [f for f in k["f"] if re.search("[\u064b-\u0652]", f) and f != rs[0]["c"]]
    k["pl"] = sorted(uniq(k["pl"]), key=lambda f: -count[bare(f)] * (.03 if bare(f) in single else 1))   # most used plural first
    r = max(rs, key=lambda r: sum(1 for f in r["f"] if f[3] == "declension"))
    for f, g, _, src in r["f"]:
        s = set(g)
        if src != "declension" or "informal" in s: continue
        case = next((i for i, c in enumerate(CASES) if c[0] in s), None); st = next((i for i, c in enumerate(ST) if c in s), None)
        if case is None or st is None: continue
        num = "du" if "dual" in s else "pl" if s & {"plural", "paucal"} else "sg"
        if "singulative" in s: num = "u" + num
        if "feminine" in s and any("masculine" in x[1] and x[3] for x in r["f"]): num += "f"
        a = t.setdefault(num, [[] for _ in range(9)])[case * 3 + st]
        if f not in a and len(a) < 3: a.append(f)
    gend = ""
    for r in rs:
        for h in r["head"]:
            m = re.search(r"\) ([mf])\b", h[2])
            if m and r["p"] == "noun": gend = gend or m[1]
    return {a: uniq(re.sub("ُونَ$", "ُون", v) for v in b)[:4] for a, b in k.items() if uniq(b)}, {a: ["/".join(x) for x in b] for a, b in t.items()}, gend

def clean(s):
    s = re.sub("\u064e(?=\u0650)|\u0652(?=[\u064b-\u0650])", "", s)
    return re.sub("([\u064b-\u0650])[\u064e\u0652]", "\\1", s)

# ---- sentences for words without a full entry
def table(name): return (l.rstrip("\n").split("\t") for l in bz2.open(f"{S}/dl/tatoeba/{name}.tsv.bz2", "rt", encoding="utf8"))
BLOCK = re.compile(r"\b(sex\w*|naked|beer|wine|drunk|kill\w*|rape\w*|whore|bitch|shit|fuck\w*|damn|suicide|condom|pork|penis|vagina|Israel\w*|Muhammad|prophet|Allah|God)\b", re.I)
def sentences(targets):
    ara = {a: t for a, _, t in table("ara_sentences") if 3 <= len(t.split()) <= 10}
    e, r = collections.defaultdict(list), collections.defaultdict(list)
    for a, b in table("ara-eng_links"): a in ara and e[a].append(b)
    for a, b in table("ara-rus_links"): a in ara and r[a].append(b)
    we, wr = {x[0] for x in e.values()}, {x[0] for x in r.values()}
    en = {a: t for a, _, t in table("eng_sentences") if a in we}; ru = {a: t for a, _, t in table("rus_sentences") if a in wr}
    got = collections.defaultdict(list)
    for a, t in ara.items():
        x = en.get(e[a][0]) if a in e else None
        if not x or BLOCK.search(x) or re.search("[A-Za-z]", t): continue
        y = ru.get(r[a][0]) if a in r else None
        for w in set(re.findall("[\u0621-\u0652]+", t)):
            c = R.cands(bare(w), R.form2, 0)
            if not c: continue
            i = max(c, key=lambda i: score[i] * 0.25 ** c[i] / R.nf[i] ** .6)
            if i in targets: got[i].append((bool(y), -len(t.split()), t, x, y or ""))
    return {i: [(t, x, y) for _, _, t, x, y in sorted(v, key=lambda z: (not z[0], abs(-z[1] - 5)))[:2]] for i, v in got.items()}

full = {}
for p in sorted(glob.glob(HERE + "/entries/*.json")): full.update(json.load(open(p, encoding="utf8")))
targets = {x.li for x in keep if x.id not in full and x.li is not None}
R.prepare(L)
sent = sentences(targets)
AR = re.compile("[\u0621-\u064a]")
TR = dict(zip("ءأإؤئبتثجحخدذرزسشصضطظعغفقكلمنهوي", ["ʼ"]*5 + "b t ṯ j ḥ ḵ d ḏ r z s š ṣ ḍ ṭ ẓ ʿ ḡ f q k l m n h w y".split())); TR.update({"َ": "a", "ِ": "i", "ُ": "u", "ً": "an", "ٌ": "un", "ٍ": "in", "ْ": "", "ة": "a", "ى": "ā", "آ": "ʼā", "ٰ": "ā", "ا": "ā"})
def roman(w):
    "simple transliteration for words that have none in the source"
    w = re.sub("([\u064b-\u0650\u0670])\u0651", "\u0651\\1", w); pre = ""
    m = re.match("ا\u064e?ل\u0652?(?=[^\u0651])", w)
    if m and len(w) > m.end() + 1:
        w = w[m.end():]
        if len(w) > 1 and w[1] == "\u0651": pre = "a" + TR[w[0]] + "-"; w = w[0] + w[2:]
        else: pre = "al-"
        w = re.sub("^\u0650ا", "\u0650", w)
    elif re.match("ا[\u064e-\u0650]", w): w = w[1:]
    elif re.match("ال\u0651", w): pre = "a"; w = w[1:]
    out = ""
    for c in w:
        if c == "\u0651": out += out[-1:]
        elif c == "ا": out = out if out.endswith("an") else re.sub("a$", "", out) + "ā"
        elif c in "\u0670ى": out = re.sub("a$", "", out) + "ā"
        elif c == "ة": out = re.sub("a$", "", out) + "a"
        else: out += TR.get(c, "")
    out = re.sub("iy(?![aiuāy])", "ī", out); return pre + re.sub("uw(?![aiuāw])", "ū", out).lstrip("ʼ")
nfc = lambda s: unicodedata.normalize("NFC", s)
def stem(s):
    "a form without article, case ending or sound-plural ending, to match table cells against the listed forms"
    s = re.sub("[\u0652\u0640\u0670]", "", fatha(nfc(s))).replace("ٱ", "ا")
    s, art = re.subn("^ا\u064e?ل(?=..)", "", s)
    if art: s = re.sub("^(.[\u064b-\u0650]?)\u0651", "\\1", s)
    s = re.sub("[\u064b\u064e](?=ى$)", "", s)
    s = re.sub("(\u064bا|ا\u064b)$", "", s)
    s = re.sub("[\u064b-\u0650]+(\u0651?)[\u064b-\u0650]*$", "\\1", s)
    return re.sub("(ِي|ُو)ن?$", "", s)
def correct(d, o):
    "carry the overrides of one word into its conjugation and declension tables"
    for a, b in o:
        if not a.startswith("fix"): continue
        only = a[4:].split("+") if a[3:4] == "." else None
        pairs = [[nfc(v) for v in p.split(">")] for p in b.split("/")]
        def sub(v):
            v = nfc(v)
            for old, new in pairs: v = nfc(v.replace(old, new))
            return "/".join(dict.fromkeys(v.split("/")))
        for key in ("k", "c", "n"):
            for t, row in d.get(key, {}).items():
                if t != "form" and (not only or t in only): d[key][t] = uniq(map(sub, row)) if key == "k" else [sub(v) for v in row]
    for a, b in o:
        if a in ("pl", "fpl"):
            t = "pl" if a == "pl" else "plf"; row = d.get("n", {}).get(t)
            if row:
                keep = {stem(v) for v in b.split("/") if v}
                row = ["/".join(v for v in c.split("/") if stem(v) in keep) for c in row]
                if any(row): d["n"][t] = row
                else: del d["n"][t]
        if a == "f" and not b or a == "del":
            for t in (b.split("/") if a == "del" else ["sgf", "duf", "plf"]): d.get("n", {}).pop(t, None)
PART = {vkey(r["c"]) for (k, g), rs in L if g == "n" for r in rs if not r["allform"]}   # participles that are words of their own
def regular(w):
    if w[-1] == "ة":
        b = re.sub("\u064e(?=\u0651?$)", "", re.sub("\u064e?ة$", "", w))
        if re.fullmatch(".[\u064e]([^ويا])\u0652.", b): return b.replace("\u0652", "\u064e") + "َات"
        return "" if re.fullmatch(".[\u064e-\u0650].\u0652.", b) else re.sub("ا$", "", b) + "َات"
    if re.match("(تَ..?\u0652.?[\u0650].?ي[^\u064b-\u0652]$|اِ|إِ.\u0652|تَ.\u064e.\u0651\u064f|تَ.\u064e.\u064f\u0651)", w) and w[-1] not in "ىاء" and not re.search("[\u064b-\u0652]$", w): return w + "َات"
    return ""
def same(a, b): return re.sub("[\u0652\u0640\u0670]", "", a) == re.sub("[\u0652\u0640\u0670]", "", b)
single = {bare(x.w) for x in keep}
words, det = [], []
for x in keep:
    rs, g, i = x.rs, x.g, x.id; topic, root, en, ru, uz = x.f
    d = {}
    rs = sorted(rs, key=lambda r: r["allform"])
    if g == "v" and any(r["f"] for r in rs):
        want = next((b for a, b in over.get(i, []) if a == "pres"), None)
        def fit(r):
            pr = [f[0] for f in r["f"] if f[1] == ["non-past"]]; n = sum(same(want, f) for f in pr) if want else 0
            return (n > 0, -len(pr) if n else 0, len(r["f"]))
        r = max(rs, key=fit); d["k"], d["c"] = verb(r)
        if want and not fit(r)[0]: print("no such present:", x.w, want)
        if want: d["k"]["pres"] = [v for v in d["k"].get("pres", []) if same(want, v)] or d["k"].get("pres", [])
    elif g in "nN": d["k"], d["n"], gd = noun(rs); d.update({"g": gd} if gd else {})
    for a, b in over.get(i, []):
        if a not in ("pres", "n", "pos", "del", "gender", "ro") and not a.startswith("fix"): d.setdefault("k", {})[a] = [v for v in b.split("/") if v]; d["k"] = {u: v for u, v in d["k"].items() if v}
    au = next((r["au"] for r in rs if r["au"]), "")
    if au: d["a"] = au
    for a, b in (("syn", "syn"), ("ant", "ant")):
        v = uniq(w for r in rs for w in r[b] if AR.search(w))[:5]
        if v: d[a] = v
    if i in full:
        d["d"], d["s"] = full[i]["d"], [[a[0], a[1]] for a in full[i]["s"]]
        if full[i].get("n"): d["t"] = full[i]["n"]
    else:
        ex = [(t, y, "") for r in rs for s in r["s"] for t, y, ref in s["x"] if y and not ref and 2 <= len(t.split()) <= 10 and AR.search(t) and not re.search("[A-Za-z]", t) and not BLOCK.search(y)]
        ex = (ex[:1] + sent.get(x.li, []))[:2]
        if ex: d["s"] = [[esc(t), [esc(a), esc(b), ""]] for t, a, b in ex]
    if "k" in d: d["k"] = {a: uniq(re.sub("(?<=[\u0621-\u064a])[\u064f\u064c]$", "", fatha(v)) if a in ("pl", "f", "fpl", "sing", "coll") else fatha(v) for v in b)[:3] if a != "form" else b for a, b in d["k"].items()}
    for key in list(d.get("n", {})):   # some headwords in the source carry a stray vowel mark, which doubles up in the table
        row = d["n"][key]
        if key in ("sgf", "duf") and any(clean(c) != c for c in row): del d["n"][key]
        else: d["n"][key] = [clean(c) for c in row]
    if "k" in d: d["k"] = {a: [clean(v) for v in b] if a != "form" else b for a, b in d["k"].items()}
    correct(d, over.get(i, [])); mine = {a for a, _ in over.get(i, [])}
    if g == "v" and "pp" in d.get("k", {}) and "ppa" not in d.get("c", {}) and "pp" not in mine and not any(vkey(v) in PART for v in d["k"]["pp"]): del d["k"]["pp"]   # "sat-on" of verbs without a personal passive
    if g == "v" and d.get("k", {}).get("form") == "I":   # two hamzas in a row: the second becomes a long vowel
        two = lambda s: re.sub("^اُؤ\u0652", "اُو", re.sub("^اِئ\u0652", "اِي", s))
        if "imp" in d["k"]: d["k"]["imp"] = [two(v) for v in d["k"]["imp"]]
        if "im" in d.get("c", {}): d["c"]["im"] = ["/".join(two(v) for v in c.split("/")) for c in d["c"]["im"]]
    if g == "n" and "pl" not in mine and not {"pl", "sing"} & d.get("k", {}).keys():   # regular plural in ات the source leaves out, only where subtitles really use it
        f = regular(x.w)
        if f and count[bare(f)] >= 60 and bare(f) not in single: d.setdefault("k", {})["pl"] = [f]
    for a, b in over.get(i, []):
        if a == "gender": d["g"] = b
    d = {a: b for a, b in d.items() if b}
    pos = "/".join(dict.fromkeys(r["p"] for r in rs if r["p"] in ("noun", "adj") or g != "n")) or "noun"
    pos = next((b for a, b in over.get(i, []) if a == "pos"), pos)
    ro = next((b for a, b in over.get(i, []) if a == "ro"), "") or rs[0]["r"].replace("ʔ", "ʼ").replace("ʕ", "ʿ")
    pm = max(.1, x.score * 1e6 / total)
    respelled = vkey(x.w) != vkey(fatha(rs[0]["c"]))
    words.append([x.w, roman(x.w) if respelled or not ro else ro, pos, "" if root == "-" else root, topic, round(pm, 1) if pm < 100 else round(pm), esc(en), esc(ru), esc(uz), int(i in full)])
    det.append(d)

os.makedirs(OUT, exist_ok=True)
for x in ("w", "g"): shutil.rmtree(f"{OUT}/{x}", ignore_errors=True); os.makedirs(f"{OUT}/{x}")
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
open(OUT + "/words.js", "w", encoding="utf8").write("window.AWORDS=" + J(words) + ";\n")
for c in range(0, len(words), CH): open(f"{OUT}/w/{c // CH}.js", "w", encoding="utf8").write(f"(window.AWD||={{}})[{c // CH}]=" + J(det[c:c + CH]) + ";\n")
idx = sorted(lessons.values(), key=lambda d: d["n"])
for d in idx: open(f"{OUT}/g/{d['id']}.js", "w", encoding="utf8").write(f"(window.AGR||={{}})[{J(d['id'])}]=" + J(d) + ";\n")
tc = collections.Counter(w[4] for w in words)
open(OUT + "/index.js", "w", encoding="utf8").write("window.AINDEX=" + J({"n": len(words), "topics": tc, "roots": len({w[3] for w in words if w[3]}), "chunk": CH,
    "lessons": [{"id": d["id"], "u": d["unit"], "min": d["min"], "ar": d["ar"], "t": d["t"], "s": d["sum"], "v": d["vocab"]} for d in idx]}) + ";\n")
json.dump([[x.id, x.w, *x.f] for x in keep], open(S + "/work/final.json", "w"), ensure_ascii=False)
print("words", len(words), "roots", len({w[3] for w in words if w[3]}), "full", sum(w[9] for w in words), "with sentences", sum("s" in d for d in det), "with forms", sum(bool({"c", "n", "k"} & d.keys()) for d in det), "lessons", len(idx)); print(tc.most_common())
