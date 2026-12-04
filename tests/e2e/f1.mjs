import { chromium } from 'playwright';
const BASE = process.env.BASE || 'http://localhost:4173';
const results = [];
const check = async (id, fn) => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', e => errors.push(String(e)));
  try { await fn(page, ctx); if (errors.length) throw new Error('console errors: ' + errors[0]); results.push([id, 'PASS']); }
  catch (e) { results.push([id, 'FAIL: ' + e.message.split('\n')[0]]); }
  await browser.close();
};
await check('F1-A1', async (page) => {
  await page.goto(BASE + '/product.html?id=clifton-11');
  await page.locator('.size-btn', { hasText: '10' }).first().click();
  await page.waitForTimeout(500);
  const rows = await page.locator('[data-testid="store-row"]').count();
  if (rows < 3) throw new Error('only ' + rows + ' rows');
  const scores = await page.locator('[data-testid="store-row"]:has([data-testid="reserve-btn"])').evaluateAll(els => els.map(e => Number(e.dataset.score)));
  for (let i = 1; i < scores.length; i++) if (scores[i] > scores[i-1]) throw new Error('not sorted');
  if (!await page.locator('[data-testid="best-match"]').count()) throw new Error('no best-match');
});
await check('F1-A2', async (page) => {
  await page.goto(BASE + '/product.html?id=clifton-11');
  await page.locator('.size-btn', { hasText: '9' }).first().click();
  await page.waitForTimeout(500);
  const rows = page.locator('[data-testid="store-row"]');
  const n = await rows.count();
  let lastStocked = -1;
  for (let i = 0; i < n; i++) {
    const hasReserve = await rows.nth(i).locator('[data-testid="reserve-btn"]').count();
    if (hasReserve) lastStocked = i;
    else if (lastStocked > i) throw new Error('qty0 above stocked');
  }
});
console.log(results.map(r=>r.join(' ')).join('\n'));
process.exit(results.some(r=>r[1].startsWith('FAIL'))?1:0);
