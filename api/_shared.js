// চাকরির খবর BD — shared scraper helpers (Vercel serverless)
const SOURCES = [
  { name: "বিপিএসসি নোটিশ", org: "বাংলাদেশ সরকারি কর্ম কমিশন (BPSC)", category: "সরকারি", url: "https://bpsc.gov.bd/pages/notices/", includeNotices: true },
  { name: "টেলিটক অল জবস", org: "টেলিটক অল জবস", category: "সরকারি", url: "https://alljobs.teletalk.com.bd/", portalOnly: true },
  { name: "বাংলাদেশ ব্যাংক ই-রিক্রুটমেন্ট", org: "বাংলাদেশ ব্যাংক", category: "ব্যাংক", url: "https://erecruitment.bb.org.bd/" },
  { name: "সোনালী ব্যাংক ক্যারিয়ার", org: "সোনালী ব্যাংক", category: "ব্যাংক", url: "https://www.sonalibank.com.bd/" },
  { name: "জনতা ব্যাংক ক্যারিয়ার", org: "জনতা ব্যাংক", category: "ব্যাংক", url: "https://www.jb.com.bd/career" },
  { name: "রূপালী ব্যাংক ক্যারিয়ার", org: "রূপালী ব্যাংক", category: "ব্যাংক", url: "https://rupalibank.com.bd/career" },
  { name: "অগ্রণী ব্যাংক ক্যারিয়ার", org: "অগ্রণী ব্যাংক", category: "ব্যাংক", url: "https://www.agranibank.org/index.php/home/career" },
  { name: "ব্র্যাক ব্যাংক ক্যারিয়ার", org: "ব্র্যাক ব্যাংক", category: "ব্যাংক", url: "https://www.bracbank.com/en/career" },
  { name: "ডাচ্‌-বাংলা ব্যাংক", org: "Dutch-Bangla Bank", category: "ব্যাংক", url: "https://www.dutchbanglabank.com/" },
  { name: "ইস্টার্ন ব্যাংক ক্যারিয়ার", org: "Eastern Bank (EBL)", category: "ব্যাংক", url: "https://www.ebl.com.bd/career" },
  { name: "সিটি ব্যাংক ক্যারিয়ার", org: "সিটি ব্যাংক", category: "ব্যাংক", url: "https://www.citybankplc.com/p/careers" },
  { name: "এমটিবি ক্যারিয়ার", org: "Mutual Trust Bank", category: "ব্যাংক", url: "https://www.mutualtrustbank.com/about-us/career/" },
  { name: "প্রাইম ব্যাংক ক্যারিয়ার", org: "প্রাইম ব্যাংক", category: "ব্যাংক", url: "https://www.primebank.com.bd/career" },
  { name: "ব্যাংক এশিয়া ক্যারিয়ার", org: "ব্যাংক এশিয়া", category: "ব্যাংক", url: "https://www.bankasia-bd.com/about/career" },
  { name: "জাতীয় বিশ্ববিদ্যালয়", org: "জাতীয় বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://www.nu.ac.bd/" },
  { name: "ঢাকা বিশ্ববিদ্যালয় জবস", org: "ঢাকা বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://jobs.du.ac.bd/" },
  { name: "রাজশাহী বিশ্ববিদ্যালয়", org: "রাজশাহী বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://www.ru.ac.bd/" },
  { name: "চট্টগ্রাম বিশ্ববিদ্যালয় নোটিশ", org: "চট্টগ্রাম বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://cu.ac.bd/notice/" },
  { name: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", org: "জাহাঙ্গীরনগর বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://juniv.edu/" },
  { name: "জগন্নাথ বিশ্ববিদ্যালয়", org: "জগন্নাথ বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://jnu.ac.bd/" },
  { name: "খুলনা বিশ্ববিদ্যালয়", org: "খুলনা বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://ku.ac.bd/" },
  { name: "শাবিপ্রবি (SUST)", org: "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়", category: "বিশ্ববিদ্যালয়", url: "https://www.sust.edu/" },
  { name: "শিক্ষক বাতায়ন নোটিশ", org: "শিক্ষক বাতায়ন", category: "শিক্ষা", url: "https://www.teachers.gov.bd/" },
  { name: "প্রাথমিক শিক্ষা অধিদপ্তর", org: "প্রাথমিক শিক্ষা অধিদপ্তর (DPE)", category: "শিক্ষা", url: "https://www.dpe.gov.bd/" },
  { name: "NTRCA", org: "NTRCA", category: "শিক্ষা", url: "https://ntrca.gov.bd/" },
  { name: "বিডিজবস", org: "বিডিজবস", category: "বেসরকারি", url: "https://bdjobs.com/h/", portalOnly: true },
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

async function fetchText(url, ms = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal, redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml", "Accept-Language": "bn,en;q=0.8" },
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return { html: await r.text(), finalUrl: r.url || url };
  } finally { clearTimeout(timer); }
}

const decodeEntities = (s) => String(s || "")
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

const stripTags = (s) => decodeEntities(String(s || "")
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " "))
  .replace(/\s+/g, " ").trim();

// Title cleanup: drop slug junk like trailing "os9xyx", hashes, file extensions
function cleanTitle(t) {
  let s = stripTags(t).normalize("NFC");
  s = s.replace(/\.(pdf|docx?|xlsx?)$/i, "");
  s = s.replace(/\s+[a-z0-9]{5,8}$/i, (m) => (/[0-9]/.test(m) && /[a-z]/i.test(m) ? "" : m));
  if (/[\u0980-\u09FF]/.test(s)) s = s.replace(/\s+[a-z]{5,7}$/, "");
  s = s.replace(/\s+[-–—]\s*$/, "").replace(/\s{2,}/g, " ").trim();
  return s;
}

const JOB_WORDS = /নিয়োগ বিজ্ঞপ্তি|নিয়োগ|সার্কুলার|circular|recruitment|vacancy|vacancies|job opening|পদে নিয়োগ|আবেদন আহ্বান|advertisement for|applications are invited|invites applications/i;
const EXCLUDE = /ফলাফল|result|মনোনয়ন|নিয়োগপত্র|appointment letter|admit|প্রবেশপত্র|আসন বিন্যাস|seat plan|পরীক্ষার সময়|exam schedule|মৌখিক পরীক্ষা|viva|লিখিত পরীক্ষা|written test|shortlist|সংক্ষিপ্ত তালিকা|login|sign in|registration|register|about us|contact|privacy|terms|sitemap|faq|gallery|download|notice board|airport|agm|annual general|code of conduct|warning|interest rate|account opening|শোক|বিদ্যুৎ বন্ধ|ছুটি|tender|দরপত্র|noc of|office order|অফিস আদেশ|form|ফরম|journal|conference|সম্মেলন|admission|ভর্তি|call for papers|মঞ্জুর|বৃত্তি/i;
const NAV_ONLY = /^(career|careers|jobs?|home|apply|apply online|current openings?|job openings?|vacancies|notice|notices|আবেদন করুন|বিস্তারিত|details|read more|view all|সব দেখুন)$/i;

function extractLinks(html, baseUrl) {
  const out = [];
  const re = /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const href = decodeEntities(m[1] || m[2] || "").trim();
    const text = cleanTitle(m[3]);
    if (!href || href.startsWith("#") || /^(javascript|mailto|tel):/i.test(href)) continue;
    let abs;
    try { abs = new URL(href, baseUrl).href; } catch { continue; }
    out.push({ href: abs, text });
  }
  return out;
}

// ---- date parsing (Bangla + English) ----
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toEnDigits = (s) => String(s).replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d));
const MONTHS = { january:1, february:2, march:3, april:4, may:5, june:6, july:7, august:8, september:9, october:10, november:11, december:12,
  jan:1, feb:2, mar:3, apr:4, jun:6, jul:7, aug:8, sep:9, sept:9, oct:10, nov:11, dec:12,
  "জানুয়ারি":1, "ফেব্রুয়ারি":2, "মার্চ":3, "এপ্রিল":4, "মে":5, "জুন":6, "জুলাই":7, "আগস্ট":8, "সেপ্টেম্বর":9, "অক্টোবর":10, "নভেম্বর":11, "ডিসেম্বর":12 };
const iso = (y, m, d) => {
  y = +y; m = +m; d = +d;
  if (y < 100) y += 2000;
  if (!(y >= 2020 && y <= 2035 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};
function findDates(text) {
  const s = toEnDigits(text || "");
  const dates = [];
  let m;
  const re1 = /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/g;
  while ((m = re1.exec(s))) { const d = iso(m[3], m[2], m[1]); if (d) dates.push(d); }
  const monthAlt = Object.keys(MONTHS).join("|");
  const re2 = new RegExp(`(\\d{1,2})\\s+(${monthAlt})\\s*,?\\s*(\\d{4})`, "gi");
  while ((m = re2.exec(s))) { const d = iso(m[3], MONTHS[m[2].toLowerCase()] || MONTHS[m[2]], m[1]); if (d) dates.push(d); }
  const re3 = new RegExp(`(${monthAlt})\\s+(\\d{1,2}),?\\s*(\\d{4})`, "gi");
  while ((m = re3.exec(s))) { const d = iso(m[3], MONTHS[m[1].toLowerCase()] || MONTHS[m[1]], m[2]); if (d) dates.push(d); }
  return [...new Set(dates)].sort();
}
function datesFromText(text) {
  const s = toEnDigits(text || "");
  const near = (keywords) => {
    for (const kw of keywords) {
      const i = s.toLowerCase().indexOf(kw.toLowerCase());
      if (i >= 0) {
        const found = findDates(s.slice(Math.max(0, i - 40), i + 160));
        if (found.length) return found[0];
      }
    }
    return null;
  };
  const deadline = near(["শেষ তারিখ", "শেষ সময়", "আবেদনের শেষ", "last date", "deadline", "closing date", "apply by"]);
  const startDate = near(["শুরু", "আবেদন শুরু", "start date", "opening date", "from"]);
  const examDate = near(["পরীক্ষার তারিখ", "পরীক্ষা অনুষ্ঠিত", "exam date", "written test on"]);
  return { deadline, startDate, examDate };
}

async function scrapeSource(src) {
  if (src.portalOnly) return { jobs: [], ok: true };
  const { html, finalUrl } = await fetchText(src.url);
  const links = extractLinks(html, finalUrl);
  const seen = new Set(); const jobs = [];
  for (const { href, text: rawText } of links) {
    let text = rawText;
    if (text.length < 14 || /^(দেখুন|details|view|read more)$/i.test(text)) {
      // title from URL slug (e.g. BPSC notice links say only "দেখুন")
      try {
        const slug = decodeURIComponent(new URL(href).pathname.split("/").filter(Boolean).pop() || "");
        text = cleanTitle(slug.replace(/[-_]+/g, " ").replace(/\s+[0-9a-f]{16,}$/i, ""));
      } catch {}
    }
    if (text.length < 14 || text.length > 220) continue;
    if (NAV_ONLY.test(text) || EXCLUDE.test(text)) continue;
    const fromNotice = /\/notices?\//i.test(href);
    const isPdf = /\.pdf($|\?)/i.test(href);
    const looksJob = JOB_WORDS.test(text) || (src.includeNotices && fromNotice && text.length >= 25 && /[\u0980-\u09FF]/.test(text));
    if (!looksJob) continue;
    if (seen.has(href)) continue;
    seen.add(href);
    const { deadline, startDate } = datesFromText(text);
    jobs.push({
      id: Buffer.from(href).toString("base64url").slice(0, 24),
      title: text, org: src.org, category: src.category,
      applyUrl: href, sourceName: src.name, isPdf,
      deadline, startDate, examDate: null,
    });
    if (jobs.length >= 15) break;
  }
  return { jobs, ok: true };
}

module.exports = { SOURCES, fetchText, stripTags, cleanTitle, extractLinks, findDates, datesFromText, scrapeSource, decodeEntities };
