# Tartil: interactive tajweed guide (Hafs 'an 'Asim, Shatibiyyah)

Live: https://codeslw.github.io/tartil/ (GitHub Pages, from the `main` branch; every push updates it in a minute or two)

## Run

    python3 -m http.server 4173 --bind 127.0.0.1

Then open http://localhost:4173. Run it from this folder.
Double-clicking index.html also works, but the browser may block the microphone there.
Internet is needed: audio and fonts are streamed.

## Layout

- `js/content.js`  lesson text, rule names, quiz questions (edit this to change wording)
- `js/app.js`      the app
- `css/style.css`  the look. Colours are the variables at the top (light, then dark); the tajweed colours carry meaning.
- `css/icons.css`  the icons (`<i class="i i-home">`) and the tile pattern `--girih`
- `js/data.js`     generated, do not edit
- `tools/build.py` rebuilds data.js: `python3 tools/build.py <cache-folder>`
- `tools/curated.json` hand-picked examples (verse, word, note)

## Finding your way

Four sections: Home, Quran, Tajweed, Arabic. The sidebar (Menu on a phone) lists what is in the open section.
Keys: `/` or Cmd/Ctrl+K searches everything, `1` to `9` answer a question, Space plays or pauses, Esc closes.

## Sources

Quran text, translations and word timings: Quran.com API. Audio: Sheikh Mahmoud Khalil
Al-Husary, teaching (Muallim) recitation from everyayah.com; single words from Quran.com.

The lesson text has not been reviewed by a qualified tajweed teacher. Please have one check it
before sharing it with others.

## Languages

English, Russian, Uzbek (Latin). Switch in the sidebar.
- `js/i18n.js`: interface text for all three.
- `js/lang/ru.js`, `js/lang/uz.js`: lesson translations. Quiz answers follow the English order, so keep it.
- `js/lang/tr-*.js`: ayah translations (Kuliev; Muhammad Sodiq Muhammad Yusuf), made by `python3 tools/translations.py`.

## Full Quran section

- `js/quran.js`: the page, popups and player. `js/quran-rules.js`: the wording of all 65 rule entries in three
  languages, the colour families and the reciter list. Edit these two to change text or reciters.
- `js/quran/`: generated, do not edit. `python3 tools/build_quran.py <cache-folder>` finds the tajweed rules in all
  6,236 ayat; `python3 tools/timings.py <cache-folder>` fetches word timings. The first needs the `w<N>.json` files
  that `tools/build.py` caches.
- `python3 tools/test_quran.py`: known-answer tests plus checks over the whole Quran. Run it after every change.
- After any change, raise `?v=` in `index.html` and in `loadScript` (`js/quran.js`), or browsers keep the old files.
- Recitations are streamed from everyayah.com, so listening needs internet.

## Learn Arabic section

7,000 words and a grammar course in 83 lessons, in English, Russian and Uzbek. Address: `#arabic`.

- `js/arabic.js`: the pages, exercises, pictures and voice. `js/arabic-text.js`: interface wording, topic and unit names.
- `js/arabic/`: generated, do not edit. `words.js` is the list, `w/<n>.js` the details (100 words each), `g/<id>.js` one lesson.
- `tools/arabic/`: what the section is made from. Edit these, then rebuild.
  - `lessons/<id>.json`: one lesson each. Format in `LESSON_FORMAT.md`, order in `CURRICULUM.md`.
  - `entries/*.json`: definitions and sample sentences in three languages, by word id. Format in `ENTRY_FORMAT.md`.
  - `words.tsv`: the reviewed list (spelling, topic, root, translations). `extras.tsv`: words added by hand.
    `fixes.tsv`: later corrections (`id<TAB>D` drops a word). `spelling.tsv`: corrected headwords.
    `forms.tsv`: corrected forms and usage, for example `pl:أَفْكَار`, `pres:يَكَادُ` (which conjugation) `n:~5` (per million),
    `fix:old>new` (a wrong form in the tables) or `del:plf` (drop a table).
    The ids are the ones in `words.tsv`; `x<n>` is line n of `extras.tsv`, so add new words only at the end of that file.

Rebuild and check:

    python3 tools/arabic/build.py <cache-folder>
    python3 tools/arabic/test.py

After any change raise `?v=` for the changed files in `index.html`, and the `js/arabic/` one in `loadScript` (`js/quran.js`).

The cache folder is about 1 GB and is not kept in the project. To make it again:

1. `dl/kaikki/ar.jsonl`: Arabic from https://kaikki.org/dictionary/Arabic/ (English Wiktionary)
2. `dl/freq/ar_full.txt`: https://github.com/hermitdave/FrequencyWords, `content/2018/ar/ar_full.txt`
3. `dl/tatoeba/`: `ara_sentences`, `eng_sentences`, `rus_sentences`, `ara-eng_links`, `ara-rus_links` (`.tsv.bz2`)
   from https://downloads.tatoeba.org/exports/per_language/
4. `mkdir work`, then `python3 -I tools/arabic/extract.py <cache>/dl/kaikki/ar.jsonl <cache>/work/lem.pkl`
   and `python3 tools/arabic/rank.py <cache>`

What to know about the data:

- The usage score is "times per million words" in film and TV subtitles (162 million words). Everyday words rank higher
  there than they would in newspapers or books. Subtitles have no vowels, so for words spelled alike the split is an estimate.
- Roots repeat: a root gives a family of words, and 7,000 common roots do not exist.
- Every word has a definition and two sample sentences in `entries/`. A word that enters the list without one still
  shows translation, forms, score and voice, with Tatoeba sentences where there are any, so add its entry after a
  list change (`test.py` requires one only for the top 1,000; the build prints how many words have one).
- All 7,000 entries and all 83 lessons were read once in full by AI in December 2026. It found a real error in 342 words
  (about 5%, half of them in the form lists) and in most lessons; these were fixed. The Quran quotes in the lessons
  were compared with the app's own Quran text. The fixes had no second full read, so some errors surely remain.
- A verb without a personal passive shows no passive participle, and a regular plural in ات that Wiktionary leaves out
  is added only when subtitles really use it (`regular()` in `build.py`).
- Voice: a recording from Wikimedia Commons where there is one, otherwise the Arabic voice of the device. A device
  without an Arabic voice stays silent for those words and shows a note.
- Translations, definitions, sentences and lessons were written with AI and have not been reviewed by an Arabic teacher.

Licences: word forms from Wiktionary (CC BY-SA 4.0), counts from FrequencyWords (CC BY-SA 4.0, OpenSubtitles 2018),
sentences from Tatoeba (CC BY 2.0 FR). Publishing the section means naming these sources and keeping CC BY-SA for that data.
