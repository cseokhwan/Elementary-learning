const {chromium}=require('playwright');let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};const U='http://localhost:8123/';
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.on('pageerror',e=>ok('err',0,e.message));const L=[];c.on('response',async r=>{L.push([new URL(r.url()).pathname,r.fromServiceWorker()])});
const press=async()=>{await p.goto(U+'?'+Math.random()+'#install');L.length=0;await p.click('#install-keep');await p.waitForFunction(()=>/다 받았어요|다 받지 못/.test(document.querySelector('#install-msg').textContent),null,{timeout:60000});await p.waitForTimeout(200);return {msg:await p.textContent('#install-msg'),n:new Set(L.map(x=>x[0])).size}};
// 끊기는 경우: 소리 몇 개를 막으면 다 받지 못했다고 하고, 다시 누르면 남은 것만
let block=true;await c.route('**/sounds/d/a*.mp3',r=>block?r.abort():r.continue());
let r=await press();ok('blocked tells so',r.msg.startsWith('다 받지 못'),r.n);block=false;
r=await press();ok('second press finishes',r.msg.startsWith('다 받았'),r.n);
r=await press();ok('third press only core files',r.msg.startsWith('다 받았')&&r.n<25,r.n);
const keys=await p.evaluate(async()=>(await (await caches.open('school')).keys()).length);console.log('kept',keys);
{const m=await p.evaluate(async()=>{const s=await caches.open('school');const v=[...new Set(['look','social','science'].flatMap(k=>Object.values(MORE.subjects).flat().filter(x=>x[0]===k+'-a').flatMap(x=>x[2].map(r=>r[5]).filter(Boolean).map(LOOK.src))))];const o=[];for(const u of v)if(!await s.match(u))o.push(u);return[v.length,o]});ok('diagrams kept offline',m[0]>30&&!m[1].length,m[0]+' '+m[1].slice(0,3))}
// 문제 하나가 새로 생긴 것처럼 소리 세 개를 지움
await p.evaluate(async()=>{const s=await caches.open('school');const k=(await s.keys()).filter(r=>r.url.includes('/sounds/d/')).slice(0,3);for(const x of k)await s.delete(x);localStorage.setItem(Object.keys(localStorage).find(k=>k.includes('offline')),'"old"')});
L.length=0;await p.goto(U+'?r=1#study');await p.waitForTimeout(2500);const snd=new Set(L.map(x=>x[0]).filter(x=>x.includes('/sounds/')));ok('start fetches only missing',snd.size===3,snd.size);
// 오프라인: 시계와 모양 문제 듣기
await c.setOffline(true);const miss=[],fine=[];p.on('response',r=>{if(r.fromServiceWorker()&&r.ok()&&r.url().includes('/sounds/'))fine.push(r.url())});p.on('requestfailed',q=>miss.push(q.url()));for(const h of ['look-a','life-a','nature-a','read-a']){await p.goto(U+'?h='+h+'#'+h);await p.waitForTimeout(150);const b=p.locator('section:visible').getByRole('button',{name:'문제 듣기'}).first();await b.click();await p.waitForTimeout(500)}const lack=await p.evaluate(async(m)=>{const s=await caches.open('school');const o=[];for(const u of m)if(!await s.match(u))o.push(u);return o},[...new Set(miss)].filter(u=>/sounds|images/.test(u)));ok('sounds offline',!lack.length&&fine.length>3,lack.slice(0,3)+' played '+fine.length);
await b.close();console.log('keep bad',bad)})().catch(e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)})
