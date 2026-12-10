// Builds index.html from template.html: timings, typed letters, seat map, waveform and sound cues.
import fs from "node:fs";
const T = {
  fIn: 0.7, tapWeb: 1.75, toChat: 2.2, tapSend1: 3.2, typ2: 3.85,
  tapField1: 7.0, type1: 7.15, tapSend2: 8.4, typ4: 8.85, b4b: 10.5, tapYes: 12.4,
  typ6: 13.0, tapList: 14.4, sheetUp: 14.6, tapRole: 15.4, sheetDown: 15.75, m7: 16.15,
  typ8: 16.45, tapField2: 17.8, type2: 17.95, tapSend3: 19.0, typ10: 19.5, tapOpt: 21.2,
  typ12: 21.75, b13: 23.1, holdMic: 24.9, release: 26.9, typ15: 27.3,
  dashIn: 29.6, dashOut: 33.4, notif: 33.9, tapNotif: 34.95, rem: 35.4, tapRem: 37.0, typ18: 37.45,
  door: 39.3, scan: 40.75, end: 43.4, dur: 47.0,
};
const chars = (s) => [...s].map((c) => `<span>${c === " " ? "&nbsp;" : c}</span>`).join("");

// Seat map: the same curved rows as the event page, all seats free
let seats = `<svg class="seatmap" viewBox="20 6 300 174"><path class="stg" d="M${170 - 398 * Math.sin(0.2)} ${-380 + 398 * Math.cos(0.2)}A398 398 0 0 0 ${170 + 398 * Math.sin(0.2)} ${-380 + 398 * Math.cos(0.2)}"/>`;
for (let r = 0; r < 10; r++) { const R = 432 + r * 14;
  for (let k = 0; k < 25; k++) { const a = ((k - 12) * 11 + (k < 7 ? -8 : k > 17 ? 8 : 0)) / R;
    seats += `<circle cx="${(170 + R * Math.sin(a)).toFixed(1)}" cy="${(-380 + R * Math.cos(a)).toFixed(1)}" r="4.1"/>`; } }
seats += "</svg>";

// Voice-note waveform (seeded, so every render is the same)
let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
const wave = Array.from({ length: 34 }, (_, i) => `<i style="height:${Math.round(8 + 30 * Math.abs(Math.sin(i * 0.55)) * (0.45 + rnd() * 0.55))}px"></i>`).join("");

// Sound cues
const cues = [];
const add = (snd, at, vol) => cues.push({ snd, at: +at.toFixed(3), vol });
["tapWeb", "tapSend1", "tapField1", "tapSend2", "tapYes", "tapList", "tapRole", "tapField2", "tapSend3", "tapOpt", "holdMic", "tapNotif", "tapRem"].forEach((k) => add("tap", T[k], 0.5));
[T.tapSend1 + 0.2, T.tapSend2 + 0.2, T.tapYes + 0.25, T.m7, T.tapSend3 + 0.2, T.tapOpt + 0.25, T.release + 0.15, T.tapRem + 0.25].forEach((t) => add("send", t, 0.3));
[T.typ2 + 0.75, T.typ4 + 0.85, T.b4b, T.typ6 + 0.55, T.typ8 + 0.5, T.typ10 + 0.5, T.typ12 + 0.6, T.b13, T.typ15 + 0.75, T.rem + 0.1, T.typ18 + 0.45].forEach((t) => add("recv", t, 0.35));
[T.toChat, T.dashIn, T.dashOut, T.door, T.end].forEach((t) => add("swipe", t, 0.3));
add("notif", T.notif, 0.55); add("scan", T.scan, 0.6);
const len = { tap: 0.52, send: 0.62, recv: 0.62, swipe: 0.73, notif: 1.04, scan: 1.04 };
const lanes = {}; // keep clips on a lane from overlapping
const audio = cues.sort((a, b) => a.at - b.at).map((c, i) => {
  let lane = 10; while ((lanes[lane] ?? -1) > c.at) lane++; lanes[lane] = c.at + len[c.snd];
  return `      <audio id="sfx${i + 1}" class="clip" data-start="${c.at}" data-duration="${len[c.snd]}" data-track-index="${lane}" data-volume="${c.vol}" src="assets/sfx/${c.snd}.mp3"></audio>`;
}).join("\n");

const chatEnd = T.door + 0.5;
const out = fs.readFileSync(new URL("template.html", import.meta.url), "utf8")
  .replaceAll("{{DUR}}", T.dur).replace("{{WEB_DUR}}", 2.9)
  .replace("{{CHAT_START}}", 0).replace("{{CHAT_DUR}}", chatEnd)
  .replace("{{DASH_START}}", T.dashIn).replace("{{DASH_DUR}}", +(T.dashOut + 0.6 - T.dashIn).toFixed(2))
  .replace("{{DOOR_START}}", T.door).replace("{{DOOR_DUR}}", +(T.end + 0.6 - T.door).toFixed(2))
  .replace("{{END_START}}", T.end).replace("{{END_DUR}}", +(T.dur - T.end).toFixed(2))
  .replace("{{SEATS}}", seats).replace("{{WAVE}}", wave)
  .replace("{{TX0}}", chars("RSVP AM27")).replace("{{TX1}}", chars("What's it about?")).replace("{{TX2}}", chars("thandi@example.com"))
  .replace("{{TIMER}}", ["0:00", "0:01", "0:02", "0:03"].map((t) => `<span>${t}</span>`).join(""))
  .replace("{{AUDIO}}", audio).replace("{{T}}", JSON.stringify(T));
fs.writeFileSync(new URL("../index.html", import.meta.url), out);
console.log("built", cues.length, "sound cues");
