# 수학 그림. 'clock 3 30', 'pie 2 5' 같은 표시말로 그립니다. 자리와 길이는 화면 점(픽셀)으로 셈해 칸 수, 눈금, 길이가 정확합니다
# 쓰기: python shape.py <나올 폴더> 480 16 'clock 3 30' 'pie 2 5' ...   나온 png는 긴 쪽 440 webp로 줄여 public/images/d/에 넣음
from diag import *
from diag import globe as _g
import bmesh
K=.02;rnd=round
PAL.update(IV=(252,248,238),SF=(152,196,240),GL=(206,210,214),SIL=(206,212,222),TEN=(232,170,128),FIF=(236,212,140),BIL=(188,214,240),BIO=(246,212,170),R2=(248,150,142),G2=(150,206,150),PK=(250,208,212))
C5_=['B','Y','G','R','PU'];HU=dict(r='R',b='B',y='Y',g='G',v='PU')
FACE=(0,-9,1.1);SLAB=(0,-8,2.1)
def slug(spec):
    # pic.js의 mathFile과 같아야 합니다
    h=5381
    for c in spec:h=((h*33)&0xffffffff)^ord(c)
    s='';
    while h:h,r=divmod(h,36);s='0123456789abcdefghijklmnopqrstuvwxyz'[r]+s
    return f"m-{spec.split(' ')[0]}-{s}"
class Pg:
    def __init__(s,w,h):s.w,s.h=w,h
    def __call__(s,x,y):return((x-s.w/2)*K,(s.h/2-y)*K)
    def t(s,x,y,t,size,m='N',d=-.17):
        X,Z=s(x,y);t=str(t)
        if '°' in t:t=t[:-1];tor(X+(len(t)*.29+.1)*size*K,d,Z+size*K*.3,size*K*.1,size*K*.032,m);X-=size*K*.06
        word(t,X,d,Z,size*K*.86,m)
    def q(s,x,y,r=13):X,Z=s(x,y);ask(X,-.12,Z,r*K)
    def tl(s,x,y,t,size,m='N',d=-.17):
        if t=='?':s.q(x,y,size*.62)
        else:s.t(x,y,t,size,m,d)
    def form(s,P,m='SF',rim='N',d=.75,r=.045):
        L=[s(*p) for p in P];poly(L,-.15+d/2,d,m,.03);ring([(x,-.13,z) for x,z in L],r,rim) if rim else None
    def ln(s,P,m='N',r=.05,y=0):tube([(s(*p)[0],y,s(*p)[1]) for p in P],r,m,False);[ball(s(*p)[0],y,s(*p)[1],r,m) for p in P]
    def dash(s,a,b,m='RR',r=.035,y=-.17,on=7,off=6):
        a,b=Vector(s(*a)),Vector(s(*b));L=(b-a).length;u=(b-a)/L;n=max(1,rnd((L/K+off)/(on+off)));st=L/(n-off/(on+off));p=st*on/(on+off)
        for i in range(n):q=a+u*st*i;e=q+u*p;tube([(q.x,y,q.y),(e.x,y,e.y)],r,m,False)
    def rect(s,x,y,w,h,m,d=.3,yy=0,bev=.04):X,Z=s(x+w/2,y+h/2);return box(X,yy,Z,w*K,d,h*K,m,bev)
    def board(s,m='IV',pad=8,y=.12):return box(0,y,0,(s.w+pad*2)*K,.16,(s.h+pad*2)*K,m,.07)
def ring(L,r,m):
    c=bpy.data.curves.new('r','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=4;s=c.splines.new('POLY');s.points.add(len(L)-1);s.use_cyclic_u=True
    for p,q in zip(s.points,L):p.co=(*q,1)
    o=bpy.data.objects.new('r',c);bpy.context.scene.collection.objects.link(o);c.materials.append(M(m))
    for q in L:
        if len(L)<12:ball(*q,r,m)
def many(L,m,bev=.02):
    # 같은 색 상자 여럿을 한 덩이로 (x,y,z,가로,깊이,세로)
    v=[];f=[]
    for x,y,z,a,b,c in L:
        i=len(v);v+=[(x+p*a/2,y+q*b/2,z+r*c/2) for p in(-1,1) for q in(-1,1) for r in(-1,1)];f+=[tuple(i+j for j in t) for t in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
    if not L:return
    e=bpy.data.meshes.new('m');e.from_pydata(v,[],f);o=bpy.data.objects.new('m',e);bpy.context.scene.collection.objects.link(o);b=bmesh.new();b.from_mesh(e);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(e);b.free();return fin(o,m,bev)
def pol(cx,cy,r,deg):return(cx+r*sn(math.radians(deg)),cy-r*cs(math.radians(deg)))
def ngon(cx,cy,r,n,turn=0):return[pol(cx,cy,r,turn+360/n*i) for i in range(n)]
def sect(g,cx,cy,r,a,b,m,d=.3,gap=2.2,y=0):
    # 부채꼴. 옆 조각과 고르게 틈을 둡니다
    n=max(3,int((b-a)/4));P=Polygon([(cx,cy)]+[pol(cx,cy,r,a+(b-a)*i/n) for i in range(n+1)]).buffer(-gap/2-3).buffer(3);poly([g(*p) for p in list(P.exterior.coords)[:-1]],y,d,m,.035)
def money(*all):
    I=[int(n) for x in all for n,k in[(x.split('*')+['1'])[:2]] for _ in range(int(k))];bi=[n for n in I if n>=1000];co=[n for n in I if n<1000];rows=[bi[i:i+3] for i in range(0,len(bi),3)];k=math.ceil(len(co)/2) if len(co)>5 else 5;rows+=[co[i:i+k] for i in range(0,len(co),k)]
    st=lambda r:124 if r[0]>=1000 else 82;w=max(len(r)*st(r) for r in rows)+12;g=Pg(w,len(rows)*82+8)
    for j,r in enumerate(rows):
        x0=(w-len(r)*st(r))/2+st(r)/2
        for i,n in enumerate(r):
            x,y=x0+i*st(r),45+j*82;X,Z=g(x,y)
            if n>=1000:a,b=('BIL','B') if n==1000 else('BIO','SO');box(X,0,Z,114*K,.12,60*K,a,.05);[box(X,-.05,Z+s*24*K,102*K,.06,.05,b,.02) for s in(-1,1)];[box(X+s*50*K,-.05,Z,.05,.06,48*K,b,.02) for s in(-1,1)];g.t(x,y,n,27,'N',-.08)
            else:R={10:29,50:32,100:36,500:39}[n]*K;m={10:'TEN',50:'FIF'}.get(n,'SIL');cyl(X,0,Z,R,.2,m,F,.04);tor(X,-.09,Z,R*.88,.035,m);g.t(x,y,n,24 if n>99 else 23,'N',-.115)
    return FACE
def clock(h,m):
    H,M_=int(h),int(m);g=Pg(240,240);cyl(0,.1,0,118*K,.34,'B',F,.09);cyl(0,-.04,0,106*K,.12,'W',F,.02)
    for i in range(60):
        a=i*6;x,y=pol(120,120,99.5 if i%5 else 97.5,a);X,Z=g(x,y);box(X,-.105,Z,(1.7 if i%5 else 3.4)*K,.02,(6 if i%5 else 10)*K,'N',0,(0,math.radians(a),0))
    for i in range(12):x,y=pol(120,120,79,(i+1)*30);g.t(x,y,i+1,25,'N',-.105)
    def hand(deg,r,w,c,y):
        a=math.radians(deg);u=Vector((sn(a),cs(a)));v=Vector((cs(a),-sn(a)));P=[u*-9*K+v*w*.7*K,u*-9*K-v*w*.7*K,u*(r-w)*K-v*w*K*.6,u*r*K,u*(r-w)*K+v*w*K*.6];poly([tuple(p) for p in P],y,.08,c,.02)
    hand((H%12)*30+M_/2,48,12,'N',-.17);hand(M_*6,70,7,'RR',-.27);cyl(0,-.3,0,8*K,.14,'GO',F,.04);return FACE
def shapes(*all):
    n=len(all);row=math.ceil(n/2) if n>6 else n;r=84 if n==1 else 36;s=r*2+16;g=Pg(row*s,math.ceil(n/row)*s);d=.7 if n==1 else .4
    for i,c in enumerate(all):
        x,y=(i%row)*s+s/2,(i//row)*s+s/2;X,Z=g(x,y)
        if c=='?':slot(g,x,y,33);continue
        m=HU[c[1]];b=.1 if n==1 else .07
        if c[0]=='q':box(X,0,Z,r*1.64*K,d,r*1.64*K,m,b)
        elif c[0]=='c':cyl(X,0,Z,r*.9*K,d,m,F,b)
        else:k,t,dy=dict(t=(3,0,.18),p=(5,0,.04),h=(6,30,0))[c[0]];P=Polygon(ngon(x,y+r*dy,r*1.06,k,t)).buffer(-r*.12).buffer(r*.12);poly([g(*p) for p in list(P.exterior.coords)[:-1]],0,d,m,b*.6)
    return(.55,-8,1.9)
def slot(g,x,y,r):X,Z=g(x,y);box(X,0,Z,r*2*K,.3,r*2*K,'PK',.1);ask(X,-.1,Z,r*.62*K)
def nums(*all):
    g=Pg(len(all)*92,92)
    for i,n in enumerate(all):
        x=i*92+46;X,Z=g(x,46)
        if n=='?':slot(g,x,46,39)
        else:box(X,.06,Z,80*K,.5,80*K,('B','Y','G','PU','O')[i%5],.12);box(X,-.19,Z,66*K,.08,66*K,'IV',.035);g.t(x,46,n,19 if len(n)>4 else 24 if len(n)>3 or '%' in n else 30 if len(n)>2 else 40,'N',-.235)
    return(.9,-8,1.6)
def solid(k):
    if k=='box':box(0,0,0,2.2,2.0,2.2,'B',.1)
    if k=='can':cyl(0,0,0,1.15,2.3,'Y',(0,0,0),.07)
    if k=='ball':ball(0,0,0,1.3,'R')
    return(3.2,-8,3.6)
def blocks(h,t,o):
    h,t,o=int(h),int(t),int(o);x=0;c=.24;B=[];T=[];O=[];q=c*.96
    for i in range(h):B+=[(x+k*c+c/2,0,(r-4.5)*c,q,q,q) for r in range(10) for k in range(10)];x+=10*c+.22
    for i in range(t):T+=[(x+c/2,0,(r-4.5)*c,q,q,q) for r in range(10)];x+=c+.17
    x+=.12
    for i in range(o):O.append((x+(i//5)*.42+.15,0,-4.35*c+(i%5)*.42,.3,.3,.3))
    many(B,'B',.03);many(T,'G',.03);many(O,'Y',.05);return(1.0,-8,1.6)
def bars(*all):
    g=Pg(320,len(all)*46+8);X,_=g(2,0);box(X-.06,0,0,.14,.7,(len(all)*46+16)*K,'BR',.04)
    for i,v in enumerate(all):w=int(v[1:])*30*K;_,Z=g(0,27+i*46);cyl(X+w/2,0,Z,.3,w,HU[v[0]],(0,PI/2,0),.08)
    return(.0,-9,1.6)
def ruler(a,b):
    a,b=float(a),float(b);X=lambda n:24+n*34;g=Pg(388,122);s,e=X(a),X(b);g.rect(4,56,380,62,'Y',.2,.1,.05);g.rect(9,60,370,54,'IV',.06,-.02,.02)
    for i in range(11):
        x,z=g(X(i),68);box(x,-.06,z,2.6*K,.02,16*K,'N',0);g.t(X(i),94,i,22,'N',-.06)
        if i<10:x,z=g(X(i)+17,65);box(x,-.06,z,1.6*K,.02,9*K,'N',0)
    _,z=g(0,28);r=13*K;R=(0,PI/2,0);sx,ex=g(s,0)[0],g(e,0)[0];tp=min(26*K,(ex-sx)*.42);er=min(.2,(ex-sx)*.18);body=ex-tp-sx-er;cyl(sx+er/2,-.05,z,r*.95,er,'P',R,.03);cyl(sx+er+body/2,-.05,z,r,body,'O',R,.0,None,1,6);c=cyl(ex-tp/2,-.05,z,r*.97,tp,'SA',R,.0,.0);cyl(ex-tp*.14,-.05,z,r*.27,tp*.28,'DK',R,.0,.0)
    for x in(s,e):g.dash((x,43),(x,60),'RR',.022,-.1,4,3)
    return(.0,-9,.9)
def pie(k,n):
    k,n=int(k),int(n);g=Pg(220,220);cyl(0,.2,0,112*K,.3,'N',F,.06)
    for i in range(n):sect(g,110,110,103,360/n*i,360/n*(i+1),'R' if i<k else 'IV',.34 if i<k else .24,3.4,-.08 if i<k else 0)
    return SLAB
def disc(g,cx,cy,r,m='IV',rim='N'):X,Z=g(cx,cy);cyl(X,.0,Z,r*K,.3,m,F,.05);cyl(X,.25,Z,(r+1)*K,.4,rim,F,.05);tor(X,-.1,Z,(r-1)*K,.05,rim)
def round_(k,label=''):
    g=Pg(220,220);disc(g,110,110,100)
    if k=='r':g.ln([(110,110),(209,110)],'RR',.05,-.17);g.tl(161,88,label,27,'N')
    if k=='d':g.ln([(11,110),(209,110)],'RR',.05,-.17);g.tl(110,84,label,27,'N')
    ball(0,-.17,0,.17 if k=='o' else .11,'RR' if k=='o' else 'N');return SLAB
globals()['round']=round_
def line(k):
    g=Pg(300,90);g.board(pad=0);a={'whole':-0,'half':50,'part':50}[k];b=250 if k=='part' else 300;x0,x1=g(a,0)[0],g(b,0)[0];tube([(x0,-.02,0),(x1,-.02,0)],.06,'N',False)
    [ball(g(x,0)[0],-.05,0,.17,'RR') for x in((50,250) if k=='part' else(50,) if k=='half' else())];return FACE
def corner(k):
    g=Pg(240,180)
    if k=='tri':g.form([(40,24),(40,156),(210,156)]);g.ln([(40,134),(62,134),(62,156)],'RR',.04,-.17)
    else:g.form([(24,30),(216,30),(216,150),(24,150)])
    return SLAB
def chart(*all):
    g=Pg(330,len(all)*44+8);g.board()
    for i,v in enumerate(all):
        a,n=v.split('=');y=26+i*44;g.t(48,y,a,25,'N',.03)
        for k in range(int(n)):X,Z=g(112+k*28,y);ball(X,-.08,Z,.23,('R','B','Y','G','PU')[i])
    return FACE
def angle(deg,label=''):
    d=float(deg);c=(150,150) if d>100 else(60,150);g=Pg(290,176);e=pol(*c,125,90-d);g.ln([e,c,(c[0]+125,c[1])],'N',.08);R=[pol(*c,38,90-d*i/20) for i in range(21)]
    if d==90:R=[(c[0]+26,c[1]),(c[0]+26,c[1]-26),(c[0],c[1]-26)]
    tube([(g(*p)[0],-.02,g(*p)[1]) for p in R],.05,'RR',False);poly([g(*c)]+[g(*p) for p in(R if d!=90 else R)],.02,.06,'PK',0)
    if label:m=pol(*c,72,90-d/2);g.tl(m[0]+4,m[1],label,26,'N')
    return SLAB
def tri(k,*L):
    P=dict(acute=[(130,24),(36,170),(240,170)],right=[(50,24),(50,170),(240,170)],wide=[(30,60),(262,170),(110,170)],iso=[(140,24),(70,170),(210,170)],even=[(140,18),(52,170),(228,170)])[k];g=Pg(280,192);g.form(P);c=[sum(p[i] for p in P)/3 for i in(0,1)]
    if k=='right' and not L:g.ln([(50,150),(70,150),(70,170)],'RR',.04,-.17)
    for i,t in enumerate(L):
        q=.6 if k=='wide' and i==2 else .42
        if t!='-':g.tl(*((190,154) if k=='wide' and i==1 else (P[i][0]+(c[0]-P[i][0])*q,P[i][1]+(c[1]-P[i][1])*q)),t,20 if k=='wide' else 22)
    return SLAB
def quad(k):Pg(280,180).form(dict(para=[(84,30),(252,30),(196,150),(28,150)],rhom=[(140,14),(236,90),(140,166),(44,90)],trap=[(92,30),(186,30),(250,150),(30,150)],rect=[(30,34),(250,34),(250,146),(30,146)],square=[(74,24),(206,24),(206,156),(74,156)])[k]);return SLAB
def area(k,a,b,c=''):
    # 적힌 길이의 비율대로 그립니다
    num=lambda t,d:float(re.match(r'[\d.]+',t)[0]) if t!='?' and '/' not in t else d
    A,B=num(a,0),num(b,0);C=num(c,0) if c else 0
    if not A or not B:A,B=19,12
    q=dict(rect=0,para=.35 if A>B else .22,tri=0,trap=0,rhom=0)[k];m=min((216 if k!='rhom' else 224)/(A+q*B),(124 if A>B or k=='rhom' else 150)/B);w,h=A*m,B*m;o=q*h;x0=150-(w+o)/2;y0=26;y1=y0+h;t=C*m
    d=dict(para=o,tri=w*.36,trap=(w-t)*.42).get(k,0)
    P=dict(rect=[(x0,y0),(x0+w,y0),(x0+w,y1),(x0,y1)],para=[(x0+o,y0),(x0+o+w,y0),(x0+w,y1),(x0,y1)],tri=[(x0+d,y0),(x0,y1),(x0+w,y1)],trap=[(x0+d,y0),(x0+d+t,y0),(x0+w,y1),(x0,y1)],rhom=[(150,y0),(150+w/2,y0+h/2),(150,y1),(150-w/2,y0+h/2)])[k];g=Pg(300,186);g.form(P)
    def tg(x,y,t):
        X,Z=g(x,y)
        if t=='?':ask(X,-.05,Z,.3)
        else:tag(t,X,-.03,Z,.36,'W','N',len(t)*.25+.3)
    if k=='rhom':g.dash(P[1],P[3]);g.dash(P[0],P[2]);tg(150+w/2+20+len(a)*6,y0+h/2,a);tg(150,y1+27,b);return SLAB
    if k=='rect':tg(x0-20-len(b)*6,y0+h/2,b)
    else:
        x=x0+d;f=.62;R=(P[1][0]+(P[2][0]-P[1][0])*f if k!='tri' else x+(x0+w-x)*f)-x;z=min(24,(R-22)/len(b)/.56);g.dash((x,y0),(x,y1));g.t(x+13+len(b)*z*.29,y0+h*f,b,z)
    tg(x0+w/2,y1+27,a)
    if c:tg(x0+d+t/2,y0-28,c)
    return SLAB
def box_(a,b,c):
    v=[float(re.match(r'[\d.]+',t)[0]) for t in(a,b,c)];k=3.0/max(v);x,y,z=[max(.7,t*k) for t in v]
    if '줄' in a:
        s=k;many([((i-(v[0]-1)/2)*s,(j-(v[1]-1)/2)*s,(q-(v[2]-1)/2)*s,s*.97,s*.97,s*.97) for i in range(int(v[0])) for j in range(int(v[1])) for q in range(int(v[2]))],'B',.05)
    else:box(0,0,0,x,y,z,'B',.05)
    def turn(p,old):
        from mathutils import Matrix
        R=Matrix.Translation(p)@Matrix.Rotation(math.atan2(3.4,8),4,'Z')@Matrix.Translation(-Vector(p));bpy.context.view_layer.update()
        for o in set(bpy.context.scene.objects)-old:o.matrix_world=R@o.matrix_world
    for t,p in((a,(-.1,-y/2-.12,-z/2-.5)),(b,(x/2+.62,-.05,-z/2-.2)),(c,(x/2+.72+y*.12,y/2,.1+z*.12))):old=set(bpy.context.scene.objects);tag(t,*p,.46,'W','N',len(t)*.31+.36);turn(p,old)
    return(3.4,-8,3.4)
globals()['cube_box']=globals()['box'];BOX=globals()['box']
def solidn(P,Q,m='B'):
    # 속이 비치는 각기둥과 각뿔: 면은 옅게, 모서리는 굵게
    n=len(P);v=P+Q;f=[list(range(n))]
    if len(Q)>1:f+=[list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]
    else:f+=[[i,(i+1)%n,n] for i in range(n)]
    e=bpy.data.meshes.new('s');e.from_pydata(v,[],f);o=bpy.data.objects.new('s',e);bpy.context.scene.collection.objects.link(o);b=bmesh.new();b.from_mesh(e);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(e);b.free();o.data.materials.append(M(m,.42));o.visible_shadow=False
    ring(P,.05,'N')
    if len(Q)>1:ring(Q,.05,'N')
    for i in range(n):q=Q[i] if len(Q)>1 else Q[0];tube([P[i],q],.05,'N',False)
    [BOX and ball(*q,.05,'N') for q in P+Q]
def _nring(n,r,z):return[(r*sn(2*PI*(i+(.3 if n==4 else .5))/n),r*cs(2*PI*(i+(.3 if n==4 else .5))/n),z) for i in range(n)]
def prism(n):n=int(n);solidn(_nring(n,1.4,-1.2),_nring(n,1.4,1.2));return(.6,-8,3.4)
def pyramid(n):n=int(n);solidn(_nring(n,1.5,-1.2),[(0,0,1.5)]);return(.6,-8,3.2)
def turned(k,*_):
    if k=='can':cyl(0,0,0,1.2,2.4,'B',(0,0,0),.05)
    if k=='cone':cyl(0,0,0,1.4,2.6,'B',(0,0,0),.05,.0)
    if k=='ball':ball(0,0,0,1.4,'B')
    return(.8,-8,2.8)
def plot(mx,step,all):
    I=[(a,float(v)) for a,v in(x.split('=') for x in all)];mx,step=float(mx),float(step);w=60+len(I)*66;g=Pg(w,218);g.board(pad=6);Y=lambda v:186-v/mx*160;v=0
    while v<=mx+1e-9:X,Z=g((46+w-6)/2,Y(v));BOX(X,.03,Z,(w-52)*K,.03,(3 if not v else 1.6)*K,'N' if not v else 'GL',0);g.t(24,Y(v),int(v),18,'N',.03);v+=step
    [g.t(82+i*66,205,n,20 if len(n)<4 else 18,'N',.03) for i,(n,_) in enumerate(I)];return g,[(82+i*66,Y(v)) for i,(_,v) in enumerate(I)]
def stick(mx,step,*all):
    g,P=plot(mx,step,all)
    for i,(x,y) in enumerate(P):g.rect(x-16,y,32,186-y,('B','Y','G','R','PU')[i%5],.22,-.08,.03)
    return(0,-9,.6)
def bend(mx,step,*all):g,P=plot(mx,step,all);g.ln(P,'B',.055,-.03);[ball(g(*p)[0],-.05,g(*p)[1],.14,'RR') for p in P];return(0,-9,.6)
def band(*all):
    g=Pg(376,96);x=8
    for i,v in enumerate(all):a,n=v.split('=');w=float(n)*3.6;g.rect(x+.8,12,w-1.6,72,C5_[i],.4,0,.05);z=15 if w<46 else 21;g.t(x+w/2,35,a,z if len(a)*z*.9<w else w/len(a)/.95,'N',-.21);g.t(x+w/2,62,n+'%',z,'N',-.21);x+=w
    return FACE
def round100(*all):
    g=Pg(240,240);d=0
    for i,v in enumerate(all):a,n=v.split('=');t=float(n)*3.6;sect(g,120,120,112,d,d+t,C5_[i],.4,2.4);x,y=pol(120,120,74 if t>60 else 82,d+t/2);d+=t;z=20 if t>60 else 16;g.t(x,y-11,a,z if len(a)<4 else 17,'N',-.21);g.t(x,y+11,n+'%',z,'N',-.21)
    return SLAB
SH=dict(flag=[(1,0),(3,1),(1,2),(1,4),(0,4),(0,0)],boot=[(1,0),(2,0),(2,3),(4,3),(4,4),(1,4)],step=[(0,1),(2,1),(2,0),(3,0),(3,3),(0,3)],fin=[(0,0),(3,3),(3,4),(0,4)])
GO=dict(o=lambda x,y:(x,y),h=lambda x,y:(4-x,y),v=lambda x,y:(x,4-y),r=lambda x,y:(4-y,x),u=lambda x,y:(4-x,4-y),l=lambda x,y:(y,4-x))
def grid(g,x,y,w,h,s,r=1.2,yy=-.03):[g.rect(x+i*s-r/2,y,r,h*s,'GL',.03,yy,0) for i in range(w+1)];[g.rect(x,y+i*s-r/2,w*s,r,'GL',.03,yy,0) for i in range(h+1)]
def tile(g,sh,m,cx,cy,name,col='B'):
    s=21;g.rect(cx-46,cy-46,92,92,'IV',.12,.05,.05);grid(g,cx-42,cy-42,4,4,s);L=[(cx+(x-2)*s,cy+(y-2)*s) for x,y in(GO[m](*q) for q in SH[sh])];poly([g(*p) for p in L],-.12,.2,col,.02);X,Z=g(cx,cy+61);tag(name,X,.0,Z,.28,'N','W',len(name)*.3+.25)
def moves(sh,*all):
    g=Pg(320,256);tile(g,sh,'o',160,50,'처음','Y');[tile(g,sh,m,56+i*104,182,'가나다'[i]) for i,m in enumerate(all)];return FACE
def moved(sh,m):g=Pg(300,146);tile(g,sh,'o',62,62,'처음','Y');a,b=g(122,62),g(180,62);rayy((a[0],0,a[1]),(b[0],0,b[1]),.07,'RR');tile(g,sh,m,236,62,'나중');return FACE
def slide(dr,n):
    w,h=11,6;x0,y0=(1,2) if dr=='r' else(4,0);n=int(n);g=Pg(w*26+20,h*26+20);g.board(pad=-2,y=.08);grid(g,10,10,w,h,26,1.4,0);x1,y1=(x0+n,y0) if dr=='r' else(x0,y0+n)
    X,Z=g(10+(x0+1)*26,10+(y0+1)*26);BOX(X,-.12,Z,52*K,.22,52*K,'B',.03);g.t(10+(x0+1)*26,10+(y0+1)*26,'처음',20,'W',-.25)
    q=[(10+(x1+i)*26,10+(y1+j)*26) for i,j in((0,0),(2,0),(2,2),(0,2))];[g.dash(q[i],q[(i+1)%4],'RR',.04,-.06) for i in range(4)];g.t(10+(x1+1)*26,10+(y1+1)*26,'나중',20,'N',-.02);return FACE
def same(n,label):
    n=int(n);P=ngon(130,122 if n==3 else 104,96 if n==3 else 88,n,0 if n%2 else 180/n);g=Pg(260,220);g.form(P);lo=sorted(P,key=lambda p:-p[1])[:2];X,Z=g((lo[0][0]+lo[1][0])/2,lo[0][1]+25)
    ask(X,-.05,Z,.3) if label=='?' else tag(label,X,-.03,Z,.36,'W','N',len(label)*.26+.32);return SLAB
def parts(*all):
    g=Pg(316,len(all)*62+6)
    for j,v in enumerate(all):
        k,n=map(int,v.split('/'));X,Z=g(158,30+j*62);BOX(X,.12,Z,308*K,.2,52*K,'N',.05)
        for m,R in(('B',range(k)),('IV',range(k,n))):many([(g(8+(i+.5)*300/n,0)[0],-.06,Z,(300/n-2.6)*K,.3 if m=='B' else .2,42*K) for i in R],m,.03)
    return FACE
def span(a,b,st,k,n):
    a,b,s,v=map(float,(a,b,st,n));X=lambda t:26+(t-a)/(b-a)*308;g=Pg(360,104);g.board(pad=2);x0,z0=g(12,56);x1,_=g(348,56);tube([(x0,0,z0),(x1,0,z0)],.045,'N',False);i=0
    while a+i*s<=b+1e-9:
        t=a+i*s;x,z=g(X(t),56);BOX(x,0,z,2.6*K,.08,16*K,'N',.0)
        if (b-a)/s<8 or i==0 or t>b-s/2 or abs(t-v)<s/9:g.t(X(t),84,f'{t:.10g}',19,'N',.03)
        i+=1
    if k!='at':e=344 if k[0]=='g' else 16;g.ln([(X(v),56),(X(v),26)],'RR',.05,-.05);p,q=g(X(v),26),g(e,26);rayy((p[0],-.05,p[1]),(q[0],-.05,q[1]),.05,'RR')
    x,z=g(X(v),56);ball(x,-.08,z,.17,'RR') if k not in('gt','lt') else(cyl(x,-.08,z,.17,.1,'RR',F,.02),cyl(x,-.12,z,.105,.1,'IV',F,.02));return FACE
def bag(*all):
    B=[dict(k='BL',w='W',r='R',b='B')[c] for x in all for c,n in[x.split('*')] for _ in range(int(n))];g=Pg(240,200);P=Polygon([(120+98*cs(a)*(1 if sn(a)>0 else 1-.42*sn(a)**2),min(188,126+74*sn(a))) for a in[PI*i/40 for i in range(80)]]).buffer(-6).buffer(6);L=list(P.exterior.coords)[:-1];poly([g(*p) for p in L],.15,.5,'SF',.12)
    X,Z=g(120,50);ball(X,.12,Z,.62,'SF',(1.7,.5,.32));poly([g(*p) for p in list(Polygon([(70,46),(56,16),(82,26),(104,14),(120,25),(136,14),(158,26),(184,16),(170,46)]).buffer(5).buffer(-10).buffer(8).exterior.coords)[:-1]],.12,.35,'SF',.08);tube([g(62,50)[:1]+(-.2,)+g(62,50)[1:],(X,-.32,Z-.06),g(178,50)[:1]+(-.2,)+g(178,50)[1:]],.07,'RR')
    for i,c in enumerate(B):x,z=g(78+(i%3)*42+(21 if i>2 and len(B)-i//3*3==2 else 0),156-(i//3)*40);ball(x,-.22,z,.36,c)
    return(.5,-9,1.4)
def tens(n):
    n=int(n);g=Pg(236,236);BOX(0,.12,0,4.6,.2,4.6,'N',.06);P=[(*g(19+(i%10)*22,19+(i//10)*22),i) for i in range(100)]
    many([(x,-.05,z,20*K,.28,20*K) for x,z,i in P if i<n],'B',.03);many([(x,-.02,z,20*K,.18,20*K) for x,z,i in P if i>=n],'IV',.03);return FACE
def cross(k):
    g=Pg(280,180)
    if k=='right':g.ln([(20,130),(260,130)],'N',.08);g.ln([(120,14),(120,172)],'N',.08);g.ln([(120,106),(144,106),(144,130)],'RR',.05,-.02)
    else:g.ln([(20,56),(260,56)],'N',.08);g.ln([(20,124),(260,124)],'N',.08)
    return SLAB
def diag():g=Pg(280,180);g.form([(70,26),(232,40),(250,152),(34,140)]);g.ln([(70,26),(250,152)],'RR',.055,-.17);return SLAB
def halfdisc():
    g=Pg(240,220);g.form([pol(120,110,80,180*i/30) for i in range(31)]);ring([(g(*p)[0],-.13,g(*p)[1]) for p in[pol(120,110,80,180*i/30) for i in range(31)]],.05,'N');g.dash((120,2),(120,218),'RR',.045,-.2);P=[(120+44*cs(a),206+13*sn(a)) for a in[PI*(1.05-i*1.0/16) for i in range(17)]];a=[(g(*p)[0],-.35,g(*p)[1]) for p in P];tube(a,.05,'O');d=Vector((.3,0,1)).normalized();o=cyl(a[-1][0],-.35,a[-1][2]+.05,.15,.28,'O',(0,0,0),.0,.0);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return SLAB
def coin():
    g=Pg(300,150)
    for t,x in(('그림 면',78),('숫자 면',222)):X,Z=g(x,75);cyl(X,0,Z,64*K,.26,'GO',F,.05);tor(X,-.12,Z,56*K,.045,'GO');g.t(x,75,t,24,'N',-.145)
    return(.7,-8,1.5)
def twins(k=''):
    g=Pg(330,180)
    for x,n,m in((0,'가','SF'),(164,'나','YL3')):
        P=[(24+x,24),(24+x,150),(140+x,150)] if k else[(60+x,20),(20+x,140),(146+x,140)];g.form(P,m);g.t((56 if k else 74)+x,120 if k else 108,n,30)
    return SLAB
PAL['YL3']=(252,228,160)
def letters(*all):
    S=96;Lw=[max(S,len(t)*46+34) for t in all];x=-sum(Lw)*K/2
    for i,(t,w) in enumerate(zip(all,Lw)):
        c=bpy.data.curves.new('t','FONT');c.font=bpy.data.fonts.load(str(FONT),check_existing=True);c.body=t;c.size=1.75;c.extrude=.16;c.bevel_depth=.035;c.bevel_resolution=3;c.align_x='CENTER';c.align_y='CENTER';c.materials.append(M(('B','O','G','PU')[i%4]));o=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(o);put(o,(x+w*K/2,0,0),0);x+=w*K;bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.convert(target='MESH')
    return(1.0,-8,1.5)
def meter():
    g=Pg(250,214);g.rect(50,14,160,160,'SF',.2,.06,.03);grid(g,50,14,10,10,16,1.6,-.045);L=[(50,14),(210,14),(210,174),(50,174)];ring([(g(*p)[0],-.04,g(*p)[1]) for p in L],.05,'N')
    for t,x,y in(('100cm',130,200),('1m',18,94)):X,Z=g(x,y);tag(t,X,-.03,Z,.34,'W','N',len(t)*.23+.32)
    return SLAB
def net():
    g=Pg(244,190);[(g.rect(15+i*54,15+j*54,52,52,'SF' if (i,j)!=(9,9) else 'Y',.18,0,.04)) for i,j in((1,0),(0,1),(1,1),(2,1),(3,1),(1,2))];[ring([(g(14+(i+a)*54,14+(j+b)*54)[0],-.06,g(14+(i+a)*54,14+(j+b)*54)[1]) for a,b in((0,0),(1,0),(1,1),(0,1))],.035,'N') for i,j in((1,0),(0,1),(1,1),(2,1),(3,1),(1,2))];return SLAB
def cubes(*all):
    s=.95;n=len(all);[BOX((i-(n-1)/2)*s,0,k*s,s*.98,s*.98,s*.98,('B','Y','G','R')[i%4],.06) for i,h in enumerate(map(int,all)) for k in range(h)];return(2.4,-8,2.8)
globals()['box']=BOX
RUN={'box':box_,'round':round_}
def draw(spec):k,*a=spec.split(' ');kit.LENS=170 if k in('box','cubes') else 70 if k in('solid','box','prism','pyramid','turned','cubes','letters','bag','money','coin','nums','blocks') else 300;return(RUN.get(k) or globals()[k])(*a)
CLEAR=('prism','pyramid')
if __name__=='__main__':
    import sys
    out,size,smp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);Path(out).mkdir(exist_ok=True)
    for q in sys.argv[4:]:
        if Path(f'{out}/{slug(q)}.png').exists():continue
        try:kit.render(lambda:draw(q),f'{out}/{slug(q)}.png',size,smp*4 if q.split(' ')[0] in CLEAR else smp);print('OK',q,flush=True)
        except Exception as e:import traceback;print('ERR',q,repr(e),traceback.format_exc().splitlines()[-2:],flush=True)
