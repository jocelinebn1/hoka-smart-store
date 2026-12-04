import { chromium } from 'playwright';
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const page=await ctx.newPage();
const errs=[]; page.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); page.on('pageerror',e=>errs.push(e.message));
await page.goto('http://localhost:4173/'); await page.evaluate(()=>localStorage.clear());
const steps=['/','/shop.html','/product.html?id=p-clifton-10','/cart.html','/checkout.html','/account.html'];
for(const s of steps){ await page.goto('http://localhost:4173'+s); await page.waitForTimeout(300); }
console.log('ERRORS:',errs.length); errs.forEach(e=>console.log(e));
await browser.close();
process.exit(errs.length?1:0);
