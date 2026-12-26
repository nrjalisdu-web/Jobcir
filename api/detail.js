const { SOURCES, fetchText, stripTags, extractLinks, datesFromText } = require("./_shared");

const ALLOWED_SUFFIXES = [".gov.bd", ".ac.bd", ".edu.bd", "bdjobs.com"];
function allowed(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (SOURCES.some((s) => new URL(s.url).hostname.toLowerCase() === host)) return true;
    return ALLOWED_SUFFIXES.some((suf) => host === suf.replace(/^\./, "") || host.endsWith(suf));
  } catch { return false; }
}

module.exports = async (req, res) => {
  const url = (req.query && req.query.url) || "";
  if (!url || !allowed(url)) {
    return res.status(403).json({ error: "এই হোস্ট অনুমোদিত নয় (শুধু অফিসিয়াল সোর্স)" });
  }
  if (/\.pdf($|\?)/i.test(url)) return res.status(200).json({ isPdf: true, url });
  try {
    const { html, finalUrl } = await fetchText(url, 12000);
    const text = stripTags(html).slice(0, 12000);
    const links = extractLinks(html, finalUrl);
    const pdfLinks = links.filter((l) => /\.pdf($|\?)/i.test(l.href))
      .slice(0, 5).map((l) => ({ label: l.text.slice(0, 80) || "PDF বিজ্ঞপ্তি", url: l.href }));
    const applyLinks = links.filter((l) => /apply|আবেদন|registration|নিবন্ধন/i.test(l.text) && !/login|sign in/i.test(l.text))
      .slice(0, 3).map((l) => ({ label: l.text.slice(0, 80), url: l.href }));
    const { deadline, startDate, examDate } = datesFromText(text);
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=7200");
    res.status(200).json({ isPdf: false, url: finalUrl, text, pdfLinks, applyLinks, deadline, startDate, examDate });
  } catch (e) {
    res.status(502).json({ error: "অফিসিয়াল পেজ থেকে বিবরণ আনা যায়নি" });
  }
};
