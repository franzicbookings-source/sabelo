const { chromium } = require("/opt/node-tools/node_modules/playwright");
const fs = require("fs");
const dir = __dirname;
const [src = "poster.html", out = "poster.png", w = 1080, h = 1350, dsf = 1] = process.argv.slice(2);
let html = fs.readFileSync(`${dir}/${src}`, "utf8").replace("{{QR}}", fs.readFileSync(`${dir}/qr.svg`, "utf8"));
fs.writeFileSync(`${dir}/_render.html`, html);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dsf });
  await p.goto(`file://${dir}/_render.html`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${dir}/${out}` });
  await b.close();
})();
