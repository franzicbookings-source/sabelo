// WhatsApp number setup and health (PIN protected). Runs from Vercel because it holds the token.
//   GET /api/wa-setup?pin=XXXX                          -> number status and webhook subscription
//   GET /api/wa-setup?pin=XXXX&action=subscribe         -> send this WhatsApp account's messages to the webhook
//   GET /api/wa-setup?pin=XXXX&action=register&code=NNNNNN -> register the number for the Cloud API (6-digit PIN)
import { env } from "../lib/config.js";

const GRAPH = "https://graph.facebook.com/v25.0";
const call = async (path, method = "GET", body) => {
  const r = await fetch(`${GRAPH}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${env.token()}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => null) };
};

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  res.setHeader("Cache-Control", "no-store");
  const phone = env.phoneId();
  const waba = process.env.WHATSAPP_WABA_ID;
  const { action, code } = req.query;

  if (action === "subscribe") return res.json(await call(`${waba}/subscribed_apps`, "POST"));
  if (action === "register") {
    if (!/^\d{6}$/.test(String(code))) return res.status(400).json({ error: "code must be 6 digits" });
    return res.json(await call(`${phone}/register`, "POST", { messaging_product: "whatsapp", pin: String(code) }));
  }
  const [number, apps] = await Promise.all([
    call(`${phone}?fields=display_phone_number,verified_name,name_status,status,platform_type,code_verification_status,quality_rating,messaging_limit_tier`),
    waba ? call(`${waba}/subscribed_apps`) : null,
  ]);
  res.json({ number, apps });
}
