// Public seat count for the landing page: GET /api/going
import { allGuests } from "../lib/store.js";
import { EVENT } from "../lib/config.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=60");
  try {
    const going = (await allGuests()).filter((g) => g.state === "confirmed").length;
    res.json({ going, capacity: EVENT.capacity, left: Math.max(0, EVENT.capacity - going) });
  } catch {
    res.json({ going: null, capacity: EVENT.capacity });
  }
}
