// Designed ticket image: /api/ticket-image?c=CODE  (PNG, sent in WhatsApp)
import { findByCode } from "../lib/store.js";
import { ticketPng } from "../lib/ticketImage.js";

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const g = code ? await findByCode(code).catch(() => null) : null;
  if (!g) return res.status(404).send("not found");
  const png = await ticketPng(g);
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(png);
}
