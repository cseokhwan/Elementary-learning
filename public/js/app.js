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
    { word: '고양이', img: 'images/cat.jpg', hint: '야옹 하고 울어요.', alt: '눈밭에 서서 뒤를 돌아보는 줄무늬 동물', asks: [[2, '아', '우'], [0, '구', '거']] },
    { word: '딸기', img: 'images/strawberry.jpg', hint: '빨갛고 씨가 콕콕 박힌 과일이에요.', alt: '유리그릇에 담긴 빨간 과일', asks: [[1, '가', '구'], [0, '달', '탈']] },
    { word: '나무', img: 'images/tree.jpg', hint: '뿌리와 가지와 잎이 있어요.', alt: '풀밭에 홀로 서 있는 키 큰 식물', asks: [[0, '너', '노'], [1, '모', '머']] },
    { word: '레몬', img: 'images/lemon.jpg', hint: '노랗고 아주 신 과일이에요.', alt: '통째로 놓인 노란 과일과 반으로 자른 조각', asks: [[0, '라', '네'], [1, '문', '논']] },
    { word: '병아리', img: 'images/chick.jpg', hint: '삐악삐악, 아기 닭이에요.', alt: '짚 위에 선 보송보송한 아기 새', asks: [[2, '라', '루'], [0, '방', '봉']] },
  ];
  const WORDS = [0, 1].flatMap((round) => LIST.map(({ asks, ...w }) => ({ ...w, gap: asks[round][0], wrong: asks[round].slice(1) })));

  // 2학년 맞춤법 문장: [사진, 사진 설명, 빈칸 앞, 바른 말, 빈칸 뒤, 틀린 말, 틀린 말]
  const LINES = [
    ['apple', '바구니에 가득 담긴 빨간 사과', '사과를', '깎아', '먹어요.', '깍아', '까까'],
    ['grape', '잎 아래 송이로 달린 보라색 포도', '포도가', '많이', '열렸어요.', '마니', '만이'],
    ['train', '역에 서 있는 빨간 기차', '기차에', '앉아서', '가요.', '안자서', '앉자서'],
    ['shoes', '끈을 묶는 검은 구두 한 켤레', '구두 끈을', '묶어요', '.', '묵어요', '무꺼요'],
    ['scissors', '종이 위에 놓인 가위 두 개', '가위로 종이를', '잘라요', '.', '짤라요', '잘나요'],
    ['bicycle', '돌담에 기대 놓은 자전거', '자전거를 타고', '싶어요', '.', '십어요', '시퍼요'],
    ['key', '자물쇠와 함께 놓인 열쇠 두 개', '열쇠를', '찾았어요', '.', '차잤어요', '찾앗어요'],
    ['cat', '눈밭에 서서 뒤를 돌아보는 줄무늬 고양이', '고양이가 눈을', '밟아요', '.', '발바요', '밥아요'],
    ['strawberry', '유리그릇에 담긴 빨간 딸기', '그릇에 딸기를', '담았어요', '.', '다맜어요', '담앗어요'],
    ['tree', '풀밭에 홀로 서 있는 키 큰 나무', '나무가 아주', '높아요', '.', '노파요', '놉아요'],
    ['lemon', '통째로 놓인 레몬과 반으로 자른 조각', '레몬을 반으로', '나눴어요', '.', '나눳어요', '나누었서요'],
    ['chick', '짚 위에 선 보송보송한 병아리', '병아리가 짚 위에', '있어요', '.', '잇어요', '이써요'],
    ['apple', '바구니에 가득 담긴 빨간 사과', '사과가 참', '맛있어요', '.', '마싯어요', '맛잇어요'],
    ['grape', '잎 아래 송이로 달린 보라색 포도', '포도를', '씻어', '먹어요.', '씼어', '씨서'],
    ['train', '역에 서 있는 빨간 기차', '기차가', '늦게', '왔어요.', '늗게', '늦개'],
    ['shoes', '끈을 묶는 검은 구두 한 켤레', '구두를', '깨끗이', '닦아요.', '깨끗히', '깨끄시'],
    ['scissors', '종이 위에 놓인 가위 두 개', '오린 종이를 풀로', '붙여요', '.', '부쳐요', '붇여요'],
    ['bicycle', '돌담에 기대 놓은 자전거', '자전거가 돌담', '옆에', '있어요.', '엽에', '여페'],
    ['key', '자물쇠와 함께 놓인 열쇠 두 개', '열쇠로 문을', '열었어요', '.', '여렀어요', '열엇어요'],
    ['cat', '눈밭에 서서 뒤를 돌아보는 줄무늬 고양이', '고양이 털은', '부드러워요', '.', '부드러와요', '부드러어요'],
    ['strawberry', '유리그릇에 담긴 빨간 딸기', '딸기를 다', '먹었어요', '.', '머것어요', '먹엇어요'],
    ['tree', '풀밭에 홀로 서 있는 키 큰 나무', '나무 그늘에', '앉아요', '.', '안자요', '앉자요'],
    ['lemon', '통째로 놓인 레몬과 반으로 자른 조각', '레몬은 맛이', '시어요', '.', '시여요', '싀어요'],
    ['chick', '짚 위에 선 보송보송한 병아리', '병아리가 작은 발로', '걸어요', '.', '거러요', '걷어요'],
  ].map(([img, alt, pre, right, post, ...wrong]) => ({ img: `images/${img}.jpg`, alt, pre, right, post, wrong, full: `${pre} ${right}${post === '.' ? '.' : ' ' + post}` }));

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

  let grade = store.get('grade', 1) === 2 ? 2 : 1;

  /* 낱말 (1학년), 맞춤법 문장 (2학년) */
  const slot = $('.quiz__photo');
  const at = { 1: 0, 2: 0 };
  const quiz = () => (grade === 2 ? LINES : WORDS)[at[grade]];
  const rightOf = (q) => q.right ?? q.word[q.gap];
  const load = (key, ok) => { const v = store.get(key, []); return new Set(Array.isArray(v) ? v.filter(ok) : []); };
  const kept = { 1: load('words', (w) => LIST.some((x) => x.word === w)), 2: load('lines', (w) => LINES.some((x) => x.right === w)) };
  const showKept = () => {
    const set = kept[grade];
    const [name, all] = grade === 2 ? ['내가 맞힌 말', LINES.length] : ['내가 모은 낱말', LIST.length];
    $('#word-kept').textContent = set.size ? [...set].join(' ') : '맞히면 여기에 붙어요.';
    $('.strip__label').textContent = !set.size ? name : set.size < all ? `${name} ${set.size}개` : grade === 2 ? '모두 바르게 맞혔어요!' : '낱말을 모두 모았어요!';
  };
  const watch = (img) => {
    const gone = () => img.remove();
    if (img.complete && !img.naturalWidth) gone(); else img.addEventListener('error', gone, { once: true });
  };
  const drawWord = (first) => {
    const q = quiz();
    const two = grade === 2;
    if (!first) {
      slot.querySelectorAll('img').forEach((i) => i.remove());
      const img = new Image();
      img.alt = q.alt;
      watch(img);
      img.src = q.img;
      slot.append(img);
    }
    $('#word-hint').hidden = two;
    $('#word-hint').textContent = q.hint ?? '';
    $('#word-msg').textContent = two ? '어떤 말이 바를까요?' : '어떤 글자가 들어갈까요?';
    $('#word-tiles').classList.toggle('tiles--line', two);
    $('#word-choices').classList.toggle('choices--line', two);
    if (two) {
      const g = make('span', 'blank', '');
      g.append(make('span', 'visually-hidden', '빈칸'));
      $('#word-tiles').replaceChildren(`${q.pre} `, g, q.post === '.' ? '.' : ` ${q.post}`);
    } else $('#word-tiles').replaceChildren(...[...q.word].map((c, i) => {
      if (i !== q.gap) return make('span', 'tile', c);
      const g = make('span', 'tile tile--gap', '');
      g.append(make('span', 'visually-hidden', '빈칸'));
      return g;
    }));
    $('#word-choices').replaceChildren(...shuffle([rightOf(q), ...q.wrong]).map((c) => {
      const b = make('button', 'btn pick', c);
      b.addEventListener('click', () => pickWord(b, q));
      return b;
    }));
  };
  const pickWord = (b, q) => {
    const two = grade === 2;
    if (b.textContent !== rightOf(q)) {
      const again = two ? '다른 말을 골라 볼까요?' : '다른 글자를 골라 볼까요?';
      b.disabled = true;
      $('#word-msg').textContent = again;
      $('#word-choices .btn:not(:disabled)').focus({ preventScroll: true });
      say(again);
      return;
    }
    $('#word-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
    b.classList.add('is-right');
    if (two) $('#word-tiles .blank').replaceWith(make('span', 'blank blank--in', q.right));
    else $('#word-tiles').children[q.gap].replaceWith(make('span', 'tile tile--in', b.textContent));
    kept[grade].add(two ? q.right : q.word);
    store.set(two ? 'lines' : 'words', [...kept[grade]]);
    showKept();
    $('#word-msg').textContent = two ? '맞았어요! 바르게 썼어요.' : `맞았어요! ${josa(q.word, '이에요', '예요')}.`;
    $('#word-next').focus({ preventScroll: true });
    say(two ? q.full : q.word);
  };
  $('#word-next').addEventListener('click', () => { at[grade] = (at[grade] + 1) % (grade === 2 ? LINES : WORDS).length; drawWord(); });
  $('#word-say').addEventListener('click', () => say(grade === 2 ? `${quiz().full} 바르게 쓴 말을 눌러요.` : `${quiz().hint} 무엇일까요? 빈칸에 들어갈 글자를 눌러요.`));
  watch($('#word-img'));

  /* 글자 */
  const CONS = [['ㄱ', 0], ['ㄴ', 2], ['ㄷ', 3], ['ㄹ', 5], ['ㅁ', 6], ['ㅂ', 7], ['ㅅ', 9], ['ㅇ', 11], ['ㅈ', 12], ['ㅊ', 14], ['ㅋ', 15], ['ㅌ', 16], ['ㅍ', 17], ['ㅎ', 18]];
  const VOWS = [['ㅏ', 0], ['ㅑ', 2], ['ㅓ', 4], ['ㅕ', 6], ['ㅗ', 8], ['ㅛ', 12], ['ㅜ', 13], ['ㅠ', 17], ['ㅡ', 18], ['ㅣ', 20]];
  const ENDS = [['없음', 0], ['ㄱ', 1], ['ㄴ', 4], ['ㄷ', 7], ['ㄹ', 8], ['ㅁ', 16], ['ㅂ', 17], ['ㅅ', 19], ['ㅇ', 21], ['ㅈ', 22], ['ㅊ', 23], ['ㅌ', 25], ['ㅍ', 26], ['ㅎ', 27]];
  const chosen = { cons: 0, vows: 0, ends: 0 };
  const syllable = () => String.fromCharCode(0xac00 + (chosen.cons * 21 + chosen.vows) * 28 + (grade === 2 ? chosen.ends : 0));
  [['cons', CONS], ['vows', VOWS], ['ends', ENDS]].forEach(([id, list]) => {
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

  /* 셈. 1학년: 답과 수가 모두 9를 넘지 않습니다. 2학년: 답이 99를 넘지 않는 두 자리 수와 2단부터 9단까지 */
  const OPS = { '+': ['+', '더하기'], '-': ['\u2212', '빼기'], '×': ['×', '곱하기'] };
  let sum = { a: 3, b: 2, op: '+' };
  const answer = () => (sum.op === '+' ? sum.a + sum.b : sum.op === '-' ? sum.a - sum.b : sum.a * sum.b);
  const options = () => {
    if (grade === 1) return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const n = answer();
    const near = sum.op === '×' ? [n + sum.a, n - sum.a, n + sum.b, n - sum.b, n + 1, n + 2] : [n + 10, n - 10, n + 1, n - 1, n + 2];
    const wrong = [...new Set(near)].filter((x) => x > 0 && x !== n);
    return shuffle([n, ...shuffle(wrong).slice(0, 3)]);
  };
  const drawSum = () => {
    const { a, b, op } = sum;
    const [sign, name] = OPS[op];
    $('#sum').replaceChildren(make('span', 'tile', a), make('span', 'sum__op', sign), make('span', 'tile', b), make('span', 'sum__op', '='), make('span', 'tile tile--gap', '?'));
    $('#sum').setAttribute('role', 'img');
    $('#sum').setAttribute('aria-label', `${a} ${name} ${b}`);
    $('#numbers').classList.toggle('numbers--four', grade === 2);
    $('#numbers').replaceChildren(...options().map(numberKey));
    $('#math-msg').textContent = grade === 2 ? '답을 눌러요. 종이에 써서 풀어도 좋아요.' : '답을 눌러요. 손가락으로 세어도 좋아요.';
  };
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const newSum = () => {
    const op = $('input[name="op"]:checked').value;
    const old = sum;
    do {
      if (grade === 2) {
        if (op === '×') sum = { a: rand(2, 9), b: rand(1, 9), op };
        else if (op === '+') { const a = rand(11, 88); sum = { a, b: rand(11, 99 - a), op }; }
        else { const a = rand(21, 99); sum = { a, b: rand(11, a - 1), op }; }
        continue;
      }
      const big = rand(2, 9);
      const part = rand(1, big - 1);
      sum = op === '+' ? { a: part, b: big - part, op } : { a: big, b: part, op };
    } while (sum.a === old.a && sum.b === old.b && sum.op === old.op);
    drawSum();
  };
  const numberKey = (n) => {
    const b = make('button', 'btn', n);
    b.addEventListener('click', () => {
      if (n !== answer()) {
        b.disabled = true;
        $('#math-msg').textContent = grade === 2 ? '천천히 다시 풀어 볼까요?' : '천천히 다시 세어 볼까요?';
        $('#numbers .btn:not(:disabled)').focus({ preventScroll: true });
        return;
      }
      $('#numbers').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
      b.classList.add('is-right');
      $('#sum .tile--gap').replaceWith(make('span', 'tile tile--in', n));
      $('#sum').setAttribute('aria-label', `${sum.a} ${OPS[sum.op][1]} ${sum.b}, 답은 ${n}`);
      $('#math-msg').textContent = `맞았어요! 답은 ${n}.`;
      $('#math-next').focus({ preventScroll: true });
      say(`맞았어요! 답은 ${n}`);
    });
    return b;
  };
  $('#math-next').addEventListener('click', newSum);
  document.querySelectorAll('input[name="op"]').forEach((r) => r.addEventListener('change', newSum));
  $('#op-add').checked = true;

  /* 생활 습관: 체크는 하루 동안만 남고, 모두 해낸 날짜는 계속 쌓입니다 */
  const habits = [...document.querySelectorAll('#habit input')];
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  let day = '';
  const savedDays = store.get('habitDays', []);
  const fullDays = new Set(Array.isArray(savedDays) ? savedDays : []);
  const showHabits = () => {
    const n = habits.filter((b) => b.checked).length;
    const total = fullDays.size ? ` 모두 해낸 날은 ${fullDays.size}일이에요.` : '';
    $('#habit-msg').textContent = (n === habits.length ? '오늘 할 일을 모두 해냈어요!' : n ? `오늘 ${n}가지를 해냈어요.` : '오늘은 무엇부터 해 볼까요?') + total;
  };
  const loadHabits = () => {
    if (day === today()) return;
    day = today();
    const s = store.get('habits', {}) || {};
    habits.forEach((b) => { b.checked = s.day === day && Array.isArray(s.done) && s.done.includes(b.name); });
    showHabits();
  };
  habits.forEach((b) => b.addEventListener('change', () => {
    if (day !== today()) { const on = b.checked; loadHabits(); b.checked = on; }
    const done = habits.filter((x) => x.checked).map((x) => x.name);
    store.set('habits', { day, done });
    if (done.length === habits.length) fullDays.add(day); else fullDays.delete(day);
    store.set('habitDays', [...fullDays]);
    showHabits();
  }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadHabits(); });
  loadHabits();

  /* 준비 */
  const boxes = [...document.querySelectorAll('#ready input')];
  const done = store.get('ready', {}) || {};
  const showDone = () => {
    const mine = boxes.filter((b) => b.closest('.todo').dataset.grade === String(grade));
    const n = mine.filter((b) => b.checked).length;
    $('#ready-msg').textContent = n === mine.length ? (grade === 2 ? '모두 해냈어요. 정말 멋져요!' : '모두 해냈어요. 학교 갈 준비 끝!') : n ? `${n}가지를 해냈어요.` : '';
  };
  boxes.forEach((b) => {
    b.checked = done[b.name] === true;
    b.addEventListener('change', () => { done[b.name] = b.checked; store.set('ready', done); showDone(); });
  });

  /* 학년 */
  const swaps = [...document.querySelectorAll('[data-two]')].map((e) => [e, e.textContent]);
  const setGrade = (first) => {
    $('#grade-' + grade).checked = true;
    swaps.forEach(([e, one]) => { e.textContent = grade === 2 ? e.dataset.two : one; });
    document.querySelectorAll('[data-grade]').forEach((e) => { e.hidden = e.dataset.grade !== String(grade); });
    drawWord(first && grade === 1);
    showKept();
    $('#letter-big').textContent = syllable();
    if (grade === 1 && $('#op-mul').checked) $('#op-add').checked = true;
    if (first && grade === 1) drawSum(); else newSum();
    showDone();
  };
  document.querySelectorAll('input[name="grade"]').forEach((r) => r.addEventListener('change', () => {
    grade = Number(r.value);
    store.set('grade', grade);
    setGrade(false);
  }));
  setGrade(true);
})();
