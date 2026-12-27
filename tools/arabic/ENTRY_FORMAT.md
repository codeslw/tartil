# Full dictionary entries (one per word in the list)

Learners' dictionary (English, Russian, Uzbek-Latin) inside a Quran/tajweed learning app. Input `in<N>.tsv`: id, word, part of speech, root, en, ru, uz, key forms. Write `out<N>.json`, a UTF-8 JSON object with EVERY id:

"123": {"d":["en","ru","uz"], "s":[["Arabic sentence",["en","ru","uz"]], ["Arabic sentence",["en","ru","uz"]]], "n":["en","ru","uz"]}

- `d`: a real definition, one plain sentence of about 8-20 words that explains the meaning (not just a synonym), incl. a second common sense if there is one. For function words: what it does and what follows it.
- `s`: exactly two sample sentences, 3-9 words, everyday and useful, correct Modern Standard Arabic, FULLY vowelled with correct case and mood endings (the last word may be in pause without its final vowel, but keep it consistent: write the ending). The headword must appear in both, in two different forms or senses where natural (e.g. past and present; singular and plural). Mostly common easy words around it. Wholesome content (no alcohol, dating, gambling, violence for its own sake). No personal names except common ones like مُحَمَّد, مَرْيَم, خَالِد. Do not quote the Quran.
- Translations natural in each language, meaning the same thing. Uzbek: modern Latin with oʻ gʻ (U+02BB) and ʼ (U+02BC); Russian natural.
- `n` optional, only when it really helps (about 1 in 3): short usage note such as the preposition a verb needs, an irregular plural trap, a frequent mix-up. Same rule: 3 languages.
- If the given en/ru/uz gloss is wrong, still write the entry for the correct common meaning and mention the id in your reply.
- No HTML, no em dashes, no tabs or line breaks inside strings.

You are the expert lexicographer: write everything yourself, no scripts generating text, no web, no sub-agents. Work in parts of 34 words: write `p<N>_1.json`, `p<N>_2.json`, `p<N>_3.json` (each a complete JSON object), then run `python3 -I check.py <N>`, which validates the parts and merges them into `out<N>.json`; fix all errors in the parts and rerun. Touch only your own files. Reply in one or two lines.
