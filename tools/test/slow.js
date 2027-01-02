// 신호는 잡히는데 답이 오지 않는 인터넷. 한 번 열었던 기기는 저장해 둔 화면으로 곧 열려야 합니다
const { chromium } = require('playwright');
const http = require('http');
let bad = 0;
const ok = (n, c, x = '') => { if (!c) { bad += 1; console.log('실패', n, x); } };
(async () => {
  // 8123번 앞에 서서, 시키면 답을 붙잡고 있습니다
  let hold = false;
  const held = new Set();
  const front = http.createServer((q, r) => {
    const go = () => { const up = http.get({ port: 8123, path: q.url, headers: { ...q.headers, host: 'localhost:8123' } }, (a) => { r.writeHead(a.statusCode, { ...a.headers, 'cache-control': 'public, max-age=0, must-revalidate' }); a.pipe(r); }); up.on('error', () => r.destroy()); };
    if (hold) held.add(go); else go();
  }).listen(0);
  const U = `http://localhost:${front.address().port}/`;
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul' });
  const p = await c.newPage();
  p.on('pageerror', (e) => ok('오류', false, e.message));
  await p.addInitScript(() => { localStorage.shown = '99'; localStorage.grade = 3; });
  await p.goto(U);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await p.reload(); await p.waitForTimeout(1200);
  hold = true;
  const t = Date.now();
  await p.goto(U, { timeout: 20000, waitUntil: 'domcontentloaded' }).catch((e) => ok('열림', false, e.message.slice(0, 60)));
  const took = Date.now() - t;
  ok('오래 걸림', took < 7000, took);
  if (!bad) {
    await p.waitForTimeout(500);
    ok('학습관', await p.locator('#study-list .room').count() > 5);
    await p.evaluate(() => { location.hash = 'math'; }); await p.waitForTimeout(300);
    ok('수학', await p.locator('#math .btn:visible').count() > 2);
  }
  // 신호가 돌아오면 다시 새 파일을 씁니다
  hold = false; held.forEach((go) => go()); held.clear();
  await p.waitForTimeout(500);
  let asked = 0; p.on('response', () => { asked += 1; });
  await p.goto(U); ok('다시 열림', asked > 5 && await p.locator('#study-list .room').count() > 5);
  // 처음 온 기기에서 다 불러오기 전에 학년과 이름 단추를 누릅니다
  for (const what of ['grade', 'who', 'room']) {
    const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul' });
    const q = await c2.newPage();
    q.on('pageerror', (e) => ok('오류', false, e.message));
    await q.addInitScript(() => { localStorage.shown ??= '99'; });
    let free; const gate = new Promise((go) => { free = go; });
    await q.route('**/js/app.js', async (x) => { await gate; await x.continue(); });
    const done = q.goto(U);
    await q.waitForSelector('#now-go');
    await q.waitForFunction(() => document.querySelector('#study-list .room'));
    if (what === 'grade') await q.selectOption('#grade', '4'); else await q.click(what === 'who' ? '#who-open' : '#now-go', { noWaitAfter: true });
    free(); await done; await q.waitForTimeout(500);
    if (what === 'grade') ok('먼저 고른 학년', await q.evaluate(() => localStorage.grade) === '4' && await q.inputValue('#grade') === '4');
    if (what === 'who') ok('먼저 누른 이름', await q.locator('dialog[open]').count() === 1);
    if (what === 'room') ok('먼저 누른 시작', await q.locator('#word').isVisible());
    await c2.close();
  }
  console.log(bad ? `실패 ${bad}` : '통과', `${took}ms`);
  await b.close(); front.close(); process.exit(bad ? 1 : 0);
})();
