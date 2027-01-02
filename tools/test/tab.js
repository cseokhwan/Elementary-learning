// 태블릿, 접는 폰, 눕힌 화면, 큰 모니터에서 답 단추가 첫 화면 안에 있고, 옆으로 넘치거나 누르기 작은 단추가 없는지 봅니다
const { chromium } = require('playwright');
const SIZES = [[540, 720], [600, 960], [673, 841], [744, 1133], [768, 1024], [820, 1180], [912, 1368], [1024, 1366], [667, 375], [740, 360], [844, 390], [717, 512], [853, 533], [960, 600], [899, 700], [1024, 600], [1024, 768], [1180, 820], [1366, 1024], [1920, 1080], [2560, 1440]];
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  const jobs = SIZES.flatMap((s, i) => [[...s, i % 2 ? 1 : 2], [...s, i % 2 ? 4 : 6]]);
  const go = async () => {
    for (let j; (j = jobs.shift());) {
      const [w, h, g] = j;
      const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
      const p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('실패 오류', e.message); });
      await p.addInitScript((grade) => { localStorage.shown = '99'; localStorage.grade = grade; }, g);
      await p.goto('http://localhost:8123/');
      const ids = await p.evaluate((n) => [...new Set([...document.querySelectorAll('main>section[id]')].map((e) => e.id).filter((x) => x !== 'more' && x !== 'trace').concat('hanja', MORE.subjects[n].map((x) => x[0])))], g);
      for (const id of ids) {
        await p.evaluate((x) => { location.hash = x; }, id);
        await p.waitForTimeout(110);
        const r = await p.evaluate(() => {
          const s = [...document.querySelectorAll('main>section')].find((e) => e.checkVisibility());
          const on = (e) => e.checkVisibility() && e.getBoundingClientRect().height > 0;
          const box = (q) => [...s.querySelectorAll(q)].filter(on).map((e) => e.getBoundingClientRect());
          return { low: Math.max(0, ...box('.choices .btn, .numbers .btn').map((k) => k.bottom + scrollY)) - innerHeight, wide: document.documentElement.scrollWidth - innerWidth, small: box('button, a.btn, select').filter((k) => k.height < 43).length };
        });
        // 폭이 좁은 540x720과 긴 글을 읽는 세운 작은 화면에서는 답이 조금 내려가도 됩니다. 아래로 밀어 볼 수 있습니다
        if (r.wide > 0 || r.small || (r.low > 1 && !(w < 600 && h < 760) && !(/^read/.test(id) && h > w && h < 900))) { bad += 1; console.log('실패', `${w}x${h}`, g, id, JSON.stringify(r)); }
      }
      await c.close();
    }
  };
  await Promise.all([1, 2, 3, 4].map(go));
  await b.close();
  console.log(bad ? `실패 ${bad}` : '통과');
  process.exit(bad ? 1 : 0);
})();
