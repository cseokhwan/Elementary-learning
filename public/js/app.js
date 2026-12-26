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

  // 날마다 앞에서부터 6문제씩 나옵니다. 한 묶음(6줄) 안에서는 사진이 겹치지 않게 적어 주세요.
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
    ['apple', '바구니에 가득 담긴 빨간 사과', '사과 껍질을', '벗겨요', '.', '벋겨요', '벗껴요'],
    ['grape', '잎 아래 송이로 달린 보라색 포도', '포도알이', '굵어요', '.', '굴거요', '국어요'],
    ['train', '역에 서 있는 빨간 기차', '기차가 터널을', '지나갔어요', '.', '지나갓어요', '지나가써요'],
    ['shoes', '끈을 묶는 검은 구두 한 켤레', '구두가 발에 꼭', '맞아요', '.', '마자요', '맏아요'],
    ['scissors', '종이 위에 놓인 가위 두 개', '가위는', '조심해서', '써요.', '조심헤서', '조심애서'],
    ['bicycle', '돌담에 기대 놓은 자전거', '자전거를 타다', '넘어졌어요', '.', '넘어젔어요', '너머졌어요'],
    ['key', '자물쇠와 함께 놓인 열쇠 두 개', '열쇠를 서랍에', '두었어요', '.', '두엇어요', '두워써요'],
    ['cat', '눈밭에 서서 뒤를 돌아보는 줄무늬 고양이', '고양이가', '낮잠을', '자요.', '낫잠을', '낮짬을'],
    ['strawberry', '유리그릇에 담긴 빨간 딸기', '딸기가 빨갛게', '익었어요', '.', '이겄어요', '익엇어요'],
    ['tree', '풀밭에 홀로 서 있는 키 큰 나무', '나뭇잎이 바람에', '떨어져요', '.', '떠러져요', '떨어저요'],
    ['lemon', '통째로 놓인 레몬과 반으로 자른 조각', '레몬 껍질이', '얇아요', '.', '얄바요', '얇바요'],
    ['chick', '짚 위에 선 보송보송한 병아리', '병아리가 물을', '마셔요', '.', '마서요', '마쎠요'],
    ['apple', '바구니에 가득 담긴 빨간 사과', '사과 하나를', '골랐어요', '.', '골랏어요', '골라써요'],
    ['grape', '잎 아래 송이로 달린 보라색 포도', '포도를 접시에', '얹어요', '.', '언저요', '얺어요'],
    ['train', '역에 서 있는 빨간 기차', '기차를', '놓치지', '않았어요.', '놋치지', '노치지'],
    ['shoes', '끈을 묶는 검은 구두 한 켤레', '구두를', '벗고', '들어가요.', '벋고', '벗꼬'],
    ['scissors', '종이 위에 놓인 가위 두 개', '가위를 제자리에', '넣었어요', '.', '너었어요', '넣엇어요'],
    ['bicycle', '돌담에 기대 놓은 자전거', '자전거 바퀴가', '굴러가요', '.', '굴어가요', '굴러까요'],
    ['key', '자물쇠와 함께 놓인 열쇠 두 개', '열쇠로 문을', '잠가요', '.', '잠궈요', '잠거요'],
    ['cat', '눈밭에 서서 뒤를 돌아보는 줄무늬 고양이', '고양이가 문 뒤에', '숨었어요', '.', '숨엇어요', '수멌어요'],
    ['strawberry', '유리그릇에 담긴 빨간 딸기', '딸기를 꼭꼭', '씹어요', '.', '씨버요', '씹워요'],
    ['tree', '풀밭에 홀로 서 있는 키 큰 나무', '나무 아래에', '모였어요', '.', '모엿어요', '모여써요'],
    ['lemon', '통째로 놓인 레몬과 반으로 자른 조각', '레몬 향기가', '좋아요', '.', '조아요', '좋와요'],
    ['chick', '짚 위에 선 보송보송한 병아리', '병아리가 어미 닭을', '쫓아가요', '.', '쪼차가요', '쫒아가요'],
    ['apple', '바구니에 가득 담긴 빨간 사과', '사과를 동생과', '나누어', '먹어요.', '나누워', '나눠어'],
    ['grape', '잎 아래 송이로 달린 보라색 포도', '포도가 다', '없어졌어요', '.', '업서졌어요', '없서졌어요'],
    ['train', '역에 서 있는 빨간 기차', '기차에서', '내렸어요', '.', '내렷어요', '네렸어요'],
    ['shoes', '끈을 묶는 검은 구두 한 켤레', '구두에 흙이', '묻었어요', '.', '뭇었어요', '무덨어요'],
    ['scissors', '종이 위에 놓인 가위 두 개', '가위질을', '가르쳐', '주세요.', '가르켜', '가리쳐'],
    ['bicycle', '돌담에 기대 놓은 자전거', '자전거를', '끌고', '가요.', '끓고', '끌꼬'],
    ['key', '자물쇠와 함께 놓인 열쇠 두 개', '열쇠를', '꽂아', '돌려요.', '꼽아', '꼬자'],
    ['cat', '눈밭에 서서 뒤를 돌아보는 줄무늬 고양이', '고양이가 꼬리를', '흔들어요', '.', '흔드러요', '흔들러요'],
    ['strawberry', '유리그릇에 담긴 빨간 딸기', '딸기가', '몇', '개 있나요?', '멷', '멪'],
    ['tree', '풀밭에 홀로 서 있는 키 큰 나무', '나무를', '심었어요', '.', '시멌어요', '심엇어요'],
    ['lemon', '통째로 놓인 레몬과 반으로 자른 조각', '레몬차를 따뜻하게', '끓여요', '.', '끌여요', '끓려요'],
    ['chick', '짚 위에 선 보송보송한 병아리', '병아리를 살며시', '만졌어요', '.', '만젔어요', '만져써요'],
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

  // 아이마다 따로 두는 기록. 첫째 아이는 예전부터 쓰던 이름 그대로, 다른 아이는 앞에 번호를 붙여 저장합니다
  const MINE = ['words', 'lines', 'ready', 'readyAt', 'habits', 'habitDays', 'daily', 'stamps', 'grade', 'gradeAt'];
  const place = (k, id) => (id === 'first' || !MINE.includes(k) ? k : `${id}:${k}`);
  const store = {
    get(k, d, id = kid) { try { return JSON.parse(localStorage.getItem(place(k, id))) ?? d; } catch { return d; } },
    drop(id) { try { MINE.forEach((k) => localStorage.removeItem(place(k, id))); } catch { /* 저장이 막힌 브라우저 */ } },
    set(k, v, id = kid) { try { localStorage.setItem(place(k, id), JSON.stringify(v)); return true; } catch { return false; /* 저장이 막힌 브라우저에서도 놀이는 계속됩니다 */ } },
  };
  /* 아이들: 이름 대신 낱말 사진 하나로 구별합니다 */
  const PICS = Object.fromEntries(LIST.map((x) => [x.img.slice(7, -4), x.word]));
  const MAX_KIDS = 6;
  const newId = () => [...crypto.getRandomValues(new Uint8Array(4))].map((n) => n.toString(16).padStart(2, '0')).join('');
  let kid = 'first';
  const readKids = () => { const v = store.get('kids', []); return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && PICS[x.pic]) : []; };
  let kids = readKids();
  if (!kids.length) kids = [{ id: 'first', pic: 'apple', at: 0 }];
  kid = kids.some((x) => x.id === store.get('kid', '')) ? store.get('kid', '') : kids[0].id;
  const nameOf = (x) => PICS[x.pic];
  const me = () => kids.find((x) => x.id === kid);
  const saveKids = () => { store.set('kids', kids); store.set('kid', kid); };

  const shuffle = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  // 받침이 있으면 앞의 조사, 없으면 뒤의 조사
  const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);

  let grade = store.get('grade', 1) === 2 ? 2 : 1;

  /* 오늘의 문제: 낱말(문장) 6개와 셈 4개. 날짜가 바뀌면 다음 묶음으로 넘어갑니다 */
  const DAILY_WORDS = 6;
  const DAILY_SUMS = 4;
  const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const today = () => key(new Date());
  const bank = (g) => (g === 2 ? LINES : WORDS);
  const startOf = (g) => { const d = new Date(); return (Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * DAILY_WORDS) % bank(g).length; };
  const readDaily = () => {
    const s = store.get('daily', {}) || {};
    const part = (g) => {
      const x = (s.day === today() && s[g]) || {};
      return { words: Array.isArray(x.words) ? x.words.filter((n) => n >= 0 && n < DAILY_WORDS) : [], sums: Math.min(Number(x.sums) || 0, DAILY_SUMS) };
    };
    return { day: today(), 1: part(1), 2: part(2) };
  };
  let daily = readDaily();
  const list = (k) => { const v = store.get(k, []); return new Set(Array.isArray(v) ? v : []); };
  const refill = (set, from) => { set.clear(); from.forEach((x) => set.add(x)); };
  const stamps = list('stamps');
  const wordsDone = () => daily[grade].words.length >= DAILY_WORDS;
  const sumsDone = () => daily[grade].sums >= DAILY_SUMS;
  const allDone = () => wordsDone() && sumsDone();
  const saveDaily = () => {
    store.set('daily', daily);
    changed();
    if (allDone() && !stamps.has(daily.day)) { stamps.add(daily.day); store.set('stamps', [...stamps]); }
    showDaily();
  };
  const showDaily = () => {
    const { words, sums } = daily[grade];
    const [thing, ask] = grade === 2 ? ['문장', '바른 말을 눌러요.'] : ['낱말', '알맞은 글자를 눌러요.'];
    $('#word-lead').textContent = wordsDone() ? `오늘의 ${josa(thing, '을', '를')} 다 풀었어요. 더 풀어도 좋아요.`
      : words.length ? `오늘의 ${thing} ${DAILY_WORDS}문제 중 ${words.length}문제를 풀었어요.` : `오늘의 ${thing} ${DAILY_WORDS}문제예요. ${ask}`;
    $('#math-lead').textContent = sumsDone() ? '오늘의 셈을 다 풀었어요. 더 풀어도 좋아요.'
      : sums ? `오늘의 셈 ${DAILY_SUMS}문제 중 ${sums}문제를 풀었어요.` : `오늘의 셈은 ${DAILY_SUMS}문제예요.`;
    const [to, label] = !wordsDone() ? ['#word', `${thing} 풀러 가기`] : !sumsDone() ? ['#math', '셈 풀러 가기'] : ['#stamp', '도장 보러 가기'];
    [['#word-go', wordsDone()], ['#math-go', sumsDone()], ['#stamp-go', !allDone()]].forEach(([id, on]) => {
      $(id).hidden = !on;
      $(id).href = to;
      $(id).textContent = label;
    });
    const got = stamps.has(daily.day);
    const who = kids.length > 1 ? `${josa(nameOf(me()), '은', '는')} ` : '';
    $('#seal').hidden = !got;
    $('#seal-gap').hidden = got;
    $('#stamp-msg').textContent = got ? '오늘 공부 끝! 도장을 받았어요.' : `${thing} ${words.length}/${DAILY_WORDS}, 셈 ${sums}/${DAILY_SUMS}. 다 풀면 도장을 찍어 줘요.`;
    $('#stamp-total').textContent = stamps.size ? `${who}지금까지 도장을 ${stamps.size}개 모았어요.` : `${who}첫 도장을 받아 볼까요?`;
    const now = new Date();
    $('#week').replaceChildren(...['월', '화', '수', '목', '금', '토', '일'].map((name, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + i);
      const on = stamps.has(key(d));
      const li = make('li', key(d) === daily.day ? 'is-today' : '', '');
      const box = make('span', 'week__box', '');
      if (on) box.append(make('span', 'week__seal', '참'));
      box.setAttribute('aria-hidden', 'true');
      li.append(make('span', 'week__day', name), box, make('span', 'visually-hidden', on ? '도장 있음' : '도장 없음'));
      return li;
    }));
  };

  /* 낱말 (1학년), 맞춤법 문장 (2학년) */
  const slot = $('.quiz__photo');
  const spot = (g) => (at[g] - startOf(g) + bank(g).length) % bank(g).length;
  const firstOf = (g) => { const p = [...Array(DAILY_WORDS).keys()].find((n) => !daily[g].words.includes(n)); return (startOf(g) + (p ?? DAILY_WORDS)) % bank(g).length; };
  const at = { 1: firstOf(1), 2: firstOf(2) };
  const quiz = () => bank(grade)[at[grade]];
  const nextWord = () => {
    const n = bank(grade).length;
    let p = spot(grade);
    if (wordsDone()) p = p < DAILY_WORDS || p + 1 >= n ? DAILY_WORDS : p + 1;
    else do p = (p + 1) % DAILY_WORDS; while (daily[grade].words.includes(p));
    at[grade] = (startOf(grade) + p) % n;
  };
  const rightOf = (q) => q.right ?? q.word[q.gap];
  const load = (key, ok) => { const v = store.get(key, []); return new Set(Array.isArray(v) ? v.filter(ok) : []); };
  const loadKept = () => ({ 1: load('words', (w) => LIST.some((x) => x.word === w)), 2: load('lines', (w) => LINES.some((x) => x.right === w)) });
  let kept = loadKept();
  const showKept = () => {
    const set = kept[grade];
    const [name, all] = grade === 2 ? ['내가 맞힌 말', LINES.length] : ['내가 모은 낱말', LIST.length];
    $('#word-kept').textContent = set.size ? [...set].slice(-12).join(' ') : '맞히면 여기에 붙어요.';
    $('.strip__label').textContent = !set.size ? name : set.size < all ? `${name} ${set.size}개` : grade === 2 ? '모두 바르게 맞혔어요!' : '낱말을 모두 모았어요!';
  };
  const watch = (img) => {
    const gone = () => img.remove();
    if (img.complete && !img.naturalWidth) gone(); else img.addEventListener('error', gone, { once: true });
  };
  const drawWord = () => {
    const q = quiz();
    const two = grade === 2;
    slot.querySelectorAll('img').forEach((i) => i.remove());
    const img = new Image();
    img.alt = q.alt;
    watch(img);
    img.src = q.img;
    slot.append(img);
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
    if (newDay()) return;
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
    const got = two ? q.right : q.word;
    kept[grade].delete(got);
    kept[grade].add(got);
    store.set(two ? 'lines' : 'words', [...kept[grade]]);
    changed();
    showKept();
    $('#word-msg').textContent = two ? '맞았어요! 바르게 썼어요.' : `맞았어요! ${josa(q.word, '이에요', '예요')}.`;
    const p = spot(grade);
    const fresh = p < DAILY_WORDS && !daily[grade].words.includes(p);
    if (fresh) { daily[grade].words.push(p); saveDaily(); }
    const end = fresh && wordsDone() ? (allDone() ? ' 오늘 공부 끝! 도장을 받았어요.' : ` 오늘의 ${two ? '문장' : '낱말'} 끝!`) : '';
    $('#word-msg').textContent += end;
    $(end ? '#word-go' : '#word-next').focus({ preventScroll: true });
    say((two ? q.full : q.word) + '.' + end);
  };
  $('#word-next').addEventListener('click', () => { if (newDay()) return; nextWord(); drawWord(); });
  $('#word-say').addEventListener('click', () => say(grade === 2 ? `${quiz().full} 바르게 쓴 말을 눌러요.` : `${quiz().hint} 무엇일까요? 빈칸에 들어갈 글자를 눌러요.`));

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
  // 오늘의 셈은 더하기, 빼기(2학년은 곱하기까지)를 번갈아 냅니다. 아이가 직접 고르면 고른 셈만 냅니다
  const TURN = { 1: ['+', '-', '+', '-'], 2: ['+', '-', '×', '×'] };
  let picked = false;
  const newSum = () => {
    if (!picked && !sumsDone()) document.querySelectorAll('input[name="op"]').forEach((x) => { x.checked = x.value === TURN[grade][daily[grade].sums]; });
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
      if (newDay()) return;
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
      const fresh = !sumsDone();
      if (fresh) { daily[grade].sums += 1; saveDaily(); }
      const end = fresh && sumsDone() ? (allDone() ? ' 오늘 공부 끝! 도장을 받았어요.' : ' 오늘의 셈 끝!') : '';
      $('#math-msg').textContent = `맞았어요! 답은 ${n}.${end}`;
      $(end ? '#math-go' : '#math-next').focus({ preventScroll: true });
      say(`맞았어요! 답은 ${n}.${end}`);
    });
    return b;
  };
  $('#math-next').addEventListener('click', newSum);
  document.querySelectorAll('input[name="op"]').forEach((r) => r.addEventListener('change', () => { picked = true; newSum(); }));
  $('#op-add').checked = true;

  /* 생활 습관: 체크는 하루 동안만 남고, 모두 해낸 날짜는 계속 쌓입니다 */
  const habits = [...document.querySelectorAll('#habit input')];
  let day = '';
  let habitAt = {};
  const fullDays = list('habitDays');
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
    habitAt = (s.day === day && s.at) || {};
    showHabits();
  };
  const saveHabits = () => {
    const done = habits.filter((x) => x.checked).map((x) => x.name);
    store.set('habits', { day, done, at: habitAt });
    if (done.length === habits.length) fullDays.add(day); else fullDays.delete(day);
    store.set('habitDays', [...fullDays]);
    showHabits();
  };
  habits.forEach((b) => b.addEventListener('change', () => {
    if (newDay()) return;
    habitAt[b.name] = Date.now();
    saveHabits();
    changed();
  }));
  loadHabits();

  /* 준비 */
  const boxes = [...document.querySelectorAll('#ready input')];
  let done = {};
  let readyAt = {};
  const loadReady = () => { done = store.get('ready', {}) || {}; readyAt = store.get('readyAt', {}) || {}; boxes.forEach((b) => { b.checked = done[b.name] === true; }); };
  loadReady();
  const showDone = () => {
    const mine = boxes.filter((b) => b.closest('.todo').dataset.grade === String(grade));
    const n = mine.filter((b) => b.checked).length;
    $('#ready-msg').textContent = n === mine.length ? (grade === 2 ? '모두 해냈어요. 정말 멋져요!' : '모두 해냈어요. 학교 갈 준비 끝!') : n ? `${n}가지를 해냈어요.` : '';
  };
  boxes.forEach((b) => {
    b.addEventListener('change', () => { done[b.name] = b.checked; readyAt[b.name] = Date.now(); store.set('ready', done); store.set('readyAt', readyAt); showDone(); changed(); });
  });

  /* 학년 */
  const swaps = [...document.querySelectorAll('[data-two]')].map((e) => [e, e.textContent]);
  // 날짜가 바뀌었으면 오늘 것으로 새로 그리고 true를 돌려줍니다
  const newDay = () => {
    if (daily.day === today()) return false;
    daily = readDaily();
    [1, 2].forEach((g) => { at[g] = firstOf(g); });
    loadHabits();
    setGrade();
    return true;
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { newDay(); sync(); } else if (waiting) sync(); });
  const setGrade = () => {
    $('#grade-' + grade).checked = true;
    swaps.forEach(([e, one]) => { e.textContent = grade === 2 ? e.dataset.two : one; });
    document.querySelectorAll('[data-grade]').forEach((e) => { e.hidden = e.dataset.grade !== String(grade); });
    drawWord();
    showKept();
    $('#letter-big').textContent = syllable();
    if (grade === 1 && $('#op-mul').checked) $('#op-add').checked = true;
    picked = false;
    newSum();
    showDaily();
    showDone();
  };
  document.querySelectorAll('input[name="grade"]').forEach((r) => r.addEventListener('change', () => {
    grade = Number(r.value);
    store.set('grade', grade);
    store.set('gradeAt', Date.now());
    changed();
    if (!newDay()) setGrade();
  }));
  setGrade();

  // 저장된 기록을 화면에 다시 올립니다. keep이면 풀고 있던 문제를 그대로 둡니다
  const loadKid = (keep) => {
    const before = grade;
    grade = store.get('grade', 1) === 2 ? 2 : 1;
    daily = readDaily();
    refill(stamps, list('stamps'));
    refill(fullDays, list('habitDays'));
    kept = loadKept();
    day = '';
    loadHabits();
    loadReady();
    if (!keep || grade !== before) {
      [1, 2].forEach((g) => { at[g] = firstOf(g); });
      setGrade();
      return;
    }
    // 다른 기기에서 이미 푼 문제가 나와 있고 아직 누르지 않았다면 다음 문제로 바꿉니다
    [1, 2].forEach((g) => {
      if (!daily[g].words.includes(spot(g)) || (g === grade && $('#word-choices .btn:disabled'))) return;
      at[g] = firstOf(g);
      if (g === grade) drawWord();
    });
    showDaily();
    showKept();
    showDone();
  };

  /* 누가 공부하나요 */
  const box = $('#who');
  const photo = (pic) => { const i = new Image(); i.src = `images/${pic}.jpg`; i.alt = ''; i.width = 48; i.height = 48; return i; };
  const drawKids = () => {
    const many = kids.length > 1 || me().at > 0;
    $('#who-open').replaceChildren(...(many ? [photo(me().pic)] : []), make('span', '', many ? nameOf(me()) : '아이 추가'));
    $('#who-open').setAttribute('aria-label', many ? `지금 공부하는 아이 ${nameOf(me())}, 바꾸기` : '아이 추가');
    $('#kids').replaceChildren(...kids.map((x) => {
      const b = make('button', 'btn kid', '');
      const n = store.get('stamps', [], x.id).length || 0;
      b.append(photo(x.pic), make('strong', '', nameOf(x)), make('span', '', `${store.get('grade', 1, x.id) === 2 ? 2 : 1}학년, 도장 ${n}개`));
      b.setAttribute('aria-pressed', String(x.id === kid));
      b.addEventListener('click', () => { switchTo(x.id); box.close(); });
      const li = make('li', '', '');
      li.append(b);
      return li;
    }));
    $('#kid-add').hidden = kids.length >= MAX_KIDS;
    $('#kid-pic').textContent = `${nameOf(me())} 사진 바꾸기`;
    $('#kid-drop').textContent = `${nameOf(me())} 기록 지우기`;
    $('#kid-drop').hidden = kids.length < 2;
    delete $('#kid-drop').dataset.sure;
  };
  const switchTo = (id) => {
    if (canSpeak) speechSynthesis.cancel();
    kid = id;
    saveKids();
    loadKid();
    drawKids();
  };
  const freePic = (want) => (want && !kids.some((x) => x.pic === want) ? want : Object.keys(PICS).find((p) => !kids.some((x) => x.pic === p)) ?? want ?? 'apple');
  const addKid = (pic) => { const x = { id: newId(), pic, at: Date.now() }; kids.push(x); saveKids(); return x.id; };
  let editing = false;
  const pickPic = (edit) => {
    editing = edit;
    $('#who-list').hidden = true;
    $('#who-form').hidden = false;
    $('#who-title').textContent = edit ? '어떤 사진으로 바꿀까요?' : '새 친구, 사진을 골라요';
    $('#who-grade').hidden = edit;
    $('#who-save').textContent = edit ? '바꾸기' : '시작하기';
    const now = edit ? me().pic : freePic();
    $('#pics').replaceChildren(...Object.entries(PICS).map(([pic, word]) => {
      const l = make('label', 'pic', '');
      const i = document.createElement('input');
      Object.assign(i, { type: 'radio', name: 'pic', value: pic, checked: pic === now, disabled: pic !== now && kids.some((x) => x.pic === pic) });
      l.append(i, photo(pic), make('span', '', word));
      return l;
    }));
    $('#pics input:checked').focus();
  };
  const showWho = () => {
    $('#who-list').hidden = false;
    $('#who-form').hidden = true;
    $('#who-title').textContent = '누가 공부하나요?';
    $('#who-msg').textContent = '';
    drawKids();
    if (!box.open) box.showModal();
  };
  $('#who-open').addEventListener('click', showWho);
  $('#who-close').addEventListener('click', () => box.close());
  $('#who-back').addEventListener('click', showWho);
  $('#kid-add').addEventListener('click', () => pickPic(false));
  $('#kid-pic').addEventListener('click', () => pickPic(true));
  $('#who-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const pic = $('#pics input:checked').value;
    if (editing) { Object.assign(me(), { pic, at: Date.now() }); saveKids(); showDaily(); changed(); showWho(); return; }
    const id = addKid(pic);
    store.set('grade', Number($('input[name="new-grade"]:checked').value), id);
    store.set('gradeAt', Date.now(), id);
    switchTo(id);
    changed();
    box.close();
  });
  const dropKid = (id) => {
    kids = kids.filter((x) => x.id !== id);
    store.drop(id);
    if (!kids.length) kids = [{ id: newId(), pic: 'apple', at: 0 }];
    if (id === kid) switchTo(kids[0].id); else { saveKids(); drawKids(); }
  };
  $('#kid-drop').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (!b.dataset.sure) {
      b.dataset.sure = '1';
      b.textContent = '한 번 더 누르면 지워요';
      $('#who-msg').textContent = `${nameOf(me())}의 도장과 기록이 ${link ? '연결한 모든 기기에서 ' : ''}사라지고 되돌릴 수 없어요.`;
      return;
    }
    if (link) store.set('removed', [...store.get('removed', []), kid]);
    dropKid(kid);
    changed();
    showWho();
  });
  drawKids();
  // 아이가 둘 이상이면 하루에 한 번, 처음 열 때 누구인지 물어봅니다
  if (kids.length > 1 && store.get('asked', '') !== today()) { store.set('asked', today()); showWho(); }

  /* 탭 화면: 메뉴를 누르면 그 화면 하나만 보여 줍니다. 주소의 # 뒤가 화면 이름이라 뒤로 가기도 됩니다 */
  const screens = [...document.querySelectorAll('main > section')];
  const TAB = { ready: 'habit', link: 'stamp' };
  const openTab = () => {
    const id = location.hash.slice(1);
    const next = screens.find((x) => x.id === id) ?? (id ? null : screens[0]);
    if (!next && document.querySelector('.is-on')) return;
    const shown = next ?? screens[0];
    if (canSpeak) speechSynthesis.cancel();
    screens.forEach((x) => x.classList.toggle('is-on', x === shown));
    document.documentElement.dataset.tab = shown.id;
    document.querySelectorAll('.nav nav a').forEach((a) => {
      if (a.hash === `#${TAB[shown.id] ?? shown.id}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    scrollTo({ top: 0, behavior: 'instant' });
  };
  addEventListener('hashchange', openTab);
  openTab();
  document.documentElement.classList.add('tabs');

  /* 기기 연결: 연결한 기기끼리만 기록을 주고받습니다. 연결하지 않으면 아무것도 보내지 않습니다 */
  let link = store.get('link', null);
  let devices = [];
  let waiting = 0;
  let busy = false;
  let watching = 0;
  const WHY = {
    code: '번호가 맞지 않거나 시간이 지났어요. 새 번호를 만들어 주세요.',
    gone: '이미 연결을 끊은 번호예요. 새 번호를 만들어 주세요.',
    full: '기기는 10대까지 연결할 수 있어요. 안 쓰는 기기를 먼저 끊어 주세요.',
    busy: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요.',
    unlinked: '연결이 끊겼어요. 기록은 이 기기에 그대로 있어요.',
    net: '인터넷에 연결되지 않았어요. 잠시 뒤에 다시 해 주세요.',
    store: '이 브라우저는 저장을 막아 두어 연결할 수 없어요.',
  };
  const kind = () => {
    const ua = navigator.userAgent;
    if (/iPhone/.test(ua)) return '아이폰';
    if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return '아이패드';
    if (/Android/.test(ua)) return /Mobile/.test(ua) ? '안드로이드폰' : '태블릿';
    return '컴퓨터';
  };
  const call = async (action, body = {}) => {
    try {
      const text = JSON.stringify({ link, ...body });
      const r = await fetch(`api/${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: text, keepalive: text.length < 20000 });
      return await r.json();
    } catch { return { error: 'net' }; }
  };
  const recordOf = ({ id, pic, at: picAt }) => {
    const get = (k, d) => store.get(k, d, id) ?? d;
    const h = get('habits', {});
    const on = Array.isArray(h.done) ? h.done : [];
    const flags = (names, isOn, when) => Object.fromEntries([...new Set([...names, ...Object.keys(when)])].map((n) => [n, [isOn(n), when[n] || 0]]));
    const ready = get('ready', {});
    return {
      pic: [pic, picAt],
      grade: [get('grade', 1), get('gradeAt', 0)],
      stamps: get('stamps', []),
      habitDays: get('habitDays', []).filter((d) => d !== h.day),
      words: get('words', []),
      lines: get('lines', []),
      daily: get('daily', {}),
      habits: { day: h.day || '', of: habits.length, marks: flags(on, (n) => on.includes(n), h.at || {}) },
      ready: flags(Object.keys(ready), (n) => ready[n] === true, get('readyAt', {})),
    };
  };
  const records = () => ({ kids: Object.fromEntries(kids.map((x) => [x.id, recordOf(x)])), removed: store.get('removed', []) });
  const num = (d) => { const [y, m, n] = (d || '0-0-0').split('-').map(Number); return y * 10000 + m * 100 + n; };
  // 받은 기록을 아이의 기록에 더합니다. 보내는 사이에 이 기기에서 누른 것은 그대로 둡니다
  const blend = (x, d) => {
    const mine = recordOf(x);
    const put = (k, v) => store.set(k, v, x.id);
    const both = (a, b) => [...new Set([...a, ...b])];
    if (PICS[d.pic[0]] && d.pic[1] > x.at) { x.pic = d.pic[0]; x.at = d.pic[1]; }
    if (d.grade[0] && d.grade[1] > mine.grade[1]) { put('grade', d.grade[0]); put('gradeAt', d.grade[1]); }
    const got = new Set(both(mine.stamps, d.stamps));
    let now = mine.daily;
    const gap = num(d.daily.day) - num(now.day);
    if (gap > 0) now = d.daily;
    else if (!gap && now.day) {
      now = { day: now.day };
      [1, 2].forEach((g) => { now[g] = { words: both(mine.daily[g].words, d.daily[g].words), sums: Math.max(mine.daily[g].sums, d.daily[g].sums) }; });
    }
    if (now.day) {
      put('daily', now);
      if (!got.has(now.day) && [1, 2].some((g) => now[g].words.length >= DAILY_WORDS && now[g].sums >= DAILY_SUMS)) { got.add(now.day); changed(); }
    }
    put('stamps', [...got]);
    put('words', both(mine.words, d.words));
    put('lines', both(mine.lines, d.lines));
    const newer = (a, b) => { const out = { ...a }; Object.entries(b).forEach(([k, m]) => { if (!out[k] || m[1] > out[k][1] || (m[1] === out[k][1] && m[0])) out[k] = m; }); return out; };
    const split = (marks) => [Object.keys(marks).filter((k) => marks[k][0]), Object.fromEntries(Object.entries(marks).filter(([, m]) => m[1]).map(([k, m]) => [k, m[1]]))];
    const later = num(d.habits.day) - num(mine.habits.day);
    const marks = later > 0 ? d.habits.marks : later < 0 ? mine.habits.marks : newer(mine.habits.marks, d.habits.marks);
    const habitDay = later > 0 ? d.habits.day : mine.habits.day;
    const days = new Set(both(store.get('habitDays', [], x.id), d.habitDays));
    if (habitDay) {
      const [on, at] = split(marks);
      put('habits', { day: habitDay, done: on, at });
      if (on.length === habits.length) days.add(habitDay); else days.delete(habitDay);
    }
    put('habitDays', [...days]);
    const ready = newer(mine.ready, d.ready);
    put('ready', Object.fromEntries(Object.entries(ready).map(([k, m]) => [k, m[0]])));
    put('readyAt', split(ready)[1]);
  };
  const receive = (d) => {
    const gone = d.removed.filter((id) => kids.some((x) => x.id === id));
    Object.entries(d.kids).forEach(([id, rec]) => {
      if (store.get('removed', []).includes(id)) return;
      let x = kids.find((k) => k.id === id);
      if (!x) { x = { id, pic: PICS[rec.pic[0]] ? rec.pic[0] : 'apple', at: rec.pic[1] }; kids.push(x); }
      blend(x, rec);
    });
    gone.forEach(dropKid);
    saveKids();
    loadKid(true);
    drawKids();
  };

  /* 연결할 때 이 기기에 따로 있던 기록은 누구 것인지 물어본 뒤에 합칩니다 */
  let pending = store.get('pending', []);
  const used = (r) => r.pic[1] || r.stamps.length || r.words.length || r.lines.length || r.habitDays.length || [r.habits.marks, r.ready].some((m) => Object.values(m).some((v) => v[0])) || [1, 2].some((g) => r.daily[g] && (r.daily[g].sums || r.daily[g].words.length));
  const showAsk = () => {
    const [rec] = pending;
    $('#link-ask').hidden = !rec;
    if (!rec) return;
    $('#ask-title').textContent = `이 기기에 있던 ‘${PICS[rec.pic[0]]}’ 기록은 누구 것인가요?`;
    $('#ask-sub').textContent = `${rec.stamps.length + rec.words.length + rec.lines.length ? `도장 ${rec.stamps.length}개, 맞힌 말 ${rec.words.length + rec.lines.length}개가 있어요.` : '셈을 풀거나 할 일에 표시한 기록이 있어요.'} 고른 아이의 기록에 더해요.`;
    const pick = (label, pic, run) => {
      const b = make('button', 'btn kid', '');
      if (pic) b.append(photo(pic));
      b.append(make('strong', '', label));
      b.addEventListener('click', () => { run(); pending = pending.slice(1); store.set('pending', pending); saveKids(); loadKid(); drawKids(); showAsk(); tell(pending.length ? '' : '기록을 모두 합쳤어요.'); sync(); });
      const li = make('li', '', '');
      li.append(b);
      return li;
    };
    $('#ask-kids').replaceChildren(...kids.map((x) => pick(nameOf(x), x.pic, () => { blend(x, { ...rec, pic: ['', 0], grade: [0, 0] }); kid = x.id; })), ...(kids.length < MAX_KIDS ? [pick('다른 아이예요', '', () => adopt(rec))] : []));
  };
  const adopt = (rec) => { const id = addKid(freePic(rec.pic[0])); store.set('grade', rec.grade[0] || 1, id); blend(kids.find((x) => x.id === id), { ...rec, pic: ['', 0] }); kid = id; };
  const joined = (r) => {
    const same = new Set(Object.keys(r.data.kids).filter((id) => id !== 'first'));
    const mine = kids.filter((x) => !same.has(x.id));
    pending = mine.map(recordOf).filter(used);
    store.set('pending', pending);
    mine.forEach((x) => store.drop(x.id));
    kids = kids.filter((x) => same.has(x.id));
    store.set('removed', []);
    const wasMine = kids.some((x) => x.id === kid);
    if (!wasMine && kids.length) kid = kids[0].id;
    receiveInto(r.data);
    if (!wasMine) switchTo(kids[0].id);
    showAsk();
  };
  const receiveInto = (d) => { if (!kids.length) { const [id, rec] = Object.entries(d.kids)[0] ?? [newId(), null]; kids = [{ id, pic: PICS[rec?.pic[0]] ? rec.pic[0] : 'apple', at: rec?.pic[1] ?? 0 }]; kid = id; } receive(d); };
  const tell = (text) => { $('#link-msg').textContent = text; };
  const hideCode = () => { clearInterval(watching); watching = 0; $('#link-code').hidden = true; $('#link-more').hidden = !link; };
  const when = (t) => { const d = new Date(t); return key(d) === today() ? '오늘 썼어요' : `${d.getMonth() + 1}월 ${d.getDate()}일에 썼어요`; };
  const showLink = () => {
    $('#link-off').hidden = !!link;
    $('#link-on').hidden = !link;
    $('#ready-where').textContent = link ? '연결한 기기에 함께 저장돼요.' : '이 기기에만 저장돼요.';
    if (!link) { hideCode(); return; }
    $('#link-more').hidden = !!watching;
    $('#devices').replaceChildren(...devices.map((d) => {
      const me = d.id === link.id;
      const li = make('li', '', '');
      const b = make('button', 'btn', '끊기');
      b.setAttribute('aria-label', `${d.kind}${me ? ' (이 기기)' : ''} 연결 끊기`);
      b.addEventListener('click', () => cut(b, d, me));
      li.append(make('strong', '', d.kind), make('span', '', me ? '이 기기' : when(d.seen)), b);
      return li;
    }));
  };
  const forget = (text) => { link = null; devices = []; clearTimeout(waiting); waiting = 0; store.set('link', null); store.set('removed', []); const kept = !pending.length; pending.forEach(adopt); pending = []; store.set('pending', []); saveKids(); loadKid(kept); drawKids(); showAsk(); showLink(); tell(text); };
  // 실수로 누르지 않게 두 번 눌러야 끊깁니다
  const cut = async (b, d, me) => {
    if (!b.dataset.sure) {
      b.dataset.sure = '1';
      b.textContent = '한 번 더 누르기';
      b.removeAttribute('aria-label');
      tell(devices.length === 1 ? '끊으면 서버에 저장한 기록을 지워요. 이 기기의 기록은 남아요.' : me ? '이 기기의 연결을 끊을까요? 기록은 이 기기에 남아요.' : `${d.kind}의 연결을 끊을까요? 지금까지 받은 기록은 그 기기에 남아요.`);
      return;
    }
    b.disabled = true;
    const r = await call('remove', { target: d.id });
    if (r.error && r.error !== 'unlinked') { b.disabled = false; tell(WHY[r.error] ?? WHY.net); return; }
    if (me || r.error) { forget(WHY.unlinked); return; }
    devices = r.devices;
    showLink();
    tell(`${d.kind}의 연결을 끊었어요.`);
  };
  const sync = async () => {
    if (!link) return;
    clearTimeout(waiting);
    waiting = 0;
    if (busy) { changed(); return; }
    busy = true;
    const mine = link;
    const before = devices.length;
    const r = await call('sync', { data: records() });
    busy = false;
    if (link !== mine) return;
    if (r.error === 'unlinked') { forget(WHY.unlinked); return; }
    if (r.error || !r.data?.kids) return;
    const same = JSON.stringify(devices) === JSON.stringify(r.devices);
    devices = r.devices;
    receive(r.data);
    if (watching && before && devices.length > before) { hideCode(); tell('새 기기와 연결했어요!'); }
    if (!same) showLink();
  };
  const changed = () => { if (link) { clearTimeout(waiting); waiting = setTimeout(sync, 1500); } };
  const linked = (r, take) => { link = r.link; devices = r.devices; store.set('link', link); take(r); showLink(); };
  // 새로 연결을 시작하면 첫째 아이에게도 다른 집과 겹치지 않는 번호를 줍니다
  const renumber = () => {
    const x = kids.find((k) => k.id === 'first');
    if (!x) return;
    const id = newId();
    MINE.forEach((k) => { const v = store.get(k, null, 'first'); if (v !== null) store.set(k, v, id); });
    x.id = id;
    if (kid === 'first') kid = id;
    saveKids();
    store.drop('first');
  };
  const lock = async (b, work) => { b.disabled = true; tell('잠시만 기다려 주세요.'); try { await work(); } finally { b.disabled = false; } };
  const showCode = async () => {
    const r = await call('code');
    if (r.error === 'unlinked') { forget(WHY.unlinked); return; }
    if (r.error) { tell(WHY[r.error] ?? WHY.net); return; }
    $('#link-number').textContent = `${r.code.slice(0, 4)} ${r.code.slice(4)}`;
    $('#link-code').hidden = false;
    $('#link-more').hidden = true;
    tell('다른 기기에서 이 번호를 넣어 주세요.');
    clearInterval(watching);
    const end = Date.now() + 6e5;
    watching = setInterval(() => {
      if (Date.now() > end) { hideCode(); tell('번호 시간이 지났어요. 새 번호를 만들어 주세요.'); } else if (!document.hidden) sync();
    }, 5000);
  };
  $('#link-start').addEventListener('click', (e) => lock(e.currentTarget, async () => {
    if (!store.set('link', null)) { tell(WHY.store); return; }
    renumber();
    const r = await call('start', { kind: kind(), data: records() });
    if (r.error || !r.data?.kids) { tell(WHY[r.error] ?? WHY.net); return; }
    linked(r, () => receive(r.data));
    await showCode();
    $('#link-code').focus({ preventScroll: true });
  }));
  $('#link-more').addEventListener('click', (e) => lock(e.currentTarget, showCode));
  addEventListener('online', () => sync());
  $('#link-join').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#link-input').value.replace(/\D/g, '');
    if (code.length !== 8) { tell('숫자 8개를 모두 넣어 주세요.'); $('#link-input').focus(); return; }
    lock($('#link-join button'), async () => {
      if (!store.set('link', null)) { tell(WHY.store); return; }
      const r = await call('join', { code, kind: kind(), data: { kids: {} } });
      if (r.error || !r.data?.kids) { tell(WHY[r.error] ?? WHY.net); return; }
      $('#link-input').value = '';
      linked(r, joined);
      tell(pending.length ? '연결했어요! 이 기기에 있던 기록이 누구 것인지 골라 주세요.' : '연결했어요! 이제 도장과 기록을 함께 모아요.');
      sync();
    });
  });
  showLink();
  showAsk();
  sync();
})();
