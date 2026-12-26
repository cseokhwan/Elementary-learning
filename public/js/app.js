(() => {
  const $ = (s) => document.querySelector(s);
  // 낱말을 더하려면 images 폴더에 사진을 넣고 이 목록에 한 줄을 추가하세요.
  // asks의 첫 번째는 첫 바퀴, 두 번째는 둘째 바퀴 문제입니다. [빈칸이 될 글자의 자리(0부터), 틀린 글자, 틀린 글자]
  const LIST = [
    { word: '사과', img: 'images/apple.jpg', hint: '빨갛고 아삭한 과일이에요.', alt: '빨간 과일이 가득 담긴 바구니', asks: [[0, '소', '시'], [1, '가', '구']] },
    { word: '포도', img: 'images/grape.jpg', hint: '알이 송이송이 달린 과일이에요.', alt: '잎 아래 송이로 달린 보라색 과일', asks: [[1, '두', '다'], [0, '보', '파']] },
    { word: '기차', img: 'images/train.jpg', hint: '칙칙폭폭, 철길 위를 달려요.', alt: '역에 서 있는 빨간 탈것', asks: [[1, '초', '처'], [0, '가', '거']] },
    { word: '구두', img: 'images/shoes.jpg', hint: '멋진 날에 신어요.', alt: '끈을 묶는 검은 가죽 신발 한 켤레', asks: [[0, '가', '누'], [1, '도', '투']] },
    { word: '가위', img: 'images/scissors.jpg', hint: '종이를 싹둑싹둑 잘라요.', alt: '종이 위에 놓인 자르는 도구 두 개', asks: [[0, '거', '고'], [1, '아', '이']] },
    { word: '자전거', img: 'images/bicycle.jpg', hint: '바퀴가 두 개, 발로 굴려요.', alt: '돌담에 기대 놓은 바퀴 두 개짜리 탈것', asks: [[0, '저', '차'], [2, '고', '가']] },
    { word: '열쇠', img: 'images/key.jpg', hint: '잠긴 문을 찰칵 열어요.', alt: '자물쇠와 함께 놓인 여는 도구 두 개', asks: [[1, '소', '수'], [0, '얼', '알']] },
  ];
  const WORDS = [0, 1].flatMap((round) => LIST.map(({ asks, ...w }) => ({ ...w, gap: asks[round][0], wrong: asks[round].slice(1) })));

  const canSpeak = 'speechSynthesis' in window;
  const say = (text) => {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.8;
    const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-').startsWith('ko'));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  };
  if (!canSpeak) ['#word-say', '#letter-say'].forEach((s) => { $(s).hidden = true; });

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저에서도 놀이는 계속됩니다 */ } },
  };
  const shuffle = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  // 받침이 있으면 앞의 조사, 없으면 뒤의 조사
  const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);

  /* 낱말 */
  const slot = $('.quiz__photo');
  let at = 0;
  const saved = store.get('words', []);
  const kept = new Set(Array.isArray(saved) ? saved.filter((w) => WORDS.some((x) => x.word === w)) : []);
  const showKept = () => { if (!kept.size) return; $('#word-kept').textContent = [...kept].join(' '); $('.strip__label').textContent = kept.size === LIST.length ? '낱말을 모두 모았어요!' : `내가 모은 낱말 ${kept.size}개`; };
  const watch = (img) => {
    const gone = () => img.remove();
    if (img.complete && !img.naturalWidth) gone(); else img.addEventListener('error', gone, { once: true });
  };
  const drawWord = (first) => {
    const q = WORDS[at];
    if (!first) {
      slot.querySelectorAll('img').forEach((i) => i.remove());
      const img = new Image();
      img.alt = q.alt;
      watch(img);
      img.src = q.img;
      slot.append(img);
    }
    $('#word-hint').textContent = q.hint;
    $('#word-msg').textContent = '어떤 글자가 들어갈까요?';
    $('#word-tiles').replaceChildren(...[...q.word].map((c, i) => {
      if (i !== q.gap) return make('span', 'tile', c);
      const g = make('span', 'tile tile--gap', '');
      g.append(make('span', 'visually-hidden', '빈칸'));
      return g;
    }));
    $('#word-choices').replaceChildren(...shuffle([q.word[q.gap], ...q.wrong]).map((c) => {
      const b = make('button', 'btn pick', c);
      b.addEventListener('click', () => pickWord(b, q));
      return b;
    }));
  };
  const pickWord = (b, q) => {
    if (b.textContent !== q.word[q.gap]) {
      b.disabled = true;
      $('#word-msg').textContent = '다른 글자를 골라 볼까요?';
      $('#word-choices .btn:not(:disabled)').focus({ preventScroll: true });
      say('다른 글자를 골라 볼까요?');
      return;
    }
    $('#word-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
    b.classList.add('is-right');
    $('#word-tiles').children[q.gap].replaceWith(make('span', 'tile tile--in', b.textContent));
    kept.add(q.word);
    store.set('words', [...kept]);
    showKept();
    $('#word-msg').textContent = `맞았어요! ${josa(q.word, '이에요', '예요')}.`;
    $('#word-next').focus({ preventScroll: true });
    say(q.word);
  };
  $('#word-next').addEventListener('click', () => { at = (at + 1) % WORDS.length; drawWord(); });
  $('#word-say').addEventListener('click', () => say(`${WORDS[at].hint} 무엇일까요? 빈칸에 들어갈 글자를 눌러요.`));
  watch($('#word-img'));
  drawWord(true);
  showKept();

  /* 글자 */
  const CONS = [['ㄱ', 0], ['ㄴ', 2], ['ㄷ', 3], ['ㄹ', 5], ['ㅁ', 6], ['ㅂ', 7], ['ㅅ', 9], ['ㅇ', 11], ['ㅈ', 12], ['ㅊ', 14], ['ㅋ', 15], ['ㅌ', 16], ['ㅍ', 17], ['ㅎ', 18]];
  const VOWS = [['ㅏ', 0], ['ㅑ', 2], ['ㅓ', 4], ['ㅕ', 6], ['ㅗ', 8], ['ㅛ', 12], ['ㅜ', 13], ['ㅠ', 17], ['ㅡ', 18], ['ㅣ', 20]];
  const chosen = { cons: 0, vows: 0 };
  const syllable = () => String.fromCharCode(0xac00 + (chosen.cons * 21 + chosen.vows) * 28);
  [['cons', CONS], ['vows', VOWS]].forEach(([id, list]) => {
    const box = $('#' + id);
    list.forEach(([c, n]) => {
      const b = make('button', 'btn key', c);
      b.setAttribute('aria-pressed', String(n === 0));
      b.addEventListener('click', () => {
        box.querySelectorAll('.key').forEach((k) => k.setAttribute('aria-pressed', String(k === b)));
        chosen[id] = n;
        $('#letter-big').textContent = syllable();
        say(syllable());
      });
      box.append(b);
    });
  });
  $('#letter-say').addEventListener('click', () => say(syllable()));

  /* 셈: 답과 수가 모두 9를 넘지 않습니다 */
  let sum = { a: 3, b: 2, op: '+' };
  const answer = () => (sum.op === '+' ? sum.a + sum.b : sum.a - sum.b);
  const drawSum = () => {
    const { a, b, op } = sum;
    const sign = op === '+' ? '+' : '\u2212';
    $('#sum').replaceChildren(make('span', 'tile', a), make('span', 'sum__op', sign), make('span', 'tile', b), make('span', 'sum__op', '='), make('span', 'tile tile--gap', '?'));
    $('#sum').setAttribute('role', 'img');
    $('#sum').setAttribute('aria-label', `${a} ${op === '+' ? '더하기' : '빼기'} ${b}`);
    $('#numbers').querySelectorAll('.btn').forEach((x) => { x.disabled = false; x.classList.remove('is-right'); });
    $('#math-msg').textContent = '답을 눌러요. 손가락으로 세어도 좋아요.';
  };
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const newSum = () => {
    const op = $('input[name="op"]:checked').value;
    const old = sum;
    do {
      const big = rand(2, 9);
      const part = rand(1, big - 1);
      sum = op === '+' ? { a: part, b: big - part, op } : { a: big, b: part, op };
    } while (sum.a === old.a && sum.b === old.b && sum.op === old.op);
    drawSum();
  };
  for (let n = 0; n <= 9; n++) {
    const b = make('button', 'btn', n);
    b.addEventListener('click', () => {
      if (n !== answer()) {
        b.disabled = true;
        $('#math-msg').textContent = '천천히 다시 세어 볼까요?';
        $('#numbers .btn:not(:disabled)').focus({ preventScroll: true });
        return;
      }
      $('#numbers').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
      b.classList.add('is-right');
      $('#sum .tile--gap').replaceWith(make('span', 'tile tile--in', n));
      $('#sum').setAttribute('aria-label', `${sum.a} ${sum.op === '+' ? '더하기' : '빼기'} ${sum.b}, 답은 ${n}`);
      $('#math-msg').textContent = `맞았어요! 답은 ${n}.`;
      $('#math-next').focus({ preventScroll: true });
      say(`맞았어요! 답은 ${n}`);
    });
    $('#numbers').append(b);
  }
  $('#math-next').addEventListener('click', newSum);
  document.querySelectorAll('input[name="op"]').forEach((r) => r.addEventListener('change', newSum));
  $('#op-add').checked = true;
  drawSum();

  /* 준비 */
  const boxes = [...document.querySelectorAll('.todo input')];
  const done = store.get('ready', {}) || {};
  const showDone = () => {
    const n = boxes.filter((b) => b.checked).length;
    $('#ready-msg').textContent = n === boxes.length ? '모두 해냈어요. 학교 갈 준비 끝!' : n ? `${n}가지를 해냈어요.` : '';
  };
  boxes.forEach((b) => {
    b.checked = done[b.name] === true;
    b.addEventListener('change', () => { done[b.name] = b.checked; store.set('ready', done); showDone(); });
  });
  showDone();
})();
