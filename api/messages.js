export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(500).json({ error: "Database environment variables missing" });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  try {
    if (req.method === "GET") {
      const response = await fetch(`${url}/lrange/yamal_messages/0/199`, { headers });
      const data = await response.json();

      const messages = (data.result || [])
        .map((item) => {
          let parsed = item;
          while (typeof parsed === "string") {
            try {
              parsed = JSON.parse(parsed);
            } catch {
              break;
            }
          }
          if (!parsed || typeof parsed !== "object" || !parsed.text) return null;
          return {
            name: String(parsed.name || ""),
            role: String(parsed.role || ""),
            text: String(parsed.text || ""),
            ts: Number(parsed.ts) || Date.now(),
          };
        })
        .filter(Boolean);

      return res.status(200).json({
        total: messages.length,
        messages,
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;

      // فحص الحقل المخفي لمكافحة السبام
      if (body.website) {
        return res.status(200).json({ ok: true });
      }

      const name = String(body.name || "").trim().slice(0, 60);
      const role = String(body.role || "").trim().slice(0, 40);
      const text = String(body.text || "").trim().slice(0, 500);
      const ts = Number(body.ts) || Date.now();

      if (!name || !text) {
        return res.status(400).json({ error: "Name and text are required" });
      }

      const entry = { name, role, text, ts };

      await fetch(
        `${url}/lpush/yamal_messages/${encodeURIComponent(JSON.stringify(entry))}`,
        { method: "POST", headers }
      );

      await fetch(`${url}/ltrim/yamal_messages/0/199`, {
        method: "POST",
        headers,
      });

      return res.status(201).json({ ok: true, entry });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}