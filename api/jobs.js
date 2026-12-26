// GET /api/jobs — সব অফিসিয়াল সোর্স থেকে লাইভ চাকরির সার্কুলার
// Vercel CDN ক্যাশ (s-maxage=3600) থাকায় প্রতি ঘণ্টায় অটো-রিফ্রেশ হয়, ডাটাবেস লাগে না।
const { SOURCES } = require("../lib/sources");
const { fetchAllJobs } = require("../lib/parse");

module.exports = async (req, res) => {
  try {
    const { jobs, sources } = await fetchAllJobs(SOURCES);
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200).json({ jobs, sources, total: jobs.length, fetchedAt: new Date().toISOString() });
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(500).json({ jobs: [], sources: [], error: "সোর্স থেকে তথ্য আনা যায়নি", detail: String(e && e.message || e) });
  }
};
