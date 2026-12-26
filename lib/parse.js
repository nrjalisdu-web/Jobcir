// চাকরির খবর BD — HTML পার্সিং ও তারিখ বের করার লাইব্রেরি
// কোনো বাইরের প্যাকেজ লাগে না; Node 18+ এর বিল্ট-ইন fetch ব্যবহার করে।

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const BN_DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
function bnToEn(s) { return String(s || "").replace(/[০-৯]/g, (d) => BN_DIGITS[d]); }

const MONTHS = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7,
  august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
  "জানুয়ারি": 1, "ফেব্রুয়ারি": 2, "মার্চ": 3, "এপ্রিল": 4, "মে": 5, "জুন": 6,
  "জুলাই": 7, "আগস্ট": 8, "সেপ্টেম্বর": 9, "অক্টোবর": 10, "নভেম্বর": 11, "ডিসেম্বর": 12,
};

function iso(y, m, d) {
  y = +y; m = +m; d = +d;
  if (y < 100) y += 2000;
  if (!(y >= 2020 && y <= 2035 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

// টেক্সটের ভেতরের সব তারিখ বের করে [{date, index}]
function findDates(text) {
  const t = bnToEn(text || "");
  const out = [];
  let m;
  const re1 = /\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\b/g; // 31/12/2026 (দিন/মাস/বছর)
  while ((m = re1.exec(t))) { const d = iso(m[3], m[2], m[1]); if (d) out.push({ date: d, index: m.index }); }
  const re2 = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g; // 2026-12-31
  while ((m = re2.exec(t))) { const d = iso(m[1], m[2], m[3]); if (d) out.push({ date: d, index: m.index }); }
  const monthAlt = Object.keys(MONTHS).join("|");
  const re3 = new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${monthAlt})\\.?\\s*,?\\s*(\\d{4})`, "gi");
  while ((m = re3.exec(t))) { const d = iso(m[3], MONTHS[m[2].toLowerCase()] || MONTHS[m[2]], m[1]); if (d) out.push({ date: d, index: m.index }); }
  const re4 = new RegExp(`(${monthAlt})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*,?\\s*(\\d{4})`, "gi");
  while ((m = re4.exec(t))) { const d = iso(m[3], MONTHS[m[1].toLowerCase()] || MONTHS[m[1]], m[2]); if (d) out.push({ date: d, index: m.index }); }
  return out.sort((a, b) => a.index - b.index);
}

// কীওয়ার্ডের কাছের তারিখ খোঁজা (যেমন "আবেদনের শেষ তারিখ: ৩১/১২/২০২৬")
function dateNearKeyword(text, keywordRe, windowChars = 140) {
  const t = String(text || "");
  const dates = findDates(t);
  if (!dates.length) return null;
  let m; const re = new RegExp(keywordRe.source, "gi");
  let best = null, bestDist = Infinity;
  while ((m = re.exec(t))) {
    for (const d of dates) {
      const dist = Math.abs(d.index - m.index);
      const score = d.index >= m.index ? dist : dist + 1000; // কীওয়ার্ডের পরের তারিখকে প্রাধান্য
      if (dist <= windowChars && score < bestDist) { best = d.date; bestDist = score; }
    }
  }
  return best;
}

function extractDates(text) {
  const deadline = dateNearKeyword(text, /আবেদনের শেষ|শেষ তারিখ|শেষ সময়|deadline|last date|closing date|apply (?:by|before|within)/i);
  const startDate = dateNearKeyword(text, /আবেদন শুরু|শুরুর তারিখ|starting date|start date|application (?:starts|begins|from)/i);
  const examDate = dateNearKeyword(text, /পরীক্ষার তারিখ|পরীক্ষা অনুষ্ঠিত|লিখিত পরীক্ষা|প্রিলিমিনারি পরীক্ষা|exam(?:ination)? (?:date|will be held|on)/i, 160);
  const all = findDates(text);
  return { deadline, startDate, examDate, firstDate: all.length ? all[0].date : null };
}

function decodeEntities(s) {
  return String(s || "")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(+n); } catch { return " "; } });
}
function stripTags(html) {
  return decodeEntities(String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|section|article)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t ]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

const STRONG = /নিয়োগ|নিয়োগ|recruitment|vacanc|আবেদন|circular|job opening|job opportunity|career opportunity|walk[- ]?in|চাকরি|apply online|online application|আবেদনপত্র আহ্বান|আবেদন আহ্বান/i;
// strict সোর্সে (বিশ্ববিদ্যালয়/বড় নোটিশ সাইট) শুধু সরাসরি চাকরির শব্দ
const STRONG_CORE = /নিয়োগ|নিয়োগ|recruitment|vacanc|চাকরি|job opening|job opportunity|আবেদনপত্র আহ্বান|আবেদন আহ্বান|পদে আবেদন/i;
const WEAK = /বিজ্ঞপ্তি|নোটিশ|career|job/i;
// চাকরি নয় এমন নোটিশ বাদ: ভর্তি, বৃত্তি, অভ্যন্তরীণ দায়িত্ব বণ্টন ইত্যাদি
const EXCLUDE = /সংবাদ বিজ্ঞপ্তি|কর্মশালা|ওয়ার্কশপ|বরখাস্ত|নিয়োগকৃত|নিয়োগকৃত|চুক্তিভিত্তিক|ক্যারিয়ার সেন্টার|উদ্যোক্তা|চাকরি নয়|নিয়োগপ্রাপ্ত|নিয়োগপ্রাপ্ত|যোগদান|চাকরিচ্যুত|নিয়োগ বাতিল|নিয়োগ বাতিল|ট্রেজারার|ভাইস চ্যান্সেলর|নাম পরিবর্তন|dividend|shareholder|deposit account|loan application|credit card|ভর্তি|admission|উপবৃত্তি|বৃত্তি|scholarship|call for papers|প্রভোস্ট|প্রক্টর|সভাপতি নিয়োগ|সভাপতি নিয়োগ|college login|forex|code of conduct|প্রাক্তন|পরীক্ষার রুটিন|সময়সূচি|ফলাফল প্রকাশ|result published|টেন্ডার|tender notice/i;
const GENERIC = /^(available jobs|apply online|publiccircular|bank circular|internal circulars?|external circulars?|all notices?|notice board|প্রজ্ঞাপন.*|আবেদন ও আপিল ফরম|দেখুন|বিস্তারিত|বিস্তারিত দেখুন|click here|view|view all|download|notice|notices|career|careers|jobs?|circulars?|home|read more|more|apply|apply now|আবেদন করুন|এখানে ক্লিক করুন|pdf|file)$/i;
const NAV_JUNK = /^(home|about|about us|contact|contact us|login|sign in|register|sitemap|gallery|faq|tender|tenders|procurement|privacy|terms|যোগাযোগ|হোম|আমাদের সম্পর্কে|লগইন)$/i;

function titleFromUrl(url) {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    let last = decodeURIComponent(parts[parts.length - 1] || "");
    last = last.replace(/\.(pdf|html?|php|aspx?)$/i, "").replace(/[-_]+/g, " ").trim();
    // শেষে থাকা হ্যাশ/আইডি জাতীয় অংশ বাদ
    last = last.replace(/\s+[a-f0-9]{16,}$/i, "").replace(/\s+\d{6,}$/, "").trim();
    if (/^[a-f0-9\s-]{20,}$/i.test(last)) return ""; // UUID/হ্যাশ
    return last.length >= 12 ? last : "";
  } catch { return ""; }
}

function categorize(source, title) {
  const t = title || "";
  if (/ব্যাংক|bank/i.test(t)) return "ব্যাংক";
  if (/বিশ্ববিদ্যালয়|university/i.test(t)) return "বিশ্ববিদ্যালয়";
  if (/শিক্ষক|teacher|ntrca|প্রাথমিক বিদ্যালয়/i.test(t)) return "শিক্ষা";
  return source.category || "অন্যান্য";
}

// একটি সোর্স পেজের HTML থেকে চাকরির লিংক বের করা
function parseJobsFromHtml(html, source, maxPerSource = 40) {
  const jobs = [];
  const seen = new Set();
  const re = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  const page = String(html || "").slice(0, 2500000); // বিশাল পেজ হলে প্রথম অংশ
  while ((m = re.exec(page)) && jobs.length < maxPerSource) {
    const hrefRaw = decodeEntities(m[1]).trim();
    if (!hrefRaw || hrefRaw.startsWith("#") || /^(javascript|mailto|tel):/i.test(hrefRaw)) continue;
    let abs;
    try { abs = new URL(hrefRaw, source.url); } catch { continue; }
    if (!/^https?:$/.test(abs.protocol)) continue;
    if (/facebook\.com|twitter\.com|x\.com|youtube\.com|linkedin\.com|instagram\.com|192\.168\./i.test(abs.href)) continue;
    let title = stripTags(m[2]).replace(/\s+/g, " ").trim().normalize("NFC");
    if (/^https?:\/\//i.test(title)) title = titleFromUrl(abs.href);
    const hrefWords = decodeURIComponent(abs.pathname).replace(/[-_/]+/g, " ").normalize("NFC");
    const strong = STRONG.test(title) || /recruitment|vacanc|career|নিয়োগ/i.test(hrefWords);
    const strongCore = STRONG_CORE.test(title) || /recruitment|vacanc/i.test(hrefWords);
    const weak = WEAK.test(title);
    if (EXCLUDE.test(title)) continue;
    const slugTitle = titleFromUrl(abs.href).normalize("NFC");
    const noticeListOk = source.noticeList && /\/notices?\//.test(abs.pathname) && slugTitle.length >= 20 && /[\u0980-\u09FF]/.test(slugTitle);
    if (!noticeListOk && (source.strict ? !strongCore : !(strong || (weak && title.length > 25)))) continue;
    if (NAV_JUNK.test(title)) continue;
    if (GENERIC.test(title) || title.length < 8) {
      const slug = slugTitle;
      if (slug && slug.length >= 16) title = slug; else continue;
    }
    if (title.length > 220) title = title.slice(0, 220).trim() + "…";
    const key = abs.href.split("#")[0];
    if (seen.has(key)) continue;
    seen.add(key);
    // লিংকের আশপাশের টেক্সট থেকে তারিখ (থাকলে)
    const ctx = stripTags(page.slice(Math.max(0, m.index - 500), m.index + m[0].length + 500));
    const dates = extractDates(ctx);
    jobs.push({
      id: Buffer.from(key).toString("base64url").slice(0, 24),
      title,
      org: source.org,
      category: categorize(source, title),
      sourceName: source.name,
      sourceUrl: source.url,
      applyUrl: key,
      isPdf: /\.pdf($|\?)/i.test(key),
      deadline: dates.deadline,
      startDate: dates.startDate,
      examDate: dates.examDate,
      publishedHint: dates.firstDate,
    });
  }
  return jobs;
}

async function fetchText(url, timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal, redirect: "follow",
      headers: { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "bn,en;q=0.8" },
    });
    const buf = await res.arrayBuffer();
    const text = new TextDecoder("utf-8", { fatal: false }).decode(buf.slice(0, 3000000));
    return { ok: res.ok, status: res.status, finalUrl: res.url, text, contentType: res.headers.get("content-type") || "" };
  } finally { clearTimeout(timer); }
}

async function fetchAllJobs(sources) {
  const results = await Promise.allSettled(sources.map(async (s) => {
    const r = await fetchText(s.url, 8500);
    if (!r.ok) throw new Error("HTTP " + r.status);
    return parseJobsFromHtml(r.text, s);
  }));
  const jobs = [], health = [], seen = new Set();
  results.forEach((r, i) => {
    const s = sources[i];
    if (r.status === "fulfilled") {
      let added = 0;
      for (const j of r.value) { const tk = j.title.replace(/\s+/g,' ').slice(0,80); if (!seen.has(j.applyUrl) && !seen.has('t:'+tk)) { seen.add(j.applyUrl); seen.add('t:'+tk); jobs.push(j); added++; } }
      health.push({ name: s.name, url: s.url, ok: true, count: added });
    } else {
      health.push({ name: s.name, url: s.url, ok: false, count: 0, error: String(r.reason && r.reason.message || r.reason).slice(0, 80) });
    }
  });
  // ডেডলাইন যাদের আছে তারা আগে (কাছেরটা আগে), বাকিরা পরে
  jobs.sort((a, b) => {
    if (a.deadline && b.deadline) return a.deadline < b.deadline ? -1 : 1;
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });
  return { jobs, sources: health };
}

module.exports = { UA, bnToEn, findDates, extractDates, stripTags, parseJobsFromHtml, fetchText, fetchAllJobs, titleFromUrl };
