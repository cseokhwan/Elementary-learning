// 4~6학년 숫자판(분수, 몫과 나머지, 소수, 다시 풀기)과 영어의 세 가지 문제(뜻, 듣기, 낱말 순서), 사회와 과학의 두 학기를 봅니다
const { chromium } = require('./pad.js');
const U = process.env.U || 'http://localhost:8123/';
let n = 0;
let bad = 0;
const ok = (t, v, x = '') => { n += 1; if (!v) { bad += 1; console.log('FAIL', t, x); } };
(async () => {
  const b = await chromium.launch();
  const open = async (g, day, hash, ls = {}, vp = { width: 390, height: 800 }) => {
    const c = await b.newContext({ viewport: vp, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
    const p = await c.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', (e) => ok('error', 0, e.message));
    await p.clock.setFixedTime(new Date(`${day}T10:00:00+09:00`));
    await p.addInitScript(([g, ls]) => { window.V = []; speechSynthesis.speak = (u) => { V.push([u.lang, u.text]); setTimeout(() => u.onend?.(), 1); }; localStorage.shown = '99'; localStorage.grade ??= g; for (const k in ls) localStorage[k] ??= JSON.stringify(ls[k]); }, [g, ls]);
    await p.goto(U + hash);
    await p.waitForTimeout(250);
    return p;
  };
  const type = (p, pairs) => p.evaluate((pairs) => {
    const pad = [...document.querySelectorAll('.pad')].find((x) => x.offsetParent);
    const key = (t) => [...pad.querySelectorAll('.pad__keys .btn')].find((x) => x.textContent === t).click();
    for (const [name, v] of Object.entries(pairs)) { const x = [...pad.querySelectorAll('.pad__box')].find((y) => y.dataset.name === name); x.click(); while (x.textContent) { key('지우기'); x.click(); } for (const c of v) key(c); }
    key('확인');
    return { msg: pad.closest('.play__sheet').querySelector('.say').textContent, right: !!pad.querySelector('.is-right') };
  }, pairs);
  const jobs = [];
  // 다시 풀기에 셈을 하나씩 넣어 두고 답을 써 봅니다
  for (const [g, sum, tries] of [
    [5, '1/3+1/6', [[{ 분자: '3', 분모: '6' }, /더 약분/], [{ 분자: '1', 분모: '2' }, true]]],
    [5, '2/3+5/6', [[{ 분자: '3', 분모: '2' }, /대분수/], [{ 분자: '9', 분모: '2' }, /괜찮아요/], [{ 자연수: '1', 분자: '1', 분모: '2' }, true]]],
    [4, '1/4+1/4', [[{ 분모: '4' }, /분자를 써/], [{ 분자: '1', 분모: '2' }, true]]],
    [4, '1/4+1/4', [[{ 분자: '2', 분모: '4' }, true]]],
    [4, '85÷21', [[{ 몫: '4' }, /괜찮아요/], [{ 몫: '4', 나머지: '1' }, true]]],
    [4, '84÷21', [[{ 몫: '4' }, true]]],
    [4, '0.7+0.3', [[{ 답: '1.0' }, true]]],
    [6, '7.5÷2.5', [[{}, /답을 써/], [{ 답: '2' }, /괜찮아요/], [{ 답: '2' }, /괜찮아요/], [{ 답: '2' }, /답은 3이에요/], [{ 답: '3' }, true]]],
  ]) jobs.push(async () => {
    const p = await open(g, '2027-04-14', '#again', { missed: { [`s:${g}:${sum}`]: [0, '2027-04-12', 1] } });
    for (const [pairs, want] of tries) { const r = await type(p, pairs); ok(`again ${g} ${sum} ${JSON.stringify(pairs)}`, want === true ? r.right : want.test(r.msg) && !r.right, JSON.stringify(r)); }
    await p.context().close();
  });
  // 글자판으로 쓰기, 화면에 들어맞는지, 확인하면 다음으로
  for (const g of [4, 5, 6]) for (const day of ['2027-04-12', '2027-10-12']) for (const [w, h] of [[360, 640], [390, 800], [1280, 800]]) jobs.push(async () => {
    const p = await open(g, day, '#math', {}, { width: w, height: h });
    await p.keyboard.press('4');
    ok('key types', (await p.textContent('.pad__box.is-on')) === '4');
    await p.keyboard.press('Backspace');
    ok('key wipes', (await p.textContent('.pad__box.is-on')) === '');
    const at = await p.evaluate(() => { const a = document.querySelector('#math .pad__ok').getBoundingClientRect(); const s = document.querySelector('#sum').getBoundingClientRect(); const nav = document.querySelector('.tabs, nav')?.getBoundingClientRect(); return { a: a.bottom, s: s.top, wide: document.documentElement.scrollWidth > innerWidth, h: innerHeight, top: nav?.top }; });
    ok(`fits ${g} ${w}x${h}`, !at.wide && at.a <= at.h && at.s >= 0, JSON.stringify(at));
    const seen = [];
    for (let i = 0; i < 4; i += 1) { await p.evaluate(() => window.solvePad()); ok(`solved ${g} ${day}`, await p.evaluate(() => !!document.querySelector('#numbers .is-right') && !document.querySelector('#sum .tile--gap'))); if (await p.evaluate(() => document.querySelector('#end').open)) break; seen.push(1); await p.evaluate(() => document.querySelector('#math-next').click()); }
    ok(`four sums ${g}`, seen.length === 3, seen.length);
    await p.context().close();
  });
  // 영어: 하루에 세 꼴이 하나씩
  for (const [g, id] of [[3, 'english'], [4, 'english-d'], [5, 'english-e'], [6, 'english-f']]) for (let d = 0; d < 30; d += g === 3 ? 1 : 3) jobs.push(async () => {
    const day = new Date(Date.UTC(2027, 2, 10 + d)).toISOString().slice(0, 10);
    const p = await open(g, day, `#${id}`);
    const ways = [];
    for (let i = 0; i < 3; i += 1) {
      const q = await p.evaluate(() => ({ way: document.querySelector('#more').dataset.way, word: document.querySelector('#more-word').textContent, pic: !document.querySelector('#more-pic').hidden, ask: document.querySelector('#more-ask').textContent, list: [...document.querySelectorAll('#more-choices .btn')].map((x) => x.textContent) }));
      ways.push(q.way);
      if (q.way === 'hear') {
        ok('nothing shown before hearing', q.word === '듣기' && !q.pic, JSON.stringify(q));
        await p.evaluate(() => { V.length = 0; document.querySelector('#more-word').click(); });
        ok('speaks english', (await p.evaluate(() => V.length === 1 && /^en/.test(V[0][0]) && V[0][1].length > 0)), await p.evaluate(() => JSON.stringify(V)));
      }
      if (q.way === 'order') ok('order words', q.list.length > 2 && q.list.length < 8 && /[가-힣]/.test(q.ask) && !q.list.some((w) => /[가-힣]/.test(w)), JSON.stringify(q));
      ok('no sideways', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.evaluate(() => { window.solvePad(); for (const x of document.querySelectorAll('#more-choices .btn')) { if (document.querySelector('#more-choices .is-right, #more-choices .spell')) break; x.click(); } window.solvePad(); });
      ok(`${g} ${d} ${q.way} done`, await p.evaluate(() => !!document.querySelector('#more-choices .is-right') && document.querySelector('#more-word').textContent !== '듣기'));
      if (i < 2) await p.evaluate(() => document.querySelector('#more-next').click());
    }
    ok(`${g} ${d} ways`, ways[0] === 'read' && ways[1] === 'hear', ways.join());
    if (ways[2] !== 'order') console.log('순서 문제가 없는 날', g, d);
    await p.context().close();
  });
  // 사회와 과학: 고른 학기의 모든 문제가 차례대로 한 번씩. 날마다 다시 열어야 해서 앞뒤 둘로 나누어 봅니다
  for (const [g, id] of [[3, 'social'], [3, 'science'], [4, 'social-d'], [5, 'science-e'], [6, 'social-f']]) for (const t of ['1', '2']) for (const half of [0, 1]) jobs.push(async () => {
    const { MORE } = window;
    const days = MORE.turns[id][t - 1].length / 3;
    const [from, to] = half ? [Math.ceil(days / 2), days] : [0, Math.ceil(days / 2)];
    const p = await open(g, new Date(Date.UTC(2027, 4, 1 + from)).toISOString().slice(0, 10), `#${id}`, { level: `${g}:${t}` });
    const seen = new Set();
    for (let d = from; d < to; d += 1) {
      if (d > from) { await p.clock.setFixedTime(new Date(Date.UTC(2027, 4, 1 + d, 1))); await p.reload(); await p.waitForTimeout(120); }
      for (let i = 0; i < 3; i += 1) { seen.add(await p.textContent('#more-ask')); await p.evaluate(() => { for (const x of document.querySelectorAll('#more-choices .btn')) { if (document.querySelector('#more-choices .is-right, #more-choices .spell')) break; x.click(); } window.solvePad(); }); if (i < 2) await p.evaluate(() => document.querySelector('#more-next').click()); }
    }
    const S = Object.values(MORE.subjects).flat().find((x) => x[0] === id)[2];
    const mine = new Set(MORE.turns[id][t - 1].map((i) => S[i][0]));
    ok(`${id} ${t} 모두 한 번씩 ${half + 1}`, seen.size === (to - from) * 3 && [...seen].every((q) => mine.has(q)), `${seen.size} ${[...seen].filter((q) => !mine.has(q)).slice(0, 3)}`);
    await p.context().close();
  });
  global.window = {};
  for (const f of ['more', 'look', 'plus', 'read', 'g4', 'g5', 'g6', 'half3', 'half4', 'half5', 'half6', 'high', 'pic', 'why']) require(`../../public/js/${f}.js`);
  // PART=0/3처럼 주면 셋으로 나눈 한 몫만 합니다
  const [part, of] = (process.env.PART || '0/1').split('/').map(Number);
  jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % of === part));
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const t = Date.now(); const k = jobs.length; await jobs.shift()(); if (process.env.SLOW) console.log('job', k, Date.now() - t); } }));
  await b.close();
  console.log('kinds', n, 'bad', bad);
  process.exitCode = bad ? 1 : 0;
})();
