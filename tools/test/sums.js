const G=(process.env.G||'1,2,3').split(',').map(Number),L=' abcdef';
const {chromium}=require('./pad.js');const U=process.env.U||'http://localhost:8123/';let bad=0,n=0;const ok=(t,v,x='')=>{n++;if(!v){bad++;console.log('FAIL',t,x)}};
(async()=>{const b=await chromium.launch();await Promise.all(G.map(async g=>{const c=await b.newContext({viewport:{width:390,height:800},locale:'ko-KR',timezoneId:'Asia/Seoul'});const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>ok('error',0,e.message));await p.clock.setFixedTime(new Date('2026-12-28T10:00:00+09:00'));
await p.addInitScript(g=>{speechSynthesis.speak=()=>{};localStorage.shown='99';if(!localStorage.grade){localStorage.grade=g;localStorage.missed=JSON.stringify({['s:'+g+':'+(g===1?'1+1':g===2?'2×2':g===3?'12×2':g===4?'2/9+2/9':g===5?'1/2×1/3':'1/2÷1/3')]:[1,'2026-12-30',1]})}},g);
const dead=g===1?'1 더하기 1':g===2?'2 곱하기 2':g===3?'12 곱하기 2':'없음';
const now=()=>p.evaluate(()=>{const t=document.querySelector('#math-tale');return t.hidden?document.querySelector('#sum').getAttribute('aria-label').split(', 답')[0]:'이야기 '+t.textContent});
const solve=()=>p.evaluate(()=>{window.solvePad();const bs=[...document.querySelectorAll('#numbers .btn')];for(const x of bs){if(document.querySelector('#numbers .is-right'))break;x.click()}});
const next=()=>p.evaluate(()=>document.querySelector('#math-next').click());
await p.goto(U+'#math');await p.waitForTimeout(200);const seen=[];
for(let i=0;i<10;i++){seen.push(await now());await solve();if(i===2||i===6){await p.reload();await p.waitForTimeout(200)}else await next()}
ok('no repeat g'+g,new Set(seen).size===10,seen.join(' / '));ok('fourth is a story g'+g,seen.findIndex(x=>x.startsWith('이야기'))===3&&seen.filter(x=>x.startsWith('이야기')).length===1,seen.join(' / '));ok('missed not shown g'+g,!seen.includes(dead));
// 고른 셈만 계속
const v=g===1||g===4?'+':g===6?'÷':'×';await p.evaluate(v=>{const r=[...document.querySelectorAll('input[name=op]')].find(x=>x.value===v);r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))},v);
const many=[];const left=g===1?20:g===6?30:40;for(let i=0;i<left;i++){many.push(await now());await next()}const w=many.filter(x=>!seen.includes(x));ok('many g'+g,new Set(many).size===left&&w.length===left,many.length-new Set(many).size);
const t=Date.now();let pr='';for(let i=0;i<60;i++){const k=await now();ok('not twice running',k!==pr);pr=k;await next()}ok('no hang g'+g,Date.now()-t<9000,Date.now()-t);
await p.clock.setFixedTime(new Date('2026-12-29T10:00:00+09:00'));await p.reload();await p.waitForTimeout(200);ok('new day resets',await p.evaluate(()=>{const x=JSON.parse(localStorage.sums);return x.day==='2026-12-29'&&x.seen.length<4}));await c.close()}));
console.log('sums',n,'bad',bad);await b.close()})()
