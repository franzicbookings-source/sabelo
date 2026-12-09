// Organiser data: GET /api/stats?pin=XXXX  (add &csv=1 for a spreadsheet)
import { allGuests } from "../lib/store.js";
import { env, EVENT, ROLES } from "../lib/config.js";

const mask = (n) => (n ? n.slice(0, -7) + "•••" + n.slice(-4) : "");

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  res.setHeader("Cache-Control", "no-store");
  const guests = await allGuests();
  const confirmed = guests.filter((g) => g.state === "confirmed");

  if (req.query.csv) {
    const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const rows = [["name", "phone", "role", "email", "status", "ticket", "checked_in", "opt_in"].join(",")];
    for (const g of guests)
      rows.push([g.name, "+" + g.waId, g.role, g.email, g.state, g.code, g.checkedInAt || "", g.optin ? "yes" : "no"].map(q).join(","));
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", 'attachment; filename="mbn30-guest-list.csv"');
    return res.send(rows.join("\n"));
  }

  const feed = guests
    .flatMap((g) => (g.history || []).map((h) => ({ at: h.at, name: g.name, what: h.what })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 25);

  res.json({
    event: EVENT,
    rsvps: confirmed.length,
    checkedIn: confirmed.filter((g) => g.checkedInAt).length,
    released: guests.filter((g) => g.state === "released").length,
    inProgress: guests.filter((g) => ["asked", "role", "email", "optin"].includes(g.state)).length,
    optIn: confirmed.filter((g) => g.optin).length,
    withEmail: confirmed.filter((g) => g.email).length,
    roles: ROLES.map((r) => ({ title: r.title, count: confirmed.filter((g) => g.role === r.title).length })),
    guests: guests
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
      .map((g) => ({ name: g.name, phone: mask(g.waId), role: g.role, state: g.state, code: g.code, checkedInAt: g.checkedInAt })),
    feed,
  });
}
