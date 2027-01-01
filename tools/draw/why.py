# 까닭 문제의 그림: 만들어 둔 모형을 크기를 맞추어 한 장면에 놓습니다. 장면은 why.txt에 한 줄씩 있습니다
# 쓰기: python why.py 0 2 560 24 <나올 폴더> [이름 ...]   이름을 안 쓰면 모두
#   모형이름 x z 크기 [y=뒤로]      models.py부터 line.py까지의 모형을 그 크기(가로와 높이 가운데 큰 쪽)로 놓음. z는 바닥 높이
#   나머지는 아래 OWN에 있는 말
import sys,time
from pathlib import Path
import line,kit
from line import *
from line import _star
from mathutils import Vector,Matrix
from english import _ban
from history import helmetman
import builtins;globals().update({k:getattr(builtins,k) for k in builtins.dir(builtins) if k[0]!='_'})
HERE=Path(__file__).parent
PAL.update(NV=(44,58,108),MGR=(120,126,140))
def grab(fn):
    S=bpy.context.scene;old=set(S.objects);fn();return [o for o in S.objects if o not in old]
def span(new):
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[]
    for o in new:
        if o.type in('MESH','CURVE'):
            e=o.evaluated_get(dg);P+=[e.matrix_world@Vector(c) for c in e.bound_box]
    return [min(p[i] for p in P) for i in range(3)],[max(p[i] for p in P) for i in range(3)]
def use(fn,x,z,size,y=0):
    new=grab(fn);a,b=span(new);k=size/max(b[0]-a[0],b[2]-a[2])
    X=Matrix.Translation((x,y,z))@Matrix.Scale(k,4)@Matrix.Translation((-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]))
    for o in new:
        if o.parent is None:o.matrix_world=X@o.matrix_world
def D(n):return [float(v) for v in n]
def flake(x,y,z,r):[tube([(x-r*cs(a),y,z-r*sn(a)),(x+r*cs(a),y,z+r*sn(a))],r*.14,'WA',False) for a in(0,PI/3,2*PI/3)]
def snow(y,x,z,s=1):x,z,s=D((x,z,s));[flake(x+a*s,y,z+b*s,.14*s) for a,b in((-.5,.1),(0,-.25),(.5,.15),(-.15,.45),(.3,-.55),(-.55,-.5))]
def wv(y,x,z,s=1,m='O'):
    x,z,s=D((x,z,s));[tube([(x+(.15+.2*i)*s*cs(a)-.3*s,y,z+(.15+.2*i)*s*sn(a)) for a in(-.8,-.4,0,.4,.8)],.045*s,m) for i in(1,2,3)]
def wind(y,x,z,s=1,m='WA'):x,z,s=D((x,z,s));[tube([(x-.6*s,y,z+d*s),(x-.2*s,y,z+d*s+.1*s),(x+.2*s,y,z+d*s-.1*s),(x+.6*s,y,z+d*s)],.05*s,m) for d in(-.3,0,.3)]
def heat(y,x,z,s=1,m='R'):x,z,s=D((x,z,s));[tube([(x+d*s,y,z),(x+d*s+.1*s,y,z+.25*s),(x+d*s-.1*s,y,z+.5*s),(x+d*s,y,z+.75*s)],.045*s,m) for d in(-.35,0,.35)]
def mag(y,x,z,r):x,z,r=D((x,z,r));tor(x,y,z,r,r*.14,'N');ball(x,y,z,r*.96,'ICE',(1,.06,1),(0,0,0),.1);tube([(x+r*.72,y,z-r*.72),(x+r*1.6,y,z-r*1.6)],r*.16,'BR',False)
def clk(y,x,z,r):
    x,z,r=D((x,z,r));cyl(x,y,z,r,r*.3,'B',F,.04);cyl(x,y-r*.16,z,r*.82,.03,'W',F);tube([(x,y-r*.22,z),(x,y-r*.22,z+r*.6)],r*.05,'BL',False);tube([(x,y-r*.22,z),(x+r*.4,y-r*.22,z-r*.1)],r*.07,'BL',False);[ball(x+r*.68*sn(i*PI/6),y-r*.19,z+r*.68*cs(i*PI/6),r*.045,'DK') for i in range(12)]
def no(y,x,z,s):x,z,s=D((x,z,s));_ban(x,y-.5,z,s/2)
def person(sad):
    def f(y,x,z,s,c='B',h='BL',arms=''):man(float(x),y,float(z),c,float(s),h,'SK',arms.replace('-',''),sad)
    return f
def scl(y,x,z,w):x,z,w=D((x,z,w));box(x,y,z+w*.16,w,w*.7,w*.3,'B',.06);box(x,y-w*.36,z+w*.16,w*.5,.03,w*.16,'W',.02);box(x,y,z+w*.34,w*.95,w*.66,w*.06,'LG',.02)
def fish(y,x,z,s,m='B'):
    x,z,s=D((x,z,s));ball(x,y,z,s*.3,m,(1.55,.6,.85));poly([(0,0),(-.3*s,.25*s),(-.3*s,-.25*s)],0,.1*s,m,.03,(0,0,0),(x-.38*s,y,z));ball(x+.28*s,y-.14*s,z+.06*s,.045*s,'BL');poly([(-.1*s,0),(.12*s,0),(-.08*s,.18*s)],0,.06*s,'Y',.02,(0,0,0),(x,y,z+.22*s))
def worm(y,x,z,s,m='G'):x,z,s=D((x,z,s));[ball(x-.4*s+i*.19*s,y,z+.14*s+.07*s*(i%2),.14*s,m) for i in range(5)];ball(x+.52*s,y-.02,z+.22*s,.17*s,'DG');[ball(x+.52*s+d*.07*s,y-.16*s,z+.25*s,.025*s,'BL') for d in(-1,1)]
def cactus(y,x,z,s):x,z,s=D((x,z,s));cyl(x,y,z+.5*s,.17*s,1.0*s,'DG',(0,0,0),.15*s);[tube([(x+d*.1*s,y,z+a*s),(x+d*.4*s,y,z+a*s),(x+d*.4*s,y,z+(a+.35)*s)],.09*s,'DG') for d,a in((-1,.35),(1,.5))];[tube([(x+a*s,y-.17*s,z+b*s),(x+a*s*1.6,y-.25*s,z+b*s+.04)],.012,'W',False) for a in(-.08,0,.08) for b in(.2,.45,.7,.9)]
def cooker(y,x,z,s):x,z,s=D((x,z,s));cyl(x,y,z+.35*s,.5*s,.7*s,'W',(0,0,0),.1*s);cyl(x,y,z+.76*s,.47*s,.14*s,'R',(0,0,0),.06*s);box(x,y,z+.88*s,.3*s,.12*s,.1*s,'DK',.03);box(x,y-.5*s,z+.35*s,.4*s,.06,.3*s,'DK',.03);ball(x,y-.54*s,z+.35*s,.07*s,'O')
def tv(y,x,z,s,m='B'):x,z,s=D((x,z,s));box(x,y,z+.5*s,1.1*s,.16,.75*s,'DK',.06);box(x,y-.1,z+.5*s,.98*s,.03,.63*s,m,.03);man(x-.1*s,y-.16,z+.2*s,'W',.38*s,'BL');box(x+.3*s,y-.14,z+.6*s,.26*s,.03,.2*s,'Y',.02);box(x,y,z+.06*s,.5*s,.3,.08*s,'DK',.02)
def kiosk(y,x,z,s):x,z,s=D((x,z,s));box(x,y,z+.15*s,.35*s,.25,.3*s,'DK',.03);box(x,y,z+.65*s,.6*s,.2,.75*s,'DK',.05);box(x,y-.11,z+.65*s,.52*s,.03,.66*s,'W',.02);[box(x+(i-.5)*.24*s,y-.14,z+.82*s-j*.2*s,.18*s,.03,.14*s,c,.02) for (i,j),c in zip([(a,b) for a in(0,1) for b in(0,1,2)],('R','Y','G','O','B','P'))]
def bul(y,x,z,s,m='Y'):x,z,s=D((x,z,s));ball(x,y,z+.62*s,.36*s,m);cyl(x,y,z+.25*s,.16*s,.28*s,'GR',(0,0,0),.03,.2*s);cyl(x,y,z+.07*s,.13*s,.1*s,'DK');[tube([(x+.5*s*cs(a),y,z+.62*s+.5*s*sn(a)),(x+.66*s*cs(a),y,z+.62*s+.66*s*sn(a))],.03*s,'O',False) for a in(0,PI/4,PI/2,3*PI/4,PI)] if m=='Y' else None
def pan(y,x,z,w):x,z,w=D((x,z,w));box(x,y,z+w*.32,w,.1,w*.55,'W',.03,(-.5,0,0));[box(x+(i-1.5)*w*.235,y-.06-(.5-j)*-.0,z+w*.32+(j-.5)*w*.2,w*.21,.1,w*.19,'N',.015,(-.5,0,0)).__setattr__('location',(x+(i-1.5)*w*.235,y-.05+(j-.5)*w*.11,z+w*.33+(j-.5)*w*.21)) for i in range(4) for j in(0,1)];[box(x+d*w*.3,y+.1,z+w*.08,.08,.08,w*.2,'GR',.02) for d in(-1,1)]
def wmap(y,x,z,w):x,z,w=D((x,z,w));box(x,y,z+w*.32,w,.1,w*.62,'B',.05);[ball(x+a*w,y-.06,z+w*.32+b*w,c*w,'G',(e,.15,1)) for a,b,c,e in((-.3,.1,.1,1.3),(-.2,-.1,.07,.8),(.05,.1,.08,1.2),(.05,-.06,.08,.8),(.27,.1,.12,1.5),(.34,-.15,.05,1.3),(-.12,.24,.07,1.6))]
def cps(y,x,z,r):x,z,r=D((x,z,r));cyl(x,y,z,r,.25,'GO',F,.05);cyl(x,y-.13,z,r*.86,.03,'W',F);poly([(-.14*r,0),(.14*r,0),(0,.68*r)],0,.05,'R',.01,(0,.6,0),(x,y-.18,z));poly([(-.14*r,0),(.14*r,0),(0,-.68*r)],0,.05,'B',.01,(0,.6,0),(x,y-.18,z));ball(x,y-.2,z,.07*r,'DK');[ball(x+.74*r*cs(i*PI/2),y-.15,z+.74*r*sn(i*PI/2),.04*r,'DK') for i in range(4)]
def xy(y,x,z,s):x,z,s=D((x,z,s));[box(x+(i-2.5)*.16*s,y,z+.16*s,.13*s,(.75-.08*i)*s,.06*s,m,.02) for i,m in enumerate(('R','O','Y','G','B','PU'))];[box(x,y+d*.2*s,z+.07*s,1.02*s,.07*s,.1*s,'BR',.02,(0,0,-d*.08)) for d in(-1,1)];tube([(x+.55*s,y-.5*s,z+.55*s),(x+.38*s,y-.1*s,z+.25*s)],.02*s,'LB',False);ball(x+.38*s,y-.1*s,z+.25*s,.055*s,'R')
def basin(y,x,z,r,m='W',q='WA'):x,z,r=D((x,z,r));lathe([(0,0),(.75*r,0),(r,.55*r),(.93*r,.55*r),(.7*r,.08*r),(0,.08*r)],m,x,y,z);cyl(x,y,z+.4*r,.88*r,.05,q,(0,0,0),.01)
def beam(y,x,z,w,a,m='LB'):x,z,w,a=D((x,z,w,a));box(x,y,z,w,.5,.13,m,.04,(0,a*PI/180,0))
def tri(y,x,z,s,m='GR'):x,z,s=D((x,z,s));poly([(-.5*s,0),(.5*s,0),(0,s)],0,.6,m,.04,(0,0,0),(x,y,z))
def slope(y,x,z,w,h,m='LB'):x,z,w,h=D((x,z,w,h));poly([(-w/2,0),(w/2,0),(w/2,h)],0,1.3,m,.05,(0,0,0),(x,y,z))
def pebbles(y,x,z,s,m='LG'):x,z,s=D((x,z,s));[ball(x+a*s,y+c*s,z+.1*s,r*s,k,(1.25,1,.7)) for a,c,r,k in((-.5,0,.17,'GR'),(-.15,-.25,.14,'RK'),(.2,-.05,.2,m),(.55,-.25,.13,'GR'),(.05,.35,.15,'RK'),(.6,.25,.16,m))]
def trail(y,x,z,s):x,z,s=D((x,z,s));[tube([(x+r*s*cs(t+a),y,z+r*s*sn(t+a)) for t in(0,.2,.4,.6,.8)],.022*s,'Y') for r,a in((.3,.2),(.3,2.3),(.55,1.1),(.55,2.5),(.8,.3),(.8,1.6),(1.05,1.0),(1.05,2.2))];ball(x,y,z,.06*s,'W')
def coinp(y,x,z,n):coins(float(x),y,float(z),int(float(n)),.32)
def block(y,x,z,w,h,m='LB',d=None):x,z,w,h=D((x,z,w,h));box(x,y,z+h/2,w,float(d) if d else min(w,h,.8),h,m,.05)
def wat(y,x,z,w,d):x,z,w,d=D((x,z,w,d));box(x,y,z-.08,w,d,.2,'WA',.05);[tube([(x+a*w-.25,y-d*b,z+.05),(x+a*w,y-d*b,z+.09),(x+a*w+.25,y-d*b,z+.05)],.025,'W') for a,b in((-.3,.42),(.1,.36),(.34,.44))]
def net(y,x,z,r,a=.22):x,z,r=D((x,z,r));ball(x,y,z,r,'ICE',(1,1,1),(0,0,0),float(a))
def bst(y,x,z,s,m='LB',ear='deer'):
    x,z,s=D((x,z,s));ball(x,y,z+.62*s,.3*s,m,(1.35,.8,.85));[cyl(x+a*s,y+b*s,z+.22*s,.055*s,.46*s,m,(0,0,0),.02) for a in(-.26,.24) for b in(-.12,.12)];tube([(x+.28*s,y,z+.7*s),(x+.42*s,y,z+1.0*s)],.1*s,m,False);ball(x+.48*s,y-.03*s,z+1.06*s,.17*s,m,(1.2,.95,.95));ball(x+.67*s,y-.05*s,z+1.03*s,.04*s,'BL');ball(x+.54*s,y-.18*s,z+1.11*s,.028*s,'BL')
    if ear=='fox':[poly([(-.13*s,0),(.13*s,0),(d*.05*s,.42*s)],0,.06*s,m,.02,(0,d*.3,0),(x+.45*s+d*.12*s,y,z+1.15*s)) for d in(-1,1)];tube([(x-.38*s,y,z+.65*s),(x-.65*s,y,z+.75*s),(x-.8*s,y,z+1.0*s)],.11*s,m)
    else:
        [ball(x+.42*s+d*.14*s,y,z+1.2*s,.07*s,m,(1.5,.5,.8),(0,-d*.5,0)) for d in(-1,1)];ball(x-.4*s,y,z+.72*s,.07*s,'W')
        [tube([(x+.44*s+d*.05*s,y,z+1.18*s),(x+.44*s+d*.15*s,y,z+1.42*s),(x+.44*s+d*.1*s,y,z+1.6*s)],.025*s,'BR') for d in(-1,1)];[tube([(x+.44*s+d*.14*s,y,z+1.38*s),(x+.44*s+d*.26*s,y,z+1.52*s)],.022*s,'BR',False) for d in(-1,1)]
def paper(y,x,z,w,d):x,z,w,d=D((x,z,w,d));box(x,y,z+.03,w,d,.07,'IV',.02)
def jar(y,x,z,s,m='LB'):x,z,s=D((x,z,s));lathe([(0,0),(.16*s,.04*s),(.42*s,.5*s),(.44*s,.72*s),(.36*s,.72*s),(.34*s,.5*s),(0,.3*s)],m,x,y,z);cyl(x,y,z+.6*s,.37*s,.05,'WA');[tor(x,y,z+h*s,r*s,.02*s,'BR',(0,0,0)) for h,r in((.5,.43),(.62,.45))]
def drn(y,x,z,s):
    x,z,s=D((x,z,s));box(x,y,z,.5*s,.4*s,.2*s,'DK',.06);cyl(x,y-.12*s,z-.16*s,.09*s,.14*s,'N');[(tube([(x,y,z),(x+a*.55*s,y+b*.3*s,z+.1*s)],.04*s,'GR',False),cyl(x+a*.55*s,y+b*.3*s,z+.2*s,.28*s,.025*s,'LG')) for a in(-1,1) for b in(-1,1)]
def rocks(y,x,z,s):x,z,s=D((x,z,s));[box(x+a*s,y+c*s,z+d*.4*s,d*s,d*.9*s,d*.8*s,m,.01,(r,r*1.5,r*2)) for a,c,d,m,r in((-.45,0,.4,'GR',.3),(.0,-.2,.3,'RK',-.35),(.45,.05,.42,'GR',.5),(.1,.25,.34,'RK',.2))]
def orb(y,x,z,r,sun='L'):
    x,z,r=D((x,z,r));tor(x,y,z,r,.025,'GR')
    for i in range(8):
        a=i*PI/4;u,v=x+r*cs(a),z+r*sn(a);ball(u,y,v,.2,'DK');ball(u-.035,y-.03,v,.19,'Y')
def iceb(y,x,z,s):x,z,s=D((x,z,s));[box(x+a*s,y+c*s,z+h*s/2-.05,b*s,b*.8*s,h*s,'W',.04,(0,0,r)) for a,c,b,h,r in((-.35,0,.7,.45,.1),(.35,-.15,.55,.25,-.2),(.25,.35,.45,.5,.3))]
def terr(y,x,z,w):x,z,w=D((x,z,w));[(box(x+i*w*.1,y+i*w*.07,z+(.08+i*.15)*w,w*(1-i*.2),w*(.62-i*.1),w*.16,'BR',.02),box(x+i*w*.1,y+i*w*.07-.01,z+(.165+i*.15)*w,w*(.97-i*.2),w*(.6-i*.1),w*.03,'Y' if i%2 else 'G',.01)) for i in range(4)]
def gauge(y,x,z,s):x,z,s=D((x,z,s));box(x,y,z+.25*s,.7*s,.6*s,.5*s,'RK',.03);cyl(x,y,z+.85*s,.2*s,.75*s,'DK',(0,0,0),.02);[tor(x,y,z+h*s,.21*s,.025*s,'GR',(0,0,0)) for h in(.6,.88,1.2)];cyl(x,y,z+1.225*s,.16*s,.02,'WA')
def dial(y,x,z,s):x,z,s=D((x,z,s));[box(x+d*.35*s,y,z+.15*s,.12*s,.12*s,.3*s,'DK',.02) for d in(-1,1)];lathe([(0,0),(.35*s,.08*s),(.55*s,.38*s),(.49*s,.38*s),(.3*s,.14*s),(0,.1*s)],'GO',x,y,z+.25*s);tube([(x,y+.35*s,z+.45*s),(x,y-.1*s,z+.62*s)],.03*s,'DK',False);[tor(x,y,z+h*s,r*s,.008*s,'DK',(0,0,0)) for h,r in((.5,.42),(.58,.48))]
def heater(y,x,z,s):x,z,s=D((x,z,s));box(x,y,z+.45*s,.9*s,.4*s,.75*s,'GR',.08);box(x,y-.19*s,z+.48*s,.74*s,.06,.5*s,'DK',.03);[tube([(x-.3*s,y-.25*s,z+h*s),(x+.3*s,y-.25*s,z+h*s)],.045*s,'O',False) for h in(.33,.48,.63)];[box(x+d*.35*s,y,z+.04*s,.12*s,.4*s,.1*s,'DK',.02) for d in(-1,1)]
def dirt(y,x,z,s):x,z,s=D((x,z,s));lathe([(0,.5*s),(.25*s,.38*s),(.5*s,.12*s),(.62*s,0),(0,0)],'BR',x,y,z);[ball(x+a*s,y-.3*s,z+h*s,.06*s,'MU') for a,h in((-.3,.12),(.1,.18),(.35,.1),(-.05,.3))]
def spade(y,x,z,s):x,z,s=D((x,z,s));tube([(x-.5*s,y,z+.6*s),(x+.2*s,y,z)],.05*s,'LB',False);box(x+.38*s,y,z-.13*s,.45*s,.3*s,.07*s,'GR',.03,(0,.7,0));ball(x+.4*s,y,z+.02*s,.2*s,'BR',(1.2,.8,.7))
def fox(y,x,z,s):
    x,z,s=D((x,z,s));ball(x,y,z+.36*s,.24*s,'O',(1.5,.85,.9));[cyl(x+a*s,y+b*s,z+.12*s,.055*s,.26*s,'O',(0,0,0),.02) for a in(-.22,.22) for b in(-.1,.1)]
    hx,hz=x+.42*s,z+.62*s;ball(hx,y-.05*s,hz,.22*s,'O',(1.1,.95,.95));ball(hx+.12*s,y-.2*s,hz-.07*s,.11*s,'IV',(1.1,1,.8));ball(hx+.15*s,y-.31*s,hz-.05*s,.035*s,'BL');[ball(hx+d*.1*s,y-.25*s,hz+.05*s,.03*s,'BL') for d in(-.5,1.2)]
    for d in(-1,1):poly([(-.15*s,0),(.15*s,0),(d*.1*s,.55*s)],0,.07*s,'O',.03,(0,d*.25,0),(hx+d*.15*s,y,hz+.12*s));poly([(-.09*s,0),(.09*s,0),(d*.07*s,.4*s)],0,.03*s,'P',.01,(0,d*.25,0),(hx+d*.15*s,y-.05*s,hz+.17*s))
    tube([(x-.3*s,y,z+.4*s),(x-.55*s,y,z+.38*s),(x-.72*s,y,z+.6*s)],.11*s,'O');ball(x-.74*s,y,z+.66*s,.12*s,'IV')
def whouse(y,x,z,s):
    x,z,s=D((x,z,s));[box(x+d*.5*s,y+e*.3*s,z+.12*s,.09*s,.09*s,.28*s,'BR',.01) for d in(-1,1) for e in(-1,1)];box(x,y,z+.3*s,1.3*s,.9*s,.1*s,'LB',.02);box(x,y,z+.68*s,1.1*s,.7*s,.7*s,'SA',.02)
    [(box(x+d*.28*s,y-.36*s,z+.72*s,.4*s,.03,.46*s,'DK',.01),box(x+d*.28*s-.17*s*d-.15*s*d,y-.44*s,z+.72*s,.05*s,.16*s,.46*s,'BR',.01)) for d in(-1,1)];poly([(-.85*s,0),(.85*s,0),(0,.55*s)],0,1.1*s,'G',.03,(0,0,0),(x,y,z+1.02*s))
def rice(y,x,z,s):x,z,s=D((x,z,s));lathe([(0,0),(.2*s,0),(.45*s,.3*s),(.4*s,.3*s),(0,.1*s)],'W',x,y,z);ball(x,y,z+.28*s,.4*s,'IV',(1,1,.6))
def hang(y,x,z,s):
    x,z,s=D((x,z,s));[box(x+d*.95*s,y,z+.7*s,.07*s,.07*s,1.4*s,'BR',.02) for d in(-1,1)];tube([(x-.95*s,y,z+1.3*s),(x+.95*s,y,z+1.3*s)],.02*s,'GR',False)
    [(box(x+a*s,y,z+.9*s,.5*s,.03,.75*s,m,.01),box(x+a*s-.15*s,y-.04,z+1.29*s,.05*s,.05,.12*s,'O',.01),box(x+a*s+.15*s,y-.04,z+1.29*s,.05*s,.05,.12*s,'O',.01)) for a,m in((-.6,'B'),(0,'Y'),(.6,'P'))]
def heap(y,x,z,s):x,z,s=D((x,z,s));lathe([(0,0),(.4*s,0),(.52*s,.4*s),(.46*s,.4*s),(.3*s,.08*s),(0,.08*s)],'LB',x,y,z);[ball(x+a*s,y+c*s,z+h*s,.22*s,m,(1.2,1,.8)) for a,c,h,m in((-.2,0,.42,'B'),(.18,-.1,.42,'Y'),(.02,.1,.58,'P'))]
OWN={'hm':lambda y,x,z,s,m:helmetman(float(x),y,float(z),m,float(s)),'fire':lambda y,x,z,s:fire(float(x),y,float(z),float(s)),'hmagp':lambda y,x,z,s:use(lambda:hmag(0,0,0,1),float(x),float(z),float(s),y),'>':lambda y,x,z,s,m='O',a=0:arrow(float(x),y-.35,float(z),float(s),m,float(a)*PI/180),'q':lambda y,x,z,s,m='O':quest(float(x),y-.35,float(z),float(s),m),'g':lambda y,w,d,m='LG':ground(m,float(w),float(d),.2,-.11),
 'm':person(False),'ms':person(True),'sun':lambda y,x,z,r:sunn(float(x),y+.3,float(z),float(r)),'cloud':lambda y,x,z,s,m='W':cloud(float(x),y+.2,float(z),float(s),m),'drop':lambda y,x,z,s:drop(float(x),y-.1,float(z),float(s)),
 'heart':lambda y,x,z,s:heart(float(x),y-.2,float(z),float(s)),'star':lambda y,x,z,s:_star(float(x),y-.2,float(z),float(s)),'tree':lambda y,x,z,s:tree(float(x),y,float(z),float(s)),'house':lambda y,x,z,s,m='W',r='O':house(float(x),y,float(z),float(s),m,r),
 'glo':lambda y,x,z,r:globe(float(x),y,float(z),float(r)),'car':lambda y,x,z,s,m='R':car(float(x),y,m,float(z),float(s)),'bub':lambda y,x,z,w,h,m='W',side=-1:bubble(float(x),y-.1,float(z),float(w),float(h),m,int(side)),
 'ball':lambda y,x,z,r,m='W':ball(float(x),y,float(z),float(r),m),'ring':lambda y,x,z,r,m='GO':tor(float(x),y,float(z),float(r),float(r)*.16,m),'mount':lambda y,x,z,s,m='DG':mount(float(x),y,float(z),float(s),m),'flw':lambda y,x,z,s,m='Y':flower(float(x),y,float(z),float(s),m),
 'gls':lambda y,x,z,r,h,m='WA':glass(float(x),y,float(z),float(r),float(h),m,.7),'line':lambda y,x,z,u,w,r=.04,m='BR':tube([(float(x),y,float(z)),(float(u),y,float(w))],float(r),m,False),'coin':coinp,'box':block}
OWN.update({f.__name__:f for f in(hang,heap,jar,drn,rocks,orb,iceb,terr,gauge,dial,heater,dirt,spade,fox,whouse,rice,snow,wv,wind,heat,mag,clk,no,scl,fish,worm,cactus,cooker,tv,kiosk,bul,pan,wmap,cps,xy,basin,beam,tri,slope,pebbles,trail,wat,net,bst,paper)})
SCENE=dict(l.split(':',1) for l in (HERE/'why.txt').read_text().splitlines() if ':' in l and l[0]!='#')
def scene(name):
    def f():
        view=None
        for it in SCENE[name].split(';'):
            w=it.split()
            if not w:continue
            y=0
            if w[-1].startswith('y='):y=float(w.pop()[2:])
            if w[0]=='view':view=tuple(D(w[1:]));continue
            if w[0] in OWN:OWN[w[0]](y,*w[1:])
            else:use(getattr(line,w[0]),*D(w[1:]),y)
        return view or (1.3,-8,2.3)
    return f
if __name__=='__main__':
    bad=[(n,i) for n,t in SCENE.items() for i in t.split(';') if i.split() and i.split()[0]!='view' and i.split()[0] not in OWN and not hasattr(line,i.split()[0])]
    if bad:print('없는 모형',bad);sys.exit(1)
    part,n,size,smp,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5];Path(out).mkdir(exist_ok=True)
    for k in [k for k in(sys.argv[6:] or SCENE) if not Path(f'{out}/{k}.png').exists()][part::n]:
        t=time.time()
        try:kit.render(scene(k),f'{out}/{k}.png',size,smp);print('OK',k,round(time.time()-t,1),flush=True)
        except Exception as e:print('ERR',k,repr(e),flush=True)
