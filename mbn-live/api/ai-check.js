// Check the bot's AI without WhatsApp (PIN protected).
//   GET  /api/ai-check?pin=XXXX&q=Is+there+parking   -> the answer a guest would get
//   POST /api/ai-check?pin=XXXX  {audio: base64, mime} -> the voice note transcript
import { answer, transcribe } from "../lib/ai.js";
import { env } from "../lib/config.js";

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  res.setHeader("Cache-Control", "no-store");
  const t = Date.now();
  if (req.method === "POST") {
    const { audio, mime } = req.body || {};
    if (!audio) return res.status(400).json({ error: "audio" });
    const text = await transcribe(Buffer.from(audio, "base64"), mime || "audio/mpeg");
    return res.status(text ? 200 : 502).json({ ok: Boolean(text), ms: Date.now() - t, text });
  }
  const r = await answer(String(req.query.q || "Is there parking?"), { state: "not started" });
  return res.status(r ? 200 : 502).json({ ok: Boolean(r?.reply), ms: Date.now() - t, ...r });
}
