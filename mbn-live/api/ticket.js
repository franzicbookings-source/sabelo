// Ticket page: /t/CODE
import QRCode from "qrcode";
import { findByCode, loadEvent } from "../lib/store.js";
import { EVENT } from "../lib/config.js";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export default async function handler(req, res) {
  const code = String(req.query.c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const [g] = await Promise.all([code ? findByCode(code).catch(() => null) : null, loadEvent()]);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (!g) {
    return res.status(404).send(
      page(`<div class="ticket empty">
        <div class="eyebrow">Ticket not found</div>
        <h2>We couldn't find this ticket</h2>
        <p>Check the link in your WhatsApp chat, or send <b>RSVP</b> to reserve a seat.</p>
      </div>`)
    );
  }

  const qr = await QRCode.toString(`${EVENT.code}-${g.code}`, { type: "svg", margin: 0, color: { dark: "#1a1014", light: "#ffffff" } });
  const status =
    g.state === "released" ? `<span class="pill bad">Seat released</span>` :
    g.checkedInAt ? `<span class="pill ok">Checked in</span>` : `<span class="pill info">Valid ticket</span>`;

  res.status(200).send(
    page(`<article class="ticket">
      <header class="head">
        <div class="row">
          <img class="am" src="/assets/logos/am-light.png" alt="Afri-MasterClass" width="362" height="225">
          <span class="admit">Admit one</span>
        </div>
        <div class="eyebrow">2027 Edition</div>
        <h1>${esc(g.name)}</h1>
        <p class="role">${esc(g.role || "Guest")}</p>
      </header>
      <div class="perf" aria-hidden="true"></div>
      <section class="body">
        <div class="qr">${qr}</div>
        <div class="code">${esc(g.code)}</div>
        ${status}
        <dl class="facts">
          <div><dt>Date</dt><dd>Wed 31 Mar 2027${EVENT.time ? ` · ${esc(EVENT.time)}` : ""}</dd></div>
          <div><dt>Venue</dt><dd>${esc(EVENT.venueShort)}</dd></div>
        </dl>
        <div class="actions">
          ${EVENT.mapsUrl ? `<a class="btn btn-dark btn-block" href="${esc(EVENT.mapsUrl)}">
            <svg class="i" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
            Get directions
          </a>` : ""}
          <a class="btn btn-outline btn-block" href="#" onclick="alert('In the full version this adds the ticket to Apple Wallet or Google Wallet.');return false">
            <svg class="i" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2"/></svg>
            Add to wallet
          </a>
        </div>
      </section>
    </article>
    <p class="fine foot">Present this QR code at the door. Concept demo, not affiliated with Afri-MasterClass.</p>`)
  );
}

function page(body) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f5f5f1">
<title>Your ticket · Afri-MasterClass 2027</title>
<link rel="stylesheet" href="/styles.css">
<style>
body{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 18px}
.ticket{width:100%;max-width:380px;background:var(--white);border-radius:22px;overflow:hidden;box-shadow:0 0 0 1px var(--line),0 24px 60px -24px rgba(14,20,36,.28)}
.head{background:#f01a3e;color:#fff;padding:22px 24px 28px}
.head .row{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}
.head .am{height:34px;width:auto;display:block}
.admit{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#1a1014;background:var(--lime);padding:5px 9px;border-radius:6px}
.head .eyebrow{color:var(--lime)}
.head h1{font-family:var(--display);font-weight:600;font-size:30px;letter-spacing:-.025em;line-height:1.1;margin-top:8px}
.role{color:#ffe3e8;font-size:15px;margin-top:4px}
.perf{position:relative;height:0;border-top:2px dashed var(--line)}
.perf::before,.perf::after{content:"";position:absolute;top:-13px;width:24px;height:24px;border-radius:50%;background:var(--paper);box-shadow:inset 0 0 0 1px var(--line)}
.perf::before{left:-12px}.perf::after{right:-12px}
.body{padding:28px 24px 24px;text-align:center}
.qr{width:208px;height:208px;margin:0 auto}.qr svg{width:100%;height:100%;display:block}
.code{font-family:var(--display);font-weight:600;font-size:18px;letter-spacing:.32em;margin:16px 0 12px;padding-left:.32em}
.facts{display:grid;grid-template-columns:1fr 1fr;margin-top:24px;border-top:1px solid var(--line);text-align:left}
.facts div{padding:14px 0;border-bottom:1px solid var(--line)}
.facts div:nth-child(odd){padding-right:12px;border-right:1px solid var(--line)}
.facts div:nth-child(even){padding-left:16px}
.facts dt{font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--subtle)}
.facts dd{font-weight:500;font-size:15px;margin-top:2px}
.actions{display:grid;gap:10px;margin-top:22px}
.foot{max-width:380px;text-align:center;margin-top:18px}
.empty{padding:32px 26px}.empty h2{font-family:var(--display);font-weight:600;font-size:24px;letter-spacing:-.02em;margin:8px 0}
.empty p{color:var(--muted)}
</style></head><body>${body}</body></html>`;
}
