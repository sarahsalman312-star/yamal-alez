export default async function handler(req, res) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return res.status(500).json({ error: "Database environment variables missing" });
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  try {
    if (req.method === "GET") {
      const response = await fetch(`${url}/lrange/yamal_messages/0/-1`, { headers });
      const data = await response.json();
      const messages = (data.result || []).map((item) =>
        typeof item === "string" ? JSON.parse(item) : item
      );
      return res.status(200).json({ total: messages.length, messages });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const name = (body.name || body.author || "زائر").toString().trim().slice(0, 60);
      const text = (body.message || body.text || body.content || "").toString().trim().slice(0, 500);

      if (!text) {
        return res.status(400).json({ error: "Message is required" });
      }

      const entry = {
        id: Date.now().toString(),
        name,
        message: text,
        text,
        createdAt: new Date().toISOString(),
      };

      await fetch(`${url}/lpush/yamal_messages`, {
        method: "POST",
        headers,
        body: JSON.stringify([JSON.stringify(entry)]),
      });

      return res.status(201).json({ ok: true, entry });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}