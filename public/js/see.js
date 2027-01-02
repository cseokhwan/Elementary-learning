(window.BUILD ??= []).push('b46d38c253');
/* 눈으로 보기: 막대를 밀면 셈과 도형의 까닭이 그림으로 하나씩 바뀝니다.
   SEE.sum({a, b, op}, 학년)과 SEE.ask(문제 한 줄)는 { n, draw(k) }를 돌려줍니다. k는 0부터 n까지이고 draw는 [그림, 글]입니다.
   답은 숫자로 알려 주지 않고, 마지막에 스스로 세거나 셈하게 합니다. 보여 줄 그림이 없으면 null입니다 */
(() => {
  const INK = '#1f2a44', BLUE = '#8fb8e8', DEEP = '#2f5a93', YEL = '#f6cf6b', RED = '#d9534f', GRN = '#9fd3a8', PALE = '#eef2f8', GONE = '#c3cad6';
  const f = (n) => String(Math.round(n * 100) / 100);
  const num = (n) => String(Number(Number(n).toFixed(6)));
  const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const R = (x, y, w, h, fill = 'none', more = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" stroke="${INK}" stroke-width="1.5" ${more}/>`;
  const T = (x, y, t, size = 17, fill = INK, at = 'middle') => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" text-anchor="${at}" dominant-baseline="central">${t}</text>`;
  const L = (x, y, X, Y, stroke = INK, w = 2, more = '') => `<line x1="${f(x)}" y1="${f(y)}" x2="${f(X)}" y2="${f(Y)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${more}/>`;
  const P = (points, fill = 'none', stroke = INK, more = '') => `<polygon points="${points.map((p) => p.map(f).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" ${more}/>`;
  const dot = (x, y, r, fill, gone) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${gone ? 'none' : fill}" stroke="${gone ? GONE : INK}" stroke-width="1.5" ${gone ? 'stroke-dasharray="4 3"' : ''}/>`;
  // 숫자를 우리말로 읽을 때 받침이 있는지
  const last = (n) => '013678'.includes(String(n).at(-1));
  const eul = (n) => `${n}${last(n) ? '을' : '를'}`;
  const gwa = (n) => `${n}${last(n) ? '과' : '와'}`;
  const ro = (n) => `${n}${last(n) && !'178'.includes(String(n).at(-1)) ? '으로' : '로'}`;
  const steps = (all) => ({ n: all.length - 1, draw: (k) => { const x = all[k]; return typeof x === 'function' ? x() : x; } });
  const slide = (n, draw) => ({ n, draw });

  /* 10칸 틀: 10을 먼저 채우고, 뺄 때는 하나씩 지웁니다 */
  const frame = (x, cells) => range(10).map((i) => { const [cx, cy] = [x + 17 + (i % 5) * 32, 110 + Math.floor(i / 5) * 34]; return R(cx - 16, cy - 17, 32, 34, '#fff') + (cells[i] ? dot(cx, cy, 11, cells[i], cells[i] === 'gone') : ''); }).join('');
  const tens = ({ a, b, op }) => {
    if (op === '+') {
      const n = Math.min(10 - a, b);
      return slide(n, (k) => [frame(8, [...range(a).map(() => BLUE), ...range(k).map(() => YEL)]) + frame(190, range(b - k).map(() => YEL)),
        !k ? `왼쪽에 ${a}개, 오른쪽에 ${b}개가 있어요. 오른쪽 것을 왼쪽 빈칸으로 옮겨 봐요.` : k < n ? `${k}개를 옮겼어요. 왼쪽 빈칸을 더 채워 봐요.` : b > n ? `왼쪽 10칸이 꽉 찼어요. 10에 오른쪽 ${b - n}개를 더하면 모두 몇 개일까요?` : a + b === 10 ? '한 칸도 남지 않고 꽉 찼어요. 한 틀은 몇 칸일까요?' : '모두 왼쪽에 모였어요. 세어 보면 몇 개일까요?']);
    }
    return slide(b, (k) => {
      const [one, two] = [Math.min(a, 10), Math.max(0, a - 10)];
      const fromTwo = Math.min(k, two);
      const fill = (all, gone) => range(all).map((i) => (i >= all - gone ? 'gone' : BLUE));
      return [frame(8, fill(one, k - fromTwo)) + (two ? frame(190, fill(two, fromTwo)) : ''),
        !k ? `${a}개가 있어요. ${b}개를 하나씩 빼 봐요.` : k < b ? `${k}개를 뺐어요. ${k === two ? '이제 10에서 빼요.' : '더 빼 봐요.'}` : `${b}개를 다 뺐어요. 몇 개가 남았을까요?`];
    });
  };

  /* 자리마다 모으기: 100, 10, 1 (소수는 1, 0.1, 0.01)이 적힌 동그라미 */
  const PLACE = { 1000: '천의', 100: '백의', 10: '십의', 1: '일의', 0.1: '소수 첫째', 0.01: '소수 둘째' };
  const places = ({ a, b, op }) => {
    const cut = Math.max(...[a, b].map((x) => (String(x).split('.')[1] ?? '').length));
    const p = 10 ** cut;
    const [A, B] = [a, b].map((x) => Math.round(Number(x) * p));
    const wide = String(op === '+' ? A + B : A).length;
    const at = range(wide).map((i) => 10 ** i);
    const digit = (n, i) => Math.floor(n / at[i]) % 10;
    const unit = (i) => num(at[i] / p);
    const name = (i) => `${PLACE[unit(i)]} 자리`;
    const show = (cols) => cols.map((c, i) => {
      const w = 344 / wide;
      const x = 8 + w * (wide - 1 - i);
      const per = Math.min(5, Math.floor((w - 6) / 24));
      const pile = [...range(c.a).map(() => BLUE), ...range(c.b).map(() => YEL), ...range(c.c).map(() => RED), ...range(c.t).map(() => GRN)];
      const r = Math.min(16, (w - 8) / per / 2 - 1);
      const gap = Math.min(r * 2 + 3, (222 - r) / Math.ceil(Math.max(pile.length, 1) / per));
      const label = unit(i);
      return R(x, 40, w, 232, c.on ? '#fff8e2' : '#fff') + T(x + w / 2, 22, name(i), wide > 3 ? 13 : 15)
        + pile.map((fill, k) => { const [cx, cy] = [x + w / 2 + ((k % per) - (per - 1) / 2) * (r * 2 + 2), 48 + r + Math.floor(k / per) * gap]; const gone = k >= pile.length - (c.gone ?? 0); return dot(cx, cy, r, fill === RED ? '#f2a7a2' : fill, gone) + (gone ? '' : T(cx, cy + 0.5, label, label.length > 3 ? r * 0.8 : label.length > 2 ? r * 0.95 : r * 1.1)); }).join('');
    }).join('');
    const cols = at.map((_, i) => ({ a: digit(A, i), b: op === '+' ? digit(B, i) : 0, c: 0, t: 0 }));
    const snap = (on) => show(cols.map((c, i) => ({ ...c, on: i === on })));
    const out = [[snap(-1), op === '+' ? `파란 것은 ${a}, 노란 것은 ${b}예요. 작은 자리부터 모아 봐요.`.replace(/(\S+)예요/, (_, x) => `${x}${last(x) ? '이에요' : '예요'}`) : `${a}에서 ${eul(b)} 빼요. 작은 자리부터 빼 봐요.`]];
    if (op === '+') {
      at.forEach((_, i) => {
        const c = cols[i];
        const sum = c.a + c.b + c.c;
        if (!sum) return;
        if (sum < 10) { if (c.b || c.c) out.push([snap(i), `${name(i)}를 모으면 ${sum}개예요.`]); return; }
        out.push([snap(i), `${name(i)}를 모으면 ${sum}개예요. 10개를 묶을 수 있어요.`]);
        cols[i] = { a: 0, b: 0, c: 0, t: sum - 10 };
        cols[i + 1].c += 1;
        out.push([snap(i + 1), `${unit(i)} 열 개를 ${unit(i + 1)} 하나로 바꾸어 ${name(i + 1)}로 보냈어요. ${name(i)}에는 ${sum - 10 ? `${sum - 10}개가 남았어요` : '남은 것이 없어요'}.`]);
      });
      out.push([snap(-1), '자리마다 몇 개인지 큰 자리부터 읽어요. 얼마일까요?']);
    } else {
      at.forEach((_, i) => {
        const d = digit(B, i);
        if (!d) return;
        if (cols[i].a < d) {
          let j = i + 1;
          while (!cols[j].a) j += 1;
          for (; j > i; j -= 1) {
            cols[j].a -= 1;
            cols[j - 1].a += 10;
            out.push([snap(j - 1), `${name(i)}에서 ${d}개를 뺄 수 없어요. ${unit(j)} 하나를 ${unit(j - 1)} 열 개로 바꾸어요.`]);
          }
        }
        cols[i].gone = d;
        out.push([snap(i), `${name(i)}에서 ${d}개를 뺐어요.`]);
        cols[i].a -= d;
        cols[i].gone = 0;
      });
      out.push([snap(-1), '남은 것을 큰 자리부터 읽어요. 얼마일까요?']);
    }
    return steps(out);
  };

  /* 곱하기: 줄 세우기와 네모로 나누기 */
  const rows = ({ a, b }) => {
    const r = Math.min(18, 118 / b, 154 / a);
    return slide(b, (k) => [range(b).map((y) => range(a).map((x) => dot(180 + (x - (a - 1) / 2) * r * 2.2, 140 + (y - (b - 1) / 2) * r * 2.2, r * 0.9, y === k - 1 ? YEL : BLUE, y >= k)).join('')).join(''),
      !k ? `${a}개씩 ${b}줄을 만들어 봐요.` : k < b ? `${a}개씩 ${k}줄이면 ${a * k}개예요. 한 줄 더 놓으면 ${a}개가 늘어요.` : `${a}개씩 ${b}줄이에요. 모두 몇 개일까요?`]);
  };
  const split = (n) => { const [w, d = ''] = String(n).split('.'); return [...[...w].map((c, i) => Number(c) * 10 ** (w.length - 1 - i)), ...[...d].map((c, i) => Number(c) / 10 ** (i + 1))].filter(Boolean).map((x) => Number(num(x))); };
  const area = ({ a, b }) => {
    const [xs, ys] = [split(a), split(b)];
    // 한 자리씩 곱하는 셈은 작은 단위가 몇 개인지 봅니다
    if (xs.length === 1 && ys.length === 1) {
      const u = Number(num(10 ** Math.floor(Math.log10(xs[0]) + 1e-9)));
      const v = Number(num(10 ** Math.floor(Math.log10(ys[0]) + 1e-9)));
      const [n, m] = [Math.round(xs[0] / u), Math.round(ys[0] / v)];
      if (u < 1 && v < 1) return steps([0, 1, 2].map((k) => [range(100).map((i) => { const [x, y] = [i % 10, Math.floor(i / 10)]; return R(60 + x * 24, 20 + y * 24, 24, 24, k && x < n ? (k > 1 && y < m ? GRN : '#cfe0f4') : k > 1 && y < m ? '#fdf0c8' : '#fff'); }).join(''),
        ['가로와 세로가 1인 네모를 100칸으로 나누었어요. 작은 칸 하나는 0.01이에요.', `가로로 ${a}만큼 칠했어요.`, `세로로 ${b}만큼 칠했어요. 겹친 초록 칸은 몇 칸일까요?`][k]]));
      const box = (x, y, on) => R(x, y, 34, 24, on ? BLUE : '#fff') + T(x + 17, y + 12.5, num(u * v), 12);
      return slide(m, (k) => [range(m).map((y) => range(n).map((x) => box(180 + (x - n / 2) * 37, 145 + (y - m / 2) * 28, y < k)).join('')).join(''), !k ? `${eul(num(u * v))} ${n}개씩 ${m}줄 놓아 봐요.` : k < m ? `${n}개씩 ${k}줄 놓았어요.` : `${num(u * v)}이 모두 몇 개일까요? 세어서 얼마인지 써요.`.replace(/^(\S+)이 /, (_, x) => `${x}${last(x) ? '이' : '가'} `)]);
    }
    const size = (all, room) => { const w = all.map((x) => Math.max(0.42, Math.log10(x / Math.min(...all) + 1))); const t = w.reduce((x, y) => x + y); return w.map((x) => (x / t) * room); };
    const [ws, hs] = [size(xs, 280), size(ys, 210)];
    const cells = ys.flatMap((y, j) => xs.map((x, i) => ({ x, y, i, j })));
    const sum = (all, n) => all.slice(0, n).reduce((x, y) => x + y, 0);
    return slide(cells.length + 1, (k) => [cells.map(({ x, y, i, j }, c) => { const [X, Y] = [66 + sum(ws, i), 42 + sum(hs, j)]; return R(X, Y, ws[i], hs[j], c === k - 1 ? YEL : c < k ? BLUE : '#fff') + (c < k ? T(X + ws[i] / 2, Y + hs[j] / 2, num(x * y), 17) : ''); }).join('') + xs.map((x, i) => T(66 + sum(ws, i) + ws[i] / 2, 24, x)).join('') + ys.map((y, j) => T(38, 42 + sum(hs, j) + hs[j] / 2, y)).join(''),
      !k ? `${eul(a)} ${xs.join(' + ')}${xs.length > 1 ? '로 나누고' : ' 그대로 두고'}, ${eul(b)} ${ys.join(' + ')}${ys.length > 1 ? '로 나누었어요' : ' 그대로 두었어요'}.` : k <= cells.length ? `${cells[k - 1].x} × ${cells[k - 1].y} = ${num(cells[k - 1].x * cells[k - 1].y)}` : '네모에 적힌 수를 모두 더하면 얼마일까요?']);
  };

  /* 나누기: 묶어 세기와 덜어 내기 */
  const share = ({ a, b }) => {
    const [A, B] = [Number(a), Number(b)];
    const q = Math.floor(A / B + 1e-9);
    if (Number.isInteger(A) && Number.isInteger(B) && B < 10 && q < 10) {
      const left = A - q * B;
      const r = Math.min(12, 116 / (q + (left ? 1 : 0)), 150 / B);
      const lines = q + (left ? 1 : 0);
      return slide(q, (k) => [range(A).map((i) => { const [x, y] = [i % B, Math.floor(i / B)]; return dot(180 + (x - (B - 1) / 2) * r * 2.2, 140 + (y - (lines - 1) / 2) * r * 2.2, r * 0.85, y < k ? (y === k - 1 ? YEL : BLUE) : '#fff'); }).join('') + range(k).map((y) => `<rect x="${f(180 - B * r * 1.1 - 3)}" y="${f(140 + (y - lines / 2) * r * 2.2 + 1)}" width="${f(B * r * 2.2 + 6)}" height="${f(r * 2.2 - 2)}" rx="${f(r)}" fill="none" stroke="${RED}" stroke-width="2"/>`).join(''),
        !k ? `${A}개를 ${B}개씩 묶어 봐요.` : k < q ? `${B}개씩 ${k}묶음을 묶었어요.` : left ? '더 묶을 수 없어요. 묶음은 몇 개이고, 몇 개가 남았을까요?' : '남김없이 묶었어요. 묶음은 모두 몇 개일까요?']);
    }
    // 소수로 나누면 두 수에 같은 수를 곱해 자연수로 나눕니다
    const up = 10 ** (String(b).split('.')[1] ?? '').length;
    const [x, y] = [Number(num(A * up)), Number(num(B * up))];
    const parts = split(num(Math.floor((x / y) * 100 + 1e-6) / 100)).filter((n) => Number.isInteger(x) && Number.isInteger(b) && up === 1 && !String(a).includes('.') ? n >= 1 : true);
    const jumps = parts.length === 1 && parts[0] < 10 && parts[0] >= 1 ? range(parts[0]).map(() => 1) : parts;
    const bar = (k) => {
      const used = jumps.slice(0, k);
      let at = 0;
      const boxes = used.map((n, i) => { const w = (n * y) / x * 330; const X = 15 + at; at += w; return R(X, 110, w, 54, i === k - 1 ? YEL : BLUE) + (w > 46 ? T(X + w / 2, 137, num(n * y), 15) : ''); }).join('');
      return R(15, 110, 330, 54, '#fff') + boxes + T(180, 80, `전체 ${num(x)}`) + L(15, 94, 15, 104) + L(345, 94, 345, 104) + L(15, 99, 345, 99) + (used.length ? T(180, 200, `덜어 낸 묶음: ${jumps === parts ? used.map(num).join(' + ') : `${used.length}번`}`, 17, DEEP) : '');
    };
    const first = up > 1 ? [[R(15, 110, 330, 54, '#fff') + T(180, 80, `${a} ÷ ${b}`, 22) + T(180, 137, `${num(x)} ÷ ${num(y)}`, 22), `나누는 수 ${b}에 ${eul(up)} 곱해 자연수로 만들어요. ${a}에도 똑같이 곱하면 몫은 그대로예요.`]] : [];
    return steps([...first, [bar(0), `${num(x)}에서 ${eul(num(y))} 몇 번 덜어 낼 수 있을까요?`], ...jumps.map((n, i) => {
      const rest = Number(num(x - y * jumps.slice(0, i + 1).reduce((s, v) => s + v, 0)));
      const end = i === jumps.length - 1;
      return [bar(i + 1), `${jumps === parts ? `${num(y)} × ${num(n)} = ${eul(num(n * y))} 덜어 냈어요` : `${eul(num(y))} ${i + 1}번 덜어 냈어요`}. ${rest ? `${num(rest)}${last(rest) ? '이' : '가'} 남았어요.` : '남은 것이 없어요.'}${end ? (jumps === parts && jumps.length > 1 ? ' 묶음 수를 더하면 몫이에요.' : ' 몇 번 덜어 냈나요?') : ''}`];
    })]);
  };

  /* 분수 */
  const parse = (t) => { const s = String(t); if (!s.includes('/')) return [Number(s), 1]; const [n, d] = s.split('_').at(-1).split('/').map(Number); return [n + (s.includes('_') ? parseInt(s, 10) * d : 0), d]; };
  const say = (n, d) => (n >= d && d > 1 ? (n % d ? `${gwa(Math.floor(n / d))} ${d}분의 ${n % d}` : String(n / d)) : `${d}분의 ${n}`);
  // 가로 막대 하나가 1. 색칠한 조각의 색을 차례로 받습니다
  const bars = (list) => { const h = Math.min(60, 240 / list.length - 8); const top = 140 - (list.length * (h + 8) - 8) / 2; return list.map(({ d, cells }, i) => { const y = top + i * (h + 8); return range(d).map((j) => R(15 + (330 / d) * j, y, 330 / d, h, cells[j] ? (cells[j] === 'gone' ? PALE : cells[j]) : '#fff') + (cells[j] === 'gone' ? L(15 + (330 / d) * (j + 0.2), y + h * 0.75, 15 + (330 / d) * (j + 0.8), y + h * 0.25, RED, 2) : '')).join(''); }).join(''); };
  const fill = (pieces, d) => range(Math.max(1, Math.ceil(pieces.length / d))).map((i) => ({ d, cells: pieces.slice(i * d, i * d + d) }));
  const many = (n, c) => range(n).map(() => c);
  const fractions = ({ a, b, op }) => {
    const [[n, d], [m, e]] = [parse(a), parse(b)];
    if (op === '+' || op === '-') {
      const all = (d * e) / gcd(d, e);
      const [N, M] = [(n * all) / d, (m * all) / e];
      const same = d === e;
      const merge = (k) => (op === '+' ? [...many(N, BLUE), ...many(k, YEL)] : [...many(N - k, BLUE), ...many(k, 'gone')]);
      const move = (k) => [bars(fill(merge(k), all)), !k ? `한 줄이 1이에요. 1을 ${all}칸으로 나누어 ${N}칸을 칠했어요. ${op === '+' ? `${M}칸을 더 칠해` : `${M}칸을 지워`} 봐요.` : k < M ? `${k}칸을 ${op === '+' ? '더 칠했어요' : '지웠어요'}.` : `${M}칸을 다 ${op === '+' ? '칠했어요' : '지웠어요'}. 칠한 칸은 ${all}분의 몇일까요?${(op === '+' ? N + M : N) >= all ? ' 한 줄이 꽉 차면 1이에요.' : ''}`];
      if (same) return slide(M, move);
      return steps([
        () => [bars([...fill(many(n, BLUE), d), ...fill(many(m, YEL), e)]), `파란 것은 ${say(n, d)}, 노란 것은 ${say(m, e)}이에요. 칸의 크기가 달라 바로 ${op === '+' ? '더할' : '뺄'} 수 없어요.`.replace(/([2459])이에요/, '$1예요')],
        () => [bars([...fill(many(N, BLUE), all), ...fill(many(M, YEL), all)]), `두 줄을 모두 ${all}칸으로 똑같이 나누었어요. 파란 칸은 ${N}칸, 노란 칸은 ${M}칸이에요.`],
        () => [bars(fill(merge(M), all)), `칸의 크기가 같으니 ${op === '+' ? '모을' : '뺄'} 수 있어요. 칠한 칸은 ${all}분의 몇일까요?${(op === '+' ? N + M : N) >= all ? ' 한 줄이 꽉 차면 1이에요.' : ''}`],
      ]);
    }
    const grid = (units, cols, rowsOf, paint) => { const w = Math.min(230, 330 / units - 6); const h = 220; return range(units).map((u) => { const x0 = 180 - (units * (w + 6) - 6) / 2 + u * (w + 6); return range(rowsOf).map((y) => range(cols).map((x) => R(x0 + (w / cols) * x, 30 + (h / rowsOf) * y, w / cols, h / rowsOf, paint(u * cols + x, y))).join('')).join('') + `<rect x="${f(x0)}" y="30" width="${f(w)}" height="${h}" fill="none" stroke="${INK}" stroke-width="3"/>`; }).join(''); };
    if (op === '×' && e === 1) return slide(m, (k) => [bars(range(m).map((i) => ({ d, cells: i < k ? many(n, i === k - 1 ? YEL : BLUE) : [] }))), !k ? `${say(n, d)}만큼을 ${m}줄 칠해 봐요. 한 줄이 1이에요.` : k < m ? `${k}줄을 칠했어요. ${d}분의 1이 ${n}칸씩 ${k}줄이에요.` : `${d}분의 1이 ${n}칸씩 ${m}줄이에요. 모두 몇 칸일까요? ${d}칸이 모이면 1이에요.`]);
    if (op === '×') return steps([
      () => [grid(1, d, 1, (x) => (x < n ? BLUE : '#fff')), `네모 하나가 1이에요. 세로로 ${d}칸 나누어 ${n}칸을 칠했어요.`],
      () => [grid(1, d, e, (x) => (x < n ? BLUE : '#fff')), `이번에는 가로로 ${e}줄로 나누었어요. 모두 몇 칸이 되었을까요?`],
      () => [grid(1, d, e, (x, y) => (x < n && y < m ? GRN : x < n ? '#cfe0f4' : '#fff')), `칠한 것 가운데 ${m}줄만 골랐어요. 전체 칸 가운데 초록 칸은 몇 칸일까요?`],
    ]);
    if (e === 1) { const units = Math.ceil(n / d); return steps([
      () => [grid(units, d, 1, (x) => (x < n ? BLUE : '#fff')), `굵은 네모 하나가 1이에요. ${say(n, d)}만큼 칠했어요.`],
      () => [grid(units, d, m, (x) => (x < n ? BLUE : '#fff')), `${ro(m)} 나누려고 가로로 ${m}줄로 똑같이 잘랐어요.`],
      () => [grid(units, d, m, (x, y) => (x < n && !y ? GRN : x < n ? '#cfe0f4' : '#fff')), `한 몫은 초록 한 줄이에요. 굵은 네모 하나가 ${d * m}칸이니, 초록은 ${d * m}분의 몇일까요?`],
    ]); }
    const all = (d * e) / gcd(d, e);
    const [N, M] = [(n * all) / d, (m * all) / e];
    return steps([
      () => [bars([...fill(many(n, BLUE), d), ...fill(many(m, YEL), e)]), '파란 것 안에 노란 것이 몇 번 들어갈까요? 칸의 크기부터 맞추어요.'],
      () => [bars([...fill(many(N, BLUE), all), ...fill(many(M, YEL), all)]), `두 줄을 모두 ${all}칸으로 나누었어요. 파란 칸은 ${N}칸, 노란 칸은 ${M}칸이에요.`],
      () => [bars([...fill(many(N, BLUE), all), ...fill(many(M, YEL), all)]), `칸의 크기가 같으니 칸 수만 나누면 돼요. ${N} ÷ ${eul(M)} 분수로 쓰면 얼마일까요?`],
    ]);
  };

  const sum = (q, g) => {
    if (/\//.test(`${q.a}${q.b}`)) return fractions(q);
    const small = Number.isInteger(q.a) && Number.isInteger(q.b);
    if ('+-'.includes(q.op)) return g === 1 && small && q.b < 11 && (q.op === '+' ? q.a < 10 && q.a + q.b < 20 : q.a < 20) ? tens(q) : places(q);
    if (q.op === '×') return small && q.a < 10 && q.b < 10 ? rows(q) : area(q);
    return share(q);
  };

  /* 도형과 규칙: 물음의 글과 그림 이름에서 수를 읽어 냅니다 */
  const arc = (x, y, r, from, to, color) => { const p = (t) => [x + r * Math.cos(t), y + r * Math.sin(t)]; const [s, e] = [p(from), p(to)]; return `<path d="M${f(x)} ${f(y)}L${s.map(f).join(' ')}A${f(r)} ${f(r)} 0 ${Math.abs(to - from) > Math.PI ? 1 : 0} ${to > from ? 1 : 0} ${e.map(f).join(' ')}Z" fill="${color}" stroke="${INK}" stroke-width="1.5"/>`; };
  const CORNER = [BLUE, YEL, '#f2a7a2', GRN];
  // 꼭짓점의 각을 떼어 한 점에 모읍니다
  const corners = (points, meet, ends) => slide(20, (k) => {
    const t = k / 20;
    let turn = 0;
    const n = points.length;
    const pieces = points.map((p, i) => {
      const [q, r] = [points[(i + n - 1) % n], points[(i + 1) % n]];
      const [s, e] = [Math.atan2(r[1] - p[1], r[0] - p[0]), Math.atan2(q[1] - p[1], q[0] - p[0])];
      const size = (e - s + Math.PI * 4) % (Math.PI * 2);
      const goal = Math.PI + turn;
      turn += size;
      const spin = ((goal - s + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
      const from = s + spin * t;
      return arc(p[0] + (meet[0] - p[0]) * t, p[1] + (meet[1] - p[1]) * t, 40, from, from + size, CORNER[i]);
    }).join('');
    return [P(points, '#fff') + (n === 3 && k ? L(100, meet[1], 260, meet[1], GONE, 2) : '') + pieces, k < 20 ? '모서리의 각을 떼어 아래 한 점에 모아 봐요.' : ends];
  });
  const cut = (w, h) => { const m = Math.min(300 / w, 190 / h); return [m, (360 - w * m) / 2, (270 - h * m) / 2 + 6]; };
  const flat = {
    rect: (w, h) => { const [m, x, y] = cut(w, h); return slide(h, (k) => [range(h).map((j) => range(w).map((i) => R(x + i * m, y + j * m, m, m, j < k ? (j === k - 1 ? YEL : BLUE) : '#fff')).join('')).join(''), !k ? '작은 네모 하나는 1cm²예요. 한 줄씩 채워 봐요.' : k < h ? `한 줄에 ${w}개씩 ${k}줄이에요.` : `한 줄에 ${w}개씩 ${h}줄이에요. 작은 네모는 모두 몇 개일까요?`]); },
    para: (w, h) => { const s = Math.min(w, h) * 0.5; const [m, x, y] = cut(w + s, h); return slide(20, (k) => { const [W, H, S] = [w * m, h * m, s * m]; const go = (W * k) / 20; return [P([[x + S, y], [x + S + W, y], [x + W, y + H], [x + S, y + H]], BLUE) + P([[x + S + go, y], [x + S + go, y + H], [x + go, y + H]], YEL) + L(x + S, y, x + S, y + H, RED, 2, 'stroke-dasharray="6 5"') + T(x + S + W / 2, y + H + 22, `${w}cm`) + T(x + S + 24, y + H / 2, `${h}cm`, 15), k < 20 ? '왼쪽 세모를 잘라 오른쪽으로 옮겨 봐요.' : `가로 ${w}cm, 세로 ${h}cm인 직사각형이 되었어요. 넓이는 얼마일까요?`]; }); },
    tri: (w, h) => { const [m, x] = cut(w * 1.4, h * 1.7); const y = 238 - h * m; const [W, H] = [w * m, h * m]; const top = [x + W * 0.4, y]; const mid = [(top[0] + x + W) / 2, y + H / 2]; return slide(20, (k) => { const t = (Math.PI * k) / 20; const spin = ([a, b]) => [mid[0] + (a - mid[0]) * Math.cos(t) - (b - mid[1]) * Math.sin(t), mid[1] + (a - mid[0]) * Math.sin(t) + (b - mid[1]) * Math.cos(t)]; const tri = [top, [x, y + H], [x + W, y + H]]; return [(k ? P(tri.map(spin), YEL) : '') + P(tri, BLUE) + L(top[0], y, top[0], y + H, RED, 2, 'stroke-dasharray="6 5"') + T(x + W / 2, y + H + 22, `${w}cm`) + T(top[0] + 26, y + H * 0.62, `${h}cm`, 15), k < 20 ? '똑같은 삼각형을 하나 더 돌려 붙여 봐요.' : `밑변 ${w}cm, 높이 ${h}cm인 평행사변형이 되었어요. 삼각형은 그 절반이에요.`]; }); },
    trap: (low, h, up) => { const wide = low + up; const [m, x] = cut(wide + Math.abs(low - up) / 2, h * 1.7); const y = 238 - h * m; const [W, U, H] = [low * m, up * m, h * m]; const inset = (W - U) / 2; const shape = [[x + inset, y], [x + inset + U, y], [x + W, y + H], [x, y + H]]; const mid = [(shape[1][0] + shape[2][0]) / 2, y + H / 2]; return slide(20, (k) => { const t = (Math.PI * k) / 20; const spin = ([a, b]) => [mid[0] + (a - mid[0]) * Math.cos(t) - (b - mid[1]) * Math.sin(t), mid[1] + (a - mid[0]) * Math.sin(t) + (b - mid[1]) * Math.cos(t)]; return [(k ? P(shape.map(spin), YEL) : '') + P(shape, BLUE) + T(x + inset + U / 2, y + 16, `${up}cm`, 15) + T(x + W / 2, y + H - 14, `${low}cm`, 15) + T(x + W / 2, y + H / 2, `높이 ${h}cm`, 15), k < 20 ? '똑같은 사다리꼴을 하나 더 돌려 붙여 봐요.' : `밑변 ${low} + ${up} = ${wide}(cm), 높이 ${h}cm인 평행사변형이 되었어요. 사다리꼴은 그 절반이에요.`]; }); },
    rhom: (w, h) => { const [m, x0, y] = cut(w * 1.25, h); const x = x0 + w * m * 0.17; const [W, H] = [w * m, h * m]; const c = [x + W / 2, y + H / 2]; const ends = [[c[0], y], [x + W, c[1]], [c[0], y + H], [x, c[1]]]; const box = [[x + W, y], [x + W, y + H], [x, y + H], [x, y]]; return slide(20, (k) => { const t = k / 20; const flap = ends.map((p, i) => { const q = ends[(i + 1) % 4]; const o = box[i]; return P([p, q, [c[0] + (o[0] - c[0]) * t, c[1] + (o[1] - c[1]) * t]], YEL, INK, 'fill-opacity="0.75"'); }).join(''); return [R(x, y, W, H, '#fff', 'stroke-dasharray="6 5"') + P(ends, BLUE) + (k ? flap : '') + L(x, c[1], x + W, c[1], RED) + L(c[0], y, c[0], y + H, RED) + T(x + W / 2, y + H + 22, `${w}cm`) + T(x - 28, c[1], `${h}cm`, 15), k < 20 ? '마름모를 네 조각으로 보고, 조각을 하나씩 바깥으로 뒤집어 봐요.' : `가로 ${w}cm, 세로 ${h}cm인 직사각형을 꽉 채웠어요. 마름모는 그 절반이에요.`]; }); },
  };
  const level = (values, unit) => {
    const total = values.reduce((x, y) => x + y);
    const mean = total / values.length;
    const step = values.every((v) => v < 21) ? 1 : 5;
    if (values.some((v) => v % step) || mean % step) return null;
    const now = values.map((v) => v / step);
    const all = [[...now]];
    for (let i = 0; i < 40 && Math.max(...now) - Math.min(...now) > 0; i += 1) { now[now.indexOf(Math.max(...now))] -= 1; now[now.indexOf(Math.min(...now))] += 1; all.push([...now]); }
    const top = Math.max(...all[0]);
    const h = Math.min(26, 220 / top);
    const w = Math.min(60, 320 / values.length - 14);
    return slide(all.length - 1, (k) => [all[k].map((v, i) => { const x = 180 + (i - (values.length - 1) / 2) * (w + 14) - w / 2; return range(v).map((j) => R(x, 252 - (j + 1) * h, w, h, j < all[0][i] ? BLUE : YEL)).join(''); }).join('') + L(20, 252, 340, 252),
      !k ? `가장 높은 곳에서 가장 낮은 곳으로 한 칸씩 옮겨 봐요.${step > 1 ? ` 한 칸은 ${step}${unit}이에요.`.replace(/([개])이에요/, '$1예요') : ''}` : k < all.length - 1 ? '아직 높이가 달라요. 더 옮겨 봐요.' : '높이가 모두 같아졌어요. 이 높이가 평균이에요. 몇 칸일까요?']);
  };
  const common = (a, b) => {
    const all = (a * b) / gcd(a, b);
    const w = 330 / all;
    return slide(all / Math.min(a, b), (k) => {
      const [low, high] = [Math.min(a, b), Math.max(a, b)];
      const reach = low * k;
      const row = (n, y, color, upTo) => range(Math.floor(upTo / n + 1e-9)).map((i) => R(15 + n * i * w, y, n * w, 44, color) + T(15 + n * (i + 0.5) * w, y + 22, n * (i + 1), Math.min(16, n * w * 0.62))).join('');
      return [T(15, 60, `${low}씩`, 16, INK, 'start') + row(low, 74, BLUE, reach) + T(15, 150, `${high}씩`, 16, INK, 'start') + row(high, 164, YEL, reach) + (k === all / low ? L(345, 60, 345, 222, RED, 3) : ''),
        !k ? `${eul(low)} 이어 붙이면서 ${eul(high)} 이어 붙인 것과 끝이 맞는 곳을 찾아요.` : k < all / low ? '아직 끝이 맞지 않아요.' : '처음으로 끝이 꼭 맞았어요. 그 수가 최소공배수예요.'];
    });
  };
  const divisor = (a, b) => {
    const small = Math.min(a, b);
    const big = Math.max(a, b);
    const tries = range(small).map((i) => i + 1).filter((n) => !(small % n));
    const w = 330 / big;
    const row = (n, y, by, color) => { const c = Math.floor(n / by); return range(c).map((i) => R(15 + i * by * w, y, by * w, 44, color)).join('') + (n % by ? R(15 + c * by * w, y, (n % by) * w, 44, '#f2a7a2') : ''); };
    return slide(tries.length - 1, (k) => { const by = tries[k]; const fit = !(big % by); return [T(15, 56, small, 16, INK, 'start') + row(small, 70, by, BLUE) + T(15, 148, big, 16, INK, 'start') + row(big, 162, by, YEL),
      `${by}칸씩 자르면 ${fit ? '두 줄 모두 남김없이 나누어져요.' : `아래 줄에 ${big % by}칸이 남아요.`}${k === tries.length - 1 ? ' 둘 다 남지 않은 때 가운데 가장 큰 수를 찾아요.' : ''}`]; });
  };
  const hundred = (part, whole) => slide(whole, (k) => {
    const each = 100 / whole;
    return [range(100).map((i) => { const [x, y] = [i % 10, Math.floor(i / 10)]; const g = Math.floor(i / each); return R(60 + y * 24, 20 + x * 24, 24, 24, g < Math.min(k, part) ? YEL : g < k ? '#cfe0f4' : '#fff'); }).join(''), !k ? `100칸을 ${whole}몫으로 나누면 한 몫은 ${each}칸이에요. 한 몫씩 놓아 봐요.` : k < part ? `${k}몫을 놓았어요. 노란 칸은 ${each * k}칸이에요.` : k < whole ? `노란 칸이 ${part}몫이에요. 나머지는 파란 칸으로 놓아요.` : '전체가 100칸일 때 노란 칸은 몇 칸일까요? 그 수가 %예요.'];
  });
  const layers = (w, d, h) => {
    const u = Math.min(200 / (w + d * 0.5), 200 / (h + d * 0.5));
    const [x0, y0] = [(360 - (w + d * 0.5) * u) / 2, 136 + ((h + d * 0.5) * u) / 2];
    const at = (x, y, z) => [x0 + (x + y * 0.5) * u, y0 - (z + y * 0.5) * u];
    return slide(h, (k) => {
      let s = P([at(0, 0, 0), at(w, 0, 0), at(w, d, 0), at(0, d, 0)], '#fff');
      if (k) {
        range(k).forEach((z) => { range(w).forEach((x) => { s += P([at(x, 0, z), at(x + 1, 0, z), at(x + 1, 0, z + 1), at(x, 0, z + 1)], z === k - 1 ? YEL : BLUE); }); range(d).forEach((y) => { s += P([at(w, y, z), at(w, y + 1, z), at(w, y + 1, z + 1), at(w, y, z + 1)], z === k - 1 ? '#e3b94f' : '#79a3d6'); }); });
        range(w).forEach((x) => range(d).forEach((y) => { s += P([at(x, y, k), at(x + 1, y, k), at(x + 1, y + 1, k), at(x, y + 1, k)], '#fdeebf'); }));
      }
      return [s, !k ? `한 모서리가 1cm인 쌓기나무를 한 층에 가로 ${w}개, 세로 ${d}개씩 놓아 봐요.` : k < h ? `한 층에 ${w} × ${d} = ${w * d}(개)예요. ${k}층을 쌓았어요.` : `한 층에 ${w * d}개씩 ${h}층이에요. 모두 몇 개일까요?`];
    });
  };
  const roll = (r) => slide(30, (k) => {
    const R0 = 26;
    const go = (k / 30) * R0 * 6;
    const x = 60 + go;
    const t = go / R0 + Math.PI / 2;
    return [L(40, 170, 330, 170, GONE) + L(60, 170, x, 170, RED, 6) + `<circle cx="${f(x)}" cy="${170 - R0}" r="${R0}" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>` + L(x, 170 - R0, x + R0 * Math.cos(t), 170 - R0 + R0 * Math.sin(t), RED, 3) + range(3).map((i) => R(60 + i * R0 * 2, 190, R0 * 2, 22, i < Math.floor(go / (R0 * 2) + 1e-6) ? YEL : '#fff') + T(60 + (i + 0.5) * R0 * 2, 201, `${r * 2}cm`, 13)).join('') + T(180, 60, `지름은 ${r} × 2 = ${r * 2}(cm)`),
      k < 30 ? '원을 한 바퀴 굴려 봐요. 빨간 선이 지나간 길이예요.' : '한 바퀴 굴린 길이는 지름의 세 배쯤이에요. 원주율을 3으로 보면 둘레는 몇 cm일까요?'];
  });
  const pizza = (r) => { const cuts = [4, 8, 12, 16, 24, 32]; return slide(cuts.length, (k) => {
    if (!k) return [`<circle cx="180" cy="135" r="80" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>` + L(180, 135, 260, 135, RED, 3) + T(220, 120, `${r}cm`), '원을 잘게 잘라 엇갈려 붙여 봐요.'];
    const n = cuts[k - 1];
    const a = (Math.PI * 2) / n;
    const rr = 80;
    const step = rr * Math.sin(a / 2);
    const x0 = 180 - ((n - 1) * step) / 2;
    return [range(n).map((i) => (i % 2 ? arc(x0 + i * step, 95 + (rr - rr * Math.cos(a / 2)) / 2, rr, Math.PI / 2 - a / 2, Math.PI / 2 + a / 2, YEL) : arc(x0 + i * step, 95 + rr, rr, -Math.PI / 2 - a / 2, -Math.PI / 2 + a / 2, BLUE))).join('') + (k === cuts.length ? T(36, 135, `${r}cm`, 15) : ''),
      k < cuts.length ? `${n}조각으로 잘라 붙였어요. 잘게 자를수록 네모에 가까워져요.` : `세로는 반지름 ${r}cm, 가로는 둘레의 절반인 ${r} × 3 = ${r * 3}(cm)인 직사각형에 가까워요. 넓이는 얼마일까요?`];
  }); };
  const deal = (all, a, b, unit) => { const turns = all / (a + b); return slide(turns, (k) => { const r = Math.min(12, 300 / Math.max(a + b, 1) / 2.6, 200 / turns / 2.3); const row = (n, x0, color) => range(k).map((j) => range(n).map((i) => dot(x0 + i * r * 2.3, 62 + r + j * r * 2.3, r, color)).join('')).join(''); const left = (360 - (a + b) * r * 2.3 - 30) / 2 + r; const right = left + a * r * 2.3 + 30; return [T(left + (a - 1) * r * 1.15, 34, '형') + T(right + (b - 1) * r * 1.15, 34, '동생') + row(a, left, BLUE) + row(b, right, YEL), !k ? `한 번에 형은 ${a}${unit}, 동생은 ${b}${unit}씩 나누어 봐요.` : k < turns ? `${k}번 나누어 주었어요. 아직 ${all - (a + b) * k}${unit}가 남았어요.`.replace('장가', '장이') : `${turns}번 만에 다 나누었어요. 형은 ${a}${unit}씩 ${turns}번 받았어요. 모두 몇 ${unit}일까요?`]; }); };
  const times = (a, b, c) => { const n = c / a; if (!Number.isInteger(n)) return null; return slide(n, (k) => { const h = Math.min(34, 230 / n - 4); const c1 = Math.min(30, 150 / a); const c2 = Math.min(30, 150 / b); const top = 140 - (n * (h + 4)) / 2; return [range(Math.max(k, 1)).map((i) => range(a).map((j) => R(168 - (a - j) * c1, top + i * (h + 4), c1, h, BLUE)).join('') + range(b).map((j) => R(192 + j * c2, top + i * (h + 4), c2, h, YEL)).join('')).join(''), k < 2 ? `파란 칸 ${a}칸에 노란 칸 ${b}칸이 짝이에요. 똑같이 늘려 봐요.` : k < n ? `${k}배가 되면 파란 칸은 ${a * k}칸, 노란 칸은 ${b * k}칸이에요.` : `파란 칸이 ${c}칸이 되었어요. 노란 칸은 몇 칸일까요?`]; }); };
  const same = (n, d) => { const g = gcd(n, d); const by = range(g).map((i) => i + 1).filter((x) => !(g % x)); return slide(by.length - 1, (k) => [bars([{ d, cells: many(n, BLUE) }, { d: d / by[k], cells: many(n / by[k], YEL) }]), !k ? `${d}칸 가운데 ${n}칸을 칠했어요. 칸을 묶어 더 큰 칸으로 만들어 봐요.` : `${by[k]}칸씩 묶어도 칠한 길이는 같아요.${k === by.length - 1 ? ' 더는 묶을 수 없어요. 아래 줄은 몇 분의 몇일까요?' : ''}`]); };
  const part = (all, d, n) => { const each = all / d; const r = Math.min(13, 200 / each / 2.3, 300 / d / 2.8); return slide(d + 1, (k) => [range(d).map((g) => { const x = 180 + (g - (d - 1) / 2) * (300 / d); const on = k > d && g < n; return R(x - 130 / d - 6, 40, 260 / d + 12, 200, on ? '#fdf0c8' : '#fff') + range(each).map((j) => (g < k ? dot(x, 60 + j * r * 2.3, r, on ? YEL : BLUE) : '')).join(''); }).join(''), !k ? `${all}개를 ${d}묶음으로 똑같이 나누어 봐요.` : k < d ? `${k}묶음을 만들었어요.` : k === d ? `한 묶음이 전체의 ${d}분의 1이에요.` : `${d}묶음 가운데 ${n}묶음이에요. 몇 개일까요?`]); };
  const which = (d, n, e, m) => steps([[bars([{ d, cells: [] }, { d: e, cells: [] }]), `똑같은 두 줄이에요. 위는 ${d}칸, 아래는 ${e}칸으로 나누었어요.`], [bars([{ d, cells: many(n, BLUE) }, { d: e, cells: many(m, YEL) }]), `위는 ${n}칸, 아래는 ${m}칸을 칠했어요. 칠한 길이를 견주어 봐요.`]]);
  const angles = (kind) => { const points = { tri: [[150, 20], [270, 160], [80, 160]], quad: [[120, 26], [250, 40], [280, 150], [80, 160]] }[kind]; return corners(points, kind === 'tri' ? [180, 262] : [180, 222], kind === 'tri' ? '세 각이 한 줄로 꼭 맞게 이어졌어요. 곧은 선이 이루는 각은 몇 도일까요?' : '네 각이 빈틈없이 한 바퀴를 채웠어요. 한 바퀴는 몇 도일까요?'); };

  const RULES = [
    [/^삼각형의 (세 각을 모두 더하면|두 각이)/, () => angles('tri')],
    [/^사각형의 네 각을 모두 더하면/, () => angles('quad')],
    [/넓이는 얼마일까요/, (m, spec) => { const [, kind, ...v] = spec.split(' '); return /^area /.test(spec) ? flat[kind]?.(...v.map((x) => parseInt(x, 10))) : null; }],
    [/^반지름이 (\d+)cm인 원의 둘레/, (m) => roll(+m[1])],
    [/^반지름이 (\d+)cm인 원의 넓이/, (m) => pizza(+m[1])],
    [/평균은 얼마일까요/, (m, spec, t) => { const v = [...t.matchAll(/(\d+)(점|쪽|번|명|개|분)[,이예]/g)]; return v.length > 1 ? level(v.map((x) => +x[1]), v[0][2]) : null; }],
    [/^(\d+)[과와] (\d+)의 최소공배수/, (m) => common(+m[1], +m[2])],
    [/^(\d+)[과와] (\d+)의 최대공약수/, (m) => divisor(+m[1], +m[2])],
    [/^(\d+)분의 (\d+)[을를] 기약분수로/, (m) => same(+m[2], +m[1])],
    [/(\d+)\S* 가운데 (\d+)\S* .*전체의 몇 %/, (m) => (100 % +m[1] ? null : hundred(+m[2], +m[1]))],
    [/부피는 얼마일까요/, (m, spec) => (/^box /.test(spec) ? layers(...spec.split(' ').slice(1).map((x) => parseInt(x, 10))) : null)],
    [/(\d+)(개|장)를? ?을? ?형과 동생이 (\d+) 대 (\d+)/, (m) => deal(+m[1], +m[3], +m[4], m[2])],
    [/^비례식 (\d+) 대 (\d+)[은는] (\d+) 대 얼마/, (m) => times(+m[1], +m[2], +m[3])],
    [/^(\d+)분의 (\d+)[과와] (\d+)분의 (\d+) 가운데/, (m) => which(+m[1], +m[2], +m[3], +m[4])],
    [/^(\d+)의 (\d+)분의 (\d+)[은는] 얼마/, (m) => (+m[1] % +m[2] ? null : part(+m[1], +m[2], +m[3]))],
  ];
  const ask = (text, spec = '') => { for (const [re, make] of RULES) { const m = re.exec(text); if (m) { const x = make(m, spec ?? '', text); if (x) return x; } } return null; };
  window.SEE = { sum, ask };
})();
