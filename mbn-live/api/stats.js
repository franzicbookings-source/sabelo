// Organiser data: GET /api/stats?pin=XXXX
//   &csv=1          every guest, as a spreadsheet
//   &csv=mailing    only guests who opted in to hear about future events
import { createHash } from "node:crypto";
import { allGuests, loadEvent } from "../lib/store.js";
import { env, EVENT, ROLES } from "../lib/config.js";

const maskPhone = (n) => (n ? "+" + n.slice(0, -7) + " ••• " + n.slice(-4) : "");
const maskEmail = (e) => (e ? e.replace(/^(.).*(@.*)$/, "$1•••$2") : "");
const idOf = (waId) => createHash("sha1").update(waId).digest("hex").slice(0, 10);
const status = (g) => (g.state === "confirmed" ? (g.checkedInAt ? "checked in" : "confirmed") : ["asked", "role", "email", "optin"].includes(g.state) ? "in progress" : g.state);
const firstAt = (g) => g.history?.[0]?.at || g.createdAt || g.updatedAt || "";

function csv(res, name, rows) {
  const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${name}"`);
  res.send("﻿" + rows.map((r) => r.map(q).join(",")).join("\n"));
}

export default async function handler(req, res) {
  if (String(req.query.pin) !== env.pin()) return res.status(401).json({ error: "pin" });
  res.setHeader("Cache-Control", "no-store");
  const [all] = await Promise.all([allGuests(), loadEvent()]);
  const guests = all.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  const confirmed = guests.filter((g) => g.state === "confirmed");
  const mailing = guests.filter((g) => g.optin);

  if (req.query.csv === "mailing") {
    return csv(res, "afri-masterclass-mailing-list.csv", [
      ["name", "phone", "email", "role", "joined"],
      ...mailing.map((g) => [g.name, "+" + g.waId, g.email, g.role, g.confirmedAt || firstAt(g)]),
    ]);
  }
  if (req.query.csv) {
    return csv(res, "afri-masterclass-guest-list.csv", [
      ["name", "phone", "role", "email", "status", "ticket", "checked_in", "mailing_list"],
      ...guests.map((g) => [g.name, "+" + g.waId, g.role, g.email, status(g), g.code, g.checkedInAt || "", g.optin ? "yes" : "no"]),
    ]);
  }

  // Questions typed or spoken to the bot, newest first
  const questions = guests
    .flatMap((g) =>
      (g.history || [])
        .map((h) => ({ h, m: /^(asked|needs an answer): "(.*)"$/.exec(h.what) }))
        .filter((x) => x.m)
        .map(({ h, m }) => ({ id: idOf(g.waId), name: g.name, at: h.at, text: m[2], open: m[1] === "needs an answer" }))
    )
    .sort((a, b) => b.at.localeCompare(a.at));

  res.json({
    event: EVENT,
    rsvps: confirmed.length,
    checkedIn: confirmed.filter((g) => g.checkedInAt).length,
    released: guests.filter((g) => g.state === "released").length,
    inProgress: guests.filter((g) => status(g) === "in progress").length,
    optIn: mailing.length,
    lineupAlerts: guests.filter((g) => g.lineupAlert).length,
    withEmail: confirmed.filter((g) => g.email).length,
    roles: ROLES.map((r) => ({ title: r.title, count: confirmed.filter((g) => g.role === r.title).length })),
    // Contact details are shown in full only for guests who opted in to the mailing list.
    guests: guests.map((g) => ({
      id: idOf(g.waId),
      name: g.name,
      role: g.role || null,
      status: status(g),
      code: g.state === "confirmed" ? g.code : null,
      phone: g.optin ? "+" + g.waId : maskPhone(g.waId),
      email: g.optin ? g.email || null : maskEmail(g.email) || null,
      optin: Boolean(g.optin),
      lineupAlert: Boolean(g.lineupAlert),
      since: firstAt(g),
      checkedInAt: g.checkedInAt || null,
      history: (g.history || []).slice(-20),
    })),
    questions: questions.slice(0, 50),
    feed: guests
      .flatMap((g) => (g.history || []).map((h) => ({ at: h.at, name: g.name, what: h.what })))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 30),
  });
}
