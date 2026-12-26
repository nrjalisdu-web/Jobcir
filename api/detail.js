// GET /api/detail?url=... — অফিসিয়াল পেজের বিস্তারিত বিবরণ
// SSRF-সুরক্ষা: শুধু lib/sources.js-এ থাকা হোস্টনেমই অনুমোদিত।
const { SOURCES } = require("../lib/sources");
const { fetchText, stripTags, extractDates } = require("../lib/parse");

function allowedHosts() {
  const set = new Set();
  for (const s of SOURCES) {
    try {
      const h = new URL(s.url).hostname.toLowerCase();
      set.add(h);
      set.add(h.startsWith("www.") ? h.slice(4) : "www." + h);
    } catch {}
  }
  return set;
}

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const url = (req.query && req.query.url) || "";
  let target;
  try { target = new URL(url); } catch { return res.status(400).json({ error: "ভুল URL" }); }
  if (!/^https?:$/.test(target.protocol) || !allowedHosts().has(target.hostname.toLowerCase())) {
    return res.status(403).json({ error: "এই হোস্ট অনুমোদিত নয় (শুধু অফিসিয়াল সোর্স)" });
  }
  if (/\.pdf($|\?)/i.test(target.href)) {
    return res.status(200).json({ isPdf: true, url: target.href });
  }
  try {
    const r = await fetchText(target.href, 9000);
    if (!r.ok) return res.status(502).json({ error: "অফিসিয়াল পেজটি এখন খুলছে না (HTTP " + r.status + ")", url: target.href });
    if (/pdf/i.test(r.contentType)) return res.status(200).json({ isPdf: true, url: target.href });
    const text = stripTags(r.text).slice(0, 8000);
    const dates = extractDates(text);
    // PDF ও আবেদন লিংক
    const pdfLinks = [], applyLinks = [];
    const re = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(r.text)) && pdfLinks.length + applyLinks.length < 30) {
      let abs; try { abs = new URL(m[1], target.href); } catch { continue; }
      const label = stripTags(m[2]).replace(/\s+/g, " ").trim().slice(0, 90);
      if (/\.pdf($|\?)/i.test(abs.href) && !pdfLinks.some((p) => p.url === abs.href)) pdfLinks.push({ label: label || "PDF বিজ্ঞপ্তি", url: abs.href });
      else if (/আবেদন|apply|application form/i.test(label + abs.pathname) && !applyLinks.some((p) => p.url === abs.href)) applyLinks.push({ label: label || "আবেদন করুন", url: abs.href });
    }
    const titleMatch = r.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({
      isPdf: false, url: target.href,
      title: titleMatch ? stripTags(titleMatch[1]).slice(0, 200) : "",
      text, pdfLinks: pdfLinks.slice(0, 10), applyLinks: applyLinks.slice(0, 10),
      deadline: dates.deadline, startDate: dates.startDate, examDate: dates.examDate,
    });
  } catch (e) {
    res.status(502).json({ error: "অফিসিয়াল পেজ আনা যায়নি", url: target.href, detail: String(e && e.message || e).slice(0, 120) });
  }
};
