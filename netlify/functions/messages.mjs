import { getStore } from "@netlify/blobs";

const ROLES = ["طالبة", "منسوبة المدرسة", "ولي أمر", "من مدرسة أخرى"];
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });

export default async (req) => {
  try {
    const store = getStore("wafaa-messages"); // قاعدة بيانات مستقلة لهذه المبادرة فقط
    if (req.method === "GET") {
      const { blobs } = await store.list();
      const keys = blobs.map((b) => b.key).sort().slice(0, 200); // المفاتيح مرتبة من الأحدث
      const rows = await Promise.all(keys.map((k) => store.get(k, { type: "json" }).catch(() => null)));
      return out({ total: blobs.length, messages: rows.filter(Boolean) });
    }
    if (req.method === "POST") {
      let b;
      try { b = await req.json(); } catch { return out({ error: "bad" }, 400); }
      if (b.website) return out({ ok: true }); // فخ للروبوتات
      const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 30);
      const text = String(b.text || "").trim().slice(0, 300);
      const role = ROLES.includes(b.role) ? b.role : "";
      if (!name || !text || !role) return out({ error: "invalid" }, 400);
      const ts = Date.now();
      const key = String(9999999999999 - ts).padStart(13, "0") + "-" + Math.random().toString(36).slice(2, 7);
      await store.setJSON(key, { name, role, text, ts });
      return out({ ok: true });
    }
    return out({ error: "method" }, 405);
  } catch (e) {
    return out({ error: "server", detail: String((e && e.message) || e) }, 500);
  }
};
