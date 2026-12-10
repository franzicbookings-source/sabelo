// Public seat count and announced venue for the landing page: GET /api/going
import { allGuests, loadEvent } from "../lib/store.js";
import { EVENT } from "../lib/config.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
  try {
    const [guests] = await Promise.all([allGuests(), loadEvent()]);
    const going = guests.filter((g) => g.state === "confirmed").length;
    const event = EVENT.announced ? { venue: EVENT.venue, time: EVENT.time, mapsUrl: EVENT.mapsUrl } : null;
    res.json({ going, capacity: EVENT.capacity, left: Math.max(0, EVENT.capacity - going), event });
  } catch {
    res.json({ going: null, capacity: EVENT.capacity });
  }
}
