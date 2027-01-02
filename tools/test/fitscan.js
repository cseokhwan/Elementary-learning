// 글자가 겹치거나, 잘리거나, 칸 밖으로 나가거나, 낱말 가운데서 끊기는 곳을 찾습니다
// 쓰기: node tools/test/fitscan.js 320,390 1,3,6 [full|press|plain] [2027-03-10]   (너비, 학년, 기록이 가득한 상태 / 단추를 하나씩 눌러 보기, 날짜)
const {chromium}=require('playwright');
const look=()=>{
  const out=[],T=[],vis=(e)=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest('.visually-hidden,[hidden],option,svg,noscript');
  const fixed=(e)=>{for(;e&&e!==document.body;e=e.parentElement){const p=getComputedStyle(e).position;if(p==='fixed'||p==='sticky')return true}return false};
  const nm=(e)=>{const c=typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/)[0]:'';return(e.id?'#'+e.id:e.tagName.toLowerCase()+c)};
  const w=document.createTreeWalker(document.body,4);let n;
  while(n=w.nextNode()){const s=n.data.trim(),e=n.parentElement;if(!s||!e||/^(SCRIPT|STYLE)$/.test(e.tagName)||!vis(e))continue;
    const r=document.createRange();r.selectNodeContents(n);const R=[...r.getClientRects()].filter(q=>q.width>1&&q.height>1);if(!R.length)continue;
    const cs=getComputedStyle(e);if(cs.clipPath!=='none'||cs.clip!=='auto')continue;
    if(cs.webkitLineClamp!=='none')continue;const pin=fixed(e),say=s.slice(0,18),where=nm(e.parentElement)+'>'+nm(e);
    for(const q of R){const h=Math.min(q.height,parseFloat(cs.fontSize)*1.05),cy=(q.top+q.bottom)/2,b={l:q.left,r:q.right,t:cy-h/2,b:cy+h/2};
      if(b.r>innerWidth+1||b.l<-1)out.push('화면 밖 '+where+' '+say);
      for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const A=getComputedStyle(a),k=a.getBoundingClientRect();
        if(A.display!=='inline'){const hx=/hidden|clip/.test(A.overflowX),hy=/hidden|clip/.test(A.overflowY);
          if((hx&&(b.r>k.right+1.5||b.l<k.left-1.5))||(hy&&(b.b>k.bottom+2||b.t<k.top-2)))out.push('잘림 '+where+' '+say+' ('+nm(a)+')');
          const box=A.display!=='inline'&&(A.backgroundColor!=='rgba(0, 0, 0, 0)'||A.boxShadow!=='none'||parseFloat(A.borderLeftWidth)>0);
          if(box&&a!==document.body&&!/auto|scroll/.test(A.overflowX)){if(b.r>k.right-1||b.l<k.left+1||b.b>k.bottom+1||b.t<k.top-1)out.push('칸 밖 '+where+' '+say+' ('+nm(a)+')');break}}
        if(/auto|scroll/.test(A.overflowX+A.overflowY))break}
      T.push({e,b,pin,say,where})}
    if(R.length>1){const re=/[^\s]+/g;let m;while(m=re.exec(n.data)){if(m[0].length<2)continue;const g=document.createRange();g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);const ys=new Set([...g.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top/4)));if(ys.size>1)out.push('낱말 끊김 '+where+' '+m[0])}}
    if(!pin){const q=R[0],x=(q.left+q.right)/2,y=(q.top+q.bottom)/2;if(y>0&&y<innerHeight&&x>0&&x<innerWidth){const t=document.elementFromPoint(x,y);if(t&&!t.contains(e)&&!e.contains(t)&&!fixed(t)&&getComputedStyle(t).pointerEvents!=='none'&&!e.closest('label,[inert]')&&!t.closest('a,button,label')?.contains(e)&&!(t.matches('a')&&getComputedStyle(t,'::after').position==='absolute'&&t.closest('li,div')?.parentElement.contains(e)))out.push('가려짐 '+where+' '+say+' (위에 '+nm(t)+')')}}}
  for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],c=T[j];if(a.e===c.e||a.pin||c.pin||a.e.contains(c.e)&&0)continue;const x=Math.min(a.b.r,c.b.r)-Math.max(a.b.l,c.b.l),y=Math.min(a.b.b,c.b.b)-Math.max(a.b.t,c.b.t);if(x>2&&y>3)out.push('겹침 '+a.where+' '+a.say+' / '+c.where+' '+c.say)}
  const B=[...document.querySelectorAll('button,.btn,input:not([type=radio],[type=checkbox],[type=range]),select')].filter(e=>vis(e)&&!fixed(e)).map(e=>[e,e.getBoundingClientRect()]);
  for(const t of T){if(t.pin)continue;for(const[e,k]of B){if(e.contains(t.e)||t.e.contains(e)||e.closest('label')?.contains(t.e))continue;const x=Math.min(t.b.r,k.right)-Math.max(t.b.l,k.left),y=Math.min(t.b.b,k.bottom)-Math.max(t.b.t,k.top);if(x>1.5&&y>2)out.push('단추와 겹침 '+t.where+' '+t.say+' ('+nm(e)+')')}}
  return[...new Set(out)]};
module.exports=look;
if(require.main===module)(async()=>{
  const W=(process.argv[2]||'320,360,390,768,1024,1280').split(',').map(Number),G=(process.argv[3]||'1,2,3,4,5,6').split(','),b=await chromium.launch(),hit={},MODE=process.argv[4]||'',FULL=/full|press/.test(MODE);
  const jobs=[];for(const w of W)for(const g of G)jobs.push([w,g]);
  const work=async()=>{for(let j;j=jobs.shift();){const[w,g]=j,c=await b.newContext({viewport:{width:w,height:+process.env.H||(w<600?740:800)},timezoneId:'Asia/Seoul',serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(4000);if(process.argv[5])await p.clock.setFixedTime(new Date(process.argv[5]+'T10:00:00+09:00'));p.on('pageerror',e=>console.log('ERR',e.message));
    await p.addInitScript({content:'('+((g)=>{localStorage.shown='99';localStorage.grade=g;if(!FULL)return;const K=(d)=>new Date(Date.now()-d*864e5).toLocaleDateString('sv-SE');localStorage.name='"가나다라마바사아"';localStorage.events=JSON.stringify([0,0,0,1,3,5].map((d,i)=>({id:'e'+i,t:['할머니 댁에 가서 하룻밤 자고 와요','피아노 학원','태권도장에서 승급 심사 받는 날'][i%3],d:K(-d),h:i%2?'15:30':'',r:i%2?'w':''})));const Z=(d)=>{const x=new Date(Date.now()-d*864e5);return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()};localStorage.stamps=JSON.stringify([...Array(40).keys()].map(Z));localStorage.habitDays=JSON.stringify([...Array(30).keys()].map(Z));localStorage.stuck=JSON.stringify([...Array(25).keys()]);localStorage.kids=JSON.stringify([{id:'first',pic:'crown',at:1},{id:'abcd1234',pic:'unicorn',at:2}]);localStorage.pre='{"year":2027,"on":true}';const m={};for(let i=0;i<9;i++)m['w:'+g+':'+i]=[0,K(2),1];for(const x of ['social-e','science-d','social','english'])for(let i=0;i<9;i++)m['m:'+x+':'+i]=[0,K(2),1];localStorage.missed=JSON.stringify(m)}).toString().replace('!FULL',String(!FULL))+')('+JSON.stringify(g)+')'});await p.goto('http://localhost:8123/');
    const ids=await p.evaluate(()=>[...new Set([...document.querySelectorAll('main>section[id]')].map(e=>e.id).filter(x=>x!=='more').concat((window.MORE?.subjects?.[localStorage.grade]||[]).map(x=>x[0])))]);
    const see=async(id)=>{for(const x of await p.evaluate(look)){const k=x.replace(/\d+/g,'0');(hit[k]??={x,at:new Set()}).at.add(w+'/'+g+' '+id)}};
    for(const id of ids){await p.evaluate(h=>{location.hash=h},id);await p.waitForTimeout(160);await see(id);
      if(MODE==='press'){const list=()=>p.evaluate(()=>{const s=document.querySelector('section.is-on');return s?[...s.querySelectorAll('button,summary,.btn:not(a),input[type=radio]+label,.todo--cards img')].filter(e=>e.checkVisibility()&&!e.disabled).length:0});
        const n=Math.min(await list(),16);for(let i=0;i<n;i++){const t=await p.evaluate(i=>{const s=document.querySelector('section.is-on');const e=[...s.querySelectorAll('button,summary,.btn:not(a),input[type=radio]+label,.todo--cards img')].filter(e=>e.checkVisibility()&&!e.disabled)[i];if(!e)return'';const t=e.textContent.trim().slice(0,10)||e.id||e.tagName;e.click();return t},i);await p.waitForTimeout(120);await see(id+' 누름 '+t);if(!await p.evaluate(h=>location.hash==='#'+h&&!document.querySelector('dialog[open]'),id)){await p.evaluate(h=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash=h},id);await p.waitForTimeout(80)}}continue}
      for(let k=0;k<4;k++){const more=await p.evaluate(()=>{const s=document.querySelector('section.is-on');if(!s||!s.matches('.play'))return false;const B=[...s.querySelectorAll('.choices .btn:not(:disabled),.numbers .btn:not(:disabled)')].filter(e=>e.checkVisibility());if(!B.length)return false;B[0].click();return true});if(!more)break;await p.waitForTimeout(90);await see(id+' 답 뒤');await p.evaluate(()=>{const s=document.querySelector('section.is-on');const n=s&&[...s.querySelectorAll('.btn')].find(e=>/다음/.test(e.textContent)&&e.checkVisibility()&&!e.disabled);n&&n.click()});await p.waitForTimeout(90);await see(id+' 다음')}}
    await c.close()}};
  await Promise.all([0,1,2,3].map(work));await b.close();
  const L=Object.values(hit).sort((a,b)=>a.x<b.x?-1:1);for(const h of L){const a=[...h.at];console.log(h.x+'   ['+a.length+'] '+a.slice(0,2).join(', '))}console.log('모두',L.length)})();
