#!/usr/bin/env python3
"""Builds js/data.js from Quran.com data.

Usage:  python3 tools/build.py <raw_dir> [<tajweed_json>]
raw_dir holds w<N>.json (words) and s<N>.json (Husary Muallim word timings)
for every surah; missing files are fetched. The optional tajweed json
(quran/verses/uthmani_tajweed) is only used to cross-check the detector.
"""
import collections, concurrent.futures as cf, json, os, re, sys, time, urllib.request

API = "https://api.qurancdn.com/api"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = sys.argv[1]


def fetch(url, path):
    if os.path.exists(path):
        return
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            body = urllib.request.urlopen(req, timeout=60).read()
            json.loads(body)
            open(path, "wb").write(body)
            return
        except Exception as e:  # network hiccups: retry
            err = e
            time.sleep(2 * (i + 1))
    raise SystemExit(f"could not fetch {url}: {err}")


os.makedirs(RAW, exist_ok=True)
jobs = []
for c in range(1, 115):
    jobs.append((f"{API}/qdc/verses/by_chapter/{c}?words=true&word_fields=text_uthmani&per_page=300", f"{RAW}/w{c}.json"))
    jobs.append((f"{API}/v4/recitations/12/by_chapter/{c}?fields=segments&per_page=300", f"{RAW}/s{c}.json"))
with cf.ThreadPoolExecutor(8) as ex:
    list(ex.map(lambda j: fetch(*j), jobs))

VERSES, SEG = collections.OrderedDict(), {}
for c in range(1, 115):
    for v in json.load(open(f"{RAW}/w{c}.json"))["verses"]:
        VERSES[v["verse_key"]] = [w for w in v["words"] if w["char_type_name"] == "word"]
    for a in json.load(open(f"{RAW}/s{c}.json"))["audio_files"]:
        SEG[a["verse_key"]] = {s[1]: (s[2], s[3]) for s in a["segments"] if len(s) == 4}

# ---------------------------------------------------------------- text model
FATHA, DAMMA, KASRA, SUKUN, SHADDA, MADDAH = "َ", "ُ", "ِ", "ْ", "ّ", "ٓ"
TANWEEN = "ًٌٍ"
VOWELS = FATHA + DAMMA + KASRA
HAMZA = set("ءأإؤئآٔ")
PAUSE = set("ۖۗۘۙۚۛ")
MUQATTAAT = {"الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"}
QALQ = set("قطبجد")


def is_letter(c):
    return "ء" <= c <= "ي" and c != "ـ" or c == "ٱ"


def units(word):
    """Split a word into [letter, marks, start, end] clusters."""
    out = []
    for i, c in enumerate(word):
        if is_letter(c):
            out.append([c, "", i, i + 1])
        elif c == "ٔ" and (not out or "ـ" in word[max(0, i - 3):i]):
            out.append(["ٔ", "", i, i + 1])  # hamza written on a tatweel
        elif out:
            out[-1][1] += c
            out[-1][3] = i + 1
    return out


def skeleton(word):
    return "".join(c for c in word if is_letter(c))


def has(u, chars):
    return any(c in u[1] for c in chars)


def is_muq(key, wi, word):
    return wi == 0 and key.endswith((":1", ":2")) and skeleton(word) in MUQATTAAT and not any(c in word for c in VOWELS + SUKUN)


# ---------------------------------------------------------------- detector
def detect(key):
    """Return rule occurrences in one verse: (rule, wi_a, wi_b, spans, letter)."""
    words = [w["text_uthmani"] for w in VERSES[key]]
    U = [units(w) for w in words]
    paused = [any(c in PAUSE for c in w) for w in words]
    last_w = len(words) - 1
    occ = []

    def span(wi, ui):
        u = U[wi][ui]
        return [wi, u[2], u[3]]

    def add(rule, a, b=None, letter=""):
        spans = [span(*a)] + ([span(*b)] if b else [])
        occ.append((rule, a[0], b[0] if b else a[0], spans, letter))

    def nxt(wi, ui, cross=True):
        if ui + 1 < len(U[wi]):
            return (wi, ui + 1)
        if cross and wi < last_w and not paused[wi] and U[wi + 1]:
            return (wi + 1, 0)
        return None

    for wi, us in enumerate(U):
        word = words[wi]
        if is_muq(key, wi, word):
            for ui, u in enumerate(us):
                if MADDAH in u[1]:
                    add("madd_lazim_harfi", (wi, ui), letter=u[0])
            continue
        for ui, u in enumerate(us):
            L, M = u[0], u[1]
            silent = has(u, "۟۠")
            vowelled = has(u, VOWELS + SHADDA + TANWEEN)
            prev = us[ui - 1] if ui else None
            at_end = wi == last_w and ui == len(us) - 1

            # ---- noon sakinah / tanween
            tanween = has(u, TANWEEN) or (has(u, "ۢ") and has(u, VOWELS) and L != "ن")
            noon = L == "ن" and not vowelled and not silent
            if (noon or tanween) and key not in ("36:1", "68:1", "75:27"):
                n = nxt(wi, ui)
                # skip the silent seat alif that follows fathatan
                while n and n[0] == wi and U[n[0]][n[1]][0] in "اى" and not has(U[n[0]][n[1]], VOWELS + SHADDA + SUKUN):
                    n = nxt(*n)
                if n:
                    t = U[n[0]][n[1]]
                    x = t[0]
                    same = n[0] == wi
                    rule = None
                    if x in HAMZA or x in "هعحغخ":
                        rule, x = "izhar", ("ء" if x in HAMZA else x)
                    elif x in "ينمو":
                        rule = "izhar_mutlaq" if same else "idgham_ghunnah"
                    elif x in "لر":
                        rule = "idgham_no_ghunnah"
                    elif x == "ب":
                        rule = "iqlab"
                    elif x in "تثجدذزسشصضطظفقك":
                        rule = "ikhfa"
                    if rule:
                        add(rule, (wi, ui), n, x)

            # ---- meem sakinah
            if L == "م" and not vowelled and not silent:
                n = nxt(wi, ui)
                if n:
                    x = U[n[0]][n[1]][0]
                    if x != "ٱ":
                        rule = "ikhfa_shafawi" if x == "ب" else "idgham_shafawi" if x == "م" else "izhar_shafawi"
                        add(rule, (wi, ui), n, "ء" if x in HAMZA else x)

            # ---- ghunnah on mushaddad noon / meem (not produced by cross-word idgham)
            if L in "نم" and SHADDA in M and ui > 0:
                add("ghunnah_mushaddad", (wi, ui), letter=L)

            # ---- qalqalah
            if L in QALQ and not silent:
                if at_end:
                    add("qalqalah_akbar" if SHADDA in M else "qalqalah_kubra", (wi, ui), letter=L)
                elif SUKUN in M:
                    add("qalqalah_sughra", (wi, ui), letter=L)

            # ---- lam of al-
            if L == "ٱ" and ui + 2 < len(us) and us[ui + 1][0] == "ل":
                lam, x = us[ui + 1], us[ui + 2]
                if SUKUN in lam[1]:
                    add("lam_qamariyya", (wi, ui + 1), (wi, ui + 2), "ء" if x[0] in HAMZA else x[0])
                elif SHADDA in x[1] and not has(lam, VOWELS) and x[0] != "ل":
                    add("lam_shamsiyya", (wi, ui + 1), (wi, ui + 2), x[0])

            # ---- madd family
            madd_letter = False
            if prev is not None and not has(u, VOWELS + SHADDA + SUKUN + TANWEEN) and not silent:
                madd_letter = (L in "اى" and FATHA in prev[1]) or (L == "و" and DAMMA in prev[1]) or (L in "يى" and KASRA in prev[1])
            dagger = "ٰ" in M and L not in "وىي" or ("ٰ" in M and not has(u, VOWELS + SHADDA))
            small = has(u, "ۥۦ")

            if MADDAH in M:
                n = nxt(wi, ui)
                while n and n[0] == wi and has(U[n[0]][n[1]], "۟"):
                    n = nxt(*n)
                if n:
                    t = U[n[0]][n[1]]
                    same = n[0] == wi
                    if t[0] in HAMZA:
                        sk = skeleton(word)
                        joined = same and sk[:1] in "يه" and ui == 0 and sk != "هاؤم"
                        if same and not joined:
                            add("madd_muttasil", (wi, ui), n, t[0])
                        else:
                            add("madd_silah_kubra" if small else "madd_munfasil", (wi, ui), n, "ء")
                    elif SHADDA in t[1]:
                        add("madd_lazim_muthaqqal", (wi, ui), n, t[0])
                    elif SUKUN in t[1]:
                        add("madd_lazim_mukhaffaf", (wi, ui), n, t[0])
            else:
                if small and L == "ه":
                    add("madd_silah_sughra", (wi, ui), letter="ه")
                if L in HAMZA:
                    n = nxt(wi, ui, cross=False)
                    if (n and U[n[0]][n[1]][0] in "اوىي" and not has(U[n[0]][n[1]], VOWELS + SHADDA + SUKUN)
                                    and ((FATHA in M and U[n[0]][n[1]][0] in "اى") or (DAMMA in M and U[n[0]][n[1]][0] == "و") or (KASRA in M and U[n[0]][n[1]][0] in "يى"))) or "ٰ" in M:
                        add("madd_badal", (wi, ui), n, "ء")
                elif madd_letter or dagger:
                    n = nxt(wi, ui, cross=False)
                    before_end = wi == last_w and n and n[1] == len(us) - 1
                    t = U[n[0]][n[1]] if n else None
                    if before_end and t[0] not in "اى":
                        add("madd_arid", (wi, ui), n, t[0])
                    elif not t or (t[0] not in HAMZA and not has(t, SHADDA + SUKUN)):
                        add("madd_tabii", (wi, ui), letter=L)

            if wi == last_w and ui == len(us) - 2:
                t = us[ui + 1]
                if L in "وي" and SUKUN in M and prev is not None and FATHA in prev[1] and t[0] not in "اى":
                    add("madd_lin", (wi, ui), (wi, ui + 1), t[0])
            if wi == last_w and "ً" in M and L != "ة" and ui >= len(us) - 2:
                add("madd_iwad", (wi, ui), letter=L)
    return occ


OCC = {k: detect(k) for k in VERSES}

# ---------------------------------------------------------------- cross-check
if len(sys.argv) > 2:
    tags = {v["verse_key"]: v["text_uthmani_tajweed"] for v in json.load(open(sys.argv[2]))["verses"]}
    pairs = [("ikhfa", "ikhafa"), ("iqlab", "iqlab"), ("idgham_ghunnah", "idgham_ghunnah"), ("idgham_no_ghunnah", "idgham_wo_ghunnah"),
             ("ikhfa_shafawi", "ikhafa_shafawi"), ("idgham_shafawi", "idgham_shafawi"), ("lam_shamsiyya", "laam_shamsiyah")]
    for mine, theirs in pairs:
        a = {k for k, o in OCC.items() if any(x[0] == mine for x in o)}
        b = {k for k, t in tags.items() if f"class={theirs}>" in t}
        print(f"check {mine:18} mine={len(a):5} api={len(b):5} both={len(a & b):5} e.g. only-mine={sorted(a - b)[:3]} only-api={sorted(b - a)[:3]}")

# ---------------------------------------------------------------- example picking
def timed(key, a, b):
    s = SEG.get(key, {})
    return all(i + 1 in s for i in range(a, b + 1)) and len(s) >= len(VERSES[key])


def example(key, a, b, spans, letter=""):
    ex = {"k": key, "a": a, "b": b, "h": spans}
    if letter:
        ex["l"] = letter
    return ex


def score(key, a, b):
    s, v = map(int, key.split(":"))
    size = sum(len(VERSES[key][i]["text_uthmani"]) for i in range(a, b + 1))
    pref = 0 if s >= 78 or s == 1 else 1 if s >= 67 or s in (18, 36, 55, 56) else 2
    return (pref, len(VERSES[key]) > 14, size, s, v)


cands = collections.defaultdict(list)
for k, o in OCC.items():
    for rule, a, b, spans, letter in o:
        if timed(k, a, b):
            cands[rule].append((score(k, a, b), k, a, b, spans, letter))

EX = {}
for rule, lst in cands.items():
    lst.sort(key=lambda t: t[0])
    chosen, seen_words, per_letter = [], set(), collections.Counter()
    letters = sorted({t[5] for t in lst})
    per = 4 if len(letters) <= 2 else 3 if len(letters) <= 6 else 2
    for _, k, a, b, spans, letter in lst:
        text = " ".join(skeleton(VERSES[k][i]["text_uthmani"]) for i in range(a, b + 1))
        cross = a != b
        if per_letter[(letter, cross)] >= per or per_letter[letter] >= per + 1 or text in seen_words:
            continue
        seen_words.add(text)
        per_letter[letter] += 1
        per_letter[(letter, cross)] += 1
        chosen.append(example(k, a, b, spans, letter))
    EX[rule] = chosen

# ---------------------------------------------------------------- curated
def find(key, pattern, n=1, mark=None):
    """Locate n words starting at the word whose letter skeleton contains pattern."""
    ws = VERSES[key]
    norm = lambda t: t.translate(str.maketrans("ٱأإآىٔ", "ااااي" + "ء"))
    pats = norm(pattern).split()
    for i in range(len(ws) - len(pats) + 1):
        if all(p in norm(skeleton(ws[i + j]["text_uthmani"])) for j, p in enumerate(pats)):
            b = i + max(n, len(pats)) - 1
            spans = [[x, 0, len(ws[x]["text_uthmani"])] for x in range(i, b + 1)]
            return example(key, i, b, spans)
    raise SystemExit(f"curated example not found: {key} {pattern} -> {[skeleton(w['text_uthmani']) for w in ws]}")


CUR = json.load(open(os.path.join(ROOT, "tools", "curated.json")))
for name, items in CUR.items():
    lst = []
    for it in items:
        ex = find(it[0], it[1])
        if len(it) > 2 and it[2]:
            ex["n"] = it[2]
        if not timed(ex["k"], ex["a"], ex["b"]):
            ex["x"] = 1  # no word timing: play the whole ayah
        lst.append(ex)
    EX["c_" + name] = lst

# one word per letter with sukun, for hearing its articulation point
letters = "ءبتثجحخدذرزسشصضطظعغفقكلمنهوي"
lw = {}
for L in letters:
    best = None
    for k, ws in VERSES.items():
        for wi, w in enumerate(ws):
            us = units(w["text_uthmani"])
            for ui, u in enumerate(us):
                x = "ء" if u[0] in HAMZA else u[0]
                if x == L and SUKUN in u[1] and ui > 0 and timed(k, wi, wi):
                    plain = not (L in "نم" and ui == len(us) - 1)
                    sc = (not plain, score(k, wi, wi))
                    if best is None or sc < best[0]:
                        best = (sc, example(k, wi, wi, [[wi, u[2], u[3]]], L))
    if best:
        lw[L] = best[1]
EX["letters"] = [lw[L] for L in letters if L in lw]

# waqf signs
for sign, name in [("ۘ", "waqf_lazim"), ("ۙ", "waqf_la"), ("ۚ", "waqf_jaiz"), ("ۖ", "waqf_wasl"), ("ۗ", "waqf_qif"), ("ۛ", "waqf_muanaqa")]:
    hits = []
    for k, ws in VERSES.items():
        for wi, w in enumerate(ws):
            if sign in w["text_uthmani"] and 0 < wi < len(ws) - 1 and timed(k, wi - 1, wi + 1) and len(ws) <= 22:
                hits.append(((score(k, wi, wi)[0], len(ws)), example(k, wi - 1, wi + 1, [[wi, 0, len(w["text_uthmani"])]])))
    hits.sort(key=lambda h: h[0])
    EX[name] = [h[1] for h in hits[:3]]

# ---------------------------------------------------------------- practice reader
PRACTICE = [1] + list(range(78, 115))
names = {
    1: "Al-Fatiha", 78: "An-Naba", 79: "An-Nazi'at", 80: "Abasa", 81: "At-Takwir", 82: "Al-Infitar", 83: "Al-Mutaffifin",
    84: "Al-Inshiqaq", 85: "Al-Buruj", 86: "At-Tariq", 87: "Al-A'la", 88: "Al-Ghashiyah", 89: "Al-Fajr", 90: "Al-Balad",
    91: "Ash-Shams", 92: "Al-Layl", 93: "Ad-Duha", 94: "Ash-Sharh", 95: "At-Tin", 96: "Al-Alaq", 97: "Al-Qadr",
    98: "Al-Bayyinah", 99: "Az-Zalzalah", 100: "Al-Adiyat", 101: "Al-Qari'ah", 102: "At-Takathur", 103: "Al-Asr",
    104: "Al-Humazah", 105: "Al-Fil", 106: "Quraysh", 107: "Al-Ma'un", 108: "Al-Kawthar", 109: "Al-Kafirun",
    110: "An-Nasr", 111: "Al-Masad", 112: "Al-Ikhlas", 113: "Al-Falaq", 114: "An-Nas"}
READER = [{"n": s, "name": names[s], "v": [k for k in VERSES if k.startswith(f"{s}:")]} for s in PRACTICE]
reader_keys = {k for s in READER for k in s["v"]}
MARKS = {k: [[r, sp] for r, a, b, sp, l in OCC[k] if r != "madd_tabii"] + [["madd_tabii", sp] for r, a, b, sp, l in OCC[k] if r == "madd_tabii"] for k in reader_keys}

used = set(reader_keys) | {e["k"] for v in EX.values() for e in v}
V = {}
for k in sorted(used, key=lambda k: tuple(map(int, k.split(":")))):
    seg = SEG.get(k, {})
    V[k] = [[w["text_uthmani"], (w.get("transliteration") or {}).get("text") or "", (w.get("translation") or {}).get("text") or "",
             *(seg.get(i + 1, (0, 0)))] for i, w in enumerate(VERSES[k])]

out = {"v": V, "ex": EX, "reader": READER, "marks": MARKS}
os.makedirs(os.path.join(ROOT, "js"), exist_ok=True)
with open(os.path.join(ROOT, "js", "data.js"), "w") as f:
    f.write("window.QDATA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("verses", len(V), "size", os.path.getsize(os.path.join(ROOT, "js", "data.js")))
print({r: len(v) for r, v in EX.items()})
