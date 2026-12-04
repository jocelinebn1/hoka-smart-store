import { chromium } from 'playwright';
import fs from 'node:fs';
const pages = ['index.html','shop.html','product.html?id=p-clifton-10','compare.html','finder.html','cart.html','checkout.html','order.html','account.html','rewards.html','stores.html','help.html','admin.html','404.html'];
const out='docs/screenshots/audit';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
const ctx=await browser.newContext({viewport:{width:1440,height:900}});
const report=[];
for(const p of pages){
  const page=await ctx.newPage();
  const errs=[];const reqs=[];
  page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  page.on('pageerror',e=>errs.push('PAGEERROR: '+e.message));
  page.on('requestfailed',r=>reqs.push(r.url()+' :: '+r.failure()?.errorText));
  await page.goto('http://localhost:4173/'+p,{waitUntil:'networkidle'}).catch(e=>errs.push('NAV: '+e.message));
  await page.evaluate(()=>{try{localStorage.clear();sessionStorage.clear();}catch{}}).catch(()=>{});
  await page.reload({waitUntil:'networkidle'}).catch(()=>{});
  await page.screenshot({path:out+'/'+p.replace(/[^a-z0-9]/gi,'_')+'_desktop.png',fullPage:true});
  report.push({page:p,consoleErrors:errs,failedRequests:reqs});
  await page.close();
}
// mobile
const ctx2=await browser.newContext({viewport:{width:390,height:844}});
for(const p of pages){
  const page=await ctx2.newPage();
  await page.goto('http://localhost:4173/'+p,{waitUntil:'networkidle'}).catch(()=>{});
  await page.evaluate(()=>{try{localStorage.clear();sessionStorage.clear();}catch{}}).catch(()=>{});
  await page.reload({waitUntil:'networkidle'}).catch(()=>{});
  await page.screenshot({path:out+'/'+p.replace(/[^a-z0-9]/gi,'_')+'_mobile.png',fullPage:true});
  await page.close();
}
await browser.close();
fs.writeFileSync('docs/audit-report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
