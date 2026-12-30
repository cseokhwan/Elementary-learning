/* 생각 쓰기: 틀린 문장 찾기, 쓰기, 스스로 살펴보기, 별과 모아 보기 */
const {chromium}=require('playwright');let bad=0,n=0;const ok=(w,t,x='')=>{n++;if(!t){bad++;console.log('FAIL',w,x)}};
(async()=>{const b=await chromium.launch();
const open=async(w,h,g,d='2027-01-04T09:00:00')=>{const c=await b.newContext({viewport:{width:w,height:h},timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>ok('err',0,e.message));await p.clock.setFixedTime(new Date(d+'+09:00'));await p.addInitScript(g=>{localStorage.grade??=g;localStorage.shown='99'},g);await p.goto('http://localhost:8123/#pen');await p.waitForTimeout(500);return p};
await Promise.all([[320,640,1],[360,740,2],[390,844,3],[768,1024,4],[844,390,5],[1280,800,6]].map(async([w,h,g])=>{const p=await open(w,h,g);const fit=async s=>ok(`fit ${w} ${s}`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
const q=await p.evaluate(g=>{const all=window.PEN['aabbcc'[g-1]].trim().split('\n').map(l=>l.split('|'));const t=[...document.querySelectorAll('#pen-lines button')].map(b=>b.textContent);const x=all.find(x=>t.includes(x[0])&&t.includes(x[1]));return {t,bad:x[x[3]-1],fix:x[4],ask:x[5],other:x[6]}},g);
ok('three lines',q.t.length===3&&q.t.includes(q.bad));await fit(1);
const wrong=q.t.findIndex(t=>t!==q.bad);await p.locator('#pen-lines button').nth(wrong).click();ok('tells it is right',(await p.textContent('#pen-say')).includes('그 문장은 맞아요'));ok('no next yet',await p.locator('#pen-next').isHidden());
await p.locator('#pen-lines button').nth(q.t.indexOf(q.bad)).click();ok('fix shown',(await p.textContent('.pen__fix'))===q.fix);await p.click('#pen-next');ok('ask',(await p.textContent('#pen-ask'))===q.ask);await fit(2);
await p.fill('#pen-text',' 가 ');await p.click('#pen-check');ok('too short',await p.locator('#pen-write').isVisible());
await p.fill('#pen-text','<b>내 생각</b>이에요. 왜냐하면 그렇기 때문이에요.');await p.reload();await p.waitForTimeout(400);ok('draft kept',(await p.inputValue('#pen-text')).startsWith('<b>내'));
await p.click('#pen-check');ok('mine as text',(await p.textContent('#pen-mine')).startsWith('<b>'));ok('other',(await p.textContent('#pen-other'))===q.other);await fit(3);
await p.locator('#pen-marks input').first().check();await p.click('#pen-done');ok('end',(await p.textContent('#pen-end')).includes('별 2개'));
let s=await p.evaluate(()=>[JSON.parse(localStorage.bonus).done.join(),JSON.parse(localStorage.pens).length]);ok('star once',s[0]==='pen'&&s[1]===1,s.join());
await p.click('#pen-again');await p.fill('#pen-text','고쳐 쓴 내 생각이에요.');await p.click('#pen-check');s=await p.evaluate(()=>JSON.parse(localStorage.pens));ok('rewrite kept',s.length===1&&s[0].text==='고쳐 쓴 내 생각이에요.');
await p.goto('http://localhost:8123/#study');await p.waitForTimeout(200);ok('card says done',(await p.textContent('#study-pen-about'))==='오늘 끝냈어요');
await p.clock.setFixedTime(new Date('2027-01-05T09:00:00+09:00'));await p.goto('http://localhost:8123/?n#pen');await p.waitForTimeout(400);ok('new day',await p.locator('#pen-find').isVisible()&&!(await p.evaluate(b=>document.querySelector('#pen-lines').textContent.includes(b),q.bad)));ok('old kept',await p.locator('#pen-old').isVisible())}));
const p=await open(390,844,1);const r=await p.evaluate(()=>Object.fromEntries('abc'.split('').map(k=>[k,window.PEN[k].trim().split('\n').map(l=>l.split('|'))])));
for(const [k,all] of Object.entries(r)){ok('30 '+k,all.length===30);ok('asks differ '+k,new Set(all.map(x=>x[5])).size===30);all.forEach((x,i)=>ok(`row ${k}${i}`,x.length===7&&/^[123]$/.test(x[3])&&x.every(t=>t.trim()===t&&t)&&x[3]&&x[4]!==x[x[3]-1]))}
console.log('pen',n,'bad',bad);await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)})
