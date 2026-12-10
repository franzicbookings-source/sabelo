// Designed ticket image: /api/ticket-image?c=CODE  (PNG, sent in WhatsApp)
import { findByCode } from "../lib/store.js";
import { ticketPng } from "../lib/ticketImage.js";

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const g = code ? await findByCode(code).catch(() => null) : null;
  if (!g) return res.status(404).send("not found");
  const png = await ticketPng(g);
  res.setHeader("Content-Type", "image/png");
  // The CDN keeps the drawn ticket, so WhatsApp fetches it instantly (a code always shows the same guest).
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=86400");
  res.status(200).send(png);
}
