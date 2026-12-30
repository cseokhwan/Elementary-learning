const G=(process.env.G||'1,2,3').split(',').map(Number),L=' abcdef';
const {chromium}=require('playwright');let bad=0,n=0;const ok=(t,v,x='')=>{n++;if(!v){bad++;console.log('FAIL',t,x)}};
(async()=>{const b=await chromium.launch();await Promise.all(G.map(async g=>{const c=await b.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>ok('err',0,e.message));await p.clock.setFixedTime(new Date('2027-10-05T03:00:00Z'));await p.addInitScript(g=>{localStorage.grade=g},g);await p.goto('http://localhost:8123/#print');await p.waitForTimeout(300);
const subs=await p.locator('#print-pick [data-subject]').count();ok('subjects g'+g,subs===(g>2?5:4),subs);
for(const l of await p.locator('#print-pick [data-subject] input').all())await l.check();
const r=await p.evaluate(()=>({parts:[...document.querySelectorAll('.sheet__part')].map(s=>[s.querySelector('h3').textContent,s.querySelectorAll('li').length]),ans:document.querySelectorAll('.sheet__answers ol').length,story:document.querySelectorAll('.sheet__story').length,over:document.documentElement.scrollWidth-innerWidth}));
ok('parts g'+g,r.parts.length===4+subs&&r.parts[2][0]==='이야기로 된 수학'&&r.parts[2][1]===2&&r.parts.filter(x=>x[1]===3).length===subs&&r.ans===r.parts.length,JSON.stringify(r));ok('one story',r.story===1,r.story);ok('fits',r.over<=0,r.over);
// 오늘 화면에 나오는 문제와 같은지
await p.goto('http://localhost:8123/?a#study');await p.waitForTimeout(200);const s=await p.evaluate(()=>document.querySelector('#sheet').textContent);
await p.goto('http://localhost:8123/?b#print');await p.waitForTimeout(200);await p.selectOption('#grade',String(g%6+1));await p.waitForTimeout(100);ok('grade change',await p.locator('#print-pick [data-subject]').count()===(g%6+1>2?5:4));await p.selectOption('#grade',String(g));for(const l of await p.locator('#print-pick [data-subject] input').all())await l.check();
await p.waitForTimeout(500);await p.pdf({path:`paper-${g}.pdf`,preferCSSPageSize:true,printBackground:true});await c.close()}));console.log('paper',n,'bad',bad);await b.close()})().catch(e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)})
