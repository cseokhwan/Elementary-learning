// 새로 넣은 것: 이야기로 된 셈(틀리면 다시 풀기에 나오는지), 4학년부터의 일기, 도형의 이동, 위아래로 쓰는 분수, 이어 쓴 긴 글
const {chromium}=require('./pad.js');const U='http://localhost:8123/';let bad=0,n=0;const ok=(t,v,x='')=>{n++;if(!v){bad++;console.log('FAIL',t,x)}};
(async()=>{const b=await chromium.launch();
const open=async(g,vp={width:390,height:800})=>{const c=await b.newContext({viewport:vp,locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>ok('error',0,e.message));await p.clock.setFixedTime(new Date('2027-03-10T10:00:00+09:00'));await p.addInitScript(g=>{speechSynthesis.speak=()=>{};localStorage.shown='99';if(!localStorage.grade)localStorage.grade=g},g);return p};
await Promise.all([1,2,3,4,5,6].map(async g=>{const p=await open(g);
// 이야기를 일부러 틀리고, 이틀 뒤 다시 풀기에서 만나기
await p.goto(U+'#math');await p.waitForTimeout(200);
for(let i=0;i<3;i++){await p.evaluate(()=>{window.solvePad();for(const x of document.querySelectorAll('#numbers .btn')){if(document.querySelector('#numbers .is-right'))break;x.click()}document.querySelector('#math-next').click()});await p.waitForTimeout(60)}
await p.waitForTimeout(250);await p.waitForFunction(()=>document.querySelector('#math-scene .story__pic')?.naturalWidth>0,null,{timeout:4000}).catch(()=>{});ok('story picture g'+g,await p.evaluate(()=>{const i=document.querySelectorAll('#math-scene .story__pic');return i.length===1&&i[0].naturalWidth>0}));const tale=await p.textContent('#math-tale');ok('story shown g'+g,await p.isVisible('#math-tale')&&!(await p.isVisible('#sum')),tale);
await p.evaluate(()=>{window.solvePad();for(const x of document.querySelectorAll('#numbers .btn')){x.click();if(!document.querySelector('#numbers .is-right'))break;}});
await p.evaluate(()=>{window.solvePad();for(const x of document.querySelectorAll('#numbers .btn')){if(document.querySelector('#numbers .is-right'))break;x.click()}});await p.waitForTimeout(150);
ok('sum after answer g'+g,await p.evaluate(()=>document.querySelector('#sum').hidden===false&&!!document.querySelector('#numbers .is-right')));
const missed=await p.evaluate(()=>{const m=Object.fromEntries(Object.entries(JSON.parse(localStorage.missed||'{}')).filter(([k])=>k.startsWith('p:')));localStorage.missed=JSON.stringify(m);return Object.keys(m)});
if(missed.some(k=>k.startsWith('p:'))){for(const d of ['2027-03-11','2027-03-13']){await p.clock.setFixedTime(new Date(d+'T10:00:00+09:00'));await p.goto(U+'?'+d+'#again');await p.waitForTimeout(200);if(await p.isVisible('#again-ask'))break}
const at=await p.textContent('#again-ask');await p.waitForTimeout(200);ok('again picture g'+g,await p.evaluate(()=>document.querySelector('#again-pic img')?.naturalWidth>0));if(g===1||g===5)await p.screenshot({path:`older-again-${g}.png`});ok('story again g'+g,at.replace(/\s/g,'')===tale.replace(/\s/g,'')||(await p.textContent('#again-story')).includes(tale),at+' / '+tale)}else console.log('첫 답이 맞아 다시 풀기 없음',g);
if(g>3){const L=' abcdef'[g];let frac=0,move=0;for(let d=0;d<30;d++){await p.clock.setFixedTime(new Date(Date.UTC(2027,2,10+d,3)));await p.goto(U+'?'+d+'#look-'+L);const t=await p.evaluate(()=>({f:document.querySelectorAll('#more-ask .frac,#more-choices .frac').length,a:document.querySelector('#more-ask').textContent,c:[...document.querySelectorAll('#more-choices .btn')].map(x=>x.value)}));frac+=t.f;if(/뒤집으면|돌리면|밀/.test(t.a))move++;ok('no words for fractions g'+g,!/\d+분의 \d/.test(await p.innerText('#more-ask'))||t.f>0,t.a);ok('choices keep values',new Set(t.c).size===t.c.length&&t.c.every(Boolean),t.c+'')}
if(g>4)ok('stacked g'+g,frac>2,frac);if(g===4)ok('moves',move>=2,move);
await p.goto(U+'#read-'+L);await p.waitForTimeout(100);ok('flows g'+g,await p.evaluate(()=>{const s=document.querySelector('#more-story');return s.classList.contains('story--flow')&&s.children.length>5}));
// 글로 쓰는 일기
await p.goto(U+'#diary');await p.waitForTimeout(300);ok('diary words g'+g,await p.isVisible('#topic')&&!(await p.isVisible('#think'))&&!(await p.isVisible('#diary-pen')));ok('name',(await p.innerText('#diary h2'))==='일기',await p.innerText('#diary h2'));
const t1=await p.textContent('#topic-ask');await p.click('#topic-new');ok('another topic',(await p.textContent('#topic-ask'))!==t1);
const long='오늘은 친구와 도서관에 갔다. '.repeat(40);await p.fill('#diary-text',long);ok('long text kept',(await p.inputValue('#diary-text')).length===long.length);await p.waitForTimeout(1500);
await p.reload();await p.waitForTimeout(500);ok('saved',(await p.inputValue('#diary-text')).length===long.trim().length||(await p.inputValue('#diary-text')).length===long.length,(await p.inputValue('#diary-text')).length);
await p.click('#easel');ok('easel opens',await p.isVisible('#diary-pen'));ok('fits',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`older-${g}.png`,fullPage:true})}
else{await p.goto(U+'#diary');await p.waitForTimeout(300);ok('young draw g'+g,await p.isVisible('#think')&&!(await p.isVisible('#topic'))&&(await p.innerText('#diary h2'))==='그림일기')}
await p.context().close()}));
console.log('older',n,'bad',bad);process.exitCode=bad?1:0;await b.close()})()
