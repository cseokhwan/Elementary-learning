(window.BUILD ??= []).push('35231cc7e2');
(() => {
  /* 새로 올리는 동안 옛 파일과 새 파일이 섞여 오면 잠깐 뒤 다시 엽니다. 다섯 번 해도 섞여 있으면 그냥 엽니다 */
  const build = document.querySelector('meta[name="build"]')?.content ?? '';
  const sheet = getComputedStyle(document.documentElement).getPropertyValue('--build').replace(/["'\s]/g, '');
  const tries = (() => { try { return Number(sessionStorage.getItem('mixed')) || 0; } catch { return 5; } })();
  if (navigator.onLine && tries < 5 && (window.BUILD.length !== document.querySelectorAll('script[src^="js/"]').length || [sheet, ...window.BUILD].some((v) => v !== build))) {
    sessionStorage.setItem('mixed', String(tries + 1));
    const p = document.createElement('p');
    p.setAttribute('role', 'status');
    p.textContent = '새 내용을 받고 있어요. 조금만 기다려 주세요.';
    p.style.cssText = 'position:fixed;inset:0;z-index:999;margin:0;display:grid;place-items:center;padding:24px;text-align:center;background:#fdfcf8;color:#22304f;font-size:1.25rem';
    document.body.append(p);
    setTimeout(() => location.reload(), 2000 + tries * 3000);
    return;
  }
  try { sessionStorage.removeItem('mixed'); } catch { /* 저장이 막힌 브라우저 */ }

  const $ = (s) => document.querySelector(s);
  // 사진 이름과 낱말
  const PICS = { apple: '사과', grape: '포도', train: '기차', shoes: '구두', scissors: '가위', bicycle: '자전거', key: '열쇠', cat: '고양이', strawberry: '딸기', tree: '나무', lemon: '레몬', chick: '병아리' };
  // 낱말 그림의 자리 (‘apple’과 ‘w/bus’ 둘 다 받습니다)
  // 그림 이름 하나로: ‘bag’은 낱말 그림, ‘s/toy-0’은 스티커 그림
  const wordArt = (img) => `images/${img.includes('/') ? img : `w/${img}`}.webp`;
  const wordPic = (p) => `images/w/${p.replace('w/', '')}.webp`;
  // 아이를 나타내는 그림
  const FACES = { rabbit: '토끼', cat: '고양이', dog: '강아지', bear: '곰', panda: '판다', fox: '여우', chick: '병아리', hamster: '햄스터', koala: '코알라', penguin: '펭귄', unicorn: '유니콘', tiger: '호랑이', lion: '사자', frog: '개구리', tulip: '튤립', blossom: '벚꽃', strawberry: '딸기', cupcake: '컵케이크', rainbow: '무지개', ribbon: '리본', crown: '왕관', star: '별', butterfly: '나비', heart: '하트' };
  // 예전에 사진으로 고른 아이는 서로 겹치지 않는 그림으로 바꿔 보여 줍니다
  const OLD_FACE = { apple: 'rabbit', grape: 'unicorn', train: 'tiger', shoes: 'bear', scissors: 'fox', bicycle: 'dog', key: 'panda', tree: 'koala', lemon: 'lion' };
  const isPic = (p) => Object.hasOwn(FACES, p) || Object.hasOwn(OLD_FACE, p);
  const faceOf = (p) => (Object.hasOwn(FACES, p) ? p : OLD_FACE[p] ?? 'rabbit');
  const ALT = { apple: '바구니에 가득 담긴 빨간 사과', grape: '초록 잎이 달린 보라색 포도 한 송이', train: '철길 위에 서 있는 빨간 기차', shoes: '끈을 묶은 검은 구두 한 켤레', scissors: '날이 살짝 벌어진 파란 손잡이 가위', bicycle: '돌담 옆에 세워 둔 하늘색 자전거', key: '자물쇠 옆에 놓인 노란 열쇠', cat: '눈밭 위에 선 줄무늬 고양이', strawberry: '유리그릇에 담긴 빨간 딸기', tree: '나뭇잎이 떨어지는 키 큰 나무', lemon: '통째로 놓인 레몬과 반으로 자른 조각', chick: '짚 위에 선 노란 병아리' };
  // 하루에 한 묶음(글자 하나, 문제 6개)씩 차례로 나옵니다. 묶음마다 꼭 6줄이어야 합니다.
  // 1학년: [오늘의 글자, 주제 자음, [낱말, 그림, 빈칸이 될 글자의 자리(0부터), 틀린 글자, 틀린 글자, 설명]]
  const TOPICS = { 1: [
    ['가', 'ㄱ', [
      ['가방', 'bag', 0, '거', '고', '책과 필통을 넣어 등에 메요.'],
      ['고양이', 'cat', 0, '구', '거', '야옹 하고 울어요.'],
      ['가지', 'eggplant', 0, '거', '구', '길쭉한 보라색 채소예요.'],
      ['기차', 'train', 0, '가', '거', '칙칙폭폭, 철길 위를 달려요.'],
      ['거북이', 'turtle', 0, '가', '고', '등딱지를 메고 엉금엉금 기어요.'],
      ['가위', 'scissors', 0, '거', '고', '종이를 싹둑싹둑 잘라요.'],
    ]],
    ['나', 'ㄴ', [
      ['나비', 'butterfly', 0, '너', '노', '꽃 사이를 팔랑팔랑 날아요.'],
      ['나무', 'tree', 0, '너', '노', '뿌리와 가지와 잎이 있어요.'],
      ['바나나', 'banana', 2, '너', '노', '길고 노란 껍질을 벗겨 먹어요.'],
      ['눈사람', 'snowman', 0, '논', '난', '겨울에 눈을 굴려 만들어요.'],
      ['나팔', 'trumpet', 0, '너', '누', '입으로 불면 빰빰빰 소리가 나요.'],
      ['비누', 'soap', 1, '노', '너', '손을 씻을 때 거품이 나요.'],
    ]],
    ['도', 'ㄷ', [
      ['도넛', 'donut', 0, '다', '두', '가운데가 뻥 뚫린 달콤한 빵이에요.'],
      ['포도', 'grape', 1, '두', '다', '알이 송이송이 달린 과일이에요.'],
      ['다람쥐', 'squirrel', 0, '도', '더', '도토리를 좋아하고 나무를 잘 타요.'],
      ['구두', 'shoes', 1, '도', '다', '멋진 날에 신어요.'],
      ['당근', 'carrot', 0, '동', '덩', '토끼가 좋아하는 주황색 채소예요.'],
      ['돼지', 'pig', 0, '대', '도', '꿀꿀 하고 울어요.'],
    ]],
    ['리', 'ㄹ', [
      ['오리', 'duck', 1, '라', '로', '꽥꽥, 물 위를 헤엄쳐요.'],
      ['로봇', 'robot', 0, '라', '루', '사람처럼 움직이는 기계예요.'],
      ['개구리', 'frog', 2, '러', '로', '개굴개굴, 폴짝 뛰어요.'],
      ['라면', 'ramen', 0, '러', '로', '꼬불꼬불한 면을 끓여 먹어요.'],
      ['병아리', 'chick', 2, '라', '루', '삐악삐악, 아기 닭이에요.'],
      ['레몬', 'lemon', 0, '라', '로', '노랗고 아주 신 과일이에요.'],
    ]],
    ['무', 'ㅁ', [
      ['무지개', 'rainbow', 0, '모', '머', '비가 그친 하늘에 뜨는 일곱 빛깔이에요.'],
      ['문어', 'octopus', 0, '몬', '먼', '바다에 살고 다리가 여덟 개예요.'],
      ['물고기', 'fish', 0, '말', '문', '지느러미를 흔들며 헤엄쳐요.'],
      ['모자', 'hat', 0, '무', '마', '햇볕을 가리려고 머리에 써요.'],
      ['거미', 'spider', 1, '마', '모', '실을 뽑아 집을 지어요.'],
      ['목도리', 'scarf', 0, '먹', '막', '추운 날 목에 둘러요.'],
    ]],
    ['바', 'ㅂ', [
      ['버섯', 'mushroom', 0, '바', '보', '우산처럼 생겼고 땅에서 쑥 자라요.'],
      ['버스', 'bus', 0, '바', '보', '여러 사람이 함께 타는 큰 차예요.'],
      ['바지', 'pants', 0, '버', '부', '두 다리를 넣어 입어요.'],
      ['번개', 'lightning', 0, '반', '본', '천둥이 칠 때 하늘에서 번쩍해요.'],
      ['수박', 'watermelon', 1, '벅', '복', '겉은 초록, 속은 빨간 여름 과일이에요.'],
      ['비행기', 'plane', 0, '바', '부', '하늘을 나는 탈것이에요.'],
    ]],
    ['사', 'ㅅ', [
      ['사과', 'apple', 0, '소', '시', '빨갛고 아삭한 과일이에요.'],
      ['상어', 'shark', 0, '성', '송', '바다에 살고 이빨이 뾰족해요.'],
      ['사자', 'lion', 0, '서', '소', '갈기가 멋진 동물의 왕이에요.'],
      ['새우', 'shrimp', 0, '소', '사', '바다에 살고 등이 굽었어요.'],
      ['사탕', 'candy', 0, '서', '수', '입에 넣고 살살 녹여 먹어요.'],
      ['신발', 'sneaker', 0, '산', '순', '밖에 나갈 때 발에 신어요.'],
    ]],
    ['우', 'ㅇ', [
      ['우산', 'umbrella', 0, '오', '아', '비 오는 날에 써요.'],
      ['오징어', 'squid', 0, '아', '우', '다리가 열 개이고 먹물을 뿜어요.'],
      ['우유', 'milk', 0, '오', '어', '하얗고 고소한 마실 것이에요.'],
      ['여우', 'fox', 1, '오', '아', '꼬리가 풍성한 주황색 동물이에요.'],
      ['오이', 'cucumber', 1, '아', '우', '길쭉한 초록 채소예요.'],
      ['양말', 'socks', 0, '영', '용', '신발을 신기 전에 발에 신어요.'],
    ]],
    ['자', 'ㅈ', [
      ['자동차', 'car', 0, '저', '조', '바퀴 네 개로 도로를 달려요.'],
      ['주전자', 'teapot', 0, '조', '자', '따뜻한 차를 담아 따라요.'],
      ['자전거', 'bicycle', 0, '저', '주', '바퀴가 두 개, 발로 굴려요.'],
      ['지구', 'earth', 0, '자', '주', '우리가 사는 파랗고 둥근 곳이에요.'],
      ['강아지', 'puppy', 2, '자', '저', '멍멍 짖으며 꼬리를 흔들어요.'],
      ['주사위', 'dice', 0, '자', '조', '던지면 점이 몇 개 나올까요?'],
    ]],
    ['차', 'ㅊ', [
      ['소방차', 'firetruck', 2, '초', '처', '불을 끄러 빨리 달려가요.'],
      ['치즈', 'cheese', 0, '차', '추', '우유로 만든 노란 먹을거리예요.'],
      ['고슴도치', 'hedgehog', 3, '차', '추', '등에 뾰족한 가시가 가득해요.'],
      ['초콜릿', 'chocolate', 0, '차', '추', '달콤하고 쌉싸름한 갈색 간식이에요.'],
      ['축구공', 'ball', 0, '착', '촉', '발로 뻥 차며 놀아요.'],
      ['칫솔', 'toothbrush', 0, '찻', '춧', '이를 닦을 때 써요.'],
    ]],
    ['코', 'ㅋ', [
      ['코끼리', 'elephant', 0, '카', '쿠', '코가 아주 긴 큰 동물이에요.'],
      ['쿠키', 'cookie', 0, '코', '카', '바삭하게 구운 과자예요.'],
      ['코알라', 'koala', 0, '커', '쿠', '나무에 매달려 잠을 많이 자요.'],
      ['카메라', 'camera', 0, '커', '코', '찰칵, 사진을 찍어요.'],
      ['킥보드', 'kickboard', 0, '코', '크', '한 발로 땅을 밀며 타요.'],
      ['케이크', 'cake', 2, '코', '카', '생일에 촛불을 꽂아요.'],
    ]],
    ['토', 'ㅌ', [
      ['토끼', 'rabbit', 0, '타', '투', '귀가 길고 깡충깡충 뛰어요.'],
      ['택시', 'taxi', 0, '톡', '턱', '손님이 가자는 곳으로 가 줘요.'],
      ['토마토', 'tomato', 0, '터', '티', '빨갛고 동글동글한 채소예요.'],
      ['트럭', 'truck', 0, '토', '타', '무거운 짐을 싣고 달려요.'],
      ['텐트', 'tent', 0, '탄', '톤', '캠핑 가서 그 안에서 자요.'],
      ['태양', 'sun', 0, '토', '터', '낮에 하늘에서 밝게 빛나요.'],
    ]],
    ['피', 'ㅍ', [
      ['피자', 'pizza', 0, '파', '푸', '동그란 빵 위에 치즈가 쭉 늘어나요.'],
      ['팝콘', 'popcorn', 0, '팔', '파', '옥수수를 펑펑 튀겨 만들어요.'],
      ['피아노', 'piano', 0, '파', '포', '하얀 건반과 까만 건반을 눌러요.'],
      ['풍선', 'balloon', 0, '팡', '핑', '바람을 넣으면 둥둥 떠요.'],
      ['편지', 'letter', 0, '판', '푼', '하고 싶은 말을 써서 보내요.'],
      ['펭귄', 'penguin', 0, '팽', '퐁', '얼음 나라에서 뒤뚱뒤뚱 걸어요.'],
    ]],
    ['하', 'ㅎ', [
      ['하마', 'hippo', 0, '허', '호', '입이 아주 크고 물을 좋아해요.'],
      ['호랑이', 'tiger', 0, '하', '허', '어흥! 줄무늬가 있어요.'],
      ['하트', 'heart', 0, '호', '후', '사랑하는 마음을 그린 모양이에요.'],
      ['휴지', 'tissue', 0, '하', '호', '둘둘 풀어서 닦을 때 써요.'],
      ['햄버거', 'burger', 0, '함', '험', '빵 사이에 고기와 채소를 넣어요.'],
      ['화분', 'plant', 0, '하', '호', '흙을 담아 식물을 키워요.'],
    ]],
    ['아', 'ㅏ', [
      ['파도', 's/nature-9', 0, '퍼', '포', '바람이 불면 바다에서 출렁출렁 밀려와요.'],
      ['판다', 's/animal-7', 0, '펀', '푼', '눈가가 까맣고 대나무를 먹어요.'],
      ['달팽이', 's/bug-10', 0, '덜', '돌', '등에 집을 지고 느릿느릿 기어가요.'],
      ['바닷가재', 's/sea-14', 0, '버', '보', '바다에 살고 집게발이 커다래요.'],
      ['사마귀', 's/bug-16', 0, '서', '소', '낫처럼 생긴 앞다리로 먹이를 잡아요.'],
      ['나침반', 's/tale-7', 0, '너', '노', '북쪽이 어디인지 알려 줘요.'],
    ]],
    ['어', 'ㅓ', [
      ['해적선', 's/tale-5', 1, '작', '족', '해적이 타고 다니는 큰 배예요.'],
      ['두더지', 's/bug-18', 1, '다', '도', '앞발로 땅속에 굴을 파요.'],
      ['퍼즐', 's/toy-5', 0, '파', '포', '조각을 맞추어 그림을 만들어요.'],
      ['요정', 's/tale-1', 1, '장', '종', '동화에 나오고 날개로 날아다녀요.'],
      ['인어', 's/tale-6', 1, '아', '오', '몸의 반은 사람, 반은 물고기예요.'],
      ['선인장', 's/nature-14', 0, '산', '손', '사막에 살고 잎이 가시로 변했어요.'],
    ]],
    ['오', 'ㅗ', [
      ['소라', 's/sea-8', 0, '사', '수', '귀에 대면 바다 소리가 들려요.'],
      ['토성', 's/nature-19', 0, '터', '타', '고리를 두른 별이에요.'],
      ['로켓', 's/ride-18', 0, '라', '러', '불을 뿜으며 우주로 날아가요.'],
      ['도마뱀', 's/bug-13', 0, '다', '더', '위험하면 꼬리를 끊고 달아나요.'],
      ['돌고래', 's/sea-10', 0, '덜', '달', '똑똑하고 물 위로 높이 뛰어올라요.'],
      ['오토바이', 's/ride-12', 0, '어', '아', '부르릉, 바퀴 두 개로 달려요.'],
    ]],
    ['두', 'ㅜ', [
      ['구름', 's/nature-4', 0, '고', '가', '하늘에 둥둥 떠 있는 하얀 것이에요.'],
      ['무당벌레', 's/bug-1', 0, '모', '마', '빨간 등에 까만 점이 있어요.'],
      ['수달', 's/sea-15', 0, '소', '사', '강에 살고 헤엄을 잘 쳐요.'],
      ['구슬', 's/toy-14', 0, '고', '거', '손가락으로 튕기면 또르르 굴러가요.'],
      ['우주인', 's/tale-9', 0, '오', '아', '우주에서 일하는 사람이에요.'],
      ['분수', 's/town-9', 0, '본', '반', '물이 위로 시원하게 솟아올라요.'],
    ]],
    ['으', 'ㅡ', [
      ['그네', 's/toy-8', 0, '거', '고', '줄에 매달려 앞뒤로 흔들흔들 타요.'],
      ['트랙터', 's/ride-8', 0, '터', '토', '밭을 갈 때 쓰는 차예요.'],
      ['블록', 's/toy-1', 0, '벌', '볼', '쌓아서 집도 만들고 성도 만들어요.'],
      ['스쿠터', 's/vroom-13', 0, '서', '소', '작은 바퀴가 달린 가벼운 탈것이에요.'],
      ['흔들목마', 's/toy-18', 0, '한', '혼', '앉아서 앞뒤로 흔드는 말이에요.'],
      ['아이스크림', 's/snack-8', 2, '서', '소', '차갑고 달콤하고 금방 녹아요.'],
    ]],
    ['이', 'ㅣ', [
      ['기린', 's/animal-10', 0, '가', '고', '목이 아주 길어 높은 잎을 먹어요.'],
      ['시소', 's/toy-9', 0, '사', '소', '둘이 마주 앉아 오르락내리락해요.'],
      ['키위', 's/snack-7', 0, '카', '코', '껍질은 갈색, 속은 초록색인 과일이에요.'],
      ['잠자리', 's/bug-2', 2, '라', '로', '날개가 네 장이고 가을 하늘을 날아요.'],
      ['미끄럼틀', 's/toy-7', 0, '마', '모', '계단으로 올라가 쭉 내려와요.'],
      ['비눗방울', 's/toy-6', 0, '바', '보', '후 불면 동글동글 떠올라요.'],
    ]],
    ['애', 'ㅐ', [
      ['개미', 's/bug-3', 0, '가', '기', '줄을 지어 먹이를 날라요.'],
      ['매미', 's/bug-6', 0, '마', '미', '여름에 나무에서 맴맴 울어요.'],
      ['해바라기', 's/nature-11', 0, '하', '호', '키가 크고 노란 꽃이에요.'],
      ['앵무새', 's/bug-15', 0, '앙', '잉', '사람 말을 따라 하는 새예요.'],
      ['애벌레', 's/bug-9', 0, '아', '이', '자라면 나비가 되기도 해요.'],
      ['팽이', 's/toy-2', 0, '팡', '핑', '빙글빙글 돌리며 놀아요.'],
    ]],
    ['에', 'ㅔ', [
      ['메뚜기', 's/bug-7', 0, '머', '무', '풀밭에서 폴짝폴짝 뛰어요.'],
      ['제비', 's/bug-17', 0, '저', '주', '봄에 찾아와 처마 밑에 집을 지어요.'],
      ['헬리콥터', 's/ride-15', 0, '할', '훌', '날개를 빙빙 돌려 날아올라요.'],
      ['레미콘', 's/vroom-11', 0, '러', '로', '큰 통을 돌리며 콘크리트를 날라요.'],
      ['벤치', 's/town-6', 0, '반', '분', '공원에서 앉아 쉬는 긴 의자예요.'],
      ['제기', 's/toy-12', 0, '자', '조', '발로 톡톡 차며 놀아요.'],
    ]],
    ['요', 'ㅑ, ㅕ, ㅛ, ㅠ', [
      ['요요', 's/toy-3', 0, '여', '유', '줄에 매달아 위아래로 움직여요.'],
      ['유령', 's/tale-8', 0, '요', '야', '하얀 천을 쓴 것처럼 생겼어요.'],
      ['유람선', 's/vroom-2', 0, '여', '요', '배를 타고 구경을 다녀요.'],
      ['유니콘', 's/animal-19', 0, '야', '여', '이마에 뿔이 하나 달린 말이에요.'],
      ['열기구', 's/ride-17', 0, '얄', '욜', '뜨거운 공기로 하늘에 떠올라요.'],
      ['양탄자', 's/tale-15', 0, '영', '용', '바닥에 까는 두툼한 천이에요.'],
    ]],
    ['와', 'ㅘ, ㅚ, ㅝ, ㅟ', [
      ['박쥐', 's/bug-19', 1, '주', '지', '낮에는 거꾸로 매달려 자요.'],
      ['외계인', 's/tale-10', 0, '오', '이', '다른 별에서 온 친구예요.'],
      ['화산', 's/nature-17', 0, '하', '호', '뜨거운 용암이 솟아 나오는 산이에요.'],
      ['황금알', 's/tale-16', 0, '항', '홍', '노랗게 반짝이는 알이에요.'],
      ['원숭이', 's/animal-12', 0, '온', '안', '나무를 잘 타고 바나나를 좋아해요.'],
      ['관람차', 's/town-17', 0, '간', '곤', '높이 올라가 멀리 구경해요.'],
    ]],
    ['까', 'ㄲ, ㄸ', [
      ['딸기', 's/snack-0', 0, '달', '탈', '빨갛고 작은 씨가 콕콕 박혀 있어요.'],
      ['딱지', 's/toy-17', 0, '닥', '탁', '바닥에 놓고 쳐서 뒤집어요.'],
      ['도깨비방망이', 's/tale-12', 1, '개', '캐', '뚝딱, 두드리면 무엇이든 나와요.'],
      ['벚꽃', 's/nature-10', 1, '곳', '콩', '봄에 피는 연분홍 꽃이에요.'],
      ['오뚝이', 's/toy-11', 1, '둑', '툭', '넘어져도 다시 벌떡 일어나요.'],
      ['꿀벌', 's/bug-0', 0, '굴', '쿨', '꽃을 찾아다니며 꿀을 모아요.'],
    ]],
    ['각', '받침 ㄱ', [
      ['악어', 's/sea-13', 0, '안', '알', '입이 크고 이빨이 뾰족뾰족해요.'],
      ['박물관', 's/town-11', 0, '반', '발', '옛날 물건을 모아 보여 주는 곳이에요.'],
      ['막대사탕', 's/snack-15', 0, '만', '말', '막대를 잡고 핥아 먹어요.'],
      ['복어', 's/sea-2', 0, '본', '볼', '놀라면 몸을 동그랗게 부풀려요.'],
      ['복숭아', 's/snack-5', 0, '본', '볼', '털이 보송보송한 여름 과일이에요.'],
      ['한옥', 's/town-0', 1, '온', '올', '기와를 얹은 우리나라 옛날 집이에요.'],
    ]],
    ['산', '받침 ㄴ', [
      ['온실', 's/town-10', 0, '옥', '올', '유리로 지어 안이 따뜻해요. 꽃을 키워요.'],
      ['눈송이', 's/nature-6', 0, '눌', '눅', '겨울 하늘에서 하나씩 내려와요.'],
      ['돛단배', 's/ride-13', 1, '달', '닥', '천에 바람을 받아 나아가는 배예요.'],
      ['포클레인', 's/vroom-8', 3, '일', '익', '큰 삽으로 흙을 푹 떠요.'],
      ['트램펄린', 's/toy-19', 3, '릴', '릭', '올라가서 통통 뛰며 놀아요.'],
      ['반딧불이', 's/bug-8', 0, '발', '박', '밤에 꽁무니에서 빛이 나요.'],
    ]],
    ['달', '받침 ㄹ', [
      ['물범', 's/sea-11', 0, '문', '묵', '물가에 살고 몸이 통통하고 매끈해요.'],
      ['올챙이', 's/bug-11', 0, '온', '옥', '자라면 개구리가 돼요.'],
      ['줄넘기', 's/toy-10', 0, '준', '죽', '줄을 돌리며 폴짝폴짝 뛰어요.'],
      ['놀이터', 's/town-18', 0, '논', '녹', '미끄럼틀과 그네가 있는 곳이에요.'],
      ['열대어', 's/sea-1', 0, '연', '역', '따뜻한 바다에 사는 알록달록한 물고기예요.'],
      ['네잎클로버', 's/nature-13', 2, '큰', '큭', '잎이 네 장이에요. 찾으면 행운이 온대요.'],
    ]],
    ['밤', '받침 ㅁ, ㅂ', [
      ['곰인형', 's/toy-0', 0, '공', '골', '폭신해서 꼭 안고 자요.'],
      ['참새', 's/bug-12', 0, '창', '찰', '짹짹 우는 작은 갈색 새예요.'],
      ['잠수함', 's/vroom-3', 0, '장', '잘', '바닷속을 다니는 배예요.'],
      ['사슴벌레', 's/bug-4', 1, '승', '슬', '큰 집게 턱이 사슴뿔을 닮았어요.'],
      ['컵케이크', 's/snack-11', 0, '컥', '컨', '작은 컵에 구운 케이크예요.'],
      ['햄스터', 's/animal-17', 0, '행', '핸', '볼에 먹이를 가득 담아요.'],
    ]],
    ['공', '받침 ㅇ', [
      ['공항', 's/town-14', 0, '곤', '골', '비행기가 뜨고 내리는 곳이에요.'],
      ['장수풍뎅이', 's/bug-5', 0, '잔', '잘', '머리에 긴 뿔이 난 힘센 곤충이에요.'],
      ['청소차', 's/vroom-9', 0, '천', '철', '길을 깨끗하게 치우는 차예요.'],
      ['풍차', 's/town-1', 0, '푼', '풀', '바람이 불면 큰 날개가 돌아요.'],
      ['경찰차', 's/ride-7', 0, '견', '결', '삐뽀삐뽀, 경찰이 타요.'],
      ['등대', 's/town-4', 0, '든', '들', '밤바다에서 배에 빛을 비춰 줘요.'],
    ]],
  // 2학년: [오늘의 글자, 주제, [사진, 빈칸 앞, 바른 말, 빈칸 뒤, 틀린 말, 틀린 말]]
  ], 2: [
    ['먹', '받침 ㄱ', [
      ['k/appleslice', '사과를', '깎아', '먹어요.', '깍아', '까까'],
      ['shoes', '구두 끈을', '묶어요', '.', '묵어요', '무꺼요'],
      ['k/berrygone', '딸기를 다', '먹었어요', '.', '머것어요', '먹엇어요'],
      ['k/chicksmall', '병아리가 아직', '작아요', '.', '자가요', '작가요'],
      ['f/strawberry', '딸기가 빨갛게', '익었어요', '.', '이겄어요', '익엇어요'],
      ['grape', '포도알이', '굵어요', '.', '굴거요', '국어요'],
    ]],
    ['담', '받침 ㅁ', [
      ['strawberry', '그릇에 딸기를', '담았어요', '.', '다맜어요', '담앗어요'],
      ['k/catdoor', '고양이가 문 뒤에', '숨었어요', '.', '숨엇어요', '수멌어요'],
      ['k/planttree', '나무를', '심었어요', '.', '시멌어요', '심엇어요'],
      ['k/fallkid', '자전거를 타다', '넘어졌어요', '.', '넘어젔어요', '너머졌어요'],
      ['key', '열쇠로 문을', '잠가요', '.', '잠궈요', '잠거요'],
      ['scissors', '가위는', '조심해서', '써요.', '조심헤서', '조심애서'],
    ]],
    ['좋', '받침 ㅎ', [
      ['lemon', '레몬 향기가', '좋아요', '.', '조아요', '좋와요'],
      ['k/grapevine', '포도가', '많이', '열렸어요.', '마니', '만이'],
      ['k/lemontea', '레몬차를 따뜻하게', '끓여요', '.', '끌여요', '끓려요'],
      ['k/traincatch', '기차를', '놓치지', '않았어요.', '놋치지', '노치지'],
      ['k/catwater', '고양이는 물을 좋아하지', '않아요', '.', '안아요', '않하요'],
      ['k/scissorcup', '가위를 제자리에', '넣었어요', '.', '너었어요', '넣엇어요'],
    ]],
    ['잡', '받침 ㅂ', [
      ['k/berryeat', '딸기를 꼭꼭', '씹어요', '.', '씨버요', '씹워요'],
      ['k/grapeeat', '포도알을', '집어', '먹어요.', '지버', '집워'],
      ['k/appleeat', '사과를 두 손으로', '잡아요', '.', '자바요', '잡바요'],
      ['cat', '고양이가 눈을', '밟아요', '.', '발바요', '밥아요'],
      ['k/grapegone', '포도가 다', '없어졌어요', '.', '업서졌어요', '없서졌어요'],
      ['k/lemonpeel', '레몬 껍질이', '얇아요', '.', '얄바요', '얇바요'],
    ]],
    ['씻', '받침 ㅅ', [
      ['k/grapewash', '포도를', '씻어', '먹어요.', '씼어', '씨서'],
      ['apple', '사과가 참', '맛있어요', '.', '마싯어요', '맛잇어요'],
      ['k/shoesoff', '구두를', '벗고', '들어가요.', '벋고', '벗꼬'],
      ['k/leaves', '가을 바람에', '나뭇잎이', '떨어져요.', '나문잎이', '나뭍잎이'],
      ['k/shoerepair', '구두를', '깨끗이', '닦아요.', '깨끗히', '깨끄시'],
      ['k/applepeel', '사과 껍질을', '벗겨요', '.', '벋겨요', '벗껴요'],
    ]],
    ['찾', '받침 ㅈ, ㅊ', [
      ['k/keyfound', '열쇠를', '찾았어요', '.', '차잤어요', '찾앗어요'],
      ['k/chickhen', '병아리가 어미 닭을', '쫓아가요', '.', '쪼차가요', '쫒아가요'],
      ['k/shoefit', '구두가 발에 꼭', '맞아요', '.', '마자요', '맏아요'],
      ['k/catnap', '고양이가', '낮잠을', '자요.', '낫잠을', '낮짬을'],
      ['k/keydoor', '열쇠를', '꽂아', '돌려요.', '꼽아', '꼬자'],
      ['k/trainlate', '기차가', '늦게', '왔어요.', '늗게', '늦개'],
    ]],
    ['높', '받침 ㅌ, ㅍ', [
      ['tree', '나무가 아주', '높아요', '.', '노파요', '놉아요'],
      ['k/gluepaper', '오린 종이를 풀로', '붙여요', '.', '부쳐요', '붇여요'],
      ['k/bikewish', '자전거를 타고', '싶어요', '.', '십어요', '시퍼요'],
      ['k/berryplant', '딸기는', '잎이', '초록색이에요.', '입이', '이피'],
      ['bicycle', '자전거가 돌담', '옆에', '있어요.', '엽에', '여페'],
      ['k/trees2', '나무가 모이면', '숲이', '돼요.', '숩이', '수피'],
    ]],
    ['열', '받침 ㄹ', [
      ['k/keybox', '열쇠로 상자를', '열었어요', '.', '여렀어요', '열엇어요'],
      ['k/windy', '나뭇잎이 바람에', '떨어져요', '.', '떠러져요', '떨어저요'],
      ['k/cattail', '고양이가 꼬리를', '흔들어요', '.', '흔드러요', '흔들러요'],
      ['k/bikepush', '자전거를', '끌고', '가요.', '끓고', '끌꼬'],
      ['k/scissorpaper', '가위로 종이를', '잘라요', '.', '짤라요', '잘나요'],
      ['f/chick', '병아리가 작은 발로', '걸어요', '.', '거러요', '걷어요'],
    ]],
    ['있', '받침 ㅆ', [
      ['chick', '병아리가 짚 위에', '있어요', '.', '잇어요', '이써요'],
      ['k/lemonhalf', '레몬을 반으로', '나눴어요', '.', '나눳어요', '나누었서요'],
      ['k/traintunnel', '기차가 터널을', '지나갔어요', '.', '지나갓어요', '지나가써요'],
      ['k/keydrawer', '열쇠를 서랍에', '두었어요', '.', '두엇어요', '두워써요'],
      ['k/trainoff', '기차에서', '내렸어요', '.', '내렷어요', '네렸어요'],
      ['k/treegather', '나무 아래에', '모였어요', '.', '모엿어요', '모여써요'],
    ]],
    ['앉', '받침 ㄴ, ㄵ', [
      ['k/trainseat', '기차에', '앉아서', '가요.', '안자서', '앉자서'],
      ['k/shoeon', '구두를 발에', '신어요', '.', '시너요', '신워요'],
      ['k/treeshade', '나무 그늘에', '앉아요', '.', '안자요', '앉자요'],
      ['k/chickhand', '병아리를 살며시', '만졌어요', '.', '만젔어요', '만져써요'],
      ['k/grapeplate', '포도를 접시에', '얹어요', '.', '언저요', '얺어요'],
      ['k/chickhug', '병아리를 살포시', '안아요', '.', '않아요', '아나요'],
    ]],
    ['셔', '모음 ㅓ, ㅕ, ㅝ', [
      ['k/chickwater', '병아리가 물을', '마셔요', '.', '마서요', '마쎠요'],
      ['k/lemonsour', '레몬은 맛이', '시어요', '.', '시여요', '싀어요'],
      ['k/appleshare', '사과를 동생과', '나누어', '먹어요.', '나누워', '나눠어'],
      ['k/scissorteach', '가위질을', '가르쳐', '주세요.', '가르켜', '가리쳐'],
      ['f/cat', '고양이 털은', '부드러워요', '.', '부드러와요', '부드러어요'],
      ['k/bikewheel', '자전거 바퀴가', '굴러가요', '.', '굴어가요', '굴러까요'],
    ]],
    ['샀', '받침 ㅆ', [
      ['k/applepick', '사과 하나를', '골랐어요', '.', '골랏어요', '골라써요'],
      ['train', '기차가 역에', '섰어요', '.', '섯어요', '서써요'],
      ['k/newbike', '새 자전거를', '샀어요', '.', '삿어요', '사써요'],
      ['k/catsleep', '고양이가 쿨쿨', '잤어요', '.', '잣어요', '자써요'],
      ['k/shoemud', '구두에 흙이', '묻었어요', '.', '뭇었어요', '무덨어요'],
      ['k/treesmallbig', '나무가 쑥쑥', '자랐어요', '.', '자랏어요', '자라써요'],
    ]],
    ['복', '받침 ㄱ, ㄲ', [
      ['s/animal-12', '원숭이가 나뭇가지를', '꺾었어요', '.', '꺽었어요', '꺼껐어요'],
      ['s/snack-8', '아이스크림에 딸기를', '섞어요', '.', '석어요', '서꺼요'],
      ['toothbrush', '칫솔로 이를', '닦아요', '.', '닥아요', '다까요'],
      ['k/carrotpan', '당근을 잘게 썰어', '볶아요', '.', '복아요', '보까요'],
      ['s/ride-2', '길이 자동차로 꽉', '막혔어요', '.', '마켰어요', '막켰어요'],
      ['s/snack-19', '친구의 생일을', '축하해요', '.', '추카해요', '축카해요'],
    ]],
    ['돋', '받침 ㄷ', [
      ['k/sunrisehill', '동쪽에서 해가', '돋아요', '.', '도다요', '돗아요'],
      ['k/letter', '편지를 잘', '받았어요', '.', '바닸어요', '밧았어요'],
      ['k/shoebig', '구두가 커서', '걷기가', '힘들어요.', '걷끼가', '것기가'],
      ['s/bug-9', '애벌레가 잎을', '뜯어', '먹어요.', '뜨더', '뜻어'],
      ['s/tale-3', '보물 상자를 꼭', '닫아요', '.', '다다요', '닷아요'],
      ['s/animal-0', '강아지는 나를', '믿어요', '.', '미더요', '밋어요'],
    ]],
    ['살', '받침 ㄹ', [
      ['balloon', '풍선이 하늘로', '날아가요', '.', '나라가요', '날라가요'],
      ['s/toy-7', '미끄럼틀에서', '놀았어요', '.', '노랐어요', '놀앗어요'],
      ['s/sea-9', '고래는 바다에', '살아요', '.', '사라요', '쌀아요'],
      ['firetruck', '소방차가 빨리', '달려가요', '.', '달여가요', '달러가요'],
      ['k/frogjump', '개구리가 연못으로', '뛰어들어요', '.', '뛰어드러요', '뛰여들어요'],
      ['s/bug-19', '박쥐가 거꾸로', '매달려', '있어요.', '매달여', '메달려'],
    ]],
    ['품', '받침 ㅁ, ㄻ', [
      ['s/animal-3', '곰이 아기 곰을', '품에', '안아요.', '푸메', '풍에'],
      ['eggplant', '가지를 푹', '삶아요', '.', '살마요', '삼아요'],
      ['k/milkleft', '우유를 조금', '남겼어요', '.', '남겻어요', '남꼈어요'],
      ['k/plantwindow', '화분을 창가로', '옮겨요', '.', '옴겨요', '옮껴요'],
      ['s/animal-4', '병아리는 엄마를', '닮았어요', '.', '달맜어요', '닮앗어요'],
      ['s/bug-14', '부엉이는 밤에 눈을', '감지', '않아요.', '깜지', '감찌'],
    ]],
    ['접', '받침 ㅂ, ㅄ', [
      ['s/bug-10', '달팽이는 집을', '업고', '다녀요.', '엎고', '업꼬'],
      ['k/letterfold', '편지를 반으로', '접어요', '.', '저버요', '젚어요'],
      ['s/animal-17', '햄스터 집에 먹이가', '없어요', '.', '업서요', '없서요'],
      ['s/town-2', '이글루 밖은 아주', '추워요', '.', '추어요', '춥어요'],
      ['ramen', '라면 국물이', '뜨거워요', '.', '뜨거어요', '뜨겁어요'],
      ['hat', '가게에서 모자의', '값을', '물었어요.', '갑을', '갑쓸'],
    ]],
    ['빗', '받침 ㅅ', [
      ['s/toy-6', '비눗방울이 하늘로', '솟아요', '.', '소사요', '솓아요'],
      ['k/milkpour', '컵에 우유를', '부었어요', '.', '붓었어요', '부엇어요'],
      ['s/town-0', '할아버지가 한옥을', '지었어요', '.', '짓었어요', '지엇어요'],
      ['s/sea-10', '돌고래와 고래는 모습이', '비슷해요', '.', '비스태요', '비슫해요'],
      ['scarf', '목도리를 두르니', '따뜻해요', '.', '따뜨태요', '따뜯해요'],
      ['s/animal-7', '판다를 보고 모두', '웃어요', '.', '우서요', '웄어요'],
    ]],
    ['빛', '받침 ㅈ, ㅊ', [
      ['k/wetkid', '비가 와서 옷이', '젖었어요', '.', '저젔어요', '젓었어요'],
      ['s/nature-10', '봄이 오면', '벚꽃이', '피어요.', '벗꽃이', '벋꽃이'],
      ['s/nature-2', '밤하늘에 별이', '빛나요', '.', '빗나요', '빈나요'],
      ['bag', '학교에 갈 때 가방을', '잊지', '말아요.', '잇지', '이찌'],
      ['k/dew', '튤립 잎에 이슬이', '맺혔어요', '.', '매쳤어요', '맺였어요'],
      ['dice', '주사위 점은 모두', '몇', '개일까요?', '몃', '멷'],
    ]],
    ['밭', '받침 ㅌ, ㅍ', [
      ['carrot', '당근이', '밭에서', '자라요.', '받에서', '바테서'],
      ['k/deepwater', '고래가 사는 바다는', '깊어요', '.', '기퍼요', '깁어요'],
      ['s/animal-1', '고양이에게 담요를', '덮어요', '.', '더퍼요', '덥어요'],
      ['s/nature-4', '구름이 솜사탕', '같아요', '.', '가타요', '갇아요'],
      ['k/turtlegoal', '거북이는', '끝까지', '걸었어요.', '끗까지', '끈까지'],
      ['s/town-12', '기차역', '앞에', '친구가 있어요.', '아페', '압에'],
    ]],
    ['놓', '받침 ㅎ, ㄶ, ㅀ', [
      ['s/toy-1', '블록을 높이', '쌓아요', '.', '싸아요', '쌓하요'],
      ['k/bagdesk', '가방을 책상 옆에', '놓아요', '.', '노아요', '놓하요'],
      ['k/manystars', '하늘에 별이', '많아요', '.', '만아요', '마나요'],
      ['s/animal-2', '토끼는 털이', '하얗고', '귀가 길어요.', '하야코', '하얏고'],
      ['k/dogbath', '강아지는 목욕이', '싫어요', '.', '시러요', '실어요'],
      ['k/scissorthread', '가위로 실을', '끊었어요', '.', '끈었어요', '끄넜어요'],
    ]],
    ['맑', '받침 ㄺ, ㄼ', [
      ['s/tale-11', '마법책을 큰 소리로', '읽었어요', '.', '일겄어요', '잃었어요'],
      ['s/nature-0', '비가 그치고 날씨가', '맑아요', '.', '말가요', '막아요'],
      ['s/nature-1', '밤하늘에 달이 아주', '밝아요', '.', '발가요', '박아요'],
      ['k/soilbag', '화분에', '흙을', '담아요.', '흑을', '흘글'],
      ['s/town-14', '공항은 아주', '넓어요', '.', '널버요', '넙어요'],
      ['s/sea-5', '문어 다리는 모두', '여덟', '개예요.', '여덜', '여덥'],
    ]],
    ['쌀', 'ㄲ, ㄸ, ㅃ, ㅆ, ㅉ', [
      ['k/rabbithop', '토끼가', '깡충깡충', '뛰어요.', '깡총깡총', '깡충강충'],
      ['s/bug-15', '앵무새가 내', '어깨에', '앉아요.', '어게에', '억개에'],
      ['s/toy-0', '곰인형을 받아서', '기뻐요', '.', '기버요', '깃버요'],
      ['s/nature-11', '해바라기', '씨앗을', '심어요.', '시앗을', '씨앋을'],
      ['s/nature-9', '바닷물에는 소금이 있어서', '짜요', '.', '자요', '짜오'],
      ['s/animal-13', '여우는', '꼬리가', '길어요.', '고리가', '코리가'],
    ]],
    ['개', 'ㅐ와 ㅔ', [
      ['s/sea-3', '게가', '집게를', '벌려요.', '집개를', '집계를'],
      ['s/nature-3', '무지개는 일곱 가지', '색이에요', '.', '섹이에요', '쌕이에요'],
      ['k/flowersmell', '꽃에서 좋은', '냄새가', '나요.', '넴새가', '냄세가'],
      ['k/toschool', '가방을', '메고', '학교에 가요.', '매고', '메꼬'],
      ['s/toy-18', '흔들목마를 타면', '재미있어요', '.', '제미있어요', '재미잇어요'],
      ['soap', '비누로', '세수를', '해요.', '새수를', '세쑤를'],
    ]],
    ['왜', 'ㅙ, ㅚ, ㅞ', [
      ['s/animal-11', '아기', '돼지가', '꿀꿀 울어요.', '되지가', '대지가'],
      ['s/ride-4', '택시가', '왼쪽으로', '돌았어요.', '왠쪽으로', '웬쪽으로'],
      ['s/tale-2', '마법사가 주문을', '외워요', '.', '왜워요', '웨워요'],
      ['umbrella', '비가 와도 우산이 있어서', '괜찮아요', '.', '괸찮아요', '괜찬아요'],
      ['k/keylost', '잃어버린', '열쇠를', '찾아요.', '열쐐를', '열세를'],
      ['robot', '내가 만든 로봇이', '최고예요', '.', '채고예요', '최고에요'],
    ]],
    ['의', 'ㅢ', [
      ['s/town-6', '긴', '의자에', '앉아요.', '이자에', '으자에'],
      ['s/animal-15', '호랑이는', '무늬가', '멋져요.', '무니가', '무느가'],
      ['s/vroom-1', '강에 배를', '띄워요', '.', '띠워요', '뜨워요'],
      ['s/nature-7', '번개가 칠 때는', '주의해요', '.', '주이해요', '주으해요'],
      ['milk', '우유는', '흰색이에요', '.', '힌색이에요', '흔색이에요'],
      ['k/vet2', '아픈 토끼를', '의사', '선생님이 보셨어요.', '이사', '으사'],
    ]],
    ['같', '소리가 바뀌는 말', [
      ['s/toy-9', '친구와', '같이', '시소를 타요.', '가치', '갇이'],
      ['k/seasunset', '새해 첫날', '해돋이를', '보았어요.', '해도지를', '해돗이를'],
      ['letter', '우표를', '붙이고', '편지를 보내요.', '부치고', '붇이고'],
      ['s/tale-0', '성문이 쾅', '닫혔어요', '.', '다쳤어요', '닫였어요'],
      ['k/carrotfield', '당근', '밭이', '아주 커요.', '바치', '받이'],
      ['s/ride-10', '긴 기차의', '끝이', '안 보여요.', '끄치', '끗이'],
    ]],
    ['꽃', '소리가 이어지는 말', [
      ['s/nature-12', '예쁜', '꽃이', '피었어요.', '꼬치', '꼿이'],
      ['pants', '옷장에', '옷을', '걸어요.', '오슬', '옫을'],
      ['teapot', '주전자가', '부엌에', '있어요.', '부어케', '부억에'],
      ['ball', '공을 차다', '무릎이', '까졌어요.', '무르피', '무릅이'],
      ['k/snailin', '달팽이가', '집에', '쏙 들어가요.', '지베', '짚에'],
      ['s/nature-16', '나무 아래에', '낙엽이', '쌓여요.', '나겹이', '낙옆이'],
    ]],
    ['콩', '흉내 내는 말', [
      ['f/star', '별이', '반짝반짝', '빛나요.', '반짜반짜', '반짝빤짝'],
      ['s/sea-7', '거북이가', '엉금엉금', '기어가요.', '엄금엄금', '엉굼엉굼'],
      ['s/animal-9', '펭귄이', '뒤뚱뒤뚱', '걸어요.', '디뚱디뚱', '뒤둥뒤둥'],
      ['butterfly', '나비가', '팔랑팔랑', '날아요.', '팔낭팔낭', '팔랑파랑'],
      ['s/animal-6', '사자가', '쿨쿨', '자요.', '쿨쿠', '쿠쿨'],
      ['s/animal-8', '개구리가', '폴짝폴짝', '뛰어요.', '폴짜폴짜', '폴짝폴작'],
    ]],
    ['빨', '꾸며 주는 말', [
      ['s/snack-4', '체리가', '빨갛게', '익었어요.', '빨가케', '빨갓게'],
      ['k/whalebig', '바다에', '커다란', '고래가 있어요.', '커다난', '크다란'],
      ['s/ride-5', '소방차에 길을', '얼른', '비켜 줘요.', '얼런', '어른'],
      ['k/snailslow', '달팽이가', '천천히', '기어가요.', '천천이', '천처니'],
      ['s/town-11', '박물관에서는', '조용히', '걸어요.', '조용이', '조용희'],
      ['k/butterflysit', '나비가 꽃에', '가볍게', '앉아요.', '가볍개', '가벼께'],
    ]],
  ], 3: window.MORE.korean.map(([word, about, ask, means, rows]) => [word, about, rows, ask, means]), ...window.MORE.high };
  const WORDS = TOPICS[1].flatMap(([, , rows]) => rows.map(([word, img, gap, a, b, hint]) => ({ word, img: wordArt(img), alt: '', drawing: true, gap, wrong: [a, b], hint })));
  const LINES = TOPICS[2].flatMap(([, , rows]) => rows.map(([img, pre, right, post, ...wrong]) => ({ img: wordArt(img), get alt() { return ALT[img] ?? (artName(img) || '문장에 어울리는 그림'); }, drawing: true, pre: `${pre} `, right, post: post === '.' ? '.' : ` ${post}`, wrong, full: `${pre} ${right}${post === '.' ? '.' : ' ' + post}` })));
  // 3학년부터는 빈칸에 알맞은 말을 고르는 문장입니다
  const TERMS = Object.fromEntries([3, 4, 5, 6].map((g) => [g, TOPICS[g].flatMap(([, , rows, ask]) => rows.map(([pre, right, post, ...wrong]) => ({ pre, right, post, wrong, ask, full: `${pre}${right}${post}` }))).map((q, i) => { const { pic, late } = window.LOOK.terms[g][i]; return { ...q, img: window.LOOK.src(pic), alt: window.LOOK.alt(pic), drawing: true, late }; })]));
  const SUBJECTS = Object.fromEntries(Object.entries(window.MORE.subjects).map(([g, all]) => [g, all.map(([id, name, rows]) => ({ id, name, rows }))]));
  const GRADES = [1, 2, 3, 4, 5, 6];
  const isEnglish = (id) => id.startsWith('english');
  const gradeOf = (v) => (GRADES.includes(v) ? v : 1);

  const canSpeak = 'speechSynthesis' in window;
  const speakOut = (text, lang, then) => {
    if (!canSpeak) { then?.(); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
    // 한국어를 느리게 늘리면 ‘토끼’의 ㄲ 같은 짧은 소리가 뭉개집니다
    u.rate = lang === 'en' ? 0.8 : 0.95;
    // 한국어 목소리가 여럿이면 자연스러운 것부터. 인터넷이 끊기면 기기 안의 목소리만 씁니다
    const nice = (x) => (/natural|online|premium|enhanced|google/i.test(x.name) ? 1 : 0);
    const v = speechSynthesis.getVoices().filter((x) => x.lang.replace('_', '-').startsWith(lang) && (navigator.onLine || x.localService)).sort((a, b) => nice(b) - nice(a))[0];
    if (v) u.voice = v;
    if (then) { u.onend = then; u.onerror = then; }
    speechSynthesis.speak(u);
  };
  // 영어와 아이가 쓴 글은 휴대폰 목소리로, 나머지는 녹음한 목소리(talk)로 읽습니다
  const say = (text, lang = 'ko') => { hush(); speakOut(text, lang); };
  if (canSpeak) speechSynthesis.getVoices();
  // 누르지 않아도 저절로 나오는 말은 어른 설정에서 끌 수 있습니다
  const chat = (...all) => { if (soundOn() || hears()) talk(all); };
  // 학습관에서 ‘문제 듣기’를 한 번 누르면, 끌 때까지 다음 문제와 다른 과목도 저절로 읽습니다
  let listening = false;
  const HEARD = { word: '#word-choices', math: '#numbers', more: '#more-choices', again: '#again-choices', trace: '#trace-box' };
  const READ = {};
  let dictOn = false;
  const hears = () => { const { tab } = document.documentElement.dataset; return tab === 'dictation' ? dictOn || listening : listening && tab in HEARD; };
  const setListen = (on) => {
    listening = on;
    Object.keys(HEARD).forEach((x) => { $(`#${x}-say`).textContent = on ? '다시 듣기' : '문제 듣기'; $(`#${x}-off`).hidden = !on; });
  };
  const autoRead = (x) => { if (listening && READ[x] && document.documentElement.dataset.tab === x && !$(`${HEARD[x]} .is-right`)) READ[x](); };

  // 아이마다 따로 두는 기록. 첫째 아이는 예전부터 쓰던 이름 그대로, 다른 아이는 앞에 번호를 붙여 저장합니다
  const MINE = ['words', 'lines', 'terms', 'ready', 'readyAt', 'habits', 'habitDays', 'daily', 'stamps', 'grade', 'gradeAt', 'made', 'earned', 'stuck', 'bonus', 'shown', 'robotDay', 'plan', 'planAt', 'gift', 'giftAt', 'cheer', 'cheerAt', 'asked', 'name', 'nameAt', 'events', 'eventsGone', 'pre', 'preDates', 'preDatesAt', 'missed', 'log', 'leaves', 'sums', 'think', 'pen', 'pens', 'one', 'ones', 'newYear', 'level', 'levelAt', 'hanjaLv', 'hanjaLvAt', 'hanjaNow', 'hanja', 'isle'];
  const place = (k, id) => (id === 'first' || !MINE.includes(k) ? k : `${id}:${k}`);
  const store = {
    get(k, d, id = kid) { try { return JSON.parse(localStorage.getItem(place(k, id))) ?? d; } catch { return d; } },
    drop(id) { try { MINE.forEach((k) => localStorage.removeItem(place(k, id))); } catch { /* 저장이 막힌 브라우저 */ } },
    set(k, v, id = kid) { try { localStorage.setItem(place(k, id), JSON.stringify(v)); return true; } catch { return false; /* 저장이 막힌 브라우저에서도 놀이는 계속됩니다 */ } },
  };
  /* 아이들: 그림 하나와, 적고 싶으면 이름. 기기를 연결하면 이름도 함께 씁니다 */
  const MAX_KIDS = 6;
  const newId = () => [...crypto.getRandomValues(new Uint8Array(4))].map((n) => n.toString(16).padStart(2, '0')).join('');
  let kid = 'first';
  const readKids = () => { const v = store.get('kids', []); return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && isPic(x.pic)) : []; };
  let kids = readKids();
  if (!kids.length) kids = [{ id: 'first', pic: 'apple', at: 0 }];
  kid = kids.some((x) => x.id === store.get('kid', '')) ? store.get('kid', '') : kids[0].id;
  const calledBy = (id) => { const v = store.get('name', '', id); return typeof v === 'string' ? v.trim().slice(0, 10) : ''; };
  const nameOf = (x) => calledBy(x.id) || FACES[faceOf(x.pic)];
  const me = () => kids.find((x) => x.id === kid);
  const saveKids = () => { store.set('kids', kids); store.set('kid', kid); };

  const shuffle = (a) => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  // 받침이 있으면 앞의 조사, 없으면 뒤의 조사
  const josa = (w, a, b) => w + (/[가-힣]$/.test(w) && (w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b);

  let grade = gradeOf(store.get('grade', 1));

  /* 문제 화면의 공통 부분: 위쪽 막대와 답을 고른 뒤의 말 */
  const playBar = (id, n, of) => $(`#${id}-bar`).replaceChildren(...Array.from({ length: of }, (_, i) => make('i', i < n ? 'is-in' : i === n ? 'is-now' : '', '')));
  // 다 하면 붙는 참 도장. 이미 붙은 것은 떼고 다시 붙입니다
  const putSeal = (box, on, look = 'room__seal') => {
    [...box.children].filter((x) => x.classList.contains('week__seal')).forEach((x) => x.remove());
    if (!on) return;
    const seal = make('span', `week__seal ${look}`, '참');
    seal.setAttribute('aria-hidden', 'true');
    box.append(seal);
  };
  const playNo = (id, n, of, unit = '문제') => { const e = $(`#${id}-turn`); e.textContent = n < of ? `${of}${unit} 중 ${n + 1}번째` : '오늘 것은 다 했어요'; putSeal(e, n >= of, 'seal--in'); };
  // kind는 맞으면 good, 틀리면 miss. 첫 마디를 크게 보여 줍니다
  const playMsg = (id, text, kind = '') => {
    const e = $(`#${id}-msg`);
    e.classList.toggle('is-good', kind === 'good');
    e.classList.toggle('is-miss', kind === 'miss');
    e.classList.toggle('is-tell', kind === 'tell');
    const [, head, rest] = (kind && /^(.+?[.!?]) (.+)$/.exec(text)) || [];
    e.replaceChildren(...(head ? [make('strong', '', head), ' ', written('span', '', rest)] : worded(text)));
    // 작은 화면에서는 다음 단추가 아래에 가려지지 않게 올려 줍니다
    if (kind) setTimeout(() => e.closest('.play').querySelector('.play__do').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }), 60);
  };
  const markMiss = (b) => { b.disabled = true; b.classList.add('is-no'); };

  /* 오늘의 문제: 낱말(문장) 6개와 셈 4개. 날짜가 바뀌면 다음 묶음으로 넘어갑니다 */
  const DAILY_WORDS = 6;
  const DAILY_SUMS = 4;
  const key = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const today = () => key(new Date());
  const two = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const dateOf = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(dateOf(s)) === s;
  const later = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return iso(d); };
  const bank = (g) => (g === 1 ? WORDS : g === 2 ? LINES : TERMS[g]);
  const DAILY_MORE = 3;
  const DAILY_DICT = 5;
  const subjectIds = GRADES.flatMap((g) => SUBJECTS[g].map((x) => x.id));
  // 받아쓰기와 글자 쓰기도 과목처럼 날마다 푼 자리를 남깁니다
  const moreIds = [...subjectIds, 'dictation', 'trace', 'hanja'];
  // 급수. 4.5는 준4급입니다. 아이가 고르지 않으면 3학년까지는 8급, 그 뒤로는 한 학년에 한 급수씩 올려 시작합니다
  const LEVELS = [['8', '8급'], ['7', '7급'], ['6', '6급'], ['5', '5급'], ['4.5', '준4급'], ['4', '4급']];
  const hanjaLv = () => { const v = store.get('hanjaLv', ''); return LEVELS.some(([x]) => x === v) ? v : LEVELS[Math.max(0, grade - 3)][0]; };
  const needOf = (id) => (id === 'dictation' ? DAILY_DICT : DAILY_MORE);
  const topicAt = (n) => TOPICS[grade][Math.floor(n / DAILY_WORDS)];
  const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  // 새로 넣은 문제부터 만나도록 차례를 며칠 밀어 둔 것입니다 (2026년 12월 30일에 새 문제의 첫날이 옵니다). 사회와 과학은 까닭을 묻는 문제를 섞은 차례가 2027년 1월 2일에 처음부터 시작합니다
  const AHEAD = { word1: 17, word2: 15, word3: 13, 'look-a': 18, 'look-b': 18, 'look-c': 18, ...Object.fromEntries(['social', 'science', 'social-d', 'social-e', 'social-f'].map((x) => [x, 4])), 'science-d': 22, 'science-e': 22, 'science-f': 22 };
  const firstIn = (id, n, per) => ((dayNo() + (AHEAD[id.replace('dict', 'word')] ?? 0)) * per) % n;
  const startOf = (g) => firstIn(`word${g}`, bank(g).length, DAILY_WORDS);
  const partOf = (x) => ({ words: Array.isArray(x?.words) ? x.words.filter((n) => n >= 0 && n < DAILY_WORDS) : [], sums: Math.min(Number(x?.sums) || 0, DAILY_SUMS) });
  // more는 과목마다 오늘 맞힌 문제의 자리입니다. 예전에 저장한 기록에는 없을 수 있습니다
  const fullDaily = (s) => ({
    day: s.day,
    ...Object.fromEntries(GRADES.map((g) => [g, partOf(s[g])])),
    more: Object.fromEntries(moreIds.map((id) => [id, Array.isArray(s.more?.[id]) ? s.more[id].filter((n) => n >= 0 && n < needOf(id)) : []])),
  });
  const readDaily = () => { const s = store.get('daily', {}) || {}; return fullDaily(s.day === today() ? s : { day: today() }); };
  let daily = readDaily();
  const list = (k) => { const v = store.get(k, []); return new Set(Array.isArray(v) ? v.filter((x) => (['stamps', 'habitDays'].includes(k) ? /^\d+-\d+-\d+$/.test(x) : x !== null)) : []); };
  const refill = (set, from) => { set.clear(); from.forEach((x) => set.add(x)); };
  const stamps = list('stamps');
  const wordsDone = () => daily[grade].words.length >= DAILY_WORDS;
  const sumsDone = () => daily[grade].sums >= DAILY_SUMS;
  const moreDone = (id) => daily.more[id].length >= needOf(id);
  const allDone = () => wordsDone() && sumsDone();
  const saveDaily = () => {
    store.set('daily', daily);
    changed();
    if (allDone() && !stamps.has(daily.day)) { stamps.add(daily.day); store.set('stamps', [...stamps]); }
    showDaily();
    showRewards(true);
  };
  const showDaily = () => {
    const { words, sums } = daily[grade];
    playBar('word', words.length, DAILY_WORDS);
    playBar('math', sums, DAILY_SUMS);
    const [to, label] = !wordsDone() ? ['#word', '국어 풀러 가기'] : !sumsDone() ? ['#math', '수학 풀러 가기'] : ['#stamp', '도장 보러 가기'];
    [['#word-go', wordsDone()], ['#math-go', sumsDone()], ['#stamp-go', !allDone()]].forEach(([id, on]) => {
      $(id).hidden = !on;
      $(id).href = to;
      $(id).textContent = label;
    });
    const got = stamps.has(daily.day);
    const who = kids.length > 1 || calledBy(kid) ? `${josa(nameOf(me()), '은', '는')} ` : '';
    $('#seal').hidden = !got;
    $('#stamp-msg').textContent = got ? '오늘 공부 끝! 도장과 별 3개를 받았어요.' : '다 풀면 도장과 별 3개를 받아요.';
    $('#stamp-left').hidden = got;
    $('#stamp-left').replaceChildren(...[['국어', words.length, DAILY_WORDS], ['수학', sums, DAILY_SUMS]].map(([name, n, of]) => {
      const li = make('li', '', '');
      const bar = make('span', 'room__bar', '');
      bar.setAttribute('aria-hidden', 'true');
      bar.append(...Array.from({ length: of }, (_, i) => make('i', i < n ? 'is-in' : '', '')));
      li.append(make('span', '', `${name} ${Math.min(n, of)}/${of}`), bar);
      return li;
    }));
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
    drawHub();
  };

  /* 틀린 문제와 날마다 푼 기록. 처음에 틀리면 다음 날, 맞히면 3일 뒤와 7일 뒤에 다시 냅니다 */
  const AGAIN_MAX = 6;
  const GAPS = [1, 3, 7];
  const dict = (k, id) => {
    const v = store.get(k, {}, id);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    // 틀린 문제는 [단계, 날짜, 때]가 아닌 것이 섞이면 버립니다
    return k === 'missed' ? Object.fromEntries(Object.entries(v).filter(([, m]) => Array.isArray(m))) : v;
  };
  const saveMissed = (k, box) => {
    const all = dict('missed');
    all[k] = [box, box < GAPS.length ? later(iso(new Date()), GAPS[box]) : '', Date.now()];
    store.set('missed', Object.fromEntries(Object.entries(all).sort((a, b) => b[1][2] - a[1][2]).slice(0, 300)));
  };
  const slips = {};
  /* 오늘 것을 다 풀고 더 풀 때: 오늘 나온 것, 곧 나올 것, ‘다시 풀기’에 나올 것을 빼고 푼 지 가장 오래된 문제를 냅니다.
     asked는 과목마다 문제를 마지막으로 푼 날입니다 */
  const askedOn = (id, i) => { const all = dict('asked'); all[id] = { ...all[id], [i]: dayNo() }; store.set('asked', all); };
  const extraOf = (id, n, per, prefix, now = -1, turn = null) => {
    // turn이 있으면 i는 차례이고 문제 번호는 turn[i]입니다
    const no = (i) => (turn ? turn[i] : i);
    const start = firstIn(id, n, per);
    const seen = dict('asked')[id] ?? {};
    const miss = dict('missed');
    const soon = per * (1 + Math.min(7, Math.floor(n / per / 3)));
    const far = (i) => (i - start + n) % n;
    const score = (i) => [seen[no(i)] === dayNo() ? 1 : 0, far(i) < soon || miss[`${prefix}${no(i)}`]?.[0] < GAPS.length ? 1 : 0, seen[no(i)] ?? 0, -Math.min(far(i), n - far(i)), i];
    return [...Array(n).keys()].filter((i) => far(i) >= per && i !== now).map(score)
      .sort((a, b) => { const k = a.findIndex((x, j) => x !== b[j]); return a[k] - b[k]; })[0][4];
  };
  const wrongOn = (id, k) => { if (slips[id] === k) return; slips[id] = k; saveMissed(k, 0); changed(); };
  const rightOn = (id, k) => {
    const log = dict('log');
    const day = (log[today()] ??= {});
    const [n, bad] = day[id] ?? [0, 0];
    day[id] = [n + 1, bad + (slips[id] === k ? 1 : 0)];
    // 다시 풀 때가 된 문제를 오늘의 문제에서 바로 맞혔으면 한 번 다시 푼 것으로 칩니다
    const m = dict('missed')[k];
    if (id !== 'again' && slips[id] !== k && m && m[0] < GAPS.length && m[1] <= iso(new Date())) saveMissed(k, m[0] + 1);
    slips[id] = '';
    store.set('log', Object.fromEntries(Object.entries(log).slice(-70)));
    changed();
  };
  const signOf = (op) => OPS[op][0];
  const SUM = /^([\d_/.]+)([-+×÷])([\d_/.]+)$/;
  // 나누어떨어지지 않으면 '3⋯2'처럼 몫과 나머지를 함께 답으로 씁니다
  /* 분수와 소수는 '3/5', '1_2/5'(1과 5분의 2), '0.7'처럼 글로 적어 두고, 계산은 [분자, 분모]로 합니다 */
  const FRAC = /((?:\d+_)?\d+\/\d+)/;
  const tok = (t) => (/^\d+$/.test(t) ? Number(t) : t);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const ratio = (x) => {
    const t = String(x);
    if (t.includes('/')) { const [n, d] = t.split('_').at(-1).split('/').map(Number); return [(t.includes('_') ? parseInt(t, 10) : 0) * d + n, d]; }
    const p = (t.split('.')[1] ?? '').length;
    return [Math.round(Number(t) * 10 ** p), 10 ** p];
  };
  const asFrac = (n, d, keep) => { const k = keep ? 1 : gcd(n, d); const [x, y] = [n / k, d / k]; const w = Math.floor(x / y); return x % y ? `${w ? `${w}_` : ''}${x % y}/${y}` : w; };
  const asDot = (v) => tok(String(Number(v.toFixed(4))));
  // 분모가 같은 분수의 더하기와 빼기는 4학년 셈이라 약분하지 않습니다
  const keeps = ({ a, b, op }) => '+-'.includes(op) && ratio(a)[1] === ratio(b)[1];
  const finer = (q) => {
    const [[n, d], [m, e]] = [ratio(q.a), ratio(q.b)];
    const [x, y] = q.op === '×' ? [n * m, d * e] : q.op === '÷' ? [n * e, d * m] : d === e ? [n + (q.op === '+' ? m : -m), d] : [n * e + (q.op === '+' ? m * d : -m * d), d * e];
    return FRAC.test(`${q.a} ${q.b}`) ? (x < 0 ? -1 : asFrac(x, y, keeps(q))) : asDot(x / y);
  };
  const work = ({ a, b, op }) => (typeof a === 'string' || typeof b === 'string' ? finer({ a, b, op }) : op === '+' ? a + b : op === '-' ? a - b : op === '×' ? a * b : a % b ? `${Math.floor(a / b)}⋯${a % b}` : a / b);
  const wa = (n) => ('013678'.includes(String(n).at(-1)) ? '과' : '와');
  const aloud = (n) => String(n).replace(/(?:(\d+)_)?(\d+)\/(\d+)/g, (_, w, x, y) => `${w ? `${w}${wa(w)} ` : ''}${y}분의 ${x}`).replace('⋯', ', 나머지 ');
  // 분수는 가로줄 위아래로 그립니다
  const drawn = (t) => String(t).split(FRAC).filter(Boolean).map((x) => {
    if (!FRAC.test(x)) return x;
    const [n, d] = x.split('_').at(-1).split('/');
    const e = make('span', 'frac', '');
    const bar = make('span', 'frac__bar', '');
    bar.append(make('span', '', n), make('span', '', d));
    bar.setAttribute('aria-hidden', 'true');
    if (x.includes('_')) { const w = make('span', '', parseInt(x, 10)); w.setAttribute('aria-hidden', 'true'); e.append(w); }
    e.append(bar, make('span', 'visually-hidden', aloud(x)));
    return e;
  });
  // ‘5분의 2’, ‘1과 4분의 3’처럼 글로 적은 분수도 위아래로 보여 줍니다
  // ‘보자’라는, 2.4kg이었어요처럼 따옴표나 영어 뒤에 우리말이 붙은 말은 줄 끝에서 갈라지지 않게 묶습니다
  const KNIT = /(\S*[’”)a-zA-Z□](?=[가-힣])\S*)/;
  const knit = (x) => (typeof x !== 'string' ? [x] : x.split(KNIT).filter(Boolean).map((w) => (KNIT.test(w) && w.length < 15 ? make('span', 'whole', w) : w)));
  const worded = (t) => drawn(String(t).replace(/(\d) 대 (?=\d)/g, '$1\u00a0대\u00a0').replace(/(?<![\d.])(?:(\d+)[과와] )?(\d+)분의 (\d+)/g, (_, w, d, n) => `${w ? `${w}_` : ''}${n}/${d}`)).flatMap(knit);
  const written = (tag, cls, t) => { const e = make(tag, cls, ''); e.append(...worded(t)); return e; };
  const faced = (tag, cls, t) => { const e = make(tag, cls, ''); e.append(...drawn(t)); return e; };
  /* 이야기로 된 셈: tale.js에 한 줄씩 ‘셈|이야기’로 적혀 있습니다. 학기마다 30개라 한 달 동안 겹치지 않습니다 */
  const TALES = Object.fromEntries(GRADES.map((g) => [g, window.TALE[g].map((t, i) => t.trim().split('\n').map((row, n) => { const [q, text, art] = row.split('|'); const [, a, op, b] = SUM.exec(q); return { a: tok(a), op, b: tok(b), tale: text, art, key: `p:${g}:${i + 1}-${n}` }; }))]));
  const taleNow = (ahead = 0) => { const all = TALES[grade][term() - 1]; return all[(dayNo() + ahead) % all.length]; };
  // 저장한 번호로 문제를 다시 만듭니다. 없어진 문제면 null입니다
  const itemOf = (k) => {
    const [type, id, rest] = k.split(':');
    if (type === 'w') {
      const q = bank(Number(id))?.[Number(rest)];
      if (!q) return null;
      const g = Number(id);
      return { g, id: 'word', pic: q.late ? '' : q.img, drawing: q.drawing, ask: g > 1 ? q.ask ?? '어떤 말이 바를까요?' : q.hint, line: g > 1 ? [q.pre, q.post] : [q.word.slice(0, q.gap), q.word.slice(q.gap + 1)], right: rightOf(q), wrong: q.wrong, tell: q.full ?? q.word };
    }
    if (type === 'm') {
      const g = GRADES.find((n) => SUBJECTS[n].some((x) => x.id === id));
      const row = g && SUBJECTS[g].find((x) => x.id === id).rows[Number(rest)];
      if (!row) return null;
      const pic = row[0][0] === '@' ? row[0].slice(1) : '';
      const english = isEnglish(id);
      if (row[6]) return { g, id, pic: '', story: row[6], art: row[5], ask: row[0], line: null, right: row[1], wrong: [row[2], row[3]], tell: row[4], voice: '' };
      if (row[5] && !english) return { g, id, pic: LOOK.src(row[5]), alt: LOOK.alt(row[5]), spec: row[5], drawing: true, ask: row[0], line: null, right: row[1], wrong: [row[2], row[3]], tell: row[4], voice: '' };
      return { g, id, pic: pic && wordPic(pic), drawing: !!pic, ask: pic ? '그림을 영어로 하면 무엇일까요?' : english ? `‘${row[0]}’는 무슨 뜻일까요?` : row[0], line: null, right: row[1], wrong: [row[2], row[3]], tell: row[4], voice: english ? (pic ? row[1] : row[0]) : '' };
    }
    if (type === 'p') {
      const [t, i] = String(rest).split('-').map(Number);
      const q = TALES[id]?.[t - 1]?.[i];
      if (!q) return null;
      const n = work(q);
      return { g: Number(id), id: 'math', pic: LOOK.src(q.art), alt: LOOK.alt(q.art), drawing: true, ask: q.tale, line: null, right: String(n), wrong: near(q, Number(id)).slice(0, 2).map(String), sum: q, tell: `${aloud(`${q.a} ${signOf(q.op)} ${q.b} = ${n}`)}.` };
    }
    const m = SUM.exec(rest ?? '');
    if (type !== 's' || !m) return null;
    const q = { a: tok(m[1]), op: m[2], b: tok(m[3]) };
    const g = Number(id);
    const n = work(q);
    if (n < 0 || !q.b || (q.op === '÷' && g < 3 && q.a % q.b)) return null;
    return { g, id: 'math', pic: '', ask: '답은 얼마일까요?', line: [`${q.a} ${signOf(q.op)} ${q.b} = `, ''], right: String(n), wrong: near(q, g).slice(0, 2).map(String), sum: q, tell: aloud(`${q.a} ${signOf(q.op)} ${q.b} = ${n}`) };
  };
  /* 실마리: 틀리면 답 대신 생각할 거리를 한 가지 알려 줍니다. 두 번 틀려 답이 하나만 남으면 까닭을 모두 보여 줍니다 */
  const sayNo = (n, yes, no) => `${n}${/[2459]$/.test(String(n)) ? no : yes}`;
  const by = (n) => `${n}${/[036]$/.test(String(n)) ? '으로' : '로'}`;
  const splitUp = (n) => [...String(n)].map((c, i, all) => Number(c) * 10 ** (all.length - 1 - i)).filter(Boolean);
  const joinUp = (all) => all.map((x, i) => (i < all.length - 1 ? sayNo(x, '과', '와') : by(x))).join(' ');
  const sumTip = ({ a, b, op }, g) => {
    const both = `${a} ${b}`;
    if (/[×÷]/.test(op) && both.includes('_')) return `대분수를 먼저 가분수로 바꾸어요. ${op === '×' ? '그다음 분자끼리, 분모끼리 곱해요.' : String(b).includes('/') ? '그다음 나누는 분수의 분자와 분모를 바꾸어 곱해요.' : `그다음 ${b}분의 1을 곱해요.`}`;
    if (FRAC.test(both)) {
      const [p, q] = [a, b].map((x) => Number(String(x).split('/')[1] ?? 0));
      if (op === '+' || op === '-') return p === q ? `분모는 그대로 두고 분자끼리 ${op === '+' ? '더해요' : '빼요. 분자가 모자라면 자연수에서 1을 빌려 와요'}.` : `분모가 달라서 바로 ${op === '+' ? '더할' : '뺄'} 수 없어요. 두 분모를 ${by((p * q) / gcd(p, q))} 똑같이 바꾸어요.`;
      if (op === '×') return p && q ? '분자는 분자끼리, 분모는 분모끼리 곱해요.' : '자연수는 분자에만 곱해요. 분모는 그대로예요.';
      return q ? '나누는 분수의 분자와 분모를 바꾸어 곱해요.' : `${by(b)} 나누는 것은 ${b}분의 1을 곱하는 것과 같아요.`;
    }
    if (both.includes('.')) {
      if (op === '+' || op === '-') return '소수점끼리 줄을 맞추어 쓰고 자연수처럼 셈해요.';
      if (op === '×') return '소수점이 없다고 보고 곱한 뒤, 두 수의 소수점 아래 자리 수만큼 점을 찍어요.';
      return String(b).includes('.') ? '두 수에 똑같이 10을 곱해서, 나누는 수를 자연수로 바꾸어요.' : '자연수처럼 나누고, 소수점은 나누어지는 수와 같은 자리에 찍어요.';
    }
    const [x, y] = [a % 10, b % 10];
    if (op === '+') {
      if (g === 1 && a < 10 && b < 10) { const big = Math.max(a, b); const small = Math.min(a, b); return a + b <= 10 ? `${big}에서 시작해 ${small}번 더 세어 보세요.` : `10을 먼저 만들어요. ${big}에 ${sayNo(10 - big, '을', '를')} 더하면 10이에요. 남은 수를 더해요.`; }
      return x + y > 9 ? `일의 자리부터 더해요. ${sayNo(x, '과', '와')} ${sayNo(y, '을', '를')} 더하면 10이 넘으니 십의 자리로 1을 올려요.` : '일의 자리끼리, 십의 자리끼리 더해요. 10이 넘는 자리가 있으면 윗자리로 1을 올려요.';
    }
    if (op === '-') {
      if (g === 1 && a < 11) return `${a}에서 하나씩 거꾸로 ${b}번 세어 보세요.`;
      if (g === 1 && x < b) return `10에서 먼저 ${sayNo(b, '을', '를')} 빼요. 남은 수에 ${sayNo(x, '을', '를')} 더해요.`;
      return x < y ? `일의 자리부터 빼요. ${x}에서 ${sayNo(y, '을', '를')} 뺄 수 없으니 십의 자리에서 10을 빌려 ${10 + x}에서 빼요.` : '일의 자리부터 차례로 빼요. 뺄 수 없는 자리는 바로 윗자리에서 10을 빌려 와요.';
    }
    if (op === '×') {
      if (a < 10 && b < 10) return b === 1 ? '한 번만 있으니 그대로예요.' : b === 2 ? `${sayNo(a, '을', '를')} 두 번 더하는 것과 같아요.` : `${a}씩 ${b}묶음이에요. ${a} 곱하기 ${b - 1}에 ${sayNo(a, '을', '를')} 한 번 더 더해 보세요.`;
      const [whole, other] = b > 9 ? [b, a] : [a, b];
      return splitUp(whole).length > 1 ? `${sayNo(whole, '을', '를')} ${joinUp(splitUp(whole))} 나누어 ${sayNo(other, '을', '를')} 저마다 곱한 뒤 더해요.` : '0을 빼고 곱한 뒤, 뺀 0을 뒤에 붙여요.';
    }
    if (a < b * 10) return a % b ? `${b}에 얼마를 곱하면 ${sayNo(a, '을', '를')} 넘지 않으면서 가장 가까울까요? 남는 수가 나머지예요.` : `${b}에 얼마를 곱하면 ${sayNo(a, '이', '가')} 될까요?`;
    return `큰 자리부터 ${by(b)} 나누어요. 남은 수는 다음 자리의 수와 이어서 또 나누어요.`;
  };
  const TALE_TIP = { '+': '모두 합치거나 늘어난 이야기예요. 두 수를 더해요.', '-': '남은 것이나 차이를 묻는 이야기예요. 큰 수에서 작은 수를 빼요.', '×': '같은 수가 여러 번 있는 이야기예요. 두 수를 곱해요.', '÷': '똑같이 나누거나 묶는 이야기예요. 나누는 셈을 해요.' };
  // 분수와 소수를 곱하거나 분수와 소수로 나누는 이야기는 ‘여러 번’이나 ‘똑같이 나누기’로는 풀리지 않습니다
  const PART_TIP = { '×': '몇 배나 그 가운데 얼마, 넓이를 묻는 이야기예요. 두 수를 곱해요.', '÷': '몇 번 들어가는지, 몇 배인지, 하나가 얼마인지 묻는 이야기예요. 나누는 셈을 해요.' };
  const taleTip = ({ op, b }) => (/[./]/.test(String(b)) && PART_TIP[op]) || TALE_TIP[op];
  const mathTip = (q, g, n = 1) => `${q.tale && n < 2 ? taleTip(q) : sumTip(q, g)}${n > 1 && seeSum(q, g) ? ' ‘눈으로 보기’를 눌러 봐도 좋아요.' : ''}`;
  // 설명에서 답만 가립니다
  const masked = (right, tell) => {
    const only = /^(\d+(?:\.\d+)?)[^\d]*$/.exec(right)?.[1];
    // 숫자로 시작하는 답은 15 속의 5처럼 다른 수의 한 토막까지 가리지 않게 합니다
    const t = /^\d/.test(right) ? tell.replace(new RegExp(`(?<![\\d.])${right.replace('.', '\\.')}(?![\\d]|\\.\\d)`, 'g'), '○○') : tell.split(right).join('○○');
    return only ? t.replace(new RegExp(`(?<![\\d.])${only.replace('.', '\\.')}(?![\\d]|\\.\\d)`, 'g'), '○○').replace(/○○(개|cm²|cm³|cm|m²|%|원|도)?(이에요|예요)/g, '○○$1예요') : t;
  };
  // 글 읽기: 답이 담긴 문장에 색을 칠해 다시 읽게 합니다
  const pointStory = (box, right, tell) => {
    const all = [...document.querySelectorAll(`${box} > span`)];
    const cut = (t) => [...new Set((t.match(/[가-힣0-9]{2,}/g) ?? []).map((w) => w.slice(0, 2)))];
    const marks = all.map((e) => cut(right).filter((w) => e.textContent.includes(w)).length * 2 + cut(tell).filter((w) => e.textContent.includes(w)).length);
    const best = Math.max(0, ...marks);
    if (best < 2) return false;
    const key = all[marks.indexOf(best)];
    key.classList.add('is-key');
    return key.textContent.trim();
  };
  const headOf = (c) => `첫 글자는 ‘${c}’${/[lmnr]/i.test(c) || josa(c, '받침', '') !== c ? '이에요' : '예요'}.`;
  const UNIT = [[/km/, '1km는 1000m예요.'], [/kg/, '1kg은 1000g이에요.'], [/mL/, '1L는 1000mL예요.'], [/mm/, '1cm는 10mm예요.'], [/\dm|몇 m /, '1m는 100cm예요.']];
  const plainClue = (q) => (/^look/.test(q.id) && /모두 더하면/.test(q.ask) ? '막대마다 끝이 닿은 눈금을 읽어 적고 차례로 더해요.' : /답한 사람이/.test(q.ask) ? '전체의 1퍼센트가 몇 명인지 먼저 구하고 퍼센트만큼 곱해요.' : /시속/.test(q.ask) ? '시속은 한 시간에 가는 거리예요. 거기에 시간을 곱해요.' : (/^look/.test(q.id) && UNIT.find(([re]) => re.test(q.ask))?.[1]) || (/^[가-힣]{2}/.test(q.right) ? headOf(q.right[0]) : '물음을 천천히 다시 읽어 보세요.'));
  const clueOf = (at, q, n) => {
    if (n > 1) return q.tell;
    if (q.story) { const key = pointStory(`#${at}-story`, q.right, q.tell); return key ? `색칠한 곳을 다시 읽어 보세요. ‘${key}’` : '글을 처음부터 다시 읽어 보세요.'; }
    if (isEnglish(q.id)) {
      if (/^[a-z]/i.test(q.right)) return headOf(q.right[0]);
      const line = /^([^가-힣]+?)\s+[가-힣0-9].*$/.exec(q.tell)?.[1];
      return line && line !== q.ask ? `이렇게 써요. ${line}` : '아는 낱말을 먼저 찾아보세요.';
    }
    if (/^shapes/.test(q.spec ?? '') && /몇 개/.test(q.ask)) return '하나씩 짚으면서 빠뜨리지 않고 세어 보세요.';
    const t = masked(q.right, q.tell);
    return t.replace(/○○|[^가-힣]/g, '').length < 7 ? plainClue(q) : t;
  };
  const wordClue = (q, g, c, i) => (g === 1 ? `‘${q.line[0]}${c}${q.line[1]}’${josa(`${c}${q.line[1]}`.trim(), '이', '가').slice(-1)} 돼요. 그림과 맞는 말인가요?` : g === 2 ? `소리 내어 읽고 글자를 잘 살펴보세요. 오늘 배울 것은 ${TOPICS[2][Math.floor(i / DAILY_WORDS)][1]}.` : `‘${c}’, 넣어서 읽어 보면 뜻이 잘 이어지나요?`);
  const lastOne = '답이 하나 남았어요. ';

  /* 다시 풀기의 두 번째와 세 번째에는 물음을 바꾸어 냅니다. 답을 외워서가 아니라 알아서 맞히게 하려는 것입니다 */
  const shapeOf = ({ a, b, op }) => { const f = (x) => String(x).replace(/\d/g, '9'); const [x, y] = [a, b].map(Number); const [p, q] = [a, b].map((t) => String(t).split('/')[1] ?? ''); return [f(a), f(b), op, x > y, p === q, op === '+' ? (x % 10) + (y % 10) > 9 : op === '-' ? x % 10 < y % 10 : op === '÷' ? !(x % y) : ''].join(); };
  const twinOf = (q, g) => {
    const like = shapeOf(q);
    for (let i = 0; i < 3000; i += 1) { const t = randomSum(q.op, g); if (shapeOf(t) === like && t.a !== q.a && work(t) !== work(q)) return t; }
    // 지금 학기에는 안 나오는 꼴이면 자릿수만 맞추어 새로 만듭니다
    if (g > 3 || !/^\d+$/.test(`${q.a}${q.b}`)) return null;
    const near = (n) => { const d = 10 ** (String(n).length - 1); return rand(Math.max(2, d), d * 10 - 1); };
    for (let i = 0; i < 5000; i += 1) { const t = { a: near(q.a), b: near(q.b), op: q.op }; const r = work(t); if (shapeOf(t) === like && t.a !== q.a && r !== work(q) && (q.op === '÷' || (r > 0 && r < 1000))) return t; }
    return null;
  };
  const MEANT = /^(.{6,}?)(?:을|를|은|는) 무엇(?:이라고 할|일)까요\?$/;
  const meaning = (r) => (/^(이|그림|다음|빈칸|보기) /.test(r[0]) ? '' : MEANT.exec(r[0])?.[1] ?? '');
  const turned = (rows, i, think) => {
    const r = rows[i];
    const can = (x, k) => !think.has(k) && !window.MORE.vague.has(x[1]) && !/(않은|아닌) 것$/.test(meaning(x)) && x[1].length < 9 && !/(요|서|기|\d.*)$/.test(x[1]) && /(것|곳|사람|도구|기관|물질|나라|현상|성질|때|일|말|법|제도|활동|상태|힘|땅|집|배|옷|음식|동물|식물|기체|돌|암석|뼈|도시|섬|강|산|놀이|그림|책|건물|장소|지도|행성|바람|에너지|문제|권리|의무|기구|단체|기후|선|부분|과정|모습|방법|왕|장군|유물|책자|운동|전쟁|사건|조약|관계|무덤|탑|절)$/.test(meaning(x)) && !meaning(x).includes(x[1]);
    if (!r || !can(r, i)) return null;
    const near = [...rows.keys()].sort((a, b) => ((a - i + rows.length) % rows.length) - ((b - i + rows.length) % rows.length)).slice(1).filter((k) => can(rows[k], k) && rows[k][1] !== r[1] && !meaning(rows[k]).includes(r[1]));
    // 이 답이 그 물음의 틀린 보기였으면 확실히 다른 것입니다
    const sure = near.filter((k) => rows[k].slice(2, 4).includes(r[1]));
    const two = [...new Set([...sure, ...near])].filter((k, n, all) => all.findIndex((j) => rows[j][1] === rows[k][1]) === n).slice(0, 2);
    return two.length < 2 ? null : { ask: `‘${r[1]}’에 맞는 설명은 무엇일까요?`, right: meaning(r), wrong: two.map((k) => meaning(rows[k])) };
  };
  const reform = (k, q) => {
    const [type, id, rest] = k.split(':');
    if (type === 's') { const t = twinOf(q.sum, q.g); return t ? itemOf(`s:${q.g}:${t.a}${t.op}${t.b}`) : q; }
    if (type !== 'm') return q;
    const rows = SUBJECTS[q.g].find((x) => x.id === id).rows;
    const i = Number(rest);
    if (isEnglish(id)) {
      if (q.pic) return q;
      const size = (t) => t.split(' ').length;
      const others = rows.map((_, n) => rows[(i + n + 1) % rows.length]).filter((r) => r[0][0] !== '@' && r[0] !== rows[i][0] && r[1] !== rows[i][1] && !rows[i].slice(2, 4).includes(r[0])).sort((a, b) => Math.abs(size(a[0]) - size(rows[i][0])) - Math.abs(size(b[0]) - size(rows[i][0])));
      return { ...q, ask: `‘${rows[i][1]}’, 영어로 하면 무엇일까요?`, right: rows[i][0], wrong: others.slice(0, 2).map((r) => r[0]), turned: true };
    }
    const t = window.MORE.turns[id] && turned(rows, i, window.MORE.think[id]);
    return t ? { ...q, ...t, pic: '', turned: true } : q;
  };
  // 과목마다 문제가 나오는 차례. 사회와 과학은 학기마다 다릅니다
  // 영어는 한 바퀴 돌 때마다 하루 세 문제의 자리를 바꿉니다. 그래야 모든 문제를 읽기, 듣기, 쓰기로 다 만납니다
  const turnOf = (x) => {
    const t = window.MORE.turns[x.id]?.[term() - 1] ?? [...x.rows.keys()];
    if (!isEnglish(x.id) || t.length % DAILY_MORE) return t;
    const lap = Math.floor(((dayNo() + (AHEAD[x.id] ?? 0)) * DAILY_MORE) / t.length);
    return t.map((_, i) => t[i - (i % DAILY_MORE) + ((i + lap) % DAILY_MORE)]);
  };
  const todayOf = (x) => { const t = turnOf(x); const at = firstIn(x.id, t.length, DAILY_MORE); return Array.from({ length: DAILY_MORE }, (_, i) => t[(at + i) % t.length]); };
  // 오늘의 문제에 이미 들어 있으면 ‘다시 풀기’에는 다음 날 냅니다
  const isToday = (k) => {
    const [type, id, i] = k.split(':');
    if (type === 's') return false;
    if (type === 'p') return k === taleNow().key;
    if (type === 'm') { const x = SUBJECTS[grade].find((s) => s.id === id); return !!x && todayOf(x).includes(Number(i)); }
    const n = bank(Number(id)).length;
    return (Number(i) - firstIn(`word${id}`, n, DAILY_WORDS) + n) % n < DAILY_WORDS;
  };
  const dueKeys = () => { const now = iso(new Date()); return Object.entries(dict('missed')).filter(([k, m]) => Array.isArray(m) && m[0] < GAPS.length && m[1] && m[1] <= now && itemOf(k)?.g === grade && !isToday(k)).sort((a, b) => a[1][1].localeCompare(b[1][1])).map(([k]) => k); };
  const againToday = () => dict('log')[today()]?.again?.[0] ?? 0;
  const againLeft = () => Math.max(Math.min(dueKeys().length, AGAIN_MAX - againToday()), 0);

  /* 학습관: 학년마다 배우는 과목과 오늘 푼 만큼 */
  const hubRows = () => {
    const [syl, about] = topicAt(startOf(grade));
    const again = againToday();
    const left = againLeft();
    return [
      ...(again + left ? [['again', '다시 풀기', left ? `틀렸던 문제 ${left}개` : '오늘은 다 풀었어요', again, again + left]] : []),
      ['word', '국어', grade > 2 ? `오늘의 낱말 ‘${syl}’, ${about}` : `오늘의 글자 ‘${syl}’, ${about}`, daily[grade].words.length, DAILY_WORDS],
      ['math', '수학', SUM_ABOUT[grade][term() - 1], daily[grade].sums, DAILY_SUMS],
      ...SUBJECTS[grade].map((x) => [x.id, x.name, aboutOf(x.id), daily.more[x.id].length, DAILY_MORE]),
      ...(grade === 1 ? [['trace', '글자 쓰기', '손가락으로 따라 쓰기', daily.more.trace.length, DAILY_MORE]] : []),
      ['dictation', '받아쓰기', grade > 1 ? '듣고 문장 쓰기' : '듣고 낱말 쓰기', daily.more.dictation.length, DAILY_DICT],
    ];
  };
  // 과목마다 그림과 색이 하나씩 있습니다. 색은 css의 data-room이 정합니다
  const ART = { again: 'again', trace: 'trace', hanja: 'trace', 'read-a': 'read', 'read-b': 'read', 'read-c': 'read', word: 'word', math: 'math', 'look-a': 'look', 'look-b': 'look', 'look-c': 'look', 'life-a': 'life', 'life-b': 'life', 'nature-a': 'nature', 'nature-b': 'nature', ...Object.fromEntries(['look', 'read', 'english', 'social', 'science'].flatMap((x) => ['d', 'e', 'f'].map((c) => [`${x}-${c}`, x]))), english: 'english', social: 'social', science: 'science', dictation: 'dictation', diary: 'diary', print: 'print' };
  const artOf = (id) => { const i = new Image(); i.alt = ''; i.width = 384; i.height = 384; i.src = `images/j/${ART[id] ?? id}.webp`; return i; };
  const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const roomCard = (id, name, about, n = 0, of = 0) => {
    const li = make('li', '', '');
    const a = make('a', 'room', '');
    a.href = `#${id}`;
    a.dataset.room = ART[id];
    const over = of > 0 && n >= of;
    const text = make('span', 'room__text', '');
    text.append(make('strong', '', name), make('span', '', over ? '오늘 끝냈어요' : about));
    a.append(artOf(id), text);
    if (over) putSeal(a, true); else if (of) {
      const bar = make('span', 'room__bar', '');
      bar.setAttribute('aria-hidden', 'true');
      bar.append(...Array.from({ length: of }, (_, i) => make('i', i < n ? 'is-in' : '', '')));
      a.append(bar, make('span', 'visually-hidden', `${of}문제 가운데 ${n}문제 풀었어요`));
    }
    li.append(a);
    return li;
  };
  const oneOver = () => { const x = store.get('one', null); return !!x && x.day === iso(new Date()) && x.grade === grade && x.done === true; };
  // 과목이 아닌 것도 하고 나면 같은 도장을 붙입니다
  const drawSeals = () => {
    putSeal($('#study-one'), oneOver());
    putSeal($('#study-hanja'), moreDone('hanja'));
    [['pen', '#study-pen'], ['diary', '#study-diary'], ['diary', '#diary-open'], ['diary', '#diary > .now']].forEach(([id, at]) => putSeal($(at), bonus.done.includes(id)));
  };
  /* 우리 마을 섬: 오늘 끝낸 것만큼 살아납니다. 그림은 네 가지가 있고 없고를 모두 구워 둔 것입니다 (tools/isle) */
  const isleParts = () => {
    const own = hubRows().filter(([id]) => id !== 'again');
    const over = own.map(([id, , , n, of]) => [id, n >= of]);
    const rest = over.filter(([id]) => id !== 'word' && id !== 'math');
    const left = rest.filter(([, on]) => !on).length;
    return [
      [over[0][1], '매화가 피었어요', '국어를 끝내면 매화가 피어요.'],
      [over[1][1], '연못에 물이 찼어요', '수학을 끝내면 연못에 물이 차요.'],
      [!left, '꽃밭이 생겼어요', left < rest.length ? `${left}과목만 더 끝내면 꽃밭이 생겨요.` : '다른 과목도 모두 끝내면 꽃밭이 생겨요.'],
      [list('habitDays').has(today()), '등불이 켜졌어요', '오늘 습관을 모두 해내면 등불이 켜져요.'],
    ];
  };
  const islePic = (name) => { const i = new Image(944, 800); i.src = `images/isle/${name}.webp`; i.alt = ''; return i; };
  let isleNow = '';
  const drawIsle = () => {
    const parts = isleParts();
    const on = parts.filter(([x]) => x);
    const bits = parts.map(([x]) => Number(x)).join('');
    const name = on.length === 4 ? 'night' : bits;
    $('#isle-next').textContent = parts.find(([x]) => !x)?.[2] ?? '모두 해내서 섬에 달이 떴어요.';
    $('#isle').setAttribute('aria-label', `한옥이 있는 우리 마을 섬. ${on.length ? `${on.map((x) => x[1]).join(', ')}.` : '아직 조용해요.'}`);
    // 도장 화면을 열었을 때만 그림을 받습니다
    if (document.documentElement.dataset.tab !== 'stamp' || $('#stamp').hidden) return;
    const seen = dict('isle');
    const was = seen.day === today() ? seen.name : '0000';
    if (isleNow === `${kid}:${name}`) return;
    isleNow = `${kid}:${name}`;
    store.set('isle', { day: today(), name });
    const fresh = islePic(name);
    // 지난번에 본 모습에서 새 모습으로 서서히 바뀝니다
    if (was === name) { $('#isle').replaceChildren(fresh); return; }
    const old = islePic(was);
    fresh.className = 'is-new';
    fresh.addEventListener('animationend', () => { old.remove(); fresh.className = ''; }, { once: true });
    const mine = isleNow;
    $('#isle').replaceChildren(old);
    Promise.all([old, fresh].map((i) => i.decode().catch(() => {}))).then(() => { if (isleNow === mine) $('#isle').append(fresh); });
  };
  const drawHub = () => {
    drawIsle();
    const rows = hubRows();
    const own = rows.filter(([id]) => id !== 'again');
    const ends = own.filter(([, , , n, of]) => n >= of).length;
    const to = rows.find(([, , , n, of]) => n < of);
    // 토끼를 고른 아이에게는 손 흔드는 토끼가, 다른 그림을 고른 아이에게는 고른 그림이 인사합니다
    const face = faceOf(me().pic);
    $('#study-bunny').hidden = face !== 'rabbit';
    $('#study-face').hidden = face === 'rabbit';
    $('#study-face').src = `images/f/${face}.webp`;
    $('#study-title').textContent = !to ? '오늘 공부를 다 했어요!' : rows.some(([, , , n]) => n) ? `이제 ${to[1]} 할 차례예요` : `오늘은 ${to[1]}부터 해요`;
    $('#study-lead').textContent = ends === own.length ? '오늘 과목을 모두 끝냈어요! 내일 새 문제가 나와요.' : `${COUNT[own.length]} 과목 가운데 ${ends ? `${COUNT[ends]} 과목을 끝냈어요.` : '아직 끝낸 과목이 없어요.'}`;
    // 지금 할 과목 하나를 크게
    $('#now').dataset.room = to ? ART[to[0]] : 'done';
    $('#now-pic').replaceChildren(artOf(to ? to[0] : 'done'));
    $('#now-name').textContent = to ? to[1] : '참 잘했어요';
    $('#now-about').textContent = !to ? '도장과 별을 보러 가요.' : to[0] === 'again' ? `${to[2]}가 기다려요.` : `${to[2]}. ${to[3] ? `${to[4] - to[3]}문제 남았어요.` : `모두 ${to[4]}문제예요.`}`;
    toNext('#now-go');
    if (to) $('#now-go').textContent = to[3] ? '이어서 풀기' : '시작하기';
    // 세 칸씩 놓고 남는 자리는 그림일기와 학습지로 채웁니다
    const wrote = bonus.done.includes('diary') ? [1, 1] : [];
    const more = [grade > 3 ? ['diary', '일기', '글감으로 쓰기', ...wrote] : ['diary', '그림일기', '오늘 있었던 일', ...wrote], ['print', '종이 학습지', '뽑아서 풀기']];
    const fill = (3 - (rows.length % 3)) % 3;
    $('#study-list').replaceChildren(...[...rows, ...more.slice(0, fill)].map((r) => roomCard(...r)));
    ['diary', 'print'].forEach((id, i) => { $(`#study-${id}`).hidden = i < fill; });
    $('#study-one-about').textContent = oneOver() ? '오늘 끝냈어요' : '먼저 생각해요';
    $('#study-hanja-about').textContent = moreDone('hanja') ? '오늘 끝냈어요' : `${LEVELS.find(([x]) => x === hanjaLv())[1]} 세 글자`;
    $('#study-pen-about').textContent = bonus.done.includes('pen') ? '오늘 끝냈어요' : 'AI 글 살펴보기';
    drawSeals();
  };
  /* 한 과목을 끝내면 창을 띄워 알려 주고, 남은 과목으로 이어 줍니다 */
  const STAMPED = '도장과 별 3개를 받았어요.';
  const ENDED = (name) => [`오늘의 ${name} 끝!`];
  // 영어를 읽은 뒤에 이어서 우리말을 읽습니다. 그사이 창을 닫았으면 읽지 않습니다
  const sayEnglish = (text, after) => { hush(); speakOut(text, 'en', after ? () => { if ($('#end').open && !talks.length) talk(after); } : undefined); };
  // 아직 남은 과목으로 가는 단추. 모두 끝냈으면 도장으로 갑니다
  const toNext = (a) => {
    const to = hubRows().find(([, , , n, of]) => n < of);
    $(a).href = to ? `#${to[0]}` : '#stamp';
    $(a).textContent = to ? `${to[1]} 하러 가기` : '도장 보러 가기';
  };
  const finish = (id, tell, got) => {
    const rows = hubRows();
    const name = rows.find((x) => x[0] === id)?.[1] ?? NAME_OF[id] ?? '';
    const left = rows.filter(([, , , n, of]) => n < of);
    [['title', `오늘의 ${name} 끝!`], ['tell', tell], ['got', got], ['left', left.length ? `남은 과목은 ${josa(left.map((x) => x[1]).join(', '), '이에요', '예요')}.` : '오늘 과목을 모두 끝냈어요!']].forEach(([k, text]) => { $(`#end-${k}`).replaceChildren(...worded(text)); $(`#end-${k}`).hidden = !text; });
    toNext('#end-go');
    $('#end').dataset.room = ART[id];
    $('#end-pic').replaceChildren(artOf(id));
    $('#end-more').hidden = id === 'again';
    $('#end-more').onclick = () => { $('#end').close(); if (id === 'dictation') $('#dict-say').click(); else $(['word', 'math', 'trace', 'hanja'].includes(id) ? `#${id === 'hanja' ? 'trace' : id}-next` : '#more-next').click(); };
    $('#end').showModal();
    $('#end-go').focus({ preventScroll: true });
  };
  const ABOUT = { 'read-a': '세 줄 글', 'read-b': '짧은 글', 'read-c': '짧은 글', 'look-a': '시계, 돈, 모양, 규칙', 'look-b': '시계, 돈, 도형, 길이', 'look-c': '시간, 돈, 분수, 무게', 'life-a': '인사, 안전, 명절', 'nature-a': '계절, 동물, 우리 몸', 'life-b': '일하는 사람, 나라, 안전', 'nature-b': '곤충, 씨앗, 날씨', 'look-d': '각도, 도형, 그래프', 'look-e': '약수, 넓이, 평균', 'look-f': '비율, 부피, 원', 'read-d': '이야기와 정보 글', 'read-e': '이야기와 정보 글', 'read-f': '이야기와 정보 글', 'english-d': '낱말과 짧은 문장', 'english-e': '생활 표현과 낱말', 'english-f': '생활 표현과 낱말', 'social-d': ['지도, 국가유산, 경제', '자치, 지역, 환경'], 'social-e': ['국토, 기후, 인권', '우리나라 역사'], 'social-f': ['민주주의, 통일, 대륙', '기후, 무역, 지구촌'], 'science-d': ['자석, 물, 화산', '밤하늘, 생태계, 기체'], 'science-e': ['지층, 빛, 우리 몸', '혼합물, 날씨, 열'], 'science-f': ['산과 염기, 속력, 식물', '계절, 연소, 전기'], english: '인사말과 낱말 듣기', social: ['우리 고장, 옛날 물건', '여러 문화, 교통, 명절'], science: ['힘, 동물, 식물', '물질, 바다, 소리'] };
  // 두 가지로 적힌 것은 1학기와 2학기입니다
  const aboutOf = (id) => (Array.isArray(ABOUT[id]) ? ABOUT[id][term() - 1] : ABOUT[id]);

  /* 낱말 (1학년), 맞춤법 문장 (2학년), 국어 문장 (3학년부터) */
  const slot = $('.quiz__photo');
  const spot = (g) => (at[g] - startOf(g) + bank(g).length) % bank(g).length;
  const moreWord = (g, now) => extraOf(`word${g}`, bank(g).length, DAILY_WORDS, `w:${g}:`, now);
  const firstOf = (g) => { const p = [...Array(DAILY_WORDS).keys()].find((n) => !daily[g].words.includes(n)); return p === undefined ? moreWord(g) : (startOf(g) + p) % bank(g).length; };
  const at = Object.fromEntries(GRADES.map((g) => [g, firstOf(g)]));
  const quiz = () => bank(grade)[at[grade]];
  const nextWord = () => {
    const n = bank(grade).length;
    if (wordsDone()) { at[grade] = moreWord(grade, at[grade]); return; }
    let p = spot(grade);
    do p = (p + 1) % DAILY_WORDS; while (daily[grade].words.includes(p));
    at[grade] = (startOf(grade) + p) % n;
  };
  const rightOf = (q) => q.right ?? q.word[q.gap];
  const load = (key, ok) => { const v = store.get(key, []); return new Set(Array.isArray(v) ? v.filter(ok) : []); };
  const NAMES = new Set([...Object.values(PICS), ...WORDS.map((x) => x.word)]);
  // 3학년부터는 한곳에 모아 두고 학년마다 제 것만 보여 줍니다
  const KEPT = { 1: 'words', 2: 'lines' };
  const loadKept = () => ({ 1: load('words', (w) => NAMES.has(w)), 2: load('lines', (w) => LINES.some((x) => x.right === w)), ...Object.fromEntries(Object.entries(TERMS).map(([g, all]) => [g, load('terms', (w) => all.some((x) => x.right === w))])) });
  let kept = loadKept();
  const showKept = () => {
    const set = kept[grade];
    const [name, all] = grade > 1 ? ['내가 맞힌 말', bank(grade).length] : ['내가 모은 낱말', NAMES.size];
    $('#word-kept').classList.toggle('is-list', set.size > 0);
    $('#word-kept').textContent = set.size ? [...set].slice(-12).join(grade > 2 ? ', ' : ' ') : '맞히면 여기에 붙어요.';
    $('.strip__label').textContent = !set.size ? name : set.size < all ? `${name} ${set.size}개` : grade > 1 ? '모두 바르게 맞혔어요!' : '낱말을 모두 모았어요!';
  };
  const watch = (img) => {
    const gone = () => img.remove();
    if (img.complete && !img.naturalWidth) gone(); else img.addEventListener('error', gone, { once: true });
  };
  /* 오늘의 글자 만들기: 그날 첫 문제 앞에 나오고, 글자 단추를 누르면 다시 할 수 있습니다 */
  const CONS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const VOWS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const ENDS = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  const EASY = [[...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'], [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'], [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅌㅍㅎ']];
  const SOUND = { ㄱ: '기역', ㄴ: '니은', ㄷ: '디귿', ㄹ: '리을', ㅁ: '미음', ㅂ: '비읍', ㅅ: '시옷', ㅇ: '이응', ㅈ: '지읒', ㅊ: '치읓', ㅋ: '키읔', ㅌ: '티읕', ㅍ: '피읖', ㅎ: '히읗', ㄲ: '쌍기역', ㅃ: '쌍비읍', ㅆ: '쌍시옷', ㄵ: '니은 지읒', ㄺ: '리을 기역', ㅏ: '아', ㅑ: '야', ㅓ: '어', ㅕ: '여', ㅗ: '오', ㅛ: '요', ㅜ: '우', ㅠ: '유', ㅡ: '으', ㅣ: '이', ㅐ: '애', ㅔ: '에', ㅘ: '와', ㅙ: '왜', ㅢ: '의' };
  // 헷갈릴 수 있어 함께 내지 않는 글자
  const NEAR = { ㄲ: 'ㄱ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㄵ: 'ㄴㅈ', ㄺ: 'ㄹㄱ', ㅐ: 'ㅏㅣ', ㅔ: 'ㅓㅣ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗ', ㅢ: 'ㅡㅣ' };
  const partsOf = (syl) => { const n = syl.charCodeAt(0) - 0xac00; const p = [CONS[Math.floor(n / 588)], VOWS[Math.floor(n / 28) % 21]]; if (n % 28) p.push(ENDS[n % 28]); return p; };
  const STEP = ['첫소리', '모음', '받침'];
  // 누르면 읽어 주는 글자 칸
  const hearTile = (c, more = '') => {
    const b = make('button', `tile tile--say${more}`, c);
    b.type = 'button';
    b.setAttribute('aria-label', `${SOUND[c] ?? c} 소리 듣기`);
    b.addEventListener('click', () => talk([SOUND[c] ?? c]));
    return b;
  };
  const askMake = () => { const [it] = topicAt(startOf(grade)); return grade > 2 ? [`오늘의 낱말은 ${it}.`, '무슨 뜻일까요?'] : [`오늘의 글자는 ${it}.`, `${josa(STEP[Math.min(step, partsOf(it).length - 1)], '을', '를')} 골라요.`]; };
  const askWord = () => [quiz().hint, '무엇일까요?'];
  const gapped = (pre, post) => {
    // 빈칸을 따옴표로 감싼 문장은 따옴표를 떼고 읽습니다
    const [a, b] = /‘$/.test(pre.trim()) ? [pre.trim().slice(0, -1), post.trim().replace(/^’/, '')] : [pre, post];
    return `${a.trim()}${a.trim() ? ', ' : ''}빈칸${b === '.' ? '.' : `, ${b.trim()}`}`;
  };
  const madeKey = () => `${today()}/${grade}`;
  let remake = false;
  let step = 0;
  const making = () => remake || (store.get('made', '') !== madeKey() && !daily[grade].words.length);
  const showTopic = () => {
    const [syl] = topicAt(startOf(grade));
    if (grade > 2) {
      $('#word-topic').replaceChildren(make('span', 'topic__jamo topic__syl topic__word', syl));
      $('#word-topic').setAttribute('aria-label', `오늘의 낱말 ${syl}, 뜻 다시 보기`);
      return;
    }
    $('#word-topic').replaceChildren(...partsOf(syl).flatMap((c, i) => [...(i ? [make('span', 'topic__op', '+')] : []), make('span', 'topic__jamo', c)]), make('span', 'topic__op', '='), make('span', 'topic__jamo topic__syl', syl));
    $('#word-topic').setAttribute('aria-label', `오늘의 글자 ${syl}, 다시 만들기`);
  };
  const bigWord = (text) => {
    slot.querySelectorAll('img').forEach((i) => i.remove());
    slot.classList.remove('is-drawing');
    $('#word-big').textContent = text;
    $('#word-big').classList.toggle('quiz__big--word', text.length > 1);
    $('#word-big').disabled = false;
    $('#word-big').setAttribute('aria-label', `${text} 소리 듣기`);
  };
  // 긴 보기는 한 줄에 하나씩 놓습니다
  // 긴 보기와, 띄어 쓴 자리만 다른 보기는 줄이 바뀌지 않게 한 줄에 하나씩 놓습니다
  const needRows = (all) => all.some((c) => c.length > (innerWidth < 384 ? 5 : 6)) || (innerWidth < 432 && all.some((c) => /[가-힣]{6}/.test(c))) || new Set(all.map((c) => c.replaceAll(' ', ''))).size < all.length;
  const rowsIfLong = (box, all) => { box.classList.add('choices--line'); box.classList.toggle('choices--rows', needRows(all)); };
  // 3학년부터는 글자 대신 오늘의 낱말 뜻을 먼저 봅니다
  const drawMeaning = () => {
    const [word, , , , means] = topicAt(startOf(grade));
    bigWord(word);
    $('#word-title').textContent = '오늘의 낱말을 배워요';
    $('#word-hint').hidden = false;
    $('#word-hint').textContent = `‘${word}’는 무슨 뜻일까요?`.replace('’는', (word.charCodeAt(word.length - 1) - 0xac00) % 28 ? '’은' : '’는');
    $('#word-tiles').replaceChildren();
    playMsg('word', '');
    $('#word-next').textContent = '문장 풀러 가기';
    rowsIfLong($('#word-choices'), means);
    $('#word-choices').replaceChildren(...shuffle(means).map((c) => {
      const b = make('button', 'btn pick', c);
      b.addEventListener('click', () => {
        if (newDay()) return;
        if (c !== means[0]) {
          markMiss(b);
          playMsg('word', `괜찮아요. ‘${word}’${josa(word, '이', '가').slice(word.length)} 들어간 말을 하나 떠올려 보고 다시 골라 보세요.`, 'miss');
          $('#word-choices .btn:not(:disabled)').focus({ preventScroll: true });
          chat('다른 뜻을 골라 보세요.');
          return;
        }
        $('#word-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
        b.classList.add('is-right');
        store.set('made', madeKey());
        remake = true;
        playMsg('word', `맞았어요! ${c}.`, 'good');
        $('#word-next').focus({ preventScroll: true });
        chat('맞았어요!', word, `${c}.`);
      });
      return b;
    }));
  };
  const drawMake = () => {
    if (grade > 2) { drawMeaning(); return; }
    const [syl] = topicAt(startOf(grade));
    const parts = partsOf(syl);
    const last = step >= parts.length;
    bigWord(syl);
    $('#word-title').textContent = '오늘의 글자를 만들어요';
    $('#word-hint').hidden = false;
    $('#word-hint').textContent = last ? `${parts.join(' + ')} = ${syl}` : `‘${syl}’의 ${josa(STEP[step], '을', '를')} 골라요.`;
    $('#word-tiles').classList.remove('tiles--line');
    $('#word-choices').classList.remove('choices--line', 'choices--rows');
    $('#word-tiles').replaceChildren(...parts.map((c, i) => {
      if (i < step) return hearTile(c, ' tile--in');
      const g = make('span', 'tile tile--gap', '');
      g.append(make('span', 'visually-hidden', `${STEP[i]} 빈칸`));
      return g;
    }));
    $('#word-next').textContent = grade > 1 ? '문장 풀러 가기' : '낱말 풀러 가기';
    if (last) return;
    playMsg('word', '');
    const right = parts[step];
    $('#word-choices').replaceChildren(...shuffle([right, ...shuffle(EASY[step].filter((c) => c !== right && !NEAR[right]?.includes(c))).slice(0, 2)]).map((c) => {
      const b = make('button', 'btn pick', c);
      b.setAttribute('aria-label', SOUND[c]);
      b.addEventListener('click', () => {
        if (newDay()) return;
        if (c !== right) {
          markMiss(b);
          playMsg('word', `괜찮아요. 위에 있는 ‘${syl}’에서 ${STEP[step]} 자리를 보고 같은 모양을 찾아보세요.`, 'miss');
          $('#word-choices .btn:not(:disabled)').focus({ preventScroll: true });
          chat(SOUND[c], '다른 것을 골라 볼까요?');
          return;
        }
        step += 1;
        if (step < parts.length) { drawMake(); $('#word-choices .btn').focus({ preventScroll: true }); chat(SOUND[c], `이제 ${josa(STEP[step], '을', '를')} 골라요.`); return; }
        $('#word-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
        b.classList.add('is-right');
        store.set('made', madeKey());
        remake = true;
        drawMake();
        playMsg('word', `맞았어요! ‘${syl}’가 되었어요.`.replace('’가', (syl.charCodeAt(0) - 0xac00) % 28 ? '’이' : '’가'), 'good');
        $('#word-next').focus({ preventScroll: true });
        chat(...parts.map((x) => SOUND[x]), syl, '맞았어요!');
      });
      return b;
    }));
  };
  const showArt = (q) => {
    slot.classList.toggle('is-drawing', !!q.drawing);
    slot.querySelectorAll('img').forEach((i) => i.remove());
    const img = new Image();
    img.alt = q.alt;
    watch(img);
    img.src = q.img;
    slot.append(img);
  };
  const drawWord = () => {
    showTopic();
    step = 0;
    if (making()) { $('#word-turn').textContent = grade > 2 ? '오늘의 낱말' : '오늘의 글자'; drawMake(); return; }
    playNo('word', daily[grade].words.length, DAILY_WORDS);
    $('#word-big').disabled = true;
    const q = quiz();
    const two = grade > 1;
    $('#word-title').textContent = grade > 2 ? '알맞은 말을 찾아요' : two ? '바르게 쓴 말을 찾아요' : '그림 보고 글자를 찾아요';
    $('#word-next').textContent = two ? '다음 문장' : '다음 낱말';
    if (q.late) bigWord(topicAt(at[grade])[0]); else showArt(q);
    $('#word-hint').hidden = false;
    $('#word-hint').textContent = q.ask ?? (two ? '어떤 말이 바를까요?' : q.hint);
    playMsg('word', '');
    $('#word-tiles').classList.toggle('tiles--line', two);
    $('#word-choices').classList.remove('choices--rows');
    $('#word-choices').classList.toggle('choices--line', two);
    if (two) rowsIfLong($('#word-choices'), [q.right, ...q.wrong]);
    if (two) {
      const g = make('span', 'blank', '');
      g.append(make('span', 'visually-hidden', '빈칸'));
      $('#word-tiles').replaceChildren(q.pre, g, q.post);
    } else $('#word-tiles').replaceChildren(...[...q.word].map((c, i) => {
      if (i !== q.gap) return hearTile(c);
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
    const two = grade > 1;
    if (b.textContent !== rightOf(q)) {
      wrongOn('word', `w:${grade}:${at[grade]}`);
      const again = two ? '다른 말을 골라 볼까요?' : '다른 글자를 골라 볼까요?';
      markMiss(b);
      playMsg('word', `괜찮아요. ${wordClue(itemOf(`w:${grade}:${at[grade]}`), grade, b.textContent, at[grade])}`, 'miss');
      $('#word-choices .btn:not(:disabled)').focus({ preventScroll: true });
      chat(...(two ? [] : [b.textContent]), again);
      return;
    }
    rightOn('word', `w:${grade}:${at[grade]}`);
    askedOn(`word${grade}`, at[grade]);
    $('#word-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
    b.classList.add('is-right');
    // 답을 알려 주는 그림은 맞힌 뒤에 보여 줍니다
    if (q.late) { $('#word-big').disabled = true; showArt(q); }
    if (two) $('#word-tiles .blank').replaceWith(make('span', 'blank blank--in', q.right));
    else $('#word-tiles').children[q.gap].replaceWith(hearTile(b.textContent, ' tile--in'));
    const got = two ? q.right : q.word;
    kept[grade].delete(got);
    kept[grade].add(got);
    store.set(KEPT[grade] ?? 'terms', grade > 2 ? [...new Set(Object.keys(TERMS).flatMap((g) => [...kept[g]]))] : [...kept[grade]]);
    changed();
    showKept();
    const p = spot(grade);
    const fresh = p < DAILY_WORDS && !daily[grade].words.includes(p);
    if (fresh) { daily[grade].words.push(p); saveDaily(); }
    const end = fresh && wordsDone() ? ` 오늘의 국어 끝!${allDone() ? ' 도장을 받았어요.' : ''}` : '';
    playMsg('word', `맞았어요!${two ? (grade === 2 ? ' 바르게 썼어요.' : '') : ` ${josa(q.word, '이에요', '예요')}.`}${end}`, 'good');
    $(end ? '#word-go' : '#word-next').focus({ preventScroll: true });
    if (end) finish('word', two ? q.full : `${josa(q.word, '이에요', '예요')}.`, allDone() ? STAMPED : '');
    chat(...(two ? [q.full] : [b.textContent, q.word]), ...(end ? [...ENDED('국어'), allDone() && '도장을 받았어요.'] : []));
  };
  $('#word-next').addEventListener('click', () => {
    if (newDay()) return;
    if (making()) { remake = false; store.set('made', madeKey()); } else nextWord();
    drawWord();
    if (listening) autoRead('word'); else if (grade === 1) chat(...askWord());
  });
  $('#word-topic').addEventListener('click', () => { remake = true; drawWord(); if (listening) autoRead('word'); else chat(...askMake()); });
  $('#word-big').addEventListener('click', () => talk([$('#word-big').textContent]));
  READ.word = () => talk(making() ? askMake() : grade > 2 ? [gapped(quiz().pre, quiz().post), quiz().ask] : grade === 2 ? [quiz().full, '바르게 쓴 말을 눌러요.'] : [...askWord(), '빈칸에 들어갈 글자를 눌러요.']);

  /* 셈. 학교에서 배우는 차례에 맞춰 학기마다 바뀝니다. 3학년까지는 답이 999를 넘지 않습니다
     1학년: 9까지의 셈, 2학기에는 10을 넘는 덧셈과 뺄셈
     2학년: 두 자리 수 더하기와 빼기, 2학기에는 곱셈구구까지
     3학년: 세 자리 수, 두 자리 수 곱하기 한 자리 수, 나눗셈. 2학기에는 더 큰 곱셈과 나머지가 있는 나눗셈
     4학년: 세 자리 수와 두 자리 수의 곱셈과 나눗셈, 2학기에는 분모가 같은 분수와 소수의 더하기와 빼기
     5학년: 분모가 다른 분수의 더하기와 빼기, 2학기에는 분수와 소수의 곱하기
     6학년: 분수와 소수를 자연수로 나누기, 2학기에는 분수와 소수로 나누기 */
  const OPS = { '+': ['+', '더하기'], '-': ['\u2212', '빼기'], '×': ['×', '곱하기'], '÷': ['÷', '나누기'] };
  let sum = { a: 3, b: 2, op: '+' };
  // 수를 읽는 말: 342는 '삼백'과 '사십이'로 나눠 읽습니다
  const DIGIT = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const upTo99 = (n) => `${n > 19 ? DIGIT[Math.floor(n / 10)] : ''}${n > 9 ? '십' : ''}${DIGIT[n % 10]}` || '영';
  const inWords = (n) => {
    if (typeof n === 'string' && n.includes('/')) {
      const [x, d] = n.split('_').at(-1).split('/').map(Number);
      const w = n.includes('_') ? parseInt(n, 10) : 0;
      return [...(w ? [`${upTo99(w)}${wa(w)}`] : []), `${upTo99(d)}분의`, ...inWords(x)];
    }
    if (typeof n === 'string') { const [w, dot] = n.split('.'); return [...(w > 99 ? inWords(w - (w % 100)) : []), `${upTo99(w % 100)}점`, ...[...dot].map((x) => DIGIT[x] || '영')]; }
    if (n > 999) return [...[[10000, '만'], [1000, '천']].map(([k, name]) => { const x = Math.floor(n / k) % 10; return x && `${x > 1 ? DIGIT[x] : ''}${name}`; }), ...(n % 1000 ? inWords(n % 1000) : [])].filter(Boolean);
    const h = Math.floor(n / 100);
    const t = Math.floor((n % 100) / 10);
    const small = `${t ? `${t > 1 ? DIGIT[t] : ''}십` : ''}${DIGIT[n % 10]}`;
    return n ? [h ? `${h > 1 ? DIGIT[h] : ''}백` : '', small].filter(Boolean) : ['영'];
  };
  const answer = () => work(sum);
  // 헷갈리기 쉬운 틀린 답
  const near = (q, g) => {
    const n = work(q);
    if (typeof q.a === 'string' || typeof q.b === 'string') {
      const [[x, d], [i, j], [k, l]] = [n, q.a, q.b].map(ratio);
      const keep = keeps(q);
      const swap = q.op === '×' ? [i * l, j * k] : q.op === '÷' ? [i * k, j * l] : [q.op === '+' ? i + k : Math.abs(i - k), j + l];
      const step = 1 / 10 ** Math.max(...[n, q.a, q.b].map((t) => (String(t).split('.')[1] ?? '').length));
      const all = FRAC.test(`${q.a} ${q.b}`)
        ? [swap, [x + 1, d], [x - 1, d], [x + d, d], [x - d, d], [x + 2, d], [x * 2 + 1, d * 2]].filter(([t]) => t > 0).map(([t, y]) => asFrac(t, y, keep))
        : [x / d + step, x / d - step, x / d + step * 2, x / d + step * 10, x / d - step * 10, ...('×÷'.includes(q.op) ? [(x / d) * 10, x / d / 10] : [])].map(asDot);
      const of = (t) => ratio(t).reduce((u, v) => u / v);
      return shuffle([...new Set(all)].filter((t) => of(t) > 0 && !String(t).includes('e') && Math.abs(of(t) - of(n)) > 1e-9 && (ratio(t)[1] < 100 || String(t).includes('.'))));
    }
    if (typeof n === 'string') {
      const [whole, left] = n.split('⋯').map(Number);
      const say = (w, r) => (r ? `${w}⋯${r}` : w);
      return shuffle([...new Set([say(whole, left + 1 < q.b ? left + 1 : left - 1), say(whole + 1, left), say(whole - 1, left), whole])].filter((x) => x !== n && x !== 0 && !String(x).startsWith('0')));
    }
    const small = g === 1 && q.a < 10 && n < 10;
    const all = g === 1 ? [n + 1, n - 1, n + 2, n - 2, ...(n > 12 ? [n - 10] : [])] : q.op === '÷' ? [n + 1, n - 1, n + 2, n - 2] : g > 2 ? (q.op === '×' ? [n + 10, n - 10, n + q.a, n - q.a, n + 20, n - 20] : [n + 10, n - 10, n + 100, n - 100, n + 1, n - 1]) : q.op === '×' ? [n + q.a, n - q.a, n + q.b, n - q.b, n + 1, n + 2] : [n + 10, n - 10, n + 1, n - 1, n + 2];
    return shuffle([...new Set(all)].filter((x) => x >= (g === 1 ? 0 : 1) && x < (small ? 10 : g > 3 ? 1e5 : 1000) && x !== n));
  };
  // 9까지의 셈은 숫자판에서, 더 큰 셈은 네 답 가운데에서 고릅니다
  const keypad = () => grade === 1 && sum.a < 10 && answer() < 10;
  const options = () => (keypad() ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : shuffle([answer(), ...near(sum, grade).slice(0, 3)]));
  const sumKey = () => sum.key ?? `s:${grade}:${sum.a}${sum.op}${sum.b}`;
  const drawSum = () => {
    const { a, b, op } = sum;
    const [sign, name] = OPS[op];
    $('#sum').replaceChildren(faced('span', 'tile', a), make('span', 'sum__op', sign), faced('span', 'tile', b), make('span', 'sum__op', '='), make('span', 'tile tile--gap', '?'));
    $('#sum').setAttribute('role', 'img');
    $('#sum').setAttribute('aria-label', `${aloud(a)} ${name} ${aloud(b)}`);
    // 딸기로 셀 수 있는 셈은 딸기를 함께 보여 줍니다
    const berries = !sum.tale && grade === 1 && a < 19 && b < 10;
    $('#numbers').classList.toggle('numbers--four', !keypad() && grade < 2);
    $('#numbers').classList.toggle('numbers--pad', grade > 1);
    $('#numbers').setAttribute('aria-label', grade > 1 ? '답 쓰기' : '답 고르기');
    $('#math-berries').classList.toggle('berries--many', a + (op === '+' ? b : 0) > 9);
    $('#sum').classList.toggle('sum--long', a > 99 || (grade > 3 && !FRAC.test(`${a} ${b}`)));
    $('#sum').classList.toggle('sum--huge', grade > 3 && String(a).length + String(b).length > 4 && !FRAC.test(`${a} ${b}`));
    $('#numbers').replaceChildren(...(grade > 1 ? [sumPad()] : options().map(numberKey)));
    // 이야기로 된 셈은 식을 스스로 세우도록, 맞힌 뒤에 식을 보여 줍니다
    $('#sum').hidden = !!sum.tale;
    $('#math-tale').hidden = !sum.tale;
    $('#math-tale').replaceChildren(...worded(sum.tale ?? ''));
    drawStoryArt('math', sum.art);
    playMsg('math', grade > 1 ? PAD_HELP[typesSum(sum)] : String(answer()).includes('⋯') ? '⋯ 뒤의 수는 나머지예요. 종이에 써서 풀어도 좋아요.' : sum.tale ? '이야기를 읽고 알맞은 식을 세워요.' : !berries ? '답을 눌러요. 종이에 써서 풀어도 좋아요.' : op === '-' ? '흐린 딸기는 빼고 세어요.' : '딸기를 모두 세어도 좋아요.');
    // 1학년은 딸기를 세고, 큰 수를 푸는 학년은 셈을 크게 봅니다
    if (!berries) $('#math-scene').append($('#sum')); else $('#math-sheet').prepend($('#sum'));
    const bunch = (n, gone = 0) => { const g = make('span', 'berries__bunch', ''); g.append(...Array.from({ length: n }, (_, i) => { const e = new Image(); e.src = 'images/s/snack-0.webp'; e.alt = ''; e.width = 256; e.height = 256; if (i >= n - gone) e.className = 'is-gone'; return e; })); return g; };
    $('#math-berries').hidden = !berries;
    $('#math-berries').replaceChildren(...(!berries ? [] : op === '-' ? [bunch(a, b)] : [bunch(a), make('span', 'sum__op', '+'), bunch(b)]));
    playNo('math', daily[grade].sums, DAILY_SUMS);
    // 이야기 문제는 식을 먼저 세워 보도록, 한 번 틀린 뒤에 보여 줍니다
    showSee('math', sum.tale ? null : seeSum(sum, grade), () => drawn(`${a} ${sign} ${b}`));
  };
  const seeTale = () => { if (sum.tale) showSee('math', seeSum(sum, grade), () => worded(sum.tale)); };
  /* 눈으로 보기: 막대를 밀면 그림이 바뀌며 셈과 도형의 까닭을 보여 줍니다. 그림은 see.js에서 그립니다 */
  let seen = null;
  const drawSee = () => {
    const k = Number($('#see-at').value);
    const [pic, say] = seen.draw(k);
    $('#see-pic').innerHTML = pic;
    $('#see-say').textContent = say;
    $('#see-back').disabled = !k;
    $('#see-on').disabled = k >= seen.n;
  };
  const seeSum = (q, g) => window.SEE?.sum(q, g) ?? null;
  // 단추에 보여 줄 그림을 이어 둡니다. 그림이 없는 문제에서는 단추가 숨습니다
  const showSee = (at, make, title) => {
    const b = $(`#${at}-see`);
    b.hidden = !make;
    b.onclick = make && (() => {
      seen = make;
      $('#see-ask').replaceChildren(...title());
      $('#see-at').max = seen.n;
      $('#see-at').value = 0;
      drawSee();
      $('#see').showModal();
    });
  };
  const seeMove = (by) => { $('#see-at').value = Number($('#see-at').value) + by * Math.max(1, Math.round(seen.n / 10)); drawSee(); };
  $('#see-at').addEventListener('input', drawSee);
  $('#see-back').addEventListener('click', () => seeMove(-1));
  $('#see-on').addEventListener('click', () => seeMove(1));
  $('#see-close').addEventListener('click', () => $('#see').close());
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  /* 지금 몇 학기인지. 어른이 고르면 그대로 따르고, 아니면 날짜를 봅니다(9월부터 2월까지 2학기).
     12월부터 2월 사이에 처음 온 1학년은 곧 입학할 아이로 보고 1학기 셈을 냅니다 */
  const autoTerm = (g) => {
    const now = new Date();
    const m = now.getMonth() + 1;
    if (m > 2 && m < 9) return 1;
    if (g > 1 || (m > 8 && m < 12)) return 2;
    const y = now.getFullYear() - (m < 3 ? 1 : 0);
    return store.get('pre', null)?.on !== true && [...stamps, ...list('habitDays')].some((k) => { const [a, b] = k.split('-').map(Number); return a === y && b > 2 && b < 12; }) ? 2 : 1;
  };
  const chosenTerm = (g = grade) => { const [at, v] = String(store.get('level', '')).split(':').map(Number); return at === g && [1, 2].includes(v) ? v : 0; };
  const term = (g = grade) => chosenTerm(g) || autoTerm(g);
  const SUM_ABOUT = { 1: ['9까지 더하기와 빼기', '10이 넘는 더하기와 빼기'], 2: ['두 자리 수 더하기와 빼기', '두 자리 수와 곱셈구구'], 3: ['세 자리 수와 나눗셈', '큰 곱셈과 나머지'], 4: ['큰 수 곱하기와 나누기', '분수와 소수 더하기와 빼기'], 5: ['분모가 다른 분수 더하기와 빼기', '분수와 소수 곱하기'], 6: ['분수와 소수를 자연수로 나누기', '분수와 소수로 나누기'] };
  // 분자와 분모를 더 나눌 수 없는 진분수
  const pure = (d) => { let n; do n = rand(1, d - 1); while (gcd(n, d) > 1); return n; };
  const less = (x, y) => { const [[a, b], [c, d]] = [ratio(x), ratio(y)]; return a * d < c * b; };
  // 빼기는 큰 수가 앞에 오게 합니다
  const lined = (a, b, op) => (op === '-' && less(a, b) ? { a: b, b: a, op } : { a, b, op });
  const randomSum = (op, g) => {
    const second = term(g) === 2;
    if (g === 4 && !second) {
      if (op === '×') return { a: rand(101, 999), b: rand(11, 99), op };
      const b = rand(11, 49);
      const much = rand(2, Math.min(40, Math.floor(999 / b) - 1));
      return { a: b * much + (rand(1, 3) === 1 ? 0 : rand(1, b - 1)), b, op };
    }
    if (g === 4) {
      let q;
      if (rand(1, 2) === 1) {
        const d = rand(5, 12);
        const whole = rand(1, 3) === 1 ? `${rand(1, 4)}_` : '';
        do q = lined(`${whole}${rand(1, d - 1)}/${d}`, `${rand(1, d - 1)}/${d}`, op); while (work(q) <= 0);
        return q;
      }
      const p = 10 ** rand(1, 2);
      const dot = () => { let n; do n = rand(p === 10 ? 2 : 11, p === 10 ? 99 : 499); while (!(n % 10)); return asDot(n / p); };
      do q = lined(dot(), dot(), op); while (work(q) <= 0);
      return q;
    }
    if (g === 5 && !second) {
      let q;
      do {
        const [d, e] = [rand(2, 12), rand(2, 12)];
        if (d === e || (d * e) / gcd(d, e) > 40) continue;
        q = lined(`${rand(1, 4) === 1 ? `${rand(1, 3)}_` : ''}${pure(d)}/${d}`, `${pure(e)}/${e}`, op);
      } while (!q || work(q) <= 0);
      return q;
    }
    if (g === 5) {
      const kind = rand(1, 4);
      const d = rand(3, 9);
      if (kind === 1) return { a: `${pure(d)}/${d}`, b: rand(2, 9), op };
      if (kind === 2) { const e = rand(2, 9); return { a: `${pure(d)}/${d}`, b: `${pure(e)}/${e}`, op }; }
      const dot = (lo, hi) => { let n; do n = rand(lo, hi); while (!(n % 10)); return asDot(n / 10); };
      return { a: dot(2, 99), b: kind === 3 ? rand(2, 9) : dot(2, 29), op };
    }
    if (g === 6) {
      const kind = rand(1, 2);
      const d = rand(3, 9);
      if (kind === 1 && !second) return { a: `${rand(1, 4) === 1 ? `${rand(1, 2)}_` : ''}${pure(d)}/${d}`, b: rand(2, 9), op };
      if (kind === 1) { const e = rand(2, 9); let q; do q = { a: `${pure(d)}/${d}`, b: `${pure(e)}/${e}`, op }; while (q.a === q.b); return q; }
      let b;
      let n;
      do [b, n] = [rand(2, second ? 29 : 9), rand(11, 99)]; while (!(b % 10) || !(n % 10) || !((b * n) % 10));
      return second ? { a: asDot((b * n) / 100), b: asDot(b / 10), op } : { a: asDot((b * n) / 10), b, op };
    }
    if (g === 3) {
      if (op === '÷') {
        const b = rand(2, 9);
        if (!second) return { a: b * rand(2, 9), b, op };
        // 셋 가운데 하나는 나누어떨어지는 세 자리 수, 나머지는 나머지가 있는 두 자리 수입니다
        if (rand(1, 3) === 1) return { a: b * rand(Math.ceil(101 / b), Math.floor(999 / b)), b, op };
        const a = rand(b * 2 + 1, 99);
        return a % b ? { a, b, op } : { a: a - 1, b, op };
      }
      if (op === '×') {
        if (!second) return { a: rand(12, 99), b: rand(2, 9), op };
        if (rand(1, 2) === 1) { const a = rand(101, 330); return { a, b: rand(2, Math.min(9, Math.floor(999 / a))), op }; }
        const a = rand(11, 60);
        return { a, b: rand(11, Math.min(60, Math.floor(999 / a))), op };
      }
      if (op === '+') { const a = rand(101, 898); return { a, b: rand(101, 999 - a), op }; }
      const a = rand(211, 999);
      return { a, b: rand(101, a - 10), op };
    }
    if (g === 2) {
      if (op === '×') return { a: rand(2, 9), b: rand(1, 9), op };
      const short = !second && rand(1, 3) === 1;
      if (op === '+') { const a = rand(11, 88); return { a, b: short ? rand(2, 9) : rand(11, 99 - a), op }; }
      const a = rand(21, 99);
      return { a, b: short ? rand(2, 9) : rand(11, a - 1), op };
    }
    if (second) {
      const kind = rand(1, 6);
      // 10을 만들거나 10에서 빼는 셈
      if (kind === 1) { const n = rand(1, 9); return op === '+' ? { a: n, b: 10 - n, op } : { a: 10, b: n, op }; }
      // 받아올림과 받아내림이 없는 두 자리 수와 한 자리 수
      if (kind === 2) { const ten = rand(2, 9) * 10; const u = rand(2, 9); const v = rand(1, u - 1); return op === '+' ? { a: ten + v, b: u - v, op } : { a: ten + u, b: v, op }; }
      const a = rand(2, 9);
      const b = rand(11 - a, 9);
      return op === '+' ? { a, b, op } : { a: a + b, b, op };
    }
    const big = rand(2, 9);
    const part = rand(1, big - 1);
    return op === '+' ? { a: part, b: big - part, op } : { a: big, b: part, op };
  };
  // 오늘의 셈은 배우는 셈을 번갈아 냅니다. 아이가 직접 고르면 고른 셈만 냅니다
  const turns = () => (grade === 1 || (grade === 2 && term() === 1) ? ['+', '-', '+', '-'] : grade === 2 ? ['+', '-', '×', '×'] : grade === 3 ? ['+', '-', '×', '÷'] : { 4: ['×÷×÷', '+-+-'], 5: ['+-+-', '××××'], 6: ['÷÷÷÷', '÷÷÷÷'] }[grade][term() - 1].split(''));
  // 오늘 나온 셈은 다시 내지 않습니다. 틀려서 다시 풀 셈도 ‘틀린 문제’에서 나오니 뺍니다
  const seenSums = () => { const x = store.get('sums', {}) || {}; return x.day === today() && Array.isArray(x.seen) ? x.seen : []; };
  // 지난 사흘 동안 나온 셈
  const oldSums = () => { const x = dict('sums'); const old = Array.isArray(x.old) ? x.old : []; return x.day === today() ? old : [Array.isArray(x.seen) ? x.seen : [], ...old].slice(0, 3); };
  const keepSums = (seen) => store.set('sums', { day: today(), old: oldSums(), seen });
  const sawSum = (k) => keepSums([...new Set([...seenSums(), k])]);
  // 이야기로 나오는 셈도 같은 셈이니, 오늘 것은 다시 내지 않고 앞뒤 사흘 것은 되도록 뺍니다
  const taleSum = (n) => { const q = taleNow(n); return `s:${grade}:${q.a}${q.op}${q.b}`; };
  const freshSum = (op) => {
    const seen = new Set([...seenSums(), taleSum(0), ...Object.entries(dict('missed')).filter(([, m]) => m[0] < GAPS.length).map(([k]) => k)]);
    const old = new Set([...oldSums().flat(), ...[-3, -2, -1, 1, 2, 3].map(taleSum)]);
    for (let i = 0; i < 4000; i += 1) {
      sum = randomSum(op, grade);
      if (!seen.has(sumKey()) && (i >= 2000 || !old.has(sumKey()))) { sawSum(sumKey()); return sum; }
    }
    // 이 셈을 하루에 모두 풀었으면 처음부터 다시 냅니다
    const last = seenSums().at(-1);
    keepSums(seenSums().filter((k) => !(k.startsWith(`s:${grade}:`) && k.includes(op))));
    do sum = randomSum(op, grade); while (sumKey() === last);
    sawSum(sumKey());
    return sum;
  };
  let picked = false;
  const newSum = () => {
    const at = daily[grade].sums;
    if (!picked && at === DAILY_SUMS - 1) {
      // 하루의 마지막 셈은 이야기로 냅니다. 어떤 셈인지 알려 주지 않게 고른 표시를 지웁니다
      document.querySelectorAll('input[name="op"]').forEach((x) => { x.checked = false; });
      sum = { ...taleNow() };
      drawSum();
      return;
    }
    // 이야기로 푸는 셈은 앞의 세 문제에서 하나 뺍니다
    const ops = turns();
    const cut = ops.lastIndexOf(taleNow().op);
    ops.splice(cut < 0 ? ops.length - 1 : cut, 1);
    const said = $('input[name="op"]:checked')?.value;
    const op = !picked && !sumsDone() ? ops[at] : said ?? ops[0];
    document.querySelectorAll('input[name="op"]').forEach((x) => { x.checked = x.value === op; });
    sum = freshSum(op);
    drawSum();
  };
  /* 2학년부터는 보기에서 고르지 않고 숫자판으로 답을 씁니다. 분수는 자연수, 분자, 분모 칸이 따로이고, 자연수끼리의 나눗셈은 몫과 나머지를 씁니다.
     on.right는 맞았을 때, on.miss는 틀렸을 때, on.say는 칸을 덜 채웠거나 크기는 같은데 꼴이 다를 때 부릅니다 */
  // 3학년 1학기에는 나머지를 아직 배우지 않아 몫 칸만 둡니다
  const typesSum = (q) => (FRAC.test(`${q.a} ${q.b}`) ? 'frac' : typeof q.a === 'number' && typeof q.b === 'number' && q.op === '÷' && (grade !== 3 || term() === 2 || String(work(q)).includes('⋯')) ? 'left' : 'num');
  const padOf = (q, on) => {
    const kind = typesSum(q);
    const right = String(work(q));
    const spots = { num: [['답', 6]], left: [['몫', 4], ['나머지', 3]], frac: [['자연수', 3], ['분자', 3], ['분모', 3]] }[kind];
    const typed = spots.map(() => '');
    let at = kind === 'frac' ? 1 : 0;
    let missed = 0;
    let over = false;
    const wrap = make('div', 'pad', '');
    const line = make('div', `pad__line pad__line--${kind}`, '');
    const boxes = spots.map(([name], i) => { const b = make('button', 'pad__box', ''); b.type = 'button'; b.addEventListener('click', () => { at = i; show(); }); b.dataset.name = name; return b; });
    const show = () => boxes.forEach((b, i) => { b.textContent = typed[i]; b.classList.toggle('is-on', i === at && !over); b.setAttribute('aria-label', `${b.dataset.name} 칸, ${typed[i] || '비어 있음'}`); b.setAttribute('aria-pressed', i === at); });
    const type = (c) => {
      if (over) return;
      const v = typed[at];
      if (c === '.') { if (v && !v.includes('.')) typed[at] += c; } else if (v.length < spots[at][1] + (v.includes('.') ? 1 : 0)) typed[at] = v === '0' ? c : v + c;
      show();
    };
    const wipe = () => { if (over) return; if (!typed[at] && at) at -= 1; else typed[at] = typed[at].slice(0, -1); show(); };
    const step = () => { at = (at + 1) % spots.length; show(); };
    // 쓴 답을 문제의 답과 같은 꼴의 글로 바꿉니다. 덜 쓰면 어느 칸이 비었는지 말합니다
    const read = () => {
      const [a, b, c] = typed.map((v) => v.replace(/\.$/, ''));
      if (kind === 'num') return a ? { v: String(Number(a)) } : { say: '답을 써 주세요.' };
      if (kind === 'left') return a ? { v: Number(b) ? `${Number(a)}⋯${Number(b)}` : String(Number(a)) } : { say: '몫을 써 주세요.' };
      if (!b && !c) return Number(a) ? { v: String(Number(a)) } : { say: '분자와 분모를 써 주세요.' };
      if (!b || !Number(c)) return { say: `${b ? '분모' : '분자'}를 써 주세요.` };
      return { v: `${Number(a) ? `${Number(a)}_` : ''}${Number(b)}/${Number(c)}` };
    };
    const check = () => {
      if (over || newDay()) return;
      const { v, say: tell } = read();
      if (tell) { on.say(tell); return; }
      // 4학년은 약분을 아직 배우지 않아 답을 그대로 두지만, 더 약분해서 쓴 답도 맞습니다
      const same = kind === 'frac' && (() => { const [[n, d], [x, y]] = [v, right].map(ratio); const bottom = (s) => Number(s.split('/')[1] ?? 1); return n * y === x * d && !(typed[1] && Number(typed[1]) >= Number(typed[2])) && bottom(v) <= bottom(right); })();
      if (v === right || same) { over = true; show(); boxes.forEach((b) => b.classList.add('is-right')); wrap.querySelectorAll('button').forEach((b) => { b.disabled = true; }); on.right(); return; }
      if (kind === 'frac') {
        const [[n, d], [x, y]] = [v, right].map(ratio);
        if (n * y === x * d) { on.say(Number(typed[1]) >= Number(typed[2]) && typed[2] ? '크기는 맞아요! 가분수를 대분수나 자연수로 바꿔 써 보세요.' : '크기는 맞아요! 더 약분해서 써 보세요.'); return; }
      }
      missed += 1;
      typed.fill('');
      at = kind === 'frac' ? 1 : 0;
      show();
      // 세 번 틀리면 답을 알려 주고 스스로 써 보게 합니다
      on.miss(missed > 2 ? `답은 ${aloud(right)}${/[2459]$/.test(aloud(right)) ? '예요' : '이에요'}. 종이에 다시 풀어 보고 써 보세요.` : `괜찮아요. ${mathTip(q, grade, missed)}`);
    };
    if (kind === 'frac') { const bar = make('span', 'pad__frac', ''); bar.append(boxes[1], boxes[2]); line.append(boxes[0], bar); } else line.append(...(kind === 'left' ? [boxes[0], make('span', 'pad__dots', '⋯'), boxes[1]] : boxes));
    const keys = make('div', 'pad__keys', '');
    const key = (label, go, cls = '') => { const b = make('button', `btn ${cls}`, label); b.type = 'button'; b.addEventListener('click', go); return b; };
    const point = kind === 'num' && right.concat(q.a, q.b).includes('.');
    keys.append(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => key(String(n), () => type(String(n)))), key('지우기', wipe, 'pad__more'), ...(kind === 'num' ? (point ? [key('.', () => type('.'), 'pad__more')] : []) : [key('다음 칸', step, 'pad__more')]), key('확인', check, 'pad__ok'));
    if (point) keys.querySelector('.pad__more + .pad__more').setAttribute('aria-label', '소수점');
    keys.classList.toggle('pad__keys--two', kind === 'num' && !point);
    wrap.append(line, keys);
    // 컴퓨터에서는 글자판으로도 씁니다
    wrap.press = (e) => {
      if (/^[0-9]$/.test(e.key)) type(e.key); else if (e.key === '.' && point) type('.'); else if (e.key === 'Backspace') wipe(); else if (e.key === 'Enter' && !e.target.closest?.('button, a')) check(); else return;
      e.preventDefault();
    };
    show();
    return wrap;
  };
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]') || e.target.closest?.('input, textarea, select')) return;
    [...document.querySelectorAll('.pad, .spell')].find((x) => x.checkVisibility?.() ?? x.offsetParent)?.press(e);
  });
  const PAD_HELP = { frac: '자연수가 없으면 앞 칸은 비워요.', left: '나머지가 없으면 비워 두어요.', num: '숫자를 눌러 답을 써요. 종이에 풀어도 좋아요.' };
  const heard = (n) => (String(n).includes('⋯') ? n.split('⋯').flatMap((x, i) => [...(i ? ['나머지'] : []), ...inWords(Number(x))]) : inWords(n));
  // 맞힌 뒤에 하는 일. 보기를 고른 때와 숫자판으로 쓴 때가 같습니다
  const solved = (n) => {
      rightOn('math', sumKey());
      $('#numbers').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
      $('#sum').hidden = false;
      $('#sum .tile--gap').replaceWith(faced('span', 'tile tile--in', n));
      $('#sum').setAttribute('aria-label', `${aloud(sum.a)} ${OPS[sum.op][1]} ${aloud(sum.b)}, 답은 ${aloud(n)}`);
      const fresh = !sumsDone();
      if (fresh) { daily[grade].sums += 1; saveDaily(); }
      const end = fresh && sumsDone() ? ` 오늘의 수학 끝!${allDone() ? ' 도장을 받았어요.' : ''}` : '';
      playMsg('math', `맞았어요! 답은 ${aloud(n)}.${end}`, 'good');
      $(end ? '#math-go' : '#math-next').focus({ preventScroll: true });
      if (end) finish('math', `맞았어요! 답은 ${aloud(n)}.`, allDone() ? STAMPED : '');
      chat('맞았어요! 답은', ...heard(n), ...(end ? [...ENDED('수학'), allDone() && '도장을 받았어요.'] : []));
  };
  const numberKey = (n) => {
    const b = faced('button', 'btn', n);
    if (typeof n === 'string') b.setAttribute('aria-label', aloud(n));
    b.addEventListener('click', () => {
      if (newDay()) return;
      if (n !== answer()) {
        wrongOn('math', sumKey());
        seeTale();
        markMiss(b);
        playMsg('math', `괜찮아요. ${mathTip(sum, grade, $('#numbers').querySelectorAll('.is-no').length)}`, 'miss');
        $('#numbers .btn:not(:disabled)').focus({ preventScroll: true });
        return;
      }
      b.classList.add('is-right');
      solved(n);
    });
    return b;
  };
  const sumPad = () => padOf(sum, { right: () => solved(answer()), miss: (m) => { wrongOn('math', sumKey()); seeTale(); playMsg('math', m, 'miss'); }, say: (m) => playMsg('math', m, 'tell') });
  READ.math = () => talk(sum.tale ? [sum.tale] : [...inWords(sum.a), OPS[sum.op][1], ...inWords(sum.b), '얼마일까요?']);
  $('#math-next').addEventListener('click', () => { if (newDay()) return; newSum(); autoRead('math'); });
  document.querySelectorAll('input[name="op"]').forEach((r) => r.addEventListener('change', () => { picked = true; newSum(); autoRead('math'); }));
  $('#op-add').checked = true;

  /* 과목: 하루에 3문제씩, 날마다 다음 묶음으로 넘어갑니다 */
  let subject = SUBJECTS[grade][0];
  let moreAt = 0;
  const rowAt = () => { const t = turnOf(subject); return t[(startMore() + moreAt) % t.length]; };
  const moreRow = () => subject.rows[rowAt()];
  const moreKey = () => `m:${subject.id}:${rowAt()}`;
  const startMore = () => firstIn(subject.id, turnOf(subject).length, DAILY_MORE);
  /* 영어는 하루 세 문제가 저마다 다릅니다: 읽고 뜻 고르기, 듣고 고르기, 낱말 순서 맞추기.
     소리를 낼 수 없는 기기에서는 듣기 대신 읽고 고릅니다. 순서는 설명에 적힌 예문의 첫 문장으로 냅니다 */
  const firstLine = (row) => {
    const [, en, ko] = /^([^가-힣]+?)\s+([가-힣0-9].*)$/.exec(row[4]) ?? [];
    if (!en) return null;
    const cut = (s) => s.match(/[^.!?]+[.!?]+/g)?.map((x) => x.trim()) ?? [];
    const [e, k] = [cut(en), cut(ko)];
    // 영어와 우리말의 문장 수가 같을 때만 첫 문장끼리 짝이 맞습니다
    const line = e.length === k.length ? e.map((x, i) => [x, k[i]]).find(([x]) => x.split(' ').length > 2) : null;
    return line && line[0].split(' ').length < 8 ? line : null;
  };
  const englishWay = () => (!isEnglish(subject.id) ? '' : moreAt % 3 === 1 && canSpeak ? 'hear' : moreAt % 3 === 2 && firstLine(moreRow()) ? 'order' : 'read');
  const moreLead = () => {
    const n = daily.more[subject.id].length;
    playBar('more', n, DAILY_MORE);
    $('#more-go').hidden = !moreDone(subject.id);
    toNext('#more-go');
  };
  const drawStory = (box, story) => {
    $(box).hidden = !story;
    $(box).classList.toggle('story--flow', story?.length > 5);
    $(box).replaceChildren(...(story ?? []).map((t) => { const e = make('span', '', ''); e.append(...knit(`${t} `)); return e; }));
  };
  // 이야기 그림: 자리가 넉넉하면 글 위에 크게, 모자라면 글 옆에 작게 둡니다. 글과 답이 화면 밖으로 밀리지 않게 하려는 것입니다
  const storyArt = {};
  const cardAt = (at) => $(at === 'math' ? '#math-tale' : `#${at}-story`);
  const placeStory = (at) => {
    const [pic, card, art] = [$(`#${at}-pic`), cardAt(at), storyArt[at]];
    if (!art || card.hidden || !card.offsetHeight) return;
    const scene = card.parentElement;
    const over = scene.classList.contains('is-over');
    const next = over ? pic.offsetHeight >= 110 : scene.clientHeight - card.offsetHeight >= 140;
    if (next === over && art.parentElement) return;
    scene.classList.toggle('is-over', next);
    pic.hidden = !next;
    if (next) pic.replaceChildren(art); else card.prepend(art);
  };
  const drawStoryArt = (at, spec) => {
    const scene = cardAt(at).parentElement;
    scene.classList.remove('is-over');
    storyArt[at] = null;
    if (at === 'math') $('#math-pic').hidden = true;
    if (!spec) return;
    const i = new Image();
    i.alt = '';
    i.className = 'story__pic';
    i.src = LOOK.src(spec);
    storyArt[at] = i;
    cardAt(at).prepend(i);
    placeStory(at);
  };
  if (window.ResizeObserver) ['more', 'again', 'math'].forEach((at) => new ResizeObserver(() => placeStory(at)).observe(cardAt(at).parentElement));
  const drawMore = () => {
    const [ask, right, w1, w2, , spec, story] = moreRow();
    // 영어 그림은 뜻을 알려 주므로, 뜻을 물을 때는 맞힌 뒤에 보여 줍니다
    const look = story || (isEnglish(subject.id) && englishWay() !== 'order') ? '' : spec;
    drawStory('#more-story', story);
    const english = isEnglish(subject.id);
    const pic = ask[0] === '@' ? ask.slice(1) : '';
    const way = englishWay();
    // 보기 셋이 모두 그림으로 있으면 셋을 나란히 보여 줍니다. 차례는 보기와 상관없습니다
    const trio = !english && !story ? LOOK.trio(moreRow()) : null;
    $('#more').dataset.way = way;
    $('#more').classList.toggle('has-line', way === 'order' && !!look);
    $('#more-title').textContent = subject.name;
    showSee('more', /^look/.test(subject.id) ? window.SEE?.ask(ask, spec) : null, () => worded(ask));
    $('#more-pic').replaceChildren();
    $('#more-pic').hidden = way === 'order' ? !look : way === 'hear' || (!pic && !look && !trio);
    if (trio) $('#more-pic').append(...trio.map((x) => { const i = new Image(); i.alt = ''; i.src = LOOK.src(x); return i; }));
    $('#more-pic').classList.toggle('is-trio', !!trio);
    drawStoryArt('more', story && spec);
    $('#more-art').hidden = !!(pic || look || story || english || trio);
    $('#more-art').replaceChildren(artOf(subject.id));
    $('#more').classList.toggle('has-bunny', !pic && !look && !story && !trio);
    if (look) { const i = new Image(); i.alt = LOOK.alt(look); i.src = LOOK.src(look); $('#more-pic').append(i); }
    if (pic && way === 'read') { const i = new Image(); i.alt = '영어로 무엇일까요? 그림'; i.width = 480; i.height = 416; watch(i); i.src = wordPic(pic); $('#more-pic').append(i); }
    $('#more-word').hidden = !english || (!!pic && way === 'read');
    $('#more-word').textContent = way === 'hear' ? '듣기' : way === 'order' ? '' : english && !pic ? ask : '';
    $('#more-word').disabled = !canSpeak;
    // 한 낱말이 길면(environment) 좁은 화면에서 두 줄로 쪼개지지 않게 글자를 줄입니다
    $('#more-word').classList.toggle('more__word--long', english && !pic && /^[a-z]{10,}$/i.test(ask));
    $('#more-word').lang = way === 'hear' ? 'ko' : 'en';
    $('#more-word').classList.toggle('more__word--hear', way === 'hear');
    $('#more-word').classList.toggle('more__word--line', way === 'order');
    $('#more-say').hidden = english && !pic && !canSpeak;
    $('#more-choices').setAttribute('aria-label', way === 'order' ? '낱말 고르기' : '답 고르기');
    if (way === 'order') { openFirst(false); drawOrder(); moreLead(); return; }
    $('#more-ask').replaceChildren(...worded(!english ? ask : way === 'hear' ? (pic ? '잘 듣고, 들은 낱말을 골라요.' : '잘 듣고, 알맞은 뜻을 골라요.') : pic ? '그림을 영어로 하면 무엇일까요?' : '무슨 뜻일까요?'));
    playMsg('more', '');
    playNo('more', daily.more[subject.id].length, DAILY_MORE);
    const all = [right, w1, w2];
    $('#more-choices').classList.toggle('choices--rows', needRows(all) && !pic);
    $('#more-choices').replaceChildren(...shuffle(all).map((c) => {
      const b = written('button', 'btn pick', c);
      b.value = c;
      if (pic) b.lang = 'en';
      b.addEventListener('click', () => pickMore(b, c));
      return b;
    }));
    openFirst(grade > 2 && !!window.MORE.think[subject.id]?.has(rowAt()));
    moreLead();
  };
  // 까닭을 묻는 문제는 보기를 보기 전에 먼저 생각해 보게 합니다. 보기가 보이면 고르기만 하게 되기 때문입니다
  const openFirst = (wait) => { $('#more-open').hidden = !wait; $('#more-choices').hidden = wait; $('#more').classList.toggle('is-think', wait); if (wait) playMsg('more', '보기를 보기 전에 먼저 생각해서 말해 보세요.'); };
  $('#more-open').addEventListener('click', () => { openFirst(false); playMsg('more', ''); $('#more-choices .btn').focus({ preventScroll: true }); });
  // 예문은 영어 문장과 우리말 뜻이 이어져 있어, 영어 부분만 영어 목소리로 읽습니다
  const inEnglish = (row) => (row[0][0] === '@' ? row[1] : row[0]);
  // 낱말 순서 맞추기: 낱말을 차례대로 누르면 위에 문장이 이어집니다
  const drawOrder = () => {
    const [en, ko] = firstLine(moreRow());
    const words = en.replace(/[.!?]$/, '').split(' ');
    const end = en.at(-1);
    let at = 0;
    $('#more-word').textContent = '\u00a0';
    $('#more-ask').replaceChildren(make('span', '', `‘${ko}’`), document.createElement('br'), '영어 문장이 되게 차례대로 눌러요.');
    playMsg('more', '');
    playNo('more', daily.more[subject.id].length, DAILY_MORE);
    $('#more-choices').classList.remove('choices--rows');
    let mixed = shuffle(words);
    while (new Set(words).size > 1 && mixed.join() === words.join()) mixed = shuffle(words);
    $('#more-choices').replaceChildren(...mixed.map((w) => {
      const b = make('button', 'btn pick', w);
      b.type = 'button';
      b.value = w;
      b.lang = 'en';
      b.addEventListener('click', () => {
        if (newDay()) return;
        if (w !== words[at]) {
          wrongOn(subject.id, moreKey());
          b.classList.remove('is-shy');
          void b.offsetWidth;
          b.classList.add('is-shy');
          playMsg('more', at ? '그 낱말은 아직이에요. 다음에 올 낱말을 찾아보세요.' : `첫 낱말은 ‘${words[0][0]}’로 시작해요.`, 'miss');
          return;
        }
        at += 1;
        b.disabled = true;
        b.classList.add('is-used');
        $('#more-word').textContent = words.slice(0, at).join(' ') + (at === words.length ? end : '');
        playMsg('more', '');
        if (at === words.length) { $('#more-choices').querySelectorAll('.btn').forEach((x) => { x.classList.remove('is-used'); x.classList.add('is-right'); }); moreRight(); } else $('#more-choices .btn:not(:disabled)').focus({ preventScroll: true });
      });
      return b;
    }));
  };
  const pickMore = (b, c) => {
    if (newDay()) return;
    const row = moreRow();
    const english = isEnglish(subject.id);
    if (c !== row[1]) {
      wrongOn(subject.id, moreKey());
      markMiss(b);
      if ($('#more').dataset.way === 'hear') { if ($('#more-choices').querySelectorAll('.is-no').length > 1) { $('#more-word').textContent = inEnglish(row); $('#more-word').lang = 'en'; $('#more-word').classList.remove('more__word--hear'); } playMsg('more', $('#more-word').textContent === '듣기' ? '괜찮아요. 한 번 더 들어 보세요.' : '괜찮아요. 글로 보면서 한 번 더 들어 보세요.', 'miss'); $('#more-choices .btn:not(:disabled)').focus({ preventScroll: true }); READ.more(); return; }
      const n = $('#more-choices').querySelectorAll('.is-no').length;
      const q = { id: subject.id, ask: row[0], right: row[1], tell: row[4], spec: row[5], story: row[6] };
      const clue = clueOf('more', q, n);
      playMsg('more', `${n > 1 ? lastOne : '괜찮아요. '}${clue}`, 'miss');
      $('#more-choices .btn:not(:disabled)').focus({ preventScroll: true });
      if (!english) chat(n > 1 || clue === row[4] ? row[4] : row[6] ? clue.replace(/ ‘.*/, '') : grade > 2 ? '다른 답을 골라 보세요.' : '다른 답을 골라 볼까요?');
      return;
    }
    b.classList.add('is-right');
    // 들은 말을 글로도 보여 줍니다
    if ($('#more').dataset.way === 'hear') { $('#more-word').textContent = inEnglish(row); $('#more-word').lang = 'en'; $('#more-word').classList.remove('more__word--hear'); }
    const seen = row[0][0] === '@' ? wordPic(row[0].slice(1)) : row[5] && LOOK.src(row[5]);
    if (english && seen && $('#more-pic').hidden) { const i = new Image(); i.alt = ''; i.src = seen; $('#more-pic').replaceChildren(i); $('#more-pic').hidden = false; $('#more').classList.add('has-line'); }
    // 그린 그림(지도나 시계)은 그대로 두고, 사진 같은 그림은 정답 그림으로 바꿔 줍니다
    const yes = !english && !row[6] && !/^(?![a-z]\/)/.test(row[5] ?? 'k/') && LOOK.named(row[1]);
    if (yes) { const i = new Image(); i.alt = row[1]; i.src = LOOK.src(yes); $('#more-pic').classList.remove('is-trio'); $('#more-pic').replaceChildren(i); $('#more-pic').hidden = false; $('#more-art').hidden = true; $('#more').classList.remove('has-bunny'); }
    const spell = spellOf(row);
    if (spell) drawSpell(row, spell); else moreRight();
  };
  /* 영어 낱말 쓰기: 날마다 첫 영어 문제에서 뜻을 맞히면, 낱말을 가리고 글자를 차례로 눌러 씁니다.
     읽을 줄 아는 것과 쓸 줄 아는 것이 다르기 때문입니다. 문장이면 가장 긴 낱말 하나만 비웁니다 */
  const spellOf = (row) => {
    if ($('#more').dataset.way !== 'read' || moreAt % 3) return null;
    const line = inEnglish(row);
    const word = [...line.matchAll(/(?<![\w’'-])[A-Za-z]{3,11}(?![\w’'-])/g)].map((m) => m[0]).sort((a, b) => b.length - a.length)[0];
    return word ? { word, line } : null;
  };
  const drawSpell = (row, { word, line }) => {
    const pic = row[0][0] === '@';
    const [head, tail] = [line.slice(0, line.indexOf(word)), line.slice(line.indexOf(word) + word.length)];
    const extra = grade > 4 ? shuffle([...'aeioulnrst'].filter((c) => !word.toLowerCase().includes(c))).slice(0, 2) : [];
    let mixed = shuffle([...word, ...extra]);
    while (new Set(word).size > 1 && mixed.join('').startsWith(word)) mixed = shuffle(mixed);
    const put = [];
    let missed = 0;
    let over = false;
    $('#more').dataset.way = 'spell';
    // 낱말이 적힌 카드에는 뜻을 대신 보여 줍니다
    if (!pic) { $('#more-word').textContent = row[1]; $('#more-word').lang = 'ko'; $('#more-word').disabled = true; $('#more-word').classList.remove('more__word--long'); }
    $('#more-ask').textContent = '이제 글자를 차례로 눌러 써 봐요.';
    $('#more-choices').setAttribute('aria-label', '영어 낱말 쓰기');
    $('#more-choices').classList.remove('choices--rows');
    const box = make('div', 'spell', '');
    const show = make('p', 'spell__line', '');
    show.lang = 'en';
    // 글자 하나에 테두리가 생기면 답처럼 보이므로, 눌러 쓸 자리는 줄에 둡니다
    show.tabIndex = -1;
    const keys = make('div', 'spell__keys', '');
    const wipe = make('button', 'btn spell__wipe', '지우기');
    const tiles = mixed.map((c) => { const b = make('button', 'btn', c); b.lang = 'en'; b.addEventListener('click', () => press(b)); return b; });
    const draw = () => {
      const slots = make('span', 'spell__word', '');
      slots.append(...[...word].map((_, i) => make('span', `spell__slot${i === put.length ? ' is-on' : ''}`, put[i]?.textContent ?? '')));
      slots.setAttribute('role', 'img');
      slots.lang = put.length ? 'en' : 'ko';
      slots.setAttribute('aria-label', put.length ? put.map((b) => b.textContent).join(' ') : `빈칸 ${word.length}개`);
      show.replaceChildren(head, slots, tail);
      tiles.forEach((b) => { b.disabled = over || put.includes(b); b.classList.toggle('is-used', put.includes(b) && !over); });
      wipe.disabled = over || !put.length;
    };
    const press = (b) => {
      if (over || put.length >= word.length || newDay()) return;
      put.push(b);
      playMsg('more', '');
      if (put.length < word.length) { draw(); show.focus({ preventScroll: true }); return; }
      const wrote = put.map((x) => x.textContent).join('');
      if (wrote === word) {
        over = true;
        draw();
        put.forEach((x) => x.classList.add('is-right'));
        if (!pic) { $('#more-word').textContent = line; $('#more-word').lang = 'en'; $('#more-word').disabled = !canSpeak; $('#more-word').classList.toggle('more__word--long', /^[a-z]{10,}$/i.test(line)); }
        moreRight();
        return;
      }
      // 맞게 쓴 앞부분은 남기고, 틀린 데부터 다시 씁니다
      missed += 1;
      const good = [...word].findIndex((c, i) => c !== wrote[i]);
      put.length = good;
      draw();
      playMsg('more', missed > 2 ? `이렇게 써요. ${word}. 보면서 한 번 써 봐요.` : good ? `괜찮아요. 앞의 ${good}글자는 맞아요. 그다음 글자를 다시 생각해 봐요.` : `괜찮아요. 첫 글자는 ‘${word[0]}’예요.`, 'miss');
      if (missed > 1 && (soundOn() || hears())) say(word, 'en');
      show.focus({ preventScroll: true });
    };
    wipe.addEventListener('click', () => { put.pop(); draw(); if (!put.length) show.focus({ preventScroll: true }); });
    // 컴퓨터에서는 글자판으로도 씁니다
    box.press = (e) => {
      if (e.key === 'Backspace') { if (!over && put.length) { put.pop(); draw(); } e.preventDefault(); return; }
      const b = tiles.find((x) => !x.disabled && x.textContent === e.key) ?? tiles.find((x) => !x.disabled && x.textContent.toLowerCase() === e.key.toLowerCase());
      if (b) { press(b); e.preventDefault(); }
    };
    keys.append(...tiles, wipe);
    box.append(show, keys);
    $('#more-choices').replaceChildren(box);
    draw();
    playMsg('more', '맞았어요! 이제 보지 않고 써 봐요.', 'good');
    show.focus({ preventScroll: true });
    if (soundOn() || hears()) say(word, 'en');
  };
  const moreRight = () => {
    const row = moreRow();
    const english = isEnglish(subject.id);
    rightOn(subject.id, moreKey());
    askedOn(subject.id, rowAt());
    $('#more-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
    const did = daily.more[subject.id];
    const fresh = moreAt < DAILY_MORE && !did.includes(moreAt);
    if (fresh) { did.push(moreAt); saveDaily(); }
    const end = fresh && moreDone(subject.id);
    moreLead();
    playMsg('more', `맞았어요! ${row[4]}${english && !end ? ' 소리 내어 따라 말해 보세요.' : ''}${end ? ` 오늘의 ${subject.name} 끝! 별 1개를 받았어요.` : ''}`, 'good');
    $(end ? '#more-go' : '#more-next').focus({ preventScroll: true });
    const over = end && [...ENDED(subject.name), '별 1개를 받았어요.'];
    if (end) finish(subject.id, `맞았어요. ${row[4]}`, '별 1개를 받았어요.');
    if (english) { if (soundOn() || hears()) sayEnglish($('#more').dataset.way === 'order' ? firstLine(row)[0] : inEnglish(row), over); } else chat('맞았어요!', row[4], ...(over || []));
  };
  const otherMore = (now) => { const t = turnOf(subject); const n = t.length; return (extraOf(subject.id, n, DAILY_MORE, `m:${subject.id}:`, t.indexOf(now), t) - startMore() + n) % n; };
  const firstMore = () => { const n = [...Array(DAILY_MORE).keys()].find((i) => !daily.more[subject.id].includes(i)); return n ?? otherMore(); };
  const openMore = (id) => { subject = SUBJECTS[grade].find((x) => x.id === id) ?? SUBJECTS[grade][0]; moreAt = firstMore(); drawMore(); };
  $('#more-next').addEventListener('click', () => {
    if (newDay()) return;
    const did = daily.more[subject.id];
    if (moreDone(subject.id)) moreAt = otherMore(rowAt());
    else do moreAt = (moreAt + 1) % DAILY_MORE; while (did.includes(moreAt));
    drawMore();
    autoRead('more');
  });
  $('#more-word').addEventListener('click', () => ($('#more-word').textContent === '듣기' ? READ.more() : say($('#more-word').textContent, 'en')));
  let told = null;
  READ.more = (pressed) => {
    const row = moreRow();
    if ($('#more').dataset.way === 'order') { talk(['낱말을 차례대로 눌러 문장을 만들어요.']); return; }
    if ($('#more').dataset.way === 'hear') { say(inEnglish(row), 'en'); return; }
    if ($('#more').dataset.way === 'spell') { say(inEnglish(row), 'en'); return; }
    if (isEnglish(subject.id)) { if (row[0][0] === '@') talk(['그림을 영어로 하면 무엇일까요?']); else say(row[0], 'en'); return; }
    // 글은 글이 바뀔 때 한 번만 저절로 읽고, 단추를 누르면 다시 읽습니다
    const tell = row[6] && (pressed || told !== row[6]) ? row[6] : [];
    told = row[6] ?? told;
    // 4학년부터는 스스로 읽도록 보기는 읽지 않습니다
    talk([...tell, row[0], ...(grade > 3 || $('#more-choices').hidden ? [] : [...document.querySelectorAll('#more-choices .btn')].map((x) => x.value))]);
  };

  /* 생활 습관: 체크는 하루 동안만 남고, 모두 해낸 날짜는 계속 쌓입니다 */
  // 어른이 뺀 할 일(hide)과 더한 할 일(own)
  const readPlan = (id = kid) => {
    const p = store.get('plan', {}, id) || {};
    return {
      hide: Array.isArray(p.hide) ? p.hide : [],
      own: Array.isArray(p.own) ? p.own.filter((x) => /^own-[a-z]+$/.test(x?.id) && typeof x.text === 'string') : [],
      order: Array.isArray(p.order) ? p.order.filter((x) => typeof x === 'string') : [],
    };
  };
  // 무엇을 언제 고쳤는지 남겨, 연결한 기기끼리 나중에 고친 쪽을 따릅니다
  const readPlanAt = (id = kid) => { const p = dict('planAt', id); const o = (v) => (v && typeof v === 'object' ? v : {}); return { hide: { ...o(p.hide) }, own: { ...o(p.own) }, gone: { ...o(p.gone) }, order: p.order || 0 }; };
  const keepPlan = (p) => {
    const was = readPlan();
    const when = readPlanAt();
    const now = Date.now();
    [...new Set([...was.hide, ...p.hide])].forEach((n) => { if (was.hide.includes(n) !== p.hide.includes(n)) when.hide[n] = now; });
    p.own.forEach((x) => { if (!was.own.some((o) => o.id === x.id)) when.own[x.id] = now; });
    was.own.forEach((x) => { if (!p.own.some((o) => o.id === x.id)) { when.gone[x.id] = now; delete when.own[x.id]; } });
    if (was.order.join() !== p.order.join()) when.order = now;
    store.set('plan', p);
    store.set('planAt', when);
  };
  const builtIn = [...document.querySelectorAll('#habit-list li')];
  const smallTalk = new Map(builtIn.map((li) => [li.querySelector('span'), li.querySelector('span').textContent]));
  // 할 일 하나를 부르는 말: 어린 학년의 말과 4학년부터 쓰는 말
  const bigTalk = (e) => new Set([smallTalk.get(e), e.dataset.big ?? smallTalk.get(e)]);
  const BUILT = builtIn.map((li) => li.querySelector('input').name);
  const planned = (id) => { const p = readPlan(id); return [...BUILT.filter((n) => !p.hide.includes(n)), ...p.own.map((x) => x.id)]; };
  // 어른이 바꾼 순서. 새로 생긴 할 일은 맨 뒤에 붙습니다
  const inOrder = (plan) => { const all = [...BUILT, ...plan.own.map((x) => x.id)]; const at = (n) => { const i = plan.order.indexOf(n); return i < 0 ? plan.order.length + all.indexOf(n) : i; }; return all.sort((a, b) => at(a) - at(b)); };
  // 어른이 적은 할 일은 글을 보고 맞는 그림을 붙입니다. 위에서부터 먼저 맞는 것을 쓰고, 없으면 집 그림입니다
  const KINDS = [
    ['teeth', /양치|칫솔|치카|(^|\s)이(를|빨을?)\s*(\S+\s+){0,2}[닦딱]|(^|\s)이\s*[닦딱]/],
    ['pet', /강아지|멍멍이|반려견/],
    ['own', /고양이|햄스터|물고기|금붕어|거북이|토끼|화분/],
    ['hands', /손(을|도|발|발을)?\s*(\S+\s+){0,2}씻/],
    ['bath', /목욕|샤워|세수|머리(를)?\s*(\S+\s+)?감|씻/],
    ['bed', /이불|침대/],
    ['bag', /가방|준비물/],
    ['tidy', /정리|치우|치워|청소|제자리/],
    ['diary', /숙제|공부|문제집|학습지|받아쓰기|일기/],
    ['read', /책(?!상)|독서|읽/],
    ['meal', /밥|반찬|골고루/],
    ['screen', /휴대폰|핸드폰|스마트폰|텔레비전|티비|TV|게임|유튜브|태블릿/i],
    ['move', /운동|줄넘기|달리기|축구|농구|태권도|자전거|체조|산책|공놀이|스트레칭/],
    ['sleep', /잠자리|잠자기|잠을|일찍\s*(자|잠)|(^|\s)(자요|자기|잠자요)$/],
  ];
  const OWN_PICS = ['pet', 'bath', 'bag', 'read'];
  // ‘자기 전에’는 언제 하는지일 뿐이라 빼고 봅니다
  const kindOf = (text) => { const t = text.replace(/(잠\s*)?자기\s*전(에|까지)?/g, ' '); return KINDS.find(([, r]) => r.test(t))?.[0] ?? 'own'; };
  const ownText = (name) => readPlan().own.find((x) => x.id === name)?.text ?? '';
  const todoPic = (name, text = ownText(name)) => { const e = new Image(); const pic = BUILT.includes(name) ? name : name.startsWith('own-') ? kindOf(text) : 'bonus'; e.loading = 'lazy'; e.src = `images/h/${pic}.webp`; e.dataset.pic = pic; e.alt = ''; e.width = 384; e.height = 384; e.className = 'todo__pic'; return e; };
  builtIn.forEach((li) => li.querySelector('label').prepend(todoPic(li.querySelector('input').name)));
  const isFull = (on, id) => planned(id).every((n) => on.includes(n));
  const BONUS = [
    [['outside', '밖에서 신나게 놀아요', '밖에 나가 몸을 움직여요'], ['newplace', '안 가 본 곳에 가 봐요']],
    [['help', '집안일을 하나 도와요']],
    [['book', '책 한 권을 끝까지 읽어요']],
    [['thanks', '고맙다고 세 번 말해요']],
    [['draw', '오늘 일을 그림으로 그려요', '오늘 있었던 일을 글로 써요']],
    [['pack', '다음 주 준비물을 챙겨요', '다음 주 계획을 세워요']],
    [['outside', '밖에서 신나게 놀아요', '밖에 나가 몸을 움직여요'], ['cook', '가족과 요리를 해 봐요']],
  ];
  let day = '';
  let habitAt = {};
  let habits = [];
  let bonus = { day: '', done: [], at: {} };
  let half = new Date().getHours() < 12 ? 'am' : 'pm';
  const fullDays = list('habitDays');

  /* 만들기: 할 일을 해낸 만큼 여덟 조각이 차례로 끼워집니다. 날마다 다른 것이 나오고, 로봇은 사흘에 한 번 나옵니다 */
  const BITS = 8;
  const numOf = (d) => { const [y, m, n] = d.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, n) / 864e5); };
  const BOTS = ['로봇 번개', '로봇 새싹', '로봇 불꽃', '로봇 햇살', '로봇 반짝', '로봇 파도', '공룡', '로켓', '성', '기차', '케이크', '돛단배'];
  const TURNS = [6, 7, 0, 8, 9, 1, 10, 11, 2, 6, 9, 3, 7, 10, 4, 8, 11, 5];
  // 그 전에 완성한 날은 그때 만든 로봇 그대로 둡니다
  const TURN_DAY = Math.floor(Date.UTC(2026, 11, 28) / 864e5);
  const botOf = (d) => (numOf(d) < TURN_DAY ? numOf(d) % 6 : TURNS[(numOf(d) - TURN_DAY) % TURNS.length]);
  const robotPic = (file, cls) => { const e = new Image(); e.loading = 'lazy'; e.src = `images/r/${file}.webp`; e.alt = ''; e.className = cls; e.decoding = 'async'; return e; };
  // 아직 끼우지 않은 부품은 흐린 그림자로 비칩니다
  const robot = (d, parts = BITS) => {
    const n = botOf(d);
    const e = make('span', parts === BITS ? 'bot is-full' : 'bot', '');
    e.dataset.parts = parts;
    if (parts < BITS) e.append(robotPic(`${n}-g`, 'bot__ghost'));
    if (parts) e.append(robotPic(`${n}-${parts}`, 'bot__on'));
    return e;
  };

  /* 보상: 할 일 하나에 별 1개, 보너스 미션 2개, 공부 도장 3개, 과목 하나 1개. 별 5개마다 스티커 1장 */
  const PER = 5;
  const PAGE = 20;
  const STAMP_STARS = 3;
  const BOOKS = [
    ['탈것', 'ride', '자전거 / 킥보드 / 자동차 / 버스 / 택시 / 소방차 / 구급차 / 경찰차 / 트랙터 / 트럭 / 기차 / 고속열차 / 오토바이 / 돛단배 / 큰 배 / 헬리콥터 / 비행기 / 열기구 / 로켓 / 비행접시'],
    ['동물', 'animal', '강아지 / 고양이 / 토끼 / 곰 / 병아리 / 코끼리 / 사자 / 판다 / 개구리 / 펭귄 / 기린 / 돼지 / 원숭이 / 여우 / 소 / 호랑이 / 코알라 / 햄스터 / 고슴도치 / 유니콘'],
    ['바다와 공룡', 'sea', '물고기 / 열대어 / 복어 / 게 / 새우 / 문어 / 오징어 / 거북이 / 소라 / 고래 / 돌고래 / 물범 / 상어 / 악어 / 바닷가재 / 수달 / 용 / 매머드 / 목긴공룡 / 티라노사우루스'],
    ['하늘과 자연', 'nature', '해 / 달 / 별 / 무지개 / 구름 / 눈사람 / 눈송이 / 번개 / 불꽃 / 파도 / 벚꽃 / 해바라기 / 튤립 / 네잎클로버 / 선인장 / 버섯 / 나무 / 화산 / 지구 / 토성'],
    ['맛있는 간식', 'snack', '딸기 / 수박 / 바나나 / 포도 / 체리 / 복숭아 / 파인애플 / 키위 / 아이스크림 / 도넛 / 쿠키 / 컵케이크 / 조각케이크 / 초콜릿 / 사탕 / 막대사탕 / 팝콘 / 피자 / 햄버거 / 생일케이크'],
    ['장난감과 놀이', 'toy', '곰인형 / 블록 / 팽이 / 요요 / 연 / 퍼즐 / 비눗방울 / 미끄럼틀 / 그네 / 시소 / 줄넘기 / 오뚝이 / 제기 / 윷가락 / 구슬 / 모래놀이 / 훌라후프 / 딱지 / 흔들목마 / 트램펄린'],
    ['곤충과 작은 동물', 'bug', '꿀벌 / 무당벌레 / 잠자리 / 개미 / 사슴벌레 / 장수풍뎅이 / 매미 / 메뚜기 / 반딧불이 / 애벌레 / 달팽이 / 올챙이 / 참새 / 도마뱀 / 부엉이 / 앵무새 / 사마귀 / 제비 / 두더지 / 박쥐'],
    ['동화 나라', 'tale', '마법의 성 / 요정 / 마법사 모자 / 보물 상자 / 보물 지도 / 해적선 / 인어 / 나침반 / 유령 / 우주인 / 외계인 / 마법책 / 도깨비방망이 / 마법 빗자루 / 호박 마차 / 마법 양탄자 / 황금알 / 요술 램프 / 유리 구두 / 망원경'],
    ['마을 나들이', 'town', '한옥 / 풍차 / 이글루 / 세모 천막 / 등대 / 다리 / 벤치 / 모래밭 / 물레방아 / 분수 / 온실 / 박물관 / 기차역 / 시계탑 / 공항 / 작은 항구 / 서커스 천막 / 관람차 / 놀이터 / 놀이터 그네'],
    ['붕붕 탈것', 'vroom', '돛단배 / 노 젓는 배 / 유람선 / 잠수함 / 헬리콥터 / 열기구 / 구급차 / 로켓 / 포클레인 / 청소차 / 자전거 / 레미콘 / 트럭 / 스쿠터 / 증기 기관차 / 꼬마 자동차 / 노란 버스 / 택시 / 사다리 소방차 / 경찰차'],
  ].map(([name, file, words]) => ({ name, file, words: words.split(' / ') }));
  const artName = (img) => { const [file, i] = img.replace('s/', '').split('-'); return BOOKS.find((b) => b.file === file)?.words[i] ?? ''; };
  // 표지: 화면 색과 표지에 붙는 스티커 번호. BOOKS와 차례가 같습니다
  const COVERS = [['word', 14], ['life', 7], ['look', 18], ['english', 3], ['science', 11], ['math', 0], ['nature', 1], ['dictation', 0], ['read', 17], ['social', 14]];
  const sticker = (i) => { const b = BOOKS[Math.floor(i / PAGE) % BOOKS.length]; return { src: `images/s/${b.file}-${i % PAGE}.webp`, name: b.words[i % PAGE] }; };
  const stickerPic = (i) => { const s = sticker(i); const e = new Image(); e.loading = 'lazy'; e.src = s.src; e.alt = s.name; e.width = 88; e.height = 88; return e; };
  const done1 = () => habits.filter((b) => b.checked).length;
  const starsToday = () => done1() + bonus.done.length * 2 + (stamps.has(day) ? STAMP_STARS : 0) + moreIds.filter((id) => moreDone(id)).length;
  const starsAll = () => {
    const past = dict('earned');
    let n = starsToday();
    // 별이 생기기 전에 모은 도장과 다 해낸 날도 별로 쳐 줍니다
    new Set([...Object.keys(past), ...stamps, ...fullDays]).forEach((d) => { if (d !== day) n += Math.max(past[d] || 0, (stamps.has(d) ? STAMP_STARS : 0) + (fullDays.has(d) ? BUILT.length : 0)); });
    return n;
  };
  const stickers = () => Math.floor(starsAll() / PER);
  const stuck = () => list('stuck');
  const waitingStickers = () => { const on = stuck(); return [...Array(stickers()).keys()].filter((i) => !on.has(i)); };
  const readGift = () => { const g = store.get('gift', {}) || {}; return { on: g.on === true, every: [5, 10, 15, 20].includes(g.every) ? g.every : 10, text: typeof g.text === 'string' ? g.text : '' }; };

  /* 축하 화면은 한 번에 하나씩 차례로 나옵니다 */
  const cheer = $('#cheer');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const soundOn = () => store.get('mute', false) !== true;
  let audio = null;
  const chime = (notes, gap = 0.1) => {
    if (!soundOn()) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume();
      notes.forEach((f, i) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        const t = audio.currentTime + i * gap;
        o.type = 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + gap * 2);
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + gap * 2 + 0.05);
      });
    } catch { /* 소리를 못 내는 기기에서는 조용히 넘어갑니다 */ }
  };
  const confetti = () => {
    $('#cheer-paper').replaceChildren(...(calm.matches ? [] : Array.from({ length: 28 }, (_, i) => {
      const e = make('i', `bit bit--${i % 4}`, '');
      e.style.setProperty('--x', `${Math.random() * 100}%`);
      e.style.setProperty('--turn', `${Math.random() * 720 - 360}deg`);
      e.style.setProperty('--wait', `${Math.random() * 500}ms`);
      return e;
    })));
  };
  let queue = [];
  const nextCheer = () => {
    if (cheer.open || !queue.length) return;
    const { title, art, text, go, speech } = queue.shift();
    $('#cheer-title').textContent = title;
    $('#cheer-art').replaceChildren();
    if (art) $('#cheer-art').append(art);
    $('#cheer-text2').textContent = text;
    $('#cheer-go').hidden = !go;
    $('#cheer-ok').textContent = go ? '나중에' : '좋아요';
    $('#cheer-ok').classList.toggle('btn--primary', !go);
    confetti();
    cheer.showModal();
    chime([523, 659, 784, 1047, 784, 1047]);
    chat(title, ...(speech ?? [text]));
  };
  const celebrate = (x) => { queue.push(x); if (queue.length === 1 && !cheer.open) setTimeout(nextCheer, 600); };
  cheer.addEventListener('close', () => { hush(); if (canSpeak) speechSynthesis.cancel(); setTimeout(nextCheer, 200); });
  $('#cheer-ok').addEventListener('click', () => cheer.close());
  $('#cheer-go').addEventListener('click', () => cheer.close());
  const PRAISE = ['스스로 해낸 네가 정말 자랑스러워!', '하기 싫은 일도 끝까지 해냈구나!', '오늘 하루도 정말 애썼어!', '이제 마음껏 놀아도 좋아!', '어제보다 한 뼘 더 자랐네!'];

  /* 별, 로봇, 스티커북 그리기 */
  const starRow = (box) => {
    const n = starsAll();
    const left = PER - (n % PER);
    box.replaceChildren(...Array.from({ length: PER }, (_, i) => make('span', i < n % PER ? 'star is-on' : 'star', '')), make('span', 'stars__text', `별 ${n}개, ${left}개 더 모으면 스티커`));
    box.querySelectorAll('.star').forEach((e) => e.setAttribute('aria-hidden', 'true'));
  };
  let page = null;
  // 지금 채우는 권: 붙일 스티커가 있는 첫 권, 없으면 다음 스티커가 들어갈 권
  const nowBook = () => Math.floor((waitingStickers()[0] ?? stickers()) / PAGE);
  const filledIn = (at) => { const got = stickers(); return [...stuck()].filter((i) => i < got && Math.floor(i / PAGE) === at).length; };
  const drawVol = (box, at, open) => {
    const [room, pic] = COVERS[at % BOOKS.length];
    const n = filledIn(at);
    const cover = stickerPic(at * PAGE + pic);
    cover.alt = '';
    box.dataset.room = room;
    box.classList.toggle('is-shut', !open);
    const bar = make('span', 'vol__bar', '');
    const fill = make('i', '', '');
    fill.style.width = `${(n / PAGE) * 100}%`;
    bar.append(fill);
    box.replaceChildren(make('span', 'vol__no', `${at + 1}권`), cover, make('strong', '', BOOKS[at % BOOKS.length].name));
    if (open) box.append(bar);
    if (n === PAGE) { const seal = make('span', 'vol__seal', '참'); seal.setAttribute('aria-hidden', 'true'); box.append(seal); }
    return box;
  };
  // 선반이 끝까지 이어지도록 빈자리를 채웁니다. 휴대폰은 네 칸, 넓은 화면은 다섯 칸입니다
  const spare = (n) => Array.from({ length: 4 }, (_, i) => {
    const li = make('li', `planks__gap${i < (4 - (n % 4)) % 4 ? ' for-four' : ''}${i < (5 - (n % 5)) % 5 ? ' for-five' : ''}`, '');
    li.setAttribute('aria-hidden', 'true');
    return li;
  }).filter((li) => li.classList.length > 1);
  const drawBook = () => {
    const got = stickers();
    const on = stuck();
    const wait = waitingStickers();
    const now = nowBook();
    const last = Math.floor(got / PAGE);
    const gift = readGift();
    const left = PER - (starsAll() % PER);

    /* 책장 */
    $('#book-msg').textContent = `스티커 ${got - wait.length}장을 붙였어요. 다음까지 별 ${left}개`;
    drawVol($('#now-vol'), now, true);
    $('#now-vol-name').textContent = `${now + 1}권 ${BOOKS[now % BOOKS.length].name}`;
    $('#now-vol-count').textContent = `${PAGE}칸 가운데 ${filledIn(now)}칸`;
    const here = wait.filter((i) => Math.floor(i / PAGE) === now).length;
    $('#now-vol-wait').textContent = here ? `붙일 스티커가 ${here}장 있어요` : '';
    $('#now-vol-go').textContent = here ? '스티커 붙이기' : '책 펼치기';
    const sets = Math.floor(last / BOOKS.length) + 1;
    $('#shelves').replaceChildren(...Array.from({ length: sets }, (_, set) => {
      const box = make('div', 'shelves__one', '');
      if (sets > 1) box.append(make('h3', '', `책장 ${set + 1}`));
      const row = make('ol', 'planks', '');
      row.append(...BOOKS.map((b, k) => {
        const at = set * BOOKS.length + k;
        const open = at <= last;
        const li = make('li', '', '');
        const e = drawVol(make(open ? 'a' : 'div', 'vol', ''), at, open);
        if (open) {
          e.href = '#album';
          e.dataset.at = at;
          e.setAttribute('aria-label', `${at + 1}권 ${b.name}, ${PAGE}칸 가운데 ${filledIn(at)}칸`);
        } else e.append(make('span', 'visually-hidden', ', 아직 못 열어요'));
        li.append(e);
        return li;
      }), ...spare(BOOKS.length));
      box.append(row);
      return box;
    }));

    /* 펼친 책 */
    const at = Math.min(page ?? now, last);
    const [room] = COVERS[at % BOOKS.length];
    $('#album').dataset.room = room;
    if (location.hash === '#album') document.body.dataset.room = room;
    const filled = filledIn(at);
    const tray = wait.filter((i) => Math.floor(i / PAGE) === at);
    $('#album-title').textContent = BOOKS[at % BOOKS.length].name;
    $('#album-no').textContent = `${filled}/${PAGE}`;
    $('#album-count').textContent = `${PAGE}칸 가운데 ${filled}칸`;
    $('#album-bar').replaceChildren(...Array.from({ length: PAGE }, (_, i) => make('i', i < filled ? 'is-in' : '', '')));
    $('#album-msg').textContent = filled === PAGE ? '한 권을 다 채웠어요!' : tray.length ? '받은 스티커를 눌러서 붙여요' : `다음 스티커까지 별 ${left}개 남았어요`;
    $('#album-next').hidden = filled < PAGE || at >= last;
    $('#page').replaceChildren(...Array.from({ length: PAGE }, (_, k) => at * PAGE + k).map((i) => {
      const has = i < got && on.has(i);
      const li = make('li', has ? 'is-on' : i < got ? 'is-wait' : '', '');
      li.dataset.i = i;
      const pic = stickerPic(i);
      if (!has) { pic.alt = `${i % PAGE + 1}번 빈칸`; pic.className = 'page__soon'; }
      li.append(pic);
      if (gift.on && (i + 1) % gift.every === 0) li.append(make('span', 'page__gift', '선물'));
      return li;
    }));
    const slid = $('#tray-list').scrollLeft;
    $('#tray-list').hidden = !tray.length;
    $('#tray-list').replaceChildren(...tray.map((i) => {
      const li = make('li', '', '');
      const b = make('button', 'tray__one', '');
      b.type = 'button';
      b.append(stickerPic(i));
      b.setAttribute('aria-label', `${sticker(i).name} 스티커 붙이기`);
      b.addEventListener('click', () => stick(i, b));
      li.append(b);
      return li;
    }));
    $('#tray-list').scrollLeft = slid;
    $('#gift-msg').hidden = !gift.on;
    $('#gift-msg').textContent = `${gift.text || '약속한 선물'}까지 스티커 ${gift.every - (got % gift.every)}장 남았어요.`;
    $('#garage-title').textContent = fullDays.size ? `완성한 작품 ${fullDays.size}개` : '완성한 작품';
    const days = [...fullDays].sort((a, b) => numOf(b) - numOf(a)).slice(0, 12);
    $('#garage').replaceChildren(...(days.length ? days.map((d) => {
      const li = make('li', '', '');
      li.append(robot(d), make('strong', 'garage__name', BOTS[botOf(d)]), make('span', '', `${Number(d.split('-')[1])}월 ${Number(d.split('-')[2])}일`));
      return li;
    }).concat(spare(days.length)) : [make('li', 'garage__none', '하루 할 일을 모두 해내면 첫 작품이 들어와요.')]));
  };
  const stick = (i, b) => {
    if (b.disabled) return;
    $('#tray-list').querySelectorAll('button').forEach((x) => { x.disabled = true; });
    const cell = $(`#page [data-i="${i}"]`);
    page = Math.floor(i / PAGE);
    const land = () => {
      const on = stuck();
      on.add(i);
      store.set('stuck', [...on]);
      changed();
      showRewards();
      chime([1320, 660], 0.06);
      const next = $('#tray-list button');
      if (next) next.focus({ preventScroll: true });
      const at = Math.floor(i / PAGE);
      const have = stuck();
      if (Array.from({ length: PAGE }, (_, k) => at * PAGE + k).every((k) => have.has(k))) celebrate({ title: `${at + 1}권을 다 채웠어요!`, art: stickerPic(i), text: `다음은 ${BOOKS[(at + 1) % BOOKS.length].name} 스티커북이에요.` });
    };
    if (calm.matches || !b.animate) { land(); return; }
    cell.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    // 스티커 줄은 옆으로 넘기는 상자라, 날아가는 그림은 화면 위에 따로 띄웁니다
    const from = b.getBoundingClientRect();
    const to = cell.getBoundingClientRect();
    const fly = b.firstChild.cloneNode();
    fly.className = 'fly';
    fly.alt = '';
    Object.assign(fly.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    document.body.append(fly);
    b.style.visibility = 'hidden';
    const a = fly.animate([{ transform: 'none' }, { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) rotate(360deg) scale(${(to.width * 0.84) / from.width})` }], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    let done = false;
    const end = () => { if (done) return; done = true; fly.remove(); land(); };
    a.onfinish = end;
    a.oncancel = end;
  };
  $('#shelves').addEventListener('click', (e) => { const a = e.target.closest('a[data-at]'); if (a) { page = Number(a.dataset.at); drawBook(); } });
  $('#now-vol-go').addEventListener('click', () => { page = null; drawBook(); });
  $('#album-next').addEventListener('click', () => { page = Number($('#page li').dataset.i) / PAGE + 1; drawBook(); scrollTo({ top: 0 }); });
  $('#cheer-go').addEventListener('click', () => { page = null; drawBook(); });

  // act: 방금 아이가 무엇을 해냈을 때만 축하합니다. 다른 기기에서 받은 별은 조용히 더합니다
  // 도장 화면 아래: 가장 나중에 받은 스티커 네 장과 다음 스티커 자리
  const drawRow = () => {
    const n = stickers();
    const from = Math.max(0, n - 4);
    $('#sticker-row').replaceChildren(...Array.from({ length: 5 }, (_, i) => {
      const li = make('li', from + i < n ? '' : 'is-gap', '');
      if (from + i < n) li.append(stickerPic(from + i)); else if (from + i === n) li.append(make('span', '', '다음'));
      return li;
    }));
    $('#sticker-row').setAttribute('aria-label', n ? `모은 스티커 ${n}장` : '아직 모은 스티커가 없어요');
  };
  const showRewards = (act = false) => {
    if (!day) return;
    drawRow();
    const earned = dict('earned');
    const n = starsToday();
    if (n || earned[day]) { earned[day] = n; store.set('earned', earned); }
    const got = stickers();
    const seen = store.get('shown', null);
    const total = habits.length;
    const did = done1();
    const parts = did === total ? 8 : Math.min(7, Math.ceil((did * 8) / total));
    const look = `${botOf(day)}-${parts}`;
    if ($('#robot').dataset.look !== look) { $('#robot').dataset.look = look; $('#robot').replaceChildren(robot(day, parts)); }
    $('#robot-bar').replaceChildren(...Array.from({ length: 8 }, (_, i) => make('i', i < parts ? 'is-in' : '', '')));
    $('#robot-title').textContent = `오늘은 ${josa(BOTS[botOf(day)], '을', '를')} 만들어요`;
    $('#robot').setAttribute('aria-label', did === total ? `완성한 ${BOTS[botOf(day)]}` : `${BOTS[botOf(day)]} 조각 8개 가운데 ${parts}개를 끼웠어요`);
    if (act && did === total && store.get('robotDay', '') !== day) {
      store.set('robotDay', day);
      const own = store.get('cheer', '');
      celebrate({ title: `${BOTS[botOf(day)]} 완성!`, art: robot(day), text: own || PRAISE[numOf(day) % PRAISE.length] });
    }
    if (act && seen !== null) {
      const gift = readGift();
      for (let i = seen; i < got; i += 1) {
        const last = i === got - 1;
        celebrate({ title: '새 스티커를 받았어요!', art: stickerPic(i), text: `${sticker(i).name} 스티커예요.`, go: last && !(gift.on && (i + 1) % gift.every === 0) });
        if (gift.on && (i + 1) % gift.every === 0) celebrate({ title: '선물 받는 날!', art: stickerPic(i), text: `${gift.text || '약속한 선물'}. 어른에게 이 화면을 보여 줘요.`, speech: [gift.text || '약속한 선물', '어른에게 이 화면을 보여 줘요.'], go: last });
      }
    }
    if (seen === null || got > seen) store.set('shown', got);
    [$('#habit-stars'), $('#stamp-stars')].forEach(starRow);
    drawSeals();
    $('#diary-tell').textContent = bonus.done.includes('diary') ? '오늘 일기를 썼어요' : '별 2개';
    const wait = waitingStickers().length;
    $('#book-open').href = wait ? '#album' : '#book';
    $('#book-open').textContent = wait ? `스티커 ${wait}장 붙이기` : '스티커북 열기';
    if (wait) $('#habit-stars .stars__text').textContent = `별 ${starsAll()}개, 붙일 스티커 ${wait}장`;
    drawBook();
  };

  const row = (name, text, small, when, stars) => {
    const li = make('li', '', '');
    const l = document.createElement('label');
    const i = document.createElement('input');
    i.type = 'checkbox';
    i.name = name;
    l.append(todoPic(name, text), i, make('span', '', text));
    if (small) l.append(make('small', '', small));
    if (when) li.dataset.when = when;
    if (stars) li.className = 'is-bonus';
    li.append(l);
    return li;
  };
  const showHalf = () => {
    document.querySelectorAll('#habit-list li').forEach((li) => { li.hidden = li.dataset.when !== half || readPlan().hide.includes(li.querySelector('input').name); });
    const seen = [...document.querySelectorAll('#habit-list li')].filter((li) => !li.hidden);
    document.querySelectorAll('#habit-list li').forEach((li) => li.classList.toggle('is-wide', seen.length % 2 === 1 && li === seen.at(-1)));
    // 보이는 순서대로 그림이 하나씩 움직입니다
    seen.forEach((li, n) => li.style.setProperty('--n', n % 9));
    ['am', 'pm'].forEach((w) => {
      const mine = habits.filter((b) => b.closest('li').dataset.when === w);
      const b = $(`#when-${w}`);
      b.setAttribute('aria-pressed', String(w === half));
      b.textContent = `${w === 'am' ? '아침' : '저녁'} ${mine.filter((x) => x.checked).length}/${mine.length}`;
      putSeal(b, mine.length > 0 && mine.every((x) => x.checked), 'seal--in');
      if (w === half) $('#step-open').hidden = mine.every((x) => x.checked);
    });
  };
  ['am', 'pm'].forEach((w) => $(`#when-${w}`).addEventListener('click', () => { half = w; skipped.clear(); showHalf(); }));
  // 오늘까지, 오늘을 아직 못 했으면 어제까지 며칠을 이어서 해냈는지
  const streak = () => {
    const now = new Date();
    const back = (n) => key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
    let i = fullDays.has(back(0)) ? 0 : 1;
    const from = i;
    while (fullDays.has(back(i))) i += 1;
    return i - from;
  };
  const drawStreak = () => {
    const n = streak();
    const now = new Date();
    $('#streak-title').textContent = n > 1 ? `${n}일째 이어서 해냈어요` : '이번 주에 모두 해낸 날';
    $('#streak').replaceChildren(...['월', '화', '수', '목', '금', '토', '일'].map((name, i) => {
      const d = key(new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + i));
      const on = fullDays.has(d);
      const li = make('li', d === day ? 'is-today' : '', '');
      const box = make('span', 'week__box', '');
      if (on) box.append(make('span', 'week__seal', '참'));
      box.setAttribute('aria-hidden', 'true');
      li.append(make('span', 'week__day', name), box, make('span', 'visually-hidden', on ? '모두 해냈어요' : '아직이에요'));
      return li;
    }));
  };

  /* 하나씩 하기: 지금 할 일 하나만 크게 보여 주고, 시간이 필요한 일은 남은 시간을 줄어드는 동그라미로 보여 줍니다 */
  const TIMES = { teeth: 180, hands: 30, move: 600, tidy: 300 };
  // 어른이 ‘책 10분 읽기’처럼 시간을 적었으면 그 시간을 잽니다
  const timeOf = (name) => {
    if (!name?.startsWith('own-')) return TIMES[name];
    const text = ownText(name);
    const min = /\d\s*시/.test(text) ? 0 : Number(/(\d+)\s*분/.exec(text)?.[1] ?? 0);
    return min >= 1 && min <= 60 ? min * 60 : TIMES[kindOf(text)];
  };
  // 시간을 재는 동안에만 보이는 움직이는 그림. 조각마다 [이름, 너비, 높이]이고, 뒤에 적은 것이 위에 놓입니다
  const ACTS = {
    teeth: [['tooth', 400, 421], ['brush', 480, 117]],
    hands: [...Array(4).fill(['bubble', 160, 160]), ['soap', 420, 303]],
    move: [['ball', 340, 340]],
    tidy: [['box', 480, 380], ['cube', 180, 177], ['green', 180, 180], ['wand', 160, 301]],
  };
  const acting = (kind) => {
    if (!ACTS[kind]) return null;
    const box = make('div', `act act--${kind}`, '');
    box.append(...ACTS[kind].map(([n, w, h]) => {
      const i = new Image(w, h);
      i.src = `images/h/${n}.webp`;
      i.alt = '';
      i.className = `act__${n}`;
      if (kind !== 'tidy' || n === 'box') return i;
      // 장난감은 상자 앞쪽 테두리 아래로 내려가면 가려집니다
      const lid = make('span', 'act__lid', '');
      lid.append(i);
      return lid;
    }));
    return box;
  };
  const skipped = new Set();
  let doing = null;
  // 목록에서 눌러서 연 할 일 하나와, 돌아갈 자리
  let only = '';
  let listAt = null;
  let runs = 0;
  let endAt = 0;
  let stay = null;
  const clock = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const spell = (n) => (n < 60 ? `${n}초` : `${n / 60}분`);
  const showClock = (left, of) => {
    $('#step-left').textContent = clock(Math.ceil(left));
    $('#step-art').style.setProperty('--left', `${(left / of) * 100}%`);
  };
  const stopClock = () => {
    clearInterval(runs);
    runs = 0;
    stay?.release?.().catch(() => {});
    stay = null;
    const of = timeOf(doing);
    $('#step-art').classList.remove('is-running');
    if (!of) return;
    showClock(of, of);
    $('#step-run').textContent = `${spell(of)} 재기`;
  };
  const tick = () => {
    const of = timeOf(doing);
    const left = Math.max(0, (endAt - Date.now()) / 1000);
    showClock(left, of);
    if (left) return;
    stopClock();
    $('#step-msg').textContent = '시간이 다 됐어요! 다 했으면 눌러요.';
    chime([784, 988, 1175, 1568], 0.14);
    chat('시간이 다 됐어요!');
  };
  $('#step-run').addEventListener('click', () => {
    $('#step-msg').textContent = '';
    if (runs) { stopClock(); return; }
    endAt = Date.now() + timeOf(doing) * 1000;
    chime([880], 0.08);
    $('#step-art').classList.add('is-running');
    $('#step-run').textContent = '멈추기';
    runs = setInterval(tick, 250);
    tick();
    // 재는 동안에는 화면이 꺼지지 않게 합니다
    const mine = runs;
    navigator.wakeLock?.request('screen').then((w) => { if (runs === mine) stay = w; else w.release(); }).catch(() => {});
  });
  const callName = () => { const n = calledBy(kid); return !n ? '' : /[가-힣]$/.test(n) ? `${josa(n, '아', '야')}, ` : `${n}, `; };
  // speak: 아이가 눌러서 다음 일로 넘어왔을 때만 말해 줍니다
  const drawStep = (speak) => {
    const mine = habits.filter((b) => b.closest('li').dataset.when === half);
    const left = mine.filter((b) => !b.checked);
    if (only && !left.some((b) => b.name === only)) only = '';
    if (left.length && left.every((b) => skipped.has(b.name))) skipped.clear();
    const now = left.find((b) => (only ? b.name === only : !skipped.has(b.name)));
    const who = `${callName()}${only ? '이 일을 해 볼까요?' : '지금 할 일이에요.'}`;
    $('#step-no').textContent = now ? `${left.length}개 남았어요` : '';
    if (doing && now?.name === doing && !speak) { $('#step-who').textContent = who; return; }
    stopClock();
    doing = now?.name ?? '';
    $('#step-msg').textContent = '';
    $('#step-time').hidden = !timeOf(doing);
    $('#step .step__do').hidden = !now;
    $('#step-later').hidden = !!only || left.length < 2;
    $('#step-art').classList.toggle('has-time', !!timeOf(doing));
    if (!now) {
      const word = half === 'am' ? '아침' : '저녁';
      $('#step-art').replaceChildren(robot(day, Number($('#robot').dataset.look?.split('-')[1]) || 0));
      putSeal($('#step-art'), true);
      $('#step-who').textContent = `${callName()}잘했어요!`;
      $('#step-title').textContent = `${word} 할 일을 다 했어요`;
      const rest = habits.filter((b) => !b.checked).length;
      $('#step-small').textContent = rest ? `${half === 'am' ? '저녁' : '아침'} 할 일이 ${rest}개 남아 있어요.` : '오늘 할 일을 모두 해냈어요.';
      return;
    }
    const li = now.closest('li');
    const pic = todoPic(doing);
    const act = timeOf(doing) ? acting(doing.startsWith('own-') ? kindOf(ownText(doing)) : doing) : null;
    pic.classList.toggle('has-act', !!act);
    $('#step-art').replaceChildren(pic, ...(act ? [act] : []));
    $('#step-who').textContent = who;
    $('#step-title').textContent = li.querySelector('span').textContent;
    $('#step-small').textContent = li.querySelector('small')?.textContent ?? '';
    stopClock();
    if (speak && !cheer.open && !queue.length) chat(callName(), `${$('#step-title').textContent}.`);
  };
  const stepOn = () => $('#step').classList.contains('is-on');
  // 네모는 체크하고, 글이나 그림을 누르면 그 할 일이 크게 나옵니다. 이미 한 일은 누르면 취소됩니다
  $('#habit-list').addEventListener('click', (e) => {
    const l = e.target.closest('label');
    const b = l?.querySelector('input');
    if (!b || e.target === b || b.checked) return;
    // 네모 둘레를 눌러도 네모를 누른 것으로 봅니다
    const r = b.getBoundingClientRect();
    if (e.clientX > r.left - 12 && e.clientY < r.bottom + 12) return;
    e.preventDefault();
    if (newDay()) return;
    only = b.name;
    listAt = { name: b.name, y: scrollY };
    location.hash = '#step';
  });
  $('#step-open').addEventListener('click', () => { only = ''; });
  const openStep = () => { doing = null; skipped.clear(); drawStep(true); };
  $('#step-done').addEventListener('click', () => {
    if (newDay()) return;
    const b = habits.find((x) => x.name === doing);
    if (!b) return;
    const back = !!only;
    b.checked = true;
    b.dispatchEvent(new Event('change', { bubbles: true }));
    if (back) { location.hash = '#habit'; return; }
    drawStep(true);
    $('#step-title').focus({ preventScroll: true });
  });
  $('#step-later').addEventListener('click', () => { skipped.add(doing); doing = null; drawStep(true); $('#step-title').focus({ preventScroll: true }); });

  const showHabits = (act) => {
    const n = done1();
    const left = habits.length - n;
    const total = fullDays.size ? ` 모두 해낸 날은 ${fullDays.size}일이에요.` : '';
    $('#habit-msg').textContent = (!left ? '완성! 오늘 할 일을 모두 해냈어요.' : n ? `${n}가지를 해냈어요. 완성까지 ${left}개 남았어요.` : '할 일을 하나 해낼 때마다 조각이 하나씩 끼워져요.') + total;
    putSeal($('#habit .now'), habits.length > 0 && !left);
    showHalf();
    drawStreak();
    showRewards(act);
    if (!act && stepOn()) drawStep();
  };
  let bonusGrade;
  const drawBonus = () => {
    bonusGrade = grade > 3;
    $('#bonus-list').replaceChildren(...BONUS[new Date().getDay()].map(([name, text, big]) => row(name, bonusGrade && big ? big : text, '별 2개', '', true)));
    document.querySelectorAll('#bonus-list input').forEach((b) => { b.checked = bonus.done.includes(b.name); });
  };
  const drawHabits = () => {
    const plan = readPlan();
    document.querySelectorAll('#habit-list .is-own').forEach((li) => li.remove());
    const own = plan.own.map((x) => { const li = row(x.id, x.text, { teeth: '3분 동안 꼼꼼히', hands: '비누로 30초 동안' }[kindOf(x.text)] ?? '우리 집 할 일', x.when === 'am' ? 'am' : 'pm'); li.classList.add('is-own'); return li; });
    const all = [...builtIn, ...own];
    $('#habit-list').append(...inOrder(plan).map((n) => all.find((li) => li.querySelector('input').name === n)));
    habits = [...document.querySelectorAll('#habit-list input')].filter((b) => !plan.hide.includes(b.name));
    drawBonus();
  };
  const loadHabits = () => {
    if (day === today()) return;
    day = today();
    page = null;
    drawHabits();
    const s = store.get('habits', {}) || {};
    habits.forEach((b) => { b.checked = s.day === day && Array.isArray(s.done) && s.done.includes(b.name); });
    habitAt = (s.day === day && s.at) || {};
    const x = store.get('bonus', {}) || {};
    const names = [...BONUS[new Date().getDay()].map(([n]) => n), 'diary', 'pen'];
    bonus = x.day === day ? { day, done: (x.done || []).filter((n) => names.includes(n)), at: x.at || {} } : { day, done: [], at: {} };
    document.querySelectorAll('#bonus-list input').forEach((b) => { b.checked = bonus.done.includes(b.name); });
    showHabits();
  };
  const saveHabits = (act) => {
    const done = habits.filter((x) => x.checked).map((x) => x.name);
    store.set('habits', { day, done, at: habitAt });
    if (done.length === habits.length) fullDays.add(day); else fullDays.delete(day);
    store.set('habitDays', [...fullDays]);
    drawIsle();
    showHabits(act);
  };
  $('#habit-list').addEventListener('change', (e) => {
    if (newDay()) return;
    habitAt[e.target.name] = Date.now();
    if (e.target.checked) chime([659, 880], 0.07);
    saveHabits(e.target.checked);
    changed();
  });
  $('#bonus-list').addEventListener('change', (e) => {
    if (newDay()) return;
    const { name, checked } = e.target;
    bonus.done = checked ? [...new Set([...bonus.done, name])] : bonus.done.filter((n) => n !== name);
    bonus.at[name] = Date.now();
    store.set('bonus', bonus);
    if (checked) chime([659, 880, 1175], 0.07);
    showRewards(checked);
    changed();
  });
  loadHabits();

  /* 어른 설정: 두 자리 곱셈을 풀어야 열리고, 다른 화면으로 가면 다시 잠깁니다 */
  let gate = 0;
  const shutGate = () => {
    const a = 13 + Math.floor(Math.random() * 6);
    const b = 6 + Math.floor(Math.random() * 4);
    gate = a * b;
    $('#gate-q').textContent = `${a} × ${b} =`;
    $('#gate-in').value = '';
    $('#gate-msg').textContent = '';
    $('#gate').hidden = false;
    $('#parent-in').hidden = true;
  };
  const OWN_MAX = 6;
  const drawPlan = () => {
    const plan = readPlan();
    const save = (p) => { keepPlan(p); drawHabits(); const s = store.get('habits', {}) || {}; habits.forEach((b) => { b.checked = s.day === day && (s.done || []).includes(b.name); }); document.querySelectorAll('#bonus-list input').forEach((b) => { b.checked = bonus.done.includes(b.name); }); saveHabits(); changed(); drawPlan(); };
    const order = inOrder(plan);
    const whenOf = (n) => plan.own.find((x) => x.id === n)?.when ?? builtIn.find((li) => li.querySelector('input').name === n).dataset.when;
    // 같은 때의 바로 앞 할 일과 자리를 바꿉니다
    const upper = (name, text) => {
      const i = order.indexOf(name);
      const j = order.slice(0, i).reduce((was, n, k) => (whenOf(n) === whenOf(name) ? k : was), -1);
      const b = make('button', 'plans__do', '위로');
      b.setAttribute('aria-label', `${text} 위로 옮기기`);
      b.dataset.up = name;
      b.disabled = j < 0;
      b.addEventListener('click', () => {
        const next = [...order];
        next.splice(i, 1);
        next.splice(j, 0, name);
        save({ ...plan, order: next });
        const to = $(`#plan [data-up="${name}"]`);
        (to.disabled ? to.closest('li').querySelector('input, .btn') : to).focus();
      });
      return b;
    };
    const rows = [...builtIn.map((li) => {
      const name = li.querySelector('input').name;
      const out = make('li', '', '');
      const l = make('label', 'check', '');
      const i = document.createElement('input');
      Object.assign(i, { type: 'checkbox', checked: !plan.hide.includes(name) });
      i.addEventListener('change', () => {
        if (!i.checked && planned().length <= 1) { i.checked = true; $('#plan-msg').textContent = '할 일은 하나 이상 있어야 해요.'; return; }
        $('#plan-msg').textContent = '';
        save({ ...plan, hide: i.checked ? plan.hide.filter((n) => n !== name) : [...plan.hide, name] });
        $(`#plan [data-name="${name}"]`)?.focus();
      });
      i.dataset.name = name;
      const text = li.querySelector('span').textContent;
      l.append(i, todoPic(name, text), make('span', '', text));
      out.append(l, upper(name, text));
      return [name, out];
    }), ...plan.own.map((x) => {
      const out = make('li', 'plan__own', '');
      const b = make('button', 'btn', '빼기');
      b.setAttribute('aria-label', `${x.text} 빼기`);
      b.addEventListener('click', () => {
        if (planned().length <= 1) { $('#plan-msg').textContent = '할 일은 하나 이상 있어야 해요.'; return; }
        save({ ...plan, own: plan.own.filter((o) => o.id !== x.id) });
        $('#plan-text').focus();
      });
      out.append(todoPic(x.id, x.text), make('span', '', x.text), upper(x.id, x.text), b);
      return [x.id, out];
    })];
    $('#plan').replaceChildren(...['am', 'pm'].flatMap((w) => [make('li', 'plan__when', w === 'am' ? '아침' : '저녁'), ...order.filter((n) => whenOf(n) === w).map((n) => rows.find((r) => r[0] === n)[1])]));
    $('#plan-add').onsubmit = (e) => {
      e.preventDefault();
      const text = $('#plan-text').value.trim();
      if (!text) { $('#plan-msg').textContent = '할 일을 적어 주세요.'; return; }
      if (plan.own.length >= OWN_MAX) { $('#plan-msg').textContent = `우리 집 할 일은 ${OWN_MAX}개까지 더할 수 있어요.`; return; }
      const id = `own-${Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => String.fromCharCode(97 + (n % 26))).join('')}`;
      $('#plan-text').value = '';
      $('#plan-msg').textContent = '더했어요.';
      save({ ...plan, own: [...plan.own, { id, text, when: $('#plan-when').value }] });
    };
  };
  const tellLevel = () => { $('#level-now').textContent = `지금은 ${grade}학년 ${term()}학기 ${grade > 2 ? '수학, 사회, 과학이' : '셈이'} 나와요. 셈은 ${josa(SUM_ABOUT[grade][term() - 1], '이에요', '예요')}.`; };
  const drawParent = () => {
    const g = readGift();
    $('#parent-who').textContent = kids.length > 1 || calledBy(kid) ? `${nameOf(me())}의 설정이에요. 고치면 바로 저장돼요.` : '고치면 바로 저장돼요.';
    $('#gift-on').checked = g.on;
    $('#gift-every').value = String(g.every);
    $('#gift-text').value = g.text;
    $('#gift-more').hidden = !g.on;
    $('#cheer-text').value = store.get('cheer', '');
    $('#level').value = String(chosenTerm() || '');
    tellLevel();
    $('#sound-on').checked = soundOn();
    drawPlan();
  };
  $('#gate').addEventListener('submit', (e) => {
    e.preventDefault();
    if (Number($('#gate-in').value) !== gate) { shutGate(); $('#gate-msg').textContent = '답이 달라요. 어른에게 부탁해요.'; return; }
    $('#gate').hidden = true;
    $('#parent-in').hidden = false;
    drawParent();
  });
  ['gift-on', 'gift-every', 'gift-text'].forEach((id) => $(`#${id}`).addEventListener('change', () => {
    store.set('gift', { on: $('#gift-on').checked, every: Number($('#gift-every').value), text: $('#gift-text').value.trim() });
    store.set('giftAt', Date.now());
    changed();
    $('#gift-more').hidden = !$('#gift-on').checked;
    drawBook();
  }));
  $('#level').addEventListener('change', (e) => { store.set('level', e.target.value && `${grade}:${e.target.value}`); store.set('levelAt', Date.now()); changed(); sheetSums = []; setGrade(); tellLevel(); });
  $('#cheer-text').addEventListener('change', (e) => { store.set('cheer', e.target.value.trim()); store.set('cheerAt', Date.now()); changed(); });
  $('#sound-on').addEventListener('change', (e) => store.set('mute', !e.target.checked));
  shutGate();
  addEventListener('hashchange', () => { shutGate(); if (location.hash !== '#album') page = null; drawBook(); });

  /* 준비 */
  const boxes = [...document.querySelectorAll('#ready input')];
  const mids = [...document.querySelectorAll('#cal-mid input')];
  let done = {};
  let readyAt = {};
  const markReady = (name, on) => { done[name] = on; readyAt[name] = Date.now(); store.set('ready', done); store.set('readyAt', readyAt); changed(); };
  const loadReady = () => { done = store.get('ready', {}) || {}; readyAt = store.get('readyAt', {}) || {}; [...boxes, ...mids].forEach((b) => { b.checked = done[b.name] === true; }); };
  loadReady();
  // 6학년 달력에 나오는 중학교 준비
  const drawMid = () => { const n = mids.filter((b) => b.checked).length; $('#cal-mid-count').textContent = n === mids.length ? '모두 했어요. 준비가 끝났어요!' : n ? `${mids.length}가지 중 ${n}가지를 했어요.` : '배정 안내부터 예방접종까지, 하나씩 표시해요.'; putSeal($('#cal-mid-count'), n === mids.length, 'seal--in'); };
  mids.forEach((b) => b.addEventListener('change', () => { markReady(b.name, b.checked); drawMid(); }));
  const showDone = () => {
    const mine = boxes.filter((b) => b.closest('.todo').dataset.grade.includes(grade));
    const n = mine.filter((b) => b.checked).length;
    $('#ready-bar').replaceChildren(...mine.map((_, i) => make('i', i < n ? 'is-in' : '', '')));
    $('#ready-msg').textContent = n === mine.length ? (grade > 1 ? '모두 해냈어요. 정말 멋져요!' : '모두 해냈어요. 학교 갈 준비 끝!') : n ? `${n}가지를 해냈어요.` : '';
    ['#ready .now', '.plate--ready'].forEach((at) => putSeal($(at), mine.length > 0 && n === mine.length));
  };
  boxes.forEach((b) => {
    b.addEventListener('change', () => { markReady(b.name, b.checked); showDone(); });
  });

  /* 학년 */
  const swaps = [...document.querySelectorAll('[data-more]')].map((e) => [e, e.textContent]);
  // 날짜가 바뀌었으면 오늘 것으로 새로 그리고 true를 돌려줍니다
  const newDay = () => {
    if (daily.day === today()) return false;
    daily = readDaily();
    GRADES.forEach((g) => { at[g] = firstOf(g); });
    loadHabits();
    setGrade();
    return true;
  };
  // 화면을 켜 둔 채 자정이 지나도 새 날로 바뀝니다
  setInterval(() => { if (!document.hidden) newDay(); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { newDay(); sync(); } else if (waiting) sync(); });
  // 습관의 말은 4학년부터 나이에 맞는 말로 바뀝니다
  const bigs = [...document.querySelectorAll('[data-big]')].map((e) => [e, e.textContent]);
  const setGrade = () => {
    $('#grade').value = grade;
    bigs.forEach(([e, small]) => { e.textContent = grade > 3 ? e.dataset.big : small; });
    if (bonusGrade !== grade > 3) drawBonus();
    drawMid();
    if ($('#cal').classList.contains('is-on')) showPreCard();
    swaps.forEach(([e, one]) => { e.textContent = grade > 1 ? e.dataset.more.replace('N', grade) : one; });
    document.querySelectorAll('[data-grade]').forEach((e) => { e.hidden = !e.dataset.grade.includes(grade); });
    remake = false;
    drawWord();
    showKept();
    if ($('#print').classList.contains('is-on')) drawSheet();
    if ($('#sites').classList.contains('is-on')) drawSites();
    // 그 학기에 배우는 셈만 고를 수 있습니다
    [['add', '+'], ['sub', '-'], ['mul', '×'], ['div', '÷']].forEach(([id, op]) => { $(`#op-${id}`).hidden = !turns().includes(op); $(`[for="op-${id}"]`).hidden = !turns().includes(op); });
    $('#op-add').closest('fieldset').hidden = new Set(turns()).size < 2;
    if (!turns().includes($('input[name="op"]:checked').value)) $(`input[name="op"][value="${turns()[0]}"]`).checked = true;
    const asked = location.hash.slice(1);
    openMore(subjectIds.includes(asked) ? asked : subject.id);
    // 다른 학년의 과목을 보고 있었다면 학습관으로 돌아갑니다
    if ((subjectIds.includes(asked) && asked !== subject.id) || (asked === 'trace' && grade !== 1)) location.hash = '#study';
    picked = false;
    newSum();
    showDaily();
    showDone();
    askYear();
  };
  const toGrade = (g) => {
    grade = g;
    store.set('grade', grade);
    store.set('gradeAt', Date.now());
    changed();
    if (!newDay()) setGrade();
  };
  // 3월과 4월에는 지난 학년 그대로인 아이에게 새 학년으로 바꿀지 한 번 묻습니다. 3월 전에 푼 기록이 있는 아이만 묻습니다
  const askYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    const spring = new Date(year, 2, 1);
    const old = Object.keys(store.get('log', {}) || {}).some((k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d) < spring; });
    const show = [2, 3].includes(now.getMonth()) && grade < 6 && old && store.get('gradeAt', 0) < spring.getTime() && store.get('newYear', 0) !== year;
    $('#up').hidden = !show;
    if (!show) return;
    $('#up-title').textContent = `이제 ${grade + 1}학년인가요?`;
    $('#up-yes').textContent = `${grade + 1}학년으로 바꾸기`;
  };
  $('#up-yes').addEventListener('click', () => { toGrade(grade + 1); $('#study-title').focus(); });
  $('#up-no').addEventListener('click', () => { store.set('newYear', new Date().getFullYear()); askYear(); $('#study-title').focus(); });
  $('#grade').addEventListener('change', (e) => toGrade(Number(e.target.value)));
  setGrade();

  // 저장된 기록을 화면에 다시 올립니다. keep이면 풀고 있던 문제를 그대로 둡니다
  const loadKid = (keep) => {
    const before = grade;
    grade = gradeOf(store.get('grade', 1));
    daily = readDaily();
    refill(stamps, list('stamps'));
    refill(fullDays, list('habitDays'));
    kept = loadKept();
    day = '';
    loadHabits();
    loadReady();
    // 다른 기기의 기록을 받는 동안 적고 있던 글은 지우지 않습니다
    if (!keep) closeForm();
    drawCal();
    if (!keep || !$('#pre-list').contains(document.activeElement)) drawPre();
    if ($('#report').classList.contains('is-on')) drawReport();
    if (!keep && $('#diary').classList.contains('is-on')) openDiary();
    if (!keep) { openAgain(); openDict(); }
    if (!keep || grade !== before) {
      GRADES.forEach((g) => { at[g] = firstOf(g); });
      setGrade();
      return;
    }
    // 다른 기기에서 이미 푼 문제가 나와 있고 아직 누르지 않았다면 다음 문제로 바꿉니다
    GRADES.forEach((g) => {
      if (remake || !daily[g].words.includes(spot(g)) || (g === grade && $('#word-choices .btn:disabled'))) return;
      at[g] = firstOf(g);
      if (g === grade) drawWord();
    });
    if (daily.more[subject.id].includes(moreAt) && !$('#more-choices .btn:disabled')) openMore(subject.id); else moreLead();
    showDaily();
    showKept();
    showDone();
  };

  /* 누가 공부하나요 */
  const box = $('#who');
  const photo = (pic) => { const i = new Image(); i.src = `images/f/${faceOf(pic)}.webp`; i.alt = ''; i.width = 48; i.height = 48; i.className = `face face--${Object.keys(FACES).indexOf(faceOf(pic)) % 6}`; return i; };
  const drawKids = () => {
    const many = kids.length > 1 || me().at > 0 || !!calledBy(kid);
    $('#who-open').replaceChildren(...(many ? [photo(me().pic)] : []), make('span', '', many ? nameOf(me()) : '이름 넣기'));
    $('#who-open').setAttribute('aria-label', many ? `${nameOf(me())}, 지금 공부하는 아이 바꾸기` : '이름 넣기, 아이 이름과 그림');
    const list = kids.map((x) => {
      const b = make('button', 'btn kid', '');
      const n = store.get('stamps', [], x.id).length || 0;
      b.append(photo(x.pic), make('strong', '', nameOf(x)), make('span', '', `${gradeOf(store.get('grade', 1, x.id))}학년, 도장\u00a0${n}개`));
      b.setAttribute('aria-pressed', String(x.id === kid));
      // 기록을 불러오기 전에 창부터 닫습니다
      b.addEventListener('click', () => { box.close(); if (x.id !== kid) switchTo(x.id); });
      const li = make('li', '', '');
      li.append(b);
      return li;
    });
    // 다른 기기의 기록을 받아도 목록이 그대로면 다시 그리지 않습니다. 누르는 사이에 단추가 바뀌면 누른 것이 사라집니다
    if (list.map((x) => x.outerHTML).join('') !== $('#kids').innerHTML) $('#kids').replaceChildren(...list);
    $('#kid-add').hidden = kids.length >= MAX_KIDS;
    $('#kid-pic').textContent = '이름과 그림 바꾸기';
    $('#kid-drop').textContent = '이 아이 기록 지우기';
    $('#kid-drop').hidden = kids.length < 2;
    delete $('#kid-drop').dataset.sure;
  };
  const switchTo = (id) => {
    hush();
    if (canSpeak) speechSynthesis.cancel();
    kid = id;
    saveKids();
    shutGate();
    loadKid();
    drawKids();
  };
  const taken = (p) => kids.some((x) => faceOf(x.pic) === faceOf(p));
  const freePic = (want) => (want && !taken(want) ? want : Object.keys(FACES).find((p) => !taken(p)));
  const addKid = (pic) => { const x = { id: newId(), pic, at: Date.now() }; kids.push(x); saveKids(); return x.id; };
  let editing = false;
  const pickPic = (edit) => {
    editing = edit;
    $('#who-list').hidden = true;
    $('#who-form').hidden = false;
    $('#who-title').textContent = edit ? '내 이름과 그림' : '새 친구';
    $('#who-grade').hidden = edit;
    $('#who-save').textContent = edit ? '바꾸기' : '시작하기';
    const now = edit ? faceOf(me().pic) : freePic();
    $('#who-name').value = edit ? calledBy(kid) : '';
    $('#pics').replaceChildren(...Object.entries(FACES).map(([pic, word]) => {
      const l = make('label', 'pic', '');
      const i = document.createElement('input');
      Object.assign(i, { type: 'radio', name: 'pic', value: pic, checked: pic === now, disabled: pic !== now && taken(pic) });
      i.setAttribute('aria-label', word);
      l.append(i, photo(pic));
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
  $('#who-open').addEventListener('click', () => { const fresh = kids.length === 1 && !me().at && !calledBy(kid); showWho(); if (fresh) pickPic(true); });
  $('#who-close').addEventListener('click', () => box.close());
  $('#who-back').addEventListener('click', showWho);
  $('#kid-add').addEventListener('click', () => pickPic(false));
  $('#kid-pic').addEventListener('click', () => pickPic(true));
  $('#who-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const pic = $('#pics input:checked').value;
    const name = $('#who-name').value.trim().slice(0, 10);
    if (editing) { if (name !== calledBy(kid)) { store.set('name', name); store.set('nameAt', Date.now()); } if (pic !== faceOf(me().pic)) Object.assign(me(), { pic, at: Date.now() }); saveKids(); showDaily(); changed(); showWho(); return; }
    const id = addKid(pic);
    store.set('name', name, id);
    store.set('nameAt', Date.now(), id);
    store.set('grade', Number($('input[name="new-grade"]:checked').value), id);
    store.set('gradeAt', Date.now(), id);
    switchTo(id);
    changed();
    box.close();
  });
  const dropKid = (id) => {
    kids = kids.filter((x) => x.id !== id);
    dropDiary(id);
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
  if (kids.length > 1 && store.get('whoDay', '') !== today()) { store.set('whoDay', today()); showWho(); }

  /* 달력: 아이마다 적은 일정과 공휴일, 켜 두면 예비초 준비. 일정의 글은 이 기기에만 둡니다 */
  const { holidays: HOLIDAYS, always: ALWAYS, prep: PREP } = window.CAL;
  const WEEK = '일월화수목금토';
  const sayDay = (s) => { const d = dateOf(s); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  const sayFull = (s) => `${sayDay(s)} ${WEEK[dateOf(s).getDay()]}요일`;
  const sayTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`; };
  const LAST_YEAR = Math.max(...Object.keys(HOLIDAYS));
  const holiday = (s) => (HOLIDAYS[s.slice(0, 4)] ?? (s.slice(0, 4) > LAST_YEAR ? ALWAYS : {}))[s.slice(5)] ?? '';
  const eventsOf = (id) => { const v = store.get('events', [], id); return Array.isArray(v) ? v.filter((e) => e && typeof e.t === 'string' && isDay(e.d)) : []; };
  // 2월 29일에 태어난 아이의 생일은 29일이 없는 해에 28일에 보여 줍니다
  const falls = (e, s) => e.d === s || (s > e.d && ((e.r === 'w' && dateOf(e.d).getDay() === dateOf(s).getDay()) || (e.r === 'y' && (e.d.slice(5) === s.slice(5) || (e.d.endsWith('-02-29') && s.endsWith('-02-28') && later(s, 1).endsWith('-03-01'))))));

  // 준비 목록의 날짜를 입학하는 해에 맞춥니다. 앞에 -가 있으면 입학 전해, +가 있으면 다음 해입니다
  const prepOf = (year, id = kid) => {
    const own = store.get('preDates', {}, id) || {};
    return PREP.map((x) => {
      const y = { ...x, ...x.exact?.[year] };
      const at = (v) => (v[0] === '-' ? `${year - 1}${v}` : v[0] === '+' ? `${year + 1}-${v.slice(1)}` : `${year}-${v}`);
      const mine = x.own && isDay(own[x.id]) ? own[x.id] : '';
      return { ...y, mine, from: at(y.from), to: at(y.to) };
    });
  };
  const nextYear = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() > 5 ? 1 : 0); };
  const preYear = (id = kid) => { const v = store.get('pre', null, id); return { year: Number.isInteger(v?.year) ? v.year : nextYear(), on: v?.on === true }; };
  const prepDone = (id, name) => (id === kid ? done : store.get('ready', {}, id) || {})[name] === true;

  // 예비초 안내는 1학년이거나, 켜 두었거나, 표시한 것이 있는 집에만 보여 줍니다
  const showPreCard = () => {
    const any = kids.some((k) => gradeOf(store.get('grade', 1, k.id)) === 1 || preYear(k.id).on) || grade === 1 || PREP.some((x) => done[x.id] === true);
    $('#cal-pre-card').hidden = !any;
    $('#cal-key-pre').hidden = !any;
  };
  let calDay = iso(new Date());
  let calAt = calDay.slice(0, 7);
  let fixing = '';
  // 달력에 올릴 모든 것. 아이가 둘 이상이면 누구의 일정인지 함께 적습니다
  const gather = () => kids.flatMap((k) => {
    const who = kids.length > 1 ? nameOf(k) : '';
    const { year, on } = preYear(k.id);
    const prep = !on ? [] : prepOf(year, k.id).filter((x) => !x.only && !prepDone(k.id, x.id) && (!x.own || x.mine || x.id === 'pre-first'))
      .map((x) => ({ id: x.id, kid: k.id, who, prep: true, d: x.mine || x.to, h: '', r: '', t: x.own ? x.what : `${x.what} (이날까지)` }));
    return [...eventsOf(k.id).map((e) => ({ ...e, kid: k.id, who })), ...prep];
  });
  const onDay = (all, s) => all.filter((e) => falls(e, s)).sort((a, b) => (a.h || '').localeCompare(b.h || ''));

  const planRow = (e, day) => {
    const li = make('li', e.prep ? 'prep' : 'mine', '');
    const body = make('div', '', '');
    body.append(make('small', 'plans__tag', e.prep ? '예비초 준비' : '우리 집 일정'));
    if (day) body.append(make('small', '', sayFull(day)));
    body.append(make('span', 'plans__what', e.t));
    const about = [e.h && sayTime(e.h), e.who, { w: '매주', y: '해마다' }[e.r]].filter(Boolean).join(', ');
    if (about) body.append(make('small', '', about));
    li.append(body);
    return li;
  };
  const drawCal = () => {
    const [y, m] = calAt.split('-').map(Number);
    const all = gather();
    const now = iso(new Date());
    $('#cal-title').textContent = `${y}년 ${m}월`;
    $('#cal-none').hidden = !!HOLIDAYS[y];
    $('#cal-none').textContent = y > LAST_YEAR ? `${y}년은 설날, 추석, 부처님 오신 날과 대체공휴일을 아직 넣지 않았어요.` : `${y}년 공휴일은 넣지 않았어요.`;
    const first = new Date(y, m - 1, 1).getDay();
    const size = new Date(y, m, 0).getDate();
    $('#cal-days').replaceChildren(...Array.from({ length: size }, (_, i) => {
      const s = `${calAt}-${two(i + 1)}`;
      const its = onDay(all, s);
      const rest = holiday(s);
      const b = make('button', 'day', '');
      if (!i) b.style.gridColumnStart = first + 1;
      b.append(make('span', 'day__n', String(i + 1)));
      if (rest) b.append(make('span', 'day__rest', rest));
      const marks = make('span', 'day__marks', '');
      its.slice(0, 3).forEach((e) => marks.append(make('span', e.prep ? 'prep' : 'mine', e.t)));
      b.append(marks);
      b.classList.toggle('day--red', !!rest || (first + i) % 7 === 0);
      b.setAttribute('aria-pressed', String(s === calDay));
      if (s === now) b.setAttribute('aria-current', 'date');
      b.setAttribute('aria-label', [sayFull(s), s === now && '오늘', rest, its.length && `일정 ${its.length}개`].filter(Boolean).join(', '));
      b.dataset.day = s;
      return b;
    }));
    const its = onDay(all, calDay);
    $('#cal-day').textContent = `${sayFull(calDay)}${holiday(calDay) ? `, ${holiday(calDay)}` : ''}`;
    $('#cal-list').replaceChildren(...(its.length ? its.map((e) => {
      const li = planRow(e);
      if (e.prep) { const a = make('a', '', '자세히'); a.href = '#pre'; if (e.kid === kid) li.append(a); return li; }
      if (e.kid !== kid) return li;
      const fix = make('button', 'plans__do', '고치기');
      fix.setAttribute('aria-label', `${e.t} 고치기`);
      fix.addEventListener('click', () => openForm(e));
      const del = make('button', 'plans__do', '지우기');
      del.setAttribute('aria-label', `${e.t} 지우기`);
      del.addEventListener('click', () => {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = e.r ? '반복 모두 지우기' : '정말 지우기'; del.setAttribute('aria-label', `${e.t} ${del.textContent}`); return; }
        if (fixing === e.id) closeForm();
        store.set('events', eventsOf(kid).filter((x) => x.id !== e.id));
        store.set('eventsGone', { ...dict('eventsGone'), [e.id]: Date.now() });
        changed();
        drawCal();
        $('#cal-msg').textContent = `‘${e.t}’ 일정을 지웠어요.`;
        $('#cal-new').focus();
      });
      li.append(fix, del);
      return li;
    }) : [make('li', 'plans__none', '이날은 일정이 없어요.')]));
    const soon = [];
    for (let n = 0; n < 60 && soon.length < 5; n++) { const s = later(now, n); onDay(all, s).forEach((e) => { if (soon.length < 5) soon.push(planRow(e, s)); }); }
    $('#cal-soon').replaceChildren(...(soon.length ? soon : [make('li', 'plans__none', '두 달 안에 잡힌 일정이 없어요.')]));
    $('#cal-where').textContent = store.get('link', null) ? '연결한 기기에서 같은 일정을 함께 봐요. 일정은 서버에도 저장돼요.' : '일정은 이 기기에만 있어요. 기기를 연결하면 가족이 함께 보고, 그때는 일정이 서버에도 저장돼요.';
    const { year, on } = preYear();
    const mine = prepOf(year).filter((x) => !x.only);
    const n = mine.filter((x) => done[x.id] === true).length;
    showPreCard();
    drawMid();
    $('#cal-pre').textContent = on || n ? `${year}년 입학 준비 ${mine.length}가지 중 ${n}가지를 했어요.` : '취학통지서부터 입학식까지, 할 일을 때에 맞춰 알려 줘요.';
  };
  const goMonth = (n) => {
    const [y, m] = calAt.split('-').map(Number);
    calAt = iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
    calDay = calAt === iso(new Date()).slice(0, 7) ? iso(new Date()) : `${calAt}-01`;
    closeForm();
    drawCal();
  };
  const closeForm = () => { fixing = ''; $('#cal-form').hidden = true; $('#cal-new').hidden = false; $('#cal-new').setAttribute('aria-expanded', 'false'); $('#cal-msg').textContent = ''; };
  const openForm = (e) => {
    fixing = e?.id ?? '';
    $('#cal-what').value = e?.t ?? '';
    $('#cal-date').value = e?.d ?? calDay;
    $('#cal-time').value = e?.h ?? '';
    $('#cal-again').value = e?.r ?? '';
    $('#cal-save').textContent = e ? '고친 대로 저장하기' : '저장하기';
    $('#cal-msg').textContent = '';
    $('#cal-form').hidden = false;
    $('#cal-new').hidden = true;
    $('#cal-new').setAttribute('aria-expanded', 'true');
    $('#cal-what').focus();
  };
  $('#cal-prev').addEventListener('click', () => goMonth(-1));
  $('#cal-next').addEventListener('click', () => goMonth(1));
  $('#cal-today').addEventListener('click', () => { calDay = iso(new Date()); calAt = calDay.slice(0, 7); closeForm(); drawCal(); });
  $('#cal-days').addEventListener('click', (ev) => {
    const b = ev.target.closest('.day');
    if (!b) return;
    calDay = b.dataset.day;
    // 새 일정을 적는 중이면 글은 두고 날짜만 바꿉니다
    if (!$('#cal-form').hidden && !fixing) $('#cal-date').value = calDay; else closeForm();
    drawCal();
    $(`[data-day="${calDay}"]`).focus({ preventScroll: true });
  });
  $('#cal-new').addEventListener('click', () => openForm());
  $('#cal-cancel').addEventListener('click', () => { closeForm(); $('#cal-new').focus(); });
  $('#cal-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const t = $('#cal-what').value.trim().slice(0, 30);
    const d = $('#cal-date').value;
    if (!t || !isDay(d)) { $('#cal-msg').textContent = t ? '날짜를 골라 주세요.' : '무슨 일정인지 적어 주세요.'; return; }
    const e = { id: fixing || newId(), t, d, h: $('#cal-time').value, r: $('#cal-again').value, at: Date.now() };
    const ok = store.set('events', [...eventsOf(kid).filter((x) => x.id !== e.id), e]);
    if (!ok) { $('#cal-msg').textContent = '이 브라우저는 저장을 막아 두어 적을 수 없어요.'; return; }
    changed();
    closeForm();
    calDay = d;
    calAt = d.slice(0, 7);
    drawCal();
    $('#cal-msg').textContent = `${sayDay(d)}에 ‘${t}’ 일정을 적었어요.`;
    $('#cal-new').focus();
  });

  /* 휴대폰 달력이 읽는 파일(.ics). 시간이 있으면 한 시간 전, 없으면 전날 아침 9시에 알립니다 */
  const icsOf = (all) => {
    const text = (v) => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, ' ');
    const flat = (s) => s.replace(/-/g, '');
    // 한 줄은 75바이트까지라 넘으면 접습니다
    const bytes = (v) => new TextEncoder().encode(v).length;
    const fold = (v) => [...v].reduce((a, c) => { if (bytes(a[a.length - 1] + c) > 74) a.push(''); a[a.length - 1] += c; return a; }, ['']).join('\r\n ');
    const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//el-school//calendar//KO', 'CALSCALE:GREGORIAN', ...all.flatMap((e) => [
      'BEGIN:VEVENT', `UID:${e.kid}-${e.id}@el-school`, `DTSTAMP:${stamp}`,
      ...(e.h ? [`DTSTART:${flat(e.d)}T${e.h.replace(':', '')}00`, 'DURATION:PT1H'] : [`DTSTART;VALUE=DATE:${flat(e.d)}`, `DTEND;VALUE=DATE:${flat(later(e.d, 1))}`]),
      ...(e.r ? [`RRULE:FREQ=${e.r === 'w' ? 'WEEKLY' : e.d.endsWith('-02-29') ? 'YEARLY;BYMONTH=2;BYMONTHDAY=-1' : 'YEARLY'}`] : []),
      `SUMMARY:${text(e.who ? `${e.who}: ${e.t}` : e.t)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${text(e.t)}`, `TRIGGER:${e.h ? '-PT1H' : '-PT15H'}`, 'END:VALARM', 'END:VEVENT',
    ]), 'END:VCALENDAR', ''].map(fold).join('\r\n');
  };
  $('#cal-out').addEventListener('click', () => {
    const now = iso(new Date());
    const all = gather().filter((e) => e.r || e.d >= now);
    if (!all.length) { $('#cal-out-msg').textContent = '보낼 일정이 아직 없어요.'; return; }
    const a = make('a', '', '');
    a.href = URL.createObjectURL(new Blob([icsOf(all)], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'school-calendar.ics';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    $('#cal-out-msg').textContent = `일정 ${all.length}개를 담았어요. 받은 파일을 열면 달력에 넣을 수 있어요. 카카오톡에서 안 받아지면 다른 브라우저로 열어요.`;
  });

  /* 예비초 준비: 오늘 날짜를 보고 지금 할 일부터 보여 줍니다 */
  const savePre = (year, on) => { store.set('pre', { year, on, at: Date.now() }); changed(); };
  const countPre = () => {
    const mine = prepOf(preYear().year).filter((x) => !x.only);
    const n = mine.filter((x) => done[x.id] === true).length;
    $('#pre-count').textContent = n === mine.length ? '모두 했어요. 한 해 동안 애쓰셨어요!' : `${mine.length}가지 중 ${n}가지를 했어요.`;
  };
  // 눌러서 펴는 자세한 설명과, 하나씩 표시하는 확인 목록
  const preMore = (x, open) => {
    const box = make('details', 'steps__more', '');
    box.dataset.of = x.id;
    box.open = open;
    const all = (x.list ?? []).flatMap(([, items]) => items);
    const sum = make('summary', '', '');
    const count = () => { const n = all.filter(([name]) => done[name] === true).length; sum.textContent = all.length ? `${x.more} ${all.length}가지${n ? ` 중 ${n}가지 했어요` : ''}` : x.more; };
    count();
    box.append(sum);
    if (x.tell) { const dl = make('dl', '', ''); x.tell.forEach(([t, d]) => dl.append(make('dt', '', t), make('dd', '', d))); box.append(dl); }
    (x.list ?? []).forEach(([title, items]) => {
      if (title) box.append(make('p', 'steps__sub', title));
      const ul = make('ul', '', '');
      items.forEach(([name, what, how]) => {
        const l = make('label', 'check', '');
        const i = make('input', '', '');
        Object.assign(i, { type: 'checkbox', name, checked: done[name] === true });
        i.addEventListener('change', () => { keepYear(); markReady(name, i.checked); count(); });
        const words = make('span', '', what);
        if (how) words.append(make('small', '', how));
        l.append(i, words);
        const li = make('li', '', '');
        li.append(l);
        ul.append(li);
      });
      box.append(ul);
    });
    return box;
  };
  // 한 해 동안 쓰는 목록이라, 처음 표시할 때 입학하는 해를 적어 둡니다
  const keepYear = () => { if (!Number.isInteger(store.get('pre', null)?.year)) savePre(Number($('#pre-year').value), $('#pre-on').checked); };
  const drawPre = () => {
    const opened = [...document.querySelectorAll('#pre-list details[open]')].map((e) => e.dataset.of);
    const { year, on } = preYear();
    const base = nextYear();
    const years = [...new Set([year, base, base + 1, base + 2, base + 3])].sort();
    $('#pre-year').replaceChildren(...years.map((y) => { const o = make('option', '', `${y}년 (${y - 7}년에 태어났어요)`); o.value = y; o.selected = y === year; return o; }));
    $('#pre-on').checked = on;
    const now = iso(new Date());
    const long = (s) => `${s.slice(0, 4)}년 ${sayDay(s)}`;
    const span = (x) => (x.mine ? sayFull(x.mine) : x.from === x.to ? long(x.from) : `${long(x.from)}부터 ${x.from.slice(0, 4) === x.to.slice(0, 4) ? sayDay(x.to) : long(x.to)}까지`);
    const groups = [['지금 할 일', []], ['기간이 지났어요', []], ['다음에 할 일', []], ['입학하고 한 해 동안', []], ['해낸 일', []]];
    prepOf(year).forEach((x) => {
      const end = x.mine || x.to;
      const g = done[x.id] === true ? 4 : end < now ? 1 : x.from <= now ? 0 : x.from > `${year}-03-02` ? 3 : 2;
      if (g === 1 && x.only) return;
      const li = make('li', '', '');
      const label = make('label', '', '');
      const box = make('input', '', '');
      box.type = 'checkbox';
      box.name = x.id;
      box.checked = g === 4;
      box.addEventListener('change', () => { keepYear(); markReady(x.id, box.checked); countPre(); });
      const words = make('span', 'steps__what', x.what);
      label.append(box, words);
      const body = make('div', '', '');
      body.append(make('p', 'steps__when', span(x)), make('p', '', g === 1 && x.late ? x.late : x.how));
      if (x.link) { const a = make('a', '', x.link[1]); a.href = x.link[0]; a.target = '_blank'; a.rel = 'noopener'; const p = make('p', 'turn', ''); p.append(a); body.append(p); }
      if (x.own) {
        const lab = make('label', 'lab', x.own);
        const at = make('input', 'field', '');
        at.type = 'date';
        at.value = x.mine;
        at.id = `${x.id}-at`;
        lab.htmlFor = at.id;
        at.addEventListener('change', () => {
          const own = store.get('preDates', {}) || {};
          if (isDay(at.value)) own[x.id] = at.value; else delete own[x.id];
          store.set('preDates', own);
          store.set('preDatesAt', { ...dict('preDatesAt'), [x.id]: Date.now() });
          changed();
          // 날짜를 적으면 달력에도 바로 보이게 합니다
          if (isDay(at.value)) { savePre(year, true); $('#pre-on').checked = true; }
          body.querySelector('.steps__when').textContent = span({ ...x, mine: isDay(at.value) ? at.value : '' });
        });
        body.append(lab, at);
      }
      if (x.more) body.append(preMore(x, opened.includes(x.id)));
      li.append(label, body);
      groups[g][1].push(li);
    });
    // 입학한 뒤에는 지나간 일이 많아, 다가오는 일 아래로 내립니다
    if (now > `${year}-03-31`) groups.splice(3, 0, ...groups.splice(1, 1));
    $('#pre-list').replaceChildren(...groups.filter(([, all]) => all.length).flatMap(([name, all]) => { const ul = make('ul', 'steps', '');
      ul.append(...all);
      if (name === '지금 할 일') return [make('h3', '', name), ul];
      const box = make('details', 'folds pre__fold', '');
      box.dataset.of = name;
      // 지금 할 일이 없으면 바로 다음 묶음을 펴 둡니다
      box.open = opened.length || groups[0][1].length ? opened.includes(name) : name === '다음에 할 일';
      box.append(make('summary', '', `${name} ${all.length}가지`), ul);
      return [box];
    }));
    countPre();
  };
  $('#pre-year').addEventListener('change', () => { savePre(Number($('#pre-year').value), $('#pre-on').checked); drawPre(); });
  $('#pre-on').addEventListener('change', () => { savePre(Number($('#pre-year').value), $('#pre-on').checked); });

  /* 다시 풀기: 한 번에 하나씩, 하루에 여섯 문제까지 */
  let againKey = '';
  let againQ = null;
  const openAgain = () => {
    [againKey = ''] = againLeft() ? dueKeys() : [];
    const first = againKey && itemOf(againKey);
    const q = first && dict('missed')[againKey][0] > 0 ? reform(againKey, first) : first;
    againQ = q;
    const did = againToday();
    const next = Object.values(dict('missed')).filter((m) => m[0] < GAPS.length).map((m) => m[1]).sort()[0];
    $('#again-lead').hidden = !!q;
    $('#again-lead').textContent = q ? '' : did ? `오늘은 ${did}문제를 다시 풀었어요. 잘했어요!` : next ? `오늘 다시 풀 문제는 없어요. ${next > iso(new Date()) ? `${sayDay(next)}에 다시 만나요.` : '다른 학년의 문제가 남아 있어요.'}` : '틀린 문제가 생기면 다음 날 여기에 나와요.';
    $('#again-card').hidden = !q;
    playBar('again', did, q ? did + againLeft() : did);
    if (q) playNo('again', did, did + againLeft()); else $('#again-turn').textContent = '';
    $('#again-art').hidden = !!(q && (q.pic || q.story));
    $('#again-art').replaceChildren(artOf(q ? q.id : 'again'));
    $('#again').classList.toggle('has-bunny', !$('#again-art').hidden);
    $('#again-end').hidden = !!q;
    toNext('#again-end');
    if (!q) return;
    if (q.id === 'math' && q.line) sawSum(`s:${q.g}:${q.sum.a}${q.sum.op}${q.sum.b}`);
    $('#again-pic').hidden = !q.pic;
    $('#again-pic').replaceChildren();
    if (q.pic) { const i = new Image(); i.alt = q.alt ?? '문제 그림'; watch(i); i.src = q.pic; $('#again-pic').append(i); }
    drawStory('#again-story', q.story);
    drawStoryArt('again', q.story && q.art);
    showSee('again', q.sum ? seeSum(q.sum, q.g) : /^look/.test(q.id) ? window.SEE?.ask(q.ask, q.spec) : null, () => (q.line ? drawn(q.line[0].replace(/ = $/, '')) : worded(q.ask)));
    $('#again-ask').replaceChildren(...worded(q.ask));
    $('#again-line').hidden = !q.line;
    const gap = make('span', 'blank', '');
    gap.append(make('span', 'visually-hidden', '빈칸'));
    $('#again-line').replaceChildren(...(q.line ? [...(q.id === 'math' ? drawn(q.line[0]) : [q.line[0]]), gap, q.line[1]] : []));
    playMsg('again', '');
    $('#again-next').hidden = true;
    const types = !!q.sum && q.g > 1;
    $('#again-choices').classList.toggle('numbers--pad', types);
    if (types) {
      $('#again-choices').classList.remove('choices--rows');
      $('#again-choices').replaceChildren(padOf(q.sum, { right: () => solvedAgain(q), miss: (m) => { wrongOn('again', againKey); playMsg('again', m, 'miss'); }, say: (m) => playMsg('again', m, 'tell') }));
      playMsg('again', PAD_HELP[typesSum(q.sum)]);
      return;
    }
    const all = shuffle([q.right, ...q.wrong]);
    $('#again-choices').classList.toggle('choices--rows', needRows(all));
    $('#again-choices').replaceChildren(...all.map((c) => {
      const b = (q.id === 'math' ? faced : written)('button', 'btn pick', c);
      if (q.voice && (q.pic || q.turned)) b.lang = 'en';
      b.addEventListener('click', () => pickAgain(b, c, q));
      return b;
    }));
  };
  const pickAgain = (b, c, q) => {
    if (newDay()) { openAgain(); return; }
    if (c !== q.right) {
      wrongOn('again', againKey);
      markMiss(b);
      const n = $('#again-choices').querySelectorAll('.is-no').length;
      const clue = q.id === 'word' ? wordClue(q, q.g, c, Number(againKey.split(':')[2])) : q.id === 'math' ? mathTip(q.sum, q.g, n) : q.turned && !isEnglish(q.id) ? q.tell : clueOf('again', q, n);
      playMsg('again', `${n > 1 && !/^(word|math)$/.test(q.id) ? lastOne : '괜찮아요. '}${clue}`, 'miss');
      $('#again-choices .btn:not(:disabled)').focus({ preventScroll: true });
      chat('다른 답을 골라 볼까요?');
      return;
    }
    b.classList.add('is-right');
    solvedAgain(q);
  };
  const solvedAgain = (q) => {
    const slipped = slips.again === againKey;
    const box = slipped ? 0 : (dict('missed')[againKey]?.[0] ?? 0) + 1;
    saveMissed(againKey, box);
    rightOn('again', againKey);
    $('#again-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
    if (q.line) $('#again-line .blank').replaceWith((q.id === 'math' ? faced : make)('span', 'blank blank--in', q.right));
    playMsg('again', `맞았어요! ${q.id === 'word' || (q.id === 'math' && q.line) ? '' : `${q.tell} `}${box >= GAPS.length ? '이제 완전히 알아요!' : `${sayDay(later(iso(new Date()), GAPS[box]))}에 한 번 더 풀어요.`}`, 'good');
    playBar('again', againToday(), againToday() + againLeft());
    // 마지막 문제면 다음 과목으로 바로 넘어가는 단추가 됩니다
    if (againLeft()) $('#again-next').textContent = '다음 문제'; else { toNext('#again-end'); $('#again-next').textContent = $('#again-end').textContent; }
    $('#again-next').hidden = false;
    $('#again-next').focus({ preventScroll: true });
    drawHub();
    const over = !againLeft();
    if (over) finish('again', $('#again-msg').textContent, '');
    if (q.voice) { if (soundOn() || hears()) sayEnglish(q.voice, over && ENDED('다시 풀기')); } else chat(...(q.id === 'math' ? ['맞았어요! 답은', ...heard(tok(q.right))] : ['맞았어요!', q.tell]), ...(over ? ENDED('다시 풀기') : []));
  };
  $('#again-next').addEventListener('click', () => { if (!againLeft()) { location.hash = $('#again-end').hash; return; } openAgain(); autoRead('again'); });
  READ.again = () => {
    const q = againQ;
    if (!q) return;
    if (q.turned && isEnglish(q.id)) { say(q.ask, 'ko'); return; }
    if (q.voice && !q.pic) { say(q.voice, 'en'); return; }
    const { a, op, b } = q.sum ?? {};
    talk(q.id === 'math' && !q.line ? [q.ask] : q.id === 'math' ? [...inWords(a), OPS[op][1], ...inWords(b), '얼마일까요?'] : q.id !== 'word' ? [...(q.story ?? []), q.ask] : q.g === 1 ? [q.ask, '빈칸에 들어갈 글자를 눌러요.'] : [gapped(...q.line), q.ask]);
  };
  Object.keys(HEARD).forEach((x) => {
    $(`#${x}-say`).addEventListener('click', () => { setListen(true); READ[x](true); });
    $(`#${x}-off`).addEventListener('click', () => { setListen(false); hush(); if (canSpeak) speechSynthesis.cancel(); $(`#${x}-say`).focus({ preventScroll: true }); });
  });

  /* 글자 쓰기 (1학년): 획을 차례대로 손가락으로 따라 씁니다. 획 모양은 trace.js에 있습니다 */
  const traceSay = ([it, name, word]) => `${it === word ? word : name === it ? `${word}의 ${it}` : /[ㄱ-ㅎ]/.test(it) ? name : `모음 ${name}`}. 따라 써요.`;
  /* 한자 쓰기: 같은 판에 한자를 쓰고, 그 뜻이 든 낱말을 고릅니다. 소리가 같아도 뜻이 다른 낱말이 섞여 있습니다 */
  let traceId = 'trace';
  const inHanja = () => traceId === 'hanja';
  // 한자 자료는 커서 한자를 처음 열 때 받습니다
  let hanjaCame = null;
  const needHanja = () => (hanjaCame ??= new Promise((ok, no) => {
    if (window.HANJA) { ok(); return; }
    const e = document.createElement('script');
    e.src = 'js/hanja.js';
    e.onload = () => { taped = null; ok(); };
    e.onerror = () => { e.remove(); hanjaCame = null; no(new Error('hanja')); };
    document.body.append(e);
  }));
  /* 한자마다 [단계, 날]을 적어 둡니다. 처음 쓴 날은 0단계이고, 다시 볼 때마다 맞히면 한 단계씩 올라갑니다.
     1, 3, 7, 21일 뒤에 다시 보고, 4단계면 다 익힌 글자, 5단계는 틀려서 다음 날 다시 볼 글자입니다 */
  const REST = [1, 3, 7, 21, 0, 1];
  const LOOKS = 3;
  const hanjaSaw = (c, box) => { store.set('hanja', { ...dict('hanja'), [c]: [box, dayNo()] }); changed(); };
  // 예전에 급수마다 번호로 적어 둔 것을 옮깁니다
  const moveHanja = () => {
    const asked = dict('asked');
    const old = LEVELS.filter(([lv]) => asked[`hanja-${lv}`]);
    if (!old.length) return;
    const mine = dict('hanja');
    old.forEach(([lv]) => { Object.entries(asked[`hanja-${lv}`]).forEach(([i, day]) => { const c = window.HANJA[lv][i]?.[0]; if (c) mine[c] ??= [0, day]; }); delete asked[`hanja-${lv}`]; });
    store.set('hanja', mine);
    store.set('asked', asked);
  };
  // 오늘 쓸 글자: 아직 안 쓴 글자를 차례대로, 다 썼으면 쓴 지 오래된 글자부터. 한 번 정하면 하루 동안 그대로입니다
  const hanjaNow = () => { const old = dict('hanjaNow'); return old.day === dayNo() ? old : { day: dayNo() }; };
  const hanjaRows = (more = 0) => {
    const lv = hanjaLv();
    const now = hanjaNow();
    if (!more && now[lv]?.length >= DAILY_MORE) return now[lv];
    const all = window.HANJA[lv];
    const saw = dict('hanja');
    // 연결한 다른 기기에서 오늘 쓴 글자가 있으면 그것부터 채웁니다
    const rows = (now[lv] ?? all.flatMap(([c], i) => (saw[c]?.[0] === 0 && saw[c][1] === dayNo() ? [i] : []))).filter((i) => all[i]);
    const want = Math.max(rows.length, DAILY_MORE) + more;
    const day = (i) => saw[all[i][0]]?.[1] ?? 0;
    const left = all.map((_, i) => i).filter((i) => !rows.includes(i)).sort((x, y) => day(x) - day(y) || x - y);
    rows.push(...left.slice(0, want - rows.length));
    if (rows.length !== now[lv]?.length) store.set('hanjaNow', { ...now, [lv]: rows });
    return rows;
  };
  // 오늘 다시 볼 글자. 하루에 세 글자까지, 오래 기다린 것부터
  const hanjaDue = () => {
    const left = LOOKS - (hanjaNow().looks ?? 0);
    const saw = dict('hanja');
    return left < 1 ? [] : Object.values(window.HANJA).flat().filter(([c]) => saw[c] && saw[c][0] !== 4 && saw[c][1] + REST[saw[c][0]] <= dayNo())
      .sort(([x], [y]) => saw[x][1] + REST[saw[x][0]] - saw[y][1] - REST[saw[y][0]]).slice(0, left);
  };
  const hanjaAt = (i) => window.HANJA[hanjaLv()][hanjaRows()[i]];
  // 획은 점마다 세 글자(90진법)로 적혀 있습니다. 앞에 !가 있으면 책마다 순서가 달라 순서를 가르치지 않는 글자입니다
  const ABC = Array.from({ length: 92 }, (_, i) => String.fromCharCode(i + 35)).filter((c) => c !== '\\' && c !== '<').join('');
  const isFree = (row) => row[5].startsWith('!');
  const hanjaLines = (row) => row[5].replace('!', '').split(' ').map((l) => l.match(/.{3}/g).map((q) => { const v = [...q].reduce((n, c) => n * 90 + ABC.indexOf(c), 0); return [Math.floor(v / 850) / 8.5, (v % 850) / 8.5]; }));
  const meant = (mean) => `‘${mean}’${josa(mean, '이라는', '라는').slice(mean.length)}`;
  const hanjaSay = ([, name]) => `${name}. 따라 써요.`;
  const hanjaAsk = ([, , mean]) => `${meant(mean)} 뜻이 든 낱말은 무엇일까요?`;
  const hanjaTell = ([, , mean, words]) => `${words.split(' ').join(', ')}에는 ${meant(mean)} 뜻이 들어 있어요.`;
  const HANJA_ASK = '이 뜻이 든 낱말은 무엇일까요?';
  const HANJA_LOOK = '이 글자의 뜻과 소리는 무엇일까요?';
  const hanjaTalks = () => (window.HANJA ? [HANJA_ASK, HANJA_LOOK, ...Object.values(window.HANJA).flat().map(hanjaSay)] : []);
  const pad = $('#trace-pad');
  let traceI = 0;
  let paths = [];
  let strokeAt = 0;
  let spotAt = 0;
  let touching = null;
  let demo = 0;
  const traceRow = () => (inHanja() ? hanjaRows()[traceI] : (dayNo() * DAILY_MORE + traceI) % TRACE.list.length);
  // 지금 다시 보고 있는 글자
  let looking = null;
  let lookOff = 0;
  const traceIt = () => looking ?? (inHanja() ? window.HANJA[hanjaLv()] : TRACE.list)[traceRow()];
  const free = () => inHanja() && isFree(traceIt());
  let trail = null;
  const svg = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
  // 획을 두 칸마다 점 하나로 잘게 나눕니다
  const dots = (line) => line.flatMap(([x, y], i) => { if (!i) return [[x, y]]; const [a, b] = line[i - 1]; const n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 2)); return Array.from({ length: n }, (_, k) => [a + ((x - a) * (k + 1)) / n, b + ((y - b) * (k + 1)) / n]); });
  const dOf = (all) => `M${all.map(([x, y]) => `${(x * 3).toFixed(1)} ${(y * 3).toFixed(1)}`).join('L')}`;
  const showStroke = () => {
    paths.forEach((p, i) => { p.ink.setAttribute('d', i < strokeAt ? dOf(p.all) : i === strokeAt && spotAt ? dOf(p.all.slice(0, spotAt + 1)) : ''); });
    const on = paths[strokeAt];
    $('#trace-dot').toggleAttribute('hidden', !on || free());
    if (!on) return;
    const [x, y] = on.all[spotAt];
    $('#trace-dot').setAttribute('transform', `translate(${(x * 3).toFixed(1)} ${(y * 3).toFixed(1)})`);
    $('#trace-no').textContent = strokeAt + 1;
  };
  const traceLead = () => {
    const n = daily.more[traceId].length;
    const over = moreDone(traceId);
    playBar('trace', n, DAILY_MORE);
    $('#trace-go').hidden = !over;
    toNext('#trace-go');
  };
  const drawLevels = () => {
    const box = $('#hanja-lv');
    box.hidden = !inHanja();
    if (!inHanja()) return;
    const lv = hanjaLv();
    if (!box.querySelector('input')) box.append(...LEVELS.flatMap(([id, name]) => {
      const pick = make('input', '', '');
      Object.assign(pick, { type: 'radio', name: 'hanja-lv', id: `lv-${id.replace('.', '-')}`, value: id });
      const lab = make('label', '', name);
      lab.htmlFor = pick.id;
      return [pick, lab];
    }));
    box.querySelectorAll('input').forEach((x) => { x.checked = x.value === lv; });
  };
  $('#hanja-lv').addEventListener('change', (e) => { store.set('hanjaLv', e.target.value); store.set('hanjaLvAt', Date.now()); changed(); lookOff = dayNo(); openTrace(true); });
  const drawTrace = () => {
    const row = traceIt();
    const [it, name, word] = row;
    demo += 1;
    touching = null;
    strokeAt = 0;
    spotAt = 0;
    paths = (inHanja() ? hanjaLines(row) : TRACE.strokes(it)).map((line) => ({ all: dots(line), ink: svg('path', { class: 'trace__ink' }) }));
    pad.replaceChildren(...paths.map((p) => svg('path', { class: 'trace__road', d: dOf(p.all) })), ...paths.map((p) => p.ink));
    const dot = svg('g', { id: 'trace-dot' });
    const no = svg('text', { id: 'trace-no', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    dot.append(svg('circle', { r: inHanja() ? 13 : 16 }), no);
    pad.append(dot);
    pad.classList.remove('is-right');
    pad.classList.toggle('is-full', /[가-힣]/.test(it));
    pad.classList.toggle('is-hanja', inHanja());
    pad.classList.toggle('is-busy', inHanja() && paths.length > 9);
    $('#trace').classList.remove('is-ask');
    $('#trace-choices').hidden = true;
    pad.setAttribute('aria-label', `${name} 따라 쓰기. 모두 ${paths.length}획이에요. 엔터를 누르면 한 획씩 써져요.`);
    $('#trace-name').textContent = inHanja() ? name : it === name ? word : name;
    $('#trace-show').hidden = free();
    playMsg('trace', free() ? '순서는 마음대로, 하얀 획을 따라 써요.' : '빨간 점에서 시작해 길을 따라가요.');
    drawLevels();
    playNo('trace', daily.more[traceId].length, DAILY_MORE, '개');
    showStroke();
    traceLead();
    if (looking) askLook();
  };
  const wrote = () => {
    if (inHanja()) { askHanja(); return; }
    traceOver('잘 썼어요!');
  };
  /* 전에 쓴 글자를 글자만 보여 주고 뜻과 소리를 떠올리게 합니다 */
  const askLook = () => {
    const row = looking;
    const [c, name, , words] = row;
    strokeAt = paths.length;
    showStroke();
    const saw = dict('hanja');
    let slip = false;
    const last = (x) => x.at(-1);
    const near = shuffle(Object.values(window.HANJA).find((l) => l.includes(row)).filter((x) => last(x[1]) !== last(name)));
    const others = [];
    [...near.filter(([x]) => saw[x]), ...near].forEach((x) => { if (others.length < 2 && !others.some((y) => last(y) === last(x[1]))) others.push(x[1]); });
    $('#trace').classList.add('is-ask');
    $('#trace-turn').textContent = '다시 보기';
    $('#trace-show').hidden = true;
    $('#trace-name').textContent = HANJA_LOOK;
    pad.setAttribute('aria-label', `전에 쓴 한자 ${c}`);
    playMsg('trace', '전에 쓴 글자예요. 떠올려 봐요.');
    $('#trace-choices').hidden = false;
    $('#trace-choices').replaceChildren(...shuffle([name, ...others]).map((w) => {
      const b = make('button', 'btn', w);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (newDay()) return;
        if (w !== name) {
          slip = true;
          b.classList.add('is-no');
          b.disabled = true;
          playMsg('trace', `괜찮아요. ‘${words.split(' ')[0]}’에 들어 있는 글자예요.`, 'miss');
          return;
        }
        b.classList.add('is-right');
        $('#trace-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
        pad.classList.add('is-right');
        const box = slip ? 5 : saw[c][0] === 5 ? 1 : saw[c][0] + 1;
        hanjaSaw(c, box);
        const now = hanjaNow();
        store.set('hanjaNow', { ...now, looks: (now.looks ?? 0) + 1 });
        playMsg('trace', `맞았어요! ${words.split(' ').join(', ')}에 들어 있어요.${box === 4 ? ' 이제 완전히 알아요!' : ''}`, 'good');
        $('#trace-next').focus({ preventScroll: true });
        chat('맞았어요!');
      });
      return b;
    }));
  };
  const askHanja = () => {
    const row = traceIt();
    const [, , mean, words, others] = row;
    const right = words.split(' ')[0];
    $('#trace').classList.add('is-ask');
    $('#trace-name').textContent = hanjaAsk(row);
    playMsg('trace', '잘 썼어요! 낱말의 뜻을 떠올려 봐요.', 'good');
    const sound = row[1].at(-1);
    $('#trace-choices').hidden = false;
    $('#trace-choices').replaceChildren(...shuffle([right, ...others.split(' ')]).map((w) => {
      const b = make('button', 'btn', w);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (newDay()) return;
        if (w !== right) {
          b.classList.add('is-no');
          b.disabled = true;
          playMsg('trace', `괜찮아요. ‘${w}’${josa(w, '은', '는').slice(w.length)} ${w.includes(sound) ? '소리만 같고 뜻이 달라요' : '다른 뜻의 낱말이에요'}.`, 'miss');
          return;
        }
        b.classList.add('is-right');
        $('#trace-choices').querySelectorAll('.btn').forEach((x) => { x.disabled = true; });
        $('#trace-name').textContent = row[1];
        traceOver(`맞았어요! ${hanjaTell(row)}`);
      });
      return b;
    }));
    $('#trace-choices .btn').focus({ preventScroll: true });
    chat('잘 썼어요!', HANJA_ASK);
  };
  let hanjaTold = '';
  const traceOver = (told) => {
    pad.classList.add('is-right');
    if (inHanja()) { const [c] = traceIt(); const box = dict('hanja')[c]?.[0]; if (box === undefined || box === 4) hanjaSaw(c, box ?? 0); } else askedOn('trace', traceRow());
    const did = daily.more[traceId];
    const fresh = traceI < DAILY_MORE && !did.includes(traceI);
    if (fresh) { did.push(traceI); saveDaily(); }
    const end = fresh && moreDone(traceId);
    playMsg('trace', told, 'good');
    traceLead();
    if (end && inHanja()) { const lv = hanjaLv(); const all = window.HANJA[lv].length; hanjaTold = `${LEVELS.find(([x]) => x === lv)[1]} ${all}자 가운데 ${window.HANJA[lv].filter(([c]) => dict('hanja')[c]).length}자를 썼어요.`; }
    if (end) finish(traceId, inHanja() ? `한자 세 글자를 쓰고 뜻까지 알았어요. ${hanjaTold}` : '글자 세 개를 바르게 썼어요.', '별 1개를 받았어요.'); else $('#trace-next').focus({ preventScroll: true });
    chat(...(inHanja() ? ['맞았어요!'] : ['잘 썼어요!']), ...(end ? [...ENDED(NAME_OF[traceId]), '별 1개를 받았어요.'] : []));
  };
  const strokeDone = () => { strokeAt += 1; spotAt = 0; touching = null; showStroke(); if (strokeAt === paths.length) wrote(); else playMsg('trace', free() ? `좋아요! ${paths.length - strokeAt}획 남았어요.` : `좋아요! 이제 ${strokeAt + 1}번이에요.`); };
  const follow = (x, y) => {
    const p = paths[strokeAt];
    if (!p) return;
    // 지금 자리에서 조금 앞까지만 보아, 길을 건너뛰거나 거꾸로 쓰면 나아가지 않습니다
    let best = -1;
    let near2 = 15 ** 2;
    for (let i = spotAt; i <= Math.min(spotAt + 10, p.all.length - 1); i += 1) { const d = (p.all[i][0] - x) ** 2 + (p.all[i][1] - y) ** 2; if (d <= near2) { near2 = d; best = i; } }
    if (best < 0) return;
    spotAt = best;
    if (spotAt >= p.all.length - 3) strokeDone(); else showStroke();
  };
  const away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // 순서 없는 글자: 손을 떼면 그은 줄과 가장 비슷한 획을 찾습니다. 어느 획부터, 어느 쪽부터 써도 됩니다
  const spread = (line) => {
    const long = [0];
    for (let i = 1; i < line.length; i += 1) long.push(long[i - 1] + away(line[i], line[i - 1]));
    return Array.from({ length: 13 }, (_, k) => {
      const at = Math.min(long.at(-1), (long.at(-1) * k) / 12);
      const i = Math.max(1, long.findIndex((d) => d >= at));
      const t = (at - long[i - 1]) / (long[i] - long[i - 1] || 1);
      return [0, 1].map((x) => line[i - 1][x] + (line[i][x] - line[i - 1][x]) * t);
    });
  };
  const gap = (a, b) => { const d = a.map((p, i) => away(p, b[i])); return Math.max(...d) > 20 ? 99 : d.reduce((x, y) => x + y) / d.length; };
  const match = () => {
    const drawn = trail;
    trail = null;
    showStroke();
    if (drawn.length < 2) return;
    const mine = spread(drawn);
    const back = [...mine].reverse();
    const [off, i] = paths.slice(strokeAt).map((p, k) => { const road = spread(p.all); return [Math.min(gap(road, mine), gap(road, back)), strokeAt + k]; }).sort((a, b) => a[0] - b[0])[0];
    if (off > 11) { playMsg('trace', '획 하나를 끝까지 이어서 써요.'); return; }
    paths.splice(strokeAt, 0, ...paths.splice(i, 1));
    strokeDone();
  };
  const onPad = (e) => { const r = pad.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 110 - 5, ((e.clientY - r.top) / r.height) * 110 - 5]; };
  pad.addEventListener('pointerdown', (e) => {
    if (!paths[strokeAt] || newDay()) return;
    demo += 1;
    showStroke();
    const at0 = onPad(e);
    const [x, y] = paths[strokeAt].all[spotAt];
    if (free()) trail = [at0];
    else if (away(at0, [x, y]) > 18) { playMsg('trace', '빨간 점에서 시작해요.'); return; }
    touching = at0;
    pad.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  pad.addEventListener('pointermove', (e) => {
    if (!touching) return;
    const to = onPad(e);
    if (trail) { trail.push(to); paths[strokeAt].ink.setAttribute('d', dOf(trail)); return; }
    const from = touching;
    const n = Math.max(1, Math.ceil(away(to, from) / 4));
    touching = to;
    for (let i = 1; i <= n && touching; i += 1) follow(from[0] + ((to[0] - from[0]) * i) / n, from[1] + ((to[1] - from[1]) * i) / n);
  });
  ['pointerup', 'pointercancel'].forEach((t) => pad.addEventListener(t, () => { touching = null; if (trail) match(); }));
  pad.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (paths[strokeAt] && !newDay()) { demo += 1; strokeDone(); } });
  // 쓰는 순서: 한 획씩 저절로 써 보이고 처음으로 돌아갑니다
  $('#trace-show').addEventListener('click', async () => {
    if (!paths.length || looking) return;
    drawTrace();
    const mine = demo;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wait = (ms) => new Promise((go) => { setTimeout(go, ms); });
    for (let i = 0; i < paths.length; i += 1) {
      strokeAt = i;
      for (let k = 0; k < paths[i].all.length; k += calm ? 999 : 1) { spotAt = calm ? paths[i].all.length - 1 : k; showStroke(); await wait(calm ? 700 : 22); if (demo !== mine) return; }
      await wait(250);
      if (demo !== mine) return;
    }
    strokeAt = paths.length;
    showStroke();
    await wait(700);
    if (demo === mine) { drawTrace(); playMsg('trace', '이제 손가락으로 써 볼까요?'); }
  });
  const otherTrace = (now) => { if (inHanja()) return hanjaRows(1).length - 1; const n = TRACE.list.length; return (extraOf('trace', n, DAILY_MORE, 'm:trace:', now) - ((dayNo() * DAILY_MORE) % n) + n) % n; };
  const openTrace = (hanja) => {
    traceId = hanja ? 'hanja' : 'trace';
    $('#trace h2').textContent = NAME_OF[traceId];
    if (hanja && !window.HANJA) {
      drawLevels();
      const mine = ++demo;
      pad.replaceChildren();
      paths = [];
      $('#trace-name').textContent = '한자를 가져오고 있어요.';
      playMsg('trace', '');
      needHanja().then(() => { if (demo === mine && inHanja()) openTrace(true); }, () => { if (demo === mine) { $('#trace-name').textContent = '한자를 가져오지 못했어요.'; playMsg('trace', '인터넷 연결을 확인하고 다시 들어와 주세요.'); } });
      return;
    }
    looking = null;
    if (hanja) {
      moveHanja();
      // 다시 볼 글자가 있으면 그것부터 봅니다. 건너뛰거나 급수를 고르면 그날은 바로 쓰기로 갑니다
      if (lookOff !== dayNo()) [looking = null] = hanjaDue();
    }
    traceI = [...Array(DAILY_MORE).keys()].find((i) => !daily.more[traceId].includes(i)) ?? otherTrace();
    drawTrace();
  };
  $('#trace-next').addEventListener('click', () => {
    if (newDay() || (inHanja() && !window.HANJA)) return;
    if (looking) {
      if (!pad.classList.contains('is-right')) lookOff = dayNo();
      openTrace(true);
      autoRead('trace');
      return;
    }
    const did = daily.more[traceId];
    if (moreDone(traceId)) traceI = otherTrace(traceRow()); else do traceI = (traceI + 1) % DAILY_MORE; while (did.includes(traceI));
    drawTrace();
    autoRead('trace');
  });
  READ.trace = () => { if (!inHanja()) talk([traceSay(traceIt())]); else if (looking) talk([HANJA_LOOK]); else if (window.HANJA) talk($('#trace-choices').hidden ? [hanjaSay(traceIt())] : [HANJA_ASK]); };
  // 점을 빗나가 눌러도 글자판에 테두리가 생기지 않게 합니다
  pad.addEventListener('mousedown', (e) => e.preventDefault());

  /* 받아쓰기: 오늘의 국어에서 5개. 공책 칸에 손으로 쓰고, 답을 보고 스스로 맞춰 봅니다 */
  const pen = $('#dict-pen');
  const ink = pen.getContext('2d');
  let dictAt = 0;
  let strokes = [];
  const dictKey = (i = dictAt) => `w:${grade}:${(startOf(grade) + i) % bank(grade).length}`;
  const dictItem = (i = dictAt) => bank(grade)[(startOf(grade) + i) % bank(grade).length];
  const dictText = (i) => { const q = dictItem(i); return q.full ?? q.word; };
  // 칸은 글자 수만큼만. 띄어쓰기와 마침표도 한 칸이고, 줄이 바뀔 때는 낱말을 자르지 않고 빈칸을 뺍니다
  const cellRows = (text, cols) => text.split(' ').reduce((rows, w) => {
    const last = rows.at(-1);
    if (last && last + 1 + w.length <= cols) rows[rows.length - 1] = last + 1 + w.length; else rows.push(w.length);
    return rows;
  }, []);
  const cellsOf = (rows, cols) => rows.flatMap((n) => Array.from({ length: cols }, (_, i) => make('span', i < n ? '' : 'is-none', '')));
  const drawInk = () => {
    const { width, height } = pen.getBoundingClientRect();
    if (!width) return;
    const dpr = window.devicePixelRatio || 1;
    pen.width = Math.round(width * dpr);
    pen.height = Math.round(height * dpr);
    ink.scale(dpr, dpr);
    ink.lineCap = 'round';
    ink.lineJoin = 'round';
    ink.lineWidth = Math.max(4, Math.min(9, height / 24));
    ink.strokeStyle = getComputedStyle(pen).color;
    strokes.forEach((all) => {
      ink.beginPath();
      all.forEach(([x, y], i) => { if (i) ink.lineTo(x * width, y * width); else ink.moveTo(x * width, y * width); });
      if (all.length === 1) ink.lineTo(all[0][0] * width + 0.1, all[0][1] * width);
      ink.stroke();
    });
  };
  const penAt = (e) => { const r = pen.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]; };
  pen.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { pen.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ } pen.dataset.id = e.pointerId; strokes.push([penAt(e)]); drawInk(); });
  pen.addEventListener('pointermove', (e) => { if (pen.dataset.id !== String(e.pointerId)) return; strokes[strokes.length - 1].push(penAt(e)); drawInk(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => pen.addEventListener(n, (e) => { if (pen.dataset.id === String(e.pointerId)) pen.dataset.id = ''; }));
  addEventListener('resize', drawInk);
  // 받아쓰기는 휴대폰 목소리 대신 녹음한 소리로 두 번 읽습니다. 녹음을 못 받았을 때만 휴대폰 목소리를 씁니다
  const clipOf = (g, i) => { const all = bank(g).map((q) => q.full ?? q.word); return `sounds/${g}-${all.indexOf(all[i])}.mp3`; };
  const dictClip = (i = dictAt) => clipOf(grade, (startOf(grade) + i) % bank(grade).length);
  const player = new Audio();
  const clips = {};
  const loadClip = async (src) => { try { if (!clips[src]) { const got = await fetch(src); if (got.ok) clips[src] = URL.createObjectURL(await got.blob()); } } catch { /* 누를 때 다시 받습니다 */ } };
  let plays = 0;
  let again = 0;
  // 나머지 말도 같은 목소리로 녹음한 소리입니다. 파일 이름은 글에서 만들고, 녹음이 없는 말(아이 이름, 직접 적은 할 일)만 휴대폰 목소리가 읽습니다
  const reader = new Audio();
  let talks = [];
  let rest = 0;
  let taped = null;
  const tapeOf = (t) => {
    if (!taped) {
      taped = new Map([...diaryTalks(), ...studyTalks(), ...subjectTalks()].map((x) => { let h = 2166136261; for (const c of x) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return [x, `sounds/d/${h.toString(36)}.mp3`]; }));
      GRADES.forEach((g) => bank(g).forEach((q, i) => taped.set(q.full ?? q.word, clipOf(g, i))));
    }
    return taped.get(t);
  };
  const hush = () => { plays = 0; clearTimeout(again); player.pause(); talks = []; clearTimeout(rest); reader.pause(); };
  const nextTalk = () => {
    const now = talks;
    if (!now.length) return;
    const src = tapeOf(now[0]);
    const on = () => { if (talks === now) talkOn(); };
    if (!src) { speakOut(now[0], 'ko', on); return; }
    reader.src = clips[src] ?? src;
    reader.play().catch((e) => { if (e.name !== 'AbortError' && talks === now) speakOut(now[0], 'ko', on); });
  };
  // 수는 앞말에 바로 이어 읽습니다
  const talkOn = () => { talks.shift(); if (talks.length) rest = setTimeout(nextTalk, NUMBERS.has(talks[0]) || BIG.has(talks[0]) ? 0 : 350); };
  reader.addEventListener('ended', talkOn);
  const talk = (all) => {
    hush();
    if (canSpeak) speechSynthesis.cancel();
    talks = all.filter(Boolean);
    nextTalk();
    talks.slice(1).map(tapeOf).filter(Boolean).forEach(loadClip);
  };
  const NUMBERS = new Set([...Array.from({ length: 100 }, (_, n) => n), 100, 200, 300, 400, 500, 600, 700, 800, 900].flatMap(inWords));
  // 4학년부터 쓰는 큰 수, 분수, 소수의 조각: 천, 만, ‘오분의’, ‘일과’, ‘삼점’
  const BIG = new Set([...Array.from({ length: 9 }, (_, i) => [(i + 1) * 1000, (i + 1) * 10000]).flat().flatMap(inWords), ...Array.from({ length: 98 }, (_, i) => `${upTo99(i + 2)}분의`), ...Array.from({ length: 60 }, (_, i) => `${upTo99(i + 1)}${wa(i + 1)}`), ...Array.from({ length: 100 }, (_, i) => `${upTo99(i)}점`)]);
  // 생각 쓰기: 두 학년이 한 묶음을 함께 씁니다. 틀린 문장의 자리는 날마다 섞습니다
  const PENS = Object.fromEntries(GRADES.map((g) => [g, window.PEN['aabbcc'[g - 1]].trim().split('\n').map((l, n) => { const x = l.split('|'); const lines = x.slice(0, 3); const bad = lines[x[3] - 1]; return { lines: lines.map((_, i) => lines[(i + n) % 3]), bad, fix: x[4], ask: x[5], other: x[6], pic: LOOK.pens['aabbcc'[g - 1]][n].pic }; })]));
  // 국어, 수학, 습관에서 읽는 말
  const studyTalks = (grades = GRADES) => [
    ...NUMBERS, ...(grades.some((g) => g > 3) ? BIG : []), ...Object.values(OPS).map(([, name]) => name), '맞았어요! 답은', '나머지', '얼마일까요?', '답은 얼마일까요?', '도장을 받았어요.', '별 1개를 받았어요.', ...new Set([...['국어', '수학', '받아쓰기', '글자 쓰기', '다시 풀기'], ...GRADES.flatMap((g) => SUBJECTS[g].map((x) => x.name))].map((n) => `오늘의 ${n} 끝!`)),
    '맞았어요!', '무엇일까요?', '무슨 뜻일까요?', '다른 뜻을 골라 보세요.', '다른 것을 골라 볼까요?', '다른 말을 골라 볼까요?', '다른 글자를 골라 볼까요?', '다른 답을 골라 보세요.', '다른 답을 골라 볼까요?', '색칠한 곳을 다시 읽어 보세요.', '글을 처음부터 다시 읽어 보세요.',
    '빈칸에 들어갈 글자를 눌러요.', '바르게 쓴 말을 눌러요.', '어떤 말이 바를까요?', 
    ...STEP.flatMap((x) => [`${josa(x, '을', '를')} 골라요.`, `이제 ${josa(x, '을', '를')} 골라요.`]), ...Object.values(SOUND),
    ...[1, 2].filter((g) => grades.includes(g)).flatMap((g) => TOPICS[g].flatMap(([it]) => [it, `오늘의 글자는 ${it}.`])),
    ...grades.filter((g) => g > 2).flatMap((g) => TOPICS[g]).flatMap(([it, , , ask, means]) => [it, `오늘의 낱말은 ${it}.`, ask, `${means[0]}.`]),
    ...grades.flatMap((g) => TALES[g].flat().map((q) => q.tale)),
    ...new Set(grades.flatMap((g) => PENS[g].flatMap((q) => [...q.lines, q.fix, q.ask]))),
    ...(grades.includes(1) ? WORDS : []).flatMap((q) => [q.hint, ...q.word, ...q.wrong]),
    ...[...(grades.includes(2) ? LINES : []), ...grades.filter((g) => g > 2).flatMap((g) => TERMS[g])].map((q) => gapped(q.pre, q.post)),
    ...new Set(builtIn.flatMap((li) => [...bigTalk(li.querySelector('span'))].map((x) => `${x}.`))), '시간이 다 됐어요!', ...BOTS.map((n) => `${n} 완성!`), ...PRAISE,
    '잘 썼어요!', '새 스티커를 받았어요!', '선물 받는 날!', '약속한 선물', '어른에게 이 화면을 보여 줘요.',
    ...BOOKS.flatMap((b) => [`다음은 ${b.name} 스티커북이에요.`, ...b.words.map((w) => `${w} 스티커예요.`)]), ...Array.from({ length: 10 }, (_, i) => `${i + 1}권을 다 채웠어요!`),
  ];
  // 다른 과목에서 읽는 말
  const subjectTalks = (grades = GRADES) => ['그림을 영어로 하면 무엇일까요?', '낱말을 차례대로 눌러 문장을 만들어요.', ...grades.flatMap((g) => SUBJECTS[g].filter((x) => !isEnglish(x.id)).flatMap((x) => x.rows.flatMap((r) => [...(g > 3 ? [r[0], r[4]] : r.slice(0, 5)), ...(r[6] ?? [])]))), ...TRACE.list.map(traceSay), ...hanjaTalks()];
  // 아이폰은 누른 순간에 한 번 틀어 둔 소리만 나중에 저절로 틀 수 있습니다 (축하, 시간 끝)
  // 받아쓰기 소리와 같이 틀면 그 소리가 끊길 때가 있어 다음에 누를 때로 미룹니다
  document.addEventListener('click', () => { if (reader.src || !soundOn() || !player.paused) return; reader.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; reader.play().catch(() => {}); });
  const playDict = () => {
    const text = dictText();
    player.play().catch((e) => {
      if (e.name === 'AbortError' || !plays) return;
      plays = 0;
      if (canSpeak) say(`${text}. ${text}.`); else $('#dict-quiet').hidden = false;
    });
  };
  const readDict = () => {
    hush();
    if (canSpeak) speechSynthesis.cancel();
    plays = 2;
    player.src = clips[dictClip()] ?? dictClip();
    playDict();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  player.addEventListener('ended', () => { plays -= 1; if (plays > 0) again = setTimeout(playDict, 1200); });
  const drawDict = () => {
    const art = new Image();
    art.alt = '';
    art.width = art.height = 384;
    art.src = dictItem().img;
    $('#dict-art').replaceChildren(art);
    const text = dictText();
    const one = grade === 1;
    const cols = one ? text.length : matchMedia('(max-width: 40rem)').matches ? 7 : 10;
    const rows = cellRows(text, cols);
    $('#dict-paper').style.setProperty('--cols', cols);
    $('#dict-paper').style.setProperty('--rows', rows.length);
    $('#dict-cells').replaceChildren(...cellsOf(rows, cols));
    $('#dict-count').textContent = one ? `${['한', '두', '세', '네', '다섯'][text.length - 1] ?? text.length} 글자예요. 한 칸에 한 글자씩 써요.` : `모두 ${rows.reduce((a, b) => a + b, 0)}칸이에요. 띄어 쓸 때는 한 칸 비우고, 마침표도 한 칸에 써요.`;
    strokes = [];
    drawInk();
    const n = daily.more.dictation.length;
    playBar('dict', n, DAILY_DICT);
    playNo('dict', n, DAILY_DICT, '개');
    $('#dict-say').textContent = dictAt < DAILY_DICT ? `${dictAt + 1}번 듣기` : '더 듣기';
    $('#dict-right').hidden = true;
    $('#dict-show').hidden = false;
    ['#dict-yes', '#dict-no'].forEach((x) => { $(x).hidden = true; });
    $('#dict-go').hidden = !moreDone('dictation');
    toNext('#dict-go');
  };
  const otherDict = (now) => { const n = bank(grade).length; return (extraOf(`dict${grade}`, n, DAILY_WORDS, `w:${grade}:`, now) - startOf(grade) + n) % n; };
  const openDict = () => { dictOn = false; const i = [...Array(DAILY_DICT).keys()].find((x) => !daily.more.dictation.includes(x)); dictAt = i ?? otherDict(); playMsg('dict', '종이에 써도 좋아요.'); hush(); drawDict(); if (location.hash === '#dictation') [...Array(DAILY_DICT).keys()].forEach((x) => loadClip(dictClip(x))); };
  const endDict = (right) => {
    hush();
    if (newDay()) { openDict(); return; }
    if (!right) wrongOn('dictation', dictKey());
    rightOn('dictation', dictKey());
    const did = daily.more.dictation;
    askedOn(`dict${grade}`, (startOf(grade) + dictAt) % bank(grade).length);
    const fresh = dictAt < DAILY_DICT && !did.includes(dictAt);
    if (fresh) { did.push(dictAt); saveDaily(); }
    const end = fresh && moreDone('dictation');
    const left = [...Array(DAILY_DICT).keys()].filter((x) => !did.includes(x));
    dictAt = left.find((x) => x > dictAt) ?? left[0] ?? otherDict((startOf(grade) + dictAt) % bank(grade).length);
    playMsg('dict', end ? '오늘의 받아쓰기를 다 했어요. 별 1개를 받았어요!' : `${right ? '잘 썼어요.' : '괜찮아요. 내일 다시 풀기에 나와요.'} ${dictAt < DAILY_DICT ? `이제 ${dictAt + 1}번을 들어요.` : '다음 것도 들어 봐요.'}`, right ? 'good' : 'miss');
    drawDict();
    $(end ? '#dict-go' : '#dict-say').focus({ preventScroll: true });
    if (end) { finish('dictation', '', '별 1개를 받았어요.'); chat(...ENDED('받아쓰기'), '별 1개를 받았어요.'); } else if (soundOn() || hears()) readDict();
  };
  // 한 번 누르면 끝까지 저절로 불러 줍니다
  $('#dict-say').addEventListener('click', () => { dictOn = true; readDict(); });
  $('#dict-wipe').addEventListener('click', () => { strokes = []; drawInk(); });
  $('#dict-show').addEventListener('click', () => {
    if (newDay()) { openDict(); return; }
    $('#dict-right').textContent = dictText();
    $('#dict-right').hidden = false;
    $('#dict-show').hidden = true;
    $('#dict-go').hidden = true;
    ['#dict-yes', '#dict-no'].forEach((x) => { $(x).hidden = false; });
    playMsg('dict', '내가 쓴 것과 똑같은가요?');
    $('#dict-right').focus({ preventScroll: true });
  });
  $('#dict-yes').addEventListener('click', () => endDict(true));
  $('#dict-no').addEventListener('click', () => endDict(false));

  /* 주간 리포트: 월요일부터 일요일까지 */
  let weekBack = 0;
  const NAME_OF = { word: '국어', math: '수학', dictation: '받아쓰기', trace: '글자 쓰기', hanja: '한자 쓰기', again: '다시 풀기', ...Object.fromEntries(GRADES.flatMap((g) => SUBJECTS[g].map((x) => [x.id, x.name]))) };
  const TIPS = {
    word: '틀린 말을 함께 소리 내어 읽고 종이에 한 번 써 보세요.',
    math: '답만 묻지 말고 어떻게 풀었는지 말해 보게 하세요. 바둑돌이나 종이를 써도 좋아요.',
    dictation: '하루에 두세 개만 천천히 불러 주세요. 띄어 읽어 주면 더 쉬워요.',
    'look-d': '종이를 접어 각을 만들어 보고, 신문에 나온 그래프를 함께 읽어 보세요.',
    'look-e': '상자의 면과 모서리를 세어 보고, 방바닥의 넓이를 함께 재 보세요.',
    'look-f': '할인하는 물건의 값을 함께 계산하고, 상자의 부피를 재 보세요.',
    ...Object.fromEntries(['d', 'e', 'f'].map((x) => [`english-${x}`, '낱말을 듣고 따라 말하는 시간을 하루 5분만 가져 보세요.'])),
    ...Object.fromEntries(['a', 'b', 'c', 'd', 'e', 'f'].map((x) => [`read-${x}`, '글을 소리 내어 함께 읽고, 누가 무엇을 했는지 한 가지만 물어봐 주세요.'])),
    'look-a': '집에 있는 둥근 시계를 보며 지금 몇 시인지 하루에 한 번씩 물어봐 주세요.',
    'look-b': '물건 길이를 자로 재 보고, 거스름돈을 함께 세어 보세요.',
    'look-c': '간식을 똑같이 나누면서 몇 분의 몇인지 말해 보게 하세요.',
    english: '낱말을 듣고 따라 말하는 시간을 하루 5분만 가져 보세요.',
  };
  const drawReport = () => {
    const now = new Date();
    const start = later(iso(now), -((now.getDay() + 6) % 7) - weekBack * 7);
    const days = Array.from({ length: 7 }, (_, i) => later(start, i));
    const log = dict('log');
    const of = (s) => Object.entries(log[key(dateOf(s))] ?? {}).filter(([k, n]) => NAME_OF[k] && Array.isArray(n));
    const counts = days.map((s) => of(s).reduce((n, [, [x]]) => n + x, 0));
    const total = counts.reduce((a, b) => a + b, 0);
    const most = Math.max(...counts, 1);
    const who = kids.length > 1 || calledBy(kid) ? `${nameOf(me())}, ` : '';
    $('#report-title').textContent = `${who}${weekBack ? `${sayDay(start)}부터 ${sayDay(days[6])}` : '이번 주 리포트'}`;
    $('#report-next').disabled = !weekBack;
    $('#report-prev').disabled = weekBack >= 9;
    const active = counts.filter(Boolean).length;
    $('#report').classList.toggle('is-empty', !total);
    $('#report-sum').textContent = total ? `${active}일 동안 ${total}문제를 풀었어요` : weekBack ? '이 주에는 푼 기록이 없어요' : '이번 주에 문제를 풀면 여기에 모여요';
    const tell = (i) => { const all = of(days[i]); $('#report-day').textContent = `${sayFull(days[i])}: ${all.length ? all.map(([k, [n]]) => `${NAME_OF[k]} ${n}`).join(', ') : '푼 문제가 없어요.'}`; $('#report-bars').querySelectorAll('.bar').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); };
    $('#report-bars').replaceChildren(...days.map((s, i) => {
      const b = make('button', 'bar', '');
      const fill = make('span', 'bar__fill', '');
      fill.style.setProperty('--n', counts[i] / most);
      const well = make('span', 'bar__well', '');
      well.append(make('span', 'bar__n', counts[i] || ''), fill);
      b.append(well, make('span', 'bar__day', WEEK[dateOf(s).getDay()]));
      b.setAttribute('aria-label', `${sayFull(s)}, ${counts[i]}문제`);
      b.addEventListener('click', () => tell(i));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') tell(i); });
      b.addEventListener('focus', () => tell(i));
      return b;
    }));
    tell(weekBack ? Math.max(counts.indexOf(Math.max(...counts)), 0) : (now.getDay() + 6) % 7);
    const got = days.filter((s) => stamps.has(key(dateOf(s)))).length;
    const did = days.filter((s) => fullDays.has(key(dateOf(s)))).length;
    $('#report-more').textContent = `도장을 ${got}개 받았고, 습관을 모두 해낸 날은 ${did}일이에요.${(() => { const all = Object.values(dict('hanja')); const well = all.filter(([box]) => box === 4).length; return all.length ? ` 한자는 지금까지 ${all.length}자를 썼${well ? `고, 그 가운데 ${well}자는 다 익혔` : ''}어요.` : ''; })()}`;
    const sums = {};
    days.forEach((s) => of(s).forEach(([k, [n, bad]]) => { const t = (sums[k] ??= [0, 0]); t[0] += n; t[1] += Math.min(bad, n); }));
    const marks = Object.entries(sums).filter(([, [n]]) => n).map(([k, [n, bad]]) => ({ k, n, ok: n - bad, rate: (n - bad) / n }));
    $('.marks').hidden = !marks.length;
    $('#report-marks').replaceChildren(...marks.map(({ k, n, ok, rate }) => {
      const tr = make('tr', '', '');
      const name = make('th', '', '');
      name.scope = 'row';
      name.append(artOf(k === 'dictation' ? 'dictation' : k), make('span', '', NAME_OF[k]));
      const cell = make('td', '', '');
      const meter = make('span', 'meter', '');
      meter.style.setProperty('--n', rate);
      meter.setAttribute('aria-hidden', 'true');
      cell.append(meter, make('span', '', `${Math.round(rate * 100)}%`));
      tr.append(name, cell, make('td', '', `${n}개 중 ${ok}개`));
      return tr;
    }));
    // 다섯 문제는 넘게 풀어야 어려워하는지 볼 수 있습니다
    const enough = marks.filter((x) => x.n >= 5 && x.k !== 'again').sort((a, b) => a.rate - b.rate);
    const [low] = enough;
    // 차이가 5%도 안 나면 하나만 짚지 않습니다
    const near = enough.filter((x) => x.rate - low.rate < 0.05);
    const ask = '맞힌 뒤에 “왜 그게 답이야?” 하고 물어보고, 자기 말로 설명하게 해 주세요.';
    const weak = () => (near.length > 2 ? `여러 과목을 비슷하게 어려워해요. 하루에 한 과목씩 골라, ${ask}` : near.length === 2 ? `${josa(NAME_OF[low.k], '과', '와')} ${josa(NAME_OF[near[1].k], '을', '를')} 가장 어려워해요. ${ask}` : `${josa(NAME_OF[low.k], '을', '를')} 가장 어려워해요. ${TIPS[low.k] ?? ask}`);
    $('#report-tip').textContent = !low ? (marks.length ? '과목마다 다섯 문제 넘게 풀면 도울 점을 알려 드려요.' : '아직 보여 드릴 기록이 없어요.') : low.rate < 0.8 ? weak() : '과목마다 고르게 잘 풀고 있어요. 지금처럼 해도 좋아요.';
    const wrongs = Object.entries(dict('missed')).filter(([, m]) => Array.isArray(m) && m[0] < GAPS.length).sort((a, b) => b[1][2] - a[1][2]).map(([k, m]) => [itemOf(k), m]).filter(([q]) => q).slice(0, 8);
    const t = iso(now);
    $('#report-wrongs').replaceChildren(...(wrongs.length ? wrongs.map(([q, m]) => {
      const li = make('li', '', '');
      const text = make('div', '', '');
      text.append(written('span', 'plans__what', q.line ? `${q.id === 'math' ? aloud(q.line[0]) : q.line[0]}□${q.line[1]}` : q.pic && isEnglish(q.id) ? '그림 보고 영어 고르기' : q.ask), written('small', '', `${NAME_OF[q.id]}, 답은 ‘${q.id === 'math' ? aloud(q.right) : q.right}’`));
      li.append(text, make('small', '', m[1] <= t ? '오늘 다시 풀어요' : `${sayDay(m[1])}에 다시 나와요`));
      return li;
    }) : [make('li', 'plans__none', '다시 풀 문제가 없어요.')]));
  };
  $('#report-prev').addEventListener('click', () => { weekBack += 1; drawReport(); });
  $('#report-next').addEventListener('click', () => { weekBack -= 1; drawReport(); });

  /* 학습지: 오늘의 국어, 셈 열 문제, 받아쓰기 칸, 틀렸던 문제. 답지는 마지막 장에 따로 나옵니다 */
  let sheetSums = [];
  const NUM = '①②③';
  const newSheetSums = () => {
    // 오늘 화면에서 본 셈은 빼고, 남은 셈이 모자랄 때만 다시 씁니다
    const seen = new Set();
    const shown = new Set(seenSums());
    let tries = 0;
    sheetSums = [];
    while (sheetSums.length < 10) { tries += 1; const q = randomSum(turns()[sheetSums.length % 4], grade); const k = `${q.a}${q.op}${q.b}`; if (!seen.has(k) && (tries > 400 || !shown.has(`s:${grade}:${k}`))) { seen.add(k); sheetSums.push(q); } }
  };
  const sheetItem = (q) => {
    const li = make('li', q.pic ? 'has-pic' : '', '');
    if (q.alt) li.classList.add('has-look');
    if (q.pic) { const i = new Image(); i.alt = q.alt ?? ''; i.src = q.pic; li.append(i); }
    const body = make('div', '', '');
    if (q.line) { const p = make('p', 'sheet__line', ''); p.append(...(q.id === 'math' ? drawn(q.line[0]) : knit(q.line[0])), make('span', 'sheet__gap', ''), ...knit(q.line[1])); body.append(p); }
    if (q.story) body.append(make('p', 'sheet__story', q.story.join(' ')));
    if (q.id !== 'math' || !q.line) body.append(written('p', q.line ? 'sheet__ask' : 'sheet__line', q.ask));
    if (q.id === 'math' && !q.line) { const p = make('p', 'sheet__line', '식과 답 '); p.append(make('span', 'sheet__gap sheet__gap--long', '')); body.append(p); }
    const all = q.id === 'math' ? [] : shuffle([q.right, ...q.wrong]);
    if (all.length) { const p = make('p', 'sheet__pick', ''); p.append(...all.map((c, i) => written('span', '', `${NUM[i]} ${c}`))); body.append(p); }
    li.append(body);
    return [li, all.length ? `${NUM[all.indexOf(q.right)]} ${q.right}` : q.right];
  };
  // 한자 칸: 큰 칸은 획순 숫자가 든 본보기, 다음 세 칸은 흐린 글자, 나머지는 빈칸입니다
  const hanjaCell = (lines, kind, free) => {
    const box = svg('svg', { viewBox: '0 0 300 300', class: `sheet__han is-${kind}`, 'aria-hidden': 'true' });
    box.append(svg('path', { class: 'sheet__cross', d: 'M150 0V300M0 150H300' }));
    if (kind !== 'empty') lines.forEach((l) => box.append(svg('path', { class: 'sheet__stroke', d: dOf(l) })));
    if (kind === 'model' && !free) {
      const put = [];
      lines.forEach((l, i) => {
        // 숫자는 획이 시작하는 곳의 바깥쪽에 두고, 먼저 놓은 숫자와 겹치면 둘레를 돌며 빈 곳을 찾습니다
        const [x, y] = l[0].map((v) => v * 3);
        const back = Math.atan2(y - l[1][1] * 3, x - l[1][0] * 3);
        const spots = [0, 0.8, -0.8, 1.6, -1.6, 2.4, -2.4].flatMap((t) => [17, 25].map((d) => [x + d * Math.cos(back + t), y + d * Math.sin(back + t)])).map(([u, v]) => [Math.min(290, Math.max(10, u)), Math.min(290, Math.max(10, v))]);
        const room = ([u, v]) => Math.min(60, ...put.map(([c, d]) => Math.hypot(c - u, d - v))) + Math.min(20, ...lines.flatMap((m) => dots(m)).map(([c, d]) => Math.hypot(c * 3 - u, d * 3 - v)));
        const at = spots.reduce((m, q) => (room(q) > room(m) + 4 ? q : m));
        put.push(at);
        const no = svg('text', { x: at[0].toFixed(0), y: at[1].toFixed(0), 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        no.textContent = i + 1;
        box.append(no);
      });
    }
    return box;
  };
  const sheetHanja = (row) => {
    const [, name, , words, others] = row;
    const lines = hanjaLines(row);
    const right = words.split(' ')[0];
    const all = shuffle([right, ...others.split(' ')]);
    const li = make('li', '', '');
    const body = make('div', '', '');
    const cells = make('div', 'sheet__hans', '');
    cells.append(...['model', 'pale', 'pale', 'pale', 'empty', 'empty', 'empty', 'empty', 'empty'].map((k) => hanjaCell(lines, k, isFree(row))));
    const pick = make('p', 'sheet__pick', '');
    pick.append(...all.map((c, i) => make('span', '', `${NUM[i]} ${c}`)));
    body.append(make('p', 'sheet__line', name), cells, make('p', 'sheet__ask', hanjaAsk(row)), pick);
    li.append(body);
    return [li, `${NUM[all.indexOf(right)]} ${right}`];
  };
  const drawSheet = () => {
    const first = !sheetSums.length || sheetSums.grade !== grade;
    if (first) { newSheetSums(); sheetSums.grade = grade; }
    const wrongs = Object.entries(dict('missed')).filter(([k, m]) => Array.isArray(m) && m[0] < GAPS.length && itemOf(k)?.g === grade).sort((a, b) => a[1][1].localeCompare(b[1][1])).slice(0, 6).map(([k]) => itemOf(k));
    $('#print-again').hidden = !wrongs.length;
    // 학년마다 다른 과목을 고를 수 있게 넣습니다
    if ($('#print-pick').dataset.of !== String(grade)) {
      $('#print-pick').dataset.of = grade;
      $('#print-pick').querySelectorAll('[data-subject]').forEach((x) => x.remove());
      $('#print-dict').before(...SUBJECTS[grade].map((x) => {
        const l = make('label', 'pickup', '');
        const b = make('input', '', '');
        b.type = 'checkbox';
        b.value = x.id;
        l.dataset.subject = x.id;
        l.append(b, make('span', '', x.name));
        return l;
      }));
    }
    const on = (v) => $(`#print-pick input[value="${v}"]`).checked;
    const parts = [];
    const keys = [];
    const add = (name, cls, pairs, note) => {
      const sec = make('div', 'sheet__part', '');
      sec.append(make('h3', '', name));
      if (note) sec.append(make('p', 'sheet__note', note));
      const ol = make('ol', cls, '');
      ol.append(...pairs.map(([li]) => li));
      sec.append(ol);
      parts.push(sec);
      keys.push([name, pairs.map(([, a]) => a)]);
    };
    if (on('word')) add('국어', 'sheet__two', Array.from({ length: DAILY_WORDS }, (_, i) => sheetItem(itemOf(dictKey(i)))));
    if (on('math')) add('수학', 'sheet__two sheet__sums', sheetSums.map((q) => sheetItem(itemOf(`s:${grade}:${q.a}${q.op}${q.b}`))));
    // 이야기로 된 셈은 보름 뒤에 화면에 나올 것을 미리 싣습니다
    if (on('math')) add('이야기로 된 수학', 'sheet__one', [15, 16].map((n) => sheetItem(itemOf(taleNow(n).key))));
    SUBJECTS[grade].filter((x) => on(x.id)).forEach((x) => {
      const items = todayOf(x).map((i) => itemOf(`m:${x.id}:${i}`));
      // 같은 글에 딸린 물음은 글을 한 번만 싣습니다
      add(x.name, items.some((q) => q.story) ? 'sheet__one' : 'sheet__two', items.map((q, i) => sheetItem(q.story && items[i - 1]?.story?.join() === q.story.join() ? { ...q, story: null } : q)));
    });
    if (wrongs.length && on('again')) add('틀렸던 문제', 'sheet__two', wrongs.map(sheetItem));
    if (on('hanja')) {
      if (window.HANJA) {
        const rows = Array.from({ length: DAILY_MORE }, (_, i) => hanjaAt(i));
        add('한자 쓰기', 'sheet__one', rows.map(sheetHanja), `${rows.every(isFree) ? '' : '큰 칸의 숫자 차례대로 써요. '}${rows.some(isFree) ? '숫자가 없는 글자는 순서가 책마다 달라요. ' : ''}흐린 글자를 따라 쓴 다음 빈칸에 혼자 써 봐요.`);
      } else needHanja().then(drawSheet, () => { $('#print-msg').textContent = '한자를 가져오지 못했어요. 인터넷 연결을 확인해 주세요.'; });
    }
    if (on('dictation')) {
      add('받아쓰기', 'sheet__dict', Array.from({ length: DAILY_DICT }, (_, i) => {
        const li = make('li', '', '');
        const row = make('span', 'sheet__cells', '');
        const cols = grade > 1 ? 14 : dictText(i).length;
        row.style.setProperty('--cols', cols);
        row.append(...cellsOf(cellRows(dictText(i), cols), cols));
        li.append(row);
        return [li, dictText(i)];
      }), '어른이 답지를 보고 두 번씩 천천히 불러 주세요.');
    }
    const head = make('div', 'sheet__head', '');
    const d = new Date();
    head.append(make('strong', '', `${grade}학년 학습지`), make('span', '', `${d.getFullYear()}년 ${sayDay(iso(d))}`), make('span', 'sheet__name', `이름 ${calledBy(kid)}`));
    const answers = make('div', 'sheet__answers', '');
    answers.append(make('h3', '', '답지 (어른이 보세요)'), ...keys.flatMap(([name, all]) => { const ol = make('ol', '', ''); ol.append(...all.map((a) => written('li', '', a))); return [make('h4', '', name), ol]; }));
    $('#sheet').replaceChildren(...(parts.length ? [head, ...parts, answers] : []));
    $('#print-go').disabled = !parts.length;
    $('#print-new').hidden = !on('math');
    $('#print-msg').textContent = parts.length ? '' : '넣을 것을 하나 넘게 골라 주세요.';
  };
  $('#print-pick').addEventListener('change', drawSheet);
  $('#print-new').addEventListener('click', () => { sheetSums = []; drawSheet(); $('#print-msg').textContent = '셈 문제를 새로 냈어요.'; });
  $('#print-go').addEventListener('click', async () => {
    await Promise.all([...$('#sheet').querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    $('#print-msg').textContent = '인쇄 창이 안 나오면 크롬이나 사파리에서 열어 주세요. 카카오톡 안에서는 안 될 수 있어요.';
    print();
  });

  /* 그림일기: 그림이 커서 localStorage 대신 IndexedDB에 둡니다. 이 기기 밖으로 보내지 않습니다 */
  let opening = null;
  const openShelf = () => (opening ??= new Promise((ok, no) => {
    const r = indexedDB.open('school', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('diary', { keyPath: 'id' }).createIndex('kid', 'kid');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }).catch((e) => { opening = null; throw e; }));
  const onShelf = async (mode, run) => {
    const t = (await openShelf()).transaction('diary', mode);
    const r = run(t.objectStore('diary'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(r?.result); t.onabort = () => no(t.error); });
  };
  const leavesOf = async (id) => (await onShelf('readonly', (s) => s.index('kid').getAll(id))).sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.at - a.at));
  // 기기를 연결하면서 아이의 번호가 바뀌면 일기도 따라갑니다
  const moveDiary = async (from, to) => {
    if (!from || from === to) return;
    try {
      if (leaf?.kid === from) leaf.kid = to;
      const all = await leavesOf(from);
      await onShelf('readwrite', (s) => { all.forEach((x) => s.put({ ...x, kid: to })); });
      if (all.length) store.set('leaves', true, to);
      if ($('#diary').classList.contains('is-on')) drawShelf();
    } catch { /* 일기를 쓰지 않는 브라우저 */ }
  };
  const dropDiary = async (id) => { try { const all = await leavesOf(id); await onShelf('readwrite', (s) => { all.forEach((x) => s.delete(x.id)); }); } catch { /* 일기를 쓰지 않는 브라우저 */ } };

  const ASKS = ['오늘 가장 재미있던 일은 무엇인가요?', '오늘 누구와 무엇을 했나요?', '오늘 먹은 것 가운데 무엇이 맛있었나요?', '오늘 새로 알게 된 것이 있나요?', '오늘 고마웠던 사람은 누구인가요?', '오늘 밖에서 무엇을 보았나요?', '오늘 웃었던 일이 있나요?', '오늘 속상한 일이 있었나요?', '오늘 스스로 해낸 일은 무엇인가요?', '내일은 무엇을 하고 싶나요?'];
  // 4학년부터는 글로 씁니다. 날마다 글감이 바뀌고, 그림 칸은 바라면 엽니다
  const THEMES = [
    ['오늘 하루를 세 낱말로 말한다면?', '낱말마다 왜 그 말을 골랐는지 한두 문장씩 써요.'], ['요즘 가장 자주 하는 생각은 무엇인가요?', '언제 떠오르는지, 왜 자꾸 생각나는지 써요.'], ['오늘 들은 말 가운데 기억에 남는 말은?', '누가 언제 했는지, 들었을 때 마음이 어땠는지 써요.'],
    ['내가 우리 반 규칙을 하나 만든다면?', '왜 필요한지 까닭을 두 가지 써요.'], ['최근에 실수한 일과 거기서 배운 것은?', '무슨 일이 있었는지 먼저 쓰고, 다음에는 어떻게 할지 써요.'], ['친구에게 소개하고 싶은 책이나 영상은?', '어떤 내용인지, 어떤 점이 좋았는지 써요.'],
    ['오늘 가장 집중한 순간은 언제였나요?', '무엇을 하고 있었는지, 왜 집중이 잘됐는지 써요.'], ['하루를 마음대로 쓸 수 있다면?', '아침부터 저녁까지 시간 순서대로 써요.'], ['요즘 고마운 사람에게 하고 싶은 말은?', '그 사람이 해 준 일을 떠올리며 편지처럼 써요.'],
    ['내가 잘하는 것과 더 잘하고 싶은 것은?', '두 가지를 견주고, 무엇부터 해 볼지 써요.'], ['오늘 본 풍경 가운데 하나를 그리듯이 써 볼까요?', '색, 소리, 냄새를 하나씩 넣어요.'], ['친구와 생각이 달랐던 일이 있었나요?', '내 생각과 친구 생각을 모두 써요.'],
    ['일 년 뒤의 나는 어떤 모습일까요?', '달라졌으면 하는 것을 하나 골라 자세히 써요.'], ['우리 동네에서 바꾸고 싶은 곳은?', '어디가 왜 불편한지, 어떻게 바꾸면 좋을지 써요.'], ['오늘 새로 알게 된 것은 무엇인가요?', '처음 듣는 사람도 알 수 있게 쉽게 풀어 써요.'],
    ['휴대폰 없이 하루를 보낸다면?', '좋은 점과 힘든 점을 하나씩 써요.'], ['가장 아끼는 물건에는 어떤 이야기가 있나요?', '언제 생겼는지, 왜 아끼는지 써요.'], ['오늘 내 마음을 날씨로 나타낸다면?', '맑음, 안개, 소나기처럼 고르고 까닭을 써요.'],
    ['어른이 되면 꼭 해 보고 싶은 일은?', '지금 할 수 있는 작은 준비도 함께 써요.'], ['최근에 용기를 낸 일이 있나요?', '하기 전과 하고 난 뒤의 마음을 견주어 써요.'], ['오늘 뉴스나 책에서 궁금해진 것은?', '무엇이 궁금한지, 어떻게 찾아볼지 써요.'],
    ['우리 가족만 아는 재미있는 이야기는?', '누가 나오는지 먼저 알려 주고 써요.'], ['내가 선생님이라면 어떤 수업을 할까요?', '무엇을 가르칠지, 어떤 활동을 할지 써요.'], ['다시 돌아가고 싶은 날이 있나요?', '그날 있었던 일을 순서대로 써요.'],
    ['요즘 나를 힘들게 하는 것은 무엇인가요?', '누구에게 도움을 받을 수 있을지도 써요.'], ['오늘 먹은 음식을 맛 평론가처럼 소개한다면?', '맛, 냄새, 씹는 느낌을 써요.'], ['내 방이나 책상을 처음 보는 사람에게 소개한다면?', '문에서 들어오는 순서대로 써요.'],
    ['지구를 위해 이번 주에 할 수 있는 일은?', '하나를 골라 언제 어떻게 할지 써요.'], ['내가 만들고 싶은 동아리는?', '이름과 하는 일, 모으고 싶은 친구를 써요.'], ['오늘의 나에게 칭찬 한마디를 한다면?', '칭찬할 일을 자세히 떠올려 써요.'],
  ];
  let easel = false;
  const drawTopic = () => {
    const words = grade > 3;
    $('#diary').classList.toggle('diary--words', words);
    $('#think').hidden = words;
    $('#topic').hidden = !words;
    $('#easel').hidden = !words;
    $('#easel').textContent = easel ? '그림 칸 닫기' : '그림도 그릴래요';
    $('.diary__draw').hidden = words && !easel;
    $('#diary-text').maxLength = words ? 1000 : 300;
    $('#diary-text').rows = words ? 9 : 5;
    if (!words) return;
    const [ask, tip2] = THEMES[(numOf(leaf?.day ?? iso(new Date())) + (think.topic || 0)) % THEMES.length];
    $('#topic-ask').textContent = ask;
    $('#topic-tip').textContent = tip2;
  };
  const diaryName = () => (grade > 3 ? '일기' : '그림일기');
  const board = $('#diary-pen');
  const paint = board.getContext('2d');
  let leaf = null;
  let under = null;
  let lines = [];
  let dirty = false;
  let saving = Promise.resolve();
  let later2 = 0;
  let tint = '';
  let tip = 10;
  let shelfMany = 12;
  let urls = [];
  const urlOf = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
  const stroke = (l, from = 1) => {
    if (l.wipe) { paint.clearRect(0, 0, board.width, board.height); return; }
    paint.globalCompositeOperation = l.tip ? 'source-over' : 'destination-out';
    paint.strokeStyle = l.tint;
    paint.lineWidth = l.tip || 56;
    paint.lineCap = 'round';
    paint.lineJoin = 'round';
    const mid = (i) => [(l.at[i][0] + l.at[i - 1][0]) / 2, (l.at[i][1] + l.at[i - 1][1]) / 2];
    paint.beginPath();
    if (l.at.length === 1) { paint.moveTo(...l.at[0]); paint.lineTo(l.at[0][0] + 0.1, l.at[0][1]); }
    for (let i = from; i < l.at.length; i += 1) {
      paint.moveTo(...(i > 1 ? mid(i - 1) : l.at[0]));
      paint.quadraticCurveTo(...l.at[i - 1], ...mid(i));
    }
    paint.stroke();
    paint.globalCompositeOperation = 'source-over';
  };
  const drawBoard = () => {
    paint.clearRect(0, 0, board.width, board.height);
    if (under) paint.drawImage(under, 0, 0, board.width, board.height);
    lines.forEach((l) => stroke(l));
    $('#diary-undo').disabled = !lines.length;
  };
  const isBlank = () => { const d = paint.getImageData(0, 0, board.width, board.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; };
  // 그리거나 쓰는 동안 저절로 저장합니다. 빈 일기는 남기지 않습니다
  // 글과 날씨는 쓰는 즉시 따로 적어 둡니다. 저장이 끝나기 전에 화면을 닫아도 다음에 열 때 되살립니다
  const keepWords = () => { if (!leaf) return; try { localStorage.leafNow = JSON.stringify({ id: leaf.id, kid: leaf.kid, day: leaf.day, sky: leaf.sky, text: $('#diary-text').value.trim(), at: Date.now() }); } catch { /* 저장 공간이 없으면 원래대로 저장만 기다립니다 */ } };
  const bringWords = async () => {
    let last = null;
    try { last = JSON.parse(localStorage.leafNow ?? 'null'); } catch { /* 깨진 것은 버립니다 */ }
    if (!last?.id) return;
    const old = (await leavesOf(last.kid)).find((x) => x.id === last.id);
    if ((last.text || old?.pic) && last.at >= (old?.at ?? 0)) { await onShelf('readwrite', (s) => s.put({ pic: null, ...old, ...last })); store.set('leaves', true, last.kid); }
    localStorage.removeItem('leafNow');
  };
  const saveLeaf = () => {
    clearTimeout(later2);
    if (!dirty || !leaf) return saving;
    dirty = false;
    const x = leaf;
    x.text = $('#diary-text').value.trim();
    x.at = Date.now();
    const shot = isBlank() ? Promise.resolve(null) : new Promise((ok) => { board.toBlob(ok, 'image/webp', 0.86); });
    saving = saving.catch(() => {}).then(async () => {
      x.pic = await shot;
      if (x.pic || x.text) { await onShelf('readwrite', (s) => s.put({ ...x })); store.set('leaves', true, x.kid); } else await onShelf('readwrite', (s) => s.delete(x.id));
      if (!dirty) localStorage.removeItem('leafNow');
    });
    saving.catch(() => { $('#diary-msg').textContent = '이 브라우저에는 저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'; });
    return saving;
  };
  const touched = () => { dirty = true; keepWords(); clearTimeout(later2); later2 = setTimeout(saveLeaf, 600); };
  const diaryDone = () => bonus.done.includes('diary');
  const showSky = () => $('#diary-sky').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === leaf?.sky)));
  let turnAt = 0;
  const openDiary = async () => {
    const mine = turnAt += 1;
    await saveLeaf().catch(() => {});
    await bringWords().catch(() => {});
    const d = iso(new Date());
    let old = null;
    let img = null;
    try {
      old = (await leavesOf(kid)).find((x) => x.day === d) ?? null;
      if (old?.pic) img = await createImageBitmap(old.pic);
    } catch { /* 아래에서 새 일기로 시작합니다 */ }
    if (mine !== turnAt) return;
    // 불러오는 사이에 더 쓴 글이 있으면 먼저 저장하고 다시 엽니다
    if (dirty && leaf) { await openDiary(); return; }
    leaf = old ?? { id: newId() + newId(), kid, day: d, sky: '', text: '', pic: null, at: 0 };
    under = img;
    lines = [];
    dirty = false;
    $('#diary-title').textContent = sayFull(d);
    $('#diary-text').value = leaf.text;
    $('#diary-msg').textContent = '';
    const kept = store.get('think', null);
    think = kept?.day === d && Array.isArray(kept.did) && Array.isArray(kept.feel) ? { ...kept, feel: kept.feel.filter(wordOf) } : { day: d, at: old ? -1 : 0, where: '', who: '', did: [], feel: [] };
    mind = '';
    if (hearing) hush();
    hearing = false;
    $('#think-mean').textContent = '';
    easel = !!leaf.pic;
    drawThink();
    showSky();
    drawBoard();
    drawShelf();
  };
  /* 쓰기 전에 생각하기: 어디서, 누구와, 무엇을, 어떤 마음이었는지 고르면 글의 첫 문장이 됩니다. 이 기기에만 둡니다 */
  // 곳: [이름, 문장, 그곳에서 할 법한 일 6개]
  const SPOTS = [
    ['집', '집에서 지냈어요', ['맛있는 것을 먹었어요', '블록을 쌓았어요', '책을 읽었어요', '집안일을 도왔어요', '만화를 보았어요', '푹 쉬었어요']],
    ['학교', '학교에 갔어요', ['새로운 것을 배웠어요', '손을 들고 발표했어요', '운동장에서 뛰었어요', '급식을 먹었어요', '그림을 그렸어요', '노래를 불렀어요']],
    ['놀이터', '놀이터에 갔어요', ['그네를 탔어요', '미끄럼틀을 탔어요', '모래로 집을 지었어요', '술래잡기를 했어요', '철봉에 매달렸어요', '줄넘기를 했어요']],
    ['공원', '공원에 갔어요', ['자전거를 탔어요', '꽃을 보았어요', '도시락을 먹었어요', '공놀이를 했어요', '천천히 걸었어요', '벌레를 찾았어요']],
    ['키즈카페', '키즈카페에 갔어요', ['공 놀이방에서 놀았어요', '트램펄린에서 뛰었어요', '미끄럼틀을 탔어요', '블록을 쌓았어요', '소꿉놀이를 했어요', '간식을 먹었어요']],
    ['놀이동산', '놀이동산에 갔어요', ['회전목마를 탔어요', '범퍼카를 탔어요', '솜사탕을 먹었어요', '행진을 구경했어요', '차례를 기다렸어요', '사진을 찍었어요']],
    ['아쿠아리움', '아쿠아리움에 갔어요', ['물고기를 보았어요', '상어를 보았어요', '펭귄을 보았어요', '거북을 보았어요', '해파리를 보았어요', '사진을 찍었어요']],
    ['학원', '학원에 갔어요', ['악기를 연주했어요', '운동을 했어요', '그림을 그렸어요', '문제를 풀었어요', '새 친구를 만났어요', '선생님께 칭찬을 들었어요']],
    ['도서관', '도서관에 갔어요', ['읽을 책을 골랐어요', '재미있는 책을 읽었어요', '책을 빌렸어요', '이야기를 들었어요', '조용히 걸었어요', '책을 제자리에 꽂았어요']],
    ['박물관', '박물관에 갔어요', ['옛날 물건을 보았어요', '공룡 뼈를 보았어요', '설명을 들었어요', '만들기를 했어요', '궁금한 것을 물어보았어요', '사진을 찍었어요']],
    ['영화관', '영화관에 갔어요', ['영화를 보았어요', '팝콘을 먹었어요', '표를 냈어요', '자리를 찾았어요', '크게 웃었어요', '주인공을 응원했어요']],
    ['수영장', '수영장에 갔어요', ['물놀이를 했어요', '헤엄을 쳤어요', '물장구를 쳤어요', '튜브를 탔어요', '물안경을 썼어요', '준비 운동을 했어요']],
    ['가게', '장을 보러 갔어요', ['과일을 골랐어요', '카트를 밀었어요', '간식을 샀어요', '값을 살펴보았어요', '돈을 냈어요', '짐을 들었어요']],
    ['병원', '병원에 갔어요', ['차례를 기다렸어요', '선생님께 아픈 곳을 말했어요', '주사를 맞았어요', '이를 치료했어요', '약을 받았어요', '끝까지 참았어요']],
    ['동물원', '동물을 보러 갔어요', ['코끼리를 보았어요', '물고기를 보았어요', '새소리를 들었어요', '먹이 주는 것을 보았어요', '동물 흉내를 냈어요', '사진을 찍었어요']],
    ['여행', '여행을 갔어요', ['기차를 탔어요', '차를 오래 탔어요', '바다를 보았어요', '산에 올랐어요', '텐트에서 잤어요', '사진을 찍었어요']],
    ['잔치', '잔치를 했어요', ['케이크를 먹었어요', '소원을 빌었어요', '선물을 받았어요', '선물을 주었어요', '노래를 불렀어요', '친척을 만났어요']],
    ['다른 곳', '밖에 나갔어요', ['맛있는 것을 먹었어요', '재미있는 것을 보았어요', '사람들을 만났어요', '많이 걸었어요', '오래 기다렸어요', '사진을 찍었어요']],
  ];
  const BY_SKY = { 비: ['우산을 썼어요', '장화를 신었어요'], 눈: ['눈사람을 만들었어요', '눈싸움을 했어요'], 바람: ['바람을 맞으며 걸었어요'] };
  const FOLKS = [['혼자', '혼자'], ['가족', '가족과'], ['친구', '친구와'], ['언니 오빠 동생', '형제와'], ['할머니 할아버지', '할머니 할아버지와'], ['선생님', '선생님과']];
  // 마음: [묶음, [[말, 했어요, 뜻] 6개]]. 쉬운 말부터 적고, 학년이 오르면 더 많이 보입니다
  const MINDS = [
    ['기뻐요', [['기쁘다', '기뻤어요', '바라던 일이 되어 웃음이 나요.'], ['신나다', '신났어요', '몸이 저절로 들썩들썩해요.'], ['즐겁다', '즐거웠어요', '노는 동안 시간이 금방 가요.'], ['행복하다', '행복했어요', '지금 이대로 참 좋아요.'], ['반갑다', '반가웠어요', '보고 싶던 얼굴을 만났어요.'], ['흐뭇하다', '흐뭇했어요', '보고 있으면 빙그레 웃게 돼요.']]],
    ['설레요', [['설레다', '설렜어요', '가슴이 콩닥콩닥 뛰어요.'], ['궁금하다', '궁금했어요', '어떤 것인지 어서 알고 싶어요.'], ['신기하다', '신기했어요', '처음 보는 것이라 눈이 커져요.'], ['놀랍다', '놀라웠어요', '생각도 못 한 일이 일어났어요.'], ['기대되다', '기대됐어요', '그날이 빨리 왔으면 좋겠어요.'], ['들뜨다', '들떴어요', '마음이 붕 떠서 가만히 못 있어요.']]],
    ['뿌듯해요', [['뿌듯하다', '뿌듯했어요', '내 힘으로 해내서 가슴이 꽉 차요.'], ['자랑스럽다', '자랑스러웠어요', '다른 사람에게 얼른 알려 주고 싶어요.'], ['자신 있다', '자신 있었어요', '잘할 수 있을 것 같아요.'], ['용감하다', '용감했어요', '무서워도 한번 해 보았어요.'], ['당당하다', '당당했어요', '어깨를 펴고 말할 수 있어요.'], ['보람차다', '보람찼어요', '애쓴 만큼 좋은 일이 생겼어요.']]],
    ['고마워요', [['고맙다', '고마웠어요', '누가 나를 도와주었어요.'], ['사랑스럽다', '사랑스러웠어요', '자꾸 안아 주고 싶어요.'], ['든든하다', '든든했어요', '곁에 있어 주니 걱정이 없어요.'], ['포근하다', '포근했어요', '이불 속처럼 따뜻해요.'], ['정답다', '정다웠어요', '서로 가깝고 다정해요.'], ['감동하다', '감동했어요', '마음이 뭉클해서 눈물이 날 것 같아요.']]],
    ['편안해요', [['편안하다', '편안했어요', '몸도 마음도 쉬는 것 같아요.'], ['다행이다', '다행이었어요', '나쁜 일이 생기지 않았어요.'], ['안심되다', '안심됐어요', '걱정하던 일이 괜찮아졌어요.'], ['느긋하다', '느긋했어요', '서두르지 않아도 돼요.'], ['후련하다', '후련했어요', '답답하던 것이 시원하게 풀렸어요.'], ['홀가분하다', '홀가분했어요', '할 일을 끝내서 몸이 가벼워요.']]],
    ['슬퍼요', [['슬프다', '슬펐어요', '눈물이 나려고 해요.'], ['속상하다', '속상했어요', '마음대로 되지 않아 마음이 아파요.'], ['외롭다', '외로웠어요', '나만 혼자인 것 같아요.'], ['서운하다', '서운했어요', '내 마음을 몰라주는 것 같아요.'], ['그립다', '그리웠어요', '멀리 있는 사람이 보고 싶어요.'], ['안타깝다', '안타까웠어요', '돕고 싶은데 그러지 못해요.']]],
    ['화나요', [['화나다', '화났어요', '얼굴이 뜨거워지고 큰 소리가 나오려 해요.'], ['짜증 나다', '짜증 났어요', '자꾸 귀찮게 해서 못 참겠어요.'], ['답답하다', '답답했어요', '하고 싶은 말이 잘 안 나와요.'], ['억울하다', '억울했어요', '내가 안 했는데 내 탓이 되었어요.'], ['얄밉다', '얄미웠어요', '하는 행동이 마음에 안 들어요.'], ['분하다', '분했어요', '이길 수 있었는데 져서 발을 구르고 싶어요.']]],
    ['무서워요', [['무섭다', '무서웠어요', '어디든 숨고 싶어요.'], ['걱정되다', '걱정됐어요', '나쁜 일이 생길까 봐 자꾸 생각나요.'], ['떨리다', '떨렸어요', '사람들 앞에 서니 손에 땀이 나요.'], ['겁나다', '겁났어요', '하기도 전에 뒷걸음치게 돼요.'], ['불안하다', '불안했어요', '마음이 놓이지 않아 왔다 갔다 해요.'], ['조마조마하다', '조마조마했어요', '곧 무슨 일이 생길 것 같아 가만히 지켜봐요.']]],
    ['부끄러워요', [['부끄럽다', '부끄러웠어요', '얼굴이 빨개져요.'], ['미안하다', '미안했어요', '내가 잘못해서 마음이 무거워요.'], ['창피하다', '창피했어요', '실수한 것을 다른 사람이 보았어요.'], ['쑥스럽다', '쑥스러웠어요', '칭찬을 들으니 몸이 배배 꼬여요.'], ['당황하다', '당황했어요', '갑자기 생긴 일이라 어쩔 줄 몰라요.'], ['어색하다', '어색했어요', '아직 친하지 않아 할 말이 없어요.']]],
    ['아쉬워요', [['아쉽다', '아쉬웠어요', '조금만 더 하고 싶어요.'], ['심심하다', '심심했어요', '할 일이 없어서 몸이 근질근질해요.'], ['부럽다', '부러웠어요', '나도 갖고 싶고 하고 싶어요.'], ['지루하다', '지루했어요', '시간이 아주 느리게 가요.'], ['실망하다', '실망했어요', '생각했던 것만큼 좋지 않아요.'], ['후회하다', '후회했어요', '그러지 말걸 하고 자꾸 생각해요.']]],
  ];
  const STEPS = [
    ['오늘 이야기는 어디에서 있었나요?', '가장 기억나는 곳을 하나 골라요.'],
    ['누구와 함께 있었나요?', '한 사람이 아니어도 돼요. 가장 가까이 있던 사람을 골라요.'],
    ['무엇을 했나요?', '한 순서대로 세 가지까지 눌러요. 여기에 없으면 ‘다음’을 누르고 글로 써요.'],
    ['그때 어떤 마음이었나요?', '비슷한 마음을 먼저 고르면 꼭 맞는 말을 찾을 수 있어요. 두 개까지 골라요.'],
  ];
  const diaryTalks = () => [...new Set([...STEPS.map(([q]) => q), ...FOLKS.map(([n]) => n), ...SPOTS.flatMap(([n, , did]) => [n, ...did]), ...Object.values(BY_SKY).flat(), ...MINDS.flatMap(([n, all]) => [n, ...all.flatMap(([w, , mean]) => [w, mean])])])];
  const wordOf = (w) => MINDS.flatMap(([, all]) => all).find(([n]) => n === w);
  const mindLine = (x) => (x?.feel?.length ? `오늘의 마음: ${x.feel.join(', ')}` : '');
  // at: 0~3은 물음, 4는 다 고름, -1은 건너뜀
  let think = { day: '', at: 0, where: '', who: '', did: [], feel: [] };
  let mind = '';
  // 듣기를 한 번 켜면 다 고를 때까지 물음과 고를 말을 저절로 읽습니다
  let hearing = false;
  const picksIn = (box) => [...$(box).children].map((b) => b.value);
  const readStep = () => talk([STEPS[think.at][0], ...picksIn('#think-chips')]);
  const keepThink = () => { store.set('think', think); if (leaf) { leaf.feel = [...think.feel]; touched(); } };
  const thoughts = () => {
    const spot = SPOTS.find(([n]) => n === think.where);
    const who = FOLKS.find(([n]) => n === think.who)?.[1];
    const first = spot ? `오늘은 ${who ? `${who} ` : ''}${spot[1]}.` : who ? `오늘은 ${who === '혼자' ? '혼자' : `${who} 함께`} 있었어요.` : '';
    const steps = think.did.length > 1 ? ['먼저 ', '그다음 ', '마지막으로 '] : [''];
    const feels = think.feel.map((w, i) => `${i ? '그리고' : '나는'} ${wordOf(w)[1]}.`);
    return [
      ...(first ? [[first]] : []),
      ...think.did.map((d, i) => [`${steps[i]}${d}.`]),
      ...(grade > 1 && first ? [['가장 기억나는 것은 ', true]] : []),
      ...feels.map((f) => [f]),
      ...(feels.length ? [['왜냐하면 ', true]] : []),
      ...(grade > 1 && (first || feels.length) ? [['다음에는 ', true]] : []),
    ];
  };
  const drawStarts = () => {
    const all = think.at === 4 && grade < 4 ? thoughts() : [];
    const text = $('#diary-text').value;
    $('#starts').hidden = !all.length;
    $('#diary-ask').textContent = all.length || grade > 3 ? '오늘의 일기' : ASKS[numOf(leaf?.day ?? iso(new Date())) % ASKS.length];
    $('#starts-list').replaceChildren(...all.map(([line, open]) => {
      const li = make('li', '', '');
      const used = text.includes(line.trim());
      const b = make('button', used ? 'is-used' : '', open ? `${line}…` : line);
      if (used) b.append(make('span', 'visually-hidden', ', 글에 있어요'));
      b.disabled = used;
      b.addEventListener('click', () => {
        const box = $('#diary-text');
        const next = `${box.value}${!box.value || /\s$/.test(box.value) ? '' : ' '}${line}`;
        if (next.length > box.maxLength) { $('#diary-msg').textContent = '글 칸이 꽉 찼어요. 조금 지우고 다시 눌러요.'; return; }
        box.value = next;
        touched();
        drawStarts();
        if (open) { box.focus(); box.setSelectionRange(next.length, next.length); } else ($('#starts-list button:not(:disabled)') ?? box).focus({ preventScroll: true });
      });
      li.append(b);
      return li;
    }));
  };
  const drawThink = () => {
    const { at } = think;
    const asking = grade < 4 && at >= 0 && at < 4;
    drawTopic();
    $('#think-open').hidden = !asking;
    $('#think-shut').hidden = asking;
    // 고르는 동안 화면을 내리다 그림 칸에 선이 그어지지 않게 감춥니다
    $('#diary-two').hidden = asking;
    drawStarts();
    if (!asking) {
      const got = [think.where, think.who, ...think.feel];
      const picked = at === 4 && (got.some(Boolean) || think.did.length > 0);
      $('#think-seal').hidden = !picked;
      $('#think-sum').textContent = picked ? `${got.filter(Boolean).join(', ') || '다 골랐어요'}. 가장 기억나는 모습을 그려 보세요.` : '무엇을 쓸지 떠오르지 않으면 먼저 골라 보세요.';
      $('#think-edit').textContent = picked ? '다시 고르기' : '먼저 생각하기';
      return;
    }
    $('#think-at').textContent = `먼저 생각해요, 4가지 가운데 ${at + 1}번째`;
    $('#think-ask').textContent = STEPS[at][0];
    $('#think-tip').textContent = STEPS[at][1];
    $('#think-back').hidden = !at;
    $('#think-next').textContent = at === 3 ? '다 골랐어요' : '다음';
    $('#think-say').textContent = hearing ? '듣기 끄기' : '듣기';
    const acts = [...(BY_SKY[leaf?.sky] ?? []), ...(SPOTS.find(([n]) => n === think.where) ?? SPOTS.at(-1))[2]];
    const names = [SPOTS.map(([n]) => n), FOLKS.map(([n]) => n), [...new Set([...think.did, ...acts])].sort((a, b) => acts.indexOf(a) - acts.indexOf(b)), MINDS.map(([n]) => n)][at];
    const on = (n) => [think.where === n, think.who === n, think.did.includes(n), mind === n][at];
    $('#think-chips').replaceChildren(...names.map((n) => {
      const b = make('button', '', '');
      if (at === 2 && on(n)) b.append(make('span', 'chips__no', think.did.indexOf(n) + 1));
      b.append(n);
      b.value = n;
      b.setAttribute('aria-pressed', on(n));
      return b;
    }));
    $('#think-words').hidden = at !== 3 || !(mind || think.feel.length);
    if (at !== 3) return;
    const words = (MINDS.find(([n]) => n === mind)?.[1] ?? []).slice(0, [3, 4, 6][grade - 1]).map(([n]) => n);
    $('#think-feel').replaceChildren(...[...new Set([...words, ...think.feel])].map((n) => { const b = make('button', '', n); b.value = n; b.setAttribute('aria-pressed', think.feel.includes(n)); return b; }));
  };
  const goThink = (at) => {
    think.at = at;
    mind = '';
    hush();
    if (canSpeak) speechSynthesis.cancel();
    if (at < 0 || at > 3) hearing = false;
    $('#think-mean').textContent = '';
    keepThink();
    drawThink();
    if (hearing) readStep();
    (at >= 0 && at < 4 ? $('#think-ask') : $('#think-sum')).focus({ preventScroll: true });
    const top = $('#think').getBoundingClientRect().top;
    if (top < 0) scrollBy({ top: top - 96, behavior: 'instant' });
  };
  $('#think-chips').addEventListener('click', (e) => {
    const n = e.target.closest('button')?.value;
    if (!n) return;
    const { at } = think;
    if (at === 0) { if (think.where !== n) think.did = []; think.where = n; goThink(1); return; }
    if (at === 1) { think.who = n; goThink(2); return; }
    if (at === 2) {
      if (think.did.includes(n)) think.did = think.did.filter((x) => x !== n);
      else if (think.did.length < 3) think.did = [...think.did, n];
      else { $('#think-tip').textContent = '세 가지를 다 골랐어요. 바꾸려면 고른 것을 한 번 더 눌러요.'; return; }
      keepThink();
      if (hearing) talk(think.did.includes(n) ? [n] : []);
    } else { mind = n; $('#think-mean').textContent = ''; }
    drawThink();
    if (hearing && at === 3) talk([n, ...picksIn('#think-feel')]);
    [...$('#think-chips').children].find((b) => b.value === n)?.focus({ preventScroll: true });
  });
  $('#think-feel').addEventListener('click', (e) => {
    const n = e.target.closest('button')?.value;
    if (!n) return;
    const mean = `${n}: ${wordOf(n)[2]}`;
    if (think.feel.includes(n)) { hush(); think.feel = think.feel.filter((x) => x !== n); $('#think-mean').textContent = ''; }
    else if (think.feel.length < 2) { think.feel = [...think.feel, n]; $('#think-mean').textContent = mean; if (hearing || soundOn()) talk([n, wordOf(n)[2]]); }
    else { $('#think-mean').textContent = '두 개를 다 골랐어요. 바꾸려면 고른 말을 한 번 더 눌러요.'; return; }
    keepThink();
    drawThink();
    [...$('#think-feel').children].find((b) => b.value === n)?.focus({ preventScroll: true });
  });
  $('#topic-new').addEventListener('click', () => { think.topic = (think.topic || 0) + 1; keepThink(); drawTopic(); });
  $('#easel').addEventListener('click', () => { easel = !easel; drawTopic(); if (easel) $('.diary__draw').scrollIntoView({ block: 'nearest' }); });
  $('#think-next').addEventListener('click', () => goThink(think.at + 1));
  $('#think-back').addEventListener('click', () => goThink(think.at - 1));
  $('#think-skip').addEventListener('click', () => goThink(-1));
  $('#think-edit').addEventListener('click', () => goThink(0));
  $('#think-say').addEventListener('click', () => { hearing = !hearing; drawThink(); if (hearing) readStep(); else hush(); });
  $('#diary-text').addEventListener('input', drawStarts);
  $('#grade').addEventListener('change', drawThink);
  const dotAt = (e) => { const r = board.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * board.width, ((e.clientY - r.top) / r.height) * board.height]; };
  let finger = null;
  board.addEventListener('pointerdown', (e) => {
    if (e.button || finger !== null || !leaf) return;
    e.preventDefault();
    document.activeElement?.blur?.();
    try { board.setPointerCapture(e.pointerId); } catch { /* 이미 뗀 손가락 */ }
    finger = e.pointerId;
    lines.push({ tint, tip, at: [dotAt(e)] });
    stroke(lines.at(-1));
    $('#diary-undo').disabled = false;
  });
  board.addEventListener('pointermove', (e) => {
    if (e.pointerId !== finger) return;
    const l = lines.at(-1);
    const from = l.at.length;
    const all = e.getCoalescedEvents?.() ?? [];
    (all.length ? all : [e]).forEach((x) => l.at.push(dotAt(x)));
    stroke(l, from);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => board.addEventListener(n, (e) => { if (e.pointerId === finger) { finger = null; touched(); } }));
  const pickTint = (b) => {
    tint = getComputedStyle(b).backgroundColor;
    $('#diary-dots').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  };
  const pickTip = (b) => { tip = Number(b.dataset.tip); $('#diary-tips').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); };
  $('#diary-dots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pickTint(b); if (!tip) pickTip($('#diary-tips [data-tip="10"]')); });
  $('#diary-tips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickTip(b); });
  $('#diary-undo').addEventListener('click', () => { lines.pop(); drawBoard(); touched(); });
  $('#diary-wipe').addEventListener('click', () => { if (isBlank()) return; lines.push({ wipe: true }); drawBoard(); touched(); $('#diary-msg').textContent = '그림을 지웠어요. ‘되돌리기’를 누르면 다시 나와요.'; });
  $('#diary-sky').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !leaf) return; leaf.sky = leaf.sky === b.textContent ? '' : b.textContent; showSky(); touched(); if (think.at === 2) drawThink(); });
  $('#diary-text').addEventListener('input', touched);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveLeaf(); });
  addEventListener('pagehide', () => { saveLeaf(); });
  $('#diary-done').addEventListener('click', async () => {
    if (!leaf) return;
    if (isBlank() && !$('#diary-text').value.trim()) { $('#diary-msg').textContent = grade > 3 && !easel ? '한 줄이라도 적어 주세요.' : '그림을 그리거나 한 줄이라도 적어 주세요.'; return; }
    dirty = true;
    try { await saveLeaf(); } catch { return; }
    navigator.storage?.persist?.().catch(() => {});
    newDay();
    const first = leaf.day === iso(new Date()) && leaf.kid === kid && !diaryDone();
    $('#diary-msg').textContent = first ? '오늘 일기를 다 썼어요. 별 2개를 받았어요!' : '일기를 저장했어요.';
    drawShelf();
    if (!first) return;
    bonus.done = [...bonus.done, 'diary'];
    bonus.at.diary = Date.now();
    store.set('bonus', bonus);
    chime([659, 880, 1175], 0.07);
    showRewards(true);
    changed();
  });

  // 일기장: 최근 일기부터 보여 줍니다
  let shelfAll = [];
  const drawShelf = async () => {
    const who = kid;
    let all = [];
    try { all = await leavesOf(who); } catch { /* 저장이 막힌 브라우저 */ }
    if (who !== kid) return;
    shelfAll = all;
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
    $('#diary-old-title').textContent = all.length ? `내 일기장, 일기 ${all.length}개` : '내 일기장';
    $('#shelf-more').hidden = all.length <= shelfMany;
    $('#shelf-out').hidden = !all.length;
    $('#shelf').replaceChildren(...(all.length ? all.slice(0, shelfMany).map((x) => {
      const li = make('li', '', '');
      const b = make('button', '', '');
      const pic = make('span', 'shelf__pic', '');
      if (x.pic) { const i = new Image(); i.src = urlOf(x.pic); i.alt = ''; pic.append(i); } else pic.append(make('span', 'shelf__words', x.text));
      b.append(pic, make('span', '', sayFull(x.day)));
      b.addEventListener('click', () => showLeaf(x.id));
      li.append(b);
      return li;
    }) : [make('li', 'shelf__none', '일기를 쓰면 여기에 날짜별로 모여요.')]));
  };
  /* 일기장 파일: 그냥 열면 그림과 글이 보이고, 이 사이트에서 불러오면 일기장으로 돌아갑니다 */
  const shelfSay = (t) => { $('#shelf-msg').textContent = t; };
  const asData = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  const shelfFile = async () => {
    const all = await leavesOf(kid);
    const data = await Promise.all(all.map(async (x) => ({ id: x.id, day: x.day, sky: x.sky || '', text: x.text || '', feel: x.feel ?? [], at: x.at || 1, pic: x.pic ? await asData(x.pic) : '' })));
    const doc = document.implementation.createHTMLDocument(`${nameOf(me())}의 ${diaryName()}`);
    doc.documentElement.lang = 'ko';
    const meta = (o) => { const m = doc.createElement('meta'); Object.entries(o).forEach(([k, v]) => m.setAttribute(k, v)); return m; };
    doc.head.prepend(meta({ charset: 'utf-8' }), meta({ name: 'viewport', content: 'width=device-width' }));
    const css = doc.createElement('style');
    css.textContent = 'body{max-width:42rem;margin:0 auto;padding:16px;font:1.125rem/1.7 sans-serif}img{max-width:100%;height:auto}article{margin:0 0 48px;break-inside:avoid}p{white-space:pre-wrap}';
    doc.head.append(css);
    const put = (to, tag, text) => { const e = doc.createElement(tag); e.textContent = text; to.append(e); return e; };
    put(doc.body, 'h1', doc.title);
    // 그림은 여기 한 번만 넣고, 불러올 때도 이 그림을 씁니다
    data.forEach((x) => {
      const a = put(doc.body, 'article', '');
      a.id = `d-${x.id}`;
      put(a, 'h2', `${x.day.slice(0, 4)}년 ${sayFull(x.day)}${x.sky ? `, ${x.sky}` : ''}`);
      if (mindLine(x)) put(a, 'p', mindLine(x));
      if (x.pic) { const i = put(a, 'img', ''); i.setAttribute('src', x.pic); i.alt = '직접 그린 그림'; }
      if (x.text) put(a, 'p', x.text);
    });
    const box = put(doc.body, 'script', JSON.stringify(data.map(({ pic, ...x }) => x)).replaceAll('<', '\\u003c'));
    box.type = 'application/json';
    box.id = 'school-diary';
    return [new File([`<!DOCTYPE html>\n${doc.documentElement.outerHTML}`], `${diaryName()}-${iso(new Date())}.html`, { type: 'text/html' }), data.length];
  };
  const canSend = (file) => matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] });
  const download = (file) => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  $('#shelf-out').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      await saveLeaf().catch(() => {});
      const [file, many] = await shelfFile();
      if (canSend(file)) {
        // 그림이 많아 오래 걸리면 보내기 창이 막힙니다. 그때는 그냥 내려받습니다
        try { await navigator.share({ files: [file] }); shelfSay(`일기 ${many}개를 파일로 보냈어요.`); return; } catch (err) { if (err.name === 'AbortError') return; }
      }
      download(file);
      shelfSay(`일기 ${many}개를 파일로 저장했어요. 안 보이면 크롬이나 사파리에서 열어 주세요.`);
    } catch { shelfSay('저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'); } finally { b.disabled = false; }
  });
  const readShelf = (text) => {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const rows = JSON.parse(doc.querySelector('#school-diary').textContent);
    if (!Array.isArray(rows)) throw new Error('shape');
    const skies = [...$('#diary-sky').querySelectorAll('button')].map((b) => b.textContent);
    return rows.slice(0, 4000).filter((x) => x && /^[0-9a-f]{8,32}$/.test(x.id) && /^\d{4}-\d{2}-\d{2}$/.test(x.day) && !Number.isNaN(Date.parse(x.day))).map((x) => {
      const m = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(doc.getElementById(`d-${x.id}`)?.querySelector('img')?.getAttribute('src') ?? '');
      return {
        id: x.id, day: x.day, sky: skies.includes(x.sky) ? x.sky : '', text: String(x.text ?? '').slice(0, 1000),
        feel: Array.isArray(x.feel) ? x.feel.filter(wordOf).slice(0, 3) : [], at: Number.isSafeInteger(x.at) ? Math.min(x.at, Date.now()) : 1,
        pic: m ? new Blob([Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))], { type: m[1] }) : null,
      };
    }).filter((x) => x.pic || x.text);
  };
  $('#shelf-in').addEventListener('click', () => $('#shelf-file').click());
  $('#shelf-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const who = kid;
    shelfSay('일기장을 불러오고 있어요.');
    let got;
    try { got = readShelf(await file.text()); if (!got.length) throw new Error('empty'); } catch { shelfSay('이 사이트에서 저장한 일기장 파일이 아니에요.'); return; }
    try {
      await saveLeaf().catch(() => {});
      const have = new Map((await onShelf('readonly', (s) => s.getAll())).map((x) => [x.id, x]));
      // 이미 있는 일기는 나중에 고친 쪽을 남기고, 다른 아이의 일기는 건드리지 않습니다
      const fresh = got.filter((x) => { const old = have.get(x.id); return !old || (old.kid === who && x.at > old.at); });
      await onShelf('readwrite', (s) => { fresh.forEach((x) => s.put({ ...x, kid: who })); });
      if (fresh.length) store.set('leaves', true, who);
      if (who === kid) await openDiary();
      shelfSay(fresh.length ? `일기 ${fresh.length}개를 불러왔어요.` : '모두 이미 있는 일기예요.');
    } catch { shelfSay('이 브라우저에는 저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'); }
  });
  $('#shelf-more').addEventListener('click', () => { shelfMany += 12; drawShelf(); });
  const book = $('#leaf');
  let page2 = null;
  let picUrl = '';
  const showLeaf = (id) => {
    const i = shelfAll.findIndex((x) => x.id === id);
    if (i < 0) { book.close(); return; }
    const x = page2 = shelfAll[i];
    if (canSpeak) speechSynthesis.cancel();
    URL.revokeObjectURL(picUrl);
    picUrl = x.pic ? URL.createObjectURL(x.pic) : '';
    $('#leaf-title').textContent = `${x.day.slice(0, 4)}년 ${sayFull(x.day)}${x.sky ? `, ${x.sky}` : ''}`;
    $('#leaf-mind').textContent = mindLine(x);
    $('#leaf-mind').hidden = !mindLine(x);
    $('#leaf-pic').hidden = !x.pic;
    if (picUrl) $('#leaf-pic').src = picUrl;
    $('#leaf-pic').alt = '직접 그린 그림';
    $('#leaf-text').textContent = x.text;
    $('#leaf-text').hidden = !x.text;
    $('#leaf-say').hidden = !canSpeak || !x.text;
    $('#leaf-prev').disabled = i === shelfAll.length - 1;
    $('#leaf-next').disabled = i === 0;
    $('#leaf-drop').textContent = '지우기';
    delete $('#leaf-drop').dataset.sure;
    $('#leaf-msg').textContent = '';
    if (!book.open) book.showModal();
    book.scrollTop = 0;
  };
  const turnLeaf = (n) => { const x = shelfAll[shelfAll.indexOf(page2) + n]; if (x) showLeaf(x.id); };
  $('#leaf-prev').addEventListener('click', () => turnLeaf(1));
  $('#leaf-next').addEventListener('click', () => turnLeaf(-1));
  $('#leaf-close').addEventListener('click', () => book.close());
  book.addEventListener('close', () => { if (canSpeak) speechSynthesis.cancel(); });
  $('#leaf-say').addEventListener('click', () => say(page2.text));
  $('#leaf-drop').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = '정말 지우기'; $('#leaf-msg').textContent = '한 번 더 누르면 지워지고 되돌릴 수 없어요.'; return; }
    const x = page2;
    clearTimeout(later2);
    if (x.id === leaf?.id) { dirty = false; localStorage.removeItem('leafNow'); }
    try { await saving.catch(() => {}); await onShelf('readwrite', (s) => s.delete(x.id)); } catch { $('#leaf-msg').textContent = '지우지 못했어요. 다시 눌러 주세요.'; return; }
    book.close();
    if (x.id === leaf?.id) openDiary(); else drawShelf();
  });
  // 날짜, 그림, 글을 한 장으로 모아 사진으로 만듭니다
  const leafShot = async (x) => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const face = getComputedStyle(document.body).fontFamily;
    await Promise.all([document.fonts.load(`700 44px ${face}`), document.fonts.load(`400 38px ${face}`)]);
    g.font = `400 38px ${face}`;
    const rows = [];
    x.text.split('\n').forEach((part) => {
      let row = '';
      [...part].forEach((ch) => { if (g.measureText(row + ch).width > 960) { const cut = row.lastIndexOf(' '); const keep = cut > 0 ? row.slice(cut + 1) : ''; rows.push(cut > 0 ? row.slice(0, cut) : row); row = keep + ch; } else row += ch; });
      rows.push(row);
    });
    const top = mindLine(x) ? 206 : 150;
    const textAt = top + (x.pic ? 720 + 90 : 40);
    c.width = 1080;
    c.height = textAt + (x.text ? rows.length * 64 : 0) + 60;
    g.fillStyle = css.getPropertyValue('--color-paper');
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = css.getPropertyValue('--color-ink');
    g.font = `700 44px ${face}`;
    g.fillText($('#leaf-title').textContent, 60, 92);
    if (mindLine(x)) { g.font = `400 34px ${face}`; g.fillText(mindLine(x), 60, 152); }
    if (x.pic) {
      g.fillStyle = css.getPropertyValue('--color-card');
      g.fillRect(60, top, 960, 720);
      g.drawImage(await createImageBitmap(x.pic), 60, top, 960, 720);
      g.strokeStyle = css.getPropertyValue('--color-accent-2');
      g.lineWidth = 3;
      g.strokeRect(60, top, 960, 720);
    }
    g.fillStyle = css.getPropertyValue('--color-ink');
    g.font = `400 38px ${face}`;
    if (x.text) rows.forEach((r, i) => g.fillText(r, 60, textAt + i * 64));
    return new Promise((ok) => { c.toBlob(ok, 'image/png'); });
  };
  $('#leaf-save').addEventListener('click', async () => {
    const x = page2;
    try {
      const file = new File([await leafShot(x)], `${diaryName()}-${x.day}.png`, { type: 'image/png' });
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return; }
      download(file);
      $('#leaf-msg').textContent = '사진으로 저장했어요. 안 보이면 크롬이나 사파리에서 열어 주세요.';
    } catch (e) { if (e.name !== 'AbortError') $('#leaf-msg').textContent = '저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'; }
  });
  pickTint($('#diary-dots button'));

  /* 학습 사이트 모음: 종류와 학년으로 골라 봅니다 */
  const drawSites = () => {
    $('#site-mine').checked = store.get('siteAll', false) !== true;
    const kind = $('input[name="site"]:checked').value;
    const mine = $('#site-mine').checked;
    $('#site-mine-text').textContent = `${grade}학년에 맞는 곳만`;
    $('#site-eye').hash = `grade-${grade}`;
    document.querySelectorAll('.site').forEach((x) => {
      const rows = [...x.querySelectorAll('li')];
      rows.forEach((li) => { li.hidden = mine && !li.dataset.for.includes(grade); });
      x.hidden = (kind && kind !== x.dataset.site) || rows.every((li) => li.hidden);
    });
  };
  // 앱 받는 단추는 이 기기에 맞는 가게만 보여 줍니다. 컴퓨터에서는 둘 다 둡니다
  const shop = /Android/.test(navigator.userAgent) ? 'android' : /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'apple' : '';
  if (shop) document.querySelectorAll('.place__get a').forEach((a) => {
    if (a.dataset.shop !== shop) a.remove(); else a.textContent = shop === 'android' ? '구글 플레이에서 받기' : '앱 스토어에서 받기';
  });
  $('#sites').addEventListener('change', (e) => { if (e.target.id === 'site-mine') store.set('siteAll', !e.target.checked); drawSites(); });

  /* 탭 화면: 메뉴를 누르면 그 화면 하나만 보여 줍니다. 주소의 # 뒤가 화면 이름이라 뒤로 가기도 됩니다 */
  const screens = [...document.querySelectorAll('main > section')];
  // 문제 화면마다 토끼와, 맞히면 나오는 별을 둡니다
  $('#dictation').classList.add('has-bunny');
  document.querySelectorAll('.play__next').forEach((x) => x.addEventListener('click', () => scrollTo({ top: 0, behavior: 'instant' })));
  document.querySelectorAll('.play__scene').forEach((x) => {
    const bunny = $('#study-bunny').cloneNode(true);
    bunny.removeAttribute('id');
    bunny.hidden = false;
    bunny.classList.add('play__bunny');
    x.append(bunny, ...[1, 2, 3].map((n) => { const e = new Image(); e.src = 'images/f/star.webp'; e.alt = ''; e.width = 256; e.height = 256; e.className = `play__star play__star--${n}`; return e; }));
  });
  /* 생각 쓰기: 틀린 문장 찾기, 내 말로 쓰기, 스스로 살펴보기. 쓴 글은 이 기기에만 둡니다 */
  const PEN_MARKS = [['물음에 맞는 답을 썼어요', '문장으로 끝맺었어요'], ['물음에 맞는 답을 썼어요', '까닭이나 예를 썼어요', '소리 내어 읽으니 자연스러워요'], ['물음에 맞는 답을 썼어요', '까닭이나 예가 답과 잘 이어져요', '베끼지 않고 내 말로 썼어요']];
  const PEN_HOW = ['한두 문장으로 써요. 쓰기 어려우면 말로 하고 어른이 적어 줘요.', '두 문장 넘게 써요. 까닭이나 예를 함께 써요.', '세 문장쯤 써요. 까닭이나 예를 들어 읽는 사람이 알기 쉽게 써요.'];
  let essay = null;
  let penAsk = null;
  const penBand = () => Math.ceil(grade / 2) - 1;
  const penOld = () => { const v = store.get('pens', []); return Array.isArray(v) ? v.filter((x) => x && typeof x.text === 'string' && typeof x.ask === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.day)) : []; };
  const keepPen = () => store.set('pen', essay);
  const shelvePen = () => store.set('pens', [...penOld().filter((x) => !(x.day === essay.day && x.ask === essay.ask)), { day: essay.day, ask: essay.ask, text: essay.text.trim() }].slice(-60));
  const drawPen = () => {
    const at = essay.step;
    $('#pen-turn').textContent = `3단계 중 ${at + 1}단계`;
    $('#pen-bar').replaceChildren(...[0, 1, 2].map((i) => make('i', i < at || essay.done ? 'is-in' : i === at ? 'is-now' : '', '')));
    ['find', 'write', 'grade'].forEach((x, i) => { $(`#pen-${x}`).hidden = i !== at; });
    $('#pen-lines').replaceChildren(...penAsk.lines.map((t) => {
      const b = make('button', 'pen__line', '');
      b.append(make('span', '', t));
      const hit = essay.found && t === penAsk.bad;
      if (hit) b.classList.add('is-bad');
      b.disabled = essay.found || essay.miss.includes(t);
      if (essay.miss.includes(t)) b.append(make('span', 'pen__ok', '맞는 문장'));
      if (hit) b.append(make('span', 'pen__fix', penAsk.fix));
      return b;
    }));
    $('#pen-say').textContent = essay.found ? '잘 찾았어요! 초록색 칸처럼 고치면 맞아요.' : essay.miss.length ? '그 문장은 맞아요. 다른 문장을 살펴봐요.' : '';
    $('#pen-next').hidden = !essay.found;
    $('#pen-ask').textContent = penAsk.ask;
    $('#pen-pic').src = LOOK.src(penAsk.pic);
    $('#pen-how').textContent = PEN_HOW[penBand()];
    if ($('#pen-text').value !== essay.text) $('#pen-text').value = essay.text;
    $('#pen-msg').textContent = '';
    $('#pen-mine').textContent = essay.text;
    $('#pen-other').textContent = penAsk.other;
    $('#pen-marks').replaceChildren($('#pen-marks legend'), ...PEN_MARKS[penBand()].map((t, i) => { const l = make('label', '', ''); const c = make('input', '', ''); c.type = 'checkbox'; c.value = i; c.checked = essay.marks.includes(i); l.append(c, make('span', '', t)); return l; }));
    $('#pen-end').textContent = essay.done ? `오늘의 생각 쓰기 끝! 별 2개를 받았어요. 오늘의 약속: ${window.PEN.tips[dayNo() % window.PEN.tips.length]}` : '';
    putSeal($('#pen-end'), essay.done, 'seal--in');
    $('#pen-done').hidden = essay.done;
    $('#pen-home').hidden = !essay.done;
    const old = penOld();
    $('#pen-old').hidden = !old.length;
    $('#pen-list').replaceChildren(...[...old].reverse().map((x) => { const li = make('li', '', ''); li.append(make('p', 'pen__day', sayFull(x.day)), make('strong', '', x.ask), make('p', '', x.text)); return li; }));
  };
  const openPen = () => {
    newDay();
    const all = PENS[grade];
    penAsk = all[dayNo() % all.length];
    const x = store.get('pen', null);
    const same = x && x.day === iso(new Date()) && x.ask === penAsk.ask;
    essay = { day: iso(new Date()), ask: penAsk.ask, step: same && [0, 1, 2].includes(x.step) ? x.step : 0, found: same && x.found === true, miss: same && Array.isArray(x.miss) ? x.miss.filter((t) => penAsk.lines.includes(t)) : [], text: same && typeof x.text === 'string' ? x.text : '', marks: same && Array.isArray(x.marks) ? x.marks : [], done: same && x.done === true };
    if (!essay.found) essay.step = 0;
    if (essay.step === 2 && !essay.text.trim()) essay.step = 1;
    drawPen();
  };
  const stepPen = (n, focus) => { hush(); essay.step = n; keepPen(); drawPen(); $(focus).focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); };
  $('#pen-lines').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const t = penAsk.lines[[...$('#pen-lines').children].indexOf(b)];
    if (t === penAsk.bad) essay.found = true; else essay.miss.push(t);
    keepPen();
    drawPen();
    if (essay.found) { talk([penAsk.fix]); $('#pen-next').focus({ preventScroll: true }); } else $('#pen-lines button:enabled')?.focus({ preventScroll: true });
  });
  $('#pen-hear').addEventListener('click', () => talk([...penAsk.lines]));
  $('#pen-ask-hear').addEventListener('click', () => talk([penAsk.ask]));
  $('#pen-next').addEventListener('click', () => stepPen(1, '#pen-ask'));
  $('#pen-text').addEventListener('input', () => { essay.text = $('#pen-text').value; $('#pen-msg').textContent = ''; keepPen(); });
  $('#pen-check').addEventListener('click', () => {
    if (essay.text.trim().length < 5) { $('#pen-msg').textContent = '한 문장이라도 써 봐요.'; $('#pen-text').focus(); return; }
    if (essay.done) shelvePen();
    stepPen(2, '#pen-grade-title');
  });
  $('#pen-marks').addEventListener('change', () => { essay.marks = [...$('#pen-marks').querySelectorAll('input:checked')].map((c) => Number(c.value)); keepPen(); });
  $('#pen-again').addEventListener('click', () => stepPen(1, '#pen-ask'));
  $('#pen-done').addEventListener('click', () => {
    newDay();
    essay.done = true;
    if (!keepPen()) { essay.done = false; $('#pen-end').textContent = '이 브라우저에는 저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'; return; }
    shelvePen();
    const first = !bonus.done.includes('pen');
    if (first) {
      bonus.done = [...bonus.done, 'pen'];
      bonus.at.pen = Date.now();
      store.set('bonus', bonus);
      chime([659, 880, 1175], 0.07);
      showRewards(true);
      changed();
    }
    drawPen();
    $('#pen-home').focus({ preventScroll: true });
  });

  /* 오늘의 한 문제: 보기를 가리고 먼저 생각하고, 적은 생각을 답과 견준 뒤 어른과 이야기합니다.
     빨리 누르게 하지 않으려고 별은 주지 않고 도장만 찍습니다. 적은 생각은 이 기기에만 둡니다 */
  let one = null;
  let oneRow = null;
  const ONE_SAME = ['비슷했어요', '조금 달랐어요', '새로 알았어요'];
  // 1, 2학년은 생활과 자연에서, 3학년부터는 사회와 과학에서 까닭이나 할 일을 묻는 문제만 고릅니다
  const onePool = () => SUBJECTS[grade].filter((x) => (grade > 2 ? window.MORE.think[x.id]?.size : /^(life|nature)/.test(x.id))).flatMap((x) => {
    const all = grade > 2 ? turnOf(x).filter((i) => window.MORE.think[x.id].has(i) && /까닭|왜 |어떻게|점은|알 수 있/.test(x.rows[i][0])) : [...x.rows.keys()].filter((i) => /까닭|어떻게|어떨까/.test(x.rows[i][0]) && !/누구/.test(x.rows[i][0]) && !x.rows[i][6]);
    return [...new Set(all)].map((i, k, own) => ({ key: `${x.id}:${i}`, x, i, at: (k + 0.5) / own.length }));
  }).sort((a, b) => a.at - b.at);
  const oneOf = (key) => { const [id, i] = String(key).split(':'); return SUBJECTS[grade].find((x) => x.id === id)?.rows[i] ?? null; };
  // 오늘 과목에서 푸는 문제와 겹치면 멀리 떨어진 것을 고릅니다. 바로 다음 것을 고르면 내일 또 나옵니다
  const oneToday = () => {
    const pool = onePool();
    const busy = new Set(SUBJECTS[grade].flatMap((x) => { const t = turnOf(x); const from = firstIn(x.id, t.length, DAILY_MORE); return [0, 1, 2].map((n) => `${x.id}:${t[(from + n) % t.length]}`); }));
    for (let n = 0; n < pool.length; n += 1) { const q = pool[(dayNo() + n * Math.floor(pool.length / 2 + 1)) % pool.length]; if (!busy.has(q.key)) return q.key; }
    return pool[0].key;
  };
  const oneOld = () => { const v = store.get('ones', []); return Array.isArray(v) ? v.filter((x) => x && typeof x.text === 'string' && typeof x.ask === 'string' && /^\d{4}-\d\d-\d\d$/.test(x.day)) : []; };
  const oneText = (t) => t || '말로 했어요';
  // 어른이 물어볼 말: 까닭을 묻는 문제와 할 일을 묻는 문제가 다릅니다
  const grownAsk = (ask, day) => {
    const list = /까닭|왜 /.test(ask) ? ['동생에게 알려 준다면 뭐라고 말할래?', '우리 둘레에서 비슷한 일을 본 적 있어?', '만약 그렇지 않다면 어떻게 될까?']
      : /할까요|말할까요|쓸까요|버릴까요|좋을까요/.test(ask) ? ['왜 그렇게 하면 좋을까?', '그렇게 하지 않으면 어떻게 될까?', '너도 그런 적이 있어? 그때는 어떻게 했어?']
        : ['왜 그렇게 되는 걸까?', '그걸 어떻게 확인해 볼 수 있을까?', '동생에게 알려 준다면 뭐라고 말할래?'];
    return `“${list[numOf(day) % list.length]}”`;
  };
  const keepOne = () => store.set('one', one);
  const shelveOne = () => store.set('ones', [...oneOld().filter((x) => !(x.day === one.day && x.ask === oneRow[0])), { day: one.day, ask: oneRow[0], text: one.text.trim(), right: oneRow[1], same: one.same }].slice(-60));
  const drawOne = () => {
    const at = one.step;
    const text = one.text.trim();
    $('#one-turn').textContent = `3단계 중 ${at + 1}단계`;
    $('#one-bar').replaceChildren(...[0, 1, 2].map((i) => make('i', i < at || one.done ? 'is-in' : i === at ? 'is-now' : '', '')));
    ['think', 'pick', 'look'].forEach((x, i) => { $(`#one-${x}`).hidden = i !== at; });
    $('#one-pic').src = oneRow[5] ? LOOK.src(oneRow[5]) : 'images/k/thinkkid.webp';
    $('#one-ask').replaceChildren(...worded(oneRow[0]));
    $('#one-how').textContent = `${/까닭|왜 /.test(oneRow[0]) ? '‘왜냐하면’으로 시작해 봐요.' : '‘내 생각에는’으로 시작해 봐요.'} 틀려도 괜찮아요.${grade < 3 ? ' 말로 해도 좋아요.' : ''}`;
    if ($('#one-text').value !== one.text) $('#one-text').value = one.text;
    $('#one-msg').textContent = '';
    $('#one-mine').textContent = oneText(text);
    $('#one-choices').replaceChildren(...one.order.map((c) => { const b = written('button', 'btn pick', c); b.type = 'button'; b.value = c; if (one.miss.includes(c)) markMiss(b); return b; }));
    $('#one-say').textContent = one.miss.length ? `괜찮아요. ${clueOf('one', { id: one.key.split(':')[0], ask: oneRow[0], right: oneRow[1], tell: oneRow[4], spec: oneRow[5] }, one.miss.length)}` : '';
    $('#one-my').textContent = oneText(text);
    $('#one-right').replaceChildren(...worded(`답: ${oneRow[1]}`));
    $('#one-tell').replaceChildren(...worded(oneRow[4]));
    $('#one-chips').replaceChildren(...ONE_SAME.map((t, i) => { const b = make('button', '', t); b.value = i; b.setAttribute('aria-pressed', one.same === i); return b; }));
    $('#one-grown').textContent = grownAsk(oneRow[0], one.day);
    if (!one.done) $('#one-end').textContent = '';
    else $('#one-end').textContent = '오늘의 한 문제 끝! 스스로 생각해 봤어요.';
    putSeal($('#one-end'), one.done, 'seal--in');
    $('#one-done').hidden = one.done;
    $('#one-home').hidden = !one.done;
    const old = oneOld();
    $('#one-old').hidden = !old.length;
    $('#one-list').replaceChildren(...[...old].reverse().map((x) => { const li = make('li', '', ''); li.append(make('p', 'pen__day', sayFull(x.day)), written('strong', '', x.ask), make('p', '', `내 생각: ${oneText(x.text)}`), written('p', '', `답: ${x.right ?? ''}`)); return li; }));
  };
  const openOne = () => {
    newDay();
    const day = iso(new Date());
    const x = store.get('one', null);
    const row = x && x.day === day && x.grade === grade ? oneOf(x.key) : null;
    const key = row ? x.key : oneToday();
    oneRow = row ?? oneOf(key);
    const all = oneRow.slice(1, 4);
    const list = (v) => (row && Array.isArray(v) ? v.filter((c) => all.includes(c)) : []);
    const order = list(x?.order);
    one = { day, grade, key, step: row && [0, 1, 2].includes(x.step) ? x.step : 0, text: row && typeof x.text === 'string' ? x.text : '', order: order.length === 3 ? order : shuffle(all), miss: list(x?.miss).filter((c) => c !== oneRow[1]), same: row && ONE_SAME[x.same] ? x.same : null, done: !!row && x.done === true };
    drawOne();
  };
  const stepOne = (n) => { hush(); one.step = n; keepOne(); drawOne(); $('#one-ask').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' }); };
  $('#one-text').addEventListener('input', () => { one.text = $('#one-text').value; $('#one-msg').textContent = ''; keepOne(); });
  $('#one-hear').addEventListener('click', () => talk([oneRow[0]]));
  $('#one-told').addEventListener('click', () => stepOne(1));
  $('#one-wrote').addEventListener('click', () => {
    if (one.text.trim().length < 2) { $('#one-msg').textContent = '짧게라도 적어 봐요. 말로 했다면 ‘말로 했어요’를 눌러요.'; $('#one-text').focus(); return; }
    stepOne(1);
  });
  $('#one-back').addEventListener('click', () => stepOne(0));
  $('#one-choices').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.value !== oneRow[1]) { one.miss = [...one.miss, b.value]; keepOne(); drawOne(); $('#one-choices .btn:enabled').focus({ preventScroll: true }); return; }
    stepOne(2);
    chat('맞았어요!', oneRow[4]);
  });
  $('#one-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    one.same = Number(b.value);
    keepOne();
    if (one.done) shelveOne();
    drawOne();
    $(`#one-chips button[value="${one.same}"]`).focus({ preventScroll: true });
  });
  $('#one-done').addEventListener('click', () => {
    if (one.same === null) { $('#one-end').textContent = '내 생각과 견줘 보고 하나를 골라요.'; $('#one-chips button').focus({ preventScroll: true }); return; }
    one.done = true;
    if (!keepOne()) { one.done = false; $('#one-end').textContent = '이 브라우저에는 저장하지 못했어요. 크롬이나 사파리에서 열어 주세요.'; return; }
    shelveOne();
    chime([659, 880, 1175], 0.07);
    drawOne();
    $('#one-home').focus({ preventScroll: true });
  });
  // 리포트에는 마지막으로 한 문제와 물어볼 말을 보여 줍니다
  const drawOneTell = () => {
    const x = oneOld().at(-1);
    $('#report-one').hidden = !x;
    if (!x) return;
    $('#report-one-ask').replaceChildren(...worded(`${sayDay(x.day)}에 한 ‘오늘의 한 문제’: ${x.ask}`));
    $('#report-one-mine').textContent = `아이 생각: ${oneText(x.text)}`;
    $('#report-one-grown').textContent = grownAsk(x.ask, x.day);
  };

  const TAB = { one: 'study', pen: 'study', word: 'study', trace: 'study', math: 'study', more: 'study', again: 'study', dictation: 'study', print: 'study', report: 'stamp', ready: 'habit', step: 'habit', diary: 'habit', parent: 'habit', book: 'stamp', album: 'stamp', link: 'install', toss: 'install', pre: 'cal' };
  const openTab = () => {
    const id = location.hash.slice(1);
    const next = screens.find((x) => x.id === (subjectIds.includes(id) ? 'more' : id === 'hanja' ? 'trace' : id)) ?? (id ? null : screens[0]);
    if (!next && screens.some((x) => x.classList.contains('is-on'))) return;
    const shown = next ?? screens[0];
    if (shown.id === 'more' && id !== subject.id) openMore(id);
    if ((subjectIds.includes(id) && id !== subject.id) || (id === 'trace' && grade !== 1)) { location.replace('#study'); return; }
    hush();
    if (canSpeak) speechSynthesis.cancel();
    screens.forEach((x) => x.classList.toggle('is-on', x === shown));
    document.documentElement.dataset.tab = shown.id;
    if (shown.id === 'more') shown.dataset.room = ART[subject.id];
    // 문제 화면에서는 과목 색이 화면 전체에 깔립니다
    if (shown.matches('.play, .album, .pen')) document.body.dataset.room = shown.dataset.room; else delete document.body.dataset.room;
    $('#site-name').hidden = shown.id === 'study';
    if (shown.id === 'cal') { calDay = iso(new Date()); calAt = calDay.slice(0, 7); closeForm(); drawCal(); }
    if (shown.id === 'pre') drawPre();
    if (shown.id === 'again') openAgain();
    if (shown.id === 'dictation') openDict();
    if (shown.id === 'trace') openTrace(id === 'hanja');
    if (shown.id === 'stamp') drawIsle();
    if (shown.id === 'pen') openPen();
    if (shown.id === 'one') openOne();
    if (shown.id === 'report') { weekBack = 0; drawReport(); drawOneTell(); }
    if (shown.id === 'print') drawSheet();
    if (shown.id === 'sites') drawSites();
    if (shown.id === 'study') drawHub();
    if (shown.id === 'step') openStep(); else { only = ''; if (runs) stopClock(); }
    if (shown.id === 'diary') openDiary(); else saveLeaf();
    if (book.open) book.close();
    if ($('#end').open) $('#end').close();
    document.querySelectorAll('.nav nav a').forEach((a) => {
      if (a.hash === `#${TAB[shown.id] ?? shown.id}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    // 맞힌 문제가 그대로 남아 있으면 다음 문제로 넘겨 둡니다
    if (shown.id === 'word' && !making() && $('#word-choices .is-right')) { nextWord(); drawWord(); }
    if (shown.id === 'math' && $('#numbers .is-right')) newSum();
    if (shown.id === 'more' && $('#more-choices .is-right')) { moreAt = firstMore(); drawMore(); }
    if (listening && shown.id === 'dictation') readDict(); else autoRead(shown.id);
    const back = shown.id === 'habit' ? listAt : null;
    if (shown.id !== 'step') listAt = null;
    scrollTo({ top: back?.y ?? 0, behavior: 'instant' });
    if (back) habits.find((b) => b.name === back.name)?.focus({ preventScroll: true });
  };
  addEventListener('hashchange', openTab);
  openTab();
  document.documentElement.classList.add('tabs');
  $('#first')?.remove();

  $('#toss-copy').addEventListener('click', async () => {
    const text = $('#toss-ask');
    try { await navigator.clipboard.writeText(text.textContent); $('#toss-copied').textContent = '복사했어요. 채팅창에 붙여 넣어요.'; } catch { getSelection().selectAllChildren(text); $('#toss-copied').textContent = '글을 골라 두었어요. 길게 눌러 복사해요.'; }
  });

  /* 기기 연결: 연결한 기기끼리만 기록을 주고받습니다. 연결하지 않으면 아무것도 보내지 않습니다 */
  let link = store.get('link', null);
  let devices = [];
  let waiting = 0;
  let busy = false;
  let lastGot = '';
  let watching = 0;
  const WHY = {
    code: '번호가 맞지 않거나 시간이 지났어요. 새 번호를 만들어 주세요.',
    gone: '이미 연결을 끊은 번호예요. 새 번호를 만들어 주세요.',
    full: '기기는 10대까지 연결할 수 있어요. 안 쓰는 기기를 먼저 끊어 주세요.',
    busy: '너무 자주 눌렀어요. 1분 뒤에 다시 해 주세요.',
    unlinked: '연결이 끊겼어요. 기록은 이 기기에 그대로 있어요.',
    net: '인터넷에 연결되지 않았어요. 잠시 뒤에 다시 해 주세요.',
    big: '기록이 너무 많아 함께 모으지 못했어요. 기록은 이 기기에 그대로 있어요.',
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
      const r = await fetch(`api/${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: text, keepalive: text.length < 20000, signal: AbortSignal.timeout?.(20000) });
      return await r.json();
    } catch { return { error: 'net' }; }
  };
  const recordOf = ({ id, pic, at: picAt }) => {
    const get = (k, d) => store.get(k, d, id) ?? d;
    const h = get('habits', {});
    const on = Array.isArray(h.done) ? h.done : [];
    const flags = (names, isOn, when) => Object.fromEntries([...new Set([...names, ...Object.keys(when)])].map((n) => [n, [isOn(n), when[n] || 0]]));
    const ready = get('ready', {});
    const extra = get('bonus', {});
    return {
      pic: [pic, picAt],
      grade: [get('grade', 1), get('gradeAt', 0)],
      stamps: get('stamps', []),
      habitDays: get('habitDays', []).filter((d) => d !== h.day),
      words: get('words', []),
      lines: get('lines', []),
      terms: get('terms', []),
      daily: fullDaily(get('daily', {})),
      habits: { day: h.day || '', of: planned(id).length, marks: flags(on, (n) => on.includes(n), h.at || {}) },
      ready: flags(Object.keys(ready), (n) => ready[n] === true, get('readyAt', {})),
      earned: Object.fromEntries(Object.entries(get('earned', {})).filter(([d]) => d !== today())),
      stuck: get('stuck', []),
      bonus: { day: extra.day || '', marks: flags(extra.done || [], (n) => (extra.done || []).includes(n), extra.at || {}) },
      missed: dict('missed', id),
      log: dict('log', id),
      events: { ...Object.fromEntries(eventsOf(id).map(({ id: no, t, d, h: time, r, at }) => [no, [at || 1, { t, d, h: time || '', r: r || '' }]])), ...Object.fromEntries(Object.entries(dict('eventsGone', id)).map(([no, at]) => [no, [at, null]])) },
      pre: (({ year, on, at }) => [Number.isInteger(year) ? year : 0, on === true, at || 0])(dict('pre', id)),
      called: [calledBy(id), get('nameAt', 0) || (calledBy(id) ? 1 : 0)],
      chores: (() => {
        const p = readPlan(id);
        const at = readPlanAt(id);
        return {
          hide: Object.fromEntries([...new Set([...p.hide, ...Object.keys(at.hide)])].map((n) => [n, [p.hide.includes(n), at.hide[n] || 1]])),
          own: { ...Object.fromEntries(Object.entries(at.gone).map(([no, t]) => [no, [t, null]])), ...Object.fromEntries(p.own.map((x) => [x.id, [at.own[x.id] || 1, { t: x.text, w: x.when === 'am' ? 'am' : 'pm' }]])) },
          order: [p.order, at.order || (p.order.length ? 1 : 0)],
        };
      })(),
      gift: (({ on, every, text }) => [on === true, every || 10, text || '', get('giftAt', 0) || (on || text ? 1 : 0)])(dict('gift', id)),
      level: [get('level', ''), get('levelAt', 0)],
      hanja: dict('hanja', id),
      hanjaLv: [get('hanjaLv', ''), get('hanjaLvAt', 0)],
      cheer: [get('cheer', ''), get('cheerAt', 0) || (get('cheer', '') ? 1 : 0)],
      preDates: (() => { const when = dict('preDatesAt', id); const own = dict('preDates', id); return Object.fromEntries([...new Set([...Object.keys(own), ...Object.keys(when)])].map((k) => [k, [own[k] ?? '', when[k] || 1]])); })(),
    };
  };
  const records = () => ({ kids: Object.fromEntries(kids.map((x) => [x.id, recordOf(x)])), removed: store.get('removed', []) });
  const num = (d) => { const [y, m, n] = (d || '0-0-0').split('-').map(Number); return y * 10000 + m * 100 + n; };
  // 받은 기록을 아이의 기록에 더합니다. 보내는 사이에 이 기기에서 누른 것은 그대로 둡니다
  const blend = (x, d) => {
    const mine = recordOf(x);
    const put = (k, v) => store.set(k, v, x.id);
    const both = (a, b) => [...new Set([...a, ...b])];
    if (isPic(d.pic[0]) && d.pic[1] > x.at) { x.pic = d.pic[0]; x.at = d.pic[1]; }
    if (d.grade[0] && d.grade[1] > mine.grade[1]) { put('grade', d.grade[0]); put('gradeAt', d.grade[1]); }
    // 이름과 어른 설정. 때가 같으면 서버에 모인 쪽을 따릅니다
    if (d.called?.[1] && d.called[1] >= mine.called[1]) { put('name', d.called[0]); put('nameAt', d.called[1]); }
    if (d.cheer?.[1] && d.cheer[1] >= mine.cheer[1]) { put('cheer', d.cheer[0]); put('cheerAt', d.cheer[1]); }
    if (d.level?.[1] && d.level[1] >= mine.level[1]) { put('level', d.level[0]); put('levelAt', d.level[1]); }
    if (d.hanjaLv?.[1] && d.hanjaLv[1] >= mine.hanjaLv[1]) { put('hanjaLv', d.hanjaLv[0]); put('hanjaLvAt', d.hanjaLv[1]); }
    const saw = { ...mine.hanja };
    Object.entries(d.hanja ?? {}).forEach(([c, m]) => { if (!saw[c] || m[1] > saw[c][1] || (m[1] === saw[c][1] && m[0] > saw[c][0])) saw[c] = m; });
    put('hanja', saw);
    if (d.gift?.[3] && d.gift[3] >= mine.gift[3]) { put('gift', { on: d.gift[0], every: d.gift[1], text: d.gift[2] }); put('giftAt', d.gift[3]); }
    if (d.chores) {
      const late = (a, b, at) => { const out = { ...a }; Object.entries(b).forEach(([k, m]) => { if (!out[k] || at(m) >= at(out[k])) out[k] = m; }); return out; };
      const hide = late(mine.chores.hide, d.chores.hide, (m) => m[1]);
      const own = Object.entries(late(mine.chores.own, d.chores.own, (m) => m[0]));
      const [order, orderAt] = d.chores.order[1] && d.chores.order[1] >= mine.chores.order[1] ? d.chores.order : mine.chores.order;
      const here = own.filter(([, m]) => m[1]).sort((a, b) => a[1][0] - b[1][0] || (a[0] < b[0] ? -1 : 1));
      put('plan', { hide: Object.keys(hide).filter((n) => hide[n][0]), own: here.map(([no, m]) => ({ id: no, text: m[1].t, when: m[1].w })), order });
      put('planAt', { hide: Object.fromEntries(Object.entries(hide).map(([n, m]) => [n, m[1]])), own: Object.fromEntries(here.map(([no, m]) => [no, m[0]])), gone: Object.fromEntries(own.filter(([, m]) => !m[1]).map(([no, m]) => [no, m[0]])), order: orderAt });
    }
    const got = new Set(both(mine.stamps, d.stamps));
    let now = mine.daily;
    const daily = fullDaily(d.daily);
    const gap = num(daily.day) - num(now.day);
    if (gap > 0) now = daily;
    else if (!gap && now.day) {
      now = { day: now.day };
      GRADES.forEach((g) => { now[g] = { words: both(mine.daily[g].words, daily[g].words), sums: Math.max(mine.daily[g].sums, daily[g].sums) }; });
      now.more = Object.fromEntries(moreIds.map((id) => [id, both(mine.daily.more[id], daily.more[id])]));
    }
    if (now.day) {
      put('daily', now);
      if (!got.has(now.day) && GRADES.some((g) => now[g].words.length >= DAILY_WORDS && now[g].sums >= DAILY_SUMS)) { got.add(now.day); changed(); }
    }
    put('stamps', [...got]);
    put('words', both(mine.words, d.words));
    put('lines', both(mine.lines, d.lines));
    put('terms', both(mine.terms, d.terms ?? []));
    const newer = (a, b) => { const out = { ...a }; Object.entries(b).forEach(([k, m]) => { if (!out[k] || m[1] > out[k][1] || (m[1] === out[k][1] && m[0])) out[k] = m; }); return out; };
    const split = (marks) => [Object.keys(marks).filter((k) => marks[k][0]), Object.fromEntries(Object.entries(marks).filter(([, m]) => m[1]).map(([k, m]) => [k, m[1]]))];
    const later = num(d.habits.day) - num(mine.habits.day);
    const marks = later > 0 ? d.habits.marks : later < 0 ? mine.habits.marks : newer(mine.habits.marks, d.habits.marks);
    const habitDay = later > 0 ? d.habits.day : mine.habits.day;
    const days = new Set(both(store.get('habitDays', [], x.id), d.habitDays));
    if (habitDay) {
      const [on, at] = split(marks);
      put('habits', { day: habitDay, done: on, at });
      if (isFull(on, x.id)) days.add(habitDay); else days.delete(habitDay);
    }
    put('habitDays', [...days]);
    const ready = newer(mine.ready, d.ready);
    put('ready', Object.fromEntries(Object.entries(ready).map(([k, m]) => [k, m[0]])));
    put('readyAt', split(ready)[1]);
    const earned = { ...store.get('earned', {}, x.id) };
    Object.entries(d.earned ?? {}).forEach(([k, n]) => { if (k !== today()) earned[k] = Math.max(earned[k] || 0, n); });
    put('earned', earned);
    put('stuck', both(mine.stuck, d.stuck ?? []));
    const recent = (a, b, at) => { const out = { ...a }; Object.entries(b ?? {}).forEach(([k, m]) => { if (!out[k] || at(m) > at(out[k])) out[k] = m; }); return out; };
    put('missed', recent(mine.missed, d.missed, (m) => m[2]));
    const log = { ...mine.log };
    Object.entries(d.log ?? {}).forEach(([when, all]) => { log[when] = { ...log[when] }; Object.entries(all).forEach(([k, n]) => { log[when][k] = [0, 1].map((i) => Math.max(log[when][k]?.[i] ?? 0, n[i])); }); });
    put('log', Object.fromEntries(Object.entries(log).sort((a, b) => num(a[0]) - num(b[0])).slice(-70)));
    const plans = Object.entries(recent(mine.events, d.events, (m) => m[0]));
    put('events', plans.filter(([, m]) => m[1]).map(([no, m]) => ({ id: no, ...m[1], at: m[0] })));
    put('eventsGone', Object.fromEntries(plans.filter(([, m]) => !m[1]).map(([no, m]) => [no, m[0]])));
    if (d.pre?.[2] > mine.pre[2]) put('pre', { year: d.pre[0], on: d.pre[1], at: d.pre[2] });
    const dates = recent(mine.preDates, d.preDates, (m) => m[1]);
    put('preDates', Object.fromEntries(Object.entries(dates).filter(([, m]) => m[0]).map(([k, m]) => [k, m[0]])));
    put('preDatesAt', Object.fromEntries(Object.entries(dates).map(([k, m]) => [k, m[1]])));
    const theirs = d.bonus ?? { day: '', marks: {} };
    const ahead = num(theirs.day) - num(mine.bonus.day);
    const extra = ahead > 0 ? theirs.marks : ahead < 0 ? mine.bonus.marks : newer(mine.bonus.marks, theirs.marks);
    const [did, didAt] = split(extra);
    put('bonus', { day: ahead > 0 ? theirs.day : mine.bonus.day, done: did, at: didAt });
  };
  // 같은 기기에서 창을 둘 열어 두었을 때, 다른 창이 적은 기록을 이어받습니다. 보고 있는 아이는 창마다 따로입니다
  let heardAt = 0;
  addEventListener('storage', (e) => {
    if (e.key === null || e.key === 'kid') return;
    clearTimeout(heardAt);
    heardAt = setTimeout(() => {
      const next = readKids();
      if (next.length) kids = next;
      const lost = !kids.some((x) => x.id === kid);
      if (lost) kid = kids[0].id;
      loadKid(!lost);
      drawKids();
    }, 200);
  });
  const receive = (d) => {
    const settings = () => JSON.stringify(['plan', 'gift', 'cheer', 'level'].map((k) => store.get(k, null)));
    const had = settings();
    const gone = d.removed.filter((id) => kids.some((x) => x.id === id));
    Object.entries(d.kids).forEach(([id, rec]) => {
      if (store.get('removed', []).includes(id)) return;
      let x = kids.find((k) => k.id === id);
      if (!x) { x = { id, pic: isPic(rec.pic[0]) ? rec.pic[0] : 'apple', at: rec.pic[1] }; kids.push(x); }
      blend(x, rec);
    });
    gone.forEach(dropKid);
    saveKids();
    loadKid(true);
    drawKids();
    if (!$('#parent-in').hidden && settings() !== had && !$('#parent-in').contains(document.activeElement)) drawParent(); else if (!$('#parent-in').hidden && settings() !== had) drawPlan();
  };

  /* 연결할 때 이 기기에 따로 있던 기록은 누구 것인지 물어본 뒤에 합칩니다 */
  let pending = [...list('pending')].filter((x) => Array.isArray(x.pic) && Array.isArray(x.stamps));
  const used = (r) => r.called?.[0] || Object.values(r.chores?.own ?? {}).some((m) => m[1]) || r.pic[1] || r.stamps.length || r.words.length || r.lines.length || r.habitDays.length || Object.keys(r.earned ?? {}).length || Object.keys(r.events ?? {}).length || Object.keys(r.log ?? {}).length || [r.habits.marks, r.ready, r.bonus?.marks ?? {}].some((m) => Object.values(m).some((v) => v[0])) || GRADES.some((g) => r.daily[g] && (r.daily[g].sums || r.daily[g].words.length));
  const showAsk = () => {
    const [rec] = pending;
    $('#link-ask').hidden = !rec;
    if (!rec) return;
    $('#ask-title').textContent = `이 기기에 있던 ‘${rec.name || FACES[faceOf(rec.pic[0])]}’ 기록은 누구 것인가요?`;
    $('#ask-sub').textContent = `${rec.stamps.length + rec.words.length + rec.lines.length ? `도장 ${rec.stamps.length}개, 맞힌 말 ${rec.words.length + rec.lines.length}개가 있어요.` : '셈이나 할 일, 일정, 일기를 적은 기록이 있어요.'} 고른 아이의 기록에 더해요.`;
    const pick = (label, pic, run) => {
      const b = make('button', 'btn kid', '');
      if (pic) b.append(photo(pic));
      b.append(make('strong', '', label));
      b.addEventListener('click', () => { run(); pending = pending.slice(1); store.set('pending', pending); saveKids(); loadKid(); drawKids(); showAsk(); tell(pending.length ? '' : '기록을 모두 합쳤어요.'); sync(); });
      const li = make('li', '', '');
      li.append(b);
      return li;
    };
    $('#ask-kids').replaceChildren(...kids.map((x) => pick(nameOf(x), x.pic, () => { blend(x, { ...rec, pic: ['', 0], grade: [0, 0], called: ['', 0] }); moveDiary(rec.from, x.id); if (rec.name && !calledBy(x.id)) { store.set('name', rec.name, x.id); store.set('nameAt', Date.now(), x.id); } kid = x.id; })), ...(kids.length < MAX_KIDS ? [pick('다른 아이예요', '', () => adopt(rec))] : []));
  };
  const adopt = (rec) => { const id = addKid(freePic(rec.pic[0])); moveDiary(rec.from, id); store.set('grade', rec.grade[0] || 1, id); if (rec.name) { store.set('name', rec.name, id); store.set('nameAt', Date.now(), id); } blend(kids.find((x) => x.id === id), { ...rec, pic: ['', 0] }); kid = id; };
  const joined = (r) => {
    const same = new Set(Object.keys(r.data.kids).filter((id) => id !== 'first'));
    const mine = kids.filter((x) => !same.has(x.id));
    pending = mine.map((x) => ({ ...recordOf(x), name: calledBy(x.id), from: x.id })).filter((rec) => used(rec) || store.get('leaves', false, rec.from));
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
  const receiveInto = (d) => { if (!kids.length) { const [id, rec] = Object.entries(d.kids)[0] ?? [newId(), null]; kids = [{ id, pic: isPic(rec?.pic[0]) ? rec.pic[0] : 'apple', at: rec?.pic[1] ?? 0 }]; kid = id; } receive(d); };
  const tell = (text) => { $('#link-msg').textContent = text; };
  // 번호를 주소에도 넣어 두면, 다른 앱 안에서 메뉴로 브라우저를 열어도 번호가 따라갑니다
  const inApp = /KAKAOTALK/i.test(navigator.userAgent) ? '카카오톡' : /Instagram|NAVER|FBAN|FBAV/i.test(navigator.userAgent) ? '다른 앱' : '';
  const moveURL = (code) => `${location.origin}/?move=${code}#link`;
  const bare = () => { if (location.search) history.replaceState(null, '', `${location.pathname}${location.hash}`); };
  const hideCode = () => { clearInterval(watching); watching = 0; bare(); $('#link-code').hidden = true; $('#link-more').hidden = !link; };
  const when = (t) => { const d = new Date(t); return key(d) === today() ? '오늘 썼어요' : `${d.getMonth() + 1}월 ${d.getDate()}일에 썼어요`; };
  const showLink = () => {
    $('#link-off').hidden = !!link;
    $('#link-on').hidden = !link;
    // 이미 연결했더라도 다른 번호를 받아 옮겨 올 수 있게 넣는 칸을 늘 보여 줍니다
    (link ? $('#link-on').lastElementChild : $('#link-off')).append($('#link-join'));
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
    if (r.error === 'big') tell(WHY.big);
    if (r.error || !r.data?.kids) return;
    const same = JSON.stringify(devices) === JSON.stringify(r.devices);
    devices = r.devices;
    // 새로 온 것이 없으면 화면을 다시 그리지 않습니다
    const text = JSON.stringify(r.data);
    if (text !== lastGot) { lastGot = text; receive(r.data); }
    if (watching && before && devices.length > before) { hideCode(); tell('연결했어요! 이제 기록을 함께 모아요.'); }
    if (!same) showLink();
  };
  const changed = () => { if (link) { clearTimeout(waiting); waiting = setTimeout(sync, 1500); } };
  const linked = (r, take) => { lastGot = ''; link = r.link; devices = r.devices; store.set('link', link); take(r); showLink(); };
  // 새로 연결을 시작하면 첫째 아이에게도 다른 집과 겹치지 않는 번호를 줍니다
  const renumber = () => {
    const x = kids.find((k) => k.id === 'first');
    if (!x) return;
    const id = newId();
    MINE.forEach((k) => { const v = store.get(k, null, 'first'); if (v !== null) store.set(k, v, id); });
    x.id = id;
    if (kid === 'first') kid = id;
    saveKids();
    moveDiary('first', id);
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
    store.set('moving', r.code);
    if (location.hash === '#link') history.replaceState(null, '', moveURL(r.code));
    $('#move-open').hidden = !inApp;
    $('#move-hint').hidden = !inApp;
    $('#move-hint').textContent = `열리지 않으면 ${inApp} 메뉴에서 ‘다른 브라우저로 열기’\u2060를 눌러요.`;
    tell('새로 쓸 곳에 이 번호를 넣어 주세요.');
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
  // 켜 둔 화면에도 다른 기기에서 고친 것이 30초 안에 나옵니다
  setInterval(() => { if (link && !document.hidden && !waiting && !watching) sync(); }, 30000);
  $('#link-join').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#link-input').value.replace(/\D/g, '');
    if (code.length !== 8) { tell('숫자 8개를 모두 넣어 주세요.'); $('#link-input').focus(); return; }
    lock($('#link-join button'), async () => {
      const old = link;
      if (!store.set('link', old)) { tell(WHY.store); return; }
      if (code === store.get('moving', '') && old) { tell('이 번호는 여기서 만들었어요. 새로 쓸 곳에 넣어 주세요.'); return; }
      const r = await call('join', { code, kind: kind(), data: { kids: {} } });
      if (r.error || !r.data?.kids) { tell(WHY[r.error] ?? WHY.net); return; }
      $('#link-input').value = '';
      hideCode();
      linked(r, joined);
      if (old) call('remove', { link: old, target: old.id });
      tell(pending.length ? '연결했어요! 이 기기에 있던 기록이 누구 것인지 골라 주세요.' : '연결했어요! 이제 도장과 기록을 함께 모아요.');
      sync();
    });
  });
  $('#move-open').addEventListener('click', () => {
    const code = store.get('moving', '');
    location.href = /Android/.test(navigator.userAgent)
      ? `intent://${location.host}/?move=${code}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end`
      : inApp === '카카오톡' ? `kakaotalk://web/openExternal?url=${encodeURIComponent(moveURL(code))}` : moveURL(code);
  });
  $('#move-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(moveURL(store.get('moving', ''))); tell('복사했어요. 새로 쓸 브라우저의 주소창에 붙여 넣어요.'); } catch { tell('복사하지 못했어요. 위 번호를 직접 넣어 주세요.'); }
  });
  $('#inapp').hidden = !inApp;
  $('#inapp-title').textContent = `지금은 ${inApp} 안에서 열렸어요`;
  $('#inapp-move').addEventListener('click', () => { location.hash = '#link'; $(link ? '#link-more' : '#link-start').click(); });
  const given = new URLSearchParams(location.search).get('move') ?? '';
  showLink();
  showAsk();
  if (/^\d{8}$/.test(given) && given !== store.get('moving', '')) {
    history.replaceState(null, '', '#link');
    openTab();
    $('#link-input').value = `${given.slice(0, 4)} ${given.slice(4)}`;
    const form = $('#link-join');
    form.parentElement.prepend(form);
    $('#join-sub').textContent = '번호를 넣어 두었어요. ‘연결하기’\u2060를 누르면 기록을 가져와요.';
    form.querySelector('button').classList.add('btn--primary');
    form.scrollIntoView({ block: 'nearest' });
  } else bare();
  sync();

  /* 설치: 앱처럼 설치하기, 인터넷 없이 쓰기, 전체 화면 */
  const note = (text) => { $('#install-msg').textContent = text; };
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const HOW = {
    아이폰: '사파리에서 공유 단추를 누르고 ‘홈 화면에 추가’⁠를 골라요.',
    아이패드: '사파리에서 공유 단추를 누르고 ‘홈 화면에 추가’⁠를 골라요.',
    안드로이드폰: '브라우저 메뉴를 열고 ‘홈 화면에 추가’⁠나 ‘앱 설치’⁠를 골라요.',
    태블릿: '브라우저 메뉴를 열고 ‘홈 화면에 추가’⁠나 ‘앱 설치’⁠를 골라요.',
    컴퓨터: '크롬이나 엣지 주소창 오른쪽 끝의 설치 단추를 눌러요.',
  };
  /* 기록 지키기: 브라우저에 기록을 지우지 말라고 부탁합니다. 파이어폭스는 창을 띄워 물으므로 부탁하지 않습니다 */
  const isApple = /아이폰|아이패드/.test(kind());
  const hasRecord = () => kids.some((x) => ['stamps', 'habitDays'].some((k) => (store.get(k, [], x.id) || []).length) || store.get('leaves', false, x.id));
  const drawSafe = async () => {
    let safe = false;
    try { safe = await navigator.storage?.persisted?.() ?? false; if (!safe && hasRecord() && !/Firefox/.test(navigator.userAgent)) safe = await navigator.storage?.persist?.() ?? false; } catch { /* 부탁할 수 없는 브라우저 */ }
    const risky = isApple && !standalone && !inApp;
    $('#safe-how').textContent = risky ? '사파리는 7일 넘게 열지 않은 사이트의 기록을 지울 수 있어요. ‘이 기기에 설치하기’에 적힌 대로 홈 화면에 앱으로 넣어요.' : safe || standalone ? '이 기기에 기록을 잘 두고 있어요. 방문 기록을 지우면 함께 지워지니, 다른 기기도 연결해 두면 좋아요.' : '브라우저의 방문 기록을 지우면 도장과 스티커도 지워져요. 다른 기기를 연결해 두면 거기에도 남아요.';
    $('#safe-why').textContent = '사파리는 7일 넘게 열지 않은 사이트의 기록을 지울 수 있어요. 어른과 함께 홈 화면에 앱으로 넣어요.';
    $('#safe').hidden = !(risky && hasRecord() && $('#up').hidden && Date.now() - (store.get('safeNo', 0) || 0) > 30 * 864e5);
  };
  $('#safe-no').addEventListener('click', () => { store.set('safeNo', Date.now()); $('#safe').hidden = true; $('#study-title').focus(); });
  drawSafe();
  let prompt = null;
  const showInstall = () => {
    $('#install-go').hidden = !prompt || standalone;
    $('#install-how').textContent = standalone ? '이미 앱으로 열었어요. 이대로 쓰면 돼요.' : prompt ? '단추 하나로 이 기기에 앱처럼 넣을 수 있어요.' : `${inApp ? '지금은 다른 앱 안에서 열렸어요. 먼저 크롬이나 사파리로 열어 주세요. ' : ''}${HOW[kind()]}`;
  };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; showInstall(); });
  addEventListener('appinstalled', () => { prompt = null; showInstall(); note('설치했어요! 이제 홈 화면에서 바로 열어요.'); });
  $('#install-go').addEventListener('click', async () => {
    const p = prompt;
    prompt = null;
    p.prompt();
    const { outcome } = await p.userChoice;
    note(outcome === 'accepted' ? '설치하고 있어요.' : '나중에 다시 설치할 수 있어요.');
    showInstall();
  });
  // 그림까지 모두 받아 두면 인터넷이 끊겨도 문제를 풀 수 있습니다
  const offline = 'serviceWorker' in navigator && 'caches' in window;
  // 소리는 이 기기를 쓰는 아이들의 학년 것만 넣습니다
  const myGrades = () => GRADES.filter((g) => kids.some((k) => gradeOf(store.get('grade', 1, k.id)) === g));
  // 문제에 붙은 그림 가운데 파일로 된 것
  const rowPics = (grades) => grades.flatMap((g) => [...TALES[g].flat().map((q) => q.art), ...PENS[g].map((q) => q.pic), ...SUBJECTS[g].flatMap((x) => x.rows.flatMap((r) => [r[5], ...(LOOK.trio(r) ?? []), LOOK.named(r[1])]))]).filter(Boolean).map((p) => LOOK.src(p));
  const files = () => [...new Set(['./', 'css/style.css', 'css/base.css', 'css/tokens.css', 'js/app.js', 'js/more.js', 'js/look.js', 'js/see.js', 'js/plus.js', 'js/read.js', ...['g4', 'g5', 'g6', 'half3', 'half4', 'half5', 'half6', 'high', 'pic', 'tale'].map((n) => `js/${n}.js`), 'js/trace.js', 'js/hanja.js', 'js/cal.js', 'js/pen.js', 'images/w/robot.webp', 'fonts/Round-Bold.woff2', 'fonts/Round-Regular.woff2', 'images/qr.svg', 'images/app-192.png', 'images/app-96.webp', 'images/app-48.png', 'manifest.webmanifest', ...[...Array(16).keys()].map((i) => i.toString(2).padStart(4, '0')).concat('night').map((n) => `images/isle/${n}.webp`), 'images/t/use.webp', 'images/t/check.webp', 'images/t/icon.webp', ...['link', 'install', 'manual', 'share', 'alarm', 'talk', 'map', 'korean', 'tv', 'story'].map((n) => `images/i/${n}.webp`), ...Object.keys(PICS).map(wordPic), ...Object.keys(FACES).map((p) => `images/f/${p}.webp`), ...WORDS.map((w) => w.img), ...myGrades().flatMap((g) => bank(g).flatMap((q) => (/^images\//.test(q.img ?? '') ? q.img : []))), ...rowPics(myGrades()), ...[...Object.values(ART), 'done', 'stamp', 'cal', 'tab-study', 'tab-stamp', 'tab-habit', 'tab-cal', 'tab-set', 'tab-site', 'bunny', 'bunny-arm', 'bunny-blink'].map((n) => `images/j/${n}.webp`), ...myGrades().flatMap((g) => bank(g).map((_, i) => clipOf(g, i))), ...new Set([...diaryTalks(), ...studyTalks(myGrades()), ...subjectTalks(myGrades())].map(tapeOf)), ...[...BUILT, 'own', 'bonus', 'diary', ...OWN_PICS, ...Object.values(ACTS).flat().map(([n]) => n)].map((n) => `images/h/${n}.webp`), ...BOTS.flatMap((_, n) => ['g', 1, 2, 3, 4, 5, 6, 7, 8].map((p) => `images/r/${n}-${p}.webp`)), ...BOOKS.flatMap((b) => b.words.map((_, i) => `images/s/${b.file}-${i}.webp`))])];
  // 받아 둔 목록이 지금과 같은지 견주는 짧은 표시
  const listed = () => { const all = files(); let h = 5381; for (const f of all) for (const c of f) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return `${all.length}-${h.toString(36)}`; };
  // 화면을 이루는 파일은 늘 새로 받고, 그림과 소리는 아직 없는 것만 받습니다
  const keep = async (loud) => {
    try {
      await navigator.serviceWorker.ready;
      const shelf = await caches.open('school');
      const have = new Set((await shelf.keys()).map((r) => r.url));
      const mark = listed();
      const left = files().filter((f) => /\.(css|js|webmanifest)$|^\.\/$/.test(f) || !have.has(new URL(f, location.href).href));
      const total = left.length;
      let done = 0;
      let lost = 0;
      const one = async () => {
        while (left.length && lost < 6) {
          const f = left.shift();
          try {
            const r = await fetch(f);
            if (!r.ok) throw new Error(f);
            await shelf.put(f, r);
            done += 1;
            if (loud && total > 60 && done % 20 === 0) note(`그림과 소리를 받고 있어요. ${Math.floor((done / total) * 100)}%`);
          } catch { lost += 1; }
        }
      };
      await Promise.all(Array.from({ length: 6 }, one));
      if (lost) throw new Error('lost');
      store.set('offline', mark);
      if (loud) note('다 받았어요! 이제 인터넷이 없어도 문제를 풀 수 있어요.');
    } catch { if (loud) note('다 받지 못했어요. 인터넷 연결을 확인하고 다시 누르면 남은 것부터 받아요.'); }
  };
  // 저절로 받을 때는 휴대폰 데이터를 쓰지 않습니다. 와이파이인지 알 수 없는 기기에서는 받습니다
  const costly = () => { const c = navigator.connection; return !!c && (c.saveData || c.type === 'cellular'); };
  $('#install-keep').hidden = !offline;
  $('#install-keep').addEventListener('click', async (e) => { const b = e.currentTarget; b.disabled = true; note('그림과 소리를 받고 있어요.'); await keep(true); b.disabled = false; });
  if (offline) navigator.serviceWorker.register('sw.js').then(() => { if ((standalone || store.get('offline', 0)) && !costly() && store.get('offline', 0) !== listed()) keep(false); }).catch(() => { $('#install-keep').hidden = true; });
  const root = document.documentElement;
  $('#install-full').hidden = !root.requestFullscreen || standalone;
  $('#install-full').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => note('이 기기에서는 전체 화면을 쓸 수 없어요.')); });
  document.addEventListener('fullscreenchange', () => { $('#install-full').textContent = document.fullscreenElement ? '전체 화면 끝내기' : '전체 화면으로 쓰기'; });
  // 세워 두고 쓰는 기기를 위해 화면이 꺼지지 않게 합니다. 다른 앱에 다녀오면 풀리므로 다시 겁니다
  const awake = $('#install-awake');
  let wake = null;
  const holdAwake = async () => {
    try {
      if (!wake || wake.released) wake = await navigator.wakeLock.request('screen');
      return true;
    } catch { return false; }
  };
  const showAwake = (on) => { awake.setAttribute('aria-pressed', on); awake.textContent = on ? '화면 켜 두기 끝내기' : '화면 켜 두기'; };
  awake.hidden = !('wakeLock' in navigator);
  if (!awake.hidden) {
    awake.addEventListener('click', async () => {
      const on = !store.get('awake', false);
      if (on && !await holdAwake()) { note('이 기기에서는 설정에서 화면 자동 꺼짐을 길게 바꿔 주세요.'); return; }
      if (!on) { await wake?.release(); wake = null; }
      store.set('awake', on);
      showAwake(on);
      note(on ? '이 사이트를 보는 동안 화면이 꺼지지 않아요.' : '이제 화면이 평소처럼 꺼져요.');
    });
    showAwake(store.get('awake', false));
    const again = () => { if (!document.hidden && store.get('awake', false)) holdAwake(); };
    document.addEventListener('visibilitychange', again);
    again();
  }
  $('#install-share').addEventListener('click', async () => {
    const url = $('#install-url').textContent;
    try {
      if (navigator.share) await navigator.share({ title: '초등학생 학습도움', url }); else { await navigator.clipboard.writeText(url); note('주소를 복사했어요. 다른 기기에 붙여 넣어 열어요.'); }
    } catch (e) { if (e.name !== 'AbortError') note('주소를 직접 적어 주세요.'); }
  });
  showInstall();
  // 다 불러오기 전에 누른 것을 이어서 합니다
  const early = window.EARLY ?? {};
  window.EARLY = null;
  if (early.grade && early.grade !== grade) toGrade(early.grade);
  if (early.who) $('#who-open').click();
})();
