// GET /api/cron — সোর্সগুলো চেক/ওয়ার্ম করে হেলথ সামারি দেয়।
// Vercel Cron ও GitHub Actions দুটোই এটাকে ডাকে। CRON_SECRET সেট থাকলে
// Authorization: Bearer <secret> অথবা ?key=<secret> ছাড়া চলবে না।
const { SOURCES } = require("../lib/sources");
const { fetchAllJobs } = require("../lib/parse");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = (req.headers && req.headers.authorization) || "";
    const key = (req.query && req.query.key) || "";
    if (auth !== `Bearer ${secret}` && key !== secret) {
      return res.status(401).json({ ok: false, error: "unauthorized" });
    }
  }
  const started = Date.now();
  const { jobs, sources } = await fetchAllJobs(SOURCES);
  // নিজের /api/jobs ক্যাশ ওয়ার্ম করার চেষ্টা (হোস্ট জানা থাকলে)
  const host = req.headers && (req.headers["x-forwarded-host"] || req.headers.host);
  if (host) {
    try { await fetch(`https://${host}/api/jobs`, { headers: { "User-Agent": "chakri-khobor-cron" } }); } catch {}
  }
  res.status(200).json({
    ok: true, totalJobs: jobs.length,
    sourcesOk: sources.filter((s) => s.ok).length,
    sourcesFailed: sources.filter((s) => !s.ok).map((s) => s.name),
    sources, tookMs: Date.now() - started, checkedAt: new Date().toISOString(),
  });
};
