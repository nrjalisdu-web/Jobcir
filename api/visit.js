// /api/visit — ভিজিটর কাউন্টার
// POST = একবার বাড়াও (ব্রাউজার সেশনপ্রতি একবার, ফ্রন্টএন্ড গার্ড দেয়), GET = শুধু পড়ো।
// সেটআপ: (১) Upstash Redis (ফ্রি, সুপারিশকৃত): UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
//        (২) Supabase: SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (+ supabase-counter.sql চালাতে হবে)
// কোনোটাই না থাকলে ভুয়া সংখ্যা দেখানো হয় না — {count:null, mode:"not-configured"} ফেরত যায়।

async function upstash(cmd) {
  const base = process.env.UPSTASH_REDIS_REST_URL.replace(/\/$/, "");
  const r = await fetch(`${base}/${cmd}`, { headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` } });
  const j = await r.json();
  return j && j.result != null ? Number(j.result) : null;
}
async function supabase(increment) {
  const base = process.env.SUPABASE_URL.replace(/\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  if (increment) {
    const r = await fetch(`${base}/rest/v1/rpc/increment_visit_counter`, { method: "POST", headers, body: "{}" });
    const j = await r.json();
    return typeof j === "number" ? j : null;
  }
  const r = await fetch(`${base}/rest/v1/visit_counter?id=eq.1&select=count`, { headers });
  const j = await r.json();
  return Array.isArray(j) && j[0] ? Number(j[0].count) : null;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const increment = req.method === "POST";
  try {
    if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
      const count = await upstash(increment ? "incr/chakri-khobor:visits" : "get/chakri-khobor:visits");
      return res.status(200).json({ count: count == null ? 0 : count, mode: "upstash" });
    }
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const count = await supabase(increment);
      return res.status(200).json({ count, mode: "supabase" });
    }
    return res.status(200).json({ count: null, mode: "not-configured" });
  } catch (e) {
    return res.status(200).json({ count: null, mode: "error", detail: String(e && e.message || e).slice(0, 100) });
  }
};
