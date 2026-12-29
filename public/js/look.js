/* 수학의 ‘시계와 모양’입니다. more.js 다음, app.js보다 먼저 읽힙니다.
   한 줄: [물음, 답, 틀린 답, 틀린 답, 설명, 그림]. 하루 3문제가 시계와 돈, 모양, 규칙과 재기에서 하나씩 나오도록 섞습니다 */
(() => {
  const INK = '#273551';
  const NAVY = '#31507a';
  const RED = '#c2413b';
  const HUES = { r: '#ee6a5f', b: '#4a90d9', y: '#f2b632', g: '#4fae7b', v: '#8d78d1' };
  const f = (n) => Math.round(n * 10) / 10;
  const at = (cx, cy, r, deg) => [f(cx + r * Math.sin((deg * Math.PI) / 180)), f(cy - r * Math.cos((deg * Math.PI) / 180))];
  const text = (x, y, t, size, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle" dominant-baseline="central" font-family="NanumSquareRound,'Apple SD Gothic Neo','Malgun Gothic',sans-serif">${t}</text>`;
  const poly = (cx, cy, r, n, fill, turn = 0) => `<polygon points="${Array.from({ length: n }, (_, i) => at(cx, cy, r, turn + (360 / n) * i).join()).join(' ')}" fill="${fill}" stroke-linejoin="round" stroke="${fill}" stroke-width="4"/>`;
  // 모양 하나: 글자 두 개가 모양과 색입니다 (t 세모, q 네모, c 동그라미, p 오각형, h 육각형)
  const shape = (code, cx, cy, r) => {
    const fill = HUES[code[1]];
    return { t: () => poly(cx, cy + r * 0.18, r, 3, fill), q: () => `<rect x="${f(cx - r * 0.8)}" y="${f(cy - r * 0.8)}" width="${f(r * 1.6)}" height="${f(r * 1.6)}" rx="3" fill="${fill}"/>`, c: () => `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.88)}" fill="${fill}"/>`, p: () => poly(cx, cy, r, 5, fill), h: () => poly(cx, cy, r, 6, fill, 30) }[code[0]]();
  };
  const slot = (cx, cy, r) => `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" rx="8" fill="#fff" stroke="${NAVY}" stroke-width="3" stroke-dasharray="7 5"/>${text(cx, cy, '?', r * 1.2, NAVY)}`;
  const DRAW = {
    clock: (h, m) => {
      const [H, M] = [Number(h), Number(m)];
      const ticks = Array.from({ length: 60 }, (_, i) => { const [a, b] = at(120, 120, 104, i * 6); const [c, d] = at(120, 120, i % 5 ? 99 : 95, i * 6); return `<path d="M${a} ${b}L${c} ${d}" stroke="${INK}" stroke-width="${i % 5 ? 1.5 : 3}"/>`; }).join('');
      const nums = Array.from({ length: 12 }, (_, i) => { const [x, y] = at(120, 120, 80, (i + 1) * 30); return text(x, y, i + 1, 23); }).join('');
      const hand = (deg, r, w, c) => { const [x, y] = at(120, 120, r, deg); return `<path d="M120 120L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
      return [240, 240, `<circle cx="120" cy="120" r="112" fill="#fff" stroke="${NAVY}" stroke-width="8"/>${ticks}${nums}${hand((H % 12) * 30 + M / 2, 44, 11, NAVY)}${hand(M * 6, 74, 6, RED)}<circle cx="120" cy="120" r="8" fill="${INK}"/>`];
    },
    // 돈: 진짜 돈을 베끼지 않고 크기와 색만 다르게 그립니다
    money: (...all) => {
      const items = all.flatMap((x) => { const [n, k = 1] = x.split('*').map(Number); return Array(k).fill(n); });
      const bill = (n) => n >= 1000;
      const [bills, coins] = [items.filter(bill), items.filter((n) => !bill(n))];
      const rows = [];
      const cut = (list, k) => { for (let i = 0; i < list.length; i += k) rows.push(list.slice(i, i + k)); };
      cut(bills, 3);
      cut(coins, coins.length > 5 ? Math.ceil(coins.length / 2) : 5);
      const w = Math.max(...rows.map((r) => r.length * (bill(r[0]) ? 124 : 82))) + 12;
      return [w, rows.length * 82 + 8, rows.map((r, j) => { const step = bill(r[0]) ? 124 : 82; const x0 = (w - r.length * step) / 2 + step / 2; return r.map((n, i) => { const [x, y] = [x0 + i * step, 45 + j * 82]; if (bill(n)) return `<rect x="${x - 57}" y="${y - 30}" width="114" height="60" rx="6" fill="${n === 1000 ? '#cfe0f4' : '#f7d9b8'}" stroke="${n === 1000 ? '#5b84b5' : '#c78a45'}" stroke-width="3"/>${text(x, y, n, 25)}`; const big = { 10: 28, 50: 31, 100: 35, 500: 38 }[n]; return `<circle cx="${x}" cy="${y}" r="${big}" fill="${n === 10 ? '#eab894' : n === 50 ? '#ecd9a0' : '#dfe4ea'}" stroke="${n === 10 ? '#b77a4c' : n === 50 ? '#b59a45' : '#8b96a5'}" stroke-width="3"/>${text(x, y, n, n > 99 ? 24 : 22)}`; }).join(''); }).join('')];
    },
    shapes: (...all) => { const row = all.length > 6 ? Math.ceil(all.length / 2) : all.length; const r = all.length === 1 ? 84 : 36; const s = r * 2 + 16; return [row * s, Math.ceil(all.length / row) * s, all.map((c, i) => { const [x, y] = [(i % row) * s + s / 2, Math.floor(i / row) * s + s / 2]; return c === '?' ? slot(x, y, 34) : shape(c, x, y, r); }).join('')]; },
    nums: (...all) => [all.length * 92, 92, all.map((n, i) => (n === '?' ? slot(i * 92 + 46, 46, 38) : `<rect x="${i * 92 + 8}" y="8" width="76" height="76" rx="8" fill="#fff" stroke="${NAVY}" stroke-width="3"/>${text(i * 92 + 46, 46, n, n.length > 2 ? 30 : 36)}`)).join('')],
    solid: (kind) => [220, 200, { box: `<path d="M30 70L130 70L130 170L30 170Z" fill="#6aa6e0"/><path d="M30 70L78 34L178 34L130 70Z" fill="#a4caee"/><path d="M130 70L178 34L178 134L130 170Z" fill="#3f7ab8"/>`, can: `<path d="M50 48V152A60 22 0 0 0 170 152V48Z" fill="#f2b632"/><ellipse cx="110" cy="48" rx="60" ry="22" fill="#f9d98a"/>`, ball: `<circle cx="110" cy="100" r="78" fill="#ee6a5f"/><ellipse cx="82" cy="66" rx="20" ry="13" fill="#f8aca5" transform="rotate(-35 82 66)"/>` }[kind]],
    // 묶음과 낱개: 100은 큰 판, 10은 긴 막대, 1은 작은 조각
    blocks: (h, t, o) => {
      const cell = (x, y, w, hh, c) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
      let x = 6;
      let out = '';
      for (let i = 0; i < Number(h); i += 1) { for (let r = 0; r < 10; r += 1) for (let c = 0; c < 10; c += 1) out += cell(x + c * 11, 8 + r * 11, 11, 11, HUES.b); x += 118; }
      for (let i = 0; i < Number(t); i += 1) { for (let r = 0; r < 10; r += 1) out += cell(x, 8 + r * 11, 13, 11, HUES.g); x += 20; }
      x += 6;
      for (let i = 0; i < Number(o); i += 1) out += cell(x + Math.floor(i / 5) * 18, 102 - (i % 5) * 18, 15, 15, HUES.y);
      return [x + Math.ceil(Number(o) / 5) * 18 + 6, 126, out];
    },
    bars: (...all) => [320, all.length * 40 + 8, all.map((x, i) => `<rect x="8" y="${12 + i * 40}" width="${Number(x.slice(1)) * 30}" height="24" rx="12" fill="${HUES[x[0]]}"/>`).join('')],
    ruler: (a, b) => {
      const X = (n) => 24 + n * 34;
      const [s, e] = [X(Number(a)), X(Number(b))];
      return [388, 122, `<rect x="${s}" y="18" width="${e - s - 22}" height="26" fill="${HUES.y}"/><path d="M${e - 22} 18L${e} 31L${e - 22} 44Z" fill="#f6dfb4"/><path d="M${e - 8} 26.5L${e} 31L${e - 8} 35.5Z" fill="${INK}"/><path d="M${s} 46V58M${e} 46V58" stroke="${RED}" stroke-width="2" stroke-dasharray="4 3"/><rect x="6" y="58" width="376" height="58" rx="5" fill="#fff" stroke="${NAVY}" stroke-width="3"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${X(i)} 60V76" stroke="${INK}" stroke-width="2.5"/>${text(X(i), 95, i, 20)}${i < 10 ? `<path d="M${X(i) + 17} 60V69" stroke="${INK}" stroke-width="1.5"/>` : ''}`).join('')}`];
    },
    pie: (k, n) => [220, 220, `${Array.from({ length: Number(n) }, (_, i) => { const [a, b] = at(110, 110, 100, (360 / n) * i); const [c, d] = at(110, 110, 100, (360 / n) * (i + 1)); return `<path d="M110 110L${a} ${b}A100 100 0 0 1 ${c} ${d}Z" fill="${i < Number(k) ? HUES.r : '#fff'}" stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"/>`; }).join('')}`],
    round: (kind, label) => [220, 220, `<circle cx="110" cy="110" r="98" fill="#fff" stroke="${NAVY}" stroke-width="4"/>${kind === 'r' ? `<path d="M110 110H208" stroke="${RED}" stroke-width="5"/>${text(159, 90, label, 23)}` : kind === 'd' ? `<path d="M12 110H208" stroke="${RED}" stroke-width="5"/>${text(110, 86, label, 23)}` : ''}<circle cx="110" cy="110" r="${kind === 'o' ? 9 : 5}" fill="${kind === 'o' ? RED : INK}"/>`],
    line: (kind) => [300, 80, `<path d="${kind === 'whole' ? 'M4 40H296' : 'M50 40H250'}" stroke="${NAVY}" stroke-width="5"/>${kind === 'whole' ? '' : `<circle cx="50" cy="40" r="8" fill="${RED}"/><circle cx="250" cy="40" r="8" fill="${RED}"/>`}`],
    corner: (kind) => [240, 180, kind === 'tri' ? `<path d="M40 24V156H210Z" fill="#cfe0f4" stroke="${NAVY}" stroke-width="5" stroke-linejoin="round"/><path d="M40 134H62V156" fill="none" stroke="${RED}" stroke-width="4"/>` : `<rect x="24" y="30" width="192" height="120" fill="#cfe0f4" stroke="${NAVY}" stroke-width="5"/>`],
    chart: (...all) => [330, all.length * 44 + 8, all.map((x, i) => { const [name, n] = x.split('='); return `${text(48, 26 + i * 44, name, 22)}${Array.from({ length: Number(n) }, (_, k) => `<circle cx="${110 + k * 28}" cy="${26 + i * 44}" r="10" fill="${Object.values(HUES)[i]}"/>`).join('')}`; }).join('')],
  };
  const SHAPE = { t: '세모', q: '네모', c: '동그라미', p: '오각형', h: '육각형' };
  const HUE = { r: '빨간', b: '파란', y: '노란', g: '초록', v: '보라' };
  // 그림을 말로: 화면을 읽어 주는 기능이 씁니다. 답은 말하지 않습니다
  const ALT = {
    clock: (h, m) => `시계. 짧은바늘은 ${Number(m) ? `${h}과 ${(h % 12) + 1} 사이` : h}, 긴바늘은 ${Number(m) % 5 ? `${m}번째 눈금` : Number(m) / 5 || 12}을 가리켜요`,
    money: (...all) => `${all.map((x) => { const [n, k = 1] = x.split('*'); return `${n}원짜리 ${k}개`; }).join(', ')}`,
    shapes: (...all) => (all.length === 1 ? '모양 그림' : all.map((c) => (c === '?' ? '빈칸' : `${HUE[c[1]]} ${SHAPE[c[0]]}`)).join(', ')),
    nums: (...all) => all.map((n) => (n === '?' ? '빈칸' : n)).join(', '),
    blocks: (h, t, o) => `${Number(h) ? `백 모형 ${h}개, ` : ''}십 모형 ${t}개, 낱개 ${o}개`,
    ruler: (a, b) => `자 위에 놓인 연필. ${a}에서 시작해 ${b}에서 끝나요`,
    pie: (k, n) => `똑같이 ${n}칸으로 나눈 원에서 ${k}칸을 색칠했어요`,
    chart: (...all) => all.map((x) => x.replace('=', ' ') + '개').join(', '),
  };
  const kept = {};
  const LOOK = {
    src: (spec) => {
      if (!kept[spec]) {
        const [kind, ...rest] = spec.split(' ');
        const [w, h, body] = DRAW[kind](...rest);
        kept[spec] = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${body}</svg>`)}`;
      }
      return kept[spec];
    },
    alt: (spec) => { const [kind, ...rest] = spec.split(' '); return ALT[kind]?.(...rest) ?? '문제 그림'; },
  };

  /* 문제 */
  const son = (w) => (w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0;
  const time = (h, m) => (m ? `${h}시 ${m}분` : `${h}시`);
  const next = (h, n = 1) => ((h - 1 + n + 12) % 12) + 1;
  const EUL = { 1: '을', 2: '를', 3: '을', 4: '를', 5: '를', 6: '을', 7: '을', 8: '을', 9: '를', 10: '을', 11: '을', 12: '를' };
  const IGA = (n) => ('013678'.includes(String(n).at(-1)) ? '이' : '가');
  // 1학년: 몇 시와 몇 시 30분
  const clock1 = (h, half) => (half
    ? ['몇 시 몇 분일까요?', `${h}시 30분`, `${next(h)}시 30분`, `${h}시`, `긴바늘이 6을 가리키면 30분이에요. ${h}시 30분이에요.`, `clock ${h} 30`]
    : ['몇 시일까요?', `${h}시`, `${next(h)}시`, `${next(h, -1)}시`, `긴바늘이 12, 짧은바늘이 ${h}${EUL[h]} 가리키니 ${h}시예요.`, `clock ${h} 0`]);
  const clock2 = (h, m) => ['몇 시 몇 분일까요?', time(h, m), time(next(h), m), time(h, m / 5), `긴바늘이 ${m / 5}${EUL[m / 5]} 가리키면 ${m}분이에요.`, `clock ${h} ${m}`];
  const clock3 = (h, m) => ['몇 시 몇 분일까요?', time(h, m), time(next(h), m), time(h, m + 5), `긴바늘의 작은 눈금 한 칸은 1분이에요. ${time(h, m)}이에요.`, `clock ${h} ${m}`];
  const later = (h, m, add, say) => { const t = h * 60 + m + add; const out = (x) => time(next(Math.floor(x / 60) % 12, 0), x % 60); return [`지금은 ${time(h, m)}이에요. ${say}이 지나면 몇 시 몇 분일까요?`, out(t), out(t + 10), out(t - 10), `${time(h, m)}에서 ${say}이 지나면 ${out(t)}이에요.`, `clock ${h} ${m}`]; };
  const money = (list, w1, w2) => {
    const items = list.split(' ').map((x) => x.split('*').map(Number)).map(([n, k = 1]) => [n, k]);
    const n = items.reduce((s, [a, k]) => s + a * k, 0);
    return ['모두 얼마일까요?', `${n}원`, `${w1}원`, `${w2}원`, items.length > 1 ? `${items.map(([a, k]) => `${a * k}원`).join('과 ')}을 더하면 ${n}원이에요.` : `${items[0][0]}원짜리가 ${items[0][1]}개면 ${n}원이에요.`, `money ${list}`];
  };
  const count = (code, list) => { const n = list.split(' ').filter((x) => x[0] === code).length; const name = SHAPE[code]; return [`${name}는 몇 개일까요?`, `${n}개`, `${n + 1}개`, `${n - 1}개`, `${name}가 ${n}개 있어요.`, `shapes ${list}`]; };
  const nums = (list, right, w1, w2, tell) => ['빈칸에 들어갈 수는 무엇일까요?', String(right), String(w1), String(w2), tell, `nums ${list} ?`];
  const row = (list, right, w1, w2, tell) => ['빈칸에 들어갈 모양은 무엇일까요?', right, w1, w2, tell, `shapes ${list} ?`];
  const blocks = (h, t, o) => { const n = h * 100 + t * 10 + o; const w = [h * 100 + o * 10 + t, n + 10].map((x) => (x === n ? n - 10 : x)); return ['모두 얼마를 나타낼까요?', String(n), ...w.map(String), h ? `100이 ${h}개, ${t ? `10이 ${t}개, ` : ''}1이 ${o}개면 ${n}${son(['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'][o || 0]) ? '이' : ''}에요.`.replace(/([2459])에요/, '$1예요') : `10개씩 ${t}묶음과 낱개 ${o}개는 ${n}개예요.`, `blocks ${h} ${t} ${o}`]; };
  const ruler = (a, b) => ['연필의 길이는 몇 cm일까요?', `${b - a}cm`, a ? `${b}cm` : `${b + 1}cm`, `${b - a - 1}cm`, a ? `${a}에서 시작했으니 ${b}에서 ${a}${EUL[a]} 빼면 ${b - a}cm예요.` : `0에서 시작해 ${b}에서 끝나니 ${b}cm예요.`, `ruler ${a} ${b}`];
  const pie = (k, n, w1, w2) => ['색칠한 부분은 전체의 얼마일까요?', `${n}분의 ${k}`, w1, w2, `똑같이 ${n}칸으로 나눈 것 가운데 ${k}칸이라 ${n}분의 ${k}${EUL[k] === '를' ? '예' : '이에'}요.`, `pie ${k} ${n}`];
  const mix = (...parts) => parts[0].flatMap((_, i) => parts.map((p) => p[i]));

  const one = mix([
    clock1(3), money('10*3', 20, 40), clock1(7), clock1(2, true), clock1(10), money('10*5', 40, 60), clock1(1), clock1(6, true), clock1(5), money('10*7', 60, 80), clock1(8), clock1(9, true), money('10*4', 30, 50), clock1(11, true), money('10*8', 70, 90),
  ], [
    ['무슨 모양일까요?', '세모', '네모', '동그라미', '뾰족한 곳이 세 군데라 세모예요.', 'shapes tb'],
    count('t', 'tr qb ty cg tb'),
    ['상자 모양은 어느 것일까요?', '주사위', '축구공', '풀통', '주사위는 여섯 면이 평평한 상자 모양이에요.', 'solid box'],
    ['뾰족한 곳이 네 군데인 모양은 무엇일까요?', '네모', '세모', '동그라미', '네모는 뾰족한 곳이 네 군데예요.'],
    count('c', 'cr qb cy tg qv'),
    ['잘 굴러가지만 쌓기 어려운 모양은 무엇일까요?', '공 모양', '상자 모양', '둥근기둥 모양', '공 모양은 어디로나 잘 굴러가요.', 'solid ball'],
    ['무슨 모양일까요?', '동그라미', '네모', '세모', '뾰족한 곳이 없이 둥글어서 동그라미예요.', 'shapes cr'],
    ['자전거 바퀴는 무슨 모양일까요?', '동그라미', '세모', '네모', '바퀴는 잘 굴러가도록 동그라미 모양이에요.'],
    ['무슨 모양일까요?', '둥근기둥 모양', '상자 모양', '공 모양', '위와 아래는 평평하고 옆은 둥글어요.', 'solid can'],
    count('q', 'qr qb ty qg cb qv'),
    ['뾰족한 곳이 하나도 없는 모양은 무엇일까요?', '동그라미', '네모', '세모', '동그라미는 둥글어서 뾰족한 곳이 없어요.'],
    ['무슨 모양일까요?', '네모', '동그라미', '세모', '곧은 선 네 개로 둘러싸여 네모예요.', 'shapes qg'],
    ['공책은 무슨 모양일까요?', '네모', '동그라미', '세모', '공책은 뾰족한 곳이 네 군데인 네모예요.'],
    ['평평한 곳만 있어서 잘 쌓을 수 있는 모양은 무엇일까요?', '상자 모양', '공 모양', '둥근기둥 모양', '상자 모양은 모든 면이 평평해서 잘 쌓여요.'],
    ['둥근기둥 모양은 어느 것일까요?', '통조림 캔', '야구공', '벽돌', '통조림 캔은 위와 아래가 평평하고 옆이 둥글어요.', 'solid can'],
  ], [
    row('tr cb tr cb tr', '동그라미', '세모', '네모', '세모와 동그라미가 번갈아 나와요.'),
    blocks(0, 2, 3),
    nums('2 4 6', 8, 7, 9, '2씩 커져요. 6 다음은 8이에요.'),
    ['가장 긴 것은 무슨 색일까요?', '파란색', '빨간색', '노란색', '왼쪽 끝을 맞추고 보면 파란색이 가장 길어요.', 'bars r5 b9 y7'],
    row('qg qg tb qg qg', '세모', '네모', '동그라미', '네모, 네모, 세모가 되풀이돼요.'),
    blocks(0, 4, 1),
    nums('10 20 30', 40, 31, 50, '10씩 커져요. 30 다음은 40이에요.'),
    row('cr qb ty cr qb', '세모', '동그라미', '네모', '동그라미, 네모, 세모가 되풀이돼요.'),
    nums('1 3 5', 7, 6, 8, '2씩 커져요. 5 다음은 7이에요.'),
    blocks(0, 3, 5),
    ['가장 짧은 것은 무슨 색일까요?', '빨간색', '초록색', '노란색', '왼쪽 끝을 맞추고 보면 빨간색이 가장 짧아요.', 'bars g8 r4 y6'],
    row('ty cb cb ty cb', '동그라미', '세모', '네모', '세모, 동그라미, 동그라미가 되풀이돼요.'),
    nums('5 10 15', 20, 16, 25, '5씩 커져요. 15 다음은 20이에요.'),
    blocks(0, 1, 7),
    nums('9 8 7', 6, 5, 8, '1씩 작아져요. 7 다음은 6이에요.'),
  ]);

  const two = mix([
    clock2(4, 5), money('100*2 10*3', 320, 50), clock2(7, 10), clock2(2, 15), money('500 100*2', 502, 600), clock2(8, 20), clock2(10, 25), money('100*4 10*5', 540, 90), clock2(5, 35), clock2(11, 40), money('500 10*6', 506, 650), clock2(3, 45), clock2(9, 50), money('100 50 10*2', 130, 125), clock2(6, 55),
  ], [
    ['이 도형의 이름은 무엇일까요?', '오각형', '육각형', '사각형', '곧은 선 다섯 개로 둘러싸인 도형이에요.', 'shapes pb'],
    ruler(0, 6),
    ['삼각형의 변은 몇 개일까요?', '3개', '4개', '6개', '삼각형은 변도 꼭짓점도 세 개예요.'],
    ['1m는 몇 cm일까요?', '100cm', '10cm', '1000cm', '1m는 1cm가 백 개 모인 길이예요.'],
    ['이 도형의 이름은 무엇일까요?', '육각형', '오각형', '원', '곧은 선 여섯 개로 둘러싸인 도형이에요.', 'shapes hg'],
    ruler(2, 7),
    ['사각형의 꼭짓점은 몇 개일까요?', '4개', '3개', '5개', '사각형은 변도 꼭짓점도 네 개예요.'],
    ['이 도형의 이름은 무엇일까요?', '원', '삼각형', '사각형', '어느 쪽에서 보아도 똑같이 둥근 도형이에요.', 'shapes cr'],
    ['1m 30cm는 몇 cm일까요?', '130cm', '103cm', '13cm', '1m는 100cm이니 30cm를 더해 130cm예요.'],
    ['오각형의 변은 몇 개일까요?', '5개', '6개', '4개', '오각형은 변도 꼭짓점도 다섯 개예요.'],
    ruler(0, 9),
    ['이 도형의 이름은 무엇일까요?', '삼각형', '사각형', '오각형', '곧은 선 세 개로 둘러싸인 도형이에요.', 'shapes ty'],
    ['곧은 선이 하나도 없는 도형은 무엇일까요?', '원', '삼각형', '사각형', '원은 굽은 선으로만 되어 있어요.'],
    ruler(3, 7),
    ['육각형의 꼭짓점은 몇 개일까요?', '6개', '5개', '8개', '육각형은 변도 꼭짓점도 여섯 개예요.'],
  ], [
    ['1시간은 몇 분일까요?', '60분', '30분', '100분', '긴바늘이 한 바퀴 도는 데 60분이 걸려요.'],
    nums('3 6 9', 12, 10, 15, '3씩 커져요. 9 다음은 12예요.'),
    blocks(2, 4, 5),
    ['하루는 몇 시간일까요?', '24시간', '12시간', '10시간', '오전 12시간과 오후 12시간을 더하면 24시간이에요.'],
    row('tr qb qb tr qb', '사각형', '삼각형', '원', '삼각형, 사각형, 사각형이 되풀이돼요.'),
    nums('100 200 300', 400, 301, 310, '100씩 커져요. 300 다음은 400이에요.'),
    ['일주일은 며칠일까요?', '7일', '5일', '10일', '월요일부터 일요일까지 7일이에요.'],
    nums('7 14 21', 28, 22, 27, '7씩 커져요. 21 다음은 28이에요.'),
    blocks(3, 0, 6),
    ['1년은 몇 개월일까요?', '12개월', '10개월', '7개월', '1월부터 12월까지 12개월이에요.'],
    nums('90 80 70', 60, 50, 69, '10씩 작아져요. 70 다음은 60이에요.'),
    ['4시 10분 전은 몇 시 몇 분일까요?', '3시 50분', '4시 10분', '3시 10분', '4시가 되기 10분 전이니 3시 50분이에요.'],
    row('cy tb cy cy tb cy cy', '삼각형', '원', '사각형', '원, 삼각형, 원이 되풀이돼요.'),
    nums('340 350 360', 370, 361, 460, '10씩 커져요. 360 다음은 370이에요.'),
    ['2시간은 몇 분일까요?', '120분', '60분', '20분', '한 시간이 60분이니 두 시간은 120분이에요.'],
  ]);

  const three = mix([
    clock3(4, 12), money('1000*3 500', 3050, 4000), later(3, 20, 30, '30분'), clock3(7, 23), ['1분은 몇 초일까요?', '60초', '100초', '30초', '초바늘이 한 바퀴 도는 데 60초가 걸려요.'], money('5000 1000*2', 6000, 5200), clock3(1, 38), later(4, 40, 30, '30분'), ['1000원으로 700원짜리 공책을 샀어요. 거스름돈은 얼마일까요?', '300원', '400원', '1700원', '1000원에서 700원을 빼면 300원이에요.'], clock3(10, 47), ['2분은 몇 초일까요?', '120초', '60초', '200초', '1분이 60초이니 2분은 120초예요.'], money('1000 500 100*2', 1520, 1600), later(2, 15, 60, '1시간'), clock3(8, 51), ['5000원으로 3200원짜리 책을 샀어요. 거스름돈은 얼마일까요?', '1800원', '2800원', '1200원', '5000원에서 3200원을 빼면 1800원이에요.'],
  ], [
    pie(1, 2, '3분의 1', '4분의 1'),
    ['직사각형에는 직각이 몇 개 있을까요?', '4개', '2개', '1개', '직사각형은 네 각이 모두 직각이에요.', 'corner rect'],
    pie(2, 3, '3분의 1', '2분의 1'),
    ['원의 반지름이 3cm예요. 지름은 몇 cm일까요?', '6cm', '3cm', '9cm', '지름은 반지름의 두 배예요.', 'round r 3cm'],
    pie(3, 4, '4분의 1', '3분의 2'),
    ['한 각이 직각인 삼각형을 무엇이라고 할까요?', '직각삼각형', '정삼각형', '직사각형', '한 각이 직각이면 직각삼각형이에요.', 'corner tri'],
    ['2분의 1과 4분의 1 가운데 어느 쪽이 더 클까요?', '2분의 1', '4분의 1', '둘이 같아요', '똑같은 것을 적게 나눌수록 한 조각이 더 커요.'],
    ['원의 한가운데에 있는 점을 무엇이라고 할까요?', '원의 중심', '꼭짓점', '반지름', '원의 중심에서 원 위의 점까지는 길이가 모두 같아요.', 'round o x'],
    pie(1, 4, '4분의 3', '3분의 1'),
    ['원의 지름이 10cm예요. 반지름은 몇 cm일까요?', '5cm', '10cm', '20cm', '반지름은 지름의 반이에요.', 'round d 10cm'],
    ['두 점을 곧게 이은 선을 무엇이라고 할까요?', '선분', '직선', '반직선', '선분은 두 점에서 딱 끝나요.', 'line part'],
    pie(2, 5, '5분의 3', '2분의 1'),
    ['네 각이 모두 직각이고 네 변의 길이가 같은 사각형은 무엇일까요?', '정사각형', '직각삼각형', '정삼각형', '정사각형은 네 변의 길이도 모두 같아요.'],
    ['양쪽으로 끝없이 늘인 곧은 선을 무엇이라고 할까요?', '직선', '선분', '반직선', '직선은 양쪽으로 끝없이 이어져요.', 'line whole'],
    pie(5, 6, '6분의 1', '5분의 4'),
  ], [
    ['1km는 몇 m일까요?', '1000m', '100m', '10m', '1km는 1m가 천 개 모인 길이예요.'],
    nums('2 4 8', 16, 10, 12, '2씩 곱해요. 8에 2를 곱하면 16이에요.'),
    ['1L는 몇 mL일까요?', '1000mL', '100mL', '10mL', '1L 우유갑에는 1000mL가 들어가요.'],
    ['가장 많은 과일은 무엇일까요?', '귤', '사과', '배', '귤이 7개로 가장 많아요.', 'chart 사과=5 배=3 귤=7'],
    ['2km 300m는 몇 m일까요?', '2300m', '2030m', '230m', '2km는 2000m이니 300m를 더해 2300m예요.'],
    nums('125 225 325', 425, 326, 335, '100씩 커져요. 325 다음은 425예요.'),
    ['1kg은 몇 g일까요?', '1000g', '100g', '10g', '1kg은 1g이 천 개 모인 무게예요.'],
    ['12의 4분의 1은 얼마일까요?', '3', '4', '8', '12를 똑같이 4묶음으로 나누면 한 묶음은 3이에요.'],
    nums('900 800 700', 600, 500, 690, '100씩 작아져요. 700 다음은 600이에요.'),
    ['1cm는 몇 mm일까요?', '10mm', '100mm', '1mm', '자의 작은 눈금 한 칸이 1mm예요. 1cm에는 열 칸이 있어요.'],
    ['1L 500mL는 몇 mL일까요?', '1500mL', '1050mL', '150mL', '1L는 1000mL이니 500mL를 더해 1500mL예요.'],
    nums('81 27 9', 3, 6, 1, '3으로 나누어요. 9를 3으로 나누면 3이에요.'),
    ['3kg은 몇 g일까요?', '3000g', '300g', '30g', '1kg이 1000g이니 3kg은 3000g이에요.'],
    ['10의 5분의 2는 얼마일까요?', '4', '2', '5', '10을 똑같이 5묶음으로 나누면 한 묶음은 2예요. 두 묶음은 4예요.'],
    ['1톤은 몇 kg일까요?', '1000kg', '100kg', '10kg', '코끼리처럼 아주 무거운 것은 톤으로 재요.'],
  ]);

  window.LOOK = LOOK;
  [one, two, three].forEach((rows, i) => window.MORE.subjects[i + 1].unshift([`look-${'abc'[i]}`, '시계와 모양', rows]));
})();
