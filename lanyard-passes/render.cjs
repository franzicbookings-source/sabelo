// Builds pass PDFs (one A6 page per pass) and preview images. Usage: node render.cjs
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const dir = __dirname, u = q => 'file://' + path.join(dir, 'passes.html') + q;
(async () => {
  const b = await chromium.launch();
  fs.mkdirSync(path.join(dir, 'print'), { recursive: true }); fs.mkdirSync(path.join(dir, 'previews'), { recursive: true });
  for (const [q, name] of [['', 'All-passes'], ['?role=crew', 'Crew'], ['?role=artist', 'Artist'], ['?role=media', 'Media']]) {
    const p = await b.newPage(); await p.goto(u(q)); await p.waitForSelector('body[data-ready="1"]');
    await p.pdf({ path: path.join(dir, 'print', `Lanyard-${name}-A6.pdf`), printBackground: true, preferCSSPageSize: true }); await p.close();
  }
  const p = await b.newPage({ viewport: { width: 2400, height: 1600 }, deviceScaleFactor: 1 });
  await p.goto(u('?grid=1')); await p.waitForSelector('body[data-ready="1"]');
  await p.screenshot({ path: path.join(dir, 'previews', 'all-15-passes.png'), fullPage: true });
  for (const role of ['crew', 'artist', 'media']) {
    const q = await b.newPage({ viewport: { width: 2400, height: 800 }, deviceScaleFactor: 1 });
    await q.goto(u(`?grid=1&role=${role}`)); await q.waitForSelector('body[data-ready="1"]');
    await q.screenshot({ path: path.join(dir, 'previews', `${role}-5-styles.png`), fullPage: true }); await q.close();
  }
  await b.close(); console.log('done');
})();
