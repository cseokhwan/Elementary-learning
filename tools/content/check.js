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
for (const f of ['more', 'look', 'plus', 'read', 'half3', 'half4', 'half5', 'half6', 'high', 'pic', 'why']) require(`../../public/js/${f}.js`);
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

// 두 학기로 나눈 사회와 과학: 학기마다 세 문제씩 나누어지고 모든 문제가 한 번씩 나오는지, 칸과 보기가 맞는지, 앞 문제와 겹치지 않는지
const { MORE, LOOK } = window;
for (const s of Object.values(MORE.subjects).flat()) {
  const [id, , rows] = s;
  const turns = MORE.turns[id];
  if (turns) {
    if (turns.some((t) => t.length % 3 || t.length < 90) || turns.flat().length !== rows.length || new Set(turns.flat()).size !== rows.length) say('학기', id, turns.map((t) => t.length), rows.length);
    if (new Set(rows.map((r) => r[0])).size !== rows.length) say('되풀이', id);
    // 까닭 문제는 앞 문제의 그림을 다시 쓰기도 합니다. 같은 학기에서는 이레 넘게 떨어져야 합니다
    turns.forEach((t, k) => t.forEach((i, p) => t.slice(p + 1).forEach((j, q) => {
      const gap = Math.floor((p + 1 + q) / 3) - Math.floor(p / 3);
      if (rows[i][5] && rows[i][5] === rows[j][5] && Math.min(gap, t.length / 3 - gap) < 7) say('가까운 날에 같은 그림', id, k + 1, rows[i][5], gap);
    })));
    rows.forEach((r, i) => { if (r.slice(0, 5).some((x) => !x?.trim()) || new Set(r.slice(1, 4)).size !== 3) say('줄', id, i, r); });
  }
  // 정답이 늘 가장 길면 읽지 않고도 맞힙니다
  const long = rows.filter((r) => r[1].length > Math.max(r[2].length, r[3].length)).length / rows.length;
  if (long > 0.34) say('정답이 긴 문제가 많음', id, `${Math.round(long * 100)}%`);
}
if (LOOK.lost.length) say('그림의 짝이 없음', LOOK.lost);
for (const r of Object.values(MORE.subjects).flat().flatMap((s) => s[2])) if (/^[a-z]\//.test(r[5] ?? '') && !require('fs').existsSync(`${__dirname}/../../public/images/${r[5]}.webp`)) say('그림 파일이 없음', r[5]);

// 이야기로 된 셈: 학기마다 30개, 셈에 나온 수가 이야기에도 있는지. 도형 이름이나 ‘일주일’처럼 말로 나오는 수는 WORDS에 둡니다
require('../../public/js/tale.js');
const WORDS = /정사각형|정오각형|정육각형|일주일|241명, 올 때 241명/;
const shown = (t) => { const [w, x] = t.includes('_') ? t.split('_') : ['', t]; const [n, d] = x.split('/'); return `${w ? `${w}[과와] ` : ''}${d ? `${d}분의 ${n}` : n.replace('.', '\\.')}`; };
const told = new Set();
for (const g of [1, 2, 3, 4, 5, 6]) window.TALE[g].forEach((t, i) => {
  const rows = t.trim().split('\n');
  if (rows.length !== 30) say('이야기 30개가 아님', g, i + 1, rows.length);
  rows.forEach((r) => {
    const [q, text, art] = r.split('|');
    if (!art || (/^[a-z]\//.test(art) && !require('fs').existsSync(`${__dirname}/../../public/images/${art}.webp`))) say('이야기 그림', g, r);
    const m = /^([\d_/.]+)([-+×÷])([\d_/.]+)$/.exec(q);
    if (!m || !text || told.has(text) || !/\?|예요\.$/.test(text)) return say('이야기', g, r);
    told.add(text);
    for (const x of [m[1], m[3]]) if (!new RegExp(`(?<![\\d.])${shown(x)}(?!\\d|\\.\\d)`).test(text) && !WORDS.test(text)) say('이야기의 수', g, r);
  });
});
console.log('이야기', told.size, 'bad', bad);
process.exitCode = bad ? 1 : 0;
