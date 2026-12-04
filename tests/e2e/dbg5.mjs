import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await browser.newPage();
await page.goto('http://localhost:4173/product.html?id=clifton-11');
await page.waitForTimeout(1000);
const inv = await page.evaluate(()=>{const x=localStorage.getItem('hoka.smart.v1.inventory'); return x?JSON.parse(x)['clifton-11']:null;});
console.log(JSON.stringify(inv['grand-indonesia']));
await browser.close();
