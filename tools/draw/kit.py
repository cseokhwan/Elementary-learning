import bpy,math,random,sys
from mathutils import Vector
PI=math.pi
LENS=70 # 도형처럼 각과 길이가 반듯해야 하는 그림은 shape.py가 더 길게 바꿉니다
def lin(c): return [(v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in c]
PAL=dict(R=(238,104,98),B=(92,156,222),Y=(255,204,84),G=(120,192,112),DG=(74,148,92),W=(248,245,238),N=(58,84,122),BR=(150,98,60),LB=(214,164,110),GR=(168,176,186),LG=(208,214,222),DK=(66,72,86),SK=(250,214,184),WA=(128,194,236),P=(250,170,185),O=(250,154,74),PU=(164,136,214),RK=(166,150,136),SA=(246,222,164),GO=(236,184,72),MU=(156,122,82),CO=(206,120,66),ICE=(222,240,252),BL=(44,44,54))
MATS={}
def M(k,a=1):
    if not isinstance(k,str): return k
    key=(k,a)
    if key in MATS: return MATS[key]
    x=bpy.data.materials.new(k);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(PAL[k]),1);b.inputs['Roughness'].default_value=.3 if k in('GO','WA','ICE') else .48
    b.inputs['Coat Weight'].default_value=.15;b.inputs['Alpha'].default_value=a
    if a<1:b.inputs['Roughness'].default_value=.1
    MATS[key]=x;return x
def fin(o,m,bev=0,a=1):
    o.data.materials.append(M(m,a))
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE'
    for p in o.data.polygons:p.use_smooth=True
    if a<1:o.visible_shadow=False
    return o
def box(x,y,z,sx,sy,sz,m,bev=.05,rot=(0,0,0),a=1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=rot;return fin(o,m,min(bev,min(sx,sy,sz)*.45),a)
def cyl(x,y,z,r,d,m,rot=(0,0,0),bev=.03,r2=None,a=1,n=64):
    bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r if r2 is None else r2,depth=d,location=(x,y,z),vertices=n);o=bpy.context.object;o.rotation_euler=rot;return fin(o,m,min(bev,d*.4,r*.4),a)
def tor(x,y,z,R,r,m,rot=(PI/2,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=(x,y,z),rotation=rot,major_segments=64,minor_segments=16);return fin(bpy.context.object,m)
def ball(x,y,z,r,m,sc=(1,1,1),rot=(0,0,0),a=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=40,ring_count=20);o=bpy.context.object;o.scale=sc;o.rotation_euler=rot;return fin(o,m,0,a)
def tube(pts,r,m,smooth=True):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True
    if smooth and len(pts)>2:
        s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=min(4,len(pts));s.resolution_u=16
    else: s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    o=bpy.data.objects.new('t',c);bpy.context.scene.collection.objects.link(o);c.materials.append(M(m));return o
def poly(pts,y,d,m,bev=.04,rot=(0,0,0),loc=None):
    n=len(pts);v=[(x,y-d/2,z) for x,z in pts]+[(x,y+d/2,z) for x,z in pts]
    f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    e=bpy.data.meshes.new('p');e.from_pydata(v,[],f);o=bpy.data.objects.new('p',e);bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o
    import bmesh;bm=bmesh.new();bm.from_mesh(e);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(e);bm.free()
    o.rotation_euler=rot
    if loc:o.location=loc
    return fin(o,m,bev)
def lathe(prof,m,x=0,y=0,z=0,a=1,rot=(0,0,0),n=64):
    v=[];f=[];k=len(prof)
    for i in range(n):
        t=2*PI*i/n
        for r,h in prof:v.append((r*math.cos(t),r*math.sin(t),h))
    for i in range(n):
        for j in range(k-1):
            q=(i+1)%n;f.append([i*k+j,q*k+j,q*k+j+1,i*k+j+1])
    e=bpy.data.meshes.new('l');e.from_pydata(v,[],f);o=bpy.data.objects.new('l',e);bpy.context.scene.collection.objects.link(o)
    import bmesh;bm=bmesh.new();bm.from_mesh(e);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(e);bm.free()
    o.location=(x,y,z);o.rotation_euler=rot;return fin(o,m,0,a)
def tree(x,y,z,s=1,k='DG'):
    cyl(x,y,z+.15*s,.07*s,.3*s,'BR');ball(x,y,z+.55*s,.33*s,k,(1,1,1.15));ball(x+.12*s,y-.1*s,z+.42*s,.2*s,k)
def peg(x,y,z,m,s=1,hair='BR',face=True):
    cyl(x,y,z+.38*s,.3*s,.76*s,m,(0,0,0),.1*s,.2*s);ball(x,y,z+.98*s,.27*s,'SK')
    ball(x,y+.05*s,z+1.05*s,.275*s,hair,(1.02,.95,.92))
    if face:
        for d in(-.09,.09):ball(x+d*s,y-.255*s,z+.98*s,.03*s,'BL')
        for d in(-.16,.16):ball(x+d*s,y-.215*s,z+.9*s,.04*s,'P',(1,.4,.7))
def glass(x,y,z,r,h,liq=None,fill=.7,r2=None):
    r2=r2 or r
    lathe([(0,0),(r,0),(r2,h),(r2-.05,h),(r-.05,.06),(0,.06)],'ICE',x,y,z,.16);tor(x,y,z+h,r2-.02,.03,'LG',(0,0,0))
    if liq:
        q=r+(r2-r)*fill;cyl(x,y,z+.05+h*fill/2,r-.07,h*fill,liq,(0,0,0),.02,q-.07)
def ground(m='G',w=3.4,d=2.6,h=.3,z=-.15): return box(0,0,z,w,d,h,m,.12)
def render(fn,out,size,smp):
    bpy.ops.wm.read_factory_settings(use_empty=True);MATS.clear();random.seed(3)
    S=bpy.context.scene;view=fn() or (2.6,-8.2,3.0)
    dg=bpy.context.evaluated_depsgraph_get();co=[]
    for o in S.objects:
        if o.type in('MESH','CURVE'):
            e=o.evaluated_get(dg)
            for c in e.bound_box: co+=list(e.matrix_world@Vector(c))
    c=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',c);S.collection.objects.link(cam);c.lens=LENS;S.camera=cam
    S.render.resolution_x=S.render.resolution_y=size
    cam.rotation_euler=(-Vector(view)).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    loc,_=cam.camera_fit_coords(dg,co);cam.location=loc
    P=[Vector(co[i:i+3]) for i in range(0,len(co),3)];mid=sum(P,Vector())/len(P);rad=max((p-mid).length for p in P)/2.2
    def area(l,e,s,col=(1,1,1)):
        d=bpy.data.lights.new('a','AREA');d.energy=e*rad*rad;d.size=s*rad;d.color=col;o=bpy.data.objects.new('a',d);S.collection.objects.link(o);o.location=mid+Vector(l)*rad;o.rotation_euler=(-Vector(l)).to_track_quat('-Z','Y').to_euler()
    area((-4,-6,6),470,4,(1,.97,.92));area((6,-5,2),130,5,(.92,.96,1));area((0,5,5),190,4)
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(1,1,1,1);b.inputs[1].default_value=.5
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=smp;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.cycles.transparent_max_bounces=12
    S.render.threads_mode='FIXED';S.render.threads=2
    S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filepath=out;bpy.ops.render.render(write_still=True)
