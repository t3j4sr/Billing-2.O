import bpy,sys,math,random,os
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];OUT=a[0];RES=int(a[1]);SPP=int(a[2]);ONLY=a[3].split(',') if len(a)>3 else None
D=bpy.data;C=bpy.context
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c]+[1]
def M(h,r=.35,m=0,coat=.25,bump=0,sss=0):
    x=D.materials.new(h);x.use_nodes=True;n=x.node_tree.nodes;b=n['Principled BSDF'];b.inputs['Base Color'].default_value=lin(h);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
    if bump:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=60;u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;x.node_tree.links.new(t.outputs[0],u.inputs['Height']);x.node_tree.links.new(u.outputs[0],b.inputs['Normal'])
    return x
def fin(o,m,bev=0,seg=6):
    o.data.materials.append(m)
    if bev:
        q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE'
    for p in getattr(o.data,'polygons',[]):p.use_smooth=True
    if bev:
        w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=False
    objs.append(o);return o
def box(sz,loc,m,bev=.06,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1);o=C.object;o.data.transform(Matrix.Diagonal((*sz,1)));o.location=loc;o.rotation_euler=rot;return fin(o,m,min(bev,min(sz)*.49))
def cyl(r,h,loc,m,bev=.03,rot=(0,0,0),v=96,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h);o=C.object;o.location=loc;o.rotation_euler=rot;return fin(o,m,bev)
def tor(R,r,loc,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=20);o=C.object;o.location=loc;o.rotation_euler=rot;return fin(o,m)
FONT=D.fonts.load('C:/Windows/Fonts/segoeuib.ttf')
def txt(s,size,loc,m,rot=(0,0,0),ex=.05,bv=.012):
    c=D.curves.new('t','FONT');c.body=s;c.font=FONT;c.size=size;c.extrude=ex;c.bevel_depth=bv;c.bevel_resolution=3;c.align_x='CENTER';c.align_y='CENTER';o=D.objects.new('t',c);C.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;c.materials.append(m);objs.append(o);return o
def grp(os_,loc=(0,0,0),rot=(0,0,0),s=1):
    e=D.objects.new('e',None);C.collection.objects.link(e)
    for o in os_:
        if o.parent is None:o.parent=e
    e.location=loc;e.rotation_euler=rot;e.scale=(s,s,s);return e
# ---- objects
def bill():
    W,L=2.5,4.0;R=.62;A=math.radians(80);fl=.62
    def P(u,s,off=0):
        x=(u-.5)*W
        if s<fl:p=(-fl-R+s+0,0);t=0
        elif s<fl+R*A:
            t=(s-fl)/R;p=(-R+R*math.sin(t)-0,R-R*math.cos(t))
        else:
            q=s-fl-R*A;t=A+.10*q+ .05*q*q;k=0;y=-R+R*math.sin(A);z=R-R*math.cos(A);n=24
            for i in range(n):
                qq=q*(i+.5)/n;tt=A+.10*qq+.05*qq*qq;y+=math.cos(tt)*q/n;z+=math.sin(tt)*q/n
            p=(y,z)
        return Vector((x,p[0]-math.sin(t)*off*1.0,p[1]+math.cos(t)*off))
    def strip(u0,u1,s0,s1,off,th,m,nu=12,ns=60,zig=0,bev=0):
        v=[];f=[]
        for j in range(ns+1):
            for i in range(nu+1):
                u=u0+(u1-u0)*i/nu;s=s0+(s1-s0)*j/ns
                if zig:
                    tri=abs(((u*9)%1)*2-1)
                    s=s+zig*tri*max(0,1-j/6)
                v.append(P(u,s,off))
        for j in range(ns):
            for i in range(nu):
                k=j*(nu+1)+i;f.append((k,k+1,k+nu+2,k+nu+1))
        me=D.meshes.new('p');me.from_pydata(v,[],f);o=D.objects.new('p',me);C.collection.objects.link(o)
        q=o.modifiers.new('s','SOLIDIFY');q.thickness=th;q.offset=1
        me.materials.append(m)
        for p in me.polygons:p.use_smooth=True
        if bev:
            b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;b.limit_method='ANGLE';z=o.modifiers.new('w','WEIGHTED_NORMAL')
        objs.append(o);return o
    w=M('#e9eef7',.55,0,.05);nv=M('#0b3bb5',.3);gr=M('#7fa6e6',.4);cy=M('#10b7ea',.2,0,.6)
    strip(0,1,0,L,.02,.035,w,nu=72,ns=90,zig=.2,bev=.01)
    T=.055
    strip(.12,.56,3.28,3.52,T,.05,nv,bev=.015)
    for i,(e) in enumerate([.60,.52,.64,.46]):
        s=2.82-i*.33;strip(.12,e,s,s+.13,T,.035,gr,bev=.012);strip(.74,.88,s,s+.13,T,.035,nv,bev=.012)
    strip(.12,.88,1.56,1.59,T,.02,nv,ns=6)
    strip(.52,.88,1.08,1.4,T,.08,cy,bev=.03)
    tip=P(.60,2.0,.08);d=Vector((.62,-.55,.72)).normalized();q=d.to_track_quat('Z','Y').to_euler()
    at=lambda k:tip+d*k
    st=M('#e9eef6',.12,1,0);bd=M('#ffb81c',.22,0,.7);dk=M('#0b2a7a',.25,0,.6)
    cyl(.012,.16,at(.08),st,0,q,48,.05);cyl(.05,.3,at(.31),st,0,q,64,.135);cyl(.145,.42,at(.67),dk,.02,q);cyl(.15,1.5,at(1.63),bd,.02,q);tor(.152,.022,at(.9),st,q);tor(.152,.022,at(2.36),st,q);cyl(.15,.3,at(2.52),dk,.06,q)
    side=d.cross(Vector((0,0,1))).normalized();up=side.cross(d).normalized()
    c=box((.07,.05,.75),at(2.1)+up*.2-side*.0,st,.02,q)
    grp(objs,rot=(0,0,math.radians(-20)))
gold=lambda:M('#ffc23a',.3,1,.15)
def coin(loc,rot,g,face=True):
    r=1;h=.24;o=cyl(r,h,(0,0,0),g,.03,v=180)
    for i,v in enumerate(o.data.vertices):
        if (i//2)%2:v.co.x*=.978;v.co.y*=.978
    p=[o]
    for s in((1,) if not face else(1,-1)):
        p.append(tor(.84,.045,(0,0,s*h/2),g))
        t=txt('\u20b9',1.85,(0,-.02,s*(h/2+.01)),g,(0 if s>0 else math.pi,0,0),.05,.015);p.append(t)
    return grp(p,loc,rot)
def pay():
    g=gold();random.seed(4)
    for x,y,n in((-.95,.35,4),(1.0,.55,7)):
        for i in range(n):
            coin((x+random.uniform(-.06,.06),y+random.uniform(-.06,.06),.13+i*.262),(0,0,random.uniform(-.5,.5)),g,False)
    coin((.0,-1.05,1.0),(math.radians(76),0,math.radians(-16)),g)
def bills():
    f1=M('#0a2f8f',.35,0,.4);f2=M('#1f55e0',.28,0,.6);w=M('#e9eef7',.55,0,.05);bl=M('#7fa6e6',.4);nv=M('#0b3bb5',.3);cy=M('#10b7ea',.25,0,.5)
    box((3.5,.12,2.5),(0,.45,1.25),f1,.06);box((1.3,.12,.5),(-1.0,.45,2.6),f1,.06)
    for i,(x,z,r) in enumerate([(.45,1.95,.09),(.05,1.8,-.03),(-.35,1.62,-.10)]):
        y=.27-i*.13;p=[box((2.35,.04,2.9),(0,0,0),w,.018),box((.95,.04,.16),(-.5,-.035,1.12),nv,.018)]
        for k in range(3):p+=[box((1.15,.03,.09),(-.4,-.03,.8-k*.22),bl,.014),box((.34,.03,.09),(.8,-.03,.8-k*.22),nv,.014)]
        grp(p,(x,y,z),(math.radians(-4),r,0))
    p=[box((3.6,.14,2.15),(0,0,1.075),f2,.07),box((1.0,.05,.42),(-.95,-.08,.55),w,.02),box((.6,.03,.08),(-.95,-.115,.55),nv,.012)]
    grp(p,(0,-.22,0),(math.radians(13),0,0))
    grp([o for o in objs if o.parent is None]+[o.parent for o in objs if o.parent and o.parent.parent is None],rot=(0,0,math.radians(-22)))
def stock():
    cb=M('#d39a5a',.65,0,0,.35);tp=M('#10b7ea',.25,0,.5);w=M('#ffffff',.45,0,.1);k=M('#14224a',.4)
    def bx(s,loc,r,lab=True):
        sx,sy,sz=s;p=[box(s,(0,0,0),cb,.05),box((.32,sy+.012,.012),(0,0,sz/2+.003),tp,.004),box((.32,.012,sz*.36),(0,-sy/2-.003,sz*.325),tp,.004)]
        for d in(-1,1):p.append(box((sx-.1,.012,.006),(0,0,sz/2+.001),k,.001)) if d>0 else None
        if lab:
            p.append(box((.74,.02,.44),(sx*.23,-sy/2-.008,-sz*.2),w,.008));random.seed(int(sx*100));x=-.29
            while x<.28:
                q=random.choice([.018,.03,.045]);p.append(box((q,.012,.27),(sx*.23+x+q/2,-sy/2-.022,-sz*.2+.03),k,.002));x+=q+random.choice([.02,.03,.04])
        return grp([o for o in p if o],loc,(0,0,r))
    bx((1.75,1.5,1.4),(-.98,.1,.7),.10);bx((1.6,1.5,1.2),(.88,-.05,.6),-.14);bx((1.45,1.25,1.1),(-.2,.1,1.95),-.32)
    ry=M('#e9eef7',.5,0,.1);r=math.radians(90);z=math.radians(-38)
    ax=Vector((math.sin(-z)*-1,-math.cos(z),0));c0=Vector((1.55,-1.25,.55))
    cyl(.55,.8,c0,ry,.03,(r,0,z));cyl(.2,.02,c0+ax*.405,k,0,(r,0,z));tor(.21,.03,c0+ax*.405,cb,(r,0,z));tor(.38,.008,c0+ax*.402,M('#b9c7de',.5),(r,0,z))
    e=grp([o for o in objs if o.parent is None]+list({o.parent for o in objs if o.parent and o.parent.parent is None}),rot=(0,0,math.radians(24)))
def sales():
    w=M('#edf1f8',.2,0,.7);n=M('#0b3bb5',.16,0,.9);g=gold()
    for i,h in enumerate([1.0,1.65,1.4,2.75]):
        box((.72,.72,h),(-1.44+i*.96,0,h/2),n if i==3 else w,.13)
    c=D.curves.new('a','CURVE');c.dimensions='3D';c.bevel_depth=.085;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('BEZIER');pts=[(-1.75,-.62,1.35),(-.5,-.62,2.2),(.35,-.62,1.95),(1.35,-.62,3.35)];s.bezier_points.add(3)
    for b,p in zip(s.bezier_points,pts):b.co=p;b.handle_left_type=b.handle_right_type='AUTO'
    o=D.objects.new('a',c);C.collection.objects.link(o);c.materials.append(g);objs.append(o)
    d=Vector((.72,0,.95)).normalized();cyl(.27,.5,Vector(pts[-1])+d*.18,g,.03,d.to_track_quat('Z','Y').to_euler(),64,0)
    grp(objs,rot=(0,0,math.radians(-24)))
def gst():
    w=M('#ffffff',.35,0,.4);rd=M('#f03a26',.25,0,.7);gr=M('#bfd2f2',.35,0,.3);st=M('#dfe6f0',.12,1,0);nv=M('#0b3bb5',.18,0,.8)
    p=[box((3.0,.42,2.75),(0,0,1.375),w,.16),box((3.02,.44,.78),(0,0,2.42),rd,.16)]
    for x in(-.8,.8):p+=[tor(.24,.06,(x,0,2.86),st,(0,math.radians(90),0))]
    for r in range(3):
        for c in range(4):
            hot=(r,c)==(2,2);p.append(box((.46,.1 if not hot else .2,.38),(-.93+c*.62,-.23,1.68-r*.52),rd if hot else gr,.045))
    grp(p,(0,.1,0),(math.radians(-7),0,0))
    q=math.radians(80);b=[cyl(.72,.24,(0,0,0),nv,.07),txt('%',1.35,(0,0,.13),w,ex=.05,bv=.02)]
    grp(b,(1.35,-.8,.72),(q,0,math.radians(8)))
    grp([o for o in objs if o.parent is None]+list({o.parent for o in objs if o.parent and o.parent.parent is None}),rot=(0,0,math.radians(-20)))
ALL=dict(bill=bill,pay=pay,bills=bills,stock=stock,sales=sales,gst=gst)
for name,fn in ALL.items():
    if ONLY and name not in ONLY:continue
    bpy.ops.wm.read_factory_settings(use_empty=True);D=bpy.data;C=bpy.context;FONT=D.fonts.load('C:/Windows/Fonts/segoeuib.ttf');objs=[]
    fn();sc=C.scene;C.view_layer.update()
    bpy.ops.mesh.primitive_plane_add(size=60);fl=C.object;fl.is_shadow_catcher=True
    w=D.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;e=nt.nodes.new('ShaderNodeTexEnvironment');hd=os.path.join(bpy.utils.resource_path('LOCAL'),'datafiles/studiolights/world/studio.exr');e.image=D.images.load(hd);nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs[1].default_value=.55
    def area(loc,sz,pw,col=(1,1,1),sh=1):
        l=D.lights.new('l','AREA');l.size=sz;l.energy=pw;l.color=col;l.use_shadow=bool(sh);o=D.objects.new('l',l);C.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1.2))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-5,-5,8),3.6,620,(1,.97,.92));area((6,2,7),4,380,(.86,.93,1),0);area((0,-9,7),7,420,(1,1,1),0)
    cam=D.cameras.new('c');cam.lens=75;co=D.objects.new('c',cam);C.collection.objects.link(co);sc.camera=co;dr=Vector((0,-1,.42)).normalized();co.location=dr*14+Vector((0,0,1.3));co.rotation_euler=(-dr).to_track_quat('-Z','Y').to_euler()
    for o in sc.objects:o.select_set(o in objs)
    sc.render.resolution_x=sc.render.resolution_y=RES;C.view_layer.update();bpy.ops.view3d.camera_to_view_selected();co.location+=co.matrix_world.to_quaternion()@Vector((0,0,2.6))
    sc.render.engine='CYCLES';pr=C.preferences.addons['cycles'].preferences if 'cycles' in C.preferences.addons else None
    if pr:
        pr.compute_device_type='CUDA';pr.get_devices()
        for d in pr.devices:d.use=d.type=='CUDA'
        sc.cycles.device='GPU'
    sc.cycles.samples=SPP;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.view_settings.view_transform='Khronos PBR Neutral';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=f'{OUT}/{name}.png';bpy.ops.render.render(write_still=True);print('DONE',name)
