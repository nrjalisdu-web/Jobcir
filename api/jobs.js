const { SOURCES, scrapeSource } = require("./_shared");

module.exports = async (req, res) => {
  const results = await Promise.allSettled(SOURCES.map((s) => scrapeSource(s)));
  const jobs = []; const sources = []; const seen = new Set();
  results.forEach((r, i) => {
    const src = SOURCES[i];
    if (r.status === "fulfilled") {
      let count = 0;
      for (const j of r.value.jobs) {
        if (seen.has(j.applyUrl)) continue;
        seen.add(j.applyUrl); jobs.push(j); count++;
      }
      sources.push({ name: src.name, url: src.url, ok: true, count });
    } else {
      sources.push({ name: src.name, url: src.url, ok: false, count: 0, error: String(r.reason && r.reason.message || r.reason) });
    }
  });
  // deadline first (soonest), then the rest
  jobs.sort((a, b) => (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31"));
  res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=3600");
  res.status(200).json({ jobs, sources, fetchedAt: new Date().toISOString() });
};
