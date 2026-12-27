"use strict";
const D = window.QDATA, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const main = $("#main");
const NAMES = Object.fromEntries(D.reader.map(s => [s.n, s.name]));
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));

/* ---------- storage ---------- */
const store = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem("tartil") || "{}"); } catch (e) { /* private mode */ }
  s.done ||= {}; s.cards ||= {}; s.days ||= []; s.rate ||= 1;
  s.save = () => { try { localStorage.setItem("tartil", JSON.stringify(s)); } catch (e) { /* ignore */ } };
  return s;
})();
document.documentElement.dataset.theme = store.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
const streak = () => { let n = 0, d = today(); if (!store.days.includes(d)) d--; while (store.days.includes(d)) { n++; d--; } return n; };
const GAPS = [0, 1, 3, 7, 16, 35]; // days per Leitner box
function grade(id, ok) {
  const c = store.cards[id] || { box: 0 };
  c.box = ok ? Math.min(c.box + 1, GAPS.length - 1) : 0;
  c.due = today() + GAPS[c.box];
  store.cards[id] = c;
  if (!store.days.includes(today())) store.days.push(today());
  store.save(); badge();
}
const dueIds = () => Object.keys(store.cards).filter(id => store.cards[id].due <= today() && questionById(id));
const badge = () => { const e = $("#due"); if (e) e.textContent = dueIds().length || ""; };

/* ---------- text rendering ---------- */
const arabic = html => String(html).replace(/(<[^>]*>)|([؀-ۿ][؀-ۿ\s]*[؀-ۿ]|[؀-ۿ])/g,
  (m, tag) => tag || `<span class="ar">${m}</span>`);
const sv = k => k.split(":").map(Number);
const refName = k => { const [s, v] = sv(k); return (NAMES[s] ? NAMES[s] + " " : T("surah") + " ") + s + ":" + v; };

/* spans: [[wordIndex, start, end, cssClass, ruleId?]] */
function wordHTML(text, spans) {
  if (!spans.length) return text;
  const cls = Array(text.length).fill(null);
  for (const [s, e, c] of spans) for (let i = s; i < e; i++) cls[i] ??= c;
  let out = "", i = 0;
  while (i < text.length) {
    let j = i + 1;
    while (j < text.length && cls[j] === cls[i]) j++;
    out += cls[i] ? `<span class="${cls[i]}">${text.slice(i, j)}</span>` : text.slice(i, j);
    i = j;
  }
  return out;
}
function wordsHTML(k, a, b, spans) {
  let out = [];
  for (let i = a; i <= b; i++)
    out.push(`<span class="w" data-w="${k}|${i}">${wordHTML(D.v[k][i][0], spans.filter(x => x[0] === i).map(x => x.slice(1)))}</span>`);
  return out.join(" ");
}

/* ---------- audio ---------- */
const audio = new Audio();
let cur = null, raf = 0;
const verseURL = k => { const [s, v] = sv(k); return `https://everyayah.com/data/Husary_Muallim_128kbps/${String(s).padStart(3, "0")}${String(v).padStart(3, "0")}.mp3`; };

/* play words a..b of verse k (whole verse when a is null) */
function play(k, a = null, b = a, opts = {}) {
  const w = D.v[k];
  const whole = a === null || !w[a][3] && !w[a][4];
  // the teaching recitation ends with a long silence for the student to repeat: trim it
  const last = Math.max(...w.map(x => x[4]));
  run({ k, segs: w.map(x => [x[3], x[4]]), url: verseURL(k), then: opts.then,
    start: whole ? 0 : Math.max(0, w[a][3] / 1000 - 0.04),
    end: whole ? (last ? last / 1000 + 0.3 : Infinity) : w[b][4] / 1000 + 0.06,
    ar: (whole ? w : w.slice(a, b + 1)).map(x => x[0]).join(" "), ref: `${refName(k)} · ${T("reciter")}` });
}
/* job: { k verse key, url, start, end (seconds), segs [[from, to] ms per word], ar, ref, then, nav } */
function run(job) {
  stopAudio(false);
  cur = job;
  $("#player").hidden = false;
  $("#now-ar").textContent = job.ar;
  $("#now-ref").textContent = job.ref;
  for (const side of ["prev", "next"]) { const b = $(`[data-act=${side}]`); b.hidden = !job.nav; b.disabled = !job.nav?.[side]; }
  const begin = () => {
    if (cur !== job) return;
    audio.currentTime = job.start;
    audio.playbackRate = store.rate;
    audio.play().catch(() => { if (cur === job) $("#now-ref").textContent = T("pressPlay"); });
  };
  if (audio.dataset.url === job.url && audio.readyState >= 1) begin();
  else { audio.dataset.url = job.url; audio.addEventListener("loadedmetadata", begin, { once: true }); audio.src = job.url; audio.load(); }
}
/* the part of the file that is being played, in seconds */
const range = () => [cur?.start || 0, isFinite(cur?.end) ? cur.end : audio.duration || 0];
function tick() {
  if (!cur) return;
  const t = audio.currentTime * 1000, [from, to] = range();
  $("#track span").style.width = Math.max(0, Math.min(100, 100 * (audio.currentTime - from) / (to - from || 1))) + "%";
  $$(".w.speaking").forEach(e => e.classList.remove("speaking"));
  const i = (cur.segs || []).findIndex(x => x && t >= x[0] && t < x[1]);
  if (i >= 0 && !audio.paused) $$(`.w[data-w="${cur.k}|${i}"]`).forEach(e => e.classList.add("speaking"));
  if (audio.currentTime >= cur.end) return finish();
  if (!audio.paused) raf = requestAnimationFrame(tick);
}
// a timer backs up the frame loop so a phrase never bleeds into the next word
let stopTimer = 0;
function armStop() {
  clearTimeout(stopTimer);
  if (cur && !audio.paused && isFinite(cur.end))
    stopTimer = setTimeout(() => { if (cur && !audio.paused) audio.currentTime >= cur.end - 0.03 ? finish() : armStop(); }, Math.max(10, (cur.end - audio.currentTime) * 1000 / audio.playbackRate));
}
function finish() {
  clearTimeout(stopTimer);
  if (!cur) return;
  if ($("#loop").classList.contains("on")) { audio.currentTime = cur.start; audio.play(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); armStop(); return; }
  audio.pause(); cancelAnimationFrame(raf);
  $$(".w.speaking").forEach(e => e.classList.remove("speaking"));
  const next = cur.then; cur.then = null;
  if (next) next();
}
audio.addEventListener("playing", () => { $("#pp").classList.add("playing"); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); armStop(); });
audio.addEventListener("ratechange", armStop);
audio.addEventListener("pause", () => { $("#pp").classList.remove("playing"); });
audio.addEventListener("timeupdate", () => { if (cur && !audio.paused && audio.currentTime >= cur.end) finish(); }); // background tabs
audio.addEventListener("ended", finish);
audio.addEventListener("error", () => { $("#now-ref").textContent = T("audioError"); });
function stopAudio(hide = true) {
  cur = null; audio.pause(); cancelAnimationFrame(raf);
  $$(".w.speaking").forEach(e => e.classList.remove("speaking"));
  if (hide) $("#player").hidden = true;
}
function playWordAlone(k, i, text = D.v[k][i][0]) {
  stopAudio(false);
  const [s, v] = sv(k), p = n => String(n).padStart(3, "0");
  $("#player").hidden = false;
  $("#now-ar").textContent = text;
  $$("[data-act=prev], [data-act=next]").forEach(b => { b.hidden = true; });
  $("#now-ref").textContent = `${refName(k)} · ${T("wordOwn")}`;
  const url = `https://audio.qurancdn.com/wbw/${p(s)}_${p(v)}_${p(i + 1)}.mp3`;
  cur = { k, start: 0, end: Infinity };
  audio.dataset.url = url; audio.src = url; audio.playbackRate = store.rate; audio.play().catch(() => {});
}
function setRate(r) {
  store.rate = r; store.save(); audio.playbackRate = r;
  $$("#player [data-rate]").forEach(b => b.classList.toggle("on", +b.dataset.rate === r));
}

/* ---------- record & compare ---------- */
let recorder = null;
const takes = new Map();
async function record(btn) {
  if (recorder) { const same = recorder.btn === btn; recorder.stop(); if (same) return; }
  try {
    stopAudio();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const chunks = [], rec = new MediaRecorder(stream);
    rec.btn = btn;
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const key = btn.closest("[data-ex]").dataset.ex;
      if (takes.has(key)) URL.revokeObjectURL(takes.get(key));
      takes.set(key, URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      btn.classList.remove("on"); btn.textContent = T("micAgain");
      $("[data-act=mine]", btn.parentElement).hidden = false;
      $("[data-act=compare]", btn.parentElement).hidden = false;
      if (recorder === rec) recorder = null;
    };
    rec.start(); recorder = rec;
    btn.classList.add("on"); btn.textContent = T("micStop");
  } catch (e) {
    btn.textContent = T("micNo"); btn.title = T("micHelp");
  }
}
function playMine(key) { if (takes.has(key)) { stopAudio(); new Audio(takes.get(key)).play(); } }

/* ---------- example cards ---------- */
// Russian and Uzbek have no word-by-word glosses, so they offer the whole-ayah translation
const ayahTr = k => window.TR?.[LANG]?.[k] ? `<details class="tr"><summary>${T("ayahTr")}</summary>${TR[LANG][k]}</details>` : "";
function exCard(e, rule, i) {
  const fam = rule && RULES[rule] ? "c-" + RULES[rule][2] : "c-hl";
  const spans = e.h.map(h => [h[0], h[1], h[2], fam]);
  const ws = D.v[e.k].slice(e.a, e.b + 1);
  const key = `${e.k}|${e.a}|${e.b}`;
  return `<div class="ex" data-ex="${key}" ${e.l ? `data-letter="${e.l}"` : ""}>
    <div class="words" lang="ar">${wordsHTML(e.k, e.a, e.b, spans)}</div>
    <div class="meta"><i>${ws.map(w => w[1]).join(" ")}</i><br>${LANG === "en" ? ws.map(w => w[2]).join(" ") + "<br>" : ""}${refName(e.k)}</div>
    ${ayahTr(e.k)}
    ${e.n ? `<div class="note">${arabic(e.n)}</div>` : ""}
    <div class="btns">
      <button class="primary" data-act="ex">${T("listen")}</button>
      <button data-act="ayah">${T("fullAyah")}</button>
      ${e.a === e.b ? `<button data-act="alone" title="${T("wordTitle")}">${T("word")}</button>` : ""}
      <button class="rec" data-act="rec">${T("record")}</button>
      <button data-act="mine" hidden>${T("mine")}</button>
      <button data-act="compare" hidden title="${T("compareTitle")}">${T("compare")}</button>
    </div></div>`;
}
const PAGE = 6;
function exGroup(rule, title, letter) {
  let list = D.ex[rule] || [];
  if (letter) list = list.filter(e => e.l === letter);
  if (!list.length) return "";
  const fam = RULES[rule] ? RULES[rule][2] : "hl";
  // letter drills: show one of each letter first
  const seen = new Set(), first = [], rest = [];
  list.forEach(e => (e.l && seen.has(e.l) ? rest : first).push(e) && seen.add(e.l));
  const ordered = [...first, ...rest];
  return `<div class="group" data-group="${rule}"><h3 class="c-${fam}"><span class="dot"></span> ${arabic(title)}</h3>
    <div class="examples">${ordered.slice(0, PAGE).map(e => exCard(e, rule)).join("")}</div>
    <template>${ordered.slice(PAGE).map(e => exCard(e, rule)).join("")}</template>
    ${ordered.length > PAGE ? `<button class="more" data-act="more">${T("showMore", ordered.length - PAGE)}</button>` : ""}</div>`;
}

/* ---------- questions ---------- */
const QUIZ_SETS = {
  noon: { key: "setNoon", rules: ["izhar", "idgham_ghunnah", "idgham_no_ghunnah", "iqlab", "ikhfa"] },
  meem: { key: "setMeem", rules: ["ikhfa_shafawi", "idgham_shafawi", "izhar_shafawi"] },
  madd: { key: "setMadd", rules: ["madd_tabii", "madd_muttasil", "madd_munfasil", "madd_arid", "madd_lin", "madd_lazim_muthaqqal", "madd_badal"] },
  basics: { key: "setBasics", rules: ["lam_shamsiyya", "lam_qamariyya", "qalqalah_sughra", "qalqalah_kubra"] },
};
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function conceptQ(lid, i) {
  const q = LESSON[lid]?.q?.[i];
  return q && { id: `c:${lid}:${i}`, text: q[0], opts: q[1], a: q[2], why: q[3], lesson: lid };
}
function exampleQ(setId, rule, e) {
  const set = QUIZ_SETS[setId];
  if (!set || !e) return null;
  const others = shuffle(set.rules.filter(r => r !== rule)).slice(0, 3);
  const opts = shuffle([rule, ...others]);
  return { id: `e:${setId}:${rule}:${e.k}:${e.a}:${hash(JSON.stringify(e.h))}`, text: T("whichRule"), ex: e, opts: opts.map(r => RULES[r][0]),
    a: opts.indexOf(rule), why: `${RULES[rule][0]}: ${RULES[rule][4]}`, lesson: RULES[rule][3] };
}
function questionById(id) {
  const p = id.split(":");
  if (p[0] === "c") return conceptQ(p[1], +p[2]);
  const [, setId, rule, s, v, a, h] = p;
  return exampleQ(setId, rule, (D.ex[rule] || []).find(e => e.k === `${s}:${v}` && e.a === +a && String(hash(JSON.stringify(e.h))) === h));
}
function setQuestions(setId, n = 10) {
  const rules = QUIZ_SETS[setId].rules;
  const pools = rules.map(r => shuffle(D.ex[r] || []));
  const out = [];
  for (let i = 0; out.length < n && i < n * 2; i++) {
    const r = i % rules.length, e = pools[r].pop();
    if (e) out.push(exampleQ(setId, rules[r], e));
  }
  return shuffle(out);
}
function lessonQuestions(l) {
  const qs = (l.q || []).map((_, i) => conceptQ(l.id, i));
  const groups = (l.ex || []).map(x => x[0]).filter(r => RULES[r]);
  const setId = Object.keys(QUIZ_SETS).find(s => groups.some(r => QUIZ_SETS[s].rules.includes(r)));
  if (setId) for (const r of shuffle(groups.filter(r => QUIZ_SETS[setId].rules.includes(r))).slice(0, 3))
    for (const e of shuffle(D.ex[r] || []).slice(0, groups.length === 1 ? 3 : 1)) qs.push(exampleQ(setId, r, e));
  return qs;
}

function runQuiz(box, qs, onEnd) {
  let i = 0, score = 0;
  const show = () => {
    if (i >= qs.length) {
      const pct = Math.round(100 * score / qs.length);
      box.innerHTML = `<div class="card done-card"><div class="stat">${score}/${qs.length}</div><p>${T(pct >= 80 ? "great" : "keepGoing")}</p>
        <button class="primary" data-q="again">${T("tryAgain")}</button></div>`;
      $("[data-q=again]", box).onclick = () => { i = score = 0; qs = shuffle(qs); show(); };
      onEnd?.(pct);
      return;
    }
    const q = qs[i];
    box.innerHTML = `<div class="card"><div class="bar"><span style="width:${100 * i / qs.length}%"></span></div>
      <p class="ask"><small>${i + 1} / ${qs.length}</small>${arabic(q.text)}</p>
      ${q.ex ? `<div data-ex="${q.ex.k}|${q.ex.a}|${q.ex.b}"><div class="words">${wordsHTML(q.ex.k, q.ex.a, q.ex.b, q.ex.h.map(h => [...h, "c-hl"]))}</div>
        <div class="btns"><button data-act="ex">${T("listen")}</button></div></div>` : ""}
      <div class="opts">${q.opts.map((o, j) => `<button data-o="${j}">${arabic(o)}</button>`).join("")}</div><div class="fb" aria-live="polite"></div></div>`;
    $$("[data-o]", box).forEach(b => b.onclick = () => {
      if ($(".right", box)) return;
      const ok = +b.dataset.o === q.a;
      score += ok; grade(q.id, ok);
      $(`[data-o="${q.a}"]`, box).classList.add("right");
      if (!ok) b.classList.add("wrong");
      $(".fb", box).className = "fb " + (ok ? "ok" : "no");
      $(".fb", box).innerHTML = `<p><b>${T(ok ? "correct" : "wrong")}</b> ${arabic(q.why)} <a class="c-hl" href="#l/${q.lesson}">${T("openLesson")}</a></p><button class="primary" data-q="next">${T("next")}</button>`;
      $("[data-q=next]", box).onclick = () => { i++; show(); };
      $("[data-q=next]", box).focus({ preventScroll: true });
    });
  };
  show();
}

/* ---------- widgets ---------- */
const ALPHABET = "ءبتثجحخدذرزسشصضطظعغفقكلمنهوي";
const noonRule = L => "ءهعحغخ".includes(L) ? "izhar" : "ينمو".includes(L) ? "idgham_ghunnah" : "لر".includes(L) ? "idgham_no_ghunnah" : L === "ب" ? "iqlab" : "ikhfa";
const meemRule = L => L === "ب" ? "ikhfa_shafawi" : L === "م" ? "idgham_shafawi" : "izhar_shafawi";

function finderHTML(mode = "noon") {
  return `<div class="finder" data-mode="${mode}">
    <div class="seg"><button data-mode-btn="noon" class="${mode === "noon" ? "on" : ""}">${arabic(T("noonMode"))}</button>
    <button data-mode-btn="meem" class="${mode === "meem" ? "on" : ""}">${arabic(T("meemMode"))}</button></div>
    <p>${T("tapAfter")}</p>
    <div class="letters">${[...ALPHABET].map(L => `<button data-find="${L}">${L}</button>`).join("")}</div>
    <div class="found" aria-live="polite"></div></div>`;
}
function showFound(finder, L) {
  const mode = finder.dataset.mode, rule = mode === "noon" ? noonRule(L) : meemRule(L), r = RULES[rule];
  $$("[data-find]", finder).forEach(b => b.classList.toggle("on", b.dataset.find === L));
  let list = D.ex[rule].filter(e => e.l === L);
  $(".found", finder).innerHTML = `<div class="card" style="margin:14px 0"><div class="tag c-${r[2]}"><span class="dot"></span>${arabic(r[0] + " · " + r[1])}</div>
    <p>${arabic(r[4])} <a class="c-hl" href="#l/${r[3]}">${T("fullLesson")}</a></p></div>
    <div class="examples">${list.map(e => exCard(e, rule)).join("") || `<p>${T("noPair")}</p>`}</div>`;
}

const HEAD = "M52 196 C30 190 34 170 58 168 L66 140 C42 134 44 122 62 108 L104 48 C130 14 190 8 262 14 C380 24 452 96 448 190 C446 250 420 290 412 340 L420 428 L300 428 L296 390 C250 396 170 392 120 366 C88 348 76 312 84 282 C64 274 60 262 70 248 C52 240 48 232 62 224 C44 220 40 206 52 196 Z";
function makharijHTML() {
  return `<div class="mk"><div class="card"><svg viewBox="30 0 440 440" role="img" aria-label="${T("mapLabel")}">
    <path d="${HEAD}" fill="var(--bg)" stroke="var(--line)" stroke-width="2"/>
    <path d="M70 128 C110 80 300 70 368 132 L372 168 C300 130 170 134 100 162 Z" fill="var(--acc-soft)"/>
    <path d="M96 176 C150 146 270 148 320 178 C344 194 350 214 342 234" fill="none" stroke="var(--mut)" stroke-width="7" stroke-linecap="round"/>
    <path d="M128 262 C130 222 175 214 232 208 C300 202 334 222 340 262 C344 296 338 318 340 340 C300 300 190 292 128 262Z" fill="var(--madd4)" opacity=".22"/>
    <path d="M96 176 L106 210 L116 178 Z M98 268 L108 236 L118 268 Z" fill="var(--card)" stroke="var(--mut)" stroke-width="1.5"/>
    <path d="M396 160 C396 260 386 300 392 428 M340 340 C344 372 340 400 342 428" fill="none" stroke="var(--line)" stroke-width="3"/>
    ${MAKHARIJ.map((m, i) => `<g class="spot" data-spot="${i}" tabindex="0" role="button" aria-label="${m[0]} ${m[1]}"><circle cx="${m[3]}" cy="${m[4]}" r="12"/><text x="${m[3]}" y="${m[4]}">${i + 1}</text></g>`).join("")}
    </svg><div class="meta">${T("schematic")}</div></div>
    <div><div class="card" id="spotinfo"></div></div></div>
    <h3>${T("pickLetter")}</h3><div class="letters">${[...ALPHABET].map(L => `<button data-mkletter="${L}">${L}</button>`).join("")}</div>`;
}
function showSpot(i, letter) {
  const m = MAKHARIJ[i];
  $$("[data-spot]").forEach(s => s.classList.toggle("on", +s.dataset.spot === i));
  const letters = letter ? [letter] : m[1].split(" ").filter(c => c.length === 1);
  const found = letters.map(L => D.ex.letters.find(e => e.l === L)).filter(Boolean);
  $("#spotinfo").innerHTML = `<h4>${i + 1}. ${m[0]}</h4><div class="big">${m[1]}</div><p>${arabic(m[2])}</p>
    ${i === 0 ? `<p>${T("hearMadd")}</p>` : ""}${i === 16 ? `<p>${T("hearGhunnah")}</p>` : ""}
    ${found.map(e => exCard(e)).join("")}`;
}
const spotOf = L => MAKHARIJ.findIndex((m, i) => i > 0 && m[1].split(" ").includes(L));

/* ---------- pages ---------- */
const lessonDone = () => LESSONS.filter(l => store.done[l.id]).length;
const trackCard = (cls, title, main, sub, pct, href, go) => `<a class="track ${cls}" href="#${href}"><small>${title}</small><b>${main}</b><span class="sum">${sub}</span>
  ${pct === null ? "" : `<span class="bar"><span style="width:${pct}%"></span></span>`}<span class="go">${go}<i class="i i-right"></i></span></a>`;
function home() {
  const n = lessonDone(), next = LESSONS.find(l => !store.done[l.id]) || LESSONS[0], last = qset().last;
  const an = AINDEX.lessons.filter(l => aset().done[l.id]).length, anext = AINDEX.lessons.find(l => !aset().done[l.id]) || AINDEX.lessons[0];
  const due = dueIds().length, dueA = adue().length;
  return `<section class="hero"><div class="say73"><p class="verse" lang="ar" dir="rtl">${wordsHTML("73:4", D.v["73:4"].length - 3, D.v["73:4"].length - 1, [])}</p>
      <p class="src">${T("ayahOfName")} <a href="#quran/73/4">73:4</a></p><button class="ghost" data-act="tartil" data-ico="play">${T("hearIt")}</button></div>
    <div class="intro"><h1>${T("heroTitle")}</h1><p>${T("heroText")}</p></div></section>
  <h2>${T("resume")}</h2>
  <div class="tracks">
    ${last ? trackCard("q", T("quran"), `${surahName(last[0])} <span class="ar">${QINDEX.surahs[last[0] - 1][0]}</span>`, T("ayahN", last[1]), 100 * last[1] / QINDEX.surahs[last[0] - 1][2], `quran/${last[0]}/${last[1]}`, T("cont"))
      : trackCard("q", T("quran"), `${surahName(1)} <span class="ar">${QINDEX.surahs[0][0]}</span>`, T("quranText"), null, "quran", T("openQuran"))}
    ${trackCard("t", `${T("tajweed")} · ${n} ${T("ofLessons", LESSONS.length)}`, next.t, arabic(next.sum), 100 * n / LESSONS.length, `l/${next.id}`, `${T(n ? "cont" : "start")} · ${T("min", next.min)}`)}
    ${trackCard("a", `${A("title")} · ${an} ${T("ofLessons", AINDEX.lessons.length)}`, tx(anext.t), arabic(tx(anext.s)), 100 * an / AINDEX.lessons.length, `arabic/g/${anext.id}`, `${T(an ? "cont" : "start")} · ${T("min", anext.min)}`)}
  </div>
  <div class="duebar"><i class="i i-flame"></i><b>${T("streak", streak())}</b><span>${due + dueA ? T("dueTitle") : T("nothingDue")}</span>
    ${due ? `<a class="btn" href="#quiz">${T("tajweed")} <span class="pill">${due}</span></a>` : ""}${dueA ? `<a class="btn" href="#arabic/practice">${A("title")} <span class="pill">${dueA}</span></a>` : ""}</div>
  <h2>${T("tools")}</h2><div class="tools-grid">${[...TOOLS, ["arabic/words", "words", A("words"), A("wordsText", AINDEX.n)], ["arabic/practice", "quiz", A("practice") + ": " + A("title"), A("practiceText")]].map(toolCard).join("")}</div>`;
}
const TOOLS = [["finder", "finder", T("finder"), T("finderText")], ["mushaf", "mushaf", T("mushaf"), T("mushafText")], ["quiz", "quiz", T("quiz"), T("quizText")], ["cheat", "cheat", T("cheat"), T("cheatText")]];
const toolCard = ([href, icon, name, text]) => `<a href="#${href}"><i class="i i-${icon}"></i><span><b>${name}</b><small>${text}</small></span></a>`;
function tajweedPage() {
  const n = lessonDone(), next = LESSONS.find(l => !store.done[l.id]) || LESSONS[0];
  return `<div class="crumb">${T("crumbHome")}</div><h1>${T("tajweed")}</h1>
  <div class="tracks two">${trackCard("t", T(n ? "cont" : "start"), next.t, arabic(next.sum), null, `l/${next.id}`, T("openMin", next.min).replace(" →", ""))}
    <div class="track plain"><small>${T("progress")}</small><div class="stat">${n}<small>${T("ofLessons", LESSONS.length)}</small></div><span class="bar"><span style="width:${100 * n / LESSONS.length}%"></span></span>
      <span class="sum">${T("streak", streak())} · <a class="c-hl" href="#quiz">${T("toReview", dueIds().length)}</a></span></div></div>
  <div class="tools-grid four">${TOOLS.map(toolCard).join("")}</div>
  <h2>${T("path")}</h2><div class="grid">${MODULES.map(([id, name], i) => {
    const ls = LESSONS.filter(l => l.mod === id), d = ls.filter(l => store.done[l.id]).length;
    return `<div class="card modcard"><h4><span>${i + 1}. ${name}</span><small>${d}/${ls.length}</small></h4>${ls.map(l => `<a href="#l/${l.id}" class="${store.done[l.id] ? "done" : ""}"><span>${l.t}</span></a>`).join("")}</div>`;
  }).join("")}</div>`;
}

const table = t => `<div class="scroll"><table><tr>${t[0].map(h => `<th>${h}</th>`).join("")}</tr>${t.slice(1).map(r => `<tr>${r.map(c => `<td>${arabic(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;

function lessonPage(l) {
  const i = LESSONS.indexOf(l), prev = LESSONS[i - 1], next = LESSONS[i + 1];
  return `<div class="crumb"><a href="#tajweed">${T("tajweed")}</a> · ${MODULES.find(m => m[0] === l.mod)[1]} · ${T("min", l.min)}</div><h1>${l.t}</h1><div class="title-ar ar">${l.ar}</div>
  <div class="lead">${arabic(l.sum)}</div>
  ${l.widget === "finder" ? `<h2>${T("tryFinder")}</h2>${finderHTML("noon")}` : ""}
  ${l.widget === "finder-meem" ? `<h2>${T("tryFinder")}</h2>${finderHTML("meem")}` : ""}
  ${l.widget === "makharij" ? `<h2>${T("map")}</h2>${makharijHTML()}` : ""}
  ${l.steps ? `<h2>${T("howTo")}</h2><ol class="steps">${l.steps.map(s => `<li>${arabic(s)}</li>`).join("")}</ol>` : ""}
  ${l.table ? `<h2>${T("glance")}</h2>${table(l.table)}` : ""}
  ${l.cards ? `<div class="grid" style="margin-top:18px">${l.cards.map(c => `<div class="card"><h4>${c[0]}</h4>${arabic(c[1])}</div>`).join("")}</div>` : ""}
  ${l.extra ? arabic(l.extra) : ""}
  ${l.ex ? `<h2>${T("listenRepeat")}</h2>${l.letters ? `<p>${T("filter")}</p><div class="letters">${[...l.letters].map(c => `<button data-filter="${c}">${c}</button>`).join("")}</div>` : ""}
    <div id="groups">${l.ex.map(([r, t]) => exGroup(r, t)).join("")}</div>` : ""}
  ${l.q || l.ex?.some(x => RULES[x[0]]) ? `<h2>${T("check")}</h2><div class="quiz" id="lquiz"></div>` : ""}
  <div class="pager">${prev ? `<a class="btn" href="#l/${prev.id}">← ${prev.t}</a>` : "<span></span>"}
    <button data-act="done" data-id="${l.id}" class="${store.done[l.id] ? "on" : ""}">${T(store.done[l.id] ? "learned" : "markLearned")}</button>
    ${next ? `<a class="btn primary" href="#l/${next.id}">${next.t} →</a>` : "<span></span>"}</div>`;
}

function finderPage() {
  return `<h1>${T("finder")}</h1><p>${T("finderText")}</p>${finderHTML()}`;
}

let reader = { s: 1, off: new Set(), plain: false, size: 34 };
function mushafPage() {
  return `<h1>${T("mushaf")}</h1><p>${T("mushafText")}</p>
  <div class="row noprint">
    <select id="surah" aria-label="${T("surah")}">${D.reader.map(s => `<option value="${s.n}" ${s.n === reader.s ? "selected" : ""}>${s.n}. ${s.name}</option>`).join("")}</select>
    <button data-act="playall" class="primary">${T("playSurah")}</button>
    <button data-act="colors" class="${reader.plain ? "" : "on"}">${T(reader.plain ? "colorsOff" : "colorsOn")}</button>
    <button data-act="smaller" aria-label="${T("smaller")}">A−</button><button data-act="bigger" aria-label="${T("larger")}">A+</button>
  </div>
  <div class="legend">${FAMILIES.filter(([f]) => f !== "izhar").map(([f, n]) => `<button data-fam="${f}" class="c-${f} ${reader.off.has(f) ? "off" : ""}"><span class="dot"></span> ${n}</button>`).join("")}</div>
  <div class="mushaf" id="mushaf" style="--q:${reader.size}px"></div>`;
}
function drawMushaf() {
  const s = D.reader.find(x => x.n === reader.s);
  $("#mushaf").innerHTML = `<div class="${reader.plain ? "plain" : ""}">${s.v.map(k => {
    const spans = [];
    for (const [rule, sp] of D.marks[k]) {
      const fam = RULES[rule][2];
      // natural madd and clear (izhar) sounds stay uncoloured to keep the page readable
      if (rule === "madd_tabii" || fam === "izhar" || reader.off.has(fam)) continue;
      for (const [wi, a, b] of sp) spans.push([wi, a, b, fam]);
    }
    const words = D.v[k].map((w, wi) => `<span class="w" data-w="${k}|${wi}">${wordHTML(w[0], spans.filter(x => x[0] === wi).map(x => [x[1], x[2], "hit c-" + x[3]]))}</span>`).join(" ");
    return `<div class="ayah" data-k="${k}"><button class="play" data-act="verse" aria-label="${T("playAyah", sv(k)[1])}"></button><div class="text" lang="ar">${words} <span class="c-silent">﴿${sv(k)[1].toLocaleString("ar-EG")}﴾</span></div></div>`;
  }).join("")}</div>`;
}
function playSurah(keys, i = 0) {
  if (i >= keys.length) return;
  $(`.ayah[data-k="${keys[i]}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  play(keys[i], null, null, { then: () => playSurah(keys, i + 1) });
}
function wordPopover(el) {
  const [k, wi] = el.dataset.w.split("|"), i = +wi, w = D.v[k][i];
  const rules = reader.plain ? [] : D.marks[k].filter(([r, sp]) => r !== "madd_tabii" && sp.some(x => x[0] === i));
  const pop = $("#pop");
  pop.innerHTML = `<div class="big" style="font-size:34px">${w[0]}</div><div class="meta"><i>${w[1]}</i>${LANG === "en" ? " · " + w[2] : ""}</div>${ayahTr(k)}
    <div class="btns" style="margin-top:8px"><button data-pop="ctx">${T("fromAyah")}</button><button data-pop="alone">${T("wordAlone")}</button></div>
    ${rules.map(([r]) => `<div class="rule"><div class="tag c-${RULES[r][2]}"><span class="dot"></span>${RULES[r][0]}</div><div>${arabic(RULES[r][4])}</div><a class="c-hl" href="#l/${RULES[r][3]}">${T("lessonLink")}</a></div>`).join("")}`;
  pop.hidden = false;
  const box = el.getBoundingClientRect();
  const above = box.bottom + pop.offsetHeight + 90 > innerHeight && box.top > pop.offsetHeight + 12; // keep it on screen, clear of the player
  pop.style.top = scrollY + (above ? box.top - pop.offsetHeight - 6 : box.bottom + 6) + "px";
  pop.style.left = Math.max(8, Math.min(scrollX + box.left, document.documentElement.clientWidth - pop.offsetWidth - 8)) + "px";
  $("[data-pop=ctx]", pop).onclick = () => play(k, i);
  $("[data-pop=alone]", pop).onclick = () => playWordAlone(k, i);
}

function quizPage() {
  const due = dueIds();
  return `<h1>${T("quiz")}</h1><p>${T("quizText")}</p>
  <div class="row"><button class="primary" data-set="due" ${due.length ? "" : "disabled"}>${T("reviewDue", due.length)}</button>
  ${Object.entries(QUIZ_SETS).map(([id, s]) => `<button data-set="${id}">${T(s.key)}</button>`).join("")}<button data-set="mixed">${T("setMixed")}</button></div>
  <div class="quiz" id="qbox"><div class="card">${T("chooseSet")}</div></div>`;
}
function startSet(id) {
  const qs = id === "due" ? shuffle(dueIds()).slice(0, 20).map(questionById)
    : id === "mixed" ? shuffle(LESSONS.flatMap(l => (l.q || []).map((_, i) => conceptQ(l.id, i)))).slice(0, 12)
    : setQuestions(id);
  if (qs.length) runQuiz($("#qbox"), qs);
}

function cheatPage() {
  const pick = ["noon", "meem", "qalqalah", "lam-al", "ra", "madd-strength", "signs"];
  return `<h1>${T("cheat")}</h1><p>${T("cheatText")}</p><button class="noprint" data-act="print">${T("print")}</button>
  ${pick.map(id => { const l = LESSON[id]; return `<h2><a href="#l/${id}">${l.t}</a></h2><p>${arabic(l.sum)}</p>${l.table ? table(l.table) : ""}${l.steps ? `<ul>${l.steps.map(s => `<li>${arabic(s)}</li>`).join("")}</ul>` : ""}`; }).join("")}`;
}

/* ---------- navigation ---------- */
const sectionOf = h => h.startsWith("quran") ? "quran" : h.startsWith("arabic") ? "arabic" : h === "home" ? "home" : "tajweed";
const navLinks = rows => `<div class="sub">${rows.map(([href, icon, name, extra = ""]) => `<a href="#${href}"><i class="i i-${icon}"></i><span>${name}</span>${extra}</a>`).join("")}</div>`;
/* groups: [id, title, [[href, name, done]]]; the group with the open page is unfolded, others stay as the reader left them */
function navGroups(groups) {
  const here = location.hash, open = new Set($$("#toc details[open]").map(d => d.dataset.g));
  const current = groups.find(g => g[2].some(x => x[0] === here)) || !open.size && (groups.find(g => g[2].some(x => !x[2])) || groups[0]);
  return groups.map(g => `<details data-g="${g[0]}" ${g === current || open.has(g[0]) ? "open" : ""}><summary>${g[1]}<small>${g[2].filter(x => x[2]).length}/${g[2].length}</small></summary>${g[2].map(([href, name, done]) => `<a href="${href}" class="${done ? "done" : ""}"><span>${name}</span></a>`).join("")}</details>`).join("");
}
function toc() {
  const h = location.hash.slice(1) || "home", sec = sectionOf(h), box = $("#toc");
  const at = h.split("/")[0] === "quran" ? "#" + h.split("/").slice(0, 2).join("/") : "#" + h;
  box.innerHTML = sec === "quran" ? `<h4>${T("surahs")}</h4>${QINDEX.surahs.map((_, i) => `<a href="#quran/${i + 1}"><small>${i + 1}</small><span>${surahName(i + 1)}</span></a>`).join("")}`
    : sec === "arabic" ? arabicToc()
    : navLinks(TOOLS.map(([a, b, c]) => [a, b, c, a === "quiz" ? '<span id="due" class="pill"></span>' : ""])) + `<h4>${T("lessonsH")}</h4>` + navGroups(MODULES.map(([id, name]) => [id, name, LESSONS.filter(l => l.mod === id).map(l => ["#l/" + l.id, l.t, store.done[l.id]])]));
  $$("[data-sec]").forEach(a => { const on = a.dataset.sec === sec; a.classList.toggle("active", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
  const now = $$("#toc a").find(a => a.getAttribute("href") === at || at.startsWith("#arabic/w") && a.getAttribute("href") === "#arabic/words");
  if (now) {
    now.classList.add("active"); now.setAttribute("aria-current", "page");
    const y = now.offsetTop; if (y < box.scrollTop + 40 || y > box.scrollTop + box.clientHeight - 60) box.scrollTop = y - box.clientHeight / 2;
  }
  else if (toc.sec !== sec) box.scrollTop = 0;
  toc.sec = sec; badge();
}
/* "On this page": a list of the headings, beside the text on wide screens and above it on small ones */
function outline() {
  $("#rail").innerHTML = ""; document.body.classList.remove("has-rail");
  const heads = $$("#main > h2").filter(e => !e.closest(".hero"));
  if (heads.length < 3 || !/^#(l|arabic\/[gw])\//.test(location.hash)) return;
  document.body.classList.add("has-rail");
  $("#rail").innerHTML = `<h4>${T("onPage")}</h4>${heads.map((e, i) => `<button data-jump="${i}">${e.textContent}</button>`).join("")}`;
  outline.heads = heads; spy();
}
function spy() {
  const s = document.documentElement, max = s.scrollHeight - innerHeight;
  $("#read").style.transform = `scaleX(${max > 200 ? Math.min(1, scrollY / max) : 0})`;
  if (!document.body.classList.contains("has-rail")) return;
  let on = 0; outline.heads.forEach((e, i) => { if (e.getBoundingClientRect().top < innerHeight / 3) on = i; });
  if (max > 0 && scrollY > max - 4) on = outline.heads.length - 1;
  if (outline.on === on && $("#rail .on")) return;
  outline.on = on;
  const rail = $("#rail"), now = $$("#rail button").filter((b, i) => b.classList.toggle("on", i === on))[0];
  rail.scrollLeft = now.offsetLeft - 60; // on phones the list is a row that scrolls sideways
}
/* going back returns to the place you left; a new page starts at the top */
history.scrollRestoration = "manual";
const places = {}; let place = null;
const leftAt = () => places[history.state?.k] || 0;
function landed() { place = history.state?.k; scrollTo({ top: leftAt(), behavior: "instant" }); outline(); spy(); }
addEventListener("scroll", () => { if (place && place === history.state?.k) places[place] = scrollY; spy(); }, { passive: true });

function route() {
  stopAudio(); recorder?.stop(); closePop(); document.body.classList.remove("menu");
  if (place) places[place] = scrollY; // the old page is still on screen here
  place = null; if (!history.state?.k) history.replaceState({ k: Date.now() + Math.random() }, "");
  const h = location.hash.slice(1) || "home";
  const l = h.startsWith("l/") && LESSON[h.slice(2)];
  hush(); main.className = ""; $("#rail").innerHTML = ""; document.body.classList.remove("has-rail");
  document.body.dataset.sec = sectionOf(h);
  if (h.startsWith("arabic")) { qs = null; scrollTo({ top: 0, behavior: "instant" }); arabicRoute(h).then(() => { if ((location.hash.slice(1) || "home") === h) landed(); }); toc(); return; }
  if (h.startsWith("quran")) { scrollTo({ top: 0, behavior: "instant" }); quranRoute(h); toc(); return; }
  qs = null;
  main.innerHTML = l ? lessonPage(l) : h === "tajweed" ? tajweedPage() : h === "finder" ? finderPage() : h === "mushaf" ? mushafPage() : h === "quiz" ? quizPage() : h === "cheat" ? cheatPage() : home();
  if (l) {
    const qs = lessonQuestions(l);
    if (qs.length && $("#lquiz")) runQuiz($("#lquiz"), qs, pct => { if (pct >= 80) { store.done[l.id] = 1; store.save(); toc(); const b = $("[data-act=done]"); b.classList.add("on"); b.textContent = T("learned"); } });
    if (l.widget === "makharij") showSpot(4);
  }
  if (h === "mushaf") drawMushaf();
  toc(); landed();
}

/* ---------- events ---------- */
document.addEventListener("click", ev => {
  const t = ev.target;
  $$("details.panel[open]").forEach(d => { if (!d.contains(t)) d.open = false; });
  const jump = t.closest("[data-jump]");
  if (jump) return outline.heads[jump.dataset.jump].scrollIntoView({ behavior: "smooth" });
  if (t.closest("#track") && cur) { const r = $("#track").getBoundingClientRect(), [a, b] = range(); audio.currentTime = a + (b - a) * Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); return; }
  if (quranClick(t) || arabicClick(t)) return;
  if (!t.closest("#pop") && !t.closest(".mushaf .w")) $("#pop").hidden = true;
  if (document.body.classList.contains("menu") && !t.closest("#side") && !t.closest("[data-act=menu]")) document.body.classList.remove("menu");

  const word = t.closest(".mushaf .w");
  if (word) { wordPopover(word); if (!t.closest(".hit")) { const [k, i] = word.dataset.w.split("|"); play(k, +i); } return; }

  const spot = t.closest("[data-spot]");
  if (spot) return showSpot(+spot.dataset.spot);
  const b = t.closest("button");
  if (!b) return;
  const d = b.dataset, holder = b.closest("[data-ex]");
  const [k, a, z] = holder ? holder.dataset.ex.split("|") : [];

  if (d.lang) { store.lang = d.lang; store.save(); return location.reload(); }
  // phones show only the current speed; tapping it moves to the next one
  if (d.rate) return setRate(+d.rate === store.rate && innerWidth <= 700 ? { 0.6: 0.8, 0.8: 1, 1: 0.6 }[d.rate] : +d.rate);
  if (d.find) return showFound(b.closest(".finder"), d.find);
  if (d.modeBtn) { const f = b.closest(".finder"); f.outerHTML = finderHTML(d.modeBtn); return; }
  if (d.mkletter) { $$("[data-mkletter]").forEach(x => x.classList.toggle("on", x === b)); showSpot(spotOf(d.mkletter), d.mkletter); return $("#spotinfo").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  if (d.filter) {
    const on = !b.classList.contains("on");
    $$("[data-filter]").forEach(x => x.classList.toggle("on", x === b && on));
    const l = LESSON[location.hash.slice(3)];
    $("#groups").innerHTML = l.ex.map(([r, title]) => exGroup(r, title, on ? d.filter : null)).join("") || `<p>${T("noLetter")}</p>`;
    return;
  }
  if (d.set) return startSet(d.set);
  if (d.fam) { reader.off.has(d.fam) ? reader.off.delete(d.fam) : reader.off.add(d.fam); b.classList.toggle("off"); return drawMushaf(); }

  switch (d.act) {
    case "ex": play(k, +a, +z); break;
    case "ayah": play(k); break;
    case "alone": playWordAlone(k, +a); break;
    case "rec": record(b); break;
    case "mine": playMine(holder.dataset.ex); break;
    case "compare": play(k, +a, +z, { then: () => setTimeout(() => playMine(holder.dataset.ex), 250) }); break;
    case "more": { const g = b.closest(".group"); $(".examples", g).append($("template", g).content.cloneNode(true)); b.remove(); break; }
    case "done": { const id = d.id; store.done[id] ? delete store.done[id] : store.done[id] = 1; store.save(); b.classList.toggle("on"); b.textContent = T(store.done[id] ? "learned" : "markLearned"); toc(); break; }
    case "tartil": { const n = D.v["73:4"].length; play("73:4", n - 3, n - 1); break; }
    case "verse": play(b.closest(".ayah").dataset.k); break;
    case "playall": playSurah(D.reader.find(x => x.n === reader.s).v); break;
    case "colors": reader.plain = !reader.plain; b.classList.toggle("on", !reader.plain); b.textContent = T(reader.plain ? "colorsOff" : "colorsOn"); drawMushaf(); break;
    case "bigger": case "smaller": reader.size = Math.max(22, Math.min(54, reader.size + (d.act === "bigger" ? 4 : -4))); $("#mushaf").style.setProperty("--q", reader.size + "px"); break;
    case "pp":
      if (!cur) break;
      if (audio.paused) { if (audio.currentTime >= cur.end) audio.currentTime = cur.start; audio.play(); } else audio.pause();
      break;
    case "prev": case "next": cur?.nav?.[d.act]?.(); break;
    case "loop": b.classList.toggle("on"); if (b.classList.contains("on") && cur && audio.paused) { audio.currentTime = cur.start; audio.play(); } break;
    case "stop": stopAudio(); break;
    case "theme": store.theme = document.documentElement.dataset.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.save(); break;
    case "menu": document.body.classList.toggle("menu"); break;
    case "search": openSearch(); break;
    case "print": print(); break;
  }
});
document.addEventListener("change", e => { if (e.target.id === "surah") { stopAudio(); reader.s = +e.target.value; $("#pop").hidden = true; drawMushaf(); } });

/* ---------- search ---------- */
const INDEX = LESSONS.map(l => ({ l, text: [l.t, l.ar, l.sum, l.letters, JSON.stringify([l.table, l.cards, l.steps, l.extra, l.ex]), EN_TEXT[l.id]].join(" ").replace(/<[^>]*>/g, "") }));
const plain = s => s.toLowerCase().replace(/[ً-ٰٟ‘’'ʻʼ«»]/g, "");
const PAGES = [["home", "home", T("home")], ["quran", "quran", T("quran")], ["tajweed", "tajweed", T("tajweed")], ["arabic", "arabic", A("title")], ["arabic/words", "words", A("words")], ["arabic/grammar", "grammar", A("grammar")], ["arabic/practice", "quiz", A("practice") + " · " + A("title")], ...TOOLS.map(x => x.slice(0, 3))];
const hit = (href, icon, name, sub = "", ar = "") => `<a href="#${href}"><i class="i i-${icon}"></i><span><b>${name}</b>${sub ? `<small>${sub}</small>` : ""}</span>${ar ? `<span class="ar">${ar}</span>` : ""}</a>`;
function search(q) {
  const words = plain(q).split(/\s+/).filter(Boolean), out = [], f = fold(q), ref = ayahRef(q);
  const group = (title, rows) => { if (rows.length) out.push(`<h4>${title}</h4>${rows.join("")}`); };
  const surahHit = ([ar, , count], n) => hit(`quran/${n}`, "quran", `${n}. ${surahName(n)}`, T("ayahs", count), ar);
  if (!words.length) {
    const last = qset().last; if (last) group(T("cont"), [hit(`quran/${last[0]}/${last[1]}`, "quran", `${surahName(last[0])} ${last[0]}:${last[1]}`, "", QINDEX.surahs[last[0] - 1][0])]);
    group(T("pagesH"), PAGES.map(p => hit(...p)));
  } else {
    if (ref) group(T("quran"), [hit(ref, "quran", `${surahName(+ref.split("/")[1])} ${ref.split("/").slice(1).join(":")}`, "", QINDEX.surahs[ref.split("/")[1] - 1][0])]);
    group(T("pagesH"), PAGES.filter(p => f && fold(p[2]).includes(f)).slice(0, 4).map(p => hit(...p)));
    if (f) group(T("surahs"), QINDEX.surahs.map((x, i) => [x, i + 1]).filter(([x, n]) => String(n) === f || [x[0], x[1], surahName(n)].some(t => fold(t).includes(f))).slice(0, 5).map(([x, n]) => surahHit(x, n)));
    const score = (text, title) => { const all = plain(text), t = plain(title); return words.every(w => all.includes(w)) ? 1 + words.filter(w => t.includes(w)).length * 5 : 0; };
    const best = (rows, n) => { const top = rows.filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, n); return { inTitle: top.length && top[0][0] > 1, rows: top.map(x => x[1]) }; };
    const lessons = [[T("tajweed"), best(INDEX.map(x => [score(x.text, x.l.t + " " + x.l.ar), hit("l/" + x.l.id, "tajweed", x.l.t, arabic(x.l.sum))]), 5)],
      [A("grammar"), best(AINDEX.lessons.map(l => [score([l.t, l.s].flat().join(" "), [l.t].flat().join(" ")), hit("arabic/g/" + l.id, "grammar", tx(l.t), arabic(tx(l.s)))]), 4)]];
    // lessons about it, then words, then lessons that only mention it
    lessons.forEach(([title, x]) => { if (x.inTitle) group(title, x.rows.slice(0, 3)); });
    if (byKey) group(A("words"), findWords(q).slice(0, 7).map(i => hit(`arabic/w/${i + 1}`, "words", mean(AWORDS[i]), posName(AWORDS[i][2]), AWORDS[i][0])));
    lessons.forEach(([title, x]) => { if (!x.inTitle) group(title, x.rows); });
    if (!byKey) needWords().then(() => { if ($("#q").value === q) search(q); }).catch(() => {});
  }
  $("#results").innerHTML = out.join("") || `<p class="none">${T("nothing")}</p>`;
  $("#results a")?.classList.add("sel"); $("#results").scrollTop = 0;
}
function openSearch() { $("#q").value = ""; search(""); $("#search").showModal(); $("#q").focus(); }
$("#q").addEventListener("input", e => search(e.target.value));
$("#results").addEventListener("click", e => { if (e.target.closest("a")) $("#search").close(); });
$("#search").addEventListener("click", e => { if (e.target === $("#search")) $("#search").close(); });
$("#q").addEventListener("keydown", e => {
  const items = $$("#results a"), i = items.findIndex(a => a.classList.contains("sel"));
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const j = Math.max(0, Math.min(items.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
    items.forEach((a, n) => a.classList.toggle("sel", n === j)); items[j]?.scrollIntoView({ block: "nearest" });
  }
  if (e.key === "Enter" && items[i]) { e.preventDefault(); items[i].click(); }
});
addEventListener("resize", spy);
document.addEventListener("keydown", e => {
  if (e.target.closest?.("input, select, dialog") || e.metaKey || e.ctrlKey || e.altKey) { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); openSearch(); } return; }
  const spot = e.target.closest?.("[data-spot]");
  if (spot && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return showSpot(+spot.dataset.spot); }
  if (/^[1-9]$/.test(e.key)) { // answer the question on screen
    const b = $$(".quiz .opts").filter(o => !$(".right", o)).map(o => $$("[data-o]", o)[e.key - 1]).find(Boolean);
    if (b) { e.preventDefault(); b.click(); }
  }
  if (e.key === " " && cur && !$("#player").hidden && !e.target.closest?.("button, a, summary")) { e.preventDefault(); $("#pp").click(); }
  if (e.key === "/") { e.preventDefault(); openSearch(); }
  if (e.key === "Escape") { $("#pop").hidden = true; document.body.classList.remove("menu"); $$("details.panel[open]").forEach(d => { d.open = false; }); }
  if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && location.hash.startsWith("#l/")) {
    const next = LESSONS[LESSONS.findIndex(l => l.id === location.hash.slice(3)) + (e.key === "ArrowRight" ? 1 : -1)];
    if (next) location.hash = "l/" + next.id;
  }
});

addEventListener("hashchange", route);
setRate(store.rate);
route();
