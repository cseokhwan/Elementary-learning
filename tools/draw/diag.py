# 지도와 실험 그림. 이름이 아니라 'korea 127 37.5' 같은 표시말로 그립니다
# 준비: pip install bpy shapely pillow fonttools brotli
# 쓰기: python diag.py <나올 폴더> 560 20 'korea 127 37.5' 'moon 15' ...  유리가 있는 그림은 72로
# 나온 png는 가장자리를 잘라 긴 쪽 480 webp로 줄여 public/images/d/에 넣음. 파일 이름은 slug()와 pic.js의 SLUG가 같아야 함
import json,re,tempfile
from pathlib import Path
from line import *
from line import _train
import builtins;globals().update({k:getattr(builtins,k) for k in builtins.dir(builtins) if k[0]!='_'})
import bpy,math,random,kit
from kit import M,fin,PAL
from mathutils import Vector,Matrix
from shapely.geometry import Polygon,MultiPolygon,box as sbox
from shapely.ops import unary_union
HERE=Path(__file__).parent;DATA=json.loads((HERE/'land.json').read_text());FONT=Path(tempfile.gettempdir())/'nsr.ttf'
if not FONT.exists():
    from fontTools.ttLib import TTFont
    f=TTFont(HERE.parents[1]/'public/fonts/NanumSquareRound-Bold.woff2');f.flavor=None;f.save(FONT)
PAL.update(SP=(38,50,84),SE=(150,206,240),SB=(108,176,226),LA=(150,208,134),BE=(246,226,176),RR=(226,76,72),HI=(118,176,110),MT=(150,132,112),CM=(250,232,176),PE=(252,216,192),SO=(196,142,88),S1=(222,178,118),S3=(170,112,80),S4=(238,212,158),S5=(206,176,140))
F=(PI/2,0,0)
cs,sn=math.cos,math.sin
def put(o,loc,t):
    # t만큼 뒤로 눕힌 판. t=0이면 앞을 봅니다
    o.rotation_euler=(PI/2-t,0,0);o.location=loc;return o
def word(s,x,y,z,h=.3,m='N',t=0,d=.05):
    if m=='N':d=.012
    c=bpy.data.curves.new('t','FONT');c.font=bpy.data.fonts.load(str(FONT),check_existing=True);c.body=str(s);c.size=h*1.25;c.extrude=d/2;c.bevel_depth=.002 if m=='N' else .008;c.align_x='CENTER';c.align_y='CENTER';c.materials.append(M(m));o=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(o);return put(o,(x,y,z),t)
def ask(x,y,z,r=.3,t=0):
    n=Vector((0,-cs(t),sn(t)));p=Vector((x,y,z))
    for k,q,m,d in((0,r*1.18,'W',.16),(.07,r,'RR',.12)):put(cyl(0,0,0,q,d,m,(0,0,0),.04),p+n*k,t)
    word('?',*(p+n*.15),r*1.25,'W',t)
def tag(s,x,y,z,h=.28,m='W',c='N',w=None,t=0):
    w=w or len(s)*h*1.05+h*.8;o=box(0,0,0,w,h*1.75,.12,m,.06);put(o,(x,y,z),t);n=Vector((0,-cs(t),sn(t)));word(s,*(Vector((x,y,z))+n*.08),h,c,t)
def pin(x,y,z,m='RR',s=1,t=.75):
    # 지도에 꽂는 물음표 핀
    n=Vector((0,-cs(t)*.0,1));h=.62*s;cyl(x,y,z+h/2,.012*s,h,m,(0,0,0),.0,.09*s);cyl(x,y,z+.02,.1*s,.02,'W',(0,0,0),.005);ask(x,y,z+h+.2*s,.27*s,t)
def ptr(x,y,z,tx,ty,tz,r=.28,m='RR'):
    tube([(x,y+.05,z),(tx,ty,tz)],.035,m,False);ball(tx,ty,tz,.075,m);ask(x,y,z,r)
def panel(w,h,m='SP',y=.25,z=0):return box(0,y,z,w,.2,h,m,.09)
def dots(w,h,n=26,y=.13,z=0,seed=4):
    r=random.Random(seed);[ball(r.uniform(-w/2+.15,w/2-.15),y,z+r.uniform(-h/2+.15,h/2-.15),r.choice((.018,.025,.032)),'W') for _ in range(n)]
# ---- 땅 모양
def shp(d):
    P=[]
    for q in re.findall(r'M([^MZ]+)Z?',d):
        p=[tuple(map(float,a.split())) for a in q.strip().split('L') if a.strip()]
        if len(p)>2:
            g=Polygon(p).buffer(0)
            if not g.is_empty:P.append(g)
    return unary_union(P)
def polys(g):return [g] if g.geom_type=='Polygon' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
def soft(g,r):return g.buffer(r).buffer(-2*r).buffer(r)
def slab(g,T,z,d,m,bev=.03):
    # 평면 땅을 두께 있는 판으로. 모서리는 층을 조금씩 줄여 둥글립니다
    import shapely
    u=abs(T(1,0)[0]-T(0,0)[0]);lo=z-d/2;H=[(0,lo,z+d/2-bev)]+[(bev*(1-cs(a)),z+d/2-bev,z+d/2-bev+bev*sn(a)) for a in(.5,.95,1.3,PI/2)]
    v=[];f=[]
    for off,a,b in H:
        q=g.buffer(-off/u) if off else g
        for p in polys(q):
            p=p.simplify(.05)
            for t in shapely.constrained_delaunay_triangles(p).geoms:
                n=len(v);v+=[(*T(*c),b) for c in list(t.exterior.coords)[:3]];f.append((n,n+1,n+2))
            for ring in [p.exterior,*p.interiors]:
                c=[T(*e) for e in ring.coords]
                for e,w in zip(c,c[1:]):n=len(v);v+=[(*e,a),(*w,a),(*w,b),(*e,b)];f.append((n,n+1,n+2,n+3))
    e=bpy.data.meshes.new('s');e.from_pydata(v,[],f);o=bpy.data.objects.new('s',e);bpy.context.scene.collection.objects.link(o)
    import bmesh;bm=bmesh.new();bm.from_mesh(e);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
    for k in bm.faces:
        if abs(k.normal.z)>.5 and k.normal.z<0:k.normal_flip()
    bm.to_mesh(e);bm.free();o.data.materials.append(M(m));return o
def hill(x,y,z,s,m='HI',snow=False):
    lathe([(s*1.0,0),(s*.72,s*.32),(s*.4,s*.8),(s*.16,s*1.12),(0,s*1.2)],m,x,y,z)
    if snow:lathe([(s*.37,s*.86),(s*.16,s*1.14),(0,s*1.23)],'W',x,y,z+.004)
def waves(L,z,s=1):[tube([(x-.16*s,y,z),(x-.08*s,y+.05*s,z),(x,y,z),(x+.08*s,y+.05*s,z),(x+.16*s,y,z)],.016*s,'W') for x,y in L]
KP=lambda lon,lat:((lon-124)*28+14,(43.2-lat)*35+6)
RIVER=dict(han=[(126.6,37.75),(127,37.53),(127.3,37.52),(127.6,37.25),(128,37.1),(128.5,37.2),(128.8,37.35)],nak=[(128.95,35.1),(128.5,35.4),(128.4,35.8),(128.3,36.2),(128.25,36.5),(128.7,36.6),(129,37)])
RANGE=[(128.1,41.9),(127.4,40.6),(127.1,39.6),(127.8,38.9),(128.4,38.1),(128.9,37.2),(128.6,36.7),(127.9,36.2),(127.6,35.4)]
def korea(k=None,lat=None):
    la=float(lat) if lat else None;south=k in RIVER or (la is not None and la<38.4);K=1/42 if south else 1/62
    y0,y1=(158,372) if south else (0,372);cy=(y0+y1)/2;T=lambda x,y:((x-120)*K,(cy-y)*K);Q=lambda lo,l:T(*KP(lo,l))
    g=soft(shp(DATA['korea']),1.0)
    if south:g=g.intersection(sbox(-9,y0,260,y1+9))
    w,h=240*K,(y1-y0)*K;box(0,0,-.16,w+.16,h+(.0 if south else .16),.32,'SB',.1);box(0,0,-.02,w-.04,h-(.0 if south else .04),.12,'SE',.04)
    slab(g.buffer(2.6).intersection(sbox(-9,y0,260,y1+9)),T,.05,.08,'BE',.02);slab(g,T,.13,.16,'LA',.035)
    for lo,l,r in((131.87,37.24,.05),(130.87,37.5,.085)):x,y=Q(lo,l);ball(x,y,.05,r*(1.5 if south else 1),'DG',(1,1,.9))
    px=Q(float(k),la) if la is not None else None
    M_=[(127.5,41.2,.3),(127.0,40.7,.26),(126.6,40.9,.2),(128.3,41.0,.3),(127.7,40.4,.24),(128.6,41.5,.26),(129.1,41.6,.22),(127.0,40.0,.2),(126.8,39.4,.17),(127.4,39.2,.16),(128.0,38.5,.2),(128.35,38.0,.24),(128.6,37.6,.25),(128.85,37.15,.24),(128.9,36.7,.19),(128.2,36.8,.18),(127.95,36.3,.18),(127.7,35.75,.2),(127.65,35.35,.22),(127.2,35.3,.12),(127.9,37.6,.14),(129.0,35.55,.14),(126.55,33.38,.13)]
    for lo,l,s in M_:
        x,y=Q(lo,l);s=s*(1.05 if south else .72)*(.62 if lo==126.55 else 1)
        if y>h/2-s*.9 or (px and math.hypot(px[0]-x,px[1]-y)<s*1.0+.1):continue
        hill(x,y,.2,s,'HI' if s<.2 else 'DG')
    ws=[(124.6,37.4),(124.7,35.6),(125.4,34.0),(129.9,36.2),(130.6,35.0),(128.9,33.7),(130.0,38.1),(131.5,36.0)]+([] if south else [(130.6,39.8),(124.9,38.4),(131.2,41.0)])
    waves([q for q in(Q(*a) for a in ws) if abs(q[1])<h/2-.15 and not(px and math.hypot(px[0]-q[0],px[1]-q[1])<.45)],.05,1.1 if south else .8)
    if px:
        z=.05 if not any(p.contains(__import__('shapely').geometry.Point(*KP(float(k),la))) for p in polys(g)) else .21
        pin(px[0],px[1],z,s=1.25 if south else 1.25)
    if k in RIVER:
        P=[Q(*a) for a in RIVER[k]];tube([(x,y,.215) for x,y in P],.065,'B');x,y=P[3];pin(x,y,.24,s=1.15)
    if k=='front':
        P=[T(*map(float,a.split())) for a in DATA['front'][1:].split('L')];L=[a for a,b in zip(P,P[1:]) if 1]
        tot=[(P[i],P[i+1]) for i in range(len(P)-1)];d=0
        for a,b in tot:
            l=math.hypot(b[0]-a[0],b[1]-a[1]);n=max(1,round(l/.09))
            for i in range(n):
                t=(i+.5)/n;ball(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.25,.05,'RR')
        pin(*Q(129.3,38.75),.05,s=1.1)
    if k=='sea':[pin(*Q(*a),.05,s=1.1) for a in((130.4,38.9),(124.75,36.2),(127.9,33.75))]
    if k=='range':
        P=[Q(*a) for a in RANGE];tube([(x,y,.45) for x,y in P],.05,'RR');pin(*Q(*RANGE[4]),.47,s=1.1)
    return(0,-5.4,8.2)
WP=lambda lo,l:((float(lo)+180)*1.2,(84-float(l))*1.25)
def near_(v):
    # 작은 나라는 둘레만 크게 보여 주고, 물음표는 바다에 둡니다
    lo,hi,la,lb,q,t={'이탈리아':(-3,31,33,50,(4.6,38.3),(11.3,43.6)),'인도':(44,124,-8,42,(63,8),(77,19)),'뉴질랜드':(106,180,-52,-4,(158,-40),(170.5,-43.6)),'칠레':(-122,-22,-58,6,(-93,-30),(-70.5,-27))}[v]
    x0,y0=WP(lo,lb);x1,y1=WP(hi,la);w,h=x1-x0,y1-y0;K=min(6.0/w,4.2/h);T=lambda x,y:((x-(x0+x1)/2)*K,((y0+y1)/2-y)*K);B=sbox(x0+w*.012,y0+h*.018,x1-w*.012,y1-h*.018)
    g=soft(shp(DATA['land']),.2).intersection(B);n=soft(shp(DATA['nation'][v]),.12);box(0,0,-.16,w*K+.2,h*K+.2,.32,'SB',.1);box(0,0,-.02,w*K,h*K,.12,'SE',.04)
    slab(g.buffer(.09/K*1.0).intersection(sbox(x0+.3,y0+.3,x1-.3,y1-.3)),T,.05,.07,'BE',.012);slab(g,T,.115,.13,'LA',.022);slab(n.intersection(B),T,.14,.22,'RR',.03)
    a,b=T(*WP(*q)),T(*WP(*t));tube([(*a,.55),(*b,.36)],.04,'N',False);ball(*b,.36,.07,'N');ask(*a,.62,.36,.72);return(0,-5,8)
def world(k=None,v=None):
    if k=='c' and v!='러시아':return near_(v)
    K=1/60;T=lambda x,y:((x-216)*K,(106-y)*K);g=soft(shp(DATA['land']).intersection(sbox(0,0,432,212)),.35)
    box(0,0,-.16,7.36,3.7,.32,'SB',.1);box(0,0,-.02,7.16,3.5,.12,'SE',.04);cold=sbox(0,170,432,212).union(Polygon([(125,-5),(205,-5),(205,20),(163,32),(148,22),(138,10)]))
    ice=g.intersection(cold);land=g.difference(cold);slab(land.buffer(1.1).union(ice.buffer(.8)).intersection(sbox(1,1,431,211)),T,.05,.07,'BE',.012);slab(land,T,.115,.13,'LA',.022);slab(ice,T,.115,.13,'W',.022)
    P=WP(k,v) if v and k!='c' else None;p=T(*P) if P else None
    for lo,l,s in((84,29,.13),(90,30,.12),(78,33,.11),(98,31,.1),(-112,44,.11),(-118,50,.11),(-108,38,.1),(-72,-20,.1),(-71,-32,.1),(-76,-8,.09),(10,46,.07),(37,3,.08),(60,60,.08),(100,50,.08),(-125,58,.09),(145,-34,.06)):
        x,y=T(*WP(lo,l))
        if (p and math.hypot(p[0]-x,p[1]-y)<.2) or k=='c':continue
        hill(x,y,.17,s,'DG',s>.105)
    waves([q for q in(T(*WP(*a)) for a in((-150,30),(-140,-25),(-35,-30),(-45,35),(75,-35),(160,15),(-100,-45),(95,-12),(170,40))) if not(p and math.hypot(p[0]-q[0],p[1]-q[1])<.45)],.05,.8)
    if p:
        import shapely.geometry as sg;pin(*p,.18 if g.contains(sg.Point(*P)) else .05,s=1.25,t=.72)
    if k=='c':
        n=soft(shp(DATA['nation'][v]).intersection(sbox(0,0,432,212)),.2);slab(n,T,.14,.2,'RR',.02);q={'러시아':(100,64),'칠레':(-86,-34),'이탈리아':(12,38),'뉴질랜드':(163,-36),'인도':(79,15)}[v];pin(*T(*WP(*q)),.2 if v in('러시아','인도') else .05,s=1.15,t=.72)
    if k in('eq','pm'):
        if k=='eq':x,y=T(0,105);tube([(-3.55,y,.24),(3.55,y,.24)],.035,'RR',False);pin(-3.0,y,.2,s=1.1,t=.72)
        else:tube([(0,-1.72,.24),(0,1.72,.24)],.035,'RR',False);pin(0,1.25,.2,s=1.1,t=.72)
    return(0,-5,8)
# ---- 우주
SUNY='Y'
def sunball(x,y,z,r):
    ball(x,y,z,r,'Y');[cyl(x+r*1.32*cs(a),y,z+r*1.32*sn(a),r*.13,r*.3,'O',(0,PI/2-a,0),.0,r*.03) for a in[i*PI/5 for i in range(10)]]
def earthtex():
    # 땅 모양을 둥근 지구에 입힐 그림으로
    from PIL import Image,ImageDraw
    p=Path(tempfile.gettempdir())/'diag-earth.png'
    if not p.exists():
        W,H=2048,1024;im=Image.new('RGB',(W,H),(92,164,226));d=ImageDraw.Draw(im);g=soft(shp(DATA['land']).intersection(sbox(0,0,432,212)),.35)
        def T(x,y):return(x/432*W,(90-(84-y/1.25))/180*H)
        for q in polys(g):
            c=[T(*a) for a in q.exterior.coords];lat=84-q.centroid.y/1.25
            d.polygon(c,fill=(246,246,240) if lat<-62 or(lat>66 and -58<q.centroid.x/1.2-180<-20) else(132,198,118))
        d.rectangle((0,H*.965,W,H),fill=(246,246,240));q=p.with_suffix(f'.{random.random()}.png');im.save(q);q.replace(p)
    return str(p)
def lit(o,base,sun,dark,tex=None,soft_=.04):
    # 햇빛을 받는 쪽만 밝게. sun=None이면 고르게 밝습니다
    m=bpy.data.materials.new('lit');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=.55
    lin3=lambda c:(*kit.lin(PAL[c]),1);src=None
    if tex:t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex,check_existing=True);src=t.outputs[0]
    if sun:
        g=N.new('ShaderNodeNewGeometry');d=N.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';d.inputs[1].default_value=Vector(sun).normalized();L.new(g.outputs['Normal'],d.inputs[0])
        r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=-soft_;r.inputs[2].default_value=soft_;L.new(d.outputs['Value'],r.inputs[0])
        x=N.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=lin3(dark);x.inputs[7].default_value=lin3(base);L.new(r.outputs[0],x.inputs[0])
        if src:L.new(src,x.inputs[7])
        L.new(x.outputs[2],b.inputs['Base Color'])
    elif src:L.new(src,b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=lin3(base)
    o.data.materials.clear();o.data.materials.append(m);return o
PAL.update(NT=(36,46,82),MD=(66,80,118))
def earth(x,y,z,r,lon=127,sun=None,tilt=0,m='NT',lat=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=64,ring_count=32);o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=True
    # 텍스처 가운데(경도 0)가 -X쪽에서 시작하므로 보고 싶은 경도를 앞(-Y)으로 돌립니다
    o.rotation_mode='QUATERNION';o.rotation_quaternion=(Matrix.Rotation(tilt,4,'Y')@Matrix.Rotation(math.radians(lat),4,'X')@Matrix.Rotation(math.radians(-90-lon),4,'Z')).to_quaternion();return lit(o,'WA',sun,m,earthtex())
def moon(day):
    n=float(day);t=n/30*2*PI;panel(3.4,3.4);dots(3.4,3.4,30);o=ball(0,-.1,0,1.22,'CM');lit(o,'CM',(sn(t),cs(t),0),'MD',None,.05)
    for x,z,r in((-.45,.5,.2),(.4,.3,.13),(.1,-.55,.24),(-.6,-.25,.12),(.62,-.3,.15),(.15,.8,.1),(-.15,.05,.1)):
        y=-math.sqrt(1.22**2-x*x-z*z);q=Vector((x,y,z)).normalized();c=cyl(x*1.0,y-.1,z,r,.03,'CM',(0,0,0),.012);c.rotation_euler=q.to_track_quat('Z','Y').to_euler();v=q.dot(Vector((sn(t),cs(t),0)))
        PAL['CM2']=(236,212,150);PAL['MD2']=(54,66,102);lit(c,'CM2',(sn(t),cs(t),0),'MD2',None,.061);T=c.data.materials[0].node_tree;g=next(n for n in T.nodes if n.type=='NEW_GEOMETRY');v_=next(n for n in T.nodes if n.type=='VECT_MATH');T.links.new(g.outputs['Position'],v_.inputs[0])
    return(.0,-8,.0)
def day(k=None):
    panel(5.6,3.2);dots(5.6,3.2,34);sunball(-1.85,-.1,0,.55);[ (tube([(-.95,-.1,z),(-.45,-.1,z)],.045,'Y',False),cyl(-.33,-.1,z,.13,.26,'Y',(0,PI/2,0),.0,.0)) for z in(-.6,0,.6)]
    earth(1.25,-.15,0,1.12,127 if k else 100,(-1,0,0),.0,'NT',15)
    if k=='lit':ask(.62,-1.35,.0,.27)
    if k=='dark':ask(1.85,-1.35,.0,.27)
    return(.0,-8,.6)
def season():
    panel(5.8,4.0);dots(5.8,4.0,40);R=lambda a:(2.0*cs(a),-.25,1.25*sn(a));tube([R(i*PI/32) for i in range(65)],.02,'LG');sunball(0,-.2,0,.45)
    for a in(0,PI/2,PI,3*PI/2):
        x,y,z=R(a);s=(-x,0,-z);earth(x,y-.15,z,.5,127,s,.41);d=Vector((sn(.41),0,cs(.41)));tube([tuple(Vector((x,y-.15,z))-d*.74),tuple(Vector((x,y-.15,z))+d*.74)],.028,'RR',False)
    for a in(PI/4,3*PI/4,5*PI/4,7*PI/4):
        x,y,z=R(a+.12);u=Vector((-2.0*sn(a),1.25*cs(a)));cyl(x,y,z,.12,.26,'O',(0,PI/2-math.atan2(u.y,u.x),0),.0,.0)
    return(.0,-8,.5)
PL=[('SI',.13),('VE',.2),('E',.22),('RE',.16),('JU',.5),('ST',.4),('UR',.29),('NE',.28)]
PAL.update(SI=(186,170,154),VE=(238,196,122),RE=(222,108,72),JU=(226,178,130),J2=(196,130,92),ST=(238,214,150),UR=(158,216,224),NE=(84,124,214))
def planet(n=None):
    panel(6.6,3.4);dots(6.6,3.4,44);sx=-3.0;c=None
    ball(sx,0,0,.95,'Y')
    D=[1.3,1.78,2.33,2.88,3.62,4.62,5.38,5.98];A=[.42,-.38,.3,-.32,.12,-.12,.12,-.1]
    for i,((m,r),d,a) in enumerate(zip(PL,D,A)):
        w=[math.asin(min(1,1.5/d))*(j/12-1) for j in range(25)];tube([(sx+d*cs(b),.12,d*sn(b)) for b in w],.01,'LG');x,z=sx+d*cs(a),d*sn(a)
        if m=='E':earth(x,-.2,z,r,127)
        else:ball(x,-.2,z,r,m)
        if m=='JU':[tor(x,-.2,z+h,math.sqrt(r*r-h*h)-.012,.035,'J2',(0,0,0)) for h in(-.2,.05,.25)]
        if m=='ST':o=tor(x,-.2,z,r*1.5,.06,'SA',(.35,.25,0));o.scale=(1,1,.3)
        if n and int(n)==i+1:c=(x,z,r)
    if c:x,z,r=c;up=1 if z<.2 or c[2]>.3 else -1;ask(x,-.3,z+up*(r+.36) if m!=0 else 0,.24)
    return(.0,-8,.7)
def star(k):
    S=dict(dip=([(30,60),(74,50),(108,64),(146,78),(156,116),(210,118),(212,76)],'0 1 2 3 4 5 6 3',(222,14)),cas=([(40,40),(92,104),(140,62),(192,116),(240,50)],'0 1 2 3 4',None),ori=([(92,22),(178,30),(124,88),(138,84),(152,80),(98,148),(186,140)],'0 2 5 6 4 1 0 2 3 4',None))[k]
    panel(5.2,3.4);dots(5.2,3.4,46);xs,ys=zip(*(S[0]+([S[2]] if S[2] else [])));K=min(4.2/(max(xs)-min(xs)),2.5/(max(ys)-min(ys)));T=lambda p:((p[0]-(max(xs)+min(xs))/2)*K,((max(ys)+min(ys))/2-p[1])*K);P=[T(p) for p in S[0]];L=list(map(int,S[1].split()))
    for a,b in{tuple(sorted(q)) for q in zip(L,L[1:])}:tube([(P[a][0],.0,P[a][1]),(P[b][0],.0,P[b][1])],.028,'BL2',False)
    def st(x,z,r,m):o=poly([((r if i%2==0 else r*.55)*sn(i*PI/5),(r if i%2==0 else r*.55)*cs(i*PI/5)) for i in range(10)],0,.14,m,.04);o.location=(x,-.08,z)
    [st(x,z,.2,'Y') for x,z in P]
    if S[2]:st(*T(S[2]),.3,'O')
    return(.0,-8,.6)
PAL['BL2']=(136,164,216)
def globe(k=None):
    cyl(0,0,-1.75,.75,.16,'BR',(0,0,0),.05);cyl(0,0,-1.5,.09,.5,'GO');t=.41;d=Vector((sn(t),0,cs(t)));up=lambda v:Matrix.Rotation(t,3,'Y')@Vector(v)
    earth(0,0,0,1.15,127,None,t,'NT',8 if k else 14)
    if k!='axis':tube([tuple(up((1.34*sn(a),0,1.34*cs(a)))) for a in[i*PI/24 for i in range(25)]],.055,'GO');[ball(*up((0,0,s*1.3)),.09,'GO') for s in(-1,1)]
    else:tube([tuple(d*1.75),tuple(-d*1.6)],.05,'RR',False);ask(1.25,-.2,1.4,.27)
    R=lambda:(0,t,0)
    if k=='lat':
        for h in(-54,-27,0,27,54):a=math.radians(h);o=tor(*up((0,0,1.16*sn(a))),1.16*cs(a),.028,'RR',(0,0,0));o.rotation_euler=(0,t,0)
    if k=='lon':
        for i in range(6):q=[up((1.165*sn(a)*cs(i*PI/6),1.165*sn(a)*sn(i*PI/6),1.165*cs(a))) for a in[j*PI/24 for j in range(49)]];tube([tuple(p) for p in q],.026,'RR')
    return(.4,-8,1.6)
# ---- 방향과 자석
def compass(hide=None,letters=True):
    cyl(0,.1,0,1.55,.22,'N',F,.05);cyl(0,-.02,0,1.36,.1,'W',F,.03);[box(1.2*sn(a),-.08,1.2*cs(a),.05,.03,.18 if i%3 else .26,'N',.005,(0,a,0)) for i,a in enumerate([j*PI/6 for j in range(12)])]
    poly([(-.26,0),(0,-.0),(0,1.0)],-.12,.12,'RR',.02);poly([(.26,0),(0,1.0),(0,0)],-.12,.12,'RR',.02);poly([(-.26,0),(0,-1.0),(0,0)],-.12,.12,'BL2',.02);poly([(.26,0),(0,0),(0,-1.0)],-.12,.12,'BL2',.02);ball(0,-.2,0,.13,'GO',(1,.6,1))
def dir(h=None):
    compass()
    for t,x,z in(('북',0,2.0),('남',0,-2.0),('서',-2.0,0),('동',2.0,0)):
        if t==h:ask(x,0,z,.32)
        else:cyl(x,.05,z,.34,.14,'B' if t!='북' else 'RR',F,.04);word(t,x,-.05,z,.32,'W')
    return(.4,-8,.8)
def needle():
    compass();tor(0,.1,1.85,.24,.07,'GO');cyl(0,.1,1.6,.12,.14,'GO');ask(1.35,-.2,1.35,.32);return(.7,-8,1.4)
def bar(x,z,t,w=1.0,y=0,rev=False):
    for i,c in enumerate(t):box(x+(i-.5)*w,y,z,w,.55,.62,'R' if c=='N' else 'B',.06);word(c,x+(i-.5)*w,y-.29,z,.4,'W')
def mag(*a):
    if a[0]=='ring':
        cyl(0,0,-1.35,.95,.2,'LB',(0,0,0),.06);cyl(0,0,.1,.12,2.9,'BR',(0,0,0),.05)
        [tor(0,0,z,.52,.26,'B',(0,0,0)) for z in(-1.0,.35)];ask(1.35,-.2,.35,.3);return(1,-8,2.6)
    if len(a)==1:box(0,.1,-.4,3.4,1.4,.16,'LB',.05);bar(0,.0,a[0],1.2);return(1.2,-8,2.4)
    box(0,.1,-.42,5.2,1.3,.16,'LB',.05);bar(-1.5,0,a[0],.95);bar(1.5,0,a[1],.95);ask(0,-.1,.12,.3);return(1.0,-8,2.4)
def cutmag():
    bar(0,.85,'NS',1.4);[ball(0,-.33,.62+i*.16,.03,'W') for i in range(4)]
    for s,c in((-1,'N'),(1,'S')):
        box(s*1.05,0,-.75,1.6,.55,.62,'LG',.06);word(c,s*1.55,-.29,-.75,.4,'N');ask(s*.6,-.32,-.75,.24)
    rayy((-.4,-.1,.32),(-.85,-.1,-.3),.06,'O');rayy((.4,-.1,.32),(.85,-.1,-.3),.06,'O');return(.9,-8,2.0)
# ---- 땅
C5=['S1','SO','S4','S3','S5']
def contour(k):
    if k=='side':
        box(0,0,-.1,4.4,2.6,.35,'LB',.06);box(0,0,.05,4.1,2.3,.2,'SA',.05);lathe([(1.5,0),(1.15,.18),(.75,.75),(.4,1.35),(.15,1.62),(0,1.66)],'SA',0,.1,.12);[tor(0,.1,z,r,.03,'BR',(0,0,0)) for z,r in((.42,1.03),(.85,.74),(1.25,.49))];ask(0,-.1,2.25,.32);tube([(1.2,-.75,.3),(1.75,-.95,.9)],.06,'BR',False);ball(1.12,-.72,.24,.2,'R',(1,1,.45));return(1.2,-7,3.2)
    box(0,0,-.1,5.2,3.6,.25,'DG',.08);sh=.42 if k=='steep' else 0
    for i,(a,b,m) in enumerate(((2.25,1.5,'LA'),(1.72,1.12,'S4'),(1.18,.74,'S1'),(.6,.36,'SO'))):
        z=.05+i*.24;c=cyl(i*sh,0,z+.1,1,.24,m,(0,0,0),.0);c.scale=(a,b,1);q=[(i*sh+a*cs(t),b*sn(t),z+.22) for t in[j*PI/40 for j in range(81)]];tube(q,.028,'BR')
    if k=='hill':ask(0,-.1,1.55,.32,.6)
    if k=='steep':x=1.95;tube([(2.35,-.2,1.75),(2.02,0,.8)],.035,'RR',False);ask(2.4,-.25,1.95,.3,.6)
    if k=='wide':tube([(-2.35,-.2,1.5),(-1.95,0,.32)],.035,'RR',False);ask(-2.4,-.25,1.7,.3,.6)
    return(0,-5.5,6)
def strata(k):
    if k=='fold':
        W,D=2.3,.75
        for i,m in enumerate(C5):
            f=lambda x:.75*cs(x*PI/2.3)-.0;N=40;t=.42;z=.85-i*t;P=[(-W+2*W*j/N) for j in range(N+1)];poly([(x,z+f(x)-t) for x in P]+[(x,z+f(x)) for x in P[::-1]],0,1.6,m,.0)
        return(1.4,-8,2.6)
    for i,m in enumerate(C5):box(0,0,.95-i*.46,4.4,1.6,.46,m,.03)
    box(0,0,1.22,4.4,1.6,.12,'G',.05);r=random.Random(2);[ball(r.uniform(-2.0,2.0),-.8,.95-i*.46+r.uniform(-.13,.13),r.uniform(.03,.07),['BR','S4','SO','S5','MT'][i],(1.2,.5,.9)) for i in range(5) for _ in range(9)];[tree(x,.2,1.28,.75) for x in(-1.6,1.5)]
    if k=='shell':
        for x,z,s in((-.75,.03,1.0),(.75,.03,.8),(.05,-.45,.6)):
            q=[(0,-.42*s)]+[((.5*s+.035*s*cs(9*a))*cs(a),(.42*s+.035*s*cs(9*a))*sn(a)) for a in[-.35+i*(PI+.7)/36 for i in range(37)]];o=poly(q,0,.16,'W',.05);o.location=(x,-.82,z);[tube([(x+.05*s*cs(a),-.92,z-.33*s),(x+.42*s*cs(a),-.92,z+.35*s*sn(a))],.018,'LB',False) for a in(.45,1.0,PI/2,PI-1.0,PI-.45)]
    return(1.6,-8,2.6)
def scalebar():
    box(0,0,-.1,5.0,3.4,.25,'LB',.08);box(0,0,.04,4.7,3.1,.1,'LA',.04);tube([(-2.3,1.15,.1),(-1.0,.95,.1),(.4,1.3,.1),(2.3,.8,.1)],.13,'B');tube([(-2.25,.1,.09),(-.4,.2,.09),(1.5,-.05,.09),(1.95,-1.4,.09)],.1,'W');house(-.4,.25,.08,.75,'W','R');house(1.5,.1,.08,.75,'IV','B');[tree(x,y,.08,.6) for x,y in((-1.9,.65),(.6,.75),(-1.4,.55),(2.05,.35))]
    tag('학교',-.4,-.35,.3,.24,'W','N',None,.6);tag('역',1.35,-.5,.3,.24,'W','N',None,.6);box(-.75,-1.16,.12,2.6,.07,.07,'N',.01);[box(x,-1.1,.14,.07,.2,.07,'N',.01) for x in(-2.02,-.75,.52)];[word(t,x,-.7,.17,.31,'N',PI/2) for t,x in(('0',-2.02),('500',-.75),('1000m',.52))];return(0,-5.6,6)
def dokdo():
    box(0,0,-.2,5.2,3.0,.35,'SE',.1);box(0,0,-.34,5.3,3.1,.25,'SB',.1)
    def rk(x,y,h,r,seed):
        R=random.Random(seed);P=[(r*1.15,0),(r*.98,h*.2),(r*.8,h*.45),(r*.55,h*.72),(r*.3,h*.92),(0,h)];o=lathe(P,'MT',x,y,-.05)
        for v in o.data.vertices:
            a=math.atan2(v.co.y,v.co.x);k=1+.1*sn(3*a+seed)+.08*sn(5*a+v.co.z*3);v.co.x*=k;v.co.y*=k
        q=lathe([(r*.62,h*.68),(r*.36,h*.92),(0,h*1.04)],'DG',x,y,-.05)
        for v in q.data.vertices:
            a=math.atan2(v.co.y,v.co.x);k=1+.1*sn(3*a+seed)+.08*sn(5*a+v.co.z*3);v.co.x*=k;v.co.y*=k
    rk(-1.05,.1,1.9,.95,1);rk(1.05,.2,1.35,.85,4);[ball(x,y,.02,r,'MT',(1,.9,1.2)) for x,y,r in((.05,-.2,.2),(.25,.25,.14),(-2.1,-.5,.13),(2.1,-.4,.12))]
    waves([(-1.9,-1.1),(.0,-1.0),(1.6,-1.1),(.4,-.6)],.0,1.4);[bird(x,-.3,z,.5) if 0 else tube([(x-.2,-.3,z+.08),(x,-.3,z),(x+.2,-.3,z+.08)],.025,'W') for x,z in()]
    ask(-1.05,-.2,2.35,.28);ask(1.05,-.1,1.8,.28);return(1.2,-8,3.0)
def river(k):
    N=36;P=[];v=[];f=[];H=lambda x:1.9*max(0,(1.6-x)/4.2)**1.6
    cx=lambda x:.35*sn(x*1.5+.6);import bmesh
    nx,ny=60,36
    for i in range(nx+1):
        for j in range(ny+1):
            x=-2.6+5.2*i/nx;y=-1.4+2.8*j/ny;d=abs(y-cx(x));w=.1+.16*(x+2.6)/5.2;h=H(x);z=.1+h+(h*.45+.05)*(1-math.exp(-(max(0,d-w)/.55)**2))*(1+.35*sn(x*4+y*3)*(h>.4))
            v.append((x,y,z))
    A=lambda i,j:i*(ny+1)+j;f=[(A(i,j),A(i+1,j),A(i+1,j+1),A(i,j+1)) for i in range(nx) for j in range(ny)]
    b=len(v);ed=[A(i,0) for i in range(nx+1)]+[A(nx,j) for j in range(1,ny+1)]+[A(i,ny) for i in range(nx-1,-1,-1)]+[A(0,j) for j in range(ny-1,0,-1)]
    v+=[(v[e][0],v[e][1],-.35) for e in ed];n=len(ed);f+=[(ed[(q+1)%n],ed[q],b+q,b+(q+1)%n) for q in range(n)]
    e=bpy.data.meshes.new('t');e.from_pydata(v,[],f);o=bpy.data.objects.new('t',e);bpy.context.scene.collection.objects.link(o);o.data.materials.append(M('LA'));o.data.materials.append(M('SO'))
    for q,p in enumerate(e.polygons):
        p.use_smooth=q<nx*ny
        if q>=nx*ny:p.material_index=1
    L=[-2.6+5.2*i/50 for i in range(51)];c=bpy.data.meshes.new('r');vv=[];
    for x in L:w=.13+.24*((x+2.6)/5.2)**1.3;vv+=[(x,cx(x)-w,.13+H(x)),(x,cx(x)+w,.13+H(x))]
    c.from_pydata(vv,[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(50)]);r=bpy.data.objects.new('r',c);bpy.context.scene.collection.objects.link(r);r.data.materials.append(M('B'))
    [tree(x,y,.15+H(x)*1.35,.6) for x,y in((-.6,1.05),(.3,-.75),(.9,1.0),(1.9,-.95),(2.2,.95),(-.2,.75))]
    tx,h=(-1.7,None) if k=='up' else(1.8,None);z=.2+H(tx);ptr(tx+(.6 if k=='up' else 0),cx(tx)-.5,z+(1.35),tx,cx(tx),z);return(1.8,-7,4.2)
def shore(k):
    d=k=='day';panel(5.4,3.4,'SE' if d else 'SP',.9,1.1)
    if not d:dots(5.4,2.0,24,.78,1.9)
    box(-1.35,-.1,-.4,2.7,1.8,.6,'SB',.05);box(-1.35,-.1,-.12,2.66,1.76,.1,'SE' if d else 'B',.03);poly([(0,-.7),(2.7,-.7),(2.7,.32),(1.4,.25),(.5,.05),(0,-.12)],-.1,1.8,'SA',.05);[tree(x,.45,.25,.9) for x in(1.1,2.4)];house(1.85,.1,.27,.85,'W','R');waves([(-2.2,-.7),(-1.2,-.4),(-.6,-.8),(-1.8,.2)],-.06,1.3)
    if d:sunball(-.2,.6,2.2,.32)
    else:poly([(.4*cs(a),.4*sn(a)) for a in[PI*.35+i*PI*1.3/20 for i in range(21)]]+[(.16+.3*cs(a),.05+.3*sn(a)) for a in[PI*1.6-i*PI*1.2/20 for i in range(21)]],0,.14,'CM',.02,(0,0,0),(-.1,.6,2.2))
    ask(-.0,-.7,1.1,.3);[ (tube([(s*.5,-.6,1.1),(s*1.15,-.6,1.1)],.05,'W',False),cyl(s*1.25,-.6,1.1,.14,.28,'W',(0,s*PI/2,0),.0,.0)) for s in(-1,1)];tag('바다',-1.35,-1.05,-.42,.24);tag('육지',1.5,-1.05,-.3,.24);return(.7,-8,2.0)
# ---- 빛
def rayy(a,b,r=.055,m='Y',head=True):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();e=b-d*.3 if head else b;tube([tuple(a),tuple(e)],r,m,False)
    if head:o=cyl(*(b-d*.16),r*2.7,.34,m,(0,0,0),.0,.0);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def torch(x,y,z,s=1):cyl(x-.35*s,y,z,.2*s,.8*s,'N',(0,PI/2,0),.05);cyl(x+.18*s,y,z,.2*s,.32*s,'N',(0,PI/2,0),.02,.34*s);cyl(x+.35*s,y,z,.33*s,.05,'Y',(0,PI/2,0),.01);box(x-.4*s,y-.05,z+.2*s,.22*s,.14,.08*s,'R',.03)
def shadow(k):
    bx,r,sr=(-.95,.42,1.2) if k=='near' else(.4,.42,.72);box(.1,.0,-1.45,5.4,2.2,.16,'LB',.05);box(2.6,0,.0,.14,2.2,2.8,'W',.03);torch(-2.0,0,0,1.0);c=cyl(.4,0,0,.3,4.3,'Y',(0,PI/2,0),.0,1.32,.22)
    ball(bx,0,0,r,'R');cyl(bx,0,-1.05,.05,1.0,'BR');cyl(bx,0,-1.36,.25,.05,'BR');o=cyl(2.52,0,0,sr*.92,.02,'GR',(0,PI/2,0),.0);ask(1.95,-1.15,1.15,.28);return(-3.6,-7.2,2.2)
def ray(k):
    if k=='mirror':box(0,0,-1.0,4.0,1.4,.12,'GR',.03);box(0,0,-.92,3.8,1.25,.08,'ICE',.02);rayy((-1.75,-.1,1.25),(0,-.1,-.85));[ball(0,-.1,-.7+i*.24,.028,'GR') for i in range(9)];ask(1.35,-.1,.75,.36);return(1.0,-8,2.6)
    if k=='water':
        box(0,.35,-.75,4.0,1.3,1.5,'WA',.05,(0,0,0),.55);box(0,.35,-.75,4.06,1.36,1.56,'ICE',.06,(0,0,0),.12);box(0,.35,-1.6,4.4,1.7,.14,'LB',.04);rayy((-1.65,-.35,1.35),(0,-.35,.02));[ball(0,-.35,-1.35+i*.24,.028,'N') for i in range(12)];ask(.75,-.4,-.75,.32);return(.9,-8,2.2)
    if k=='straw':
        glass(0,0,-1.2,.85,2.4,'WA',.62,1.0);tube([(1.05,-.1,1.95),(.3,-.1,.32)],.09,'RR',False);tube([(.02,-.75,.28),(-.35,-.75,-1.05)],.095,'RR',False);stand(3.0).location.z=-1.28;return(.6,-8,1.7)
    if k=='lens':
        ball(-.1,0,0,1.25,'ICE',(.26,.9,1),(0,0,0),.6);tor(-.1,0,0,1.2,.07,'BR',(0,PI/2,0));cyl(-.1,0,-1.55,.07,.7,'BR');cyl(-.1,0,-1.9,.5,.1,'BR')
        for z in(-.8,-.4,.4,.8):tube([(-2.5,-.05,z),(-.1,-.05,z),(1.95,-.05,0)],.04,'Y',False)
        sunball(-2.75,.2,1.55,.3);ask(2.2,-.1,0,.32);return(1.6,-8,1.6)
    if k in('thick','thin'):
        H=1.35;q=[(.42*math.sqrt(max(0,1-(z/H)**2)) if k=='thick' else .1+.36*(z/H)**2,z) for z in[-H+2*H*i/40 for i in range(41)]];g=lambda s:[(s*a,z) for a,z in q]
        poly(g(1)+g(-1)[::-1],0,.75,'WA',.05,(0,0,0),(0,0,.1)).data.materials[0]=M('WA',.75);cyl(0,0,-1.42,.3,.2,'BR',(0,0,0),.03);cyl(0,0,-1.58,.75,.14,'BR',(0,0,0),.04);return(1.6,-8,1.8)
    if k=='straight':
        box(.1,0,-1.0,5.6,1.5,.16,'LB',.04);torch(-2.2,0,0,1.0);box(-2.4,0,-.62,.5,.35,.65,'BR',.03)
        for x in(-.8,.35,1.5):[box(x,0,z,.12,1.2,.68,'B2',.02) for z in(-.55,.55)];[box(x,y,0,.12,.45,.45,'B2',.01) for y in(-.38,.38)]
        rayy((-1.75,0,0),(2.7,0,0),.06);return(-2.6,-7.5,2.4)
    if k=='prism':
        poly([(-1.05,-.85),(1.05,-.85),(0,.95)],0,1.3,'ICE',.04).data.materials[0]=M('ICE',.65);[tube([(a[0],-.65,a[1]),(b[0],-.65,b[1])],.03,'WA',False) for a,b in(((-1.03,-.84),(1.03,-.84)),((1.03,-.84),(0,.94)),((0,.94),(-1.03,-.84)))];rayy((-2.7,-.2,-.5),(-.62,-.2,-.05),.06,'YL' if 0 else 'Y',False);box(0,0,-.98,3.4,1.7,.14,'LB',.04);ask(1.75,-.2,.2,.42);return(1.0,-8,2.0)
# ---- 물질과 기구
def cube(x,y,z,s,m,a=1,q=.3):return box(x,y,z,s,s,s,m,s*.18,(.2,q,q),a)
def cup(k):
    stand(3.0).location.z=-1.33;lv={'oil':.8,'float':.78,'stir':.7,'drops':.68}[k]
    if k=='oil':glass(0,0,-1.25,1.05,2.4,'WA',.5);cyl(0,0,.25,.97,.62,'Y',(0,0,0),.02);ask(1.6,-.3,.25,.3)
    elif k=='drops':glass(0,0,-1.25,1.05,2.4,'WA',lv)
    else:glass(0,0,-1.25,1.05,2.4);cyl(0,0,-1.2+1.2*lv,.98,2.4*lv,'WA',(0,0,0),.03,None,.45);tor(0,0,-1.2+2.4*lv,.97,.02,'W',(0,0,0))
    if k=='float':ball(.0,-.1,-.3,.4,'R');[leaf(a,-.15,.13,.3,'DG',b) for a,b in((-.1,-1.0),(.1,1.0),(0,.1))];ask(1.6,-.3,-.3,.3)
    if k=='stir':tube([(1.0,.1,1.9),(-.15,-.1,-1.0)],.07,'LG',False);R=random.Random(1);[cube(R.uniform(-.7,.7),R.uniform(-.6,.4),-1.08+R.uniform(0,.2),.17,'W',1,R.uniform(0,1)) for _ in range(34)]
    if k=='drops':
        [box(x,y,.42+z,.5,.5,.46,'W',.1,(a,b,.3)) for x,y,z,a,b in((-.5,-.35,.05,.2,.3),(.15,-.45,.0,-.2,.1),(.55,.05,.08,.1,-.3))];R=random.Random(3)
        for _ in range(26):a=R.uniform(-PI+.25,-.25);drop(1.09*cs(a),1.09*sn(a),R.uniform(-1.05,.4),R.uniform(.28,.55),'B')
        ball(0,-.1,-1.25,1.45,'WA',(1,.75,.03))
    return(.9,-8,2.2)
def funnel():
    box(.35,.1,-1.95,3.6,1.8,.16,'GR',.05);cyl(1.75,.35,.0,.07,3.9,'GR');tube([(1.75,.35,.75),(.62,.05,.75)],.06,'GR',False);tor(0,0,.75,.62,.05,'GR',(0,0,0));glass(0,0,-1.85,.75,1.35,'WA',.42);lathe([(1.0,1.25),(.95,1.25),(.16,.25),(.11,-.75),(.16,-.75),(.2,.25)],'ICE',0,0,0,.35);tor(0,0,1.25,.98,.04,'LG',(0,0,0));lathe([(.93,1.3),(.12,.35),(.0,.32)],'W',0,0,0,.9);cyl(0,0,1.0,.66,.12,'SA',(0,0,0),.03);[drop(0,0,z,.45,'B') for z in(-.88,-1.1)];tube([(-1.55,-.1,1.95),(-.5,0,1.2)],.05,'LB',False);return(.8,-8,2.6)
def candle(x,z,s=1):cyl(x,0,z+.4*s,.17*s,.8*s,'W',(0,0,0),.03);tube([(x,0,z+.8*s),(x,0,z+.95*s)],.02,'DK',False);fire(x,-.0,z+.86*s,.62*s)
def jar():
    stand(4.6).location.z=-.08
    for x,r,h in((-1.15,.62,1.55),(1.0,.98,2.35)):candle(x,0,1.0);lathe([(r,0),(r,h-r*.55),(r*.92,h-r*.25),(r*.65,h-r*.06),(.14,h),(0,h)],'ICE',x,0,0,.22);ball(x,0,h+.1,.13,'LG');tor(x,0,.03,r,.035,'LG',(0,0,0))
    return(.8,-8,2.2)
def pot():
    lathe([(0,0),(1.15,0),(1.3,.18),(1.3,1.25),(1.22,1.25),(1.2,.2),(0,.12)],'ICE',0,0,0,.35);cyl(0,0,.62,1.2,.95,'WA',(0,0,0),.05,None,.75);tor(0,0,1.25,1.27,.06,'LG',(0,0,0));[tube([(s*1.28,0,.95),(s*1.75,0,1.0),(s*1.75,0,.75),(s*1.28,0,.7)],.09,'DK') for s in(-1,1)];tor(0,0,-.05,1.1,.06,'DK',(0,0,0));[tube([(1.08*cs(a),1.08*sn(a),-.05),(1.18*cs(a),1.18*sn(a),-1.05)],.06,'DK',False) for a in(-.5,-2.64,.9,2.2)];[fire(x,-.1,-.95,.75) for x in(-.45,.0,.45)];cyl(0,0,-1.02,.7,.14,'GR');box(0,0,-1.16,3.4,2.0,.14,'LB',.04);ask(0,-1.35,.62,.34);return(.6,-8,2.0)
def syringe():
    box(0,.2,-1.0,4.8,1.5,.16,'LB',.05);[box(x,.0,-.7,.25,.7,.5,'BR',.04) for x in(-.4,1.0)];R=(0,PI/2,0);cyl(.35,0,0,.55,2.5,'ICE',R,.03,None,.3);[tor(x,0,0,.55,.04,'LG',R) for x in(-.9,1.6)];cyl(.35,0,0,.5,.22,'DK',R,.05);cyl(-.95,0,0,.12,2.4,'LG',R);cyl(-2.15,0,0,.5,.12,'B',R,.04);box(-.95,0,0,.12,.4,1.5,'B',.04);cyl(1.8,0,0,.16,.45,'LG',R);cyl(2.12,0,0,.24,.32,'R',R,.06);Q=random.Random(5);[ball(Q.uniform(.6,1.45),Q.uniform(-.38,-.1),Q.uniform(-.33,.33),.06,'B') for _ in range(13)];[box(-.6+i*.25,-.56,.0,.03,.03,.3 if i%2 else .45,'N',0) for i in range(9)];return(.9,-8,2.4)
def spring():
    box(0,0,1.75,4.6,.7,.2,'BR',.05);[box(s*2.15,0,-.45,.18,.5,4.3,'BR',.04) for s in(-1,1)];box(0,0,-2.6,4.8,1.3,.16,'LB',.05)
    for x,n in((-1.3,1),(0,2),(1.3,3)):
        l=.75+n*.55;t=[i*.3 for i in range(int(8*2*PI/.3))];tube([(x,0,1.65),(x,0,1.55)],.03,'GR',False);tube([(x+.24*cs(a),.24*sn(a),1.52-l*a/t[-1]) for a in t],.04,'GR');z=1.52-l;tube([(x,0,z+.02),(x,0,z-.12)],.03,'GR',False)
        for i in range(n):cyl(x,0,z-.28-i*.36,.3,.3,('Y','O','R')[i],(0,0,0),.06)
    return(.8,-8,1.2)
def scale(k):
    t=.22 if k=='right' else 0;box(0,0,-1.55,2.0,1.2,.2,'BR',.06);cyl(0,0,-.35,.12,2.4,'GO',(0,0,0),.02,.08);dx,dz=1.75*cs(t),1.75*sn(t);tube([(-dx,0,.95+dz),(dx,0,.95-dz)],.08,'GO',False);ball(0,-.05,.95,.17,'GO')
    for x,z,m in((-dx,.95+dz,'Y'),(dx,.95-dz,'R')):
        ball(x,0,z,.09,'GO');[tube([(x,0,z),(x+.62*cs(a),.62*sn(a),z-1.15)],.018,'DK',False) for a in(PI/2,PI*7/6,PI*11/6)];lathe([(0,-.18),(.4,-.12),(.68,.05),(.63,.05),(.38,-.06),(0,-.1)],'B',x,0,z-1.18);r=.34 if (m=='Y' or not t) else .46;ball(x,0,z-1.25+r,r,m)
    return(.7,-8,1.6)
def people():
    box(0,.2,0,5.2,.16,4.3,'IV',.08);W=[36,62,86,96,82,58,40]
    for i,w in enumerate(W):
        w=w/62;z=1.62-i*.45;[box(s*(w/2+.06),-.02,z,w,.34,.34,m,.06) for s,m in((-1,'B'),(1,'R'))]
    man(-2.2,-.1,-1.6,'Y',.45,'BL','SK','');man(-2.2,-.1,1.35,'PU',.55,'LG','SK','');[word(t,x,.08,z,.26,'N') for t,x,z in(('남자',-.9,-1.75),('여자',.9,-1.75))];word('아이',-2.2,.08,-1.84,.26,'N');word('노인',-2.2,.08,1.02,.26,'N');return(.6,-8,1.0)
# ---- 전기
def bulbs(x,y,z,on,s=1):
    if on:ball(x,y,z+.62*s,.55*s,'YL2',(1,1,1),(0,0,0),.28)
    cyl(x,y,z+.02*s,.34*s,.14*s,'BR',(0,0,0),.03);cyl(x,y,z+.18*s,.17*s,.26*s,'GR');[tor(x,y,z+(.12+.07*i)*s,.17*s,.025*s,'LG',(0,0,0)) for i in range(3)];ball(x,y,z+.62*s,.36*s,'Y' if on else 'ICE',(1,1,1.08),(0,0,0),1 if on else .45);tube([(x-.1*s,y,z+.3*s),(x-.1*s,y-.0,z+.6*s),(x,y,z+.7*s),(x+.1*s,y,z+.6*s),(x+.1*s,y,z+.3*s)],.018*s,'O' if on else 'DK')
PAL['YL2']=(255,232,150)
def cell(x,y,z):cyl(x-.12,y,z,.26,.78,'DK',(0,PI/2,0),.03);cyl(x+.38,y,z,.262,.28,'G',(0,PI/2,0),.03);cyl(x+.56,y,z,.09,.1,'GR',(0,PI/2,0));box(x-.05,y,z-.24,1.25,.5,.12,'W',.03);word('+',x+.38,y-.27,z,.24,'W');word('-',x-.3,y-.27,z,.24,'W')
def wire(k):
    box(0,.0,-.12,4.8,3.6,.2,'LB',.07);lead=lambda a,b:[tube([(x-s*.3,-1.1 if k!='p2' else -1.2,.3),(x,-1.1 if k!='p2' else -1.2,.3),(x,-1.1 if k!='p2' else -1.2,.05)],.05,'R',False) for x,s in((a,-1),(b,1))];w=lambda *p:tube([(x,y,.05) for x,y in p],.05,'R',False);z=.3
    if k=='p2':
        w((-.65,-1.2),(-1.9,-1.2),(-1.9,1.15),(1.9,1.15),(1.9,-1.2),(.65,-1.2));w((-1.9,.05),(1.9,.05));cell(0,-1.2,z);lead(-.85,.85);bulbs(-.85,1.15,.05,True,.85);bulbs(.85,.05,.05,True,.85);return(.7,-6.0,5.2)
    else:
        if k=='open':w((-1.3,-1.1),(-1.9,-1.1),(-1.9,.95),(1.9,.95),(1.9,-1.1),(1.05,-1.1));w((-.1,-1.1),(.35,-1.1));cell(-.7,-1.1,z);lead(-1.5,.08);[ball(x,-1.1,.08,.1,'GO') for x in(.38,1.02)];ask(.7,-1.2,.75,.27,.4)
        elif k=='b2':w((-1.3,-1.1),(-1.9,-1.1),(-1.9,.95),(1.9,.95),(1.9,-1.1),(1.3,-1.1));cell(-.7,-1.1,z);cell(.58,-1.1,z);lead(-1.5,1.4)
        else:w((-.6,-1.1),(-1.9,-1.1),(-1.9,.95),(1.9,.95),(1.9,-1.1),(.6,-1.1));cell(0,-1.1,z);lead(-.85,.85)
        if k=='s2':[bulbs(x,.95,.05,True) for x in(-.9,.9)]
        else:bulbs(0,.95,.05,k!='open',1.15)
    return(.8,-6.5,5.2)
def coil():
    box(0,0,-1.25,4.6,2.2,.18,'LB',.06);[box(x,.3,-.55,.22,.5,1.3,'BR',.04) for x in(-1.2,1.35)];cyl(.0,.3,.15,.2,3.4,'GR',(0,PI/2,0),.03);cyl(-1.72,.3,.15,.42,.16,'GR',(0,PI/2,0),.04);cyl(1.85,.3,.15,.2,.35,'GR',(0,PI/2,0),.0,.0);t=[i*.35 for i in range(int(11*2*PI/.35))];tube([(-.95+2.0*a/t[-1],.3+.27*sn(a),.15+.27*cs(a)) for a in t],.05,'O');tube([(-.95,.3,.42),(-1.0,-.2,-.6),(-1.0,-.65,-.9),(-.55,-.65,-.9)],.045,'O');tube([(1.05,.3,.4),(1.15,-.2,-.6),(1.15,-.65,-.9),(.6,-.65,-.9)],.045,'O');cell(0,-.65,-.88);ask(-1.72,-.35,1.0,.3);return(1.2,-7.5,2.8)
# ---- 몸과 꽃
PAL.update(LU=(244,150,162),HE=(214,66,72),ST2=(238,166,84),KI=(170,82,76),IN=(238,150,150),LV=(150,82,72))
def body(k):
    P=[(-.42,1.55),(-1.3,1.3),(-1.55,.85),(-1.38,-.1),(-1.3,-1.0),(-1.42,-2.0),(1.42,-2.0),(1.3,-1.0),(1.38,-.1),(1.55,.85),(1.3,1.3),(.42,1.55)]
    from shapely.geometry import Polygon as G
    g=G(P).buffer(.22).buffer(-.3).buffer(.22);poly(list(g.exterior.coords)[:-1],.3,.5,'PE',.12);cyl(0,.3,1.75,.36,.6,'PE',(0,0,0),.02);ball(0,.3,2.6,.78,'PE',(1,.9,1.02));ball(0,.45,2.78,.8,'BR',(1.02,.85,.95));[ball(s*.26,-.4,2.58,.065,'BL') for s in(-1,1)];[ball(s*.42,-.33,2.38,.1,'P',(1,.4,.7)) for s in(-1,1)];tube([(-.14,-.42,2.3),(0,-.45,2.25),(.14,-.42,2.3)],.025,'BR')
    tube([(0,-.05,1.75),(0,-.08,1.1),(0,-.08,.95)],.075,'W');[tube([(0,-.08,1.0),(s*.35,-.08,.75)],.06,'W',False) for s in(-1,1)]
    for s in(-1,1):ball(s*.62,-.08,.62,.5,'LU',(.85,.5,1.35),(0,s*.16,0));ball(s*.74,-.1,.22,.42,'LU',(.95,.5,.8))
    ball(.16,-.32,.42,.28,'HE',(1,.7,1.15),(0,.5,0));tube([(.1,-.35,.7),(.12,-.38,.88),(.3,-.36,.9)],.055,'HE')
    ball(.42,-.16,-.38,.36,'ST2',(1.15,.6,.8),(0,-.55,0));tube([(.02,-.12,-.0),(.1,-.14,-.2),(.25,-.16,-.3)],.08,'ST2');tube([(.2,-.16,-.58),(-.1,-.16,-.62),(-.3,-.14,-.75)],.1,'ST2')
    [(ball(s*.98,-.05,-.55,.24,'KI',(.7,.6,1.25)),ball(s*.86,-.12,-.55,.09,'PE',(.8,.8,1.2))) for s in(-1,1)]
    tube([(-.3,-.12,-.8),(-.55,-.14,-.95),(.5,-.14,-.9),(.72,-.14,-1.12),(.4,-.14,-1.3),(-.45,-.14,-1.25),(-.72,-.14,-1.45),(-.4,-.14,-1.62),(.5,-.14,-1.6)],.13,'IN')
    a={'lung':(-2.1,1.3,-.75,.7),'heart':(2.1,1.2,.22,.45),'stomach':(2.1,.1,.55,-.35),'gut':(2.1,-1.1,.6,-1.1),'kidney':(-2.1,-.2,-1.0,-.55)}[k];ptr(a[0],-.55,a[1],a[2],-.45,a[3],.34);return(.4,-8,.7)
def flower_(k):
    box(0,.2,-2.75,2.4,1.6,.2,'G',.08);tube([(0,.1,-2.7),(.05,.1,-1.6),(0,.1,-.8)],.12,'DG');leaf(.55,.1,-1.9,1.3,'G',1.0);leaf(-.5,.1,-1.6,1.1,'G',-1.0)
    for i in range(6):
        a=PI*(-.12+1.24*i/5);ball(1.05*cs(a),.35,.35+1.05*sn(a),.62,'P',(1.25,.22,.72),(0,-a,0));ball(.75*cs(a),.22,.35+.75*sn(a),.3,'PK2',(1.3,.12,.35),(0,-a,0))
    [ball(s*.42,.05,-.55,.4,'DG',(1.1,.4,.5),(0,s*.5,0)) for s in(-1,1)]
    # 가운데를 잘라 씨방 속이 보이게
    ball(0,-.02,-.28,.44,'LA',(.9,.7,1.1));ball(0,-.25,-.3,.3,'BE',(.85,.4,1.05));[ball(x,-.38,z,.085,'W') for x,z in((-.1,-.18),(.1,-.18),(-.1,-.4),(.1,-.4))];tube([(0,-.05,.1),(0,-.08,.95)],.095,'LA');ball(0,-.08,1.05,.18,'DG',(1.2,1,.8))
    for x in(-.75,-.42,.42,.75):z=.75+.25*(abs(x)<.5);tube([(x*.35,-.08,-.1),(x*.85,-.1,.3),(x,-.12,z)],.04,'W');ball(x,-.14,z+.08,.13,'Y',(.8,.8,1.35))
    a={'egg':(1.75,-.9,.18,-.3),'pollen':(1.75,1.75,.78,.88),'top':(-1.5,2.0,-.05,1.1)}[k];ptr(a[0],-.5,a[1],a[2],-.38,a[3],.3);return(.4,-8,.9)
PAL['PK2']=(236,120,150)
globals()['flower']=flower_
# ---- 태양 고도와 달리기
def high(deg):
    a=math.radians(float(deg));L=min(1.85,.95/math.tan(a));panel(4.9,3.7,'SE',.9,.85);box(0,-.1,-1.05,4.9,2.1,.3,'SA',.08);box(0,-.1,-.86,4.4,1.2,.1,'BE',.04);D=2.55;x,z=.3-D*cs(a)*.92,-.8+D*sn(a);sunball(x,.3,z,.36);cyl(.3,-.1,-.32,.1,1.0,'BR',(0,0,0),.02);cyl(.3,-.1,-.79,.26,.06,'BR');cloud(1.5,.6,1.9,.8);box(.3+L/2,-.1,-.8,L,.26,.03,'DK',.01);n=16;s=Vector((x,-.1,z));e=Vector((.3+L,-.1,-.78));u=(e-s).normalized();s=s+u*.62;l=(e-s).length;m=int(l/.24);[tube([tuple(s+u*(i*.24)),tuple(s+u*(i*.24+.13))],.028,'O',False) for i in range(m)];return(.6,-8,1.8)
def run(far,time):
    kid_='초' in time;box(0,0,-.1,6.2,2.2,.2,'LA',.07);box(0,-.1,.03,6.2,1.15,.08,'RE' if kid_ else 'GR',.02)
    if far=='240km':
        [box(-2.9+i*.36,-.1,.08,.14,1.0,.05,'BR',.01) for i in range(17)];[box(0,y,.13,6.1,.06,.06,'LG',.01) for y in(-.42,.22)];_train(-1.2,-.1,.12,.95,1)
    elif kid_:[box(0,y,.075,6.1,.05,.02,'W',0) for y in(-.6,-.1,.4)];(man(-1.7,-.25,.07,'B' if far!='?' else 'Y',.95,'BL' if far!='?' else 'BR','SK','<>'));[tube([(-2.25-.0,-.35,z),(-2.7,-.35,z)],.03,'W',False) for z in(.45,.7,.95)]
    else:[box(-2.6+i*.75,-.1,.08,.4,.07,.02,'W',0) for i in range(8)];car(-1.4,-.1,'R',.08,1.35)
    for x,m in((-2.95,'B'),(2.85,'RR')):cyl(x,.55,.85,.05,1.7,'GR');poly([(0,0),(.55,-.2),(0,-.42)],0,.05,m,.01,(0,0,0),(x+.03,.55,1.68))
    [tree(x,.8,0,.75) for x in(-.4,1.6)];rayy((-2.7,.6,2.15),(2.8,.6,2.15),.055,'RR');tag(far,0,.45,2.65,.36,'W','N');tag(time,1.35,-.95,.35,.3,'N','W');return(.7,-8,2.4)
def three(*a):
    P=((0,1.45),(-1.7,-1.15),(1.7,-1.15));box(0,.45,.0,5.8,.16,5.0,'IV',.1)
    for (x,z),m in zip(P,('B','G','Y')):cyl(x,.3,z,1.02,.2,m,F,.05)
    x,z=P[0];y=-.1;box(x,y,z-.28,1.3,.5,.12,'W',.02);[cyl(x-.5+i*.2,y-.12,z-.02,.05,.46,'W') for i in range(6)];box(x,y+.05,z-.02,1.1,.3,.44,'LG',.01);box(x,y,z+.25,1.3,.5,.1,'W',.02);ball(x,y,z+.3,.34,'TL',(1,.7,.8))
    x,z=P[1];box(x,y,z+.02,1.15,.4,.7,'W',.03);box(x,y,z+.41,1.3,.5,.1,'DG',.02);[box(x+a,y-.21,z+b,.16,.03,.16,'B',.01) for a in(-.38,-.13,.13,.38) for b in(.2,-.08) if not(b<0 and abs(a)<.2)];box(x,y-.21,z-.18,.24,.04,.3,'BR',.01);tube([(x,y,z+.45),(x,y,z+.85)],.02,'GR',False);poly([(0,0),(.3,-.08),(0,-.2)],0,.03,'R',0,(0,0,0),(x+.02,y,z+.85))
    x,z=P[2];cyl(x,y,z+.12,.045,.85,'BR');cyl(x,y,z-.3,.26,.08,'BR',(0,0,0),.02);tube([(x-.52,y,z+.45),(x+.52,y,z+.45)],.04,'BR',False);[(tube([(x+q*.5,y,z+.45),(x+q*.5+d*.2,y,z+.08)],.012,'DK',False),lathe([(0,-.08),(.2,-.03),(.27,.06),(.24,.06),(0,-.02)],'RR',x+q*.5,y,z+.06)) for q in(-1,1) for d in(-1,1)];ball(x,y,z+.58,.07,'BR')
    [tag(t,x,-.12,z-.78,.27,'N','W') for t,(x,z) in zip(a,P)]
    def two(p,q):
        d=(Vector(q)-Vector(p)).normalized();c=(Vector(p)+Vector(q))/2;h=.42;u=c-d*h;v=c+d*h;tube([(u.x,.1,u.y),(v.x,.1,v.y)],.07,'O',False)
        for w,e in((v,d),(u,-d)):o=cyl(w.x+e.x*.1,.1,w.y+e.y*.1,.19,.3,'O',(0,0,0),.0,.0);o.rotation_euler=Vector((e.x,0,e.y)).to_track_quat('Z','Y').to_euler()
    two(P[0],P[1]);two(P[0],P[2]);two(P[1],P[2]);return(.5,-8,1.0)
PAL['TL']=(110,176,160)
# ---- 한살이와 먹이 사슬
def a_egg(x,y,z):leaf(x,y,z-.05,1.35,'G',.9);tube([(x-.5,y-.07,z-.42),(x+.5,y-.07,z+.36)],.018,'DG',False);[ball(x+a,y-.14,z+b,.12,'Y',(.85,.85,1.35)) for a,b in((-.2,.05),(.02,.2),(.14,-.02),(-.06,-.18))]
def a_worm(x,y,z):leaf(x,y+.05,z-.28,1.4,'DG',1.45);[ball(x-.5+i*.22,y-.15,z-.05+.12*sn(i*1.3),.19,('G','LA')[i%2]) for i in range(5)];ball(x+.6,y-.18,z+.12,.22,'G');[ball(x+.56+d*.1,y-.38,z+.17,.035,'BL') for d in(-1,1)];[tube([(x+.58+d*.06,y-.18,z+.3),(x+.62+d*.14,y-.18,z+.48)],.02,'DG') for d in(-1,1)]
def a_pupa(x,y,z):tube([(x-.7,y,z+.5),(x+.7,y,z+.62)],.07,'BR',False);lathe([(0,-.62),(.1,-.52),(.22,-.2),(.27,.12),(.2,.4),(.07,.55),(0,.56)],'LA',x,y-.1,z-.05);[tor(x,y-.1,z+h,r,.022,'G',(0,0,0)) for h,r in((-.36,.18),(-.2,.225),(-.04,.255))];tube([(x-.24,y-.12,z+.18),(x,y-.36,z+.1),(x+.24,y-.12,z+.18)],.015,'W')
def a_fly(x,y,z):
    for d in(-1,1):ball(x+d*.38,y,z+.2,.36,'W',(1.05,.2,1.0),(0,-d*.5,0));ball(x+d*.3,y,z-.28,.27,'YL2',(1,.2,1.1),(0,d*.5,0));ball(x+d*.55,y-.07,z+.38,.09,'DK',(1,.3,1));ball(x+d*.36,y-.07,z+.12,.055,'DK',(1,.3,1));tube([(x+d*.03,y-.1,z+.4),(x+d*.1,y-.1,z+.6),(x+d*.22,y-.1,z+.68)],.018,'DK')
    ball(x,y-.1,z,.1,'DK',(1,1,3.6));ball(x,y-.12,z+.4,.11,'DK')
def a_tad(x,y,z):ball(x-.25,y-.1,z,.34,'DK',(1.15,.9,.95));tube([(x,y-.1,z),(x+.35,y-.1,z+.14),(x+.6,y-.1,z-.1),(x+.85,y-.1,z+.08)],.09,'DK');ball(x+.4,y-.05,z+.04,.2,'GR',(1.8,.2,.9));ball(x-.42,y-.4,z+.1,.06,'W');ball(x-.43,y-.45,z+.1,.035,'BL');[tor(x+a,y,z+b,.07,.015,'WA') for a,b in((-.6,.45),(-.4,.6))]
def a_frog(x,y,z):ball(x,y,z-.15,.42,'G',(1.2,.9,.85));ball(x,y-.25,z-.22,.3,'IV',(1,.6,.8));ball(x,y-.08,z+.18,.34,'G',(1.2,.95,.75));[(ball(x+d*.24,y-.1,z+.42,.14,'G'),ball(x+d*.24,y-.21,z+.44,.075,'BL'),ball(x+d*.5,y-.1,z-.35,.22,'DG',(.8,1.2,.8)),ball(x+d*.28,y-.45,z-.5,.12,'G',(1.3,1,.5))) for d in(-1,1)];tube([(x-.24,y-.4,z+.12),(x,y-.43,z+.06),(x+.24,y-.4,z+.12)],.02,'BL')
def a_rice(x,y,z):
    for i,a in enumerate((-.42,-.2,0,.2,.42)):
        tube([(x+a*.2,y,z-.65),(x+a*.7,y,z),(x+a*1.5,y,z+.45),(x+a*2.0+(.1 if a>=0 else -.1),y,z+.25)],.03,'DG');[ball(x+a*(1.35+.12*k)+(.02*k if a>=0 else -.02*k),y-.05,z+.52-.1*k,.07,'GO',(.8,.8,1.35),(0,a,0)) for k in range(4)]
    box(x,y,z-.68,.8,.35,.1,'BR',.04)
def a_hop(x,y,z):ball(x+.08,y,z,.22,'G',(2.5,.8,.9),(0,.12,0));ball(x-.48,y,z+.12,.24,'G',(.95,.9,1.1));ball(x-.55,y-.2,z+.2,.06,'BL');ball(x+.2,y-.15,z+.08,.17,'LA',(2.7,.35,.75),(0,.15,0));tube([(x+.0,y-.2,z-.05),(x+.4,y-.26,z+.48),(x+.62,y-.26,z-.42)],.055,'DG',False);[tube([(x+a,y-.15,z-.12),(x+a-.1,y-.22,z-.42)],.035,'DG',False) for a in(-.4,-.15)];[tube([(x-.55,y+d,z+.32),(x-.72,y+d,z+.55),(x-.95,y+d,z+.6)],.018,'DG') for d in(-.08,.08)]
def a_snake(x,y,z):tube([(x+.72,y,z-.5),(x+.2,y,z-.62),(x-.55,y,z-.5),(x-.55,y,z-.18),(x+.5,y,z-.22),(x+.6,y,z+.12),(x-.1,y,z+.2),(x-.42,y,z+.3)],.13,'CO');ball(x-.45,y-.03,z+.36,.21,'CO',(1.3,1,.85));[ball(x-.5+d*.12,y-.2,z+.44,.045,'BL') for d in(-1,1)];tube([(x-.68,y-.1,z+.32),(x-.9,y-.12,z+.3)],.02,'RR')
AN={'알':a_egg,'애벌레':a_worm,'번데기':a_pupa,'나비':a_fly,'올챙이':a_tad,'개구리':a_frog,'벼':a_rice,'메뚜기':a_hop,'뱀':a_snake}
def flow(*a):
    n=len(a);P=[(-2.5,0),(0,0),(2.5,0)] if n==3 else[(-1.55,1.45),(1.55,1.45),(1.55,-1.45),(-1.55,-1.45)]
    for i,(t,(x,z)) in enumerate(zip(a,P)):
        cyl(x,.3,z,1.02,.18,'W' if t!='?' else 'P',F,.05);tor(x,.2,z,1.0,.05,'BL2' if t!='?' else 'RR')
        if t=='?':ask(x,-.0,z,.5)
        else:AN[t](x,-.0,z+.14);tag(t,x,-.2,z-1.0,.27,'N','W')
        if i:
            q=Vector(P[i-1]);d=(Vector((x,z))-q).normalized();c=(Vector((x,z))+q)/2;rayy((c.x-d.x*.3,.2,c.y-d.y*.3),(c.x+d.x*.34,.2,c.y+d.y*.34),.07,'O')
    return(.4,-8,.8)
SLUG={'world c 러시아':'world-ru','world c 칠레':'world-cl','world c 이탈리아':'world-it','world c 뉴질랜드':'world-nz','world c 인도':'world-in','dir 동':'dir-e','dir 서':'dir-w','dir 남':'dir-s','dir 북':'dir-n','flow 벼 메뚜기 개구리 뱀':'flow-food','flow 알 ? 번데기 나비':'flow-worm','flow 알 애벌레 번데기 ?':'flow-adult','flow ? 올챙이 개구리':'flow-frog','three 국회 정부 법원':'three','run 120km 2시간':'run-car','run 240km 3시간':'run-train','run 50m 10초':'run-kid','run ? 5초':'run-ask'}
def slug(s):return SLUG.get(s) or s.replace(' ','-')
if __name__=='__main__':
    import sys
    out,size,smp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);Path(out).mkdir(exist_ok=True)
    for q in sys.argv[4:]:k,*a=q.split(' ');kit.render(lambda:globals()[k](*a),f'{out}/{slug(q)}.png',size,smp);print('OK',q)
