const G=(process.env.G||'1,2,3').split(',').map(Number),L=' abcdef';
const d=require('./dup.js');const fs=require('fs');const P=require('path').join(__dirname,'../../public/');let bad=0;const f=(t,x)=>{bad++;console.log(t,x)};
const banks=Object.fromEntries(G.map(g=>['g'+g,g===1?d.WORDS:g===2?d.LINES:d.TERMS[g]??d.TERMS]));
for(const g in banks){const b=banks[g];console.log(g,b.length,b.length/6);const s=new Map();b.forEach((q,i)=>{const k=q.full??q.word;if(s.has(k))f('dup',k);s.set(k,i);if(q.img&&!fs.existsSync(P+q.img))f('img',q.img);const r=q.right??q.word[q.gap];if(q.gap>=q.word?.length)f('gap',q.word);if(new Set([r,...q.wrong]).size!==3)f('choice',k)});
 const R=new Map();b.forEach((q,i)=>{const r=q.right??q.word;if(R.has(r))console.log(' right twice',g,r,Math.floor(R.get(r)/6),Math.floor(i/6));R.set(r,i)})}
for(const g of G)for(const q of d.TOPICS[g]){if(q[2].length!==6)f('rows',q[0])}
for(const g of G)console.log(g,'letters twice',d.TOPICS[g].map(x=>x[0]).filter((x,i,a)=>a.indexOf(x)!==i));
for(const g of G){const s=d.SUBJECTS[g][0];console.log(s.id,s.rows.length);const S=new Set();s.rows.forEach(r=>{const k=r[0]+'|'+(r[5]??'');if(S.has(k))f('look dup',k);S.add(k);if(new Set(r.slice(1,4)).size!==3)f('look choice',r)})
 for(let i=0;i<s.rows.length;i+=3){const a=s.rows.slice(i,i+3).map(r=>r[0]);if(new Set(a).size<3)f('same ask a day',a)}
 if(process.argv[2])s.rows.slice(45).forEach(r=>console.log(r.join(' / ')))}
console.log('bad',bad)
