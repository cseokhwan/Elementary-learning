const {chromium}=require('playwright');const U='http://localhost:8787/';let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,x)};
(async()=>{const b=await chromium.launch();const errs=[];const mk=async()=>{const c=await b.newContext({viewport:{width:390,height:664},locale:'ko-KR',timezoneId:'Asia/Seoul'});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));await p.goto(U+'#cal');return p};
const A=await mk(),B=await mk();const T=(p,s)=>p.locator(s).innerText();const go=(p,h)=>p.evaluate(h=>location.hash=h,h);
const wake=p=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
const add=async(p,t)=>{await p.click('#cal-new');await p.fill('#cal-what',t);await p.click('#cal-save')};
const day=await A.evaluate(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});
await add(A,'태권도');ok('local note',(await T(A,'#cal-where')).includes('이 기기에만'));
await go(A,'#link');await A.click('#link-start');await A.waitForFunction(()=>/\d{4} ?\d{4}/.test(document.querySelector('#link-number').textContent));const code=(await T(A,'#link-number')).replace(/\D/g,'');
await go(B,'#link');await B.fill('#link-input',code);await B.click('#link-join button');await B.waitForTimeout(1500);await go(B,'#cal');
ok('B sees',(await T(B,'#cal-list')).includes('태권도'));ok('linked note',(await T(B,'#cal-where')).includes('함께'));
await add(B,'치과');await B.waitForTimeout(2300);await wake(A);await A.waitForTimeout(1200);await go(A,'#cal');await A.waitForTimeout(150);ok('A sees',(await T(A,'#cal-list')).includes('치과'));
await A.locator('[aria-label="태권도 지우기"]').click();await A.locator('[aria-label="태권도 정말 지우기"]').click();await A.locator('[aria-label="치과 고치기"]').click();await A.fill('#cal-what','안과');await A.click('#cal-save');
await B.click('#cal-new');await B.fill('#cal-what','적는 중');await A.waitForTimeout(2300);await wake(B);await B.waitForTimeout(1200);
const t=await T(B,'#cal-list');ok('delete and edit reach B',!t.includes('태권도')&&t.includes('안과')&&!t.includes('치과'),t.replace(/\n/g,'/'));ok('typing kept',await B.inputValue('#cal-what')==='적는 중'&&await B.isVisible('#cal-form'));
await go(A,'#pre');await A.fill('#pre-meet-at','2027-01-08');await A.evaluate(()=>{location.hash='#dictation'});await A.waitForTimeout(100);await A.click('#dict-show');await A.click('#dict-no');await A.waitForTimeout(2300);await wake(B);await B.waitForTimeout(1200);
const g=await B.evaluate(()=>{const k=JSON.parse(localStorage.kid),f=n=>localStorage[k==='first'?n:k+':'+n]||'{}';return [f('pre'),f('preDates'),Object.keys(JSON.parse(f('missed'))).length,f('log')]});ok('prep, missed, log reach B',g[0].includes('true')&&g[1].includes('2027-01-08')&&g[2]===1&&g[3].includes('dictation'),g.join(' '));
// 우리 마을 섬도 두 기기에서 같습니다: 한 기기에서 국어와 습관을 끝내면 다른 기기의 섬에도 매화와 등불이 옵니다
await A.evaluate(()=>{const k=JSON.parse(localStorage.kid),n=k==='first'?'daily':k+':daily',d=JSON.parse(localStorage[n]),g=document.querySelector('#grade').value;d[g].words=[0,1,2,3,4,5];localStorage[n]=JSON.stringify(d)});await A.reload();await A.waitForTimeout(600);await A.evaluate(()=>{document.querySelectorAll('#habit-list input').forEach(x=>{if(!x.checked)x.click()})});await A.waitForTimeout(2500);await wake(B);await B.waitForTimeout(1400);await go(B,'#stamp');await B.waitForTimeout(2200);
const isle=await B.evaluate(()=>[...document.querySelectorAll('#isle img')].at(-1)?.getAttribute('src'));ok('isle reaches B',isle==='images/isle/1001.webp',isle);
ok('no errors',!errs.length,errs.join('|'));await b.close();console.log('bad',bad)})().catch(e=>{console.log('CRASH',e.message.slice(0,400));process.exit(1)})
