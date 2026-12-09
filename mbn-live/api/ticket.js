// Ticket page: /t/CODE
import QRCode from "qrcode";
import { findByCode } from "../lib/store.js";
import { EVENT } from "../lib/config.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const g = code ? await findByCode(code).catch(() => null) : null;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (!g) return res.status(404).send(page(`<div class="card"><h2>Ticket not found</h2><p>Check the link, or send RSVP on WhatsApp.</p></div>`));
  const qr = await QRCode.toString(`MBN30-${g.code}`, { type: "svg", margin: 1, color: { dark: "#0a1f5c", light: "#ffffff" } });
  const status =
    g.state === "released" ? `<div class="st bad">Seat released</div>` :
    g.checkedInAt ? `<div class="st ok">Checked in ✓</div>` : `<div class="st">Valid ticket</div>`;
  res.status(200).send(
    page(`<div class="card">
      <div class="top"><small>MUSIC BUSINESS NETWORK · 30TH EDITION</small><h1>${esc(g.name)}</h1><p>${esc(g.role || "Guest")}</p></div>
      <div class="qr">${qr}</div>
      <div class="code">${esc(g.code)}</div>${status}
      <div class="grid"><div><small>DATE</small><b>${EVENT.dateShort}</b></div><div><small>ARRIVE</small><b>${EVENT.arrive}</b></div><div><small>VENUE</small><b>Artistry</b></div><div><small>ENTRY</small><b>FREE</b></div></div>
      <a class="btn" href="${EVENT.mapsUrl}">📍 Directions</a>
      <a class="btn alt" href="#" onclick="alert('In the full version this adds the ticket to Google Wallet / Apple Wallet.');return false">Add to Wallet</a>
    </div>`)
  );
}

function page(body) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your MBN ticket</title><style>
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:linear-gradient(160deg,#0b3fb5,#041a57);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:16px}
.card{background:#fff;border-radius:20px;max-width:360px;width:100%;overflow:hidden;text-align:center;padding-bottom:16px;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.top{background:#0b3fb5;color:#fff;padding:18px}.top small{color:#c9dc2b;font-weight:800;font-size:10px;letter-spacing:2px}
.top h1{margin:6px 0 2px;font-size:24px;font-weight:900}.top p{margin:0;opacity:.85}
.qr{width:220px;margin:18px auto 6px}.qr svg{width:100%;display:block}
.code{font-weight:800;letter-spacing:6px;color:#0a1f5c}
.st{display:inline-block;margin:10px 0;padding:5px 12px;border-radius:20px;background:#eef2ff;color:#0b3fb5;font-size:13px;font-weight:700}
.st.ok{background:#dcfce7;color:#15803d}.st.bad{background:#fee2e2;color:#b91c1c}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:8px 18px}.grid div{background:#f4f6fb;border-radius:10px;padding:8px}
.grid small{display:block;font-size:10px;color:#667085;font-weight:700;letter-spacing:1px}.grid b{color:#0a1f5c}
.btn{display:block;margin:8px 18px 0;padding:12px;border-radius:10px;background:#0a1f5c;color:#fff;text-decoration:none;font-weight:700}
.btn.alt{background:#eef2ff;color:#0a1f5c}h2{padding:24px 18px 0}p{padding:0 18px}
</style></head><body>${body}</body></html>`;
}
