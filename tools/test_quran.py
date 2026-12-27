#!/usr/bin/env python3
"""Known-answer checks for build_quran.py output:  python3 tools/test_quran.py"""
import json, os, re, sys

Q = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "js", "quran")
RULES = json.loads(re.search(r"QINDEX=(.*);", open(f"{Q}/index.js").read()).group(1))["rules"]
cache = {}


def ayah(key):
    s, v = map(int, key.split(":"))
    if s not in cache:
        t = open(f"{Q}/{s}.js").read()
        cache[s] = [json.loads(x) for x in re.match(r"QURAN\[\d+\]=\{w:(.*),m:(.*)\};\n", t).groups()]
    return [w[0] for w in cache[s][0][v - 1]], cache[s][1][v - 1]


def rules(key, w, cond=None):
    return {RULES[m[0]] for m in ayah(key)[1] if w in m[4::3] and (cond is None or m[1] in (0, cond))}


# (verse, word index, rules that must be there, rules that must not)
T = [
    ("1:1", 1, "allah_light hamzat_wasl", "allah_heavy lam_shamsiyya"), ("1:2", 1, "allah_light", "lam_shamsiyya"),
    ("1:7", 8, "madd_lazim_muthaqqal lam_shamsiyya madd_arid", "madd_munfasil"), ("2:1", 0, "madd_lazim_harfi idgham_shafawi", "madd_tabii"),
    ("2:255", 0, "allah_heavy", "allah_light"), ("2:26", 0, "ghunnah_mushaddad", "ikhfa izhar"), ("2:8", 1, "lam_shamsiyya ghunnah_mushaddad", ""),
    ("13:4", 11, "izhar_mutlaq", ""), ("2:85", 37, "izhar_mutlaq", "idgham_ghunnah"), ("1:7", 2, "izhar", ""), ("2:4", 3, "ikhfa", ""), ("54:55", 5, "iqlab", ""), ("2:4", 7, "ikhfa", ""), ("12:11", 5, "ishmam ghunnah_mushaddad", ""),
    ("11:41", 5, "imala ra_light", "ra_heavy"), ("41:44", 8, "tasheel", ""), ("30:54", 4, "duf", ""), ("49:11", 29, "naql", ""), ("80:24", 3, "madd_silah_kubra", ""), ("5:52", 11, "madd_muttasil", ""), ("37:130", 2, "madd_arid lam_izhar", ""),
    ("18:1", 10, "sakt", ""), ("36:52", 5, "sakt", ""), ("36:52", 4, "idgham_ghunnah", ""), ("36:52", 2, "iqlab", ""),
    ("75:27", 1, "sakt", "idgham_no_ghunnah"), ("83:14", 1, "sakt", "qaribayn"), ("69:28", 3, "sakt_opt", ""),
    ("10:89", 2, "jinsayn", ""), ("109:4", 4, "jinsayn", ""), ("23:29", 0, "qaribayn", ""), ("5:28", 1, "jinsayn_naqis", "qalqalah_sughra"),
    ("77:20", 1, "qaribayn", "qalqalah_sughra"), ("11:42", 13, "jinsayn", "qalqalah_sughra"), ("2:60", 7, "", "mithlayn"),
    ("6:143", 9, "madd_farq lam_shamsiyya", ""), ("10:59", 13, "madd_farq madd_lazim_muthaqqal", ""), ("10:51", 6, "madd_farq madd_lazim_mukhaffaf", "madd_lazim_muthaqqal"),
    ("26:63", 10, "ra_both", ""), ("89:14", 2, "ra_heavy", "ra_light"), ("9:122", 9, "ra_heavy", "ra_light"), ("108:1", 0, "madd_munfasil ghunnah_mushaddad", "madd_muttasil"),
    ("110:1", 1, "madd_muttasil", "madd_munfasil"), ("111:1", 4, "qalqalah_akbar", ""), ("111:1", 0, "", "qalqalah_kubra qalqalah_sughra"), ("112:1", 3, "qalqalah_kubra", "qalqalah_akbar"),
    ("112:4", 1, "idgham_no_ghunnah", ""), ("106:4", 3, "ikhfa", "izhar"), ("106:4", 5, "izhar", "ikhfa"), ("106:3", 0, "", "madd_arid"), ("39:69", 6, "madd_muttasil", ""), ("89:23", 0, "madd_muttasil", ""),
    ("18:38", 0, "alif_waqf", ""), ("27:36", 7, "ataan", ""), ("7:69", 21, "seen_for_sad", ""), ("52:37", 6, "seen_or_sad", ""),
    ("36:1", 0, "izhar_muqattaat", "idgham_ghunnah"), ("68:1", 0, "izhar_muqattaat", ""), ("19:1", 0, "ikhfa madd_lazim_harfi madd_tabii", ""), ("26:1", 0, "idgham_ghunnah", ""),
    ("2:125", 4, "lam_shamsiyya", ""), ("92:1", 0, "lam_shamsiyya", ""), ("41:26", 7, "lam_izhar", "lam_qamariyya"), ("33:68", 5, "lam_izhar", "lam_qamariyya"),
    ("2:2", 2, "madd_tabii", "lam_shamsiyya"), ("4:58", 1, "allah_heavy", ""), ("76:4", 3, "alif_76_4", ""), ("33:10", 15, "alif_waqf", ""),
]
bad = 0
for key, w, yes, no in T:
    words, _ = ayah(key)
    got = rules(key, w)
    miss, extra = set(yes.split()) - got, set(no.split()) & got
    if miss or extra:
        bad += 1
        print("FAIL", key, w, words[w] if w < len(words) else "?", "missing", miss, "unexpected", extra, "got", sorted(got))
# every letter that must carry some rule does carry it, over the whole Quran
MUST = [("ن\u0652", "izhar izhar_mutlaq sakt"), ("م\u0652", "izhar_shafawi idgham_shafawi ikhfa_shafawi"), ("ن\u0651", "ghunnah_mushaddad idgham_ghunnah"), ("م\u0651", "ghunnah_mushaddad idgham_shafawi idgham_ghunnah"),
        ("ل\u0652", "lam_qamariyya lam_izhar"), ("ر", "ra_heavy ra_light ra_both"), ("ٱ", "hamzat_wasl")] \
    + [(c + "\u0652", "qalqalah_sughra qalqalah_kubra") for c in "قطبجد"] + [(c, "tafkheem") for c in "خصضغطقظ"] \
    + [(c, "izhar idgham_ghunnah idgham_no_ghunnah iqlab ikhfa tanween_kasr madd_iwad madd_arid qalqalah_kubra qalqalah_akbar") for c in "\u064b\u064c\u064d"] \
    + [("\u0653", "madd_muttasil madd_munfasil madd_silah_kubra madd_lazim_muthaqqal madd_lazim_mukhaffaf madd_lazim_harfi madd_arid")]
gaps = {}
total = 0
for s in range(1, 115):
    ayah(f"{s}:1")
    for v, (ws, ms) in enumerate(zip(*cache[s]), 1):
        total += 1
        for w, word in enumerate(ws):
            here = [(m[i + 1], m[i + 2], RULES[m[0]]) for m in ms for i in range(4, len(m), 3) if m[i] == w]
            for sign, ok in MUST:
                for x in re.finditer(sign, word[0]):
                    if not any(a <= x.start() < b and n in ok.split() for a, b, n in here) and f"{s}:{v}" != "75:27":
                        gaps.setdefault(sign, []).append(f"{s}:{v}/{w} {word[0]}")
        for m in ms:
            for w, a, b in zip(m[4::3], m[5::3], m[6::3]):
                if not (0 <= a < b <= len(ws[w][0]) and 0 <= m[0] < len(RULES)):
                    bad += 1
                    print("BAD RANGE", s, v, m)
for sign, l in gaps.items():
    bad += 1
    print("GAP", [hex(ord(c)) for c in sign], sign, len(l), l[:12])
print(len(T), "known answers,", total, "ayat,", bad, "failures")
sys.exit(bool(bad or total != 6236))
