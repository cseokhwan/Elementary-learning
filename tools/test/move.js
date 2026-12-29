const {chromium,devices}=require('playwright');const U='http://localhost:8787/';const ok=(n,v,x='')=>console.log(v?'ok  ':'FAIL',n,x);
(async()=>{const b=await chromium.launch();const D=devices['iPhone 13'];const mk=async(ua,seed,url=U)=>{const c=await b.newContext({...D,userAgent:ua,permissions:[]});await c.addInitScript(s=>{if(!localStorage.seeded){localStorage.seeded=1;Object.entries(s).forEach(([k,v])=>localStorage[k]=JSON.stringify(v))}},seed);const p=await c.newPage();p.on('pageerror',e=>ok('page error',false,e.message));await p.goto(url);return p};
const T=(p,s)=>p.locator(s).innerText();const K='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 KAKAOTALK 11.0';const S=D.userAgent;const A='Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36;KAKAOTALK 11';
const rec={stamps:['2026-12-20','2026-12-21','2026-12-22'],words:['사과','포도'],name:'하늘이'};
const total=p=>p.evaluate(()=>{const k=JSON.parse(localStorage.kids||'[]');return k.map(x=>JSON.parse(localStorage[x.id==='first'?'stamps':x.id+':stamps']||'[]').length)});
// 1. 카톡 -> 새 브라우저, 주소로
const k=await mk(K,rec);await k.goto(U+'#install');await k.waitForTimeout(300);ok('kakao notice',await k.locator('#inapp').isVisible(),await T(k,'#inapp-title'));await k.screenshot({path:'mv1.png'});
await k.click('#inapp-move');await k.waitForSelector('#link-code:not([hidden])');await k.waitForTimeout(300);const url=k.url();ok('address carries number',/\?move=\d{8}#link$/.test(url));ok('open button',await k.locator('#move-open').isVisible());await k.screenshot({path:'mv2.png',fullPage:true});
await k.reload();ok('own reload is harmless',!k.url().includes('move')&&!(await k.inputValue('#link-input')));
const s=await mk(S,{},url);await s.waitForTimeout(300);ok('number filled',(await s.inputValue('#link-input')).length===9&&await s.locator('#link.is-on').count()===1);ok('plain browser: no kakao notice',!await s.locator('#inapp').evaluate(e=>!e.hidden));await s.screenshot({path:'mv3.png'});
await s.click('#link-join button');await s.waitForSelector('#link-on:not([hidden])');await s.waitForTimeout(400);ok('moved without a question',(await total(s)).join()==='3'&&!await s.locator('#link-ask').isVisible(),await T(s,'#link-msg'));
// 2. 양쪽 다 번호를 만든 뒤 (막히던 경우)
const k2=await mk(A,rec),s2=await mk(S,{stamps:['2026-12-26'],name:'하늘'});
for(const p of [k2,s2]){await p.goto(U+'#link');await p.click('#link-start');await p.waitForSelector('#link-code:not([hidden])')}
const old=await s2.evaluate(()=>JSON.parse(localStorage.link));
ok('input still there when linked',await s2.locator('#link-input').isVisible());await s2.screenshot({path:'mv4.png',fullPage:true});
await s2.fill('#link-input',await T(s2,'#link-number'));await s2.click('#link-join button');await s2.waitForTimeout(200);ok('own number refused',(await T(s2,'#link-msg')).includes('여기서 만들었어요'));
await s2.fill('#link-input','1234 5678');await s2.click('#link-join button');await s2.waitForTimeout(500);ok('wrong number keeps link',await s2.evaluate(o=>JSON.parse(localStorage.link).id===o,old.id));
await s2.fill('#link-input',await T(k2,'#link-number'));await s2.click('#link-join button');await s2.waitForSelector('#link-ask:not([hidden])',{timeout:5000}).catch(async()=>console.log('MSG',await T(s2,'#link-msg'),await T(k2,'#link-number')));ok('asks by name',(await T(s2,'#ask-title')).includes('하늘'),await T(s2,'#ask-title'));await s2.screenshot({path:'mv5.png',fullPage:true});
await s2.locator('#ask-kids button').first().click();await s2.waitForTimeout(800);ok('both records together, name kept',(await total(s2)).join()==='4'&&await s2.evaluate(()=>Object.keys(localStorage).some(x=>/:name$/.test(x)&&localStorage[x].includes('하늘'))));
const gone=await fetch(U+'api/sync',{method:'POST',body:JSON.stringify({link:old,data:{kids:{}}})}).then(r=>r.json());ok('old record on server removed',gone.error==='unlinked');
// 3. 단추가 여는 주소
for(const [n,p] of [['ios',k],['android',k2]]){await p.goto(U+'#link');await p.waitForTimeout(300);if(await p.locator('#link-more').isVisible())await p.click('#link-more');await p.waitForSelector('#link-code:not([hidden])');const c=await p.context().newCDPSession(p);await c.send('Page.enable');const g=new Promise(r=>{c.on('Page.frameRequestedNavigation',e=>r(e.url));setTimeout(()=>r('none'),2500)});await p.click('#move-open');console.log('  ',n,await g)}
for(const p of [k,s,k2,s2]){const l=await p.evaluate(()=>JSON.parse(localStorage.link)).catch(()=>null);if(l)await fetch(U+'api/remove',{method:'POST',body:JSON.stringify({link:l,target:l.id})})}
await b.close()})().catch(e=>{console.log('CRASH',e.message.slice(0,500));process.exit(1)})
