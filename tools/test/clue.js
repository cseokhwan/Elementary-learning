// 실마리, 먼저 생각하기, 바꾸어 내는 다시 풀기
const { chromium } = require('./pad.js');
let bad = 0;
const ok = (n, c, x = '') => { if (!c) { bad += 1; console.log('실패', n, x); } };
(async () => {
  const b = await chromium.launch();
  const open = async (g, hash, ls = {}) => {
    const c = await b.newContext({ viewport: { width: 360, height: 700 }, serviceWorkers: 'block', timezoneId: 'Asia/Seoul' });
    const p = await c.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => ok('오류', false, e.message));
    await p.clock.setFixedTime(new Date('2027-01-02T10:00:00+09:00'));
    await p.addInitScript(([grade, all]) => { if (localStorage.ready) return; localStorage.ready = 1; localStorage.shown = '99'; localStorage.grade = grade; for (const k in all) localStorage[k] = JSON.stringify(all[k]); }, [g, ls]);
    await p.goto(`http://localhost:8123/${hash}`);
    await p.waitForTimeout(400);
    return p;
  };
  const text = (p, s) => p.evaluate((q) => { const e = document.querySelector(q).cloneNode(true); e.querySelectorAll('[aria-hidden]').forEach((x) => x.remove()); return e.textContent; }, s); // 쌓아 그린 분수는 빼고 읽습니다
  // 지금 문제의 답을 모두 찾아 둡니다
  const answer = (p) => p.evaluate(() => { const ask = document.querySelector('#more-ask').textContent; const now = [...document.querySelectorAll('#more-choices .btn')].map((x) => x.value); return Object.values(MORE.subjects).flat().flatMap((s) => s[2]).find((r) => r[0] === ask && r.slice(1, 4).every((x) => now.includes(x))); });
  const miss = (p, right) => p.evaluate((r) => [...document.querySelectorAll('#more-choices .btn:not(:disabled)')].find((x) => x.value !== r).click(), right);
  const jobs = [];
  // 과목마다 오늘 문제를 일부러 틀려 봅니다. 첫 실마리에는 답이 없고, 둘째에는 까닭이 모두 나옵니다
  for (const [g, ids] of Object.entries({ 1: ['life-a', 'nature-a', 'look-a', 'read-a'], 2: ['life-b', 'nature-b', 'look-b', 'read-b'], 3: ['social', 'science', 'look-c', 'read-c'], 4: ['social-d', 'science-d', 'look-d', 'read-d'], 5: ['social-e', 'science-e', 'look-e', 'read-e'], 6: ['social-f', 'science-f', 'look-f', 'read-f'] })) jobs.push(async () => {
    for (const id of ids) {
      const p = await open(g, `#${id}`);
      let thought = 0;
      for (let i = 0; i < 3; i += 1) {
        const row = await answer(p);
        const wait = await p.locator('#more-open').isVisible();
        if (/^몇 시/.test(row[0])) { const box = p.locator('#more-choices .btn'); for (let k = 0; k < 3 && !await p.locator('#more-choices .is-right').count(); k += 1) await box.nth(k).click(); ok(`${id} 시계`, await p.locator('#more-choices .is-right').count() === 1); if (i < 2) await p.evaluate(() => document.querySelector('#more-next').click()); continue; }
        if (wait) { thought += 1; ok(`${id} 보기 가림`, !await p.locator('#more-choices').isVisible()); await p.click('#more-open'); }
        ok(`${id} 보기 보임`, await p.locator('#more-choices').isVisible());
        await miss(p, row[1]);
        const one = await text(p, '#more-msg');
        ok(`${id} 첫 실마리`, /^괜찮아요\./.test(one) && one.length > 12 && (/^read/.test(id) || !one.includes(row[1])), one);
        if (/^read/.test(id)) ok(`${id} 색칠`, !/색칠한/.test(one) || await p.locator('#more-story .is-key').count() === 1, one);
        await miss(p, row[1]);
        const two = await text(p, '#more-msg');
        ok(`${id} 둘째`, two.startsWith('답이 하나 남았어요.') && (/^몇 시/.test(row[0]) || two.includes(row[4])), two);
        await p.evaluate((r) => { [...document.querySelectorAll('#more-choices .btn')].find((x) => x.value === r).click(); }, row[1]);
        ok(`${id} 맞힘`, (await text(p, '#more-msg')).startsWith('맞았어요!'));
        if (i < 2) { await p.evaluate(() => document.querySelector('#more-next').click()); ok(`${id} 색 지움`, !await p.locator('#more-story .is-key').count()); }
      }
      if (/^(social|science)/.test(id)) ok(`${id} 까닭 문제`, thought > 0, thought);
      else ok(`${id} 가리지 않음`, !thought);
      await p.context().close();
    }
  });
  // 다시 풀기: 첫 번째는 같은 문제, 두 번째부터는 바꾸어 냅니다. 기록은 처음 문제의 것을 옮깁니다
  const rowsOf = (p, g, id) => p.evaluate(([n, x]) => MORE.subjects[n].find((s) => s[0] === x)[2].map((r) => r.slice(0, 5)), [g, id]);
  const first = await open(4, '#home');
  const dew = (await rowsOf(first, 4, 'science-d')).findIndex((r) => r[1] === '응결');
  const thanks = (await rowsOf(first, 3, 'english')).findIndex((r, i) => i > 2 && r[0][0] !== '@');
  const word = (await rowsOf(first, 3, 'english'))[thanks];
  await first.context().close();
  for (const [g, k, box, want, right] of [
    [4, `m:science-d:${dew}`, 0, /무엇일까요\?$/, '응결'], [4, `m:science-d:${dew}`, 1, /^‘응결’에 맞는 설명은/, '차가운 컵 겉면에 물방울이 맺히는 현상'],
    [3, `m:english:${thanks}`, 0, /./, word[1]], [3, `m:english:${thanks}`, 2, /영어로 하면/, word[0]],
  ]) jobs.push(async () => {
    const p = await open(g, '#again', { missed: { [k]: [box, '2026-12-31', 1] } });
    ok(`${k} ${box} 물음`, want.test(await text(p, '#again-ask')), await text(p, '#again-ask'));
    const pick = (yes) => p.evaluate(([r, y]) => { const x = [...document.querySelectorAll('#again-choices .btn:not(:disabled)')].find((e) => (e.textContent === r) === y); x?.click(); return !!x; }, [right, yes]);
    ok(`${k} ${box} 틀림`, await pick(false));
    ok(`${k} ${box} 실마리`, (await text(p, '#again-msg')).startsWith('괜찮아요.'), await text(p, '#again-msg'));
    ok(`${k} ${box} 답`, await pick(true));
    const left = await p.evaluate(() => Object.keys(JSON.parse(localStorage.missed ?? '{}')));
    ok(`${k} ${box} 기록`, left.every((x) => x === k), left);
    await p.context().close();
  });
  // 셈: 둘째 번에는 생김새가 같은 다른 셈. 답을 맞히면 처음 셈의 기록이 한 칸 올라갑니다
  for (const [g, s, shape] of [[2, '47+38', /^\d\d \+ \d\d/], [3, '24×3', /^\d\d × \d /], [3, '84÷4', /^\d\d ÷ \d /]]) jobs.push(async () => {
    const k = `s:${g}:${s}`;
    const p = await open(g, '#again', { missed: { [k]: [1, '2026-12-30', 1] } });
    const now = await p.evaluate(() => document.querySelector('#again').innerText.replace(/\s+/g, ' '));
    const key = await p.evaluate(() => Object.entries(JSON.parse(localStorage.missed))[0]);
    ok(`${k} 기록 그대로`, key[0] === k, key);
    ok(`${k} 숫자 바뀜`, !now.includes(s.replace(/([+×÷])/, ' $1 ')), now.slice(0, 120));
    await p.evaluate(() => window.solvePad?.());
    for (let i = 0; i < 4; i += 1) await p.evaluate(() => { if (!document.querySelector('#again-choices .is-right, #again-choices .pad')) document.querySelector('#again-choices .btn:not(:disabled)')?.click(); });
    ok(`${k} 맞힘`, await p.locator('#again-choices .is-right').count() > 0 || !await p.locator('#again-choices .btn').count(), now.slice(0, 120));
    await p.context().close();
  });
  // 국어와 수학의 실마리
  for (const [g, want] of [[1, /[이가] 돼요|같은 모양/], [2, /같은 모양|글자를 잘 살펴/], [3, /들어간 말을 하나|넣어서 읽어 보면/], [6, /들어간 말을 하나|넣어서 읽어 보면/]]) jobs.push(async () => {
    const p = await open(g, '#word');
    let said = '';
    for (let i = 0; i < 8 && !said; i += 1) {
      await p.evaluate(() => document.querySelector('#word-choices .btn:not(:disabled)').click());
      if (await p.locator('#word-choices .is-no').count()) said = await text(p, '#word-msg');
      else await p.evaluate(() => document.querySelector('#word-next').click());
    }
    ok(`국어 ${g}`, /^괜찮아요\./.test(said) && want.test(said), said);
    await p.goto('http://localhost:8123/#math');
    await p.waitForTimeout(300);
    const n = await p.locator('#numbers .btn').count();
    if (n && g < 4) {
      let sum = '';
      for (let i = 0; i < 8 && !sum; i += 1) {
        const pad = await p.locator('#numbers .pad').count();
        await p.evaluate(() => { const keys = [...document.querySelectorAll('#numbers .pad .btn')]; if (keys.length) { keys.find((x) => x.textContent === '0').click(); keys.at(-1).click(); } else document.querySelector('#numbers .btn:not(:disabled)').click(); });
        if (pad || await p.locator('#numbers .is-no').count()) sum = await text(p, '#math-msg');
        else await p.evaluate(() => document.querySelector('#math-next')?.click());
      }
      ok(`수학 ${g}`, /^괜찮아요\./.test(sum) && sum.length > 14 && !/undefined|NaN/.test(sum), sum);
    }
    await p.context().close();
  });
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()(); }));
  await b.close();
  console.log(bad ? `실패 ${bad}` : '통과');
  process.exitCode = bad ? 1 : 0;
})();
