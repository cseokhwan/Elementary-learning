const fs=require('fs');const D=require('path').join(__dirname,'../../public/js/');
const src=fs.readFileSync(D+'app.js','utf8').split('\n');global.window={};eval(fs.readFileSync(D+'more.js','utf8'));for(const f of ['look','plus','read','g4','g5','g6','half3','half4','half5','half6','high','pic','why','tale'])eval(fs.readFileSync(D+f+'.js','utf8'));
const S=src.findIndex(l=>/^  const PICS/.test(l)),E=src.findIndex(l=>/^  const SUBJECTS/.test(l));
const d=eval(src.slice(S,E+1).join('\n')+';({WORDS,LINES,TERMS,SUBJECTS,TOPICS})');
module.exports=d;if(require.main!==module)return;
const gapRep=(name,keys,per)=>{const n=keys.length;const by={};keys.forEach((k,i)=>(by[k]??=[]).push(i));const out=[];for(const [k,p] of Object.entries(by))if(p.length>1){const days=p.map(i=>Math.floor(i/per));let g=[];for(let i=0;i<days.length;i++){const nx=i+1<days.length?days[i+1]:days[0]+Math.ceil(n/per);g.push(nx-days[i])}out.push([k,'days',days.join(','),'gap',Math.min(...g)])}
console.log(`\n${name}: ${n} rows, ${n/per} days, rem ${n%per}, dup keys ${out.length}`);out.sort((a,b)=>a[4]-b[4]).slice(0,40).forEach(x=>console.log('  ',...x))};
gapRep('g1 word',d.WORDS.map(x=>x.word),6);
gapRep('g2 full',d.LINES.map(x=>x.full),6);gapRep('g2 right',d.LINES.map(x=>x.right),6);gapRep('g2 pic',d.LINES.map(x=>x.img),6);
for(const g of [3,4,5,6]){gapRep(`g${g} full`,d.TERMS[g].map(x=>x.full),6);gapRep(`g${g} right`,d.TERMS[g].map(x=>x.right),6)}
for(const g of [1,2,3,4,5,6])for(const s of d.SUBJECTS[g]){gapRep(`g${g} ${s.id} ask`,s.rows.map(r=>r[0]),3);gapRep(`g${g} ${s.id} right`,s.rows.map(r=>r[1]),3)}
