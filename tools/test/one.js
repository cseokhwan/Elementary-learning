// 오늘의 한 문제: 보기를 가리고 먼저 생각하기
const {chromium}=require('playwright');const look=require('./fitscan.js');let n=0,bad=0;const ok=(t,v,x='')=>{n++;if(!v){bad++;console.log('FAIL',t,x)}};
(async()=>{const b=await chromium.launch();const S=process.env.SHOT;
await Promise.all([[320,640,1],[390,844,2],[768,1024,3],[1280,900,4],[844,390,5],[360,740,6]].map(async([w,h,g])=>{const t=s=>`${w} ${g}학년 ${s}`;
const c=await b.newContext({viewport:{width:w,height:h},locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>ok(t('error'),0,e.message));
await p.addInitScript(g=>{if(!localStorage.grade){localStorage.grade=g;localStorage.gradeAt=5;localStorage.shown='99'}},g);
await p.clock.setFixedTime(new Date('2027-03-10T10:00:00+09:00'));await p.goto('http://localhost:8123/');const T=s=>p.locator(s).innerText();
const fit=async(k)=>{const r=await p.evaluate(look);ok(t('fits '+k),!r.length,r.join(' / '));if(S)await p.screenshot({path:`${S}/one-${w}-${k}.png`,fullPage:true})};
ok(t('no seal yet'),!await p.locator('#study-one .week__seal').count());await p.click('#study-one');await p.waitForTimeout(150);
const ask=await T('#one-ask');ok(t('ask'),ask.length>5);ok(t('choices hidden'),!await p.isVisible('#one-choices')&&!await p.isVisible('#one-look'));await fit(0);
await p.click('#one-wrote');ok(t('empty'),(await T('#one-msg')).startsWith('짧게'));
if(g%2){await p.fill('#one-text','왜냐하면 그게 더 좋으니까요');await p.click('#one-wrote')}else await p.click('#one-told');
const mine=g%2?'왜냐하면 그게 더 좋으니까요':'말로 했어요';ok(t('mine shown'),(await T('#one-mine'))===mine);ok(t('three'),await p.locator('#one-choices .btn').count()===3);
const right=await p.evaluate(()=>{const[id,i]=JSON.parse(localStorage.one).key.split(':');return Object.values(MORE.subjects).flat().find(x=>x[0]===id)[2][i][1]});
const order=await p.locator('#one-choices .btn').evaluateAll(x=>x.map(e=>e.value));const wrong=order.find(x=>x!==right);await p.locator(`#one-choices .btn`).nth(order.indexOf(wrong)).click();
const say=await T('#one-say');ok(t('clue'),say.startsWith('괜찮아요.')&&!say.includes(right),say+' <'+right+'>');await fit(1);
await p.reload();await p.waitForTimeout(200);ok(t('kept'),(await T('#one-ask'))===ask&&await p.locator('#one-choices .btn:disabled').count()===1&&(await p.locator('#one-choices .btn').evaluateAll(x=>x.map(e=>e.value))).join()===order.join());
await p.locator('#one-choices .btn').nth(order.indexOf(right)).click();ok(t('compare'),(await T('#one-my'))===mine&&await p.isVisible('#one-grown'));
await p.click('#one-done');ok(t('must compare'),(await T('#one-end')).startsWith('내 생각과'));await p.click('#one-chips button >> nth=1');ok(t('chip'),await p.getAttribute('#one-chips button >> nth=1','aria-pressed')==='true');
await p.click('#one-done');ok(t('done'),await p.isVisible('#one-home')&&await p.locator('#one-end .week__seal').count()===1);await p.click('#one-old summary');ok(t('shelf'),await p.locator('#one-list li').count()===1);await fit(2);
await p.click('#one-home');await p.waitForTimeout(150);ok(t('seal'),await p.locator('#study-one .week__seal').count()===1);
await p.evaluate(()=>{location.hash='report'});await p.waitForTimeout(150);ok(t('report'),(await T('#report-one')).includes(mine));await fit(3);
await p.clock.setFixedTime(new Date('2027-03-11T10:00:00+09:00'));await p.goto('http://localhost:8123/#one');await p.reload();await p.waitForTimeout(200);ok(t('new day'),(await T('#one-ask'))!==ask&&await p.isVisible('#one-think')&&!(await p.inputValue('#one-text')));
await c.close()}));
// 날마다 다른 문제이고, 그날 과목에서 푸는 문제와 겹치지 않고, 실마리에 답이 드러나지 않습니다
await Promise.all([1,2,3,4,5,6].map(async g=>{const c=await b.newContext({viewport:{width:320,height:700},timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>ok('error',0,e.message));await p.addInitScript(g=>{localStorage.shown='99';localStorage.grade=g;localStorage.gradeAt=5},g);const seen=[];
await p.clock.setFixedTime(new Date('2027-04-01T10:00:00+09:00'));await p.goto('http://localhost:8123/');for(let d=0;d<28;d++){await p.clock.setFixedTime(new Date(Date.UTC(2027,3,1+d,1)));await p.evaluate(()=>{location.hash='study'});await p.waitForTimeout(25);await p.evaluate(()=>{location.hash='one'});await p.waitForTimeout(40);
const ask=await p.locator('#one-ask').innerText();seen.push(ask);if(process.env.LIST)console.log(g,ask);const r=await p.evaluate(look);ok(g+'학년 '+ask,!r.length,r.join(' / '))}
ok(g+' no repeat in 2 weeks',seen.every((x,i)=>!seen.slice(Math.max(0,i-13),i).includes(x)),String(new Set(seen).size));await c.close()}));
console.log('one',n,'bad',bad);await b.close()})()
