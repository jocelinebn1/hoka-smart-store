import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await browser.newPage();
await page.goto('http://localhost:4173/product.html?id=clifton-11');
await page.locator('.size-btn', {hasText:'9'}).first().click();
await page.waitForTimeout(1000);
const rows = await page.locator('[data-testid="store-row"]').allTextContents();
rows.forEach((r,i)=>console.log(i, r.replace(/\s+/g,' ').slice(0,120)));
await browser.close();
