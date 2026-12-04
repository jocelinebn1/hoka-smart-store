import { chromium } from 'playwright';
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errs=[]; page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await page.goto('http://localhost:4173/product.html?id=p-clifton-10');
await page.waitForTimeout(500);
console.log('errors',errs.length);
await browser.close();
process.exit(errs.length?1:0);
