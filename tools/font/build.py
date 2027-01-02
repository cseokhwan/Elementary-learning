"""나눔스퀘어라운드(OFL 1.1)에는 2,479자만 그려져 있고 나머지 한글은 모양이 빈 글자입니다. 그대로 쓰면 빈칸으로 보입니다.
문제에 쓰는 빈 글자는 같은 글꼴의 조각(첫소리와 가운뎃소리, 받침)을 모아 만들고, 나머지는 글꼴에서 빼서 기기의 글꼴로 나오게 합니다.
고친 글꼴이라 이름을 Round로 바꿉니다.   python3 tools/font/build.py   (fonttools, brotli)"""
import glob, os, re
from fontTools.ttLib import TTFont
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
used = set(re.findall('[가-힣]', ''.join(open(f).read() for f in glob.glob(ROOT + '/public/js/*.js') + [ROOT + '/public/index.html']))) - {'힣'}
# 받침이 없는 글자는 어디서 가져올지 정해 둡니다: (첫소리를 가져올 글자, 몇 번째 획), (가운뎃소리를 가져올 글자, 몇 번째 획)
OPEN = {'싀': (('쉬', 0), ('늬', slice(1, None))), '쎠': (('써', 0), ('셔', slice(1, None)))}
split = lambda ch: (lambda n: (n // 588, n % 588 // 28, n % 28))(ord(ch) - 0xac00)
join = lambda l, v, t: chr(0xac00 + l * 588 + v * 28 + t)

def build(weight):
    font = TTFont(f'{ROOT}/tools/font/NanumSquareRound-{weight}.woff2')
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    def parts(ch):
        pen = DecomposingRecordingPen(glyphs); glyphs[cmap[ord(ch)]].draw(pen)
        out, now = [], []
        for op in pen.value:
            now.append(op)
            if op[0] in ('closePath', 'endPath'): out.append(now); now = []
        return out
    def box(part):
        pen = BoundsPen(None)
        for name, args in part: getattr(pen, name)(*args)
        return pen.bounds
    full = {chr(u) for u in cmap if 0xac00 <= u <= 0xd7a3 and parts(chr(u))}
    empty = {chr(u) for u in cmap if 0xac00 <= u <= 0xd7a3} - full
    def cut(ch):  # 윗부분과 받침으로 나눕니다
        top, bottom = [], []
        for p in parts(ch):
            b = box(p); (bottom if b[3] < 345 and (split(ch)[1] in (0, 1, 2, 3, 4, 5, 6, 7, 20) or b[1] + b[3] < 200) else top).append(p)
        return top, bottom
    made = {}
    for ch in sorted(used & empty):
        l, v, t = split(ch)
        if t == 0:
            (a, i), (b, j) = OPEN[ch]; made[ch] = [parts(a)[i], *parts(b)[j]]; print(ch, a, b); continue
        tops = [(c, cut(c)) for c in (join(l, v, x) for x in range(1, 28) if x not in (6, 15, 23, 27)) if c in full]
        ends = [(c, cut(c)) for c in (join(x, v, t) for x in range(19)) if c in full]
        if not ends: ends = [(c, cut(c)) for c in (join(x, w, t) for w in (0, 4, 2, 6, 20) for x in range(19)) if c in full]  # 세로로 선 가운뎃소리끼리는 받침 자리가 같습니다
        high = lambda ps: max(box(p)[3] for p in ps)
        cost = lambda d: d if d >= 0 else -4 * d  # 받침이 윗부분에 닿지 않는 쪽을 고릅니다
        pairs = [(cost(high(a[1]) - high(b[1])), x, y) for x, a in tops for y, b in ends if a[0] and a[1] and b[1]]
        _, x, y = min(pairs); made[ch] = [*cut(x)[0], *cut(y)[1]]; print(ch, x, y, end='  ')
    for ch, ps in made.items():
        pen = TTGlyphPen(None)
        for p in ps:
            for name, args in p: getattr(pen, name)(*args)
        name = cmap[ord(ch)]; font['glyf'][name] = pen.glyph(); font['hmtx'][name] = font['hmtx'][cmap[ord('가')]]
    gone = {ord(c) for c in empty - set(made)}
    for table in font['cmap'].tables:
        if table.isUnicode(): table.cmap = {u: n for u, n in table.cmap.items() if u not in gone}
    for r in font['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): font['name'].setName({1: 'Round', 3: f'Round {weight}', 4: f'Round {weight}', 6: f'Round-{weight}', 16: 'Round'}[r.nameID], r.nameID, r.platformID, r.platEncID, r.langID)
    font.flavor = 'woff2'; out = f'{ROOT}/public/fonts/Round-{weight}.woff2'; font.save(out); print('\n', weight, len(made), '자를 만들고', len(gone), '자를 뺐어요', os.path.getsize(out) // 1024, 'KB')
for w in ('Bold', 'Regular'): build(w)
