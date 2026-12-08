// Builds every design: A4 print PDF, print-shop PDF (3 mm bleed + marks), previews and a folded mockup.
// Usage: node render.cjs      (needs Playwright + Chromium; python3 + pypdf for the trim/bleed boxes)
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const DESIGNS = { 1: 'Beach-Day', 2: 'Sunset-Soul', 3: 'Coastal-Classic' };
const dir = __dirname;
const out = d => { const p = path.join(dir, d); fs.mkdirSync(p, { recursive: true }); return p; };
const url = q => 'file://' + path.join(dir, 'card.html') + '?' + q;

(async () => {
  const browser = await chromium.launch();
  const print = out('print'), shop = out('print-shop'), prev = out('previews');
  for (const [v, name] of Object.entries(DESIGNS)) {
    // 1. A4 PDF – print straight onto A4 card
    let page = await browser.newPage();
    await page.goto(url(`v=${v}`)); await page.waitForSelector('body[data-ready="1"]');
    const a4 = path.join(print, `Reserved-card-${v}-${name}-A4.pdf`);
    await page.pdf({ path: a4, printBackground: true, preferCSSPageSize: true });
    await page.close();

    // 2. Print-shop PDF – 3 mm bleed, crop + fold marks (page 230 x 317 mm)
    page = await browser.newPage();
    await page.goto(url(`v=${v}&bleed=3`)); await page.waitForSelector('body[data-ready="1"]');
    const bleed = path.join(shop, `Reserved-card-${v}-${name}-A4-3mm-bleed.pdf`);
    await page.pdf({ path: bleed, printBackground: true, preferCSSPageSize: true });
    await page.close();
    execFileSync('python3', ['-I', path.join(dir, 'set_boxes.py'), bleed, '10', '3']);

    // 3. Previews
    page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
    await page.goto(url(`v=${v}`)); await page.waitForSelector('body[data-ready="1"]');
    await page.locator('#sheet').screenshot({ path: path.join(prev, `${v}-${name}-full-sheet.png`) });
    await page.addStyleTag({ content: '.marks{display:none}' });
    const front = path.join(prev, `${v}-${name}-front.png`);
    await page.locator('#p-bottom').screenshot({ path: front });
    await page.close();

    // 4. Folded mockup
    page = await browser.newPage({ viewport: { width: 1600, height: 1100 }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.join(dir, 'mockup.html') + `?img=${encodeURIComponent('previews/' + path.basename(front))}&label=${encodeURIComponent('Design ' + v + ' · ' + name.replace('-', ' '))}`);
    await page.waitForSelector('body[data-ready="1"]');
    await page.screenshot({ path: path.join(prev, `${v}-${name}-folded-mockup.png`) });
    await page.close();
  }
  await browser.close();
  console.log('done');
})();
