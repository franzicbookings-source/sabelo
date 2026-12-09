// WhatsApp webhook: Meta calls this for every message a guest sends.
import * as store from "../lib/store.js";
import { whatsapp, email } from "../lib/send.js";
import { handle } from "../lib/flow.js";
import { env, EVENT } from "../lib/config.js";

function ticketEmail(g, ticketUrl, qrUrl) {
  const first = (g.name || "there").split(" ")[0];
  return email({
    to: g.email,
    subject: `Your seat is confirmed 🎟 ${EVENT.short}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e4e7ec;border-radius:12px;overflow:hidden">
      <div style="background:#0b3fb5;color:#fff;padding:20px">
        <div style="color:#c9dc2b;font-size:11px;font-weight:bold;letter-spacing:2px">MUSIC BUSINESS NETWORK</div>
        <div style="font-size:24px;font-weight:900;margin-top:4px">See you on ${EVENT.dateLong}</div>
      </div>
      <div style="padding:20px;color:#344054;font-size:15px;line-height:1.5">
        Hi ${first},<br>Your free seat at the ${EVENT.name} is confirmed. Show this code at the door:
        <div style="text-align:center;margin:18px 0"><img src="${qrUrl}" width="180" height="180" alt="Ticket QR code"><br>
        <b style="letter-spacing:3px;color:#0a1f5c">${g.code}</b></div>
        📍 ${EVENT.venue}<br>🕕 Arrive ${EVENT.arrive} · starts ${EVENT.starts}<br><br>
        <a href="${ticketUrl}" style="display:inline-block;background:#0a1f5c;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">Open my ticket</a>
        &nbsp;<a href="${EVENT.mapsUrl}" style="color:#0b3fb5">Directions</a>
      </div>
      <div style="padding:12px 20px;font-size:11px;color:#98a2b3;background:#f8f9fb">Concept demo. Not affiliated with Music Business Academy.</div>
    </div>`,
  });
}

export default async function handler(req, res) {
  // Meta checks the webhook once when you save it
  if (req.method === "GET") {
    const q = req.query;
    if (q["hub.mode"] === "subscribe" && q["hub.verify_token"] === env.verify()) {
      return res.status(200).send(q["hub.challenge"]);
    }
    return res.status(403).send("Forbidden");
  }
  if (req.method !== "POST") return res.status(405).end();

  const baseUrl = `https://${req.headers["x-forwarded-host"] || req.headers.host}`;
  try {
    for (const entry of req.body?.entry || []) {
      for (const change of entry.changes || []) {
        const v = change.value || {};
        const names = Object.fromEntries((v.contacts || []).map((c) => [c.wa_id, c.profile?.name]));
        for (const msg of v.messages || []) {
          whatsapp.markRead(msg.id);
          await handle(
            { waId: msg.from, name: names[msg.from] || "Guest", msg },
            { store, wa: whatsapp, email: ticketEmail, baseUrl }
          );
        }
      }
    }
  } catch (e) {
    console.error("webhook error", e);
  }
  // Always 200 so Meta doesn't keep retrying
  res.status(200).send("ok");
}
