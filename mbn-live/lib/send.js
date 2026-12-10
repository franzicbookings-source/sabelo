// Outgoing messages: WhatsApp Cloud API and Resend email.
import { env } from "./config.js";

const GRAPH = "https://graph.facebook.com/v25.0";

async function wa(to, payload) {
  const r = await fetch(`${GRAPH}/${env.phoneId()}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, ...payload }),
  });
  const body = await r.text();
  if (!r.ok) console.error("WhatsApp send failed", r.status, body);
  return r.ok;
}

export const whatsapp = {
  text: (to, body) => wa(to, { type: "text", text: { body, preview_url: true } }),
  // up to 3 reply buttons: [{id, title}] (title max 20 chars)
  buttons: (to, body, buttons) =>
    wa(to, {
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: body },
        action: { buttons: buttons.map((b) => ({ type: "reply", reply: { id: b.id, title: b.title } })) },
      },
    }),
  // a list of up to 10 rows: [{id, title}]
  list: (to, body, buttonLabel, rows) =>
    wa(to, {
      type: "interactive",
      interactive: {
        type: "list",
        body: { text: body },
        action: { button: buttonLabel, sections: [{ title: "Choose one", rows }] },
      },
    }),
  image: (to, link, caption) => wa(to, { type: "image", image: { link, caption } }),
  // An approved message template: the only way to message a guest who hasn't written in 24 hours.
  // params fill {{1}}, {{2}}...; payloads become the quick-reply button ids, in order.
  template: (to, name, params, payloads = []) =>
    wa(to, {
      type: "template",
      template: {
        name,
        language: { code: "en" },
        components: [
          { type: "body", parameters: params.map((text) => ({ type: "text", text: String(text) })) },
          ...payloads.map((payload, i) => ({ type: "button", sub_type: "quick_reply", index: String(i), parameters: [{ type: "payload", payload }] })),
        ],
      },
    }),
  // Marks the message read and shows "typing..." until the reply arrives (max 25 s).
  markRead: (id) =>
    fetch(`${GRAPH}/${env.phoneId()}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.token()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", status: "read", message_id: id, typing_indicator: { type: "text" } }),
    }).catch(() => {}),
  // Download media a guest sent (voice notes): returns { bytes, mime } or null.
  media: async (id) => {
    const auth = { Authorization: `Bearer ${env.token()}` };
    try {
      const meta = await fetch(`${GRAPH}/${id}`, { headers: auth }).then((r) => (r.ok ? r.json() : null));
      if (!meta?.url) return null;
      const r = await fetch(meta.url, { headers: auth });
      if (!r.ok) return null;
      return { bytes: new Uint8Array(await r.arrayBuffer()), mime: meta.mime_type || "audio/ogg" };
    } catch (e) {
      console.error("WhatsApp media download failed", e?.message);
      return null;
    }
  },
};

export async function email({ to, subject, html }) {
  if (!env.resend()) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.resend()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Afri-MasterClass RSVP Demo <onboarding@resend.dev>", to: [to], subject, html }),
  });
  if (!r.ok) console.error("Email send failed", r.status, await r.text());
  return r.ok;
}
