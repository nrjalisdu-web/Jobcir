// Visitor counter. Uses Upstash/Vercel KV REST if env vars are set:
//   KV_REST_API_URL + KV_REST_API_TOKEN  (or UPSTASH_REDIS_REST_URL/TOKEN)
// Without them, returns count:null and the frontend shows a local count.
module.exports = async (req, res) => {
  const base = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  res.setHeader("Cache-Control", "no-store");
  if (!base || !token) return res.status(200).json({ count: null, mode: "not-configured" });
  try {
    const cmd = req.method === "POST" ? "incr" : "get";
    const r = await fetch(`${base}/${cmd}/ck-visitors`, { headers: { Authorization: `Bearer ${token}` } });
    const data = await r.json();
    const count = data && data.result != null ? Number(data.result) : null;
    res.status(200).json({ count, mode: "kv" });
  } catch {
    res.status(200).json({ count: null, mode: "error" });
  }
};
