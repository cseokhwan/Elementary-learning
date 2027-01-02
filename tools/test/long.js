// 오래 쓴 기기: 3년 치 기록을 넣고도 모든 화면이 곧 열리는지, 리포트의 말과 2월 29일 일정이 맞는지 봅니다
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const ok = (n, v, x = '') => { if (!v) { bad += 1; console.log('실패', n, x); } };
  await Promise.all([1, 3, 6].map(async (g) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
    const p = await c.newPage();
    p.on('pageerror', (e) => ok('오류', false, e.message));
    await p.clock.setFixedTime(new Date('2029-02-28T17:00:00+09:00'));
    await p.goto('http://localhost:8123/');
    const fill = async (marks) => { await p.addScriptTag({ url: 'js/hanja.js' }); return p.evaluate(([grade, now]) => {
      const S = (k, v) => { localStorage[k] = JSON.stringify(v); };
      const days = [...Array(1095).keys()].map((i) => { const d = new Date(); d.setDate(d.getDate() - 1095 + i); return d; });
      const k = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
      S('shown', 99); S('grade', grade); S('stamps', days.map(k)); S('habitDays', days.map(k));
      S('earned', Object.fromEntries(days.map((d) => [k(d), 12]))); S('stuck', [...Array(1900).keys()]);
      S('log', Object.fromEntries(days.slice(-70).map((d) => [k(d), now])));
      const missed = {}; const asked = {};
      MORE.subjects[grade].forEach(([id, , rows]) => { asked[id] = {}; rows.forEach((r, i) => { asked[id][i] = 20000 + i; if (Object.keys(missed).length < 300) missed[`m:${id}:${i}`] = [i % 4, iso(days[1094 - (i % 40)]), Date.now() - i * 1e6]; }); });
      S('missed', missed); S('asked', asked);
      S('hanja', Object.fromEntries(Object.values(HANJA).flat().map((r, i) => [r[0], [i % 5, 20000]])));
      S('events', [...[...Array(200).keys()].map((i) => ({ id: i.toString(16).padStart(8, '0'), t: `일정 ${i}`, d: iso(days[i * 5]), h: '15:00', r: '' })), { id: 'aaaaaaaa', t: '윤일 생일', d: '2028-02-29', h: '', r: 'y' }]);
    }, [g, marks]); };
    await fill({ word: [6, 2], math: [6, 2], dictation: [6, 2] });
    await p.reload();
    const ids = await p.evaluate((n) => [...new Set([...document.querySelectorAll('main>section[id]')].map((e) => e.id).filter((x) => x !== 'more').concat('hanja', MORE.subjects[n].map((x) => x[0])))], g);
    for (const id of ids) {
      const t = Date.now();
      const r = await p.evaluate((x) => { location.hash = x; return new Promise((done) => { setTimeout(() => done([document.documentElement.scrollWidth - innerWidth, [...document.querySelectorAll('main>section')].filter((e) => e.checkVisibility()).length]), 60); }); }, id);
      ok('화면', r[0] <= 0 && r[1] === 1 && Date.now() - t < 2500, `${g} ${id} ${r} ${Date.now() - t}ms`);
    }
    const tip = async () => { await p.evaluate(() => { location.hash = 'report'; }); await p.waitForTimeout(150); return p.textContent('#report-tip'); };
    ok('셋이 비슷', (await tip()).startsWith('여러 과목을 비슷하게 어려워해요'), await tip());
    await fill({ word: [6, 2], math: [6, 2], dictation: [6, 0] }); await p.reload();
    ok('둘이 비슷', (await tip()).startsWith('국어와 수학을 가장 어려워해요'), await tip());
    await fill({ word: [6, 1], math: [6, 4], dictation: [6, 0] }); await p.reload();
    ok('하나만', (await tip()).startsWith('수학을 가장 어려워해요'), await tip());
    await p.evaluate(() => { location.hash = 'cal'; }); await p.waitForTimeout(150);
    ok('평년의 윤일 생일', (await p.textContent('#cal-list')).includes('윤일 생일'), await p.textContent('#cal-list'));
    await p.clock.setFixedTime(new Date('2032-02-28T17:00:00+09:00')); await p.reload(); await p.waitForTimeout(150);
    ok('윤년에는 29일에만', !(await p.textContent('#cal-list')).includes('윤일 생일'));
    await c.close();
  }));
  console.log(bad ? `실패 ${bad}` : '통과');
  await b.close(); process.exit(bad ? 1 : 0);
})();
