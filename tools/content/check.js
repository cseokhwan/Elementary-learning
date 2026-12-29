/* 4~6학년 문제 글을 살핍니다: 칸 수, 겹친 보기, 되풀이된 물음. 쓰는 법: node tools/content/check.js */
global.window = {};
for (const g of [4, 5, 6]) require(`../../public/js/g${g}.js`);
let bad = 0;
const say = (...a) => { bad += 1; console.log(...a); };
const seen = new Map();
const once = (q, where) => { if (seen.has(q)) say('되풀이', where, q, '<-', seen.get(q)); else seen.set(q, where); };
const words = new Set();
for (const g of [4, 5, 6]) {
  const h = window.HIGH[g];
  const blocks = (t) => t.trim().split('\n\n').map((b) => b.split('\n'));
  const T = blocks(h.korean);
  if (T.length !== 30) say(g, 'korean', T.length);
  T.forEach(([head, ...rows], i) => {
    const c = head.split('|');
    if (c.length !== 6 || new Set(c.slice(3)).size !== 3) say(g, 'topic', i, head);
    if (!/^[가-힣][가-힣 ]{0,13}$/.test(c[0]) || words.has(c[0])) say(g, 'word', c[0]);
    words.add(c[0]);
    if (rows.length !== 6) say(g, 'rows', head);
    for (const r of rows) {
      const p = r.split('|');
      if (p.length !== 5 || new Set([p[1], p[3], p[4]]).size !== 3) say(g, 'line', r);
      once(p.slice(0, 3).join('_'), `${g} korean`);
    }
  });
  const row = (r, where) => {
    const p = r.split('|');
    if (p.length !== 5 || p.some((x) => !x.trim()) || new Set(p.slice(1, 4)).size !== 3) say(g, where, r);
    return p;
  };
  const R = blocks(h.read);
  if (R.length !== 30) say(g, 'read', R.length);
  for (const [story, ...qs] of R) {
    once(story, 'read');
    if (qs.length !== 3 || story.split(' / ').length < 5) say(g, 'story', story.slice(0, 30));
    qs.forEach((q) => row(q, 'read'));
  }
  for (const id of ['english', 'social', 'science']) {
    const rows = h[id].trim().split('\n');
    if (rows.length !== 90) say(g, id, rows.length);
    rows.forEach((r) => once(row(r, id)[0], `${g} ${id}`));
  }
}
console.log('bad', bad);
process.exitCode = bad ? 1 : 0;

// 셈으로 만든 ‘도형과 규칙’: 보기가 겹치지 않는지, 묻는 말이 되풀이되지 않는지
for (const f of ['more', 'look', 'plus', 'read', 'high']) require(`../../public/js/${f}.js`);
let looks = 0;
const asked = new Set();
for (const g of [4, 5, 6]) {
  const rows = window.MORE.subjects[g][0][2];
  if (rows.length !== 90) say('90줄이 아님', g, rows.length);
  if (window.MORE.high[g].length !== 30) say('국어 30묶음이 아님', g);
  rows.forEach((r, i) => {
    looks += 1;
    const pick = r.slice(1, 4);
    if (new Set(pick).size !== 3 || r.slice(0, 5).some((x) => typeof x !== 'string' || !x || /undefined|NaN|-\d|\.\d{4}/.test(x))) say('보기', g, i, r);
    const k = `${r[0]} ${r[5] ?? ''}`;
    if (asked.has(k)) say('되풀이', g, i, k);
    asked.add(k);
    if (r[5]) window.LOOK.src(r[5]);
  });
  if (process.argv.includes('--show')) rows.forEach((r, i) => console.log(`${g}-${i} ${r.join(' | ')}`));
}
console.log('도형', looks, '전체 bad', bad);
