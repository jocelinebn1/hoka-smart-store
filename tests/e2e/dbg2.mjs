import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await browser.newPage();
await page.goto('http://localhost:4173/product.html?id=p-clifton-11');
await page.waitForTimeout(500);
const inv = await page.evaluate(()=>localStorage.getItem('hoka.smart.v1.inventory'));
console.log('inv present:', !!inv);
console.log('sample:', inv?.slice(0,200));
await browser.close();
