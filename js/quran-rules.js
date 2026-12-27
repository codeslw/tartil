/* Every rule the Quran section can point at.
   id: [colour family, lesson id, Arabic name, { language: [name, why it applies here, how to read it] }]
   {a} is the letter the rule sits on, {b} the letter after it. */
"use strict";
window.QRULES = {
  /* ---- noon sakinah and tanween ---- */
  izhar: ["izhar", "izhar", "إظهار حلقي", {
    en: ["Izhar (clear n)", "A noon with sukun or a tanween is followed by {b}, a throat letter (ء ه ع ح غ خ).", "Say the n clearly, with no extra hum."],
    ru: ["Изхар (ясный «н»)", "После нуна с сукуном или танвина стоит {b} — горловая буква (ء ه ع ح غ خ).", "Произнесите «н» чётко, без лишней гунны."],
    uz: ["Izhor (aniq «n»)", "Sukunli nun yoki tanvindan keyin {b} — halq harfi kelgan (ء ه ع ح غ خ).", "«N» ni aniq, ortiqcha gʻunnasiz ayting."] }],
  izhar_mutlaq: ["izhar", "idgham", "إظهار مطلق", {
    en: ["Izhar Mutlaq", "The noon and {b} are inside one word, so they do not merge.", "Say the n clearly."],
    ru: ["Изхар мутлак", "Нун и {b} стоят внутри одного слова, поэтому не сливаются.", "Произнесите «н» ясно."],
    uz: ["Izhori mutlaq", "Nun va {b} bitta soʻz ichida, shuning uchun idgʻom boʻlmaydi.", "«N» ni aniq ayting."] }],
  izhar_muqattaat: ["izhar", "idgham", "إظهار رواية", {
    en: ["Clear n by transmission", "The letter name ends in n and a waw follows. Hafs keeps this n clear.", "Do not merge the n into the waw."],
    ru: ["Ясный «н» по передаче", "Название буквы оканчивается на «н», далее следует вав. Хафс читает этот «н» ясно.", "Не сливайте «н» с вавом."],
    uz: ["Rivoyat boʻyicha aniq «n»", "Harf nomi «n» bilan tugaydi, keyin vov keladi. Hafs bu «n» ni aniq oʻqiydi.", "«N» ni vovga qoʻshmang."] }],
  idgham_ghunnah: ["idgham", "idgham", "إدغام بغنة", {
    en: ["Idgham with ghunnah", "A noon with sukun or a tanween is followed by {b}, one of ي ن م و.", "Merge the n into {b} and hum for 2 counts."],
    ru: ["Идгам с гунной", "После нуна с сукуном или танвина стоит {b} — одна из букв ي ن م و.", "Влейте «н» в {b} и тяните гунну 2 хараката."],
    uz: ["Gʻunnali idgʻom", "Sukunli nun yoki tanvindan keyin {b} kelgan — ي ن م و harflaridan biri.", "«N» ni {b} ga qoʻshib, 2 harakat gʻunna qiling."] }],
  idgham_no_ghunnah: ["idghamx", "idgham", "إدغام بلا غنة", {
    en: ["Idgham without ghunnah", "A noon with sukun or a tanween is followed by {b}.", "Drop the n fully and read {b} doubled, with no hum."],
    ru: ["Идгам без гунны", "После нуна с сукуном или танвина стоит {b}.", "«Н» исчезает полностью, {b} читается удвоенно, без гунны."],
    uz: ["Gʻunnasiz idgʻom", "Sukunli nun yoki tanvindan keyin {b} kelgan.", "«N» butunlay yoʻqoladi, {b} tashdidli va gʻunnasiz oʻqiladi."] }],
  iqlab: ["iqlab", "iqlab", "إقلاب", {
    en: ["Iqlab", "A noon with sukun or a tanween is followed by ب.", "Turn the n into a light m and hum for 2 counts."],
    ru: ["Икляб", "После нуна с сукуном или танвина стоит ب.", "Замените «н» на лёгкий «м» и тяните гунну 2 хараката."],
    uz: ["Iqlob", "Sukunli nun yoki tanvindan keyin ب kelgan.", "«N» ni yengil «m» ga aylantirib, 2 harakat gʻunna qiling."] }],
  ikhfa: ["ikhfa", "ikhfa", "إخفاء حقيقي", {
    en: ["Ikhfa", "A noon with sukun or a tanween is followed by {b}, one of the 15 ikhfa letters.", "Hide the n: a 2-count hum while the mouth gets ready for {b}."],
    ru: ["Ихфа", "После нуна с сукуном или танвина стоит {b} — одна из 15 букв ихфа.", "Скройте «н»: гунна 2 хараката, пока рот готовится к {b}."],
    uz: ["Ixfo", "Sukunli nun yoki tanvindan keyin {b} kelgan — 15 ixfo harfidan biri.", "«N» ni yashiring: ogʻiz {b} ga tayyorlanguncha 2 harakat gʻunna."] }],
  tanween_kasr: ["silent", "hamzah", "التقاء الساكنين", {
    en: ["Tanween joined with kasra", "A tanween meets a connecting hamza, so two sukuns come together.", "When joining, read the hidden n of the tanween with a kasra: “-ni”."],
    ru: ["Танвин с касрой при соединении", "Танвин встречается с соединительной хамзой: рядом оказываются два сукуна.", "При слитном чтении «н» танвина читается с касрой: «-ни»."],
    uz: ["Tanvinni kasra bilan ulash", "Tanvin vasl hamzasiga duch keladi va ikki sukun yonma-yon keladi.", "Ulab oʻqiganda tanvinning «n» si kasra bilan oʻqiladi: «-ni»."] }],

  /* ---- meem, ghunnah ---- */
  ikhfa_shafawi: ["ikhfa", "meem", "إخفاء شفوي", {
    en: ["Ikhfa Shafawi", "A meem with sukun is followed by ب.", "Close the lips softly and hum for 2 counts."],
    ru: ["Ихфа шафави", "После мима с сукуном стоит ب.", "Мягко сомкните губы и тяните гунну 2 хараката."],
    uz: ["Ixfoi shafaviy", "Sukunli mimdan keyin ب kelgan.", "Lablarni yumshoq yopib, 2 harakat gʻunna qiling."] }],
  idgham_shafawi: ["idgham", "meem", "إدغام شفوي", {
    en: ["Idgham Shafawi", "A meem with sukun is followed by another meem.", "Join them into one doubled m and hum for 2 counts."],
    ru: ["Идгам шафави", "После мима с сукуном стоит ещё один мим.", "Слейте их в один удвоенный «м» с гунной 2 хараката."],
    uz: ["Idgʻomi shafaviy", "Sukunli mimdan keyin yana mim kelgan.", "Ikkalasini bitta tashdidli «m» qilib, 2 harakat gʻunna qiling."] }],
  izhar_shafawi: ["izhar", "meem", "إظهار شفوي", {
    en: ["Izhar Shafawi", "A meem with sukun is followed by {b}, which is neither م nor ب.", "Say the m clearly and briefly. Take extra care before و and ف."],
    ru: ["Изхар шафави", "После мима с сукуном стоит {b} — не م и не ب.", "Произнесите «м» ясно и коротко, особенно перед و и ف."],
    uz: ["Izhori shafaviy", "Sukunli mimdan keyin {b} kelgan — م ham, ب ham emas.", "«M» ni aniq va qisqa ayting, ayniqsa و va ف dan oldin."] }],
  ghunnah_mushaddad: ["ghunnah", "ghunnah", "غنة المشدد", {
    en: ["Ghunnah", "{a} carries a shaddah.", "Hold it with a hum through the nose for 2 counts."],
    ru: ["Гунна", "Над {a} стоит ташдид.", "Удерживайте звук через нос 2 хараката."],
    uz: ["Gʻunna", "{a} tashdidli kelgan.", "Dimogʻ ovozi bilan 2 harakat ushlab turing."] }],

  /* ---- merging ---- */
  mithlayn: ["merge", "mithlayn", "إدغام متماثلين", {
    en: ["Idgham of identical letters", "{a} with sukun meets the same letter.", "Read them as one doubled letter."],
    ru: ["Идгам одинаковых букв", "{a} с сукуном встречает такую же букву.", "Читайте их как одну удвоенную букву."],
    uz: ["Bir xil harflar idgʻomi", "Sukunli {a} oʻziga oʻxshash harfga duch kelgan.", "Ikkalasini bitta tashdidli harf qilib oʻqing."] }],
  jinsayn: ["merge", "mithlayn", "إدغام متجانسين", {
    en: ["Idgham Mutajanisayn", "{a} and {b} share one exit point, and {a} has a sukun.", "{a} disappears into a doubled {b}."],
    ru: ["Идгам мутаджанисайн", "У {a} и {b} одно место образования, и {a} стоит с сукуном.", "{a} исчезает, {b} читается удвоенно."],
    uz: ["Idgʻomi mutajonisayn", "{a} va {b} ning maxraji bir, {a} esa sukunli.", "{a} yoʻqoladi, {b} tashdidli oʻqiladi."] }],
  jinsayn_naqis: ["merge", "mithlayn", "إدغام ناقص", {
    en: ["Incomplete idgham (ط into ت)", "ط with sukun is followed by ت from the same exit point.", "Start with the heaviness of ط, with no bounce, and release a light ت."],
    ru: ["Неполный идгам (ط в ت)", "После ط с сукуном стоит ت — у них одно место образования.", "Начните с твёрдости ط без калькали и закончите мягким ت."],
    uz: ["Toʻliqsiz idgʻom (ط → ت)", "Sukunli ط dan keyin ت kelgan, maxrajlari bir.", "ط ning yoʻgʻonligi bilan boshlang, qalqalasiz, soʻng ingichka ت bilan tugating."] }],
  qaribayn: ["merge", "mithlayn", "إدغام متقاربين", {
    en: ["Idgham Mutaqaribayn", "{a} and {b} come from neighbouring exit points, and {a} has a sukun.", "{a} disappears into a doubled {b}."],
    ru: ["Идгам мутакарибайн", "{a} и {b} близки по месту образования, и {a} стоит с сукуном.", "{a} исчезает, {b} читается удвоенно."],
    uz: ["Idgʻomi mutaqoribayn", "{a} va {b} ning maxrajlari yaqin, {a} esa sukunli.", "{a} yoʻqoladi, {b} tashdidli oʻqiladi."] }],

  /* ---- qalqalah ---- */
  qalqalah_sughra: ["qalqalah", "qalqalah", "قلقلة صغرى", {
    en: ["Qalqalah, lighter", "{a} is a qalqalah letter (ق ط ب ج د) with a sukun, and reading continues.", "Give it a light bounce, without adding a vowel."],
    ru: ["Калькаля, лёгкая", "{a} — буква калькали (ق ط ب ج د) с сукуном, чтение продолжается.", "Дайте лёгкий отскок, не добавляя гласной."],
    uz: ["Qalqala, yengil", "{a} — qalqala harfi (ق ط ب ج د), sukunli, oʻqish davom etadi.", "Yengil sakrating, unli qoʻshmang."] }],
  qalqalah_kubra: ["qalqalah", "qalqalah", "قلقلة كبرى", {
    en: ["Qalqalah, strong", "Stopping on this word gives {a} a sukun at its end.", "Give it a strong, clear bounce."],
    ru: ["Калькаля, сильная", "При остановке на этом слове {a} получает сукун.", "Дайте сильный, ясный отскок."],
    uz: ["Qalqala, kuchli", "Bu soʻzda toʻxtaganda {a} sukunli boʻladi.", "Kuchli va aniq sakrating."] }],
  qalqalah_akbar: ["qalqalah", "qalqalah", "قلقلة أكبر", {
    en: ["Qalqalah, strongest", "Stopping falls on {a} with a shaddah.", "Press the doubled letter first, then bounce."],
    ru: ["Калькаля, самая сильная", "Остановка приходится на {a} с ташдидом.", "Сначала прижмите удвоенную букву, затем дайте отскок."],
    uz: ["Qalqala, eng kuchli", "Toʻxtash tashdidli {a} ga toʻgʻri keladi.", "Avval tashdidli harfni bosing, soʻng sakrating."] }],

  /* ---- madd ---- */
  madd_tabii: ["madd2", "madd-basic", "مد طبيعي", {
    en: ["Natural madd", "A madd letter with no hamza or sukun after it.", "Stretch exactly 2 counts."],
    ru: ["Естественный мадд", "Буква мадда, после которой нет ни хамзы, ни сукуна.", "Тяните ровно 2 хараката."],
    uz: ["Tabiiy madd", "Madd harfidan keyin hamza ham, sukun ham yoʻq.", "Roppa-rosa 2 harakat choʻzing."] }],
  madd_badal: ["madd2", "madd-basic", "مد البدل", {
    en: ["Madd Badal", "A hamza comes right before the madd letter.", "Stretch 2 counts."],
    ru: ["Мадд бадаль", "Хамза стоит прямо перед буквой мадда.", "Тяните 2 хараката."],
    uz: ["Maddi badal", "Hamza madd harfidan bevosita oldin kelgan.", "2 harakat choʻzing."] }],
  madd_tamkin: ["madd2", "madd-basic", "مد التمكين", {
    en: ["Madd Tamkin", "A madd yaa or waw meets another yaa or waw.", "Stretch 2 counts so that neither letter is lost."],
    ru: ["Мадд тамкин", "Я или вав мадда встречается с другой я или вавом.", "Тяните 2 хараката, чтобы не потерять ни одну из букв."],
    uz: ["Maddi tamkin", "Madd yosi yoki vovi boshqa yo yoki vovga duch kelgan.", "Harflar yoʻqolib qolmasligi uchun 2 harakat choʻzing."] }],
  madd_iwad: ["madd2", "madd-basic", "مد العوض", {
    en: ["Madd ‘Iwad", "You stop on a word ending in fathatain.", "Drop the n sound and read an alif of 2 counts."],
    ru: ["Мадд ‘ивад", "Остановка на слове с двумя фатхами на конце.", "Звук «н» отпадает, вместо него алиф в 2 хараката."],
    uz: ["Maddi ivaz", "Ikki fatha bilan tugagan soʻzda toʻxtalyapti.", "«N» tushib, oʻrniga 2 harakatli alif oʻqiladi."] }],
  madd_silah_sughra: ["madd2", "madd-basic", "صلة صغرى", {
    en: ["Silah Sughra", "The pronoun ـه stands between two vowels, with no hamza after it.", "When joining, add a waw or yaa of 2 counts. When stopping, just “h”."],
    ru: ["Малая сыля", "Местоимение ـه стоит между двумя огласованными буквами, хамзы после него нет.", "При слитном чтении добавьте вав или я в 2 хараката. При остановке — просто «х»."],
    uz: ["Kichik sila", "ـه olmoshi ikki harakatli harf orasida, keyin hamza yoʻq.", "Ulab oʻqiganda 2 harakatli vov yoki yo qoʻshing. Toʻxtaganda faqat «h»."] }],
  madd_silah_kubra: ["madd4", "madd-hamza", "صلة كبرى", {
    en: ["Silah Kubra", "The pronoun ـه is followed by a hamza.", "When joining, stretch 4–5 counts."],
    ru: ["Большая сыля", "После местоимения ـه стоит хамза.", "При слитном чтении тяните 4–5 харакатов."],
    uz: ["Katta sila", "ـه olmoshidan keyin hamza kelgan.", "Ulab oʻqiganda 4–5 harakat choʻzing."] }],
  madd_munfasil: ["madd4", "madd-hamza", "مد منفصل", {
    en: ["Madd Munfasil", "The madd letter ends one word and a hamza starts the next.", "Stretch 4–5 counts when joining, 2 if you stop."],
    ru: ["Мадд мунфасыль", "Слово оканчивается буквой мадда, следующее начинается с хамзы.", "Слитно тяните 4–5 харакатов, при остановке — 2."],
    uz: ["Maddi munfasil", "Soʻz madd harfi bilan tugab, keyingisi hamza bilan boshlangan.", "Ulaganda 4–5 harakat, toʻxtaganda 2 harakat choʻzing."] }],
  madd_muttasil: ["madd5", "madd-hamza", "مد متصل", {
    en: ["Madd Muttasil", "The madd letter and the hamza are in the same word.", "Stretch 4–5 counts, always."],
    ru: ["Мадд муттасыль", "Буква мадда и хамза стоят в одном слове.", "Всегда тяните 4–5 харакатов."],
    uz: ["Maddi muttasil", "Madd harfi va hamza bitta soʻzda.", "Doim 4–5 harakat choʻzing."] }],
  madd_arid: ["madd4", "madd-sukun", "مد عارض للسكون", {
    en: ["Madd ‘Arid lis-Sukun", "Stopping here gives the last letter a sukun right after the madd.", "Stretch 2, 4 or 6 counts, and keep one length throughout."],
    ru: ["Мадд ‘арид ли-с-сукун", "При остановке последняя буква сразу после мадда получает сукун.", "Тяните 2, 4 или 6 харакатов, придерживаясь одной длины."],
    uz: ["Maddi orizi sukun", "Toʻxtaganda madddan keyingi oxirgi harf sukunli boʻladi.", "2, 4 yoki 6 harakat choʻzing va bir xil uzunlikni saqlang."] }],
  madd_lin: ["madd4", "madd-sukun", "مد اللين", {
    en: ["Madd al-Lin", "Stopping comes right after a soft {a} (waw or yaa with sukun after a fatha).", "Stretch 2, 4 or 6 counts. When joining, no stretch."],
    ru: ["Мадд лин", "Остановка сразу после мягкой {a} (вав или я с сукуном после фатхи).", "Тяните 2, 4 или 6 харакатов. При слитном чтении не тяните."],
    uz: ["Maddi liyn", "Toʻxtash yumshoq {a} dan keyin keladi (fathadan keyingi sukunli vov yoki yo).", "2, 4 yoki 6 harakat choʻzing. Ulaganda choʻzilmaydi."] }],
  madd_lazim_muthaqqal: ["madd6", "madd-lazim", "مد لازم كلمي مثقل", {
    en: ["Madd Lazim, heavy", "The madd letter is followed by a letter with shaddah in the same word.", "Stretch a full 6 counts, then press the doubled letter."],
    ru: ["Мадд лязим, тяжёлый", "После буквы мадда в том же слове стоит буква с ташдидом.", "Тяните ровно 6 харакатов, затем прижмите удвоенную букву."],
    uz: ["Maddi lozim, ogʻir", "Madd harfidan keyin shu soʻzning oʻzida tashdidli harf kelgan.", "Toʻliq 6 harakat choʻzib, tashdidli harfni bosing."] }],
  madd_lazim_mukhaffaf: ["madd6", "madd-lazim", "مد لازم كلمي مخفف", {
    en: ["Madd Lazim, light", "The madd letter is followed by a permanent sukun in the same word.", "Stretch a full 6 counts."],
    ru: ["Мадд лязим, лёгкий", "После буквы мадда в том же слове стоит постоянный сукун.", "Тяните ровно 6 харакатов."],
    uz: ["Maddi lozim, yengil", "Madd harfidan keyin shu soʻzda doimiy sukun kelgan.", "Toʻliq 6 harakat choʻzing."] }],
  madd_lazim_harfi: ["madd6", "madd-lazim", "مد لازم حرفي", {
    en: ["Madd Lazim in a letter name", "{a} opens the surah and is read by its name, which has three letters.", "Read the name with 6 counts."],
    ru: ["Мадд лязим в названии буквы", "{a} открывает суру и читается по названию из трёх букв.", "Тяните название 6 харакатов."],
    uz: ["Harf nomidagi maddi lozim", "{a} surani ochadi va uch harfli nomi bilan oʻqiladi.", "Nomini 6 harakat choʻzib oʻqing."] }],
  madd_farq: ["madd6", "madd-lazim", "مد الفرق", {
    en: ["Madd al-Farq", "A question hamza meets the hamza of “al-”. The second one becomes a madd.", "Stretch 6 counts, or read the second hamza softened with no stretch. Both are valid."],
    ru: ["Мадд аль-фарк", "Вопросительная хамза встречает хамзу артикля, и вторая превращается в мадд.", "Тяните 6 харакатов или смягчите вторую хамзу без удлинения. Оба чтения верны."],
    uz: ["Maddi farq", "Soʻroq hamzasi «al-» hamzasiga duch kelib, ikkinchisi maddga aylanadi.", "6 harakat choʻzing yoki ikkinchi hamzani choʻzmasdan yumshatib oʻqing. Ikkalasi ham toʻgʻri."] }],
  madd_dropped: ["silent", "madd-basic", "حذف المد", {
    en: ["Madd dropped when joining", "The word ends in a madd letter and the next starts with a connecting hamza.", "When joining, skip the madd. If you stop here, read it with 2 counts."],
    ru: ["Мадд выпадает при соединении", "Слово оканчивается буквой мадда, следующее начинается с соединительной хамзы.", "При слитном чтении мадд не читается. При остановке — 2 хараката."],
    uz: ["Ulaganda madd tushadi", "Soʻz madd harfi bilan tugab, keyingisi vasl hamzasi bilan boshlangan.", "Ulab oʻqiganda madd oʻqilmaydi. Toʻxtasangiz, 2 harakat choʻzing."] }],

  /* ---- hamzat al-wasl, silent letters, lam ---- */
  hamzat_wasl: ["silent", "hamzah", "همزة الوصل", {
    en: ["Hamzat al-Wasl", "This alif is a connecting hamza.", "Skip it when joining from the word before. Say it only if you start here."],
    ru: ["Хамзат аль-васль", "Этот алиф — соединительная хамза.", "При слитном чтении не читается. Произносится, только если вы начинаете отсюда."],
    uz: ["Vasl hamzasi", "Bu alif — ulovchi hamza.", "Oldingi soʻzga ulaganda oʻqilmaydi. Faqat shu yerdan boshlasangiz oʻqiladi."] }],
  silent: ["silent", "special", "حرف لا ينطق", {
    en: ["Silent letter", "The small circle above {a} means it is written but not read.", "Skip it, with no stretch."],
    ru: ["Непроизносимая буква", "Кружок над {a} означает: буква пишется, но не читается.", "Пропустите её и не тяните."],
    uz: ["Oʻqilmaydigan harf", "{a} ustidagi doiracha: yoziladi, lekin oʻqilmaydi.", "Oʻqimay oʻting, choʻzmang."] }],
  alif_waqf: ["silent", "special", "ألف تثبت وقفا", {
    en: ["Alif read only when stopping", "The oval sign above this alif marks a special word of Hafs.", "Joining: skip it. Stopping: read it with 2 counts."],
    ru: ["Алиф только при остановке", "Овальный знак над алифом отмечает особое слово у Хафса.", "Слитно — не читается. При остановке — 2 хараката."],
    uz: ["Faqat toʻxtaganda oʻqiladigan alif", "Alif ustidagi choʻzinchoq belgi Hafsning maxsus soʻzini bildiradi.", "Ulaganda oʻqilmaydi. Toʻxtaganda 2 harakat oʻqiladi."] }],
  alif_76_4: ["special", "special", "سلاسلا", {
    en: ["Salasila: two ways to stop", "A special word of Hafs (76:4).", "Joining: skip the alif. Stopping: either read the alif, or stop on the lam with sukun."],
    ru: ["«Салясиля»: два способа остановки", "Особое слово у Хафса (76:4).", "Слитно алиф не читается. При остановке можно прочитать алиф или остановиться на ляме с сукуном."],
    uz: ["«Salosila»: toʻxtashning ikki yoʻli", "Hafsning maxsus soʻzi (76:4).", "Ulaganda alif oʻqilmaydi. Toʻxtaganda alifni oʻqish ham, sukunli lomda toʻxtash ham mumkin."] }],
  lam_shamsiyya: ["silent", "lam-al", "لام شمسية", {
    en: ["Lam Shamsiyyah", "The lam of “al-” meets {b}, a sun letter.", "Skip the lam and read {b} doubled."],
    ru: ["Солнечный лям", "Лям артикля встречает {b} — солнечную букву.", "Лям не читается, {b} удваивается."],
    uz: ["Shamsiy lom", "«Al-» dagi lom {b} — shamsiy harfga duch kelgan.", "Lom oʻqilmaydi, {b} tashdidli oʻqiladi."] }],
  lam_qamariyya: ["izhar", "lam-al", "لام قمرية", {
    en: ["Lam Qamariyyah", "The lam of “al-” comes before a moon letter.", "Say the lam clearly with its sukun."],
    ru: ["Лунный лям", "Лям артикля стоит перед лунной буквой.", "Произнесите лям ясно, с сукуном."],
    uz: ["Qamariy lom", "«Al-» dagi lom qamariy harfdan oldin kelgan.", "Lomni sukun bilan aniq ayting."] }],
  lam_izhar: ["izhar", "lam-verb", "إظهار اللام", {
    en: ["Clear lam", "This lam with sukun belongs to the word itself and is not followed by ل or ر.", "Say it clearly, without a bounce."],
    ru: ["Ясный лям", "Этот лям с сукуном принадлежит самому слову, и после него нет ل или ر.", "Произнесите его ясно, без отскока."],
    uz: ["Aniq lom", "Bu sukunli lom soʻzning oʻziga tegishli va undan keyin ل yoki ر kelmagan.", "Aniq, sakratmasdan ayting."] }],

  /* ---- heavy and light ---- */
  allah_heavy: ["heavy", "lam-verb", "تفخيم لفظ الجلالة", {
    en: ["Heavy lam in “Allah”", "The vowel before the name Allah is a fatha or damma, or you start with it.", "Read the lam full and heavy."],
    ru: ["Твёрдый лям в слове «Аллах»", "Перед именем Аллаха стоит фатха или дамма, либо чтение начинается с него.", "Читайте лям твёрдо."],
    uz: ["«Alloh» lafzida yoʻgʻon lom", "Alloh lafzidan oldin fatha yoki damma bor, yoki oʻqish undan boshlanadi.", "Lomni yoʻgʻon oʻqing."] }],
  allah_light: ["light", "lam-verb", "ترقيق لفظ الجلالة", {
    en: ["Light lam in “Allah”", "The vowel before the name Allah is a kasra.", "Read the lam light and thin."],
    ru: ["Мягкий лям в слове «Аллах»", "Перед именем Аллаха стоит касра.", "Читайте лям мягко."],
    uz: ["«Alloh» lafzida ingichka lom", "Alloh lafzidan oldin kasra bor.", "Lomni ingichka oʻqing."] }],
  ra_heavy: ["heavy", "ra", "تفخيم الراء", {
    en: ["Heavy ra", "The ra has a fatha or damma, or it has a sukun with nothing before it that makes it light.", "Raise the back of the tongue and fill the mouth."],
    ru: ["Твёрдая ра", "У ра фатха или дамма, либо сукун, перед которым нет причины для мягкости.", "Поднимите корень языка, звук наполняет рот."],
    uz: ["Yoʻgʻon ro", "Ro fathali yoki dammali, yoxud sukunli va oldida uni ingichka qiladigan sabab yoʻq.", "Til orqasini koʻtarib, ogʻizni toʻldirib ayting."] }],
  ra_light: ["light", "ra", "ترقيق الراء", {
    en: ["Light ra", "The ra has a kasra, or it has a sukun after an original kasra or a yaa.", "Keep the tongue low and the sound thin."],
    ru: ["Мягкая ра", "У ра касра, либо сукун после исконной касры или я.", "Держите язык низко, звук тонкий."],
    uz: ["Ingichka ro", "Ro kasrali, yoxud asliy kasra yoki yo dan keyin sukunli kelgan.", "Tilni past tutib, ingichka ayting."] }],
  ra_both: ["light", "ra", "جواز الوجهين في الراء", {
    en: ["Ra: heavy or light", "Scholars transmit two readings of the ra in this word.", "Both are valid. Follow the one your teacher uses."],
    ru: ["Ра: твёрдая или мягкая", "Для ра в этом слове переданы два чтения.", "Оба верны. Следуйте чтению вашего учителя."],
    uz: ["Ro: yoʻgʻon yoki ingichka", "Bu soʻzdagi ro uchun ikki xil oʻqish naql qilingan.", "Ikkalasi ham toʻgʻri. Ustozingiz oʻqishiga ergashing."] }],
  tafkheem: ["heavy", "tafkheem", "تفخيم", {
    en: ["Heavy letter", "{a} is one of the seven always-heavy letters (خ ص ض غ ط ق ظ).", "Raise the back of the tongue and fill the mouth."],
    ru: ["Твёрдая буква", "{a} — одна из семи всегда твёрдых букв (خ ص ض غ ط ق ظ).", "Поднимите корень языка, звук наполняет рот."],
    uz: ["Yoʻgʻon harf", "{a} — doim yoʻgʻon oʻqiladigan yetti harfdan biri (خ ص ض غ ط ق ظ).", "Til orqasini koʻtarib, ogʻizni toʻldirib ayting."] }],

  /* ---- stopping ---- */
  ta_marbuta: ["stop", "endings", "تاء مربوطة", {
    en: ["Taa marbutah", "You stop on a word ending in ة.", "Read it as an “h”."],
    ru: ["Та марбута", "Остановка на слове, которое оканчивается на ة.", "Читайте её как «х» (ه)."],
    uz: ["Toi marbuta", "ة bilan tugagan soʻzda toʻxtalyapti.", "Uni «h» (ه) deb oʻqing."] }],
  waqf_lazim: ["stop", "signs", "وقف لازم", {
    en: ["Must stop", "Joining here could give a wrong meaning.", "Stop, then continue."],
    ru: ["Обязательная остановка", "Слитное чтение здесь может исказить смысл.", "Остановитесь, затем продолжайте."],
    uz: ["Toʻxtash lozim", "Bu yerda ulab oʻqish maʼnoni buzishi mumkin.", "Toʻxtab, soʻng davom eting."] }],
  waqf_la: ["stop", "signs", "لا تقف", {
    en: ["Do not stop", "The meaning is not complete here.", "Keep going. If you run out of breath, go back and join."],
    ru: ["Не останавливайтесь", "Смысл здесь не завершён.", "Читайте дальше. Если не хватило дыхания, вернитесь назад и прочитайте слитно."],
    uz: ["Toʻxtamang", "Bu yerda maʼno tugallanmagan.", "Davom eting. Nafas yetmasa, orqaga qaytib ulab oʻqing."] }],
  waqf_jaiz: ["stop", "signs", "وقف جائز", {
    en: ["Stop or continue", "Both are equally fine here.", "Your choice."],
    ru: ["Можно остановиться или продолжить", "Оба варианта здесь равны.", "На ваш выбор."],
    uz: ["Toʻxtash ham, davom etish ham mumkin", "Ikkalasi teng.", "Oʻzingiz tanlaysiz."] }],
  waqf_wasl: ["stop", "signs", "الوصل أولى", {
    en: ["Better to continue", "Stopping is allowed, but joining is better.", "Join if your breath allows."],
    ru: ["Лучше продолжить", "Остановка допустима, но слитное чтение лучше.", "Читайте слитно, если хватает дыхания."],
    uz: ["Davom etish afzal", "Toʻxtash mumkin, lekin ulab oʻqish yaxshiroq.", "Nafasingiz yetsa, ulab oʻqing."] }],
  waqf_qif: ["stop", "signs", "الوقف أولى", {
    en: ["Better to stop", "Continuing is allowed, but stopping is better.", "Stop here if you can."],
    ru: ["Лучше остановиться", "Продолжать можно, но остановка лучше.", "По возможности остановитесь."],
    uz: ["Toʻxtash afzal", "Davom etish mumkin, lekin toʻxtash yaxshiroq.", "Imkon boʻlsa, toʻxtang."] }],
  waqf_muanaqa: ["stop", "signs", "وقف المعانقة", {
    en: ["Stop at one of the two", "The three dots come in pairs around a phrase.", "Stop at the first or the second, but not at both."],
    ru: ["Остановка на одном из двух", "Три точки стоят парой вокруг фразы.", "Остановитесь на первой или второй, но не на обеих."],
    uz: ["Ikkitadan birida toʻxtash", "Uch nuqta jumlaning ikki tomonida juft keladi.", "Birinchisida yoki ikkinchisida toʻxtang, ikkalasida emas."] }],
  sajdah: ["stop", "signs", "سجدة التلاوة", {
    en: ["Prostration of recitation", "This ayah is one of the places of sajdah.", "Prostrate after reading or hearing it."],
    ru: ["Земной поклон при чтении", "Этот аят — одно из мест саджды.", "Совершите поклон, прочитав или услышав его."],
    uz: ["Tilovat sajdasi", "Bu oyat sajda oʻrinlaridan biri.", "Oʻqigach yoki eshitgach, sajda qiling."] }],
  sakt: ["special", "sakt", "سكت", {
    en: ["Sakt", "One of the four places where Hafs pauses without breathing.", "Stop the sound for about 2 counts, hold your breath, then continue."],
    ru: ["Сакт", "Одно из четырёх мест, где Хафс делает паузу без вдоха.", "Прервите звук примерно на 2 хараката, не вдыхая, и продолжайте."],
    uz: ["Sakta", "Hafs nafas olmay toʻxtaydigan toʻrt oʻrindan biri.", "Ovozni taxminan 2 harakat toʻxtating, nafas olmang, soʻng davom eting."] }],
  sakt_opt: ["special", "sakt", "سكت جائز", {
    en: ["Optional sakt", "When joining 69:28 to 69:29, two readings are transmitted.", "Either pause briefly without breathing, or merge the two haa letters."],
    ru: ["Необязательный сакт", "При соединении 69:28 и 69:29 переданы два чтения.", "Либо короткая пауза без вдоха, либо слияние двух букв ه."],
    uz: ["Ixtiyoriy sakta", "69:28 ni 69:29 ga ulaganda ikki xil oʻqish naql qilingan.", "Nafas olmay qisqa toʻxtang yoki ikki ه ni idgʻom qiling."] }],

  /* ---- special words of Hafs ---- */
  imala: ["special", "special", "إمالة", {
    en: ["Imalah", "The only imalah in Hafs (11:41).", "Tilt the alif towards yaa: “majrēhā”, like the e in “where”. The ra is light."],
    ru: ["Ималя", "Единственная ималя у Хафса (11:41).", "Наклоните алиф к я: «маджрэха». Ра читается мягко."],
    uz: ["Imola", "Hafs rivoyatidagi yagona imola (11:41).", "Alifni yo tomonga moyil qiling: «majreho». Ro ingichka oʻqiladi."] }],
  tasheel: ["special", "special", "تسهيل", {
    en: ["Tas-hil", "The second hamza of this word is softened (41:44).", "Say it between a hamza and an alif, without a full catch in the throat."],
    ru: ["Тасхиль", "Вторая хамза в этом слове смягчается (41:44).", "Произнесите её между хамзой и алифом, без полной смычки в горле."],
    uz: ["Tashil", "Bu soʻzdagi ikkinchi hamza yumshatiladi (41:44).", "Hamza bilan alif orasida, tomoqni toʻliq yopmasdan ayting."] }],
  ishmam: ["special", "special", "إشمام", {
    en: ["Ishmam", "The word was originally “ta’manuna”; the lips show the lost damma (12:11).", "Round the lips silently during the ghunnah. The other valid way is rawm: a faint damma."],
    ru: ["Ишмам", "Исходно слово звучало «та’мануна», и губы показывают утраченную дамму (12:11).", "Во время гунны беззвучно округлите губы. Другой верный способ — раум: слабая дамма."],
    uz: ["Ishmom", "Soʻz asli «taʼmanuna» boʻlgan, lablar tushgan dammani koʻrsatadi (12:11).", "Gʻunna paytida lablarni ovozsiz choʻchchaytiring. Boshqa toʻgʻri yoʻli — ravm: kuchsiz damma."] }],
  seen_for_sad: ["special", "special", "سين بدل الصاد", {
    en: ["Read as seen", "A small س is written above the ص.", "Pronounce it as س."],
    ru: ["Читается как син", "Над ص написана маленькая س.", "Произносите س."],
    uz: ["Sin deb oʻqiladi", "ص ustida kichik س yozilgan.", "س deb talaffuz qiling."] }],
  seen_or_sad: ["special", "special", "بالصاد أو السين", {
    en: ["Sad or seen", "A small س is written below the ص (52:37).", "Both readings are transmitted; ص is the better known."],
    ru: ["Сад или син", "Под ص написана маленькая س (52:37).", "Переданы оба чтения; более известно ص."],
    uz: ["Sod yoki sin", "ص ostida kichik س yozilgan (52:37).", "Ikkala oʻqish ham naql qilingan; ص mashhurroq."] }],
  duf: ["special", "special", "ضعف", {
    en: ["Two vowels allowed", "In this ayah (30:54) Hafs has two readings.", "Read the ض with a fatha (da‘f) or a damma (du‘f). Use one throughout."],
    ru: ["Допустимы две огласовки", "В этом аяте (30:54) у Хафса два чтения.", "Читайте ض с фатхой или с даммой, придерживаясь одного варианта."],
    uz: ["Ikki xil harakat joiz", "Bu oyatda (30:54) Hafsdan ikki oʻqish naql qilingan.", "ض ni fatha yoki damma bilan oʻqing, birini oxirigacha saqlang."] }],
  naql: ["special", "special", "الاسم", {
    en: ["Starting on “al-ism”", "Both hamzas here are connecting ones, so the lam takes a kasra (49:11).", "Joined: “bi’sa lismu”. Starting here: “alismu” or “lismu”."],
    ru: ["Начало со слова «аль-исм»", "Обе хамзы здесь соединительные, поэтому лям получает касру (49:11).", "Слитно: «би’са лисму». Если начинать отсюда: «алисму» или «лисму»."],
    uz: ["«Al-ism» dan boshlash", "Bu yerda ikkala hamza ham vasl hamzasi, shuning uchun lom kasrali (49:11).", "Ulaganda: «biʼsa lismu». Shu yerdan boshlaganda: «alismu» yoki «lismu»."] }],
  ataan: ["special", "special", "ءاتىٰن", {
    en: ["Two ways to stop", "The small yaa of this word (27:36) is read when joining.", "Stopping: either keep the yaa (ātānī) or drop it and stop on the noon (ātān)."],
    ru: ["Два способа остановки", "Маленькая я в этом слове (27:36) читается при соединении.", "При остановке можно сохранить я («атани») или отбросить её («атан»)."],
    uz: ["Toʻxtashning ikki yoʻli", "Bu soʻzdagi kichik yo (27:36) ulab oʻqilganda oʻqiladi.", "Toʻxtaganda yo ni saqlash («ataniy») yoki tashlash («atan») mumkin."] }],
};

/* extra line for some marks: rule -> detail number -> text */
window.QDETAIL = {
  en: { hamzat_wasl: { 1: "Starting here: read it with a fatha, “a”.", 2: "Starting here: read it with a kasra, “i”.", 3: "Starting here: read it with a damma, “u”." },
    tafkheem: { 1: "Level 1 of 5, the heaviest: fatha followed by an alif.", 2: "Level 2 of 5: with a fatha.", 3: "Level 3 of 5: with a damma.", 4: "Level 4 of 5: with a sukun.", 5: "Level 5 of 5, the lightest: with a kasra." },
    madd_muttasil: { 1: "If you stop on this word you may also stretch 6." }, madd_lazim_harfi: { 1: "For ‘ayn, 4 counts is also valid; 6 is preferred." },
    lam_shamsiyya: { 1: "Here the next letter is also a lam: the two are written as one doubled lam. Read it doubled." } },
  ru: { hamzat_wasl: { 1: "Если начинать отсюда, читается с фатхой: «а».", 2: "Если начинать отсюда, читается с касрой: «и».", 3: "Если начинать отсюда, читается с даммой: «у»." },
    tafkheem: { 1: "Степень 1 из 5, самая твёрдая: фатха и алиф.", 2: "Степень 2 из 5: с фатхой.", 3: "Степень 3 из 5: с даммой.", 4: "Степень 4 из 5: с сукуном.", 5: "Степень 5 из 5, самая слабая: с касрой." },
    madd_muttasil: { 1: "При остановке на этом слове можно тянуть и 6." }, madd_lazim_harfi: { 1: "Для ‘айн допустимо и 4 хараката; 6 предпочтительнее." },
    lam_shamsiyya: { 1: "Здесь следующая буква тоже лям: обе записаны одним лямом с ташдидом. Читайте его удвоенно." } },
  uz: { hamzat_wasl: { 1: "Shu yerdan boshlasangiz, fatha bilan oʻqiladi: «a».", 2: "Shu yerdan boshlasangiz, kasra bilan oʻqiladi: «i».", 3: "Shu yerdan boshlasangiz, damma bilan oʻqiladi: «u»." },
    tafkheem: { 1: "5 darajadan 1-si, eng yoʻgʻoni: fatha va alif.", 2: "5 darajadan 2-si: fatha bilan.", 3: "5 darajadan 3-si: damma bilan.", 4: "5 darajadan 4-si: sukun bilan.", 5: "5 darajadan 5-si, eng yengili: kasra bilan." },
    madd_muttasil: { 1: "Bu soʻzda toʻxtasangiz, 6 harakat ham mumkin." }, madd_lazim_harfi: { 1: "Ayn uchun 4 harakat ham joiz; 6 afzal." },
    lam_shamsiyya: { 1: "Bu yerda keyingi harf ham lom: ikkalasi bitta tashdidli lom qilib yozilgan. Uni tashdidli oʻqing." } },
};

/* colour families, in legend order. The last field marks the ones hidden by "Key rules only". */
window.QFAMILIES = [
  ["ghunnah", { en: "Ghunnah", ru: "Гунна", uz: "Gʻunna" }], ["ikhfa", { en: "Ikhfa", ru: "Ихфа", uz: "Ixfo" }], ["iqlab", { en: "Iqlab", ru: "Икляб", uz: "Iqlob" }],
  ["idgham", { en: "Idgham with ghunnah", ru: "Идгам с гунной", uz: "Gʻunnali idgʻom" }], ["idghamx", { en: "Idgham without ghunnah", ru: "Идгам без гунны", uz: "Gʻunnasiz idgʻom" }],
  ["merge", { en: "Merging of other letters", ru: "Слияние других букв", uz: "Boshqa harflar idgʻomi" }], ["qalqalah", { en: "Qalqalah", ru: "Калькаля", uz: "Qalqala" }],
  ["madd6", { en: "Madd 6", ru: "Мадд 6", uz: "Madd 6" }], ["madd5", { en: "Madd muttasil 4–5", ru: "Мадд муттасыль 4–5", uz: "Maddi muttasil 4–5" }], ["madd4", { en: "Madd 4–5, or 2/4/6 on stopping", ru: "Мадд 4–5 или 2/4/6 при остановке", uz: "Madd 4–5 yoki toʻxtaganda 2/4/6" }],
  ["special", { en: "Special words, sakt", ru: "Особые слова, сакт", uz: "Maxsus soʻzlar, sakta" }], ["stop", { en: "Stopping, sajdah", ru: "Остановка, саджда", uz: "Vaqf, sajda" }],
  ["silent", { en: "Not pronounced", ru: "Не читается", uz: "Oʻqilmaydi" }], ["madd2", { en: "Madd 2", ru: "Мадд 2", uz: "Madd 2" }, 1], ["heavy", { en: "Heavy", ru: "Твёрдые", uz: "Yoʻgʻon" }, 1],
  ["light", { en: "Light ra and lam", ru: "Мягкие ра и лям", uz: "Ingichka ro va lom" }, 1], ["izhar", { en: "Izhar (clear)", ru: "Изхар (ясно)", uz: "Izhor (aniq)" }, 1],
];

/* [everyayah.com folder, Quran.com recitation id for word timings (0 = none), names] */
window.RECITERS = [
  ["Alafasy_128kbps", 7, { en: "Mishary Rashid Alafasy", ru: "Мишари Рашид аль-Афаси", uz: "Mishariy Roshid al-Afosiy" }],
  ["Abdul_Basit_Murattal_192kbps", 2, { en: "Abdul Basit Abdus-Samad", ru: "Абдуль-Басит Абдус-Самад", uz: "Abdulbosit Abdussomad" }],
  ["Husary_128kbps", 6, { en: "Mahmoud Khalil Al-Husary", ru: "Махмуд Халиль аль-Хусари", uz: "Mahmud Xalil al-Husariy" }],
  ["Husary_Muallim_128kbps", 12, { en: "Al-Husary, slow teaching style", ru: "Аль-Хусари, медленное учебное чтение", uz: "Al-Husariy, sekin taʼlimiy qiroat" }],
  ["Minshawy_Murattal_128kbps", 9, { en: "Mohamed Siddiq Al-Minshawi", ru: "Мухаммад Сиддик аль-Миншави", uz: "Muhammad Siddiq al-Minshoviy" }],
  ["Abdurrahmaan_As-Sudais_192kbps", 3, { en: "Abdul Rahman As-Sudais", ru: "Абдуррахман ас-Судайс", uz: "Abdurrahmon as-Sudays" }],
  ["Saood_ash-Shuraym_128kbps", 10, { en: "Saud Ash-Shuraim", ru: "Сауд аш-Шурайм", uz: "Saʼud ash-Shuraym" }],
  ["Abu_Bakr_Ash-Shaatree_128kbps", 4, { en: "Abu Bakr Ash-Shatri", ru: "Абу Бакр аш-Шатри", uz: "Abu Bakr ash-Shotiriy" }],
  ["MaherAlMuaiqly128kbps", 0, { en: "Maher Al-Muaiqly", ru: "Махер аль-Муайкли", uz: "Mohir al-Muayqiliy" }],
  ["Ghamadi_40kbps", 0, { en: "Saad Al-Ghamdi", ru: "Саад аль-Гамиди", uz: "Saʼd al-Gʻomidiy" }],
  ["Yasser_Ad-Dussary_128kbps", 0, { en: "Yasser Ad-Dussary", ru: "Ясир ад-Дусари", uz: "Yosir ad-Dusariy" }],
  ["Hudhaify_128kbps", 0, { en: "Ali Al-Hudhaify", ru: "Али аль-Хузайфи", uz: "Ali al-Huzayfiy" }],
  ["Nasser_Alqatami_128kbps", 0, { en: "Nasser Al-Qatami", ru: "Насир аль-Катами", uz: "Nosir al-Qatomiy" }],
];

/* surah names 1–114; English ones come with the data */
window.SURAH_NAMES = {
  ru: "Аль-Фатиха|Аль-Бакара|Али Имран|Ан-Ниса|Аль-Маида|Аль-Анам|Аль-Араф|Аль-Анфаль|Ат-Тауба|Юнус|Худ|Юсуф|Ар-Раад|Ибрахим|Аль-Хиджр|Ан-Нахль|Аль-Исра|Аль-Кахф|Марьям|Та Ха|Аль-Анбийа|Аль-Хадж|Аль-Муминун|Ан-Нур|Аль-Фуркан|Аш-Шуара|Ан-Намль|Аль-Касас|Аль-Анкабут|Ар-Рум|Лукман|Ас-Саджда|Аль-Ахзаб|Саба|Фатыр|Йа Син|Ас-Саффат|Сад|Аз-Зумар|Гафир|Фуссылят|Аш-Шура|Аз-Зухруф|Ад-Духан|Аль-Джасийа|Аль-Ахкаф|Мухаммад|Аль-Фатх|Аль-Худжурат|Каф|Аз-Зарийат|Ат-Тур|Ан-Наджм|Аль-Камар|Ар-Рахман|Аль-Вакиа|Аль-Хадид|Аль-Муджадиля|Аль-Хашр|Аль-Мумтахана|Ас-Сафф|Аль-Джумуа|Аль-Мунафикун|Ат-Тагабун|Ат-Таляк|Ат-Тахрим|Аль-Мульк|Аль-Калям|Аль-Хакка|Аль-Мааридж|Нух|Аль-Джинн|Аль-Муззаммиль|Аль-Муддассир|Аль-Кийама|Аль-Инсан|Аль-Мурсалят|Ан-Наба|Ан-Назиат|Абаса|Ат-Таквир|Аль-Инфитар|Аль-Мутаффифин|Аль-Иншикак|Аль-Бурудж|Ат-Тарик|Аль-Аля|Аль-Гашия|Аль-Фаджр|Аль-Балад|Аш-Шамс|Аль-Лейл|Ад-Духа|Аш-Шарх|Ат-Тин|Аль-Алак|Аль-Кадр|Аль-Баййина|Аз-Зальзаля|Аль-Адият|Аль-Кариа|Ат-Такасур|Аль-Аср|Аль-Хумаза|Аль-Филь|Курайш|Аль-Маун|Аль-Каусар|Аль-Кяфирун|Ан-Наср|Аль-Масад|Аль-Ихляс|Аль-Фаляк|Ан-Нас".split("|"),
  uz: "Fotiha|Baqara|Oli Imron|Niso|Moida|Anʼom|Aʼrof|Anfol|Tavba|Yunus|Hud|Yusuf|Raʼd|Ibrohim|Hijr|Nahl|Isro|Kahf|Maryam|Toha|Anbiyo|Haj|Moʻminun|Nur|Furqon|Shuaro|Naml|Qasas|Ankabut|Rum|Luqmon|Sajda|Ahzob|Sabaʼ|Fotir|Yosin|Soffot|Sod|Zumar|Gʻofir|Fussilat|Shoʻro|Zuxruf|Duxon|Josiya|Ahqof|Muhammad|Fath|Hujurot|Qof|Zoriyot|Tur|Najm|Qamar|Rahmon|Voqea|Hadid|Mujodala|Hashr|Mumtahana|Saf|Juma|Munofiqun|Tagʻobun|Taloq|Tahrim|Mulk|Qalam|Haaqqa|Maorij|Nuh|Jin|Muzzammil|Muddassir|Qiyomat|Inson|Mursalot|Naba|Naziʼot|Abasa|Takvir|Infitor|Mutaffifun|Inshiqoq|Buruj|Toriq|Aʼlo|Gʻoshiya|Fajr|Balad|Shams|Layl|Zuho|Sharh|Tiyn|Alaq|Qadr|Bayyina|Zalzala|Odiyot|Qoria|Takosur|Asr|Humaza|Fil|Quraysh|Moʼun|Kavsar|Kofirun|Nasr|Masad|Ixlos|Falaq|Nos".split("|"),
};
