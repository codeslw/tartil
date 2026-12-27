#!/usr/bin/env python3
"""Fetches word timings for the reciters of the Quran section into js/quran/t/<recitation>/<surah>.js

Usage:  python3 tools/timings.py <cache_dir>
Each ayah is a flat list of start,end pairs in milliseconds, one pair per word (0,0 = unknown).
"""
import concurrent.futures as cf, json, os, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDS = [2, 3, 4, 6, 7, 9, 10, 12]
cache = sys.argv[1]
os.makedirs(cache, exist_ok=True)


def fetch(job):
    r, s = job
    path = f"{cache}/{r}_{s}.json"
    for attempt in range(4):
        try:
            if not os.path.exists(path):
                url = f"https://api.qurancdn.com/api/v4/recitations/{r}/by_chapter/{s}?fields=segments&per_page=300"
                body = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=30).read()
                json.loads(body)["audio_files"]
                open(path, "wb").write(body)
            return r, s, json.load(open(path))["audio_files"]
        except Exception as e:
            err = e
            time.sleep(1 + attempt)
    return r, s, err


failed, no_time = [], {}
with cf.ThreadPoolExecutor(8) as pool:
    for r, s, files in pool.map(fetch, [(r, s) for r in IDS for s in range(1, 115)]):
        if isinstance(files, Exception):
            failed.append((r, s, str(files)))
            continue
        rows = []
        for a in files:
            t = {}
            for seg in a.get("segments") or []:
                if len(seg) == 4:
                    for w in range(int(seg[0]), int(seg[1])):
                        t[w] = (int(seg[2]), int(seg[3]))
            rows.append([x for w in range(max(t) + 1) for x in t.get(w, (0, 0))] if t else [])
            if not t:
                no_time.setdefault(r, []).append(a["verse_key"])
        os.makedirs(f"{ROOT}/js/quran/t/{r}", exist_ok=True)
        with open(f"{ROOT}/js/quran/t/{r}/{s}.js", "w") as f:
            f.write(f'QTIME["{r}/{s}"]={json.dumps(rows, separators=(",", ":"))};\n')
print("failed", failed)
print("ayat without timings", {r: (len(v), v[:5]) for r, v in no_time.items()})
