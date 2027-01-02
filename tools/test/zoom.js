// 화면을 확대했거나 글자를 크게 키운 휴대폰에서 글자가 겹치거나 잘리거나 옆으로 넘치지 않는지 봅니다
const { chromium } = require('playwright');
// [폭, 높이, 브라우저 글자 크기]: 360 휴대폰을 150%, 390을 150%, 360을 120%로 확대한 것과 글자만 150%, 130% 키운 것
const WAYS = [[240, 520, 16], [260, 560, 16], [300, 650, 16], [360, 780, 24], [390, 844, 21]];
(async () => {
  let bad = 0;
  await Promise.all(WAYS.map(async ([w, h, px]) => {
    const b = await chromium.launch({ args: [`--blink-settings=defaultFontSize=${px}`] });
    for (const g of [1, 4, 6]) {
      const c = await b.newContext({ viewport: { width: w, height: h }, timezoneId: 'Asia/Seoul', serviceWorkers: 'block' });
      const p = await c.newPage();
      p.on('pageerror', (e) => { bad += 1; console.log('실패 오류', e.message); });
      await p.addInitScript((grade) => { localStorage.shown = '99'; localStorage.grade = grade; }, g);
      await p.goto('http://localhost:8123/');
      const ids = await p.evaluate((n) => [...new Set([...document.querySelectorAll('main>section[id]')].map((e) => e.id).filter((x) => x !== 'more' && x !== 'trace').concat('hanja', MORE.subjects[n].map((x) => x[0])))], g);
      for (const id of ids) {
        await p.evaluate((x) => { location.hash = x; }, id);
        await p.waitForTimeout(100);
        const r = await p.evaluate(() => {
          const s = [...document.querySelectorAll('main>section')].find((e) => e.checkVisibility());
          const out = [];
          const name = (e) => `${e.id || e.className || e.tagName} ${e.textContent.trim().slice(0, 14)}`;
          // 눈에 보이는 글만 잽니다
          const words = (e) => {
            const all = [];
            const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
            for (let n; (n = walk.nextNode());) { if (!n.data.trim() || n.parentElement.closest('.visually-hidden')) continue; const t = document.createRange(); t.selectNodeContents(n); const k = t.getBoundingClientRect(); if (k.width > 1) all.push(k); }
            const left = Math.min(...all.map((k) => k.left)); const right = Math.max(...all.map((k) => k.right));
            return all.length ? { left, right, top: Math.min(...all.map((k) => k.top)), bottom: Math.max(...all.map((k) => k.bottom)), width: right - left } : { left: 0, right: 0, top: 0, bottom: 0, width: 0 };
          };
          if (document.documentElement.scrollWidth > innerWidth) out.push(['넘침', document.documentElement.scrollWidth]);
          const on = (e) => e.checkVisibility() && !e.closest('.visually-hidden, .sheet, svg') && e.textContent.trim();
          for (const e of [...document.querySelectorAll('header a, header button'), ...s.querySelectorAll('h1, h2, h3, h4, p, button, a, label, .play__no')].filter(on)) {
            const k = words(e);
            if (k.width > 1 && (k.right > innerWidth + 1 || k.left < -1)) out.push(['화면 밖', name(e)]);
            if (e.matches('button, a.btn, label') && k.width > e.getBoundingClientRect().width + 3) out.push(['단추 밖', name(e)]);
          }
          for (const row of s.querySelectorAll('.play__row, .cal__head')) {
            const kids = [...row.children].filter(on).map((e) => [e, words(e)]);
            kids.forEach(([a, x], i) => kids.slice(i + 1).forEach(([d, y]) => { if (x.right > y.left + 1 && y.right > x.left + 1 && x.bottom > y.top + 4 && y.bottom > x.top + 4) out.push(['겹침', name(a), name(d)]); }));
          }
          return out.slice(0, 5);
        });
        if (r.length) { bad += 1; console.log('실패', `${w}/${px}`, g, id, JSON.stringify(r)); }
      }
      await c.close();
    }
    await b.close();
  }));
  console.log(bad ? `실패 ${bad}` : '통과');
  process.exit(bad ? 1 : 0);
})();
