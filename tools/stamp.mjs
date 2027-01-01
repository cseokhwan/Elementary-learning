/* 버전 도장: public의 html, js, css 내용으로 짧은 표시를 만들어 모든 파일에 똑같이 찍습니다.
   새로 올리는 동안 옛 파일과 새 파일이 섞이면 app.js가 알아채고 다시 엽니다.
   쓰는 법: node tools/stamp.mjs          (커밋하기 전에)
           node tools/stamp.mjs --check  (찍혀 있는지만 보기) */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../public/', import.meta.url);
const JS = ['more', 'look', 'plus', 'read', 'g4', 'g5', 'g6', 'half3', 'half4', 'half5', 'half6', 'high', 'pic', 'why', 'see', 'tale', 'trace', 'hanja', 'cal', 'pen', 'app'].map((n) => `js/${n}.js`);
const CSS = ['css/style.css'];
const PAGE = 'index.html';
const spots = [
  ...JS.map((f) => [f, /^\(window\.BUILD \?\?= \[\]\)\.push\('([^']*)'\);\n/, (v) => `(window.BUILD ??= []).push('${v}');\n`]),
  ...CSS.map((f) => [f, /:root \{ --build: "([^"]*)"; \}\n?$/, (v) => `:root { --build: "${v}"; }\n`]),
  [PAGE, /<meta name="build" content="([^"]*)">/, (v) => `<meta name="build" content="${v}">`],
];
const text = Object.fromEntries([...spots.map(([f]) => f), 'css/tokens.css', 'css/base.css'].map((f) => [f, readFileSync(new URL(f, root), 'utf8')]));
const hash = createHash('sha256');
for (const [f, at, put] of spots) {
  if (!at.test(text[f])) { console.error(`${f}: 도장 찍을 자리가 없어요`); process.exit(1); }
  hash.update(text[f].replace(at, put('')));
}
hash.update(text['css/tokens.css'] + text['css/base.css']);
const mark = hash.digest('hex').slice(0, 10);
const old = spots.filter(([f, at]) => at.exec(text[f])[1] !== mark).map(([f]) => f);
if (process.argv.includes('--check')) { console.log(old.length ? `다시 찍어야 해요: ${old.join(', ')}` : `맞아요 ${mark}`); process.exit(old.length ? 1 : 0); }
for (const [f, at, put] of spots) writeFileSync(new URL(f, root), text[f].replace(at, put(mark)));
console.log(`찍었어요 ${mark}`);
