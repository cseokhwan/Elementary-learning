"""녹음하기: work/need.json에 적힌 말을 녹음하고, 귀 두 개가 바르게 알아들을 때까지 다시 합니다.
   python record.py            모두 녹음하고 public/sounds/d에 넣기
   python record.py 0 3        셋으로 나눈 첫 몫만 녹음 (다른 창에서 1 3, 2 3을 함께 돌립니다)
   python record.py pack       녹음한 것을 mp3로 만들어 넣기"""
import sys,subprocess,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
from ears import *
from sound import say_,Q
W=None
FIX=[('AI','에이아이'),('2번에','두 번에'),('27반이','스물일곱 반이'),('2반이','두 반이'),('6·25','육이오'),('3·1','삼일'),('2~3일','이삼일'),(' →',','),('4판','네 판'),('7년 동안','칠 년 동안'),('A는','에이는'),('A가','에이가'),('112예요','일일이예요'),('119는','일일구는'),('112','일일이'),('114','일일사'),('119','일일구'),('131','일삼일'),('30초','삼십 초'),('8월 15일','팔월 십오일'),('4절','사절'),('10월 9일','시월 구일'),('5월 5일','오월 오일'),('3월 1일','삼월 일일'),('6월 말','유월 말'),('7월','칠월'),('1인 가구','일인 가구'),('N극','엔극'),('S극','에스극'),(' → ',', '),('10분의 7','십분의 칠')]
SN=' 일이삼사오육칠팔구'
UN={'cm':'센티미터','mm':'밀리미터','km':'킬로미터','kg':'킬로그램','mL':'밀리리터','L':'리터','m':'미터','g':'그램'}
T1=dict(zip([10,20,30,40,50,60,70,80,90],'열 스물 서른 마흔 쉰 예순 일흔 여든 아흔'.split()))
def big(n):
    if n>9999: a,r=divmod(n,10000);return (big(a) if a>1 else '')+'만'+(' '+big(r) if r else '')
    if n>999: a,r=divmod(n,1000);return (SN[a] if a>1 else '')+'천'+(sino([str(r)]) if r else '')
    return sino([str(n)])
def nat(n):
    if n>99 or n<1: return big(n)
    a,b=n//10*10,n%10
    if n==20: return '스무'
    return (T1[a] if a else '')+(NA[str(b)] if b else '')
def nums(w):
    # 4학년부터 나오는 단위와 소수, 세는 말
    for a,b in [('cm²','제곱센티미터'),('cm³','세제곱센티미터'),('m²','제곱미터'),('m³','세제곱미터'),('°C','도'),('℃','도'),('°','도'),('%','퍼센트')]: w=re.sub(r'(\d|\.\d)'+a,lambda m:m[1]+' '+b,w).replace(a,b)
    w=re.sub(r'(\d+)\.(\d+)',lambda m:big(int(m[1]))+'점 '+''.join(SN[int(x)] if x!='0' else '영' for x in m[2]),w)
    w=re.sub(r'(\d+)(명|권|장|살|마리|그루|줄|가지|모둠)',lambda m:nat(int(m[1]))+' '+m[2],w)
    w=re.sub(r'(?<!제)(\d+)번(?=이|을|을 |은|부터|까지|씩|,| |$)',lambda m:nat(int(m[1]))+' 번',w)
    w=re.sub(r'(?<!\d)(\d)배',lambda m:nat(int(m[1]))+' 배',w)
    w=re.sub(r'(\d+)(?=도 |도예요|퍼센트|제곱|세제곱)',lambda m:big(int(m[1])),w)
    w=re.sub(r'(\d+)분의 (\d+)',lambda m:big(int(m[1]))+'분의 '+big(int(m[2])),w)
    # 분수의 수는 위에서 벌써 글자로 바뀌었으니, 남은 수에 붙은 세는 말은 하나, 둘로 읽습니다
    w=re.sub(r'(\d+)(송이|자루|병(?!원)|대(?!각|로|한)|상자|봉지|도막|조각|통(?!계)|컵|바퀴|팀|짝|걸음|다스|판(?!매)|과목|면(?!적))',lambda m:nat(int(m[1]))+' '+m[2],w)
    w=re.sub(r'(?<!\d)(\d)쪽(?!까지|짜리)',lambda m:nat(int(m[1]))+' 쪽',w)
    w=re.sub(r'(\d+)시간',lambda m:(big(int(m[1])) if int(m[1])>12 else nat(int(m[1])))+' 시간',w)
    w=re.sub(r'(\d+)시(?!작)',lambda m:nat(int(m[1]))+' 시',w)
    w=re.sub(r'(\d+)(개월|초|분|원|일|월|톤)',lambda m:{'6월':'유월','10월':'시월'}.get(m[0],big(int(m[1]))+(' ' if m[2] in('개월','초','분') else '')+m[2]),w)
    w=re.sub(r'(\d+)(cm|mm|km|kg|mL|L|m|g)(?![A-Za-z])',lambda m:big(int(m[1]))+' '+UN[m[2]],w)
    w=re.sub(r'(\d+)개씩',lambda m:nat(int(m[1]))+' 개씩',w)
    w=re.sub(r'(\d+)(개|묶음|칸)',lambda m:nat(int(m[1]))+' '+m[2],w)
    w=re.sub(r'(?<![A-Za-z])(cm|mm|km|kg|mL|L|m|g)(?![A-Za-z])',lambda m:UN[m[1]],w)
    return re.sub(r'\d+',lambda m:big(int(m[0])),w)
def read(w):
    for a,b in FIX: w=w.replace(a,b)
    if not re.match(r'^\d+권(?!으로)',w): w=nums(w)
    w=re.sub(r'^(\d+)권(?!으로)',lambda m:{10:'십'}.get(int(m[1]),SN[int(m[1])%10])+' 권',w)
    assert not re.search(r'[0-9A-Za-z]',w),w
    return re.sub('[‘’“”-]','',w)
def sino(m):
    n=int(m[0]); 
    if n>999: return m[0]
    if not n: return '영'
    h,r=divmod(n,100);a,b=divmod(r,10);return ((SN[h] if h>1 else '')+'백' if h else '')+((SN[a] if a>1 else '')+'십' if a else '')+(SN[b] if b else '')
NA=dict(zip('123456789',['한','두','세','네','다섯','여섯','일곱','여덟','아홉']))
def sim(h,n):
    h=re.sub(r'\d{5,}','',h)
    h=re.sub(r'\d,\d{3}',lambda m:m[0].replace(',',''),h);hh=nums(h)
    c=[hh,re.sub(r'\d+',sino,h),re.sub(r'\d',lambda m:NA.get(m[0],m[0]),h),re.sub(r'\d',lambda m:SN[int(m[0])] if m[0]!='0' else '영',h)]
    c=[x.replace('N','엔').replace('S','에스') for x in c]
    return max(Q(None,say_(x),say_(n*k)).ratio() for x in c for k in ((1,2) if len(n)<4 else (1,)))
def whis(x,sr,n):
    global W
    if W is None: W=s.OfflineRecognizer.from_whisper(encoder=D+'wt/turbo-encoder.int8.onnx',decoder=D+'wt/turbo-decoder.int8.onnx',tokens=D+'wt/turbo-tokens.txt',language='ko',num_threads=1)
    h=hear(W,np.concatenate([x,np.zeros(int(sr*.7),np.float32),x]) if len(n)<6 else x,sr);return h,max(sim(h,n),sim(h,n*2) if len(n)<6 else 0)
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/sounds/d/')
def record(J,part,of):
    t=tts();E=ears();os.makedirs(WORK+'wav',exist_ok=True)
    for k in sorted(J,key=lambda k:(len(J[k])<3,k))[part::of]:
        f=f'{WORK}wav/{k}.wav'
        if os.path.exists(f): continue
        w=J[k];v=read(w);n=re.sub('[^가-힣]','',v);b=(-1,)
        for j in range(8):
            txt=[v+'.',v,v+'!',v+'.'][j%4] if v[-1] not in '.?!' else v
            x,sr=make(t,txt,3,[.9,.85,.95,.8,.75,.88,.82,.78][j%8],[10,16][j//4%2]);h=[hear(r,x,sr) for r in E];q=sum(sim(a,n) for a in h)/2
            if q>b[0]: b=(q,h,x,sr)
            if q==1 or (len(n)>9 and q>=.95): break
        q,h,x,sr=b;ok=q==1 or (len(n)>9 and q>=.93)
        if not ok: a,p=whis(x,sr,n);h=h+[a];ok=p==1 and q>=.9
        sf.write(f,x,sr)
        print('좋아요' if ok else '들어 보세요',w,h,flush=True)
        with open(WORK+'record.log','a') as o: o.write(json.dumps(dict(k=k,w=w,ok=ok,q=round(q,3),heard=h),ensure_ascii=False)+'\n')
def pack(J):
    # 앞뒤 빈 곳을 자르고 크기를 맞춥니다. 숫자는 이어 붙여 읽으므로 더 바짝 자릅니다
    def one(k):
        tight=bool(re.fullmatch('[영공일이삼사오육칠팔구십백천]+',J[k]));lead,pre,tail=(.02,.03,.05) if tight else (.15,.12,.2)
        x,sr=sf.read(f'{WORK}wav/{k}.wav');n=int(sr*.01);e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]);on=np.where(e>e.max()*.012)[0]
        y=x[max(0,on[0]*n-int(sr*pre)):min(len(x),(on[-1]+1)*n+int(sr*tail))];v=e[e>e.max()*.1];y=y*min(.1/np.sqrt((v**2).mean()),.93/abs(y).max())
        t=f'{WORK}wav/_{k}.wav';sf.write(t,np.concatenate([np.zeros(int(sr*lead)),y]),sr)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',t,'-ac','1','-ar','44100','-b:a','64k',OUT+('../' if re.fullmatch(r'\d-\d+',k) else '')+k+'.mp3'],check=True);os.remove(t)
    K=[k for k in J if os.path.exists(f'{WORK}wav/{k}.wav')];list(ThreadPoolExecutor(3).map(one,K));print(f'{len(J)}개 가운데 {len(K)}개를 넣었어요')
if __name__=='__main__':
    J=json.load(open(WORK+'need.json'));a=sys.argv[1:]
    if a!=['pack']: record(J,*(map(int,a) if a else (0,1)))
    if len(a)<2: pack(J)
