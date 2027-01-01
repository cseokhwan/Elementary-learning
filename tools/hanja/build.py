#!/usr/bin/env python3
"""한자 쓰기 자료 만들기: list.txt를 읽어 public/js/hanja.js를 씁니다.
   python3 tools/hanja/build.py <hanzi-writer-data 폴더> <@madcat/kanjivg 폴더>   (둘 다 npm pack으로 받아 풉니다)
두 자료의 획수와 획순이 똑같은 글자만 순서를 가르칩니다. 다른 글자는 순서 없이 씁니다.
list.txt는 전국한자능력검정시험(한국어문회) 8급부터 4급까지 1,000자입니다 (4.5는 준4급).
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

# 점 하나를 세 글자로 적습니다: (x*850+y)를 90진법으로
ABC=''.join(chr(i) for i in range(35,127) if chr(i) not in '\\<')
def thin(p,tol=3.5):
    # 곧은 부분의 점을 덜어 파일을 줄입니다
    if len(p)<3: return p
    (a,b),(c,d)=p[0],p[-1];L=math.dist(p[0],p[-1]) or 1
    far=[abs((d-b)*x-(c-a)*y+c*b-d*a)/L if L>1 else math.dist((x,y),p[0]) for x,y in p[1:-1]];m=max(far)
    if m<=tol: return [p[0],p[-1]]
    i=far.index(m)+1;return thin(p[:i+1],tol)[:-1]+thin(p[i:],tol)
def pack(S):
    xs=[p[0] for s in S for p in s];ys=[p[1] for s in S for p in s]
    cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2;k=min(1.15,920/max(max(xs)-min(xs),max(ys)-min(ys),1))
    f=lambda v,c:max(0,min(849,round(((v-c)*k+500)*.849)))
    def one(x,y): v=f(x,cx)*850+f(y,cy);return ABC[v//8100]+ABC[v//90%90]+ABC[v%90]
    return ' '.join(''.join(one(x,y) for x,y in thin(s)) for s in S)

def box(S,x0,y0,x1,y1):
    xs=[p[0] for s in S for p in s];ys=[p[1] for s in S for p in s];a,c=min(xs),min(ys);w,h=(max(xs)-a) or 1,(max(ys)-c) or 1
    return [[(x0+(x-a)/w*(x1-x0),y0+(y-c)/h*(y1-y0)) for x,y in s] for s in S]
# 우리나라 모양이 두 자료에 없는 글자는 부분을 모아 만듭니다
MADE={'敎':lambda:box(CN('爻'),60,70,470,420)+box(CN('子'),50,460,490,850)+CN('教')[-4:],
 '淸':lambda:CN('清')[:3]+box(CN('靑'),340,70,880,860),
 '硏':lambda:CN('研')[:5]+box(CN('干'),440,170,680,840)+box(CN('干'),640,170,910,840),
 '鄕':lambda:CN('鄉')}
def shape(c):
    # kanjivg는 109칸이므로 크기를 맞춥니다
    return CN(c) or (MADE[c]() if c in MADE else [[(x*9,y*9) for x,y in s] for s in JP(c)])

out,free,g={},{},None
for l in open(f'{HERE}/list.txt'):
    l=l.strip()
    if '|' not in l: g=l;out[g]=[];free[g]='';continue
    c,name,mean,words,other=l.split('|')
    A=shape(c)
    # 두 자료의 획순이 다르면 앞에 !를 붙입니다: 순서를 보여 주지 않고 쓰고 싶은 획부터 쓰게 합니다
    own=not same(CN(c),JP(c))
    if own: free[g]+=c
    out[g].append([c,name,mean,words,other,('!' if own else '')+pack(A)])
with open(f'{HERE}/../../public/js/hanja.js','w') as f:
    f.write("(window.BUILD ??= []).push('');\n/* 한자 쓰기. 급수마다 [한자, 뜻과 소리, 뜻, 그 뜻이 든 낱말(첫째가 답), 보기 낱말, 획]. tools/hanja/build.py가 만듭니다.\n   획의 모양은 Arphic Technology의 글꼴에서 온 것입니다 (Arphic Public License, licenses/ARPHICPL.TXT) */\nwindow.HANJA = {\n")
    for g,r in out.items(): f.write(f"  '{g}': [\n"+''.join('    '+json.dumps(x,ensure_ascii=False)+',\n' for x in r)+'  ],\n')
    f.write('};\n')
for g,r in out.items(): print(g,len(r),'순서 없음',len(free[g]),free[g])
