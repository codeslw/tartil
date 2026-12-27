/* Interface strings in three languages, and the overlay that swaps lesson content.
   content.js holds the English lessons; lang/ru.js and lang/uz.js hold translations. */
"use strict";
window.UI = {
  en: {
    tajweed: "Tajweed", tools: "Tools", lessonsH: "Lessons", surahs: "Surahs", onPage: "On this page", arabicShort: "Arabic", display: "Display", textSize: "Text size", rulesShown: "Rules shown", resume: "Pick up where you left off", openQuran: "Open the Quran", reviewNow: "Review now", nothingDue: "Nothing to review today", dueTitle: "Due for review", ayahOfName: "“And recite the Quran with measured recitation.” Tartil, the name of this app, comes from this ayah.", hearIt: "Hear it", pagesH: "Pages", searchAll: "Search everything", searchHint: "A rule, a surah, 2:255, an Arabic word…", appearance: "Switch light or dark", pickRest: "All lessons",
    title: "Tartil — Interactive Tajweed Guide", search: "Search rules", home: "Home", finder: "Rule finder",
    mushaf: "Mushaf practice", quiz: "Quiz & review", cheat: "Cheat sheet", theme: "Light / dark", menu: "Menu", close: "Close player", playPause: "Play or pause",
    speed: "Speed", loop: "Loop", language: "Language", surah: "Surah", reciter: "Sheikh Al-Husary (teaching recitation)", wordOwn: "word on its own",
    pressPlay: "Press ▶ to start the audio", audioError: "Audio could not load. Check your internet connection.", micAgain: "Again", micStop: "Stop",
    micNo: "Mic unavailable", micHelp: "Allow the microphone for this page. If you opened the file directly, run it through a local server.",
    listen: "Listen", fullAyah: "Full ayah", word: "Word", wordTitle: "The word read on its own", record: "Record", mine: "Mine", compare: "Compare",
    compareTitle: "Reciter, then you", ayahTr: "Ayah translation", showMore: "Show {n} more", whichRule: "Which rule is highlighted?",
    great: "Excellent. Missed ones return in Review.", keepGoing: "Keep going: listen to the examples again, then retry.", tryAgain: "Try again",
    correct: "Correct.", wrong: "Not quite.", openLesson: "Open lesson →", next: "Next", noonMode: "Noon sakinah / tanween نْ ـً", meemMode: "Meem sakinah مْ",
    tapAfter: "Tap the letter that comes <b>after</b> it:", fullLesson: "Full lesson →", noPair: "No example of this pair in the set.",
    mapLabel: "Side view of mouth and throat with 17 articulation points", schematic: "Schematic, not to anatomical scale. Tap a number.", pickLetter: "Or pick a letter",
    hearMadd: "Hear it in any <a class=\"c-hl\" href=\"#l/madd-basic\">natural madd</a>.", hearGhunnah: "Hear it in the <a class=\"c-hl\" href=\"#l/ghunnah\">ghunnah lesson</a>.",
    crumbHome: "Hafs ‘an ‘Asim · Shatibiyyah", heroTitle: "Learn tajweed by ear, one rule at a time",
    heroText: "Every rule in plain English, real examples from the Quran, a teaching reciter's voice, and quizzes that bring back what you forget.",
    cont: "Continue", start: "Start here", openMin: "Open lesson · {n} min →", progress: "Your progress", ofLessons: "/ {n} lessons", streak: "{n}-day streak",
    toReview: "{n} cards to review", path: "Your path", min: "{n} min", tryFinder: "Try it: rule finder", map: "Interactive map", howTo: "How to do it",
    glance: "At a glance", listenRepeat: "Listen and repeat", filter: "Filter by letter:", check: "Check yourself", learned: "Learned", markLearned: "Mark as learned",
    finderText: "See a noon or meem with sukun in your mushaf? Find the rule in one tap.",
    mushafText: "Tap a coloured letter for its rule, tap any word to hear it. Turn colours off to test yourself.", playSurah: "Play surah",
    colorsOn: "Colours on", colorsOff: "Colours off", smaller: "Smaller text", larger: "Larger text", playAyah: "Play ayah {n}", fromAyah: "From the ayah",
    wordAlone: "Word alone", lessonLink: "Lesson →", quizText: "Wrong answers come back today; right ones after 1, 3, 7, 16 and 35 days.", reviewDue: "Review due ({n})",
    setNoon: "Noon & tanween", setMeem: "Meem", setMadd: "Madd", setBasics: "Lam & Qalqalah", setMixed: "Concepts mix", chooseSet: "Choose a set to begin.",
    cheatText: "Everything you need on one page.", print: "Print / save as PDF", noLetter: "No example for this letter.", nothing: "Nothing found.",
    arabic: "Learn Arabic", quran: "Full Quran", quranText: "All 114 surahs and 6,236 ayat with every tajweed rule coloured, explained, and read by well-known reciters.", quranFind: "Surah name, number, or 2:255",
    juz: "Juz", ayahs: "{n} ayat", ayahN: "Ayah {n}", goAyah: "Go to ayah", meccan: "Meccan", medinan: "Medinan", reciterPick: "Reciter", autoNext: "Auto-play next", translation: "Translation",
    colours: "Colours", allRules: "All rules", keyRules: "Key rules only", quranHelp: "Point at a coloured letter to see its rule, click to keep it open. Click any word to hear it. Choose the colours in Display.",
    loading: "Loading…", loadError: "This surah could not be loaded. Reload the page to try again.", trCredit: "Translation: Saheeh International.", prevAyah: "Previous ayah", nextAyah: "Next ayah",
    ifStop: "If you stop here", ifJoin: "If you join", ifStart: "If you start here", why: "Why:", how: "How:", playWord: "This word", playThis: "This ayah", clickPin: "Click to keep open",
  },
  ru: {
    tajweed: "Таджвид", tools: "Инструменты", lessonsH: "Уроки", surahs: "Суры", onPage: "На этой странице", arabicShort: "Арабский", display: "Вид", textSize: "Размер текста", rulesShown: "Показанные правила", resume: "Продолжите с того же места", openQuran: "Открыть Коран", reviewNow: "Повторить", nothingDue: "Сегодня повторять нечего", dueTitle: "Пора повторить", ayahOfName: "«И читай Коран размеренным чтением». От этого аята и название приложения: тартиль.", hearIt: "Послушать", pagesH: "Страницы", searchAll: "Поиск по всему", searchHint: "Правило, сура, 2:255, арабское слово…", appearance: "Светлая или тёмная тема", pickRest: "Все уроки",
    title: "Tartil — интерактивный учебник таджвида", search: "Поиск правил", home: "Главная", finder: "Определитель правил",
    mushaf: "Практика по мусхафу", quiz: "Тесты и повторение", cheat: "Шпаргалка", theme: "Светлая / тёмная", menu: "Меню", close: "Закрыть плеер", playPause: "Пуск или пауза",
    speed: "Скорость", loop: "Повтор", language: "Язык", surah: "Сура", reciter: "шейх аль-Хусари (учебное чтение)", wordOwn: "отдельное слово",
    pressPlay: "Нажмите ▶, чтобы включить звук", audioError: "Не удалось загрузить звук. Проверьте интернет.", micAgain: "Ещё раз", micStop: "Стоп",
    micNo: "Микрофон недоступен", micHelp: "Разрешите этой странице доступ к микрофону. Если вы открыли файл напрямую, запустите его через локальный сервер.",
    listen: "Слушать", fullAyah: "Весь аят", word: "Слово", wordTitle: "Слово, прочитанное отдельно", record: "Записать", mine: "Моя запись", compare: "Сравнить",
    compareTitle: "Сначала чтец, затем вы", ayahTr: "Перевод аята (Кулиев)", showMore: "Показать ещё {n}", whichRule: "Какое правило выделено?",
    great: "Отлично. Ошибки вернутся в повторении.", keepGoing: "Продолжайте: прослушайте примеры ещё раз и повторите тест.", tryAgain: "Пройти заново",
    correct: "Верно.", wrong: "Не совсем.", openLesson: "Открыть урок →", next: "Далее", noonMode: "Нун с сукуном / танвин نْ ـً", meemMode: "Мим с сукуном مْ",
    tapAfter: "Нажмите на букву, которая идёт <b>после</b>:", fullLesson: "Весь урок →", noPair: "В наборе нет примера на это сочетание.",
    mapLabel: "Вид рта и горла сбоку с 17 местами образования звуков", schematic: "Схема, без анатомического масштаба. Нажмите на номер.", pickLetter: "Или выберите букву",
    hearMadd: "Послушайте в любом <a class=\"c-hl\" href=\"#l/madd-basic\">естественном мадде</a>.", hearGhunnah: "Послушайте в <a class=\"c-hl\" href=\"#l/ghunnah\">уроке о гунне</a>.",
    crumbHome: "Хафс от Асима · Шатибия", heroTitle: "Учите таджвид на слух, правило за правилом",
    heroText: "Каждое правило простыми словами, настоящие примеры из Корана, голос чтеца-учителя и тесты, которые возвращают забытое.",
    cont: "Продолжить", start: "Начните здесь", openMin: "Открыть урок · {n} мин →", progress: "Ваш прогресс", ofLessons: "/ {n} уроков", streak: "Дней подряд: {n}",
    toReview: "Карточек к повторению: {n}", path: "Ваш путь", min: "{n} мин", tryFinder: "Попробуйте: определитель правил", map: "Интерактивная схема", howTo: "Как это делать",
    glance: "Коротко", listenRepeat: "Слушайте и повторяйте", filter: "Фильтр по букве:", check: "Проверьте себя", learned: "Изучено", markLearned: "Отметить изученным",
    finderText: "Увидели в мусхафе нун или мим с сукуном? Узнайте правило одним нажатием.",
    mushafText: "Нажмите на цветную букву, чтобы увидеть правило, или на любое слово, чтобы услышать его. Отключите цвета, чтобы проверить себя.", playSurah: "Слушать суру",
    colorsOn: "Цвета включены", colorsOff: "Цвета выключены", smaller: "Уменьшить текст", larger: "Увеличить текст", playAyah: "Слушать аят {n}", fromAyah: "Из аята",
    wordAlone: "Отдельно", lessonLink: "Урок →", quizText: "Ошибки возвращаются сегодня, верные ответы — через 1, 3, 7, 16 и 35 дней.", reviewDue: "Повторить ({n})",
    setNoon: "Нун и танвин", setMeem: "Мим", setMadd: "Мадд", setBasics: "Лям и калькаля", setMixed: "Теория вперемешку", chooseSet: "Выберите набор, чтобы начать.",
    cheatText: "Всё нужное на одной странице.", print: "Печать / сохранить в PDF", noLetter: "Для этой буквы нет примера.", nothing: "Ничего не найдено.",
    arabic: "Арабский язык", quran: "Весь Коран", quranText: "Все 114 сур и 6236 аятов: каждое правило таджвида выделено цветом и объяснено, читают известные чтецы.", quranFind: "Название суры, номер или 2:255",
    juz: "Джуз", ayahs: "Аятов: {n}", ayahN: "Аят {n}", goAyah: "Перейти к аяту", meccan: "Мекканская", medinan: "Мединская", reciterPick: "Чтец", autoNext: "Автопереход", translation: "Перевод",
    colours: "Цвета", allRules: "Все правила", keyRules: "Только главные", quranHelp: "Наведите курсор на цветную букву, чтобы увидеть правило, нажмите, чтобы закрепить. Нажмите на слово, чтобы услышать его. Цвета выбираются в меню «Вид».",
    loading: "Загрузка…", loadError: "Не удалось загрузить суру. Обновите страницу, чтобы попробовать снова.", trCredit: "Перевод: Эльмир Кулиев.", prevAyah: "Предыдущий аят", nextAyah: "Следующий аят",
    ifStop: "При остановке здесь", ifJoin: "При слитном чтении", ifStart: "Если начать отсюда", why: "Почему:", how: "Как:", playWord: "Это слово", playThis: "Этот аят", clickPin: "Нажмите, чтобы закрепить",
  },
  uz: {
    tajweed: "Tajvid", tools: "Vositalar", lessonsH: "Darslar", surahs: "Suralar", onPage: "Shu sahifada", arabicShort: "Arab tili", display: "Koʻrinish", textSize: "Matn oʻlchami", rulesShown: "Koʻrsatilgan qoidalar", resume: "Toʻxtagan joyingizdan davom eting", openQuran: "Qurʼonni ochish", reviewNow: "Takrorlash", nothingDue: "Bugun takrorlanadigan narsa yoʻq", dueTitle: "Takrorlash vaqti", ayahOfName: "«Va Qurʼonni tartil bilan tilovat qil». Ilovaning nomi ham shu oyatdan: tartil.", hearIt: "Tinglash", pagesH: "Sahifalar", searchAll: "Hammasidan qidirish", searchHint: "Qoida, sura, 2:255, arabcha soʻz…", appearance: "Yorugʻ yoki qorongʻi koʻrinish", pickRest: "Barcha darslar",
    title: "Tartil — interaktiv tajvid qoʻllanmasi", search: "Qoidalarni qidirish", home: "Bosh sahifa", finder: "Qoida topuvchi",
    mushaf: "Mushafda mashq", quiz: "Test va takrorlash", cheat: "Qisqa eslatma", theme: "Yorugʻ / tungi", menu: "Menyu", close: "Pleyerni yopish", playPause: "Eshitish yoki toʻxtatish",
    speed: "Tezlik", loop: "Takror", language: "Til", surah: "Sura", reciter: "Shayx al-Husariy (taʼlimiy qiroat)", wordOwn: "alohida soʻz",
    pressPlay: "Ovozni boshlash uchun ▶ ni bosing", audioError: "Ovoz yuklanmadi. Internet aloqasini tekshiring.", micAgain: "Qayta", micStop: "Toʻxtatish",
    micNo: "Mikrofon ishlamayapti", micHelp: "Bu sahifaga mikrofondan foydalanishga ruxsat bering. Faylni toʻgʻridan-toʻgʻri ochgan boʻlsangiz, mahalliy server orqali ishga tushiring.",
    listen: "Tinglash", fullAyah: "Butun oyat", word: "Soʻz", wordTitle: "Soʻzning alohida oʻqilishi", record: "Yozib olish", mine: "Mening ovozim", compare: "Solishtirish",
    compareTitle: "Avval qori, keyin siz", ayahTr: "Oyat maʼnosi (Muhammad Sodiq Muhammad Yusuf)", showMore: "Yana {n} ta koʻrsatish", whichRule: "Belgilangan joyda qaysi qoida bor?",
    great: "Aʼlo. Xato qilganlaringiz takrorlashda qaytadi.", keepGoing: "Davom eting: misollarni yana tinglang va qayta urining.", tryAgain: "Qayta urinish",
    correct: "Toʻgʻri.", wrong: "Unday emas.", openLesson: "Darsni ochish →", next: "Keyingi", noonMode: "Sukunli nun / tanvin نْ ـً", meemMode: "Sukunli mim مْ",
    tapAfter: "Undan <b>keyin</b> kelgan harfni bosing:", fullLesson: "Toʻliq dars →", noPair: "Toʻplamda bu juftlikka misol yoʻq.",
    mapLabel: "Ogʻiz va tomoqning yon koʻrinishi, 17 ta maxraj", schematic: "Chizma anatomik oʻlchamda emas. Raqamni bosing.", pickLetter: "Yoki harfni tanlang",
    hearMadd: "Buni istalgan <a class=\"c-hl\" href=\"#l/madd-basic\">tabiiy maddda</a> eshiting.", hearGhunnah: "Buni <a class=\"c-hl\" href=\"#l/ghunnah\">gʻunna darsida</a> eshiting.",
    crumbHome: "Hafs ʼan Osim · Shotibiyya", heroTitle: "Tajvidni eshitib oʻrganing, qoidama-qoida",
    heroText: "Har bir qoida sodda tilda, Qurʼondan haqiqiy misollar, ustoz qorining ovozi va unutganingizni qaytaradigan testlar.",
    cont: "Davom etish", start: "Shu yerdan boshlang", openMin: "Darsni ochish · {n} daq →", progress: "Natijangiz", ofLessons: "/ {n} dars", streak: "Ketma-ket kunlar: {n}",
    toReview: "Takrorlanadigan kartalar: {n}", path: "Oʻquv yoʻlingiz", min: "{n} daq", tryFinder: "Sinab koʻring: qoida topuvchi", map: "Interaktiv chizma", howTo: "Qanday bajariladi",
    glance: "Qisqacha", listenRepeat: "Tinglang va takrorlang", filter: "Harf boʻyicha saralash:", check: "Oʻzingizni sinang", learned: "Oʻrganildi", markLearned: "Oʻrganildi deb belgilash",
    finderText: "Mushafda sukunli nun yoki mim koʻrdingizmi? Qoidasini bir bosishda toping.",
    mushafText: "Qoidasini koʻrish uchun rangli harfni, eshitish uchun istalgan soʻzni bosing. Oʻzingizni sinash uchun ranglarni oʻchiring.", playSurah: "Surani tinglash",
    colorsOn: "Ranglar yoqilgan", colorsOff: "Ranglar oʻchirilgan", smaller: "Matnni kichraytirish", larger: "Matnni kattalashtirish", playAyah: "{n}-oyatni tinglash", fromAyah: "Oyat ichida",
    wordAlone: "Alohida", lessonLink: "Dars →", quizText: "Xato javoblar shu kuni, toʻgʻri javoblar 1, 3, 7, 16 va 35 kundan keyin qaytadi.", reviewDue: "Takrorlash ({n})",
    setNoon: "Nun va tanvin", setMeem: "Mim", setMadd: "Madd", setBasics: "Lom va qalqala", setMixed: "Nazariy savollar", chooseSet: "Boshlash uchun toʻplamni tanlang.",
    cheatText: "Kerakli hamma narsa bir sahifada.", print: "Chop etish / PDF saqlash", noLetter: "Bu harfga misol yoʻq.", nothing: "Hech narsa topilmadi.",
    arabic: "Arab tili", quran: "Toʻliq Qurʼon", quranText: "Barcha 114 sura va 6236 oyat: har bir tajvid qoidasi rangda koʻrsatilgan va tushuntirilgan, mashhur qorilar oʻqigan.", quranFind: "Sura nomi, raqami yoki 2:255",
    juz: "Juz", ayahs: "{n} oyat", ayahN: "{n}-oyat", goAyah: "Oyatga oʻtish", meccan: "Makkiy", medinan: "Madaniy", reciterPick: "Qori", autoNext: "Ketma-ket oʻqish", translation: "Tarjima",
    colours: "Ranglar", allRules: "Barcha qoidalar", keyRules: "Faqat asosiylari", quranHelp: "Qoidani koʻrish uchun kursorni rangli harf ustiga olib boring, ochiq qoldirish uchun bosing. Eshitish uchun soʻzni bosing. Ranglar “Koʻrinish” menyusida tanlanadi.",
    loading: "Yuklanmoqda…", loadError: "Sura yuklanmadi. Qayta urinish uchun sahifani yangilang.", trCredit: "Tarjima: Muhammad Sodiq Muhammad Yusuf.", prevAyah: "Oldingi oyat", nextAyah: "Keyingi oyat",
    ifStop: "Shu yerda toʻxtasangiz", ifJoin: "Ulab oʻqisangiz", ifStart: "Shu yerdan boshlasangiz", why: "Sababi:", how: "Oʻqilishi:", playWord: "Shu soʻz", playThis: "Shu oyat", clickPin: "Ochiq qoldirish uchun bosing",
  },
};

/* language: saved choice, else the browser's, else English */
window.LANG = (() => {
  let saved;
  try { saved = JSON.parse(localStorage.getItem("tartil") || "{}").lang; } catch (e) { /* private mode */ }
  const guess = (navigator.language || "en").slice(0, 2);
  return UI[saved] ? saved : UI[guess] ? guess : "en";
})();
window.T = (key, n) => String(UI[LANG][key] ?? UI.en[key] ?? key).replace("{n}", n);

/* swap translated content in place, before app.js reads it */
(() => {
  // keep the English wording searchable in every language
  window.EN_TEXT = Object.fromEntries(LESSONS.map(l => [l.id, [l.t, l.sum, JSON.stringify([l.table, l.cards, l.steps, l.extra, l.ex])].join(" ")]));
  document.documentElement.lang = LANG;
  document.title = T("title");
  const apply = () => {
    document.querySelectorAll("[data-i18n]").forEach(e => { e.textContent = T(e.dataset.i18n); });
    document.querySelectorAll("[data-i18n-label]").forEach(e => e.setAttribute("aria-label", T(e.dataset.i18nLabel)));
    document.querySelectorAll("[data-i18n-ph]").forEach(e => e.setAttribute("placeholder", T(e.dataset.i18nPh)));
    document.querySelectorAll("[data-lang]").forEach(e => e.classList.toggle("on", e.dataset.lang === LANG));
  };
  apply();
  const L = window.L10N?.[LANG];
  if (!L) return;
  for (const [id, [name, how]] of Object.entries(L.rules)) { RULES[id][0] = name; RULES[id][4] = how; }
  FAMILIES.forEach(f => { f[1] = L.families[f[0]] ?? f[1]; });
  MODULES.forEach(m => { m[1] = L.modules[m[0]] ?? m[1]; });
  MAKHARIJ.forEach((m, i) => { m[0] = L.makharij[i][0]; m[2] = L.makharij[i][1]; if (L.makharij[i][2]) m[1] = L.makharij[i][2]; });
  for (const l of LESSONS) {
    const x = L.lessons[l.id];
    if (!x) continue;
    for (const k of ["t", "sum", "steps", "cards", "table", "extra"]) if (x[k]) l[k] = x[k];
    if (x.ex) l.ex = l.ex.map(([r, title], i) => [r, x.ex[i] ?? title]);
    // answers keep their position, so only the wording changes
    if (x.q) l.q = l.q.map((q, i) => [x.q[i][0], x.q[i][1], q[2], x.q[i][2]]);
  }
  for (const [name, notes] of Object.entries(L.notes)) (QDATA.ex["c_" + name] || []).forEach((e, i) => { if (e.n && notes[i]) e.n = notes[i]; });
  QDATA.reader.forEach(s => { s.name = L.surahs[s.n] ?? s.name; });
})();
