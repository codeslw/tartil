/* Learn Arabic: word list, word pages, grammar lessons, exercises, practice.
   Data comes from js/arabic/ (built by tools/arabic/build.py) and is loaded only when needed.
   Helpers such as $, $$, T, store, arabic, today, GAPS come from app.js; loadScript and fold from quran.js. */
"use strict";
const ALI = ["en", "ru", "uz"].indexOf(LANG);
const tx = a => typeof a === "string" ? a : a[ALI] || a[0];
const A = (key, n) => tx(AT[key]).replace("{n}", typeof n === "number" ? n.toLocaleString(LANG) : n);
const ABASE = "js/arabic/";
const asay = s => String(s).replace(/[\[\]]/g, "").replace(/\s*\([^)]*\)/g, "").replace(/ـ/g, "").trim();
const mark = s => String(s).replace(/\[/g, '<mark>').replace(/\]/g, "</mark>");
const hasAr = s => typeof s === "string" && /[\u0621-\u064a]/.test(s);
/* Arabic text that speaks when tapped */
const arb = (s, cls = "") => `<button class="say ar ${cls}" lang="ar" data-say="${asay(s)}" title="${A("say")}">${mark(s)}</button>`;
const bareAr = s => asay(s).replace(/[\u064b-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/[^\u0621-\u064a\s]/g, "").replace(/\s+/g, " ").trim();
const vkey = s => s.replace(/[\u0652\u0640\u0670]/g, "").replace(/ٱ/g, "ا");

/* ---------- speech ---------- */
let arVoice = null;
const findVoice = () => { const all = window.speechSynthesis?.getVoices() || []; arVoice = all.find(v => /^ar[-_](SA|001)/i.test(v.lang)) || all.find(v => /^ar/i.test(v.lang)) || null; };
findVoice(); window.speechSynthesis?.addEventListener?.("voiceschanged", findVoice);
const clip = new Audio();
function toast(msg) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
  t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 6000);
}
function hush() { window.speechSynthesis?.cancel(); clip.pause(); $$(".say.on, [data-say].on").forEach(e => e.classList.remove("on")); }
function speak(text, el, url) {
  hush(); stopAudio();
  const off = () => el?.classList.remove("on");
  if (url) {
    el?.classList.add("on"); clip.src = url; clip.playbackRate = store.rate; clip.onended = off;
    clip.play().catch(e => { off(); if (e.name !== "AbortError") speak(text, el); });
    return;
  }
  findVoice();
  if (!arVoice) return toast(A("noVoice"));
  const u = new SpeechSynthesisUtterance(text);
  u.voice = arVoice; u.lang = arVoice.lang; u.rate = store.rate * 0.85;
  u.onend = u.onerror = off;
  el?.classList.add("on");
  speechSynthesis.speak(u);
}

/* ---------- data ---------- */
const W = { w: 0, ro: 1, pos: 2, root: 3, topic: 4, pm: 5, en: 6, full: 9 };
const mean = (w, i = ALI) => w[W.en + i] || w[W.en];
let byKey = null, byRoot = null, folded = null;
async function needWords() {
  await loadScript(ABASE + "words.js");
  if (byKey) return;
  byKey = new Map(); byRoot = new Map();
  AWORDS.forEach((w, i) => {
    const k = vkey(w[0]); if (!byKey.has(k)) byKey.set(k, i);
    if (w[3]) { if (!byRoot.has(w[3])) byRoot.set(w[3], []); byRoot.get(w[3]).push(i); }
  });
}
const needDetail = async i => { const c = Math.floor(i / AINDEX.chunk); await loadScript(`${ABASE}w/${c}.js`); return AWD[c][i % AINDEX.chunk]; };
const needLesson = async id => { await loadScript(`${ABASE}g/${id}.js`); return AGR[id]; };
const lessonAt = id => AINDEX.lessons.findIndex(l => l.id === id);
const aset = () => store.ar ||= { done: {}, cards: {} };
const posName = p => p.split("/").map(x => tx(APOS[x] || x)).join(", ");
const topicName = t => ATOPICS[t][ALI + 1];
const showRoot = r => r.replace(/-/g, " ");
/* usage: 1 to 5 bars on a logarithmic scale of occurrences per million words */
const level = pm => pm >= 300 ? 5 : pm >= 80 ? 4 : pm >= 25 ? 3 : pm >= 8 ? 2 : 1;
const bars = pm => `<span class="use" title="${A("perM", pm)}" aria-label="${A("usage")} ${level(pm)}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= level(pm) ? "on" : ""}"></i>`).join("")}</span>`;

/* ---------- review cards ---------- */
function acard(id, ok) {
  const s = aset(), c = s.cards[id] || { box: 0 };
  c.box = ok ? Math.min(c.box + 1, GAPS.length - 1) : 0;
  c.due = today() + GAPS[c.box]; s.cards[id] = c;
  if (!store.days.includes(today())) store.days.push(today());
  store.save();
}
const adue = () => Object.entries(aset().cards).filter(([, c]) => c.due <= today()).map(([id]) => id);

/* ---------- pages ---------- */
function arabicHome() {
  const s = aset(), n = AINDEX.lessons.filter(l => s.done[l.id]).length, next = AINDEX.lessons.find(l => !s.done[l.id]) || AINDEX.lessons[0];
  return `<h1>${A("title")}</h1><p class="under">${A("intro")}</p>
  <div class="tracks two">${trackCard("a", A(n ? "cont" : "start"), tx(next.t), arabic(tx(next.s)), null, `arabic/g/${next.id}`, T("openMin", next.min).replace(" →", ""))}
    <div class="track plain"><small>${T("progress")}</small><div class="stat">${n}<small>${T("ofLessons", AINDEX.lessons.length)}</small></div><span class="bar"><span style="width:${100 * n / AINDEX.lessons.length}%"></span></span>
      <span class="sum">${A("learned", Object.keys(s.cards).filter(k => k.startsWith("w:")).length)} · <a class="c-hl" href="#arabic/practice">${A("reviewDue", adue().length)}</a></span></div></div>
  <div class="tools-grid three">${[["arabic/words", "words", A("words"), A("wordsText", AINDEX.n)], ["arabic/grammar", "grammar", A("grammar"), A("grammarText", AINDEX.lessons.length)], ["arabic/practice", "quiz", A("practice"), A("practiceText")]].map(toolCard).join("")}</div>
  <h2>${A("topics")}</h2>${topicGrid()}
  <h2>${A("grammar")}</h2>${unitGrid()}
  <p class="credits">${A("credits")}</p>`;
}
const topicGrid = () => `<div class="topics">${Object.keys(ATOPICS).filter(t => AINDEX.topics[t]).map(t => `<a href="#arabic/words/${t}"><span><b>${topicName(t)}</b><small>${A("count", AINDEX.topics[t])}</small></span><span class="ar" lang="ar">${ATOPICS[t][0]}</span></a>`).join("")}</div>`;
const lessonLink = l => `<a href="#arabic/g/${l.id}" class="${aset().done[l.id] ? "done" : ""}"><span>${lessonAt(l.id) + 1}. ${tx(l.t)}</span></a>`;
const unitGrid = () => `<div class="grid">${Object.entries(AUNITS).map(([u, name], i) => { const ls = AINDEX.lessons.filter(l => l.u === u); return `<div class="card modcard"><h4><span>${i + 1}. ${tx(name)}</span><small>${ls.filter(l => aset().done[l.id]).length}/${ls.length}</small></h4>${ls.map(lessonLink).join("")}</div>`; }).join("")}</div>`;
const arabicToc = () => navLinks([["arabic/words", "words", A("words")], ["arabic/grammar", "grammar", A("grammar")], ["arabic/practice", "quiz", A("practice"), adue().length ? `<span class="pill">${adue().length}</span>` : ""]]) + `<h4>${T("lessonsH")}</h4>` +
  navGroups(Object.entries(AUNITS).map(([u, name]) => [u, tx(name), AINDEX.lessons.filter(l => l.u === u).map(l => ["#arabic/g/" + l.id, `${lessonAt(l.id) + 1}. ${tx(l.t)}`, aset().done[l.id]])]));
const crumb = (...x) => `<div class="crumb">${[["arabic", A("title")], ...x].map(([h, t]) => h ? `<a href="#${h}">${t}</a>` : t).join(" · ")}</div>`;

/* ---------- word list ---------- */
let list = { topic: "", pos: "", sort: "use", q: "", shown: 60 };
function wordsPage(topic) {
  if (list.topic !== topic) list = { ...list, topic, q: "", shown: 60 };
  return `${crumb(topic ? ["arabic/words", A("words")] : ["", A("words")])}<h1>${topic ? `${topicName(topic)} <span class="ar" lang="ar">${ATOPICS[topic][0]}</span>` : A("words")}</h1>
  ${topic ? "" : `<p>${A("wordsText", AINDEX.n)}</p>`}
  <div class="filters words"><label class="field"><i class="i i-search"></i><input type="search" id="aq" placeholder="${A("find")}" aria-label="${A("find")}" value="${list.q.replace(/"/g, "&quot;")}" autocomplete="off"></label>
    <select id="atopic" aria-label="${A("topics")}"><option value="">${A("allTopics")}</option>${Object.keys(ATOPICS).filter(t => AINDEX.topics[t]).map(t => `<option value="${t}" ${t === topic ? "selected" : ""}>${topicName(t)} (${AINDEX.topics[t]})</option>`).join("")}</select>
    <select id="apos" aria-label="${A("allKinds")}"><option value="">${A("allKinds")}</option>${Object.keys(APOS).map(p => `<option value="${p}" ${p === list.pos ? "selected" : ""}>${tx(APOS[p])}</option>`).join("")}</select>
    <select id="asort" aria-label="${A("usage")}"><option value="use">${A("byUse")}</option><option value="root" ${list.sort === "root" ? "selected" : ""}>${A("byRoot")}</option></select>
    ${topic ? `<button class="primary" data-aact="quiz" data-quiz="t:${topic}">${A("quizTopic")}</button>` : ""}</div>
  <p class="meta left" id="acount" aria-live="polite"></p><div id="alist"></div>`;
}
const wordRow = i => { const w = AWORDS[i]; return `<div class="wrow"><button class="play" data-say="${asay(w[0])}" aria-label="${A("say")}"></button><a href="#arabic/w/${i + 1}"><span class="ar">${w[0]}</span><span class="m">${mean(w)}<small>${posName(w[2])}${w[3] ? ` · <span class="ar">${showRoot(w[3])}</span>` : ""}</small></span>${bars(w[5])}</a></div>`; };
function filterWords() {
  const q = list.q.trim(), arq = hasAr(q) ? bareAr(q) : "", f = fold(q);
  const rootQ = arq && /^[\u0621-\u064a]([\s-][\u0621-\u064a]){1,3}$/.test(q.replace(/[أإآ]/g, "ء")) ? q.replace(/[أإآ]/g, "ء").split(/[\s-]+/).join("-") : "";
  folded ||= AWORDS.map(w => [bareAr(w[0]), fold([w[6], w[7], w[8], w[1]].join("|"))]);
  let out = [];
  AWORDS.forEach((w, i) => {
    if (list.topic && w[4] !== list.topic || list.pos && !w[2].split("/").includes(list.pos)) return;
    let rank = 0;
    if (rootQ) { if (w[3] !== rootQ) return; }
    else if (arq) { const b = folded[i][0], a = arq.replace(/^ال(?=..)/, ""); if (b === arq || b === a) rank = 2; else if (b.startsWith(a)) rank = 1; else if (!b.includes(a)) return; }
    else if (f) { const t = folded[i][1]; if (!t.includes(f)) return; const m = fold(mean(w)); rank = m === f ? 3 : m.startsWith(f) ? 2 : m.includes(f) ? 1 : 0; }
    out.push([i, rank]);
  });
  if (q) out.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  return out.map(x => x[0]);
}
/* the same search for the global search box, over all words */
function findWords(q) { const keep = list; list = { topic: "", pos: "", q }; try { return filterWords(); } finally { list = keep; } }
function drawWords() {
  const hits = filterWords(), box = $("#alist");
  $("#acount").textContent = A("count", hits.length);
  let html = "", total = hits.length;
  if (list.sort === "root") {
    const g = new Map(); hits.forEach(i => { const r = AWORDS[i][3]; if (!g.has(r)) g.set(r, []); g.get(r).push(i); });
    const roots = [...g].filter(([r]) => r); if (g.has("")) roots.push(["", g.get("")]);
    total = roots.length;
    html = roots.slice(0, list.shown).map(([r, a]) => `<section class="rootbox"><h3>${r ? `<a href="#arabic/r/${r}" class="ar">${showRoot(r)}</a>` : A("noRoot")} <small>${A("count", a.length)}</small></h3>${a.slice(0, r ? 99 : 100).map(wordRow).join("")}</section>`).join("");
  } else html = hits.slice(0, list.shown).map(wordRow).join("");
  box.innerHTML = html + (total > list.shown ? `<button class="more" data-aact="more">${A("more")}</button>` : "") || `<p>${T("nothing")}</p>`;
}

/* ---------- one word ---------- */
const chips = (label, list) => list?.length ? `<div class="fchip"><small>${label}</small>${list.map(x => arb(x)).join("")}</div>` : "";
const esen = (s, own) => `<div class="sen"><div>${arb(s[0], "big2")}</div>${s[1].map((t, i) => t ? `<p class="${i === ALI ? "me" : ""}" lang="${["en", "ru", "uz"][i]}">${t}</p>` : "").join("")}${!own && !s[1][ALI] ? `<p class="meta left">${A("enOnly")}</p>` : ""}</div>`;
function formsHTML(w, d) {
  const k = d.k || {}, F = AF;
  if (w[2].includes("verb") && !w[2].includes("adv")) return `<div class="fchips">${chips(tx(F.past), [w[0]])}${chips(tx(F.pres), k.pres)}${chips(tx(F.imp), k.imp)}${chips(tx(F.vn), k.vn)}${chips(tx(F.ap), k.ap)}${chips(tx(F.pp), k.pp)}</div>`;
  return `<div class="fchips">${["sing", "coll", "du", "pl", "m", "f", "fpl", "el"].map(x => chips(tx(F[x]), k[x])).join("")}</div>`;
}
const cellAr = x => x ? x.split("/").map(y => arb(y)).join(" ") : "–";
function conjHTML(c) {
  const cols = ["pa", "pr", "su", "ju", "im"].filter(x => c[x]), pas = ["ppa", "ppr"].filter(x => c[x]);
  return `<div class="scroll"><table class="forms"><tr><th>${tx(AF.person)}</th>${[...cols, ...pas].map(x => `<th>${tx(AF[x])}</th>`).join("")}</tr>${APERSONS.map((p, i) => `<tr><td><span class="ar">${p.replace(/ \((.)\)/, " <small>$1</small>")}</span></td>${[...cols, ...pas].map(x => `<td>${cellAr(c[x][i])}</td>`).join("")}</tr>`).join("")}</table></div>`;
}
function declHTML(n) {
  const names = { sg: ["sg"], sgf: ["sg", "f"], usg: ["sing"], du: ["du"], duf: ["du", "f"], udu: ["du"], pl: ["pl"], plf: ["pl", "f"] };
  return Object.keys(names).filter(x => n[x]).map(x => `<h4>${names[x].map(y => tx(AF[y])).join(", ")}</h4><div class="scroll"><table class="forms"><tr><th></th>${["ind", "def", "con"].map(s => `<th>${tx(AF[s])}</th>`).join("")}</tr>${["nom", "acc", "gen"].map((c, i) => `<tr><td>${tx(AF[c])}</td>${[0, 1, 2].map(s => `<td>${cellAr(n[x][i * 3 + s])}</td>`).join("")}</tr>`).join("")}</table></div>`).join("");
}
async function wordPage(n) {
  const i = n - 1, w = AWORDS[i], d = await needDetail(i), fam = (byRoot.get(w[3]) || []).filter(x => x !== i);
  const used = AINDEX.lessons.filter(l => l.v.some(v => vkey(v) === vkey(w[0])));
  const link = s => { const j = byKey.get(vkey(s)); return j === undefined ? `<span class="ar">${s}</span>` : `<a class="c-hl ar" href="#arabic/w/${j + 1}">${s}</a>`; };
  return `${crumb(["arabic/words", A("words")], [`arabic/words/${w[4]}`, topicName(w[4])])}
  <div class="whead"><div class="wbig ar" lang="ar">${w[0]}</div><div><div class="translit">${w[1]}</div><p>${posName(w[2])}${d.g ? ", " + tx(AF[d.g]) : ""}${d.k?.form ? " · " + tx(AF.form).replace("{n}", d.k.form) : ""}</p>
    <div class="btns left"><button class="primary" data-say="${asay(w[0])}" ${d.a ? `data-url="${d.a}"` : ""} data-ico="play">${A("say")}</button>${[0.6, 0.8, 1].map(r => `<button data-arate="${r}" class="${store.rate === r ? "on" : ""}">${r}×</button>`).join("")}</div>${d.a ? `<small class="mut">${A("human")}, Wikimedia Commons</small>` : ""}</div></div>
  <div class="facts"><div class="card"><h4>${A("usage")}</h4>${bars(w[5])}<p>${A("perM", w[5])}<br>${A("rank", n)}</p></div>
    <div class="card"><h4>${A("root")}</h4>${w[3] ? `<a class="ar rootlink" href="#arabic/r/${w[3]}">${showRoot(w[3])}</a><p>${A("count", fam.length + 1)}</p>` : `<p>${A("noRoot")}</p>`}</div></div>
  <h2>${A("meaning")}</h2><div class="card langs3">${["English", "Русский", "Oʻzbekcha"].map((l, j) => `<div class="${j === ALI ? "me" : ""}"><small>${l}</small>${w[W.en + j]}</div>`).join("")}</div>
  ${d.d ? `<h2>${A("definition")}</h2><p class="def">${arabic(tx(d.d))}</p>${d.t ? `<p class="mut">${arabic(tx(d.t))}</p>` : ""}` : ""}
  ${d.k || d.c || d.n ? `<h2>${A("forms")}</h2>${formsHTML(w, d)}` : ""}
  ${d.c && Object.keys(d.c).length ? `<details class="fold"><summary>${A("conj")}</summary>${conjHTML(d.c)}</details>` : ""}
  ${d.n && Object.keys(d.n).length ? `<details class="fold"><summary>${A("decl")}</summary>${declHTML(d.n)}</details>` : ""}
  ${d.s ? `<h2>${A("examples")}</h2>${d.s.map(s => esen(s, w[W.full])).join("")}` : ""}
  ${w[W.full] ? "" : `<p class="mut">${A("pending")}</p>`}
  ${d.syn || d.ant ? `<p>${d.syn ? `<b>${A("syn")}:</b> ${d.syn.map(link).join("، ")}` : ""} ${d.ant ? `<b>${A("ant")}:</b> ${d.ant.map(link).join("، ")}` : ""}</p>` : ""}
  ${fam.length ? `<h2>${A("family")} <span class="ar">${showRoot(w[3])}</span></h2>${fam.slice(0, 12).map(wordRow).join("")}${fam.length > 12 ? `<a class="btn more" href="#arabic/r/${w[3]}">${A("more")}</a>` : ""}` : ""}
  ${used.length ? `<h2>${A("inLessons")}</h2><div class="card modcard">${used.map(lessonLink).join("")}</div>` : ""}
  <div class="pager">${n > 1 ? `<a class="btn" href="#arabic/w/${n - 1}">← <span class="ar">${AWORDS[i - 1][0]}</span></a>` : "<span></span>"}${n < AWORDS.length ? `<a class="btn" href="#arabic/w/${n + 1}"><span class="ar">${AWORDS[i + 1][0]}</span> →</a>` : ""}</div>`;
}
const rootPage = r => `${crumb(["arabic/words", A("words")])}<h1>${A("root")} <span class="ar">${showRoot(r)}</span></h1>${figRoot(r, byRoot.get(r).slice(0, 8).map(i => [AWORDS[i][0], AWORDS[i].slice(6, 9)]))}<h2>${A("count", byRoot.get(r).length)}</h2>${byRoot.get(r).map(wordRow).join("")}`;

/* ---------- figures: static pictures drawn from lesson data ---------- */
const short = (s, n) => { s = s.replace(/<[^>]*>/g, ""); return s.length > n ? s.slice(0, n - 1).replace(/[\s,;(]+$/, "") + "…" : s; };
const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label || ""}">${body}</svg>`;
const sAr = (x, y, s, size = 22, cls = "") => `<text x="${x}" y="${y}" class="far ${cls}" font-size="${size}">${asay(s)}</text>`;
const sTx = (x, y, s, n = 26) => `<text x="${x}" y="${y}" class="ftx">${short(tx(s), n)}</text>`;
const sTx2 = (x, y, s, n) => { // up to two lines
  const [l1, ...rest] = short(tx(s), n * 2).split(" ").reduce((a, w) => { const i = a.length - 1; (a[i] + " " + w).trim().length > n && a[i] ? a.push(w) : a[i] = (a[i] + " " + w).trim(); return a; }, [""]);
  return `<text x="${x}" y="${y}" class="ftx">${l1}</text>` + (rest.length ? `<text x="${x}" y="${y + 17}" class="ftx">${short(rest.join(" "), n + 2)}</text>` : "");
};
function figRoot(r, w) {
  const n = w.length, X = 380, Y = 190;
  const at = w.map((_, i) => { const a = -Math.PI / 2 + (i + (n % 2 ? 0 : .5)) * 2 * Math.PI / n; return [X + 275 * Math.cos(a), Y + 138 * Math.sin(a)]; });
  return `<figure class="fig">${svg(760, 380, at.map(([x, y]) => `<line x1="${X}" y1="${Y}" x2="${x}" y2="${y}" class="fl"/>`).join("") + `<circle cx="${X}" cy="${Y}" r="50" class="fc"/>${sAr(X, Y + 9, showRoot(r), 27, "inv")}` +
    w.map(([a, t], i) => `<rect x="${at[i][0] - 95}" y="${at[i][1] - 40}" width="190" height="82" rx="12" class="fb"/>${sAr(at[i][0], at[i][1] - 9, a, 23)}${sTx2(at[i][0], at[i][1] + 14, t, 25)}`).join(""), showRoot(r))}</figure>`;
}
const PLACES = { // box position is fixed; the ball moves
  on: [60, 33], above: [60, 14], under: [60, 113], in: [60, 72], infront: [44, 88], behind: [80, 50], beside: [103, 82], between: [60, 82], around: [60, 72], from: [98, 40], to: [98, 40],
};
function figPlace([p, a, t]) {
  const [x, y] = PLACES[p], box = (x, w = 44) => `<rect x="${x}" y="50" width="${w}" height="44" rx="5" class="fb2"/>`, ball = `<circle cx="${x}" cy="${y}" r="9" class="ball"/>`;
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="farrow" marker-end="url(#ah)"/>`;
  const pic = p === "in" ? `<path d="M36 54 V94 H84 V54" class="fb2 open"/>${ball}` : p === "behind" ? ball + box(38) : p === "between" ? box(6, 34) + box(80, 34) + ball
    : p === "around" ? box(44, 32) + `<ellipse cx="60" cy="72" rx="46" ry="34" class="fring"/><circle cx="106" cy="72" r="8" class="ball"/>`
    : p === "from" ? box(12) + `<circle cx="104" cy="72" r="9" class="ball"/>` + arrow(60, 72, 88, 72) : p === "to" ? box(64) + `<circle cx="14" cy="72" r="9" class="ball"/>` + arrow(26, 72, 58, 72)
    : (p === "beside" ? box(26) : box(38)) + ball;
  return `<div class="pl"><svg viewBox="0 0 120 128" aria-hidden="true"><defs><marker id="ah" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--acc)"/></marker></defs>${p === "under" ? "" : '<line x1="4" y1="97" x2="116" y2="97" class="fl"/>'}${pic}</svg>${arb(a)}<small>${tx(t)}</small></div>`;
}
function figClock([time, a, t]) {
  const [h, m] = time.split(":").map(Number), hand = (deg, len, w) => `<line x1="60" y1="60" x2="${60 + len * Math.sin(deg * Math.PI / 180)}" y2="${60 - len * Math.cos(deg * Math.PI / 180)}" stroke-width="${w}" class="fh"/>`;
  return `<div class="pl"><svg viewBox="0 0 120 120" role="img" aria-label="${time}"><circle cx="60" cy="60" r="54" class="fb2"/>${Array.from({ length: 12 }, (_, i) => { const r = (i + 1) * Math.PI / 6; return `<text x="${60 + 43 * Math.sin(r)}" y="${64 - 43 * Math.cos(r)}" class="ftx" font-size="11">${i + 1}</text>`; }).join("")}${hand(h * 30 + m / 2, 25, 5)}${hand(m * 6, 36, 3)}<circle cx="60" cy="60" r="4" fill="var(--ink)"/></svg>${arb(a)}<small>${tx(t)}</small></div>`;
}
function figure(s) {
  const cap = s.c ? `<figcaption>${tx(s.c)}</figcaption>` : "";
  switch (s.f) {
    case "sent": return `<figure class="fig"><div class="sent">${s.w.map(([a, t, c]) => `<div class="role r-${c}">${arb(a)}<small>${arabic(tx(t))}</small></div>`).join("")}</div>${cap}</figure>`;
    case "root": return figRoot(s.r, s.w);
    case "time": { const n = s.w.length, X = { past: 0, now: 1, future: 2 }, cols = [[], [], []]; s.w.forEach(w => cols[X[w[0]]].push(w));
      return `<figure class="fig"><div class="tline">${["past", "now", "future"].map((k, i) => `<div><b>${A(k)}</b><span class="dotc"></span>${cols[i].map(w => `<div>${arb(w[1])}<small>${arabic(tx(w[2]))}</small></div>`).join("")}</div>`).join("")}</div>${cap}</figure>`; }
    case "flow": return `<figure class="fig"><div class="flow">${s.w.slice(0, -1).map(([q, a]) => `<div class="fq">${arabic(tx(q))}</div><div class="fa"><b>${A("ifYes")} →</b> ${arabic(tx(a))}</div><div class="fno">${A("ifNo")}</div>`).join("")}<div class="fa end">${arabic(tx(s.w.at(-1)))}</div></div>${cap}</figure>`;
    case "tree": return `<figure class="fig"><div class="tree"><div class="troot">${arabic(tx(s.r))}</div><div class="tb">${s.w.map(([t, l]) => `<div><b>${arabic(tx(t))}</b>${l.map(x => Array.isArray(x) ? `<div>${arabic(tx(x))}</div>` : arb(x)).join("")}</div>`).join("")}</div></div>${cap}</figure>`;
    case "place": return `<figure class="fig"><div class="pls">${s.w.map(figPlace).join("")}</div>${cap}</figure>`;
    case "clock": return `<figure class="fig"><div class="pls">${s.w.map(figClock).join("")}</div>${cap}</figure>`;
    case "pics": return `<figure class="fig"><div class="pls">${s.w.map(([e, a, t]) => `<div class="pl"><span class="emo" aria-hidden="true">${e}</span>${arb(a)}<small>${tx(t)}</small></div>`).join("")}</div>${cap}</figure>`;
  }
  return "";
}

/* ---------- lessons ---------- */
const cell = c => Array.isArray(c) ? arabic(tx(c)) : hasAr(c) ? arb(c) : c;
function section(s) {
  const h = s.h ? `<h2>${arabic(tx(s.h))}</h2>` : "";
  if (s.k === "p") return `${h}<div class="text">${arabic(tx(s.x))}</div>`;
  if (s.k === "ex") return `${h}<div class="exs">${s.i.map(([a, t, n]) => `<div class="sen"><div>${arb(a, "big2")}</div><p>${arabic(tx(t))}</p>${n ? `<p class="mut">${arabic(tx(n))}</p>` : ""}</div>`).join("")}</div>`;
  if (s.k === "table") return `${h}<div class="scroll"><table class="forms"><tr>${s.head.map(c => `<th>${cell(c)}</th>`).join("")}</tr>${s.rows.map(r => `<tr>${r.map(c => `<td>${cell(c)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  if (s.k === "fig") return h + figure(s);
  if (s.k === "deep") return `<details class="fold deep" open><summary>${A("deep")}${s.h ? ": " + arabic(tx(s.h)) : ""}</summary><div class="text">${arabic(tx(s.x))}</div></details>`;
  return `<div class="box ${s.k}"><b>${s.h ? arabic(tx(s.h)) : A(s.k)}</b><div class="text">${arabic(tx(s.x))}</div></div>`;
}
function grammarPage() { return `${crumb(["", A("grammar")])}<h1>${A("grammar")}</h1><p>${A("grammarText", AINDEX.lessons.length)}</p>${unitGrid()}`; }
async function grammarLesson(id) {
  const d = await needLesson(id), i = lessonAt(id), L = AINDEX.lessons, prev = L[i - 1], next = L[i + 1], done = aset().done[id];
  const vocab = d.vocab.map(v => byKey.get(vkey(v))).filter(x => x !== undefined);
  return `${crumb(["arabic/grammar", A("grammar")], ["", tx(AUNITS[d.unit])])}<h1>${tx(d.t)}</h1><div class="title-ar ar">${d.ar}</div><p class="meta left">${A("lesson", i + 1)} · ${T("min", d.min)}</p>
  <div class="lead">${arabic(tx(d.sum))}</div>${d.sec.map(section).join("")}
  <h2>${A("vocab")}</h2><div class="vocab">${vocab.map(wordRow).join("")}</div>
  <h2>${A("exercises")}</h2><div class="quiz" id="aquiz"></div>
  <div class="pager">${prev ? `<a class="btn" href="#arabic/g/${prev.id}">← ${tx(prev.t)}</a>` : "<span></span>"}<button data-aact="done" data-id="${id}" class="${done ? "on" : ""}">${T(done ? "learned" : "markLearned")}</button>${next ? `<a class="btn primary" href="#arabic/g/${next.id}">${tx(next.t)} →</a>` : "<span></span>"}</div>`;
}

/* ---------- exercises ---------- */
const AKEYS = ["ض ص ث ق ف غ ع ه خ ح ج د", "ش س ي ب ل ا ت ن م ك ط ذ", "ئ ء ؤ ر ى ة و ز ظ أ إ آ"];
/* runs a list of exercises in box; each is { id, ...exercise } */
function exercises(box, qs, onEnd) {
  let i = 0, score = 0, max = 0;
  const show = () => {
    if (i >= qs.length) {
      const pct = max ? Math.round(100 * score / max) : 100;
      box.innerHTML = `<div class="card done-card"><div class="stat">${score}/${max}</div><p>${T(pct >= 80 ? "great" : "keepGoing")}</p><button class="primary">${T("tryAgain")}</button></div>`;
      $("button", box).onclick = () => { i = score = max = 0; show(); };
      return onEnd?.(pct);
    }
    const q = qs[i], opt = c => Array.isArray(c) ? arabic(tx(c)) : hasAr(c) ? `<span class="ar">${mark(c)}</span>` : c;
    box.innerHTML = `<div class="card"><div class="bar"><span style="width:${100 * i / qs.length}%"></span></div><p class="ask"><small>${i + 1} / ${qs.length}</small>${arabic(tx(q.q))}</p>${q.big ? `<div class="wbig ar" lang="ar">${q.big}</div>` : ""}${q.say ? `<div class="btns"><button data-say="${asay(q.say)}" data-ico="play">${A("say")}</button></div>` : ""}<div class="body"></div><div class="fb" aria-live="polite"></div></div>`;
    const body = $(".body", box), fb = $(".fb", box); let over = false;
    const end = (ok, right) => {
      if (over) return; over = true; max++; score += ok; if (q.id) acard(q.id, ok);
      fb.className = "fb " + (ok ? "ok" : "no");
      fb.innerHTML = `<p><b>${T(ok ? "correct" : "wrong")}</b> ${right && !ok ? `<b>${A("answer")}:</b> ${arb(right)} ` : ""}${q.w ? arabic(tx(q.w)) : ""}</p><button class="primary">${T("next")}</button>`;
      const b = $("button.primary", fb); b.onclick = () => { i++; show(); }; b.focus({ preventScroll: true });
    };
    if (q.k === "mc") {
      const order = shuffle(q.o.map((_, j) => j));
      body.innerHTML = `<div class="opts">${order.map(j => `<button data-o="${j}">${opt(q.o[j])}</button>`).join("")}</div>`;
      $$("[data-o]", body).forEach(b => b.onclick = () => { if (over) return; const ok = +b.dataset.o === q.a; $(`[data-o="${q.a}"]`, body).classList.add("right"); if (!ok) b.classList.add("wrong"); end(ok); });
    } else if (q.k === "type") {
      body.innerHTML = `<form class="row"><input class="ar grow" dir="rtl" lang="ar" placeholder="…" aria-label="${A("typeHere")}" autocomplete="off" spellcheck="false"><button class="primary">${A("check")}</button></form><p class="mut">${A("typeHere")}</p><details class="kbd" ${matchMedia("(pointer: fine)").matches ? "open" : ""}><summary>${A("keys")}</summary>${AKEYS.map(r => `<div>${r.split(" ").map(c => `<button type="button" data-key="${c}">${c}</button>`).join("")}</div>`).join("")}<div><button type="button" data-key=" ">␣</button><button type="button" data-key="back">⌫</button></div></details>`;
      const inp = $("input", body);
      $$("[data-key]", body).forEach(b => b.onclick = () => { inp.value = b.dataset.key === "back" ? inp.value.slice(0, -1) : inp.value + b.dataset.key; });
      $("form", body).onsubmit = e => { e.preventDefault(); if (inp.value.trim()) { inp.disabled = true; end(q.a.some(a => bareAr(a) === bareAr(inp.value)), q.a[0]); } };
      if (matchMedia("(pointer: fine)").matches) inp.focus({ preventScroll: true });
    } else if (q.k === "order") {
      const words = q.a.split(" "); let pick = [], mix = shuffle(words.map((_, j) => j)); if (words.length > 1 && mix.every((x, j) => x === j)) mix.reverse();
      const draw = () => {
        body.innerHTML = `<p class="mut">${A("tapOrder")}</p><div class="slots ar" dir="rtl">${pick.map(j => `<button data-un="${j}">${words[j]}</button>`).join("")}</div><div class="slots pool ar" dir="rtl">${mix.filter(j => !pick.includes(j)).map(j => `<button data-in="${j}">${words[j]}</button>`).join("")}</div>`;
        $$("[data-in]", body).forEach(b => b.onclick = () => { if (over) return; pick.push(+b.dataset.in); draw(); if (pick.length === words.length) end(pick.map(j => words[j]).join(" ") === q.a, q.a); });
        $$("[data-un]", body).forEach(b => b.onclick = () => { if (over) return; pick = pick.filter(j => j !== +b.dataset.un); draw(); });
      };
      draw();
    } else if (q.k === "match") {
      const L = shuffle(q.p.map((_, j) => j)), R = shuffle(q.p.map((_, j) => j)); let sel = null, left = q.p.length, bad = 0;
      body.innerHTML = `<p class="mut">${A("tapPairs")}</p><div class="pairs"><div>${L.map(j => `<button data-s="0" data-j="${j}">${opt(q.p[j][0])}</button>`).join("")}</div><div>${R.map(j => `<button data-s="1" data-j="${j}">${opt(q.p[j][1])}</button>`).join("")}</div></div>`;
      $$("[data-j]", body).forEach(b => b.onclick = () => {
        if (over || b.disabled) return;
        if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove("on"); sel = b; b.classList.add("on"); return; }
        const ok = sel.dataset.j === b.dataset.j, pair = [sel, b]; sel.classList.remove("on"); sel = null;
        pair.forEach(x => { if (ok) { x.classList.add("right"); x.disabled = true; } else { x.classList.add("wrong"); setTimeout(() => x.classList.remove("wrong"), 600); } });
        if (ok) { if (!--left) end(bad <= 1); } else bad++;
      });
    } else if (q.k === "fix") {
      body.innerHTML = `<div class="slots ar" dir="rtl">${q.s.split(" ").map((x, j) => `<button data-o="${j}">${x}</button>`).join("")}</div>`;
      $$("[data-o]", body).forEach(b => b.onclick = () => { if (over) return; const ok = +b.dataset.o === q.a; $(`[data-o="${q.a}"]`, body).classList.add("wrong"); end(ok, q.c); if (ok) $("p", fb).insertAdjacentHTML("beforeend", ` ${arb(q.c)}`); });
    } else { // free speaking or writing task, not scored
      body.innerHTML = `<details class="fold"><summary>${A("model")}</summary>${q.m.map(m => `<div>${arb(m)}</div>`).join("")}</details>`;
      fb.innerHTML = `<button class="primary">${A("did")}</button>`; $("button", fb).onclick = () => { i++; show(); };
    }
    if (q.auto) $("[data-say]", box)?.click();
  };
  show();
}
/* a choice question made from a word; wrong answers come from the same topic */
function wordQuestion(i, kind = Math.random() * 3 | 0) {
  const w = AWORDS[i], same = shuffle(AWORDS.map((_, j) => j).filter(j => j !== i && AWORDS[j][4] === w[4] && AWORDS[j][2] === w[2] && mean(AWORDS[j]) !== mean(w) && AWORDS[j][3] !== w[3]));
  const more = same.length >= 3 ? same : same.concat(shuffle(Array.from({ length: 200 }, (_, j) => j).filter(j => j !== i && mean(AWORDS[j]) !== mean(w))));
  const o = [i, ...more.slice(0, 3)], ar = kind === 1, why = [0, 1, 2].map(l => `${w[0]} (${w[1]}): ${mean(w, l)}`);
  if (kind === 2 && !arVoice) kind = 0;
  return { id: "w:" + vkey(w[0]), k: "mc", q: ar ? [0, 1, 2].map(l => `${AT.howSay[l]} «${mean(w, l)}»`) : kind === 2 ? AT.heard : AT.whatMean, big: kind === 0 ? w[0] : "", say: ar ? "" : w[0], auto: kind === 2,
    o: ar ? o.map(j => AWORDS[j][0]) : o.map(j => [0, 1, 2].map(l => mean(AWORDS[j], l))), a: 0, w: why };
}
function practicePage() {
  const n = adue().length;
  return `${crumb(["", A("practice")])}<h1>${A("practice")}</h1><p>${A("practiceText")}</p>
  <div class="row"><button class="primary" data-aact="quiz" data-quiz="due" ${n ? "" : "disabled"}>${A("reviewDue", n)}</button>${[100, 300, 1000].map(x => `<button data-aact="quiz" data-quiz="n:${x}">${A("quizTop", x)}</button>`).join("")}<button data-aact="quiz" data-quiz="g">${A("quizGrammar")}</button></div>
  <div class="row"><select id="ptopic" aria-label="${A("topics")}"><option value="">${A("topics")}…</option>${Object.keys(ATOPICS).filter(t => AINDEX.topics[t]).map(t => `<option value="${t}">${topicName(t)}</option>`).join("")}</select></div>
  <div class="quiz" id="pbox"><div class="card">${T("chooseSet")}</div></div>`;
}
async function startPractice(set) {
  let box = $("#pbox"), qs = [];
  if (!box) { box = document.createElement("div"); box.id = "pbox"; box.className = "quiz"; $("#alist").before(box); }
  const gq = async id => { const [, l, n] = id.split(":"); try { const q = (await needLesson(l)).q[n]; return q && q.k !== "task" ? { ...q, id } : null; } catch (e) { return null; } };
  const newFirst = a => { const c = aset().cards; return [...shuffle(a.filter(i => !c["w:" + vkey(AWORDS[i][0])])).slice(0, 30), ...shuffle(a)].slice(0, 12); };
  if (set === "due") for (const id of shuffle(adue()).slice(0, 20)) { if (id[0] === "w") { const i = byKey.get(id.slice(2)); if (i !== undefined) qs.push(wordQuestion(i)); } else qs.push(await gq(id)); }
  else if (set === "g") { const L = AINDEX.lessons.filter(l => aset().done[l.id]); for (const l of shuffle(L.length > 3 ? L : AINDEX.lessons.slice(5, 15)).slice(0, 10)) { const d = await needLesson(l.id); const n = shuffle(d.q.map((_, j) => j).filter(j => d.q[j].k !== "task"))[0]; qs.push(await gq(`g:${l.id}:${n}`)); } }
  else { const [k, v] = set.split(":"), pool = k === "t" ? AWORDS.map((_, i) => i).filter(i => AWORDS[i][4] === v) : Array.from({ length: +v }, (_, i) => i); qs = [...new Set(newFirst(pool))].map(i => wordQuestion(i)); }
  qs = qs.filter(Boolean);
  if (qs.length) { exercises(box, qs); box.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
}

/* ---------- router and events ---------- */
async function arabicRoute(h) {
  hush();
  const [, page, arg] = h.split("/"), here = () => location.hash.slice(1) === h;
  main.className = "arabic";
  if (!page) { main.innerHTML = arabicHome(); return; }
  if (page === "grammar") { main.innerHTML = grammarPage(); return; }
  main.innerHTML = `<p>${T("loading")}</p>`;
  try {
    await needWords();
    if (!here()) return;
    if (page === "words") { main.innerHTML = wordsPage(ATOPICS[arg] ? arg : ""); drawWords(); }
    else if (page === "w" && AWORDS[arg - 1]) { const x = await wordPage(+arg); if (here()) main.innerHTML = x; }
    else if (page === "r" && byRoot.has(decodeURIComponent(arg))) main.innerHTML = rootPage(decodeURIComponent(arg));
    else if (page === "g" && lessonAt(arg) >= 0) {
      const x = await grammarLesson(arg); if (!here()) return;
      main.innerHTML = x;
      exercises($("#aquiz"), AGR[arg].q.map((q, n) => ({ ...q, id: q.k === "task" ? "" : `g:${arg}:${n}` })), pct => { if (pct >= 80) setDone(arg, true); });
    } else if (page === "practice") main.innerHTML = practicePage();
    else main.innerHTML = arabicHome();
  } catch (e) { console.error(e); if (here()) main.innerHTML = `<p>${A("loadErr")}</p>`; }
}
function setDone(id, on) {
  if (on) aset().done[id] = 1; else delete aset().done[id];
  store.save(); toc();
  const b = $("[data-aact=done]"); if (b) { b.classList.toggle("on", !!on); b.textContent = T(on ? "learned" : "markLearned"); }
}
/* true when the click belonged to this section */
function arabicClick(t) {
  const s = t.closest("[data-say]");
  if (s) { s.classList.contains("on") ? hush() : speak(s.dataset.say, s, s.dataset.url); return true; }
  const b = t.closest("[data-aact], [data-arate]");
  if (!b) return false;
  if (b.dataset.arate) { setRate(+b.dataset.arate); $$("[data-arate]").forEach(x => x.classList.toggle("on", x === b)); return true; }
  if (b.dataset.aact === "more") { list.shown += 120; drawWords(); }
  if (b.dataset.aact === "quiz") startPractice(b.dataset.quiz);
  if (b.dataset.aact === "done") setDone(b.dataset.id, !aset().done[b.dataset.id]);
  return true;
}
document.addEventListener("input", e => { if (e.target.id === "aq") { list.q = e.target.value; list.shown = 60; clearTimeout(drawWords.t); drawWords.t = setTimeout(() => $("#alist") && drawWords(), 120); } });
document.addEventListener("change", e => {
  const { id, value } = e.target;
  if (id === "atopic") { const q = list.q; list = { ...list, topic: value, q, shown: 60 }; location.hash = "arabic/words" + (value ? "/" + value : ""); }
  if (id === "apos") { list.pos = value; list.shown = 60; drawWords(); }
  if (id === "asort") { list.sort = value; list.shown = 60; drawWords(); }
  if (id === "ptopic" && value) startPractice("t:" + value);
});
