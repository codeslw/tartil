#!/usr/bin/env python3
"""Builds the full-Quran section: js/quran/<surah>.js, js/quran/<lang>/<surah>.js and js/quran/index.js.

Usage:  python3 tools/build_quran.py <raw_dir> [<tajweed_json>]
raw_dir holds w<N>.json as fetched by build.py. The optional tajweed json is Quran.com's own
markup, used only to cross-check this detector.

Every mark is [rule, condition, detail, letters, word, start, end, word, start, end, ...]: one rule with
every letter it touches. `letters` names them all, also when one belongs to the next ayah.
condition 0 = always, 1 = if you stop here, 2 = if you join, 3 = if you start here.
Marks of a verse are ordered by priority: the first one on a letter gives it its colour.
"""
import collections, html, json, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW, OUT = sys.argv[1], os.path.join(ROOT, "js", "quran")
API = "https://api.qurancdn.com/api/v4"

# order = colour priority when several rules meet on one letter
RULES = """imala tasheel ishmam seen_for_sad seen_or_sad duf naql ataan alif_76_4 sakt sakt_opt madd_farq
waqf_lazim waqf_la waqf_jaiz waqf_wasl waqf_qif waqf_muanaqa sajdah
silent alif_waqf hamzat_wasl madd_dropped tanween_kasr
iqlab ikhfa idgham_ghunnah idgham_no_ghunnah ikhfa_shafawi idgham_shafawi ghunnah_mushaddad
madd_lazim_harfi madd_lazim_muthaqqal madd_lazim_mukhaffaf madd_muttasil madd_munfasil madd_silah_kubra madd_arid madd_lin
mithlayn jinsayn jinsayn_naqis qaribayn qalqalah_akbar qalqalah_kubra qalqalah_sughra
allah_heavy allah_light ra_both ra_heavy ra_light lam_shamsiyya
madd_iwad ta_marbuta madd_silah_sughra madd_badal madd_tamkin madd_tabii
izhar izhar_mutlaq izhar_muqattaat izhar_shafawi lam_qamariyya lam_izhar tafkheem""".split()
RID = {r: i for i, r in enumerate(RULES)}

FATHA, DAMMA, KASRA, SUKUN, SHADDA, MADDAH, DAGGER = "\u064e", "\u064f", "\u0650", "\u0652", "\u0651", "\u0653", "\u0670"
VOW = {"\u064e": "a", "\u064f": "u", "\u0650": "i", "\u064b": "a", "\u064c": "u", "\u064d": "i"}
TANWEEN, SMALL = "\u064b\u064c\u064d", "\u06e5\u06e6\u06e7"
HAMZA, HEAVY, QALQ = set("ءأإؤئٔ"), set("خصضغطقظ"), set("قطبجد")
WAQF = {"\u06d8": "waqf_lazim", "\u06d9": "waqf_la", "\u06da": "waqf_jaiz", "\u06d6": "waqf_wasl", "\u06d7": "waqf_qif", "\u06db": "waqf_muanaqa"}
MUQ = {"الم", "المص", "الر", "المر", "كهيعص", "طه", "طسم", "طس", "يس", "ص", "حم", "عسق", "ق", "ن"}
JINS = {("ت", "د"), ("ت", "ط"), ("د", "ت"), ("ذ", "ظ"), ("ث", "ذ"), ("ب", "م")}
SAKT = {"18:1", "36:52", "75:27", "83:14"}
LAM_VERBS = {("33:68", "وٱلعنهم"), ("41:26", "وٱلغوا")}  # look like the article, but the lam is part of a verb
RA_BOTH_STOP = {"89:4", "54:16", "54:18", "54:21", "54:30", "54:37", "54:39"}
odd = collections.defaultdict(list)


class Unit:
    """One letter with its marks."""
    __slots__ = "L M key w s e first last end pause sakt".split()

    def __init__(self, L, key, w, s, e):
        self.L, self.M, self.key, self.w, self.s, self.e = L, "", key, w, s, e
        self.first = self.last = False
        self.end = False      # last word of its verse
        self.pause = False    # a stopping sign follows this word

    def has(self, chars):
        return any(c in self.M for c in chars)

    @property
    def vowel(self):
        return next((VOW[c] for c in self.M if c in VOW), "")

    @property
    def bare(self):
        return not self.has(SUKUN + SHADDA + TANWEEN + FATHA + DAMMA + KASRA)

    silent = property(lambda self: "\u06df" in self.M)


def is_letter(c):
    return "\u0621" <= c <= "\u064a" and c != "\u0640" or c == "\u0671"


def skeleton(word):
    return "".join(c for c in word if is_letter(c))


def split(word, key, w):
    out, space = [], False
    for i, c in enumerate(word):
        if c == " ":
            space = bool(out)  # a leading ۞ is followed by a space too
        elif is_letter(c):
            space = False
            out.append(Unit(c, key, w, i, i + 1))
        elif c == "\u0654" and (not out or "\u0640" in word[max(0, i - 3):i]):
            out.append(Unit("ٔ", key, w, i, i + 1))
        elif out and not space and c not in WAQF and c not in "\u06e9\u200f\u06de":
            out[-1].M += c
            out[-1].e = i + 1
    if out and out[0].L == "ا" and out[0].vowel:
        out[0].L = "أ"  # 80:25 is written without its hamza in the source
    return out


def detect_surah(verses):
    """verses: [(key, [word, ...])] -> {key: [mark, ...]}"""
    S, marks = [], {k: [] for k, _ in verses}
    lam_seen = set()
    texts_of, order = dict(verses), {k: [] for k, _ in verses}
    muq_words = set()
    for key, words in verses:
        for w, word in enumerate(words):
            us = split(word, key, w)
            us[0].first = us[-1].last = True
            for u in us:
                u.end = w == len(words) - 1
                u.sakt = key in SAKT and "\u06dc" in word
                u.pause = any(c in word for c in WAQF if c != "\u06d9")
            S += us
            if w == 0 and skeleton(word) in MUQ and not any(c in word for c in FATHA + DAMMA + KASRA + SUKUN):
                muq_words.add((key, w))
    N = len(S)

    def mark(rule, *idx, cond=0, detail=0):
        by_key = collections.defaultdict(list)
        for i in idx:
            by_key[S[i].key].append(S[i])
        letters = "".join(S[i].L for i in idx)
        for n, (key, us) in enumerate(by_key.items()):
            words = texts_of[key]
            # stopping is the norm at the end of an ayah and the exception inside it
            unusual = cond == 1 and us[0].w != len(words) - 1 or cond == 2 and (n > 0 or us[-1].w == len(words) - 1)
            m = [RID[rule], cond, detail, letters]
            for u in us:
                m += [u.w, u.s, u.e]
            order[key].append((unusual, RID[rule], len(order[key]), m))

    def seat(i):
        """silent alif / alif maqsura that only carries fathatan"""
        return i > 0 and not S[i].first and S[i].L in "اى" and S[i].bare and "\u064b" in S[i - 1].M

    def nxt(i):
        """(next sounded unit, boundary): 0 same word, 1 next word, 2 across a stopping sign, 3 next verse"""
        b, j = 0, i
        while True:
            u = S[j]
            if u.last:
                b = max(b, 3 if u.end else 2 if u.pause else 1)
            j += 1
            if j >= N:
                return None, 3
            if not S[j].silent and not seat(j):
                return j, b

    def join(b):
        return 2 if b >= 2 else 0

    def is_madd(i):
        u = S[i]
        if u.first or u.silent or not u.bare or "\u06e0" in u.M or u.L not in "اىوي" or (u.key, u.w) in muq_words:
            return ""
        p = i - 1
        while S[p].silent and not S[p].first:
            p -= 1
        v = S[p].vowel if not S[p].has(TANWEEN) else ""
        if v == "a" and (u.L in "اى" or DAGGER in u.M) or v == "u" and u.L == "و" or v == "i" and u.L in "يى":
            return v
        return ""

    def own_madd(i):
        """a letter that carries its own small madd letter"""
        u = S[i]
        return u.vowel and not u.has(SUKUN + TANWEEN) and u.has(DAGGER + SMALL) and (u.key, u.w) not in muq_words

    def word_end(i):
        """index of the last sounded unit of i's word"""
        while not S[i].last:
            i += 1
        while S[i].silent or seat(i):
            i -= 1
        return i

    def prev_vowel(i):
        """last vowel sounded before unit i, crossing words; tanween before a sakin letter is read with kasra"""
        i -= 1
        while i >= 0:
            u = S[i]
            if (u.key, u.w) in muq_words:
                return "a"
            if u.silent or u.L == "ٱ" or seat(i) or "\u06e0" in u.M or is_madd(i):
                i -= 1
                continue
            return "i" if u.has(TANWEEN) else u.vowel
        return ""

    def ra_sakin(i):
        """weight of a ra read without a vowel, from what comes before it"""
        p = i - 1
        if S[i].first or S[p].L == "ٱ":
            return "ra_heavy"  # the kasra of the connecting hamza is temporary
        u = S[p]
        if is_madd(p):
            return "ra_light" if is_madd(p) == "i" else "ra_heavy"
        if own_madd(p):
            return "ra_light" if u.vowel == "i" else "ra_heavy"
        if SUKUN in u.M:
            if u.L in "يى":
                return "ra_light"
            v = S[p - 1].vowel if not u.first else ""
            if v == "i" and u.L in HEAVY:
                return "ra_both"
            return "ra_light" if v == "i" else "ra_heavy"
        return "ra_light" if u.vowel == "i" else "ra_heavy"

    for i, u in enumerate(S):
        L, M, key = u.L, u.M, u.key
        if (key, u.w) in muq_words:
            muqattaat(S, i, mark, nxt, join)
            continue
        if u.silent:
            mark("alif_76_4" if key == "76:4" and L == "ا" else "silent", i)
            continue
        j, b = nxt(i)
        t = S[j] if j is not None else None
        stop = u.end or u.pause
        final = word_end(i) == i

        # -------- noon sakinah and tanween
        tanween = u.has(TANWEEN) or ("\u06e2" in M and u.vowel and L != "ن")
        noon = L == "ن" and (u.bare or SUKUN in M)  # the mushaf writes the sukun only when the noon is clear
        if "\u06e8" in M:
            mark("ikhfa", i, j)
        if (noon or tanween) and t and not (u.sakt and u.last and noon):
            x = t.L
            if x == "ٱ":
                if tanween:
                    mark("tanween_kasr", i, cond=join(b))
            elif x in HAMZA or x in "هعحغخ":
                mark("izhar", i, j, cond=join(b))
            elif x in "ينمو":
                mark("izhar_mutlaq" if b == 0 else "idgham_ghunnah", i, j, cond=join(b))
            elif x in "لر":
                mark("idgham_no_ghunnah", i, j, cond=join(b))
            elif x == "ب":
                mark("iqlab", i, j, cond=join(b))
            elif x in "تثجدذزسشصضطظفقك":
                mark("ikhfa", i, j, cond=join(b))
            else:
                odd["noon"].append((key, u.w, x))
            if SUKUN in M and x not in HAMZA and x not in "هعحغخ" and b:
                odd["clear noon"].append((key, u.w, x))

        if tanween and not t:
            mark("iqlab", i, cond=2)  # the next surah opens with the baa of the basmala
        if L == "م" and u.bare and not t:
            mark("ikhfa_shafawi", i, cond=2)

        # -------- meem sakinah
        if L == "م" and (u.bare or SUKUN in M) and t and t.L != "ٱ":
            mark("ikhfa_shafawi" if t.L == "ب" else "idgham_shafawi" if t.L == "م" else "izhar_shafawi", i, j, cond=join(b))

        # -------- doubled noon / meem
        if L in "نم" and SHADDA in M and (not u.first or L == "م" and i and S[i - 1].L == "ب" and S[i - 1].bare):
            mark("ghunnah_mushaddad", i)

        # -------- hamzat al-wasl and the lam of the article
        article = None
        if L == "ٱ":
            detail = 0
            if S[i + 1].L == "ل" and not u.last:
                article = i + 1
            if u.first and not u.last:
                detail = start_vowel(S, i, article)
            mark("hamzat_wasl", i, detail=detail)
        elif L == "ل" and u.vowel and not u.last and S[i + 1].L == "ل" and (u.first or S[i - 1].first and S[i - 1].L in "وفأ"):
            if is_allah(S, i):  # lillah: only one lam of the name is written
                mark("allah_light", i + 1)
            else:
                article = i + 1  # li-/la- + al-: the alif is not written
        if article:
            lam, x = S[article], S[article + 1] if not S[article].last else None
            word = "".join(c.L for c in S[max(0, i - 3):i + 9] if c.w == u.w and c.key == key)
            if SHADDA in lam.M:
                mark("lam_shamsiyya", article, detail=1)  # two lams written as one
            elif SUKUN in lam.M:
                verb = x.L == "ت" and L == "ٱ" or (key, word) in LAM_VERBS
                mark("lam_izhar" if verb else "lam_qamariyya", article)
                lam_seen.add(id(lam))
            elif lam.bare and x and SHADDA in x.M:
                if not is_allah(S, article):
                    mark("lam_shamsiyya", article, article + 1)
                lam_seen.add(id(lam))
        if L == "ل" and u.bare and t and t.L == "ذ" and SHADDA in t.M and id(u) not in lam_seen:
            mark("lam_shamsiyya", i, j)  # ءَآلذَّكَرَيْنِ
            lam_seen.add(id(u))
        if L == "ل" and SUKUN in M and id(u) not in lam_seen:
            mark("lam_izhar", i)

        # -------- the name Allah
        if L == "ل" and u.bare and not u.first and is_allah(S, i):
            p = i - 1
            inside = not S[p].first if S[p].L == "ٱ" else True
            start = S[p].L == "ٱ" and S[p].first
            v = prev_vowel(p if S[p].L == "ٱ" else i)
            joined = "allah_light" if v == "i" else "allah_heavy"
            q = p - 1
            far = start and (q < 0 or S[q].end or S[q].pause)
            if far and joined == "allah_light":
                mark("allah_light", i, i + 1, cond=2)
                mark("allah_heavy", i, i + 1, cond=3)
            else:
                mark(joined if inside or q >= 0 else "allah_heavy", i, i + 1)

        # -------- merging of other letters
        if u.bare and L not in "نماىٱ" and not is_madd(i) and t and id(u) not in lam_seen and not (u.sakt and u.last):
            pair = (L, t.L)
            if pair == ("ط", "ت"):
                mark("jinsayn_naqis", i, j, cond=join(b))
            elif SHADDA in t.M:
                rule = "mithlayn" if L == t.L else "jinsayn" if pair in JINS else "qaribayn" if pair in {("ل", "ر"), ("ق", "ك")} else None
                if rule:
                    mark(rule, i, j, cond=join(b))
                elif not is_allah(S, i):
                    odd["merge"].append((key, u.w, pair))
            elif not own_madd(i):
                odd["bare"].append((key, u.w, pair))

        # -------- qalqalah
        if L in QALQ:
            if SUKUN in M:
                mark("qalqalah_sughra", i, cond=2 if final and stop else 0)
            if final and stop and "\u064b" not in M:
                mark("qalqalah_akbar" if SHADDA in M else "qalqalah_kubra", i, cond=1)

        # -------- heavy letters
        if L in HEAVY:
            long = is_madd(i + 1) if i + 1 < N and not u.last else ""
            level = {"a": 1 if long or DAGGER in M else 2, "u": 3, "i": 5}.get(u.vowel, 4)
            mark("tafkheem", i, detail=level)

        # -------- ra
        if L == "ر":
            if "\u06ea" in M:
                own = "ra_light"
            elif u.vowel:
                own = "ra_light" if u.vowel == "i" else "ra_heavy"
            else:
                own = ra_sakin(i)
                if own == "ra_light" and SUKUN in M and not u.last and S[i + 1].L in HEAVY and S[i - 1].vowel == "i":
                    own = "ra_both" if S[i + 1].vowel == "i" else "ra_heavy"
            if final and stop and u.vowel and "\u064b" not in M:
                paused = "ra_both" if key in RA_BOTH_STOP and u.end else ra_sakin(i)
                if paused == own:
                    mark(own, i)
                else:
                    mark(paused, i, cond=1)
                    mark(own, i, cond=2)
            else:
                mark(own, i)

        # -------- madd
        kind = is_madd(i)
        own = own_madd(i)
        if kind or own:
            silah = L == "ه" and u.has("\u06e5\u06e6")
            hamza_before = kind and S[i - 1].L in HAMZA or own and L in HAMZA
            if MADDAH in M and t:
                tail = S[j + 1] if j + 1 < N and not t.last else None
                calling = b == 0 and own and DAGGER in M and L in "يه" and (u.first or S[i - 1].first and S[i - 1].L in "وفأ")
                if t.L in HAMZA:
                    if b == 0 and not calling:
                        mark("madd_muttasil", i, j, detail=1 if word_end(i) == j and stop else 0)
                    else:
                        mark("madd_silah_kubra" if silah else "madd_munfasil", i, j, cond=join(b))
                        if b >= 2 and not silah:
                            mark("madd_tabii", i, cond=1)
                elif SHADDA in t.M or t.bare and tail and SHADDA in tail.M:
                    mark("madd_lazim_muthaqqal", i, j)
                    if hamza_before and t.L == "ل":
                        mark("madd_farq", i - 1, i)
                elif SUKUN in t.M:
                    mark("madd_lazim_mukhaffaf", i, j)
                    if hamza_before and t.L == "ل":
                        mark("madd_farq", i - 1, i)
                else:
                    odd["maddah"].append((key, u.w, t.L))
            elif silah:
                mark("madd_silah_sughra", i, cond=2 if stop else 0)
            else:
                e = word_end(i)
                arid = stop and e == i + 1 and "\u064b" not in (S[e].M if S[e].L != "ة" else "")
                cond = 2 if arid and u.end else 0
                if arid:
                    mark("madd_arid", i, e, cond=1)
                if t and t.L == "ٱ" and e == i:
                    mark("madd_dropped", i, cond=join(b))
                    if b >= 2:
                        mark("madd_tabii", i, cond=1)
                elif hamza_before:
                    mark("madd_badal", *([i - 1, i] if kind else [i]), cond=cond)
                elif kind and S[i - 1].L == "ي" and kind == "i" and SHADDA in S[i - 1].M or own and L == "ي" and "\u06e7" in M and SHADDA in M \
                        or kind in "ui" and b == 1 and t and t.vowel and (kind, t.L) in {("u", "و"), ("i", "ي")}:
                    mark("madd_tamkin", i, cond=cond)
                else:
                    mark("madd_tabii", i, cond=cond)
        elif MADDAH in M:
            odd["maddah-stray"].append((key, u.w, L))

        if L in "ويى" and SUKUN in M and not u.first and S[i - 1].vowel == "a" and stop and word_end(i) == i + 1 and "\u064b" not in S[i + 1].M:
            mark("madd_lin", i, i + 1, cond=1)

        # -------- endings
        if final and stop:
            if "\u064b" in M and L != "ة":
                mark("madd_iwad", i, cond=1)
            if L == "ة":
                mark("ta_marbuta", i, cond=1)

        # -------- special marks
        if "\u06e0" in M:
            mark("alif_waqf", i)
        for c, rule in (("\u06ea", "imala"), ("\u06ec", "tasheel"), ("\u06eb", "ishmam"), ("\u06e3", "seen_or_sad")):
            if c in M:
                mark(rule, i)
        if "\u06dc" in M and L == "ص":
            mark("seen_for_sad", i)
        if key == "49:11" and L == "ٱ" and u.first and S[i + 1].L == "ل" and S[i + 1].vowel == "i":
            mark("naql", i, i + 1, i + 2)
        if key == "30:54" and L == "ض":
            mark("duf", i)
        if key == "27:36" and "\u06e6" in M:
            mark("ataan", i)

    # signs that stand on their own above the line
    for key, words in verses:
        for w, word in enumerate(words):
            for i, c in enumerate(word):
                rule = WAQF.get(c) or ("sajdah" if c == "\u06e9" else "sakt" if c == "\u06dc" and key in SAKT else "sakt_opt" if c == "\u06dc" and key == "69:28" else None)
                if rule:  # the space before a sign carries it, so they stay together
                    start = i - 1 if i and word[i - 1] == " " else i
                    order[key].append((False, RID[rule], len(order[key]), [RID[rule], 0, 0, c, w, start, i + 1]))
        marks[key] = [x[3] for x in sorted(order[key], key=lambda x: x[:3])]
    return marks


def is_allah(S, i):
    """S[i] is the first lam of the name Allah (also in Allahumma and lillah)"""
    if S[i].last or i + 2 >= len(S) or S[i + 1].last:
        return False
    a, h = S[i + 1], S[i + 2]
    if S[i].L != "ل" or a.L != "ل" or SHADDA not in a.M or FATHA not in a.M or h.L != "ه" or SUKUN in h.M:
        return False
    return h.last or (S[i + 3].L == "م" and SHADDA in S[i + 3].M and S[i + 3].last)


def start_vowel(S, i, article):
    """vowel used when starting on a connecting hamza: 1 = a, 2 = i, 3 = u"""
    word = [i]
    while not S[word[-1]].last:
        word.append(word[-1] + 1)
    sk = "".join(S[k].L for k in word)
    if article:
        lam = S[article]
        verb = SUKUN in lam.M and S[article + 1].L == "ت"
        if not verb:
            return 1
    if re.match("ٱ(سم|بن|مرؤ|مرأ|مرئ|ثن)", sk) and not sk.startswith("ٱسمع"):
        return 2
    if re.match("ٱ(مشوا|قضوا|بنوا|مضوا|ئتوا|ئتون)", sk):
        return 2  # their damma is not original
    second = S[i + 1]
    third = second if SHADDA in second.M else S[i + 2]
    return 3 if third.vowel == "u" else 2


def muqattaat(S, i, mark, nxt, join):
    """the separate letters at the opening of surahs are read by their names"""
    u = S[i]
    j, b = nxt(i)
    t = S[j] if j is not None else None
    if u.L in "لمسعصقكن":
        mark("madd_lazim_harfi", i, detail=1 if u.L == "ع" else 0)
    elif u.L != "ا":
        mark("madd_tabii", i)
    if u.L == "ر":
        mark("ra_heavy", i)
    if u.L in HEAVY:
        mark("tafkheem", i, detail=1)
    if u.L == "ص":  # sad ends in dal
        if u.last:
            mark("qalqalah_kubra", i, cond=1)
            mark("qalqalah_sughra", i, cond=2)
    if not t:
        return
    if u.L in "لم":  # both names end in meem
        if t.L not in "ٱ":
            mark("idgham_shafawi" if t.L == "م" else "izhar_shafawi", i, j, cond=join(b))
    if u.L in "سعن":  # these names end in noon
        if u.last and u.key in ("36:1", "68:1"):
            mark("izhar_muqattaat", i, cond=2)
        elif t.L == "م":
            mark("idgham_ghunnah", i, j)
        elif t.L in "صسقت":
            mark("ikhfa", i, j, cond=join(b))
        else:
            odd["muq"].append((u.key, u.L, t.L))


# ================================================================ run
def get(url, name):
    path = os.path.join(RAW, name)
    if not os.path.exists(path):
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        body = urllib.request.urlopen(req, timeout=60).read()
        json.loads(body)
        open(path, "wb").write(body)
    return json.load(open(path))


if __name__ == "__main__":
    chapters = get(f"{API}/chapters", "chapters.json")["chapters"]
    TR = {"en": 20, "ru": 45, "uz": 55}
    trans = {lang: get(f"{API}/quran/translations/{i}", f"tr{i}.json")["translations"] for lang, i in TR.items()}
    for d in [OUT] + [os.path.join(OUT, x) for x in TR]:
        os.makedirs(d, exist_ok=True)

    tags = {}
    if len(sys.argv) > 2:
        tags = {v["verse_key"]: v["text_uthmani_tajweed"] for v in json.load(open(sys.argv[2]))["verses"]}
    count, ours, juz, total, texts = collections.Counter(), {}, {}, 0, {}
    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))

    for ch in chapters:
        n = ch["id"]
        raw = json.load(open(f"{RAW}/w{n}.json"))["verses"]
        assert len(raw) == ch["verses_count"], n
        rows, verses = [], []
        for v in raw:
            # 2:181 has its ayah number mislabelled as a word, hence the letter test
            ws = [w for w in v["words"] if w["char_type_name"] == "word" and skeleton(w["text_uthmani"])]
            # one precomposed letter form is split so every madd is written the same way
            txt = [w["text_uthmani"].replace("\u0622", "\u0627\u0653").replace("رَ ةٌ", "رَةٌ") for w in ws]
            verses.append((v["verse_key"], txt))
            rows.append([[t, (w.get("transliteration") or {}).get("text") or "", (w.get("translation") or {}).get("text") or ""] for t, w in zip(txt, ws)])
            juz.setdefault(v["juz_number"], [n, v["verse_number"]])
        marks = detect_surah(verses)
        for key, _ in verses:
            ours[key] = marks[key]
            count.update(RULES[m[0]] for m in marks[key])
        texts.update(verses)
        with open(f"{OUT}/{n}.js", "w", encoding="utf-8") as f:
            f.write(f"QURAN[{n}]={{w:{dump(rows)},m:{dump([marks[k] for k, _ in verses])}}};\n")
        for lang in TR:
            part = [html.unescape(re.sub(r"<[^>]+>", "", re.sub(r"<sup[^>]*>.*?</sup>", "", r["text"]))).strip() for r in trans[lang][total:total + len(rows)]]
            assert len(part) == len(rows)
            if lang == "uz":  # the source types every apostrophe as a backtick or quote
                part = [re.sub(r"[`‘’'](?=\w)|(?<=\w)[`‘’']", "ʼ", re.sub(r"([oOgG])[`‘’']", "\\1ʻ", t)) for t in part]
            with open(f"{OUT}/{lang}/{n}.js", "w", encoding="utf-8") as f:
                f.write(f"QTR[{n}]={dump(part)};\n")
        total += len(rows)

    index = {"rules": RULES, "surahs": [[c["name_arabic"], c["name_simple"], c["verses_count"], int(c["revelation_place"] != "makkah")] for c in chapters],
             "juz": [juz[j] for j in sorted(juz)]}
    with open(f"{OUT}/index.js", "w", encoding="utf-8") as f:
        f.write(f"window.QURAN={{}};window.QTR={{}};window.QINDEX={dump(index)};\n")
    print("verses", total, "juz", len(juz))
    print(dict(count))
    for k, v in odd.items():
        print("ODD", k, len(v), v[:12])

    for mine, theirs in [("ikhfa", "ikhafa"), ("iqlab", "iqlab"), ("idgham_ghunnah", "idgham_ghunnah"), ("idgham_no_ghunnah", "idgham_wo_ghunnah"),
                         ("ikhfa_shafawi", "ikhafa_shafawi"), ("idgham_shafawi", "idgham_shafawi"), ("lam_shamsiyya", "laam_shamsiyah"),
                         ("hamzat_wasl", "ham_wasl"), ("madd_lazim_", "madda_necessary"), ("madd_muttasil", "madda_obligatory"), ("jinsayn", "idgham_mutajanisayn"), ("qaribayn", "idgham_mutaqaribayn")] if tags else []:
        a = {k for k, ms in ours.items() if any(RULES[m[0]].startswith(mine) and not (m[1] == 2 and (m[4] == len(texts[k]) - 1 or m[4] == 0)) for m in ms)}
        t = {k for k, x in tags.items() if f"class={theirs}>" in x}
        print(f"check {mine:18} ours={len(a):5} api={len(t):5} both={len(a & t):5} only-ours={sorted(a - t)[:5]} only-api={sorted(t - a)[:5]}")
