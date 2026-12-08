// Renders card.html to a print-ready A4 PDF and PNG previews.
// Usage: node render.cjs
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const dir = __dirname;
  const url = 'file://' + path.join(dir, 'card.html');
  const browser = await chromium.launch();

  // Print PDF (A4, full colour, no margins)
  const page = await browser.newPage();
  await page.goto(url);
  await page.waitForSelector('body[data-ready="1"]');
  await page.pdf({
    path: path.join(dir, 'Reserved-card-Back-to-the-Beach-fold-A4.pdf'),
    format: 'A4', printBackground: true, preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  // Full-sheet preview PNG
  const prev = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await prev.goto(url);
  await prev.waitForSelector('body[data-ready="1"]');
  await prev.locator('.sheet').screenshot({ path: path.join(dir, 'preview-full-sheet.png') });
  // Front panel (as it reads when folded), without the fold marks
  await prev.addStyleTag({ content: '.fold{display:none}' });
  await prev.locator('#p-bottom').screenshot({ path: path.join(dir, 'preview-front.png') });

  await browser.close();
  console.log('done');
})();
