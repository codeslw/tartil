# Arabic grammar course: how to write a lesson

A complete Arabic grammar (nahw + sarf) for beginners to advanced, inside a Quran/tajweed learning app, in English, Russian and Uzbek (Latin). Readers know nothing about linguistics. Read `CURRICULUM.md` (whole order and what each lesson must cover) and the model lesson `out/idafa.json`: match its depth, tone and format. Write each of your lessons to `out/<id>.json`.

## Content
- Cover EVERY point listed for the lesson, correctly. This is a reference people will trust: every ending, table cell and i'rab must be right. Full vowels on all Arabic in examples, tables and exercises.
- Order inside a lesson: idea in plain words → rule → full table(s) → examples → finer points → common mistake (`warn`) → `deep` (exceptions, why, classical/Quran use, differences between grammarians only if useful). Verb lessons show complete paradigms (all 13-14 persons) for a model verb.
- 8-14 sections; 12+ example sentences in total for a normal lesson; short paragraphs. Use the Arabic term in brackets once with a transliteration, then the plain word. Uzbek and Russian readers: compare with their language where it helps (Uzbek: -ni, -ning, -da endings, no gender, verb last; Russian: cases, gender, aspect, no "is"). Russian and Uzbek must be natural writing, not word-for-word translation, and must say everything the English says. Uzbek readers know the Islamic school terms (muzof, fe'l, foil, kelishik): use natural modern Uzbek with those in brackets.
- Everyday, wholesome sentences; some short Quran phrases are welcome where they show the rule, copied exactly, with the reference in the note, e.g. ["Quran 1:2",...]. If you are not certain of the exact wording, do not quote.
- No images of living beings: pictures and emoji only of objects, places, nature (no people, faces, animals, hands).
- Plain style. No em dashes, no filler, no exclamation marks.

## Format (JSON, UTF-8). A text triple T is always `["en","ru","uz"]`
Allowed tags inside T: <b> <i> <br> <ul> <ol> <li>. Uzbek: oʻ gʻ with ʻ (U+02BB), tutuq ʼ (U+02BC).
In Arabic strings, square brackets highlight the part being taught: `كِتَابُ [الطَّالِبِ]`. They are removed for audio. (Not inside T, except plain Arabic words.)
Top level: `id`, `n` (number in curriculum), `unit` ("U1".."U12"), `min` (minutes), `ar` (Arabic title), `t` T title, `sum` T 1-2 sentences, `sec` [], `vocab` [8-20 headwords], `q` [9-12 exercises].
`sec` items (optional `h`: T heading on any):
- `{"k":"p","x":T}` text · `{"k":"rule","x":T}` highlighted rule · `{"k":"warn","x":T}` common mistake · `{"k":"tip","x":T}` memory trick · `{"k":"deep","x":T}` deep dive
- `{"k":"ex","i":[[arabic, T, optional T note], ...]}`
- `{"k":"table","head":[T or string,...],"rows":[[cell,...],...]}` cell = Arabic string or T. Max 6 columns.
- `{"k":"fig",...}` a static picture, at least one per lesson, where it really helps:
  - `"f":"sent","w":[[arabicWord, T role, colour a-f],...],"c":T` sentence parsed word by word (words in reading order)
  - `"f":"root","r":"ك-ت-ب","w":[[arabic,T],...max 8]` word family around a root
  - `"f":"time","w":[["past"|"now"|"future",arabic,T],...]` time line
  - `"f":"flow","w":[[T question, T answer if yes],..., T final answer if all no]` decision ladder
  - `"f":"tree","r":T,"w":[[T branch,[arabic or T,...]],...]` classification
  - `"f":"place","w":[[on|under|above|in|infront|behind|beside|between|around|from|to, arabic, T],...]` box-and-ball position pictures
  - `"f":"pics","w":[["📖",arabic,T],...]` object pictures · `"f":"clock","w":[["3:30",arabic,T],...]` clock faces
`vocab`: headwords spelled exactly as in `heads.txt` (dictionary form without case ending; verbs past 3rd person masculine). Prefer frequent words, used in the lesson. The checker suggests spellings.
`q` exercises, all with `q` T question and `w` T explanation of WHY (task has no `w`): use at least 4 kinds, easy to hard, and test every main point:
- `{"k":"mc","q":T,"o":[3-5 options: Arabic string or T],"a":index,"w":T}` (max 6; exactly one correct; the app shuffles options)
- `{"k":"type","q":T,"a":["accepted answer",...],"w":T}` typed Arabic, vowels optional for the learner, so the answer must be recognisable without vowels
- `{"k":"order","q":T,"a":"correct sentence of 3-9 words","w":T}` learner taps shuffled words; only one order may be right
- `{"k":"match","q":T,"p":[[left,right],...3-6],"w":T}` cells Arabic or T, all pairs unambiguous
- `{"k":"fix","q":T,"s":"sentence with one wrong word","a":0-based index of the wrong word,"c":"corrected sentence","w":T}`
- `{"k":"task","q":T,"m":["model answer",...]}` speaking/writing task, one at the end

Finish each lesson with `python3 -I check.py <id>` in the folder and fix all errors; then reread your Arabic once for wrong endings and your exercises for a second possible answer. Write lessons yourself, one Write call per file; no scripts generating text, no web, no sub-agents. Touch only your own files. Reply with two lines: done ids and any real doubt.
