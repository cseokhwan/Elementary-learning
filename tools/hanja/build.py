#!/usr/bin/env python3
"""한자 쓰기 자료 만들기: list.txt를 읽어 public/js/hanja.js를 씁니다.
   python3 tools/hanja/build.py <hanzi-writer-data 폴더> <@madcat/kanjivg 폴더>   (둘 다 npm pack으로 받아 풉니다)
두 자료의 획수와 획순이 똑같은 글자만 넣습니다. 나라마다 순서가 다른 글자는 가르치지 않으려고 뺍니다.
획의 모양은 hanzi-writer-data의 것입니다 (Arphic Public License, public/licenses/ARPHICPL.TXT)."""
import json,re,os,math,sys
HERE=os.path.dirname(os.path.abspath(__file__))
CND,JPD=sys.argv[1:3]
def rs(p,n=24):
    d=[0]
    for a,b in zip(p,p[1:]): d.append(d[-1]+math.dist(a,b))
    L=d[-1] or 1;o=[];j=0
    for i in range(n):
        t=L*i/(n-1)
        while j<len(d)-2 and d[j+1]<t: j+=1
        s=(d[j+1]-d[j]) or 1;f=(t-d[j])/s;o.append((p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f))
    return o
def path(d):
    tk=re.findall(r'[MmCcSsLlZz]|-?\d*\.?\d+(?:e-?\d+)?',d);i=0;x=y=0;pts=[];c=None;pc=None
    while i<len(tk):
        if tk[i].isalpha(): c=tk[i];i+=1
        r=c.islower();C=c.upper()
        k={'M':2,'L':2,'C':6,'S':4,'Z':0}[C]
        v=[float(q) for q in tk[i:i+k]];i+=k
        if r: v=[q+(x if z%2==0 else y) for z,q in enumerate(v)]
        if C in'ML': x,y=v;pts.append((x,y));pc=None;c='l' if c=='m' else 'L' if c=='M' else c
        elif C in 'CS':
            if C=='S': v=[2*x-pc[0],2*y-pc[1]]+v if pc else [x,y]+v
            for t in range(1,9):
                t/=8;u=1-t;pts.append(tuple(u**3*a+3*u*u*t*b+3*u*t*t*e+t**3*f for a,b,e,f in((x,v[0],v[2],v[4]),(y,v[1],v[3],v[5]))))
            pc=(v[2],v[3]);x,y=v[4:6]
    return pts
def norm(S):
    xs=[p[0] for s in S for p in s];ys=[p[1] for s in S for p in s];a,b=min(xs),min(ys);k=max(max(xs)-a,max(ys)-b) or 1
    ox=(1-(max(xs)-a)/k)/2;oy=(1-(max(ys)-b)/k)/2
    return [[((x-a)/k+ox,(y-b)/k+oy) for x,y in rs(s)] for s in S]
def CN(c):
    f=f'{CND}/{c}.json'
    return [[(x,900-y) for x,y in m] for m in json.load(open(f))['medians']] if os.path.exists(f) else None
def JP(c):
    f=f'{JPD}/dist/main/{ord(c):05x}.svg'
    return [path(d) for d in re.findall(r'\sd="([^"]+)"',open(f).read())] if os.path.exists(f) else None

def same(A,B):
    if not A or not B or len(A)!=len(B): return False
    a,b=norm(A),norm(B);D=lambda s,t:sum(math.dist(p,q) for p,q in zip(s,t))/24
    swapped=any(min(range(len(b)),key=lambda j:D(a[i],b[j]))!=i and D(a[i],b[i])>.13 for i in range(len(a)))
    return not swapped and max(D(s,t) for s,t in zip(a,b))<=.25

def pack(S):
    # 점 하나가 세 자리씩 여섯 글자이고, 획 사이는 띄웁니다
    xs=[p[0] for s in S for p in s];ys=[p[1] for s in S for p in s]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2;k=min(1.15,920/max(max(xs)-min(xs),max(ys)-min(ys),1))
    f=lambda v,c:f'{max(0,min(999,round((v-c)*k+500))):03d}'
    return ' '.join(''.join(f(x,cx)+f(y,cy) for x,y in s) for s in S)

out,skip,g={},[],None
for l in open(f'{HERE}/list.txt'):
    l=l.strip()
    if '|' not in l: g=l;out[g]=[];continue
    c,name,mean,words,other=l.split('|')
    A=CN(c)
    if not same(A,JP(c)): skip.append(c);continue
    out[g].append([c,name,mean,words,other,pack(A)])
with open(f'{HERE}/../../public/js/hanja.js','w') as f:
    f.write("(window.BUILD ??= []).push('');\n/* 한자 쓰기. [한자, 뜻과 소리, 뜻, 그 뜻이 든 낱말(첫째가 답), 소리만 같은 낱말, 획]. tools/hanja/build.py가 만듭니다.\n   획의 모양은 Arphic Technology의 글꼴에서 온 것입니다 (Arphic Public License, licenses/ARPHICPL.TXT) */\nwindow.HANJA = {\n")
    for g,r in out.items(): f.write(f'  {g}: [\n'+''.join('    '+json.dumps(x,ensure_ascii=False)+',\n' for x in r)+'  ],\n')
    f.write('};\n')
print({g:len(r) for g,r in out.items()},'뺀 글자',''.join(skip))
