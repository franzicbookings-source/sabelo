// AI for the WhatsApp bot: answers free-typed questions and transcribes voice notes.
// Runs through Vercel AI Gateway, which signs in with the deployment's own OIDC token,
// so no AI keys are stored. Set ANTHROPIC_API_KEY to call Anthropic directly instead.
import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { EVENT } from "./config.js";

const GATEWAY = "https://ai-gateway.vercel.sh";
// Gateway model ids. Override with env vars (or ?model= on /api/ai-check) to try others.
// Gemini 2.5 Flash runs on the gateway's free monthly credit. With paid credit, set
// AI_MODEL=anthropic/claude-opus-5.5 for better answers, especially in local languages.
const CHAT_MODEL = () => process.env.AI_MODEL || "google/gemini-2.5-flash";
const STT_MODEL = () => process.env.AI_TRANSCRIBE_MODEL || "elevenlabs/scribe-v2";

const direct = () => Boolean(process.env.ANTHROPIC_API_KEY);
const gatewayToken = async () => process.env.AI_GATEWAY_API_KEY || (await getVercelOidcToken());

async function client() {
  if (direct()) return new Anthropic({ timeout: 20_000, maxRetries: 1 });
  return new Anthropic({ apiKey: await gatewayToken(), baseURL: GATEWAY, timeout: 20_000, maxRetries: 1 });
}
const model = (m) => (direct() ? "claude-opus-5-5" : m || CHAT_MODEL());

// Facts the bot may use. Keep in step with lib/config.js and the FAQ in public/index.html.
// Built per message, because the venue and time change when the organisers announce them.
const facts = () => `
Event: ${EVENT.name}, the next edition of Afri-MasterClass, a pan-African platform for the creative, cultural and business economy. In 2027 it brings the creative industry, business, artificial intelligence (AI) and brand building into one room to explore ideas, challenge conventional thinking, unlock opportunities and shape the future of Africa's creative and business economy.
Date: ${EVENT.dateLong}.
${EVENT.announced ? `Venue: ${EVENT.venue}.${EVENT.time ? ` Time: ${EVENT.time}.` : " Time: not announced yet."}${EVENT.mapsUrl ? ` Directions: ${EVENT.mapsUrl}` : ""}` : "Venue and time: not announced yet. Guests who reserve on WhatsApp hear first when they are confirmed."}
Cost: not announced yet. Seats are limited, so an RSVP is required.
How to RSVP: in this WhatsApp chat. No form and no app. Send RSVP to start.
Ticket: arrives in this chat as soon as the guest confirms, with a copy by email if they share an address. Show the QR code at the door.
Bring a friend: every guest needs their own seat. They can reserve by messaging this number with RSVP.
Can't make it: reply "I can't attend" and the seat goes to the next person waiting.
Line-up: speakers have not been announced yet. Reply LINEUP to be told first.
This is a concept demo, not affiliated with or endorsed by Afri-MasterClass or its partners.`.trim();

const system = () => `You are the WhatsApp assistant for an event RSVP. Answer the guest's message using only these facts:

${facts()}

How to reply:
- Reply in the language the guest used (for example English, isiZulu, Sesotho, isiXhosa, Setswana or Afrikaans).
- Be warm, plain and short: one to three sentences. No emojis, no headings, no lists. WhatsApp *bold* is allowed but rarely needed.
- Never invent details: no speaker names, prices, venues, dress codes, food, times or rules beyond the facts. If the facts don't answer it, say you'll pass the question to the organisers, and set needs_organiser to true.
- Don't claim to have done anything (reserved a seat, sent a ticket, changed a booking). The chat buttons do that.
- If the message is a greeting or small talk, reply briefly and point to the next step.

The guest may be partway through reserving a seat. If their message clearly picks one of the current options, set choice to that option's id; otherwise set choice to "". If they are asked for an email and their message contains one (spoken forms like "john at gmail dot com" count), set email to it in normal form; otherwise "".`;

const SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    choice: { type: "string" },
    email: { type: "string" },
    needs_organiser: { type: "boolean" },
  },
  required: ["reply", "choice", "email", "needs_organiser"],
  additionalProperties: false,
};

// question: what the guest said. context: where they are in the conversation.
// Returns { reply, choice, email, needsOrganiser } or null if the AI is unavailable.
export async function answer(question, { name, state, step, options = [], ticketUrl, model: m } = {}) {
  const ctx = [
    `Guest first name: ${name || "unknown"}`,
    `RSVP status: ${state || "not started"}${ticketUrl ? `. Their ticket: ${ticketUrl}` : ""}`,
    step ? `Current step: ${step}` : null,
    options.length ? `Current options: ${options.map((o) => `${o.id} = "${o.title}"`).join("; ")}` : "Current options: none",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const c = await client();
    const res = await c.messages.create({
      model: model(m),
      max_tokens: 2000,
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: system(),
      messages: [{ role: "user", content: `${ctx}\n\nGuest's message:\n${question}` }],
    });
    if (res.stop_reason === "refusal") return null;
    const raw = res.content.find((b) => b.type === "text")?.text || "";
    let out;
    try {
      out = JSON.parse(raw);
    } catch {
      out = { reply: raw, choice: "", email: "", needs_organiser: false };
    }
    const valid = options.some((o) => o.id === out.choice);
    return {
      reply: String(out.reply || "").trim(),
      choice: valid ? out.choice : null,
      email: out.email || null,
      needsOrganiser: Boolean(out.needs_organiser),
    };
  } catch (e) {
    console.error("AI answer failed", e?.status || "", e?.message);
    return null;
  }
}

// Voice note bytes to text. Returns "" if it can't be transcribed.
export async function transcribe(bytes, mime = "audio/ogg", m) {
  try {
    const r = await fetch(`${GATEWAY}/v4/ai/transcription-model`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${await gatewayToken()}`,
        "ai-gateway-protocol-version": "0.0.1",
        "ai-transcription-model-specification-version": "4",
        "ai-model-id": m || STT_MODEL(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ audio: Buffer.from(bytes).toString("base64"), mediaType: mime.split(";")[0] }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!r.ok) {
      console.error("Transcription failed", r.status, (await r.text()).slice(0, 300));
      return "";
    }
    return String((await r.json()).text || "").trim();
  } catch (e) {
    console.error("Transcription failed", e?.message);
    return "";
  }
}
