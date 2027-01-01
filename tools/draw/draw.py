# 문제 그림을 3D로 만들기: 물건은 models.py, 사람이 나오는 장면은 people.py, 역사는 history.py, 고장과 장사는 town.py, 과학은 science.py, 국어 이야기와 수학 물건은 reading.py, 이야기로 된 셈은 sums.py, 영어는 english.py, 국어 문장은 korean.py, 안 맞던 그림을 바꾼 것은 fix.py, 되풀이되던 그림을 나눈 것은 split.py, 2학년 문장은 line.py에 함수로 더함, 까닭 문제는 why.py와 why.txt(따로 돌림)
# 준비: python3 -m venv v && v/bin/pip install bpy
# 쓰기: v/bin/python draw.py 0 1 560 32 <나올 폴더> river bell ...  (둘로 나누면 0 2, 1 2)
# 나온 png는 384x384 webp로 줄여 public/images/k/에 넣음
import sys,time
import line as m,kit
from pathlib import Path
part,n,size,smp,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]
names=sys.argv[6:]
Path(out).mkdir(exist_ok=True)
names=[k for k in names if not Path(f'{out}/{k}.png').exists() and k not in('turtleship','mole')]
for k in names[part::n]:
    t=time.time()
    try:kit.render(getattr(m,k),f'{out}/{k}.png',size,smp);print('OK',k,round(time.time()-t,1),flush=True)
    except Exception as e:print('ERR',k,repr(e),flush=True)
