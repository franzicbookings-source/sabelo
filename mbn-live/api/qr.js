// QR code image for a ticket: /api/qr?c=CODE  (PNG, used in WhatsApp and email)
import QRCode from "qrcode";
import { EVENT } from "../lib/config.js";

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  if (!code) return res.status(400).send("missing code");
  const png = await QRCode.toBuffer(`${EVENT.code}-${code}`, {
    width: 600,
    margin: 3,
    color: { dark: "#0e1424", light: "#ffffffff" },
  });
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.status(200).send(png);
}
