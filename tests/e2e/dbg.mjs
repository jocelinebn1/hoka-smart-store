import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await browser.newPage();
await page.goto('http://localhost:4173/product.html?id=p-clifton-11');
await page.locator('.size-btn', {hasText:'9'}).first().click();
await page.waitForTimeout(500);
console.log('best-match count:', await page.locator('[data-testid="best-match"]').count());
console.log('first row html:', await page.locator('[data-testid="store-row"]').first().innerHTML());
await browser.close();
