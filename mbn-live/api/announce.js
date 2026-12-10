// Announcements from the dashboard's Updates tab (PIN protected). POST JSON to /api/announce?pin=PIN:
//   { kind: "venue", venue, time, mapsUrl }  saves the venue and time, then messages every confirmed guest
//   { kind: "lineup", text }                 messages everyone who asked for the line-up (LINEUP)
//   { kind: "reset" }                        venue and time go back to "to be confirmed" (demo)
import * as store from "../lib/store.js";
import { whatsapp } from "../lib/send.js";
import { announceVenue, announceLineup } from "../lib/announce.js";
import { env } from "../lib/config.js";

const clean = (s, max) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  res.setHeader("Cache-Control", "no-store");
  const b = req.body || {};
  const deps = { store, wa: whatsapp };

  if (b.kind === "venue") {
    const venue = clean(b.venue, 120);
    const time = clean(b.time, 40);
    const mapsUrl = clean(b.mapsUrl, 500);
    if (!venue) return res.status(400).json({ error: "Add the venue." });
    if (mapsUrl && !/^https:\/\/\S+$/.test(mapsUrl)) return res.status(400).json({ error: "The map link should start with https://" });
    return res.json(await announceVenue({ venue, time, mapsUrl }, deps));
  }
  if (b.kind === "lineup") {
    const text = String(b.text ?? "").trim().slice(0, 700);
    if (!text) return res.status(400).json({ error: "Add the line-up message." });
    return res.json(await announceLineup(text, deps));
  }
  if (b.kind === "reset") {
    await store.saveEvent({});
    return res.json({ reset: true });
  }
  res.status(400).json({ error: "Unknown kind" });
}
