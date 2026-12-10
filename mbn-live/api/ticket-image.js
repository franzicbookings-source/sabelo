// Designed ticket image: /api/ticket-image?c=CODE  (PNG, sent in WhatsApp)
import { findByCode, loadEvent } from "../lib/store.js";
import { ticketPng } from "../lib/ticketImage.js";

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const [g] = await Promise.all([code ? findByCode(code).catch(() => null) : null, loadEvent()]);
  if (!g) return res.status(404).send("not found");
  const png = await ticketPng(g);
  res.setHeader("Content-Type", "image/png");
  // The CDN keeps the drawn ticket, so WhatsApp fetches it instantly. A code always shows the same
  // guest, and the bot adds &v=<announcement> to the link, so a new venue gets a fresh image.
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=86400");
  res.status(200).send(png);
}
