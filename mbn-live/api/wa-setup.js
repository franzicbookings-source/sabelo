// WhatsApp number setup and health (PIN protected). Runs from Vercel because it holds the token.
//   GET /api/wa-setup?pin=XXXX                          -> number status and webhook subscription
//   GET /api/wa-setup?pin=XXXX&action=subscribe         -> send this WhatsApp account's messages to the webhook
//   GET /api/wa-setup?pin=XXXX&action=register&code=NNNNNN -> register the number for the Cloud API (6-digit PIN)
//   GET /api/wa-setup?pin=XXXX&action=templates         -> submit the announcement templates to Meta for approval
import { env } from "../lib/config.js";
import { TEMPLATES } from "../lib/announce.js";

// The announcement templates (lib/announce.js sends them; the wording matches its fallback messages).
const templateDefs = () => [
  {
    name: TEMPLATES.venue(),
    language: "en",
    category: "UTILITY",
    components: [
      {
        type: "BODY",
        text: "Hi {{1}}, the venue and time for {{2}} are confirmed.\n\nDate: {{3}}\nVenue: {{4}}\nTime: {{5}}\n\nWill you still be joining us?",
        example: { body_text: [["Thandi", "Afri-MasterClass 2027", "Wednesday 31 March 2027", "Main hall, Johannesburg", "09:00"]] },
      },
      { type: "BUTTONS", buttons: [{ type: "QUICK_REPLY", text: "I'll be there" }, { type: "QUICK_REPLY", text: "I can't make it" }] },
    ],
  },
  {
    name: TEMPLATES.lineup(),
    language: "en",
    category: "UTILITY",
    components: [
      {
        type: "BODY",
        text: "Hi {{1}}, the line-up for {{2}} has been announced.\n\n{{3}}\n\nReply STOP to stop these alerts.",
        example: { body_text: [["Thandi", "Afri-MasterClass 2027", "The full programme is now on the event page."]] },
      },
    ],
  },
];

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
  if (action === "templates") {
    if (!waba) return res.status(400).json({ error: "WHATSAPP_WABA_ID is not set" });
    return res.json(await Promise.all(templateDefs().map((t) => call(`${waba}/message_templates`, "POST", t))));
  }
  if (action === "register") {
    if (!/^\d{6}$/.test(String(code))) return res.status(400).json({ error: "code must be 6 digits" });
    return res.json(await call(`${phone}/register`, "POST", { messaging_product: "whatsapp", pin: String(code) }));
  }
  const names = templateDefs().map((t) => t.name);
  const [number, apps, templates] = await Promise.all([
    call(`${phone}?fields=display_phone_number,verified_name,name_status,status,platform_type,code_verification_status,quality_rating,messaging_limit_tier`),
    waba ? call(`${waba}/subscribed_apps`) : null,
    waba ? call(`${waba}/message_templates?fields=name,status,category,rejected_reason&limit=100`) : null,
  ]);
  const ours = templates?.body?.data?.filter((t) => names.includes(t.name)) ?? templates;
  res.json({ number, apps, templates: ours });
}
