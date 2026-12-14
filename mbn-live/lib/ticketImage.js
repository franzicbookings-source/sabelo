// Renders the ticket as a designed PNG (sent as the WhatsApp image).
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import QRCode from "qrcode";
import { readFile } from "node:fs/promises";
import { EVENT } from "./config.js";

const font = (f) => readFile(new URL(`../fonts/${f}`, import.meta.url));
let fontsP;
const fonts = () =>
  (fontsP ||= Promise.all([
    font("inter-latin-400-normal.woff"),
    font("inter-latin-500-normal.woff"),
    font("inter-latin-600-normal.woff"),
    font("inter-tight-latin-600-normal.woff"),
    font("inter-tight-latin-700-normal.woff"),
  ]).then(([i4, i5, i6, t6, t7]) => [
    { name: "Inter", data: i4, weight: 400, style: "normal" },
    { name: "Inter", data: i5, weight: 500, style: "normal" },
    { name: "Inter", data: i6, weight: 600, style: "normal" },
    { name: "Tight", data: t6, weight: 600, style: "normal" },
    { name: "Tight", data: t7, weight: 700, style: "normal" },
  ]));

// tiny element helper: h(style, ...children)  (satori needs display:flex on containers)
const h = (style, ...children) => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children },
});

const NAVY = "#0B1736", INK = "#0E1424", MUTED = "#5B6478", LINE = "#E4E6EB", LIME = "#C8DB2D", PAPER = "#F4F4F0";

export async function ticketPng(g) {
  const qr = await QRCode.toDataURL(`MBN30-${g.code}`, { margin: 0, width: 560, color: { dark: INK, light: "#ffffff" } });
  const W = 1080, H = 1500;

  const label = (t) => h({ fontFamily: "Inter", fontWeight: 600, fontSize: 22, letterSpacing: 3, color: MUTED }, t.toUpperCase());
  const value = (t) => h({ fontFamily: "Tight", fontWeight: 600, fontSize: 38, color: INK, marginTop: 10 }, t);
  const cell = (l, v, extra = {}) => h({ flexDirection: "column", flexGrow: 1, flexBasis: 0, padding: "34px 40px", ...extra }, label(l), value(v));

  const tree = h(
    { width: W, height: H, background: PAPER, alignItems: "center", justifyContent: "center", fontFamily: "Inter" },
    h(
      { flexDirection: "column", width: W - 120, height: H - 120, background: "#fff", borderRadius: 36, overflow: "hidden", border: `2px solid ${LINE}` },
      // header
      h(
        { flexDirection: "column", background: NAVY, padding: "56px 64px 60px", color: "#fff" },
        h(
          { justifyContent: "space-between", alignItems: "center" },
          h(
            { alignItems: "center" },
            h({ width: 14, height: 14, borderRadius: 7, background: LIME, marginRight: 16 }),
            h({ fontSize: 24, fontWeight: 600, letterSpacing: 4, color: "#C9D2E8" }, "MUSIC BUSINESS NETWORK")
          ),
          h({ fontSize: 22, fontWeight: 600, letterSpacing: 3, color: NAVY, background: LIME, padding: "10px 18px", borderRadius: 8 }, "ADMIT ONE")
        ),
        h({ fontFamily: "Tight", fontWeight: 700, fontSize: 84, letterSpacing: -2, marginTop: 56, lineHeight: 1 }, "30th Edition"),
        h({ fontSize: 30, color: "#AEB8D2", marginTop: 18 }, `${EVENT.dateLong.replace("Thu", "Thursday")} · ${EVENT.venueShort}`)
      ),
      // guest + qr
      h(
        { flexDirection: "column", alignItems: "center", padding: "56px 64px 40px", flex: 1 },
        label("Guest"),
        h({ fontFamily: "Tight", fontWeight: 700, fontSize: 60, color: INK, marginTop: 12, letterSpacing: -1 }, g.name || "Guest"),
        h({ fontSize: 30, color: MUTED, marginTop: 8 }, g.role || ""),
        { type: "img", props: { src: qr, width: 440, height: 440, style: { marginTop: 44 } } },
        h({ fontFamily: "Tight", fontWeight: 600, fontSize: 40, letterSpacing: 14, color: INK, marginTop: 30 }, g.code)
      ),
      // details
      h(
        { borderTop: `2px dashed ${LINE}` },
        cell("Doors", "18:00", { borderRight: `2px solid ${LINE}` }),
        cell("Programme", "19:00", { borderRight: `2px solid ${LINE}` }),
        cell("Entry", "Free")
      )
    )
  );

  const svg = await satori(tree, { width: W, height: H, fonts: await fonts() });
  return new Resvg(svg, { fitTo: { mode: "width", value: W } }).render().asPng();
}
