// Door check-in: POST {code, pin}
import { findByCode, saveGuest } from "../lib/store.js";
import { env } from "../lib/config.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { code: raw, pin } = req.body || {};
  if (String(pin) !== env.pin()) return res.status(401).json({ result: "pin" });
  const code = String(raw || "").toUpperCase().replace(/^[A-Z]+\d*-/, "").replace(/[^A-Z0-9]/g, "");
  const g = code ? await findByCode(code) : null;
  if (!g) return res.json({ result: "invalid" });
  if (g.state === "released") return res.json({ result: "released", name: g.name });
  if (g.state !== "confirmed") return res.json({ result: "invalid" });
  if (g.checkedInAt) return res.json({ result: "duplicate", name: g.name, role: g.role, at: g.checkedInAt });
  g.checkedInAt = new Date().toISOString();
  g.history = [...(g.history || []), { at: g.checkedInAt, what: "checked in at the door" }];
  await saveGuest(g);
  res.json({ result: "ok", name: g.name, role: g.role });
}
