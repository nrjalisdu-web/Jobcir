"use strict";
/* চাকরির খবর BD — ফ্রন্টএন্ড
   ডেটা আসে /api/jobs থেকে (অফিসিয়াল সোর্স)। কোনো ভুয়া সার্কুলার এখানে নেই;
   API না পেলে শুধু অফিসিয়াল পোর্টাল শর্টকাট দেখানো হয়। */

const $ = (s) => document.querySelector(s);
const BN = "০১২৩৪৫৬৭৮৯";
const bn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BN_MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
function bnDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return `${bn(d)} ${BN_MONTHS[m - 1]} ${bn(y)}`;
}
// আজকের তারিখ (Asia/Dhaka)
function todayDhaka() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  return parts; // YYYY-MM-DD
}
function daysUntil(iso) {
  if (!iso) return null;
  const a = new Date(todayDhaka() + "T00:00:00Z"), b = new Date(iso + "T00:00:00Z");
  return Math.round((b - a) / 86400000);
}
const isLive = (j) => j.deadline && daysUntil(j.deadline) >= 0;
const isExpired = (j) => j.deadline && daysUntil(j.deadline) < 0;

/* ---------- সিলেবাস ডেটা ---------- */
const SYLLABUS = [
  {
    id: "bcs", title: "বিসিএস (BPSC)", total: "প্রিলিমিনারি ২০০ নম্বর (BPSC নির্ধারিত)",
    match: /বিসিএস|bcs|bpsc|সরকারি কর্ম কমিশন/i,
    subjects: [["বাংলা ভাষা ও সাহিত্য", 35], ["ইংরেজি ভাষা ও সাহিত্য", 35], ["বাংলাদেশ বিষয়াবলি", 30], ["আন্তর্জাতিক বিষয়াবলি", 20], ["সাধারণ বিজ্ঞান", 15], ["কম্পিউটার ও তথ্যপ্রযুক্তি", 15], ["গাণিতিক যুক্তি", 15], ["মানসিক দক্ষতা", 10], ["ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", 10], ["নৈতিকতা, মূল্যবোধ ও সুশাসন", 10]],
    note: "প্রিলিমিনারিতে উত্তীর্ণ হলে লিখিত পরীক্ষা ৯০০ নম্বর ও ভাইভা ২০০ নম্বর। নন-ক্যাডার পদের প্যাটার্ন আলাদা হতে পারে।",
  },
  {
    id: "bank", title: "ব্যাংক (সরকারি ও বেসরকারি)", total: "সাধারণ MCQ প্যাটার্ন — ব্যাংকভেদে বদলায়",
    match: /ব্যাংক|bank/i,
    subjects: [["বাংলা", null], ["English", null], ["Mathematics / গণিত", null], ["General Knowledge / সাধারণ জ্ঞান", null], ["ICT / কম্পিউটার", null]],
    note: "ব্যাংকভেদে নম্বর বণ্টন ও ধাপ (MCQ → লিখিত → ভাইভা) বদলায়, সার্কুলারই চূড়ান্ত। অনেক ব্যাংকে ইংরেজি ও গণিতে বেশি জোর থাকে।",
  },
  {
    id: "primary", title: "প্রাথমিক সহকারী শিক্ষক", total: "লিখিত ৯০ + ভাইভা ১০ = ১০০ নম্বর",
    match: /প্রাথমিক|সহকারী শিক্ষক|primary/i,
    subjects: [["বাংলা", 25], ["ইংরেজি", 25], ["গণিত ও দৈনন্দিন বিজ্ঞান", 20], ["সাধারণ জ্ঞান (বাংলাদেশ ও আন্তর্জাতিক)", 20], ["ভাইভা", 10]],
    note: "লিখিত পরীক্ষা ৯০ নম্বরের MCQ, সময় ৯০ মিনিট।",
  },
  {
    id: "ntrca", title: "NTRCA শিক্ষক (বেসরকারি শিক্ষাপ্রতিষ্ঠান)", total: "প্রিলিমিনারি + লিখিত + ভাইভা প্যাটার্ন",
    match: /ntrca|শিক্ষক নিবন্ধন|বেসরকারি শিক্ষক/i,
    subjects: [["বাংলা", null], ["ইংরেজি", null], ["গণিত", null], ["সাধারণ জ্ঞান", null], ["বিষয়ভিত্তিক (নিজ বিষয়)", null]],
    note: "স্কুল/কলেজ পর্যায় ও বিষয় অনুযায়ী সিলেবাস বদলায়। NTRCA-র অফিসিয়াল সিলেবাসই চূড়ান্ত।",
  },
  {
    id: "uni", title: "বিশ্ববিদ্যালয় শিক্ষক / কর্মকর্তা", total: "বিশ্ববিদ্যালয় ও পদভেদে আলাদা",
    match: /বিশ্ববিদ্যালয়|university|প্রভাষক|lecturer/i,
    subjects: [["নিজ বিষয়ের গভীর জ্ঞান", null], ["গবেষণা ও প্রকাশনা (শিক্ষক পদে)", null], ["বাংলা ও ইংরেজি দক্ষতা", null], ["সাধারণ জ্ঞান / ICT (কর্মকর্তা পদে)", null]],
    note: "শিক্ষক পদে সাধারণত লিখিত/প্রেজেন্টেশন ও ভাইভা হয়; কর্মকর্তা পদে MCQ + লিখিত + ভাইভা হতে পারে। সার্কুলারই চূড়ান্ত।",
  },
  {
    id: "gov", title: "সাধারণ সরকারি (১১–২০ গ্রেড)", total: "সাধারণ MCQ প্যাটার্ন",
    match: /./,
    subjects: [["বাংলা", null], ["ইংরেজি", null], ["গণিত", null], ["সাধারণ জ্ঞান", null], ["কম্পিউটার / টাইপিং (পদ অনুযায়ী)", null]],
    note: "দপ্তর ও পদ অনুযায়ী নম্বর ও ধাপ বদলায়; কিছু পদে ব্যবহারিক পরীক্ষা থাকে। সার্কুলারই চূড়ান্ত।",
  },
];
function matchSyllabus(job) {
  const hay = `${job.title} ${job.org} ${job.category}`;
  return SYLLABUS.find((s) => s.id !== "gov" && s.match.test(hay)) || SYLLABUS[SYLLABUS.length - 1];
}
function syllabusHtml(syl, compact) {
  const max = Math.max(...syl.subjects.map(([, m]) => m || 0), 1);
  const rows = syl.subjects.map(([name, marks]) => `
    <div class="syl-row"><span>${esc(name)}</span><span class="syl-marks">${marks ? bn(marks) + " নম্বর" : "—"}</span>
    <span class="syl-bar"><span class="syl-fill" style="width:${marks ? Math.round((marks / max) * 100) : 45}%"></span></span></div>`).join("");
  return `<div class="syl-card" ${compact ? 'style="box-shadow:none"' : ""}>
    <h3>📚 ${esc(syl.title)}</h3><p class="syl-total">${esc(syl.total)}</p>${rows}
    <p class="syl-note">${esc(syl.note)}</p>
    <p class="syl-note"><b>চূড়ান্ত সিলেবাস অফিসিয়াল সার্কুলার অনুযায়ী।</b></p></div>`;
}

/* ---------- স্টেট ---------- */
let ALL_JOBS = [], SOURCES = [], activeCategory = "সব", activeSection = "ending-soon";
let saved = new Set(JSON.parse(localStorage.getItem("ck-saved") || "[]"));
const CATEGORIES = ["সব", "সরকারি", "ব্যাংক", "বিশ্ববিদ্যালয়", "শিক্ষা", "বেসরকারি", "অন্যান্য"];

// API না পেলে দেখানোর অফিসিয়াল পোর্টাল শর্টকাট (ভুয়া সার্কুলার নয়)
const FALLBACK_PORTALS = [
  ["বিপিএসসি নোটিশ", "https://bpsc.gov.bd/pages/notices/"],
  ["বাংলাদেশ ব্যাংক ই-রিক্রুটমেন্ট", "https://erecruitment.bb.org.bd/"],
  ["টেলিটক অল জবস", "https://alljobs.teletalk.com.bd/"],
  ["জাতীয় বিশ্ববিদ্যালয়", "https://www.nu.ac.bd/"],
  ["ঢাকা বিশ্ববিদ্যালয় জবস", "https://jobs.du.ac.bd/"],
  ["শিক্ষক বাতায়ন", "https://www.teachers.gov.bd/"],
  ["বিডিজবস", "https://bdjobs.com/h/"],
];

/* ---------- থিম ---------- */
const themeBtn = $("#themeBtn");
function setTheme(t) { document.documentElement.dataset.theme = t; themeBtn.textContent = t === "dark" ? "☀️" : "🌙"; localStorage.setItem("ck-theme", t); }
setTheme(localStorage.getItem("ck-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2600); }

/* ---------- কাউন্ট-আপ অ্যানিমেশন ---------- */
function countUp(el, target) {
  const start = performance.now(), dur = 900;
  function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = bn(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ---------- কার্ড ---------- */
function deadlineChip(j) {
  const d = daysUntil(j.deadline);
  if (d === null) return `<span class="deadline-chip grey">🕐 শেষ তারিখ অফিসিয়াল বিজ্ঞপ্তিতে দেখুন</span>`;
  if (d < 0) return `<span class="deadline-chip grey">মেয়াদ শেষ (${bnDate(j.deadline)})</span>`;
  if (d === 0) return `<span class="deadline-chip red">🔴 আজই শেষ দিন!</span>`;
  if (d === 1) return `<span class="deadline-chip red">🔴 আগামীকাল শেষ</span>`;
  const cls = d <= 3 ? "red" : d <= 7 ? "orange" : "green";
  return `<span class="deadline-chip ${cls}">⏳ আর ${bn(d)} দিন বাকি • শেষ ${bnDate(j.deadline)}</span>`;
}
function cardHtml(j, i) {
  const isSaved = saved.has(j.applyUrl);
  return `<article class="job-card" style="animation-delay:${Math.min(i * 40, 400)}ms" data-url="${esc(j.applyUrl)}" tabindex="0" role="button" aria-label="${esc(j.title)} — বিস্তারিত দেখুন">
    <div class="card-top"><span class="badge ${esc(j.category)}">${esc(j.category)}</span>
    ${j.isPdf ? '<span class="pdf-tag">PDF</span>' : ""}
    <span class="card-actions">
      <button class="mini-icon ${isSaved ? "saved" : ""}" data-act="save" aria-label="সংরক্ষণ করুন" title="সংরক্ষণ করুন">${isSaved ? "★" : "☆"}</button>
      <button class="mini-icon" data-act="share" aria-label="শেয়ার করুন" title="শেয়ার করুন">↗</button>
    </span></div>
    <p class="job-org">🏢 ${esc(j.org)}</p>
    <h3 class="job-title">${esc(j.title)}</h3>
    <div class="card-foot">${deadlineChip(j)}<span class="source-name">${esc(j.sourceName)}</span></div>
  </article>`;
}
function bindCards(container) {
  container.querySelectorAll(".job-card").forEach((card) => {
    const url = card.dataset.url;
    const job = ALL_JOBS.find((j) => j.applyUrl === url);
    card.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      if (btn) {
        e.stopPropagation();
        if (btn.dataset.act === "save") toggleSave(job, btn);
        else shareJob(job);
        return;
      }
      if (job) openDetail(job);
    });
    card.addEventListener("keydown", (e) => { if (e.key === "Enter" && job) openDetail(job); });
  });
}
function toggleSave(job, btn) {
  if (saved.has(job.applyUrl)) { saved.delete(job.applyUrl); toast("সংরক্ষণ থেকে সরানো হলো"); }
  else { saved.add(job.applyUrl); toast("★ সংরক্ষিত হলো"); }
  localStorage.setItem("ck-saved", JSON.stringify([...saved]));
  renderAll();
}
async function shareJob(job) {
  const data = { title: job.title, text: `${job.title} — ${job.org}\nচাকরির খবর BD থেকে`, url: job.applyUrl };
  if (navigator.share) { try { await navigator.share(data); } catch {} }
  else { try { await navigator.clipboard.writeText(`${data.text}\n${data.url}`); toast("লিংক কপি হয়েছে ✓"); } catch { toast(job.applyUrl); } }
}

/* ---------- হিসাব ও সেকশন ---------- */
function computeStats() {
  const live = ALL_JOBS.filter(isLive);
  return {
    live: live.length,
    total: ALL_JOBS.length,
    week: live.filter((j) => daysUntil(j.deadline) <= 7).length,
    unknown: ALL_JOBS.filter((j) => !j.deadline).length,
    bank: ALL_JOBS.filter((j) => j.category === "ব্যাংক").length,
    gov: ALL_JOBS.filter((j) => j.category === "সরকারি").length,
  };
}
const SECTIONS = [
  { id: "ending-soon", label: "আজ/কাল শেষ হচ্ছে", filter: (j) => isLive(j) && daysUntil(j.deadline) <= 1, empty: "আজ বা কাল শেষ হচ্ছে এমন যাচাইকৃত সার্কুলার এখন নেই।" },
  { id: "this-week", label: "এই সপ্তাহে শেষ", filter: (j) => isLive(j) && daysUntil(j.deadline) <= 7, empty: "আগামী ৭ দিনে শেষ হচ্ছে এমন যাচাইকৃত সার্কুলার এখন নেই।" },
  { id: "new", label: "নতুন এসেছে", filter: () => true, empty: "এখনো কোনো সার্কুলার পাওয়া যায়নি।" },
  { id: "bank-live", label: "ব্যাংকের লাইভ সার্কুলার", filter: (j) => j.category === "ব্যাংক" && !isExpired(j), empty: "ব্যাংকের চলমান সার্কুলার এখন পাওয়া যায়নি — নিচে অফিসিয়াল ব্যাংক পোর্টাল দেখুন।" },
  { id: "gov-live", label: "সরকারি লাইভ সার্কুলার", filter: (j) => j.category === "সরকারি" && !isExpired(j), empty: "সরকারি চলমান সার্কুলার এখন পাওয়া যায়নি।" },
];
function renderSections() {
  const tabs = $("#sectionTabs");
  tabs.innerHTML = SECTIONS.map((s) => {
    const n = ALL_JOBS.filter(s.filter).length;
    return `<button class="tab ${s.id === activeSection ? "active" : ""}" role="tab" aria-selected="${s.id === activeSection}" data-sec="${s.id}">${esc(s.label)}<span class="tab-count">${bn(n)}</span></button>`;
  }).join("");
  tabs.querySelectorAll(".tab").forEach((t) => (t.onclick = () => { activeSection = t.dataset.sec; renderSections(); }));
  const sec = SECTIONS.find((s) => s.id === activeSection);
  let list = ALL_JOBS.filter(sec.filter);
  if (sec.id === "new") list = [...list].slice(0, 12);
  const row = $("#sectionRow");
  row.innerHTML = list.length ? list.slice(0, 12).map(cardHtml).join("") : `<div class="row-empty">${esc(sec.empty)}</div>`;
  bindCards(row);
}

/* ---------- মূল তালিকা ---------- */
function filteredJobs() {
  const q = $("#searchInput").value.trim().toLowerCase();
  const onlyLive = $("#onlyLive").checked, onlySaved = $("#onlySaved").checked;
  let list = ALL_JOBS.filter((j) =>
    (activeCategory === "সব" || j.category === activeCategory) &&
    (!onlyLive || isLive(j)) &&
    (!onlySaved || saved.has(j.applyUrl)) &&
    (!q || `${j.title} ${j.org} ${j.category} ${j.sourceName}`.toLowerCase().includes(q)));
  const sort = $("#sortSelect").value;
  if (sort === "deadline") list.sort((a, b) => (a.deadline || "9999") < (b.deadline || "9999") ? -1 : 1);
  else if (sort === "org") list.sort((a, b) => a.org.localeCompare(b.org, "bn"));
  return list;
}
function renderJobs() {
  const list = filteredJobs();
  $("#resultCount").textContent = list.length ? `(${bn(list.length)}টি)` : "";
  $("#jobGrid").innerHTML = list.map(cardHtml).join("");
  $("#emptyState").hidden = list.length > 0;
  bindCards($("#jobGrid"));
}
function renderChips() {
  $("#categoryChips").innerHTML = CATEGORIES.map((c) => {
    const n = c === "সব" ? ALL_JOBS.length : ALL_JOBS.filter((j) => j.category === c).length;
    return `<button class="chip ${c === activeCategory ? "active" : ""}" data-cat="${c}" aria-pressed="${c === activeCategory}">${c} ${bn(n)}</button>`;
  }).join("");
  document.querySelectorAll("#categoryChips .chip").forEach((ch) => (ch.onclick = () => { activeCategory = ch.dataset.cat; renderChips(); renderJobs(); }));
}
function renderSources() {
  const strip = $("#sourceStrip");
  if (!SOURCES.length) {
    strip.innerHTML = FALLBACK_PORTALS.map(([name, url]) =>
      `<a class="source-card" href="${url}" target="_blank" rel="noopener"><span class="source-dot ok"></span><span><b>${esc(name)}</b><small>অফিসিয়াল পোর্টাল ↗</small></span></a>`).join("");
    return;
  }
  strip.innerHTML = SOURCES.map((s) =>
    `<a class="source-card" href="${esc(s.url)}" target="_blank" rel="noopener">
      <span class="source-dot ${s.ok ? "ok" : "fail"}"></span>
      <span><b>${esc(s.name)}</b><small>${s.ok ? `✓ আপডেট হয়েছে • ${bn(s.count)}টি পাওয়া গেছে` : "✗ এখন সাড়া দিচ্ছে না — সরাসরি দেখুন"} ↗</small></span></a>`).join("");
}
function renderStats() {
  const s = computeStats();
  countUp($("#liveCount"), s.live);
  countUp($("#statTotal"), s.total);
  countUp($("#statWeek"), s.week);
  countUp($("#statUnknown"), s.unknown);
  countUp($("#statBank"), s.bank);
  countUp($("#statGov"), s.gov);
}
function renderAll() { renderStats(); renderChips(); renderSections(); renderJobs(); renderSources(); }

/* ---------- বিস্তারিত ড্রয়ার ---------- */
let cdTimer = null;
function closeDrawer() {
  $("#drawer").hidden = true; $("#drawerOverlay").hidden = true;
  document.body.style.overflow = ""; clearInterval(cdTimer);
}
$("#drawerClose").onclick = closeDrawer;
$("#drawerOverlay").onclick = closeDrawer;
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

function countdownHtml(job) {
  if (!job.deadline) {
    return `<div class="countdown-box"><p class="cd-label">⏳ আবেদনের শেষ তারিখ</p>
      <p class="cd-date" style="font-size:1.25rem">শেষ তারিখ অফিসিয়াল বিজ্ঞপ্তিতে দেখুন</p>
      <p class="cd-label">পেজ থেকে তারিখটি নিশ্চিতভাবে পড়া যায়নি, তাই অনুমান করে দেখানো হচ্ছে না।</p></div>`;
  }
  const d = daysUntil(job.deadline);
  if (d < 0) return `<div class="countdown-box"><p class="cd-label">আবেদনের মেয়াদ শেষ</p><p class="cd-date">শেষ তারিখ ছিল ${bnDate(job.deadline)}</p></div>`;
  let progress = "";
  if (job.startDate && job.startDate <= job.deadline) {
    const total = (new Date(job.deadline) - new Date(job.startDate)) / 86400000 || 1;
    const passed = Math.min(total, Math.max(0, (new Date(todayDhaka()) - new Date(job.startDate)) / 86400000));
    const pct = Math.round((passed / total) * 100);
    progress = `<div class="progress-wrap"><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="progress-labels"><span>শুরু: ${bnDate(job.startDate)}</span><span>${bn(pct)}% সময় পার</span><span>শেষ: ${bnDate(job.deadline)}</span></div></div>`;
  }
  return `<div class="countdown-box"><p class="cd-label">⏳ আবেদনের আর বাকি</p>
    <div class="cd-units" id="cdUnits">
      <div class="cd-unit"><b id="cdD">০</b><span>দিন</span></div>
      <div class="cd-unit"><b id="cdH">০</b><span>ঘণ্টা</span></div>
      <div class="cd-unit"><b id="cdM">০</b><span>মিনিট</span></div>
      <div class="cd-unit"><b id="cdS">০</b><span>সেকেন্ড</span></div>
    </div>
    <p class="cd-date">শেষ তারিখ: ${bnDate(job.deadline)} (রাত ১১:৫৯, বাংলাদেশ সময়)</p>
    ${job.startDate ? `<p class="cd-label">আবেদন শুরু: ${bnDate(job.startDate)}</p>` : ""}
    ${progress}</div>`;
}
function startCountdown(job) {
  clearInterval(cdTimer);
  if (!job.deadline || daysUntil(job.deadline) < 0) return;
  const target = new Date(job.deadline + "T23:59:59+06:00").getTime();
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000); diff %= 86400000;
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000); const s = Math.floor((diff % 60000) / 1000);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = bn(String(v).padStart(2, "0")); };
    set("cdD", d); set("cdH", h); set("cdM", m); set("cdS", s);
  };
  tick(); cdTimer = setInterval(tick, 1000);
}
function examHtml(job) {
  if (job.examDate) {
    const d = daysUntil(job.examDate);
    return `<div class="exam-box">📝 <b>পরীক্ষার তারিখ: ${bnDate(job.examDate)}</b><br>
      ${d >= 0 ? `পরীক্ষার আর <b>${bn(d)} দিন</b> বাকি — প্রস্তুতি চালিয়ে যান!` : "এই তারিখটি পার হয়ে গেছে।"}</div>`;
  }
  return `<div class="exam-box">📝 <b>পরীক্ষার তারিখ এখনো ঘোষণা হয়নি</b><br>অফিসিয়াল নোটিসে দেখুন — তারিখ ঘোষণা হলে অফিসিয়াল পেজেই জানানো হবে।</div>`;
}

async function openDetail(job) {
  const drawer = $("#drawer"), body = $("#drawerBody");
  drawer.hidden = false; $("#drawerOverlay").hidden = false;
  document.body.style.overflow = "hidden";
  drawer.scrollTop = 0;
  const syl = matchSyllabus(job);
  body.innerHTML = `
    <span class="badge ${esc(job.category)}">${esc(job.category)}</span>
    <h2 id="drawerTitle">${esc(job.title)}</h2>
    <p class="job-org">🏢 ${esc(job.org)} • সোর্স: ${esc(job.sourceName)}</p>
    <div id="cdWrap">${countdownHtml(job)}</div>
    <div id="examWrap">${examHtml(job)}</div>
    <a class="apply-btn" href="${esc(job.applyUrl)}" target="_blank" rel="noopener">✅ অফিসিয়াল ওয়েবসাইটে আবেদন করুন ↗</a>
    <div id="detailExtra"><p style="color:var(--muted)">বিস্তারিত বিবরণ লোড হচ্ছে…</p></div>
    <div class="drawer-syl"><h3 style="margin-bottom:10px">এই চাকরির সিলেবাস</h3>${syllabusHtml(syl, true)}</div>
    <p class="disclaimer">⚠️ আবেদন বা ফি দেওয়ার আগে অফিসিয়াল বিজ্ঞপ্তিতে পদ, যোগ্যতা, শেষ তারিখ ও ফি যাচাই করুন।</p>`;
  startCountdown(job);
  $("#drawerClose").focus();
  // বিস্তারিত আনা
  const extra = $("#detailExtra");
  if (job.isPdf) {
    extra.innerHTML = `<a class="pdf-btn" href="${esc(job.applyUrl)}" target="_blank" rel="noopener">📄 PDF বিজ্ঞপ্তি ডাউনলোড / দেখুন</a>
      <p style="color:var(--muted)">এই সার্কুলারটি PDF আকারে প্রকাশিত — পুরো বিবরণ PDF-তেই আছে।</p>`;
    return;
  }
  try {
    const r = await fetch(`/api/detail?url=${encodeURIComponent(job.applyUrl)}`);
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "detail failed");
    if (data.isPdf) {
      extra.innerHTML = `<a class="pdf-btn" href="${esc(data.url)}" target="_blank" rel="noopener">📄 PDF বিজ্ঞপ্তি ডাউনলোড / দেখুন</a>`;
      return;
    }
    // ডিটেইল পেজ থেকে পাওয়া তারিখ দিয়ে কাউন্টডাউন হালনাগাদ (শুধু আসলেই পেলে)
    let changed = false;
    if (!job.deadline && data.deadline) { job.deadline = data.deadline; changed = true; }
    if (!job.startDate && data.startDate) { job.startDate = data.startDate; changed = true; }
    if (!job.examDate && data.examDate) { job.examDate = data.examDate; $("#examWrap").innerHTML = examHtml(job); }
    if (changed) { $("#cdWrap").innerHTML = countdownHtml(job); startCountdown(job); renderAll(); }
    const pdfs = (data.pdfLinks || []).map((p) => `<a class="pdf-btn" href="${esc(p.url)}" target="_blank" rel="noopener">📄 ${esc(p.label)}</a>`).join("");
    const applies = (data.applyLinks || []).slice(0, 3).map((p) => `<a class="pdf-btn" href="${esc(p.url)}" target="_blank" rel="noopener">🔗 ${esc(p.label)}</a>`).join("");
    extra.innerHTML = `${pdfs}${applies}
      <h3 style="margin:16px 0 8px">বিস্তারিত বিবরণ (অফিসিয়াল পেজ থেকে)</h3>
      <div class="detail-text">${esc((data.text || "").slice(0, 6000) || "এই পেজ থেকে বিবরণ পড়া যায়নি — অফিসিয়াল ওয়েবসাইটে দেখুন।")}</div>`;
  } catch (e) {
    extra.innerHTML = `<p style="color:var(--muted)">বিস্তারিত বিবরণ এখন আনা যাচ্ছে না। উপরের বাটনে অফিসিয়াল ওয়েবসাইটে সরাসরি দেখুন।</p>`;
  }
}

/* ---------- ডেটা লোড ---------- */
function showSkeletons() {
  $("#jobGrid").innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton"></div>').join("");
  $("#sectionRow").innerHTML = Array.from({ length: 3 }, () => '<div class="skeleton"></div>').join("");
}
async function loadJobs() {
  showSkeletons();
  $("#errorBanner").hidden = true;
  try {
    const r = await fetch("/api/jobs", { headers: { Accept: "application/json" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    ALL_JOBS = data.jobs || [];
    SOURCES = data.sources || [];
    $("#demoBanner").hidden = true;
    const t = new Date(data.fetchedAt || Date.now());
    $("#updatedAt").textContent = new Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" }).format(t) + " (বাংলাদেশ সময়)";
    renderAll();
  } catch (e) {
    ALL_JOBS = []; SOURCES = [];
    const isFile = location.protocol === "file:";
    $("#demoBanner").hidden = !isFile;
    $("#errorBanner").hidden = isFile;
    $("#updatedAt").textContent = "—";
    renderAll();
  }
}
$("#refreshBtn").onclick = loadJobs;
$("#retryBtn").onclick = loadJobs;
["searchInput", "sortSelect", "onlyLive", "onlySaved"].forEach((id) =>
  document.getElementById(id).addEventListener("input", renderJobs));

/* ---------- সিলেবাস সেকশন ---------- */
$("#syllabusGrid").innerHTML = SYLLABUS.map((s) => syllabusHtml(s)).join("");

/* ---------- ভিজিটর কাউন্টার ---------- */
async function loadVisitor() {
  const el = $("#visitorCount"), label = $("#visitorLabel");
  try {
    const already = sessionStorage.getItem("ck-visited");
    const r = await fetch("/api/visit", { method: already ? "GET" : "POST" });
    const data = await r.json();
    if (!already) sessionStorage.setItem("ck-visited", "1");
    if (data.count != null) {
      label.textContent = "মোট ভিজিটর";
      countUp(el, data.count);
      return;
    }
    throw new Error("not-configured");
  } catch (e) {
    // গ্লোবাল কাউন্টার সেটআপ না থাকলে ভুয়া সংখ্যা নয় — শুধু এই ব্রাউজারের হিসাব, লেবেলসহ
    const local = Number(localStorage.getItem("ck-local-visits") || 0) + (sessionStorage.getItem("ck-local-counted") ? 0 : 1);
    localStorage.setItem("ck-local-visits", String(local));
    sessionStorage.setItem("ck-local-counted", "1");
    el.textContent = bn(local);
    label.textContent = "আপনার এই ব্রাউজার থেকে ভিজিট (গ্লোবাল কাউন্টার সেটআপ বাকি — গাইড দেখুন)";
  }
}

loadJobs();
loadVisitor();
