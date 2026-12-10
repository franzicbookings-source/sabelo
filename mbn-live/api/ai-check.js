// Check the bot's AI without WhatsApp (PIN protected).
//   GET  /api/ai-check?pin=XXXX&q=Is+there+parking   -> the answer a guest would get
//   GET  /api/ai-check?pin=XXXX&stt=1                 -> sends a second of silence to the voice model
//   POST /api/ai-check?pin=XXXX  {audio: base64, mime} -> the voice note transcript
//   Add &model=creator/name to try another model.
import { answer, transcribe } from "../lib/ai.js";
import { env } from "../lib/config.js";

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  res.setHeader("Cache-Control", "no-store");
  const t = Date.now();
  if (req.method === "POST") {
    const { audio, mime } = req.body || {};
    if (!audio) return res.status(400).json({ error: "audio" });
    const text = await transcribe(Buffer.from(audio, "base64"), mime || "audio/mpeg", req.query.model);
    return res.status(text ? 200 : 502).json({ ok: Boolean(text), ms: Date.now() - t, text });
  }
  if (req.query.stt) {
    const text = await transcribe(silence(), "audio/wav", req.query.model);
    return res.json({ ms: Date.now() - t, text, note: "Silence: an empty text is fine. Errors are in the logs." });
  }
  const r = await answer(String(req.query.q || "Is there parking?"), { state: "not started", model: req.query.model });
  return res.status(r ? 200 : 502).json({ ok: Boolean(r?.reply), ms: Date.now() - t, ...r });
}

// One second of 16 kHz mono silence as a WAV file.
function silence() {
  const n = 16000 * 2, b = Buffer.alloc(44 + n);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(16000, 24); b.writeUInt32LE(32000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(n, 40);
  return b;
}
