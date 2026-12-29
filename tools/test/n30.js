// 하루하루 넘기며 화면의 문제를 실제로 확인
const G=(process.env.G||'1,2,3').split(',').map(Number),L=' abcdef';
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
await Promise.all(G.map(async g=>{const c=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',g,e.message));p.on('response',r=>{if(r.status()>399)console.log('404',r.url())});
const go=async(d,h)=>{await p.clock.setFixedTime(new Date(Date.UTC(2026,11,30+d,3)));await p.goto('http://localhost:8123/?d='+d+'#'+h)};
await go(0,'word');const s=p.locator('header select').first();if(await s.count())await s.selectOption({index:(await s.locator('option').allTextContents()).findIndex(t=>t.includes(g+'학년'))});
const seen={};let rep=[];for(const id of ['word','look-'+L[g]])for(let d=0;d<30;d++){await go(d,id);const t=await p.evaluate(()=>{const s=[...document.querySelectorAll('section')].find(e=>e.checkVisibility());return s?.innerText.replace(/\s+/g,' ').slice(0,330)});if(d<2)console.log(g,id,d,t);if(seen[id+t]!==undefined)rep.push([id,d,seen[id+t]]);seen[id+t]=d;
if(d<2||d===14)await p.screenshot({path:`n30-${g}-${id}-${d}.png`})}
console.log(g,'repeats',JSON.stringify(rep))}));await b.close()})()
