// Diagnostic laboratory run: local preview only, no real-user CWV or ranking claims.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const origin='http://127.0.0.1:4173';
const paths=['/','/services/','/services/websites/','/services/telegram-bots/','/services/marketplace-design/','/services/automation/','/about/','/services/hotel-websites/','/services/catalog-websites/','/guides/website-brief/', '/services/telegram-mini-apps/', '/guides/telegram-bot-brief/', '/services/seo-geo/'];
const browser=await chromium.launch({headless:true});
const results=[];
try {
 for(const path of paths){
  const samples=[];
  const repeats=path==='/'?3:1;
  for(let n=0;n<repeats;n++){
   const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
   await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   await context.addInitScript(()=>{
    localStorage.setItem('av_analytics_consent_v1','no');
    window.__avPerf={lcp:null,cls:0};
    let start=null,last=null,group=0;
    try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.__avPerf.lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});}catch{}
    try{new PerformanceObserver(list=>{for(const e of list.getEntries()){
      if(e.hadRecentInput)continue;
      if(start===null||e.startTime-last>=1000||e.startTime-start>=5000){start=e.startTime;group=0;}
      last=e.startTime;group+=e.value;window.__avPerf.cls=Math.max(window.__avPerf.cls,group);
    }}).observe({type:'layout-shift',buffered:true});}catch{}
   });
   const page=await context.newPage();
   const cdp=await context.newCDPSession(page);
   await cdp.send('Network.enable');
   await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.goto(origin+path,{waitUntil:'load',timeout:45000});
   if(path==='/')await page.locator('#studio').waitFor();
   await page.waitForTimeout(1300);
   const v=await page.evaluate(()=>{
    const nav=performance.getEntriesByType('navigation')[0];
    const resources=performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin+'/'));
    return {fcp_ms:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime??0)||null,lcp_ms:window.__avPerf.lcp===null?null:Math.round(window.__avPerf.lcp),cls:Number(window.__avPerf.cls.toFixed(4)),load_ms:Math.round(nav.loadEventEnd),transfer_bytes:nav.transferSize+resources.reduce((a,r)=>a+r.transferSize,0),resources:resources.map(r=>({name:new URL(r.name).pathname,bytes:r.transferSize,type:r.initiatorType}))};
   });
   samples.push(v);await context.close();
  }
  results.push({path,samples});
  console.log('PERF',JSON.stringify({path,samples:samples.map(({resources,...s})=>s)}));
 }
}finally{await browser.close();}
// Internal project guardrails, not official CWV thresholds. Revisit deliberately if features need more bytes.
const failures=[];
for(const {path,samples} of results){
 const limit=path==='/'?160*1024:20*1024;
 for(const s of samples){
  if(s.transfer_bytes>limit)failures.push(path+' transfer '+s.transfer_bytes+' > '+limit);
 }
 console.log('BUDGET',path,Math.max(...samples.map(s=>s.transfer_bytes)),limit);
}
const assetPaths=['apex/cover.webp','forma/cover.webp','nord-home/cover-italia.webp','hotel/cover.webp','zhar/cover.webp'];
for(const name of assetPaths){try{const stat=await fs.stat('dist/'+name);console.log('COVER',name,stat.size);if(stat.size>160*1024)failures.push(name+' cover exceeds 160 KiB');}catch(err){console.log('COVER_MISSING',name,err.code);failures.push('Missing cover '+name);}}
console.log('HOME_RESOURCES',JSON.stringify(results[0].samples[0].resources));
console.log('Lab only: simulated throttling, Chromium, preview and no real-user metrics. No INP measured.');

if(failures.length){console.error('PERFORMANCE_BUDGET_FAIL',failures.join('; '));process.exitCode=1;}
else console.log('PERFORMANCE_BUDGET_PASS: initial transfers and portfolio covers');
