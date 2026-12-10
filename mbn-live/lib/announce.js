// Announcements from the dashboard: tell every confirmed guest when the venue and time are set,
// and everyone who asked for the line-up when it is out. Pure logic: store and wa are passed in,
// so tests can mock them. Guests reply with the buttons, which lib/flow.js handles (upd_yes, upd_no).
import { EVENT } from "./config.js";

// Message templates (approved by Meta) reach guests who haven't written in the last 24 hours.
// /api/wa-setup?pin=PIN&action=templates creates them.
export const TEMPLATES = {
  venue: () => process.env.WA_TEMPLATE_VENUE || "am_venue_update",
  lineup: () => process.env.WA_TEMPLATE_LINEUP || "am_lineup_update",
};

const UPDATE_BUTTONS = [
  { id: "upd_yes", title: "I'll be there" },
  { id: "upd_no", title: "I can't make it" },
];
const firstName = (g) => (g.name || "there").split(" ")[0];
// Template values can't hold line breaks
const oneLine = (t) => String(t || "").replace(/\s*\n+\s*/g, " · ").replace(/\s{2,}/g, " ").trim();

export const venueText = (first) =>
  `Hi ${first}, the venue and time for ${EVENT.name} are confirmed.\n\nDate: ${EVENT.dateLong}\nVenue: ${EVENT.venue}\nTime: ${EVENT.time || "To be confirmed"}\n\nWill you still be joining us?`;
export const lineupText = (first, text) =>
  `Hi ${first}, the line-up for ${EVENT.name} has been announced.\n\n${String(text).trim()}\n\nReply STOP to stop these alerts.`;

// Try the template first; if it isn't approved yet, send the same words as a normal message,
// which reaches guests who wrote in the last 24 hours. Resolves to "template", "message" or "failed".
async function deliver(wa, to, name, params, payloads, fallback) {
  if (await wa.template(to, name, params, payloads)) return "template";
  if (await fallback()) return "message";
  return "failed";
}

async function sendAll(guests, one, store) {
  const out = { total: guests.length, template: 0, message: 0, failed: 0 };
  for (let i = 0; i < guests.length; i += 8) {
    await Promise.all(
      guests.slice(i, i + 8).map(async (g) => {
        const [how, what] = await one(g).catch(() => ["failed"]);
        out[how]++;
        if (how === "failed") return;
        g.history = g.history || [];
        g.history.push({ at: new Date().toISOString(), what });
        await store.saveGuest(g).catch((e) => console.error("save after announcement failed", e?.message));
      })
    );
  }
  return out;
}

export async function announceVenue({ venue, time, mapsUrl }, { store, wa }) {
  await store.saveEvent({ venue: oneLine(venue), time: oneLine(time), mapsUrl: mapsUrl || "" });
  const guests = (await store.allGuests()).filter((g) => g.state === "confirmed");
  return sendAll(
    guests,
    async (g) => {
      const first = firstName(g);
      const how = await deliver(
        wa,
        g.waId,
        TEMPLATES.venue(),
        [first, EVENT.name, EVENT.dateLong, EVENT.venue, EVENT.time || "To be confirmed"],
        UPDATE_BUTTONS.map((b) => b.id),
        () => wa.buttons(g.waId, venueText(first), UPDATE_BUTTONS)
      );
      return [how, "was sent the venue and time"];
    },
    store
  );
}

export async function announceLineup(text, { store, wa }) {
  const guests = (await store.allGuests()).filter((g) => g.lineupAlert);
  return sendAll(
    guests,
    async (g) => {
      const first = firstName(g);
      const how = await deliver(wa, g.waId, TEMPLATES.lineup(), [first, EVENT.name, oneLine(text)], [], () =>
        wa.text(g.waId, lineupText(first, text))
      );
      return [how, "was sent the line-up"];
    },
    store
  );
}
