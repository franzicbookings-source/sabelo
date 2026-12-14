// WhatsApp webhook: Meta calls this for every message a guest sends.
import * as store from "../lib/store.js";
import { whatsapp, email } from "../lib/send.js";
import { handle } from "../lib/flow.js";
import * as ai from "../lib/ai.js";
import { env, EVENT } from "../lib/config.js";

function ticketEmail(g, ticketUrl, qrUrl) {
  const first = (g.name || "there").split(" ")[0];
  const F = "font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const row = (k, v) => `<tr><td style="padding:12px 0;border-top:1px solid #e4e6eb;color:#8a93a6;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;width:110px">${k}</td><td style="padding:12px 0;border-top:1px solid #e4e6eb;color:#0e1424;font-size:15px">${v}</td></tr>`;
  return email({
    to: g.email,
    subject: `Your seat is confirmed: ${EVENT.short}`,
    html: `<div style="background:#f5f5f1;padding:32px 12px;${F}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e6eb">
    <tr><td style="background:#f01a3e;padding:28px 32px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#d4f0dd;color:#1a1014;font-family:Georgia,'Times New Roman',serif;font-size:13px;width:30px;height:30px;text-align:center;border-radius:8px">AM</td>
        <td style="padding-left:10px;color:#ffffff;font-size:14px;font-weight:600">Afri-MasterClass</td>
      </tr></table>
      <div style="color:#d4f0dd;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;margin-top:28px">Seat confirmed</div>
      <div style="color:#ffffff;font-size:28px;font-weight:600;letter-spacing:-0.5px;line-height:1.2;margin-top:6px">See you there, ${first}.</div>
    </td></tr>
    <tr><td style="padding:28px 32px 8px;color:#2a3245;font-size:15px;line-height:1.6">
      Your seat at ${EVENT.name} is reserved. Present the code below at the door.
    </td></tr>
    <tr><td align="center" style="padding:20px 32px">
      <img src="${qrUrl}" width="180" height="180" alt="Ticket QR code" style="display:block;border:0">
      <div style="font-size:18px;font-weight:600;letter-spacing:6px;color:#0e1424;margin-top:14px">${g.code}</div>
    </td></tr>
    <tr><td style="padding:8px 32px 8px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row("Guest", `${g.name}${g.role ? " · " + g.role : ""}`)}
        ${row("Date", EVENT.dateLong)}
        ${row("Venue", EVENT.details)}
      </table>
    </td></tr>
    <tr><td style="padding:20px 32px 32px">
      <a href="${ticketUrl}" style="display:inline-block;background:#1a1014;color:#ffffff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px">View ticket</a>
      ${EVENT.mapsUrl ? `<a href="${EVENT.mapsUrl}" style="display:inline-block;color:#1a1014;padding:14px 12px;text-decoration:none;font-weight:600;font-size:14px">Get directions</a>` : ""}
    </td></tr>
    <tr><td style="padding:18px 32px;background:#fafafa;border-top:1px solid #e4e6eb;color:#8a93a6;font-size:12px;line-height:1.6">
      Can't make it? Reply "Can't attend" on WhatsApp to release your seat for someone on the waitlist.<br>Concept demo. Not affiliated with Afri-MasterClass.
    </td></tr>
  </table>
</div>`,
  });
}

function releasedEmail(g) {
  const first = (g.name || "there").split(" ")[0];
  const F = "font-family:Inter,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
  const rsvp = `https://wa.me/${"27643204303"}?text=RSVP%20${EVENT.code}`;
  return email({
    to: g.email,
    subject: `Your seat has been released: ${EVENT.short}`,
    html: `<div style="background:#f5f5f1;padding:32px 12px;${F}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e6eb">
    <tr><td style="background:#f01a3e;padding:28px 32px">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="background:#d4f0dd;color:#1a1014;font-family:Georgia,'Times New Roman',serif;font-size:13px;width:30px;height:30px;text-align:center;border-radius:8px">AM</td>
        <td style="padding-left:10px;color:#ffffff;font-size:14px;font-weight:600">Afri-MasterClass</td>
      </tr></table>
      <div style="color:#ffffff;font-size:28px;font-weight:600;letter-spacing:-0.5px;line-height:1.2;margin-top:28px">Thanks for letting us know, ${first}.</div>
    </td></tr>
    <tr><td style="padding:28px 32px 8px;color:#2a3245;font-size:15px;line-height:1.6">
      Your seat at ${EVENT.name} has been released and offered to the next guest on the waitlist. Your ticket ${g.code ? `(${g.code}) ` : ""}is no longer valid.
    </td></tr>
    <tr><td style="padding:8px 32px 8px;color:#2a3245;font-size:15px;line-height:1.6">
      If your plans change, you can reserve again on WhatsApp while seats are available.
    </td></tr>
    <tr><td style="padding:20px 32px 32px">
      <a href="${rsvp}" style="display:inline-block;background:#1a1014;color:#ffffff;padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px">Reserve again</a>
    </td></tr>
    <tr><td style="padding:18px 32px;background:#fafafa;border-top:1px solid #e4e6eb;color:#8a93a6;font-size:12px;line-height:1.6">
      Concept demo. Not affiliated with Afri-MasterClass.
    </td></tr>
  </table>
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
    // Demo reset: /api/webhook?pin=PIN&wipe=1 clears every RSVP. It lives here so the
    // webhook's in-memory cache is cleared too.
    if (q.wipe && String(q.pin) === env.pin()) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ deleted: await store.wipeAll() });
    }
    // Demo: /api/webhook?pin=PIN&remove=ID removes one guest (ID as the dashboard shows it).
    if (q.remove && String(q.pin) === env.pin()) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ deleted: await store.removeGuest(String(q.remove)) });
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
          await store.loadEvent();
          await handle(
            { waId: msg.from, name: names[msg.from] || "Guest", msg },
            { store, wa: whatsapp, email: ticketEmail, releasedEmail, baseUrl, ai }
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
