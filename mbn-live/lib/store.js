// Guest records and the event announcement in Vercel Blob. Every change is written as a new file
// (append-only) so we never read a stale cached copy of an overwritten file.
//   guests/<waId>/<timestamp>.json   -> latest one is the guest's current record
//   codes/<CODE>/<waId>              -> ticket code lookup
//   event/<timestamp>.json           -> latest one is the announced venue and time
import { createHash } from "node:crypto";
import { put, list, del } from "@vercel/blob";
import { applyEvent, EVENT } from "./config.js";

const opts = { access: "public", addRandomSuffix: false, contentType: "application/json" };

// Warm-instance memory: a guest's latest record, so the next message in the same
// conversation skips the Blob list + read (the slowest part of a reply).
// Blob stays the source of truth; entries expire so a stale copy can't linger.
const mem = new Map();
const MEM_TTL = 15 * 60 * 1000;
const remember = (g) => mem.set(g.waId, { g: structuredClone(g), at: Date.now() });

async function listAll(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

async function readJson(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error("blob read failed " + r.status);
  return r.json();
}

export async function getGuest(waId) {
  const hit = mem.get(waId);
  if (hit && Date.now() - hit.at < MEM_TTL) return structuredClone(hit.g);
  const blobs = await listAll(`guests/${waId}/`);
  if (!blobs.length) return null;
  blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
  const g = await readJson(blobs[blobs.length - 1].url);
  remember(g);
  return g;
}

export async function saveGuest(guest) {
  guest.updatedAt = new Date().toISOString();
  remember(guest);
  const ts = Date.now().toString().padStart(15, "0") + "-" + Math.random().toString(36).slice(2, 6);
  await put(`guests/${guest.waId}/${ts}.json`, JSON.stringify(guest), opts);
  return guest;
}

export async function linkCode(code, waId) {
  await put(`codes/${code}/${waId}`, waId, { ...opts, contentType: "text/plain" });
}

export async function findByCode(code) {
  const blobs = await listAll(`codes/${code.toUpperCase()}/`);
  if (!blobs.length) return null;
  const waId = blobs[0].pathname.split("/")[2];
  return getGuest(waId);
}

export async function allGuests() {
  const blobs = await listAll("guests/");
  const latest = new Map();
  for (const b of blobs) {
    const waId = b.pathname.split("/")[1];
    const cur = latest.get(waId);
    if (!cur || b.pathname > cur.pathname) latest.set(waId, b);
  }
  return Promise.all([...latest.values()].map((b) => readJson(b.url)));
}

// The organisers' latest announcement, laid over the defaults in config.js.
// Kept for 30 s per warm instance; pass force after saving a new one.
let eventAt = 0;
export async function loadEvent(force = false) {
  if (!force && Date.now() - eventAt < 30_000) return EVENT;
  try {
    const blobs = await listAll("event/");
    blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
    applyEvent(blobs.length ? await readJson(blobs[blobs.length - 1].url) : null);
    eventAt = Date.now();
  } catch (e) {
    console.error("event load failed", e?.message);
  }
  return EVENT;
}

// Save an announcement ({ venue, time, mapsUrl }); { } goes back to "to be confirmed".
export async function saveEvent(u) {
  const at = Date.now();
  await put(`event/${String(at).padStart(15, "0")}.json`, JSON.stringify({ ...u, at }), opts);
  applyEvent({ ...u, at });
  eventAt = Date.now();
  return EVENT;
}

// Demo reset: delete every guest and ticket code. Returns how many files went.
export async function wipeAll() {
  mem.clear();
  const blobs = [...(await listAll("guests/")), ...(await listAll("codes/"))];
  for (let i = 0; i < blobs.length; i += 500) await del(blobs.slice(i, i + 500).map((b) => b.url));
  return blobs.length;
}

// Demo: delete one guest, by the short id the dashboard shows, with their ticket code.
// Returns how many files went (0 if no guest has that id).
export async function removeGuest(id) {
  const blobs = await listAll("guests/");
  const waId = [...new Set(blobs.map((b) => b.pathname.split("/")[1]))]
    .find((w) => createHash("sha1").update(w).digest("hex").slice(0, 10) === id);
  if (!waId) return 0;
  mem.delete(waId);
  const gone = [...blobs.filter((b) => b.pathname.split("/")[1] === waId),
    ...(await listAll("codes/")).filter((b) => b.pathname.split("/")[2] === waId)];
  for (let i = 0; i < gone.length; i += 500) await del(gone.slice(i, i + 500).map((b) => b.url));
  return gone.length;
}
