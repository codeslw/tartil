/* The full Quran: surah list, reader, rule popups, reciters.
   Text, rule marks and translations are loaded per surah from js/quran/ (built by tools/build_quran.py).
   Helpers such as $, T, store, run and playWordAlone come from app.js, which loads after this file. */
"use strict";
const QBASE = "js/quran/";
const loaded = {};
const loadScript = src => loaded[src] ||= new Promise((ok, no) => {
  const s = document.createElement("script");
  s.src = src + (src.startsWith("js/arabic/") ? "?v=5" : "?v=3"); s.onload = ok;
  s.onerror = () => { delete loaded[src]; s.remove(); no(new Error(src)); };
  document.head.append(s);
});
const loadSurah = s => Promise.all([loadScript(`${QBASE}${s}.js`), loadScript(`${QBASE}1.js`), loadScript(`${QBASE}${LANG}/${s}.js`)]);
const surahName = s => SURAH_NAMES[LANG]?.[s - 1] ?? QINDEX.surahs[s - 1][1];
const famName = f => QFAMILIES.find(x => x[0] === f)[1][LANG];
const pad3 = n => String(n).padStart(3, "0");

let qs = null; // { s } of the surah on screen
const qset = () => store.quran ||= { rec: 0, tr: true, auto: true, plain: false, off: [], size: 36 };
const reciter = () => RECITERS[qset().rec] || RECITERS[0];

/* ---------- pages ---------- */
function quranList() {
  const last = qset().last;
  return `<h1>${T("quran")}</h1><p class="under">${T("quranText")}</p>
  ${last ? `<div class="tracks one">${trackCard("q", T("cont"), `${surahName(last[0])} <span class="ar">${QINDEX.surahs[last[0] - 1][0]}</span>`, T("ayahN", last[1]), 100 * last[1] / QINDEX.surahs[last[0] - 1][2], `quran/${last[0]}/${last[1]}`, T("cont"))}</div>` : ""}
  <div class="filters"><label class="field"><i class="i i-search"></i><input type="search" id="qfind" placeholder="${T("quranFind")}" aria-label="${T("quranFind")}" autocomplete="off"></label>
    <select id="qjuz" aria-label="${T("juz")}"><option value="">${T("juz")}…</option>${QINDEX.juz.map(([s, v], i) => `<option value="${s}/${v}">${T("juz")} ${i + 1} · ${surahName(s)} ${s}:${v}</option>`).join("")}</select></div>
  <div class="surahs" id="surahs"></div>`;
}
const fold = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u065f\u0670ʻʼ‘’'`\-\s]/g, "").replace(/ё/g, "е");
function drawSurahs(q = "") {
  const f = fold(q);
  const rows = QINDEX.surahs.map((x, i) => [i + 1, ...x]).filter(([n, ar, en]) =>
    !f || String(n) === f || [ar, en, surahName(n)].some(t => fold(t).includes(f)));
  $("#surahs").innerHTML = rows.map(([n, ar, , count, med]) => `<a class="surah" href="#quran/${n}"><span class="num">${n}</span>
    <span><b>${surahName(n)}</b><small>${T("ayahs", count)} · ${T(med ? "medinan" : "meccan")}</small></span><span class="ar">${ar}</span></a>`).join("") || `<p>${T("nothing")}</p>`;
}
/* "2:255" typed in the search box jumps straight to the ayah */
function ayahRef(q) {
  const m = q.trim().match(/^(\d{1,3})\s*[:.\/\s]\s*(\d{1,3})$/);
  return m && QINDEX.surahs[m[1] - 1]?.[2] >= m[2] && m[2] > 0 ? `quran/${+m[1]}/${+m[2]}` : null;
}

function quranPage(s) {
  const o = qset(), [ar, , count, med] = QINDEX.surahs[s - 1];
  return `<header class="surah-head"><div><div class="crumb"><a href="#quran">${T("quran")}</a> · ${T(med ? "medinan" : "meccan")} · ${T("ayahs", count)}</div>
  <h1>${s}. ${surahName(s)}</h1></div><span class="ar" lang="ar">${ar}</span></header>
  <div class="qbar noprint">
    <select id="qsurah" aria-label="${T("surah")}">${QINDEX.surahs.map((x, i) => `<option value="${i + 1}" ${i + 1 === s ? "selected" : ""}>${i + 1}. ${surahName(i + 1)}</option>`).join("")}</select>
    <select id="qayah" aria-label="${T("goAyah")}">${Array.from({ length: count }, (_, i) => `<option value="${i + 1}">${T("ayahN", i + 1)}</option>`).join("")}</select>
    <select id="qrec" aria-label="${T("reciterPick")}">${RECITERS.map((r, i) => `<option value="${i}" ${i === o.rec ? "selected" : ""}>${r[2][LANG]}</option>`).join("")}</select>
    <details class="panel"><summary class="btn"><i class="i i-tune"></i><span>${T("display")}</span></summary><div>
      <button data-qact="tr" class="sw ${o.tr ? "on" : ""}">${T("translation")}</button>
      <button data-qact="auto" class="sw ${o.auto ? "on" : ""}">${T("autoNext")}</button>
      <button data-qact="plain" class="sw ${o.plain ? "" : "on"}">${T("colours")}</button>
      <div class="line"><span>${T("textSize")}</span><span class="seg"><button data-qact="minus" aria-label="${T("smaller")}">A−</button><button data-qact="plus" aria-label="${T("larger")}">A+</button></span></div>
      <div class="line"><span>${T("rulesShown")}</span><span class="seg"><button data-qact="all-rules">${T("allRules")}</button><button data-qact="key-rules">${T("keyRules")}</button></span></div>
      <div class="legend" id="qlegend"></div></div></details>
    <button data-qact="all" class="primary" data-ico="play">${T("playSurah")}</button>
  </div>
  <p class="help">${T("quranHelp")}</p>
  <div id="quran" class="quran" style="--q:${o.size}px"><p>${T("loading")}</p></div>
  <div class="pager noprint">${s > 1 ? `<a class="btn" href="#quran/${s - 1}">← ${surahName(s - 1)}</a>` : "<span></span>"}${s < 114 ? `<a class="btn primary" href="#quran/${s + 1}">${surahName(s + 1)} →</a>` : "<span></span>"}</div>`;
}
function drawLegend() {
  const off = qset().off;
  $("#qlegend").innerHTML = QFAMILIES.map(([f]) => `<button data-qfam="${f}" aria-pressed="${!off.includes(f)}" class="c-${f} ${off.includes(f) ? "off" : ""}"><span class="dot"></span> ${famName(f)}</button>`).join("");
}

/* ---------- drawing ---------- */
const ruleOf = m => QINDEX.rules[m[0]];
// two lams written as one doubled lam are pronounced, so they must not look silent
const famOf = m => m[2] && ruleOf(m) === "lam_shamsiyya" ? "idghamx" : QRULES[ruleOf(m)][0];

/* where a mark is painted: madd and clear letters only on the letter itself, so the next letter keeps its own colour;
   merging and hiding rules on both letters */
function spots(m, words) {
  const all = [], fam = famOf(m), id = ruleOf(m);
  for (let i = 4; i < m.length; i += 3) all.push(m.slice(i, i + 3));
  if (id === "lam_shamsiyya") return all.slice(0, 1); // the sun letter itself is pronounced
  if (!fam.startsWith("madd") && fam !== "izhar") return all;
  if (id === "madd_badal" || id === "madd_farq") return all.slice(-1);
  const [w, a] = all[0];
  return words[w][0][a] === m[3][0] || all.length > 1 || [...m[3]].length === 1 ? all.slice(0, 1) : []; // [] = only the next ayah's first letter
}
function ayahWords(s, v) {
  const words = QURAN[s].w[v - 1], marks = QURAN[s].m[v - 1], off = new Set(qset().off);
  const at = words.map(w => Array.from(w[0], () => null));
  marks.forEach((m, n) => {
    for (const [w, a, b] of spots(m, words)) for (let c = a; c < b; c++) (at[w][c] ||= []).push(n);
  });
  return words.map(([text], w) => {
    // lam-alif is drawn as one shape in the colour of the lam, so an uncoloured lam borrows the alif's rule
    for (const x of text.matchAll(/ل[\u064b-\u0655\u0670]*(?=[اأإ])/g)) {
      const end = x.index + x[0].length;
      if (at[w][end] && !at[w][x.index]) for (let c = x.index; c < end; c++) at[w][c] = at[w][end];
    }
    let out = "";
    for (let i = 0; i < text.length;) {
      const key = String(at[w][i]);
      let j = i + 1;
      while (j < text.length && String(at[w][j]) === key) j++;
      const part = text.slice(i, j), list = at[w][i];
      if (list) {
        const fam = list.map(n => famOf(marks[n])).find(f => !off.has(f));
        out += `<span class="hit ${fam ? "c-" + fam : ""}" data-m="${list}">${part}</span>`;
      } else out += part;
      i = j;
    }
    return `<span class="w" data-w="${s}:${v}|${w}">${out}</span>`;
  }).join(" ");
}
function drawQuran() {
  const s = qs.s, o = qset(), box = $("#quran");
  const rows = QURAN[s].w.map((_, i) => {
    const v = i + 1;
    return `<div class="ayah" id="a${v}" data-v="${v}"><div class="side"><button class="play" data-qact="ayah" aria-label="${T("playAyah", v)}"></button><small>${s}:${v}</small></div>
      <div class="body"><div class="text" lang="ar" dir="rtl">${ayahWords(s, v)} <span class="end">﴿${v.toLocaleString("ar-EG")}﴾</span></div>
      <p class="trans">${QTR[s][i]}</p></div></div>`;
  });
  const basmala = s === 1 || s === 9 ? "" : `<div class="basmala text" lang="ar" dir="rtl">${ayahWords(1, 1)}</div>`;
  box.innerHTML = basmala + rows.join("") + `<p class="meta">${T("trCredit")}</p>`;
  box.classList.toggle("plain", o.plain); box.classList.toggle("notr", !o.tr);
}
async function quranRoute(h) {
  const [, s, v] = h.split("/").map(Number);
  if (!(s >= 1 && s <= 114)) { qs = null; main.innerHTML = quranList(); drawSurahs(); landed(); return; }
  const me = qs = { s };
  main.innerHTML = quranPage(s); drawLegend();
  try { await loadSurah(s); } catch (e) { if (qs === me && $("#quran")) $("#quran").innerHTML = `<p>${T("loadError")}</p>`; return; }
  if (qs !== me || !$("#quran")) return; // left the page meanwhile
  drawQuran(); loadTimings(s);
  const ayah = v >= 1 && v <= QINDEX.surahs[s - 1][2] ? v : 1;
  remember(ayah);
  if (leftAt()) return landed();
  place = history.state?.k;
  if (ayah > 1) { await document.fonts?.ready; if (qs === me) goAyah(ayah, "instant"); }
}
function remember(v) { qset().last = [qs.s, v]; store.save(); if ($("#qayah")) $("#qayah").value = v; }
/* a long ayah is shown from its first line */
function goAyah(v, behavior = "smooth") { const e = $(`#a${v}`); e?.scrollIntoView({ block: e.offsetHeight > innerHeight * .5 ? "start" : "center", behavior }); }

/* ---------- audio ---------- */
window.QTIME = {}; // raw rows from js/quran/t/, see tools/timings.py
const TIMES = {}; // "recitation/surah" -> { ayah: [[start, end] per word] }
function loadTimings(s) {
  const id = reciter()[1], key = `${id}/${s}`;
  if (!id) return Promise.resolve(null);
  return TIMES[key] ||= loadScript(`${QBASE}t/${key}.js`)
    .then(() => Object.fromEntries(QTIME[key].map((row, i) => [i + 1, Array.from({ length: row.length / 2 }, (_, w) => row[2 * w + 1] > row[2 * w] ? [row[2 * w], row[2 * w + 1]] : undefined)])))
    .catch(() => { delete TIMES[key]; return null; }); // without timings only the word highlight is missing
}
const ayahURL = (s, v) => `https://everyayah.com/data/${reciter()[0]}/${pad3(s)}${pad3(v)}.mp3`;
let qtoken = 0;
/* word: play just that word out of the ayah; next: keep going to the following ayat */
async function playAyah(s, v, { word = null, next = false } = {}) {
  const me = ++qtoken, rec = reciter(), here = qs;
  const all = await Promise.race([loadTimings(s), new Promise(r => setTimeout(r, 1500, null))]);
  if (me !== qtoken || qs !== here || !here) return;
  const segs = all?.[v] || [], basmala = v === 1 && s === 1 && here.s !== 1;
  if (word !== null && !segs[word]) return playWordAlone(`${s}:${v}`, word, QURAN[s].w[v - 1][word][0]);
  const count = QINDEX.surahs[here.s - 1][2];
  const after = basmala ? 1 : v + 1;
  const last = segs.filter(Boolean).at(-1);
  run({
    k: `${s}:${v}`, segs, url: ayahURL(s, v),
    start: word === null ? 0 : Math.max(0, segs[word][0] / 1000 - 0.04),
    // the teaching recitation ends with a long silence for the student: trim it
    end: word !== null ? segs[word][1] / 1000 + 0.06 : rec[1] === 12 && last ? last[1] / 1000 + 0.3 : Infinity,
    ar: word === null ? QURAN[s].w[v - 1].map(w => w[0]).join(" ") : QURAN[s].w[v - 1][word][0],
    ref: `${surahName(s)} ${s}:${v} · ${rec[2][LANG]}`,
    nav: word === null && !basmala ? { prev: v > 1 ? () => playAyah(s, v - 1, { next }) : null, next: v < count ? () => playAyah(s, v + 1, { next }) : null } : null,
    then: next && after <= count ? () => playAyah(here.s, after, { next }) : null,
  });
  const job = cur;
  if (!all) loadTimings(s).then(t => { if (cur === job && t?.[v]) job.segs = t[v]; }); // slow network: highlight as soon as they arrive
  if (word !== null) return;
  $$(".ayah.now").forEach(e => e.classList.remove("now"));
  if (basmala) return;
  $(`#a${v}`)?.classList.add("now");
  goAyah(v); remember(v);
  if (next && v < count) new Audio().src = ayahURL(s, v + 1); // fetch ahead so there is no gap
}
function playWholeSurah() {
  const s = qs.s;
  s === 1 || s === 9 ? playAyah(s, 1, { next: true }) : playAyah(1, 1, { next: true });
}

/* ---------- popup ---------- */
let popFor = null, pinned = false, popTimer = 0;
const COND = ["", "ifStop", "ifJoin", "ifStart"];
const show = c => c === "ٔ" ? "ء" : c;
const NOON_RULES = new Set(["izhar", "idgham_ghunnah", "idgham_no_ghunnah", "iqlab", "ikhfa", "tanween_kasr"]);
function ruleBlock(m) {
  const id = ruleOf(m), [, lesson, ar, text] = QRULES[id], [name, why, how] = text[LANG];
  const L = [...m[3]];
  if (NOON_RULES.has(id) && L[0] !== "ن") L[0] = "ـً"; // the rule comes from the tanween, not from the letter under it
  const fill = t => arabic(t.replace(/\{a\}/g, show(L[0])).replace(/\{b\}/g, show(L[1] || L[0])));
  const extra = m[2] ? QDETAIL[LANG][id]?.[m[2]] : "";
  const sign = QRULES[id][0] === "stop" && id !== "ta_marbuta" || id.startsWith("sakt");
  return `<div class="rule"><div class="tag c-${famOf(m)}"><span class="dot"></span>${name} <span class="ar">${ar}</span></div>
    ${m[1] ? `<span class="cond">${T(COND[m[1]])}</span>` : ""}${sign ? "" : `<span class="pair ar">${L.slice(0, 2).map(show).join(" + ")}</span>`}
    <div><b>${T("why")}</b> ${fill(why)}</div><div><b>${T("how")}</b> ${fill(how)}</div>${extra ? `<div>${arabic(extra)}</div>` : ""}
    <a class="c-hl" href="#l/${lesson}">${T("lessonLink")}</a></div>`;
}
function openPop(wordEl, hit, pin) {
  const [k, wi] = wordEl.dataset.w.split("|"), [s, v] = sv(k), i = +wi, w = QURAN[s].w[v - 1][i], marks = QURAN[s].m[v - 1];
  const seen = new Set();
  const list = hit && !qset().plain ? hit.dataset.m.split(",").map(n => marks[n]).filter(m => { const key = m.slice(0, 4).join(); return !seen.has(key) && seen.add(key); }) : [];
  if (!list.length && !pin) return;
  const pop = $("#pop");
  pop.innerHTML = `<div class="pophead"><span class="ar">${w[0]}</span><span class="meta"><i>${w[1]}</i>${LANG === "en" ? "<br>" + w[2] : ""}</span></div>
    ${list.map(ruleBlock).join("")}
    ${pin ? `<div class="btns"><button data-pop="ctx">${T("playWord")}</button><button data-pop="ayah">${T("playThis")}</button></div>` : `<div class="meta">${T("clickPin")}</div>`}`;
  pop.hidden = false; pop.scrollTop = 0; popFor = hit || wordEl; pinned = pin;
  $$(".hit.sel, .w.sel").forEach(e => e.classList.remove("sel")); popFor.classList.add("sel");
  pop.style.maxHeight = "";
  const box = popFor.getBoundingClientRect(), floor = $("#player").hidden ? 8 : 96;
  const below = innerHeight - floor - box.bottom - 6, above = box.top - 14;
  const under = below >= pop.offsetHeight || below >= above;
  pop.style.maxHeight = Math.min(480, Math.max(160, under ? below : above)) + "px"; // never cover the letter itself
  pop.style.top = scrollY + (under ? box.bottom + 6 : box.top - pop.offsetHeight - 6) + "px";
  pop.style.left = Math.max(8, Math.min(box.left + box.width / 2 - pop.offsetWidth / 2, document.documentElement.clientWidth - pop.offsetWidth - 8)) + "px";
  if (!pin) return;
  $("[data-pop=ctx]", pop).onclick = () => playAyah(s, v, { word: i });
  $("[data-pop=ayah]", pop).onclick = () => playAyah(s, v);
}
function closePop() {
  clearTimeout(popTimer); popFor = null; pinned = false; $("#pop").hidden = true;
  $$(".hit.sel, .w.sel").forEach(e => e.classList.remove("sel"));
}
document.addEventListener("pointerover", e => {
  if (e.pointerType !== "mouse" || pinned || !qs) return;
  const hit = e.target.closest?.("#quran .hit");
  clearTimeout(popTimer);
  if (hit) { if (hit !== popFor) popTimer = setTimeout(() => openPop(hit.closest(".w"), hit, false), 90); }
  else if (popFor && !e.target.closest?.("#pop")) popTimer = setTimeout(closePop, 220);
});

/* ---------- events ---------- */
/* returns true when the click belonged to the Quran section */
function quranClick(t) {
  if (!qs) return false;
  const w = t.closest("#quran .w");
  if (w) { clearTimeout(popTimer); openPop(w, t.closest(".hit"), true); return true; }
  if (!t.closest("#pop")) closePop();
  const b = t.closest("button"), o = qset();
  if (!b) return false;
  if (b.dataset.qfam) {
    const f = b.dataset.qfam;
    o.off = o.off.includes(f) ? o.off.filter(x => x !== f) : [...o.off, f];
    return redraw();
  }
  switch (b.dataset.qact) {
    case "all": playWholeSurah(); return true;
    case "ayah": playAyah(qs.s, +b.closest(".ayah").dataset.v, { next: o.auto }); return true;
    case "auto": o.auto = !o.auto; b.classList.toggle("on", o.auto); store.save(); return true;
    case "tr": o.tr = !o.tr; b.classList.toggle("on", o.tr); $("#quran").classList.toggle("notr", !o.tr); store.save(); return true;
    case "plain": o.plain = !o.plain; b.classList.toggle("on", !o.plain); $("#quran").classList.toggle("plain", o.plain); store.save(); return true;
    case "all-rules": o.off = []; return redraw();
    case "key-rules": o.off = QFAMILIES.filter(f => f[2]).map(f => f[0]); return redraw();
    case "plus": case "minus": o.size = Math.max(24, Math.min(60, o.size + (b.dataset.qact === "plus" ? 4 : -4))); $("#quran").style.setProperty("--q", o.size + "px"); store.save(); return true;
  }
  return false;
}
function redraw() {
  store.save(); drawLegend();
  if (!QURAN[qs.s] || !QTR[qs.s]) return true;
  drawQuran();
  if (cur) $(`#a${sv(cur.k)[1]}`)?.classList.add("now");
  return true;
}
document.addEventListener("input", e => { if (e.target.id === "qfind") drawSurahs(ayahRef(e.target.value) ? "" : e.target.value); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && qs) closePop();
  if (e.target.id !== "qfind" || e.key !== "Enter") return;
  const first = ayahRef(e.target.value) || $("#surahs a")?.getAttribute("href").slice(1);
  if (first) location.hash = first;
});
document.addEventListener("change", e => {
  const v = e.target.value;
  if (e.target.id === "qsurah") location.hash = `quran/${v}`;
  if (e.target.id === "qjuz" && v) location.hash = `quran/${v}`;
  if (e.target.id === "qayah") { goAyah(+v); remember(+v); }
  if (e.target.id === "qrec") {
    qset().rec = +v; store.save(); loadTimings(qs.s);
    // switching reciter while listening restarts the same ayah in the new voice
    if (cur && !audio.paused && cur.nav) { const [s, a] = sv(cur.k); playAyah(s, a, { next: qset().auto }); }
  }
});
