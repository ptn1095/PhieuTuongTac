# Dựng nhân vật hoa thuỷ tinh 3D cho Class live (cần: pip install bpy pillow)
# python3 hoa.py huongduong|hong <ảnh.png> 720 64, xong chạy xong.py để ra webp cho classlive/img/pets/
import bpy, math, sys, random
from mathutils import Vector, Matrix
which, out, res, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(name,col,tr=.7,rough=.04,ior=1.4,emit=0,col2=None,axis=None,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col)
    b.inputs['Transmission Weight'].default_value=tr; b.inputs['Roughness'].default_value=rough; b.inputs['IOR'].default_value=ior
    b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.02
    if emit: b.inputs['Emission Color'].default_value=lin(col); b.inputs['Emission Strength'].default_value=emit
    if col2:   # chuyển màu theo thuộc tính 'g'
        a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name='g'
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin(col); r.color_ramp.elements[1].color=lin(col2)
        nt.links.new(a.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
        if emit: nt.links.new(r.outputs[0],b.inputs['Emission Color'])
    return m
def obj(name,vs,fs,m,g=None,sub=0,solid=0,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(vs,[],fs); me.update()
    if g: 
        at=me.attributes.new('g','FLOAT','POINT')
        for i,x in enumerate(g): at.data[i].value=x
    o=bpy.data.objects.new(name,me); C.collection.objects.link(o); me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if solid:
        s=o.modifiers.new('s','SOLIDIFY'); s.thickness=solid; s.offset=0
    if sub: 
        s=o.modifiers.new('u','SUBSURF'); s.levels=sub; s.render_levels=sub
    return o
def ball(loc,sc,m,rot=(0,0,0),name='b'):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,location=loc,rotation=rot); o=C.object; o.scale=sc; o.name=name
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def fuse(balls,m,name,vox=.035):   # gộp nhiều khối tròn thành một khối thuỷ tinh liền
    bpy.ops.object.select_all(action='DESELECT')
    for b in balls: b.select_set(True)
    C.view_layer.objects.active=balls[0]; bpy.ops.object.join(); o=C.object; o.name=name
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; r.use_smooth_shade=True
    s=o.modifiers.new('s','SMOOTH'); s.factor=.5; s.iterations=14
    s=o.modifiers.new('u','SUBSURF'); s.levels=1; s.render_levels=1
    return o
def leaf(m,L,W,cup,th=.07,n=14,k=8,tip=1.0):
    vs,fs,g=[],[],[]
    for i in range(n+1):
        t=i/n; w=W*(math.sin(math.pi*min(1,t*.93+.07)**.85)**.8)*(1-.12*t)
        if i==n: w=.012
        for j in range(k+1):
            u=j/k*2-1
            vs.append((u*w, -cup*(u*u)*w-.10*math.sin(math.pi*t)*L + .05*(1-abs(u))*0, t*L)); g.append(t)
    for i in range(n):
        for j in range(k):
            a=i*(k+1)+j; fs.append((a,a+1,a+k+2,a+k+1))
    return obj('leaf',vs,fs,m,g,sub=2,solid=th)
def limb(pts,m):
    out=[]
    for i in range(len(pts)-1):
        (a,ra),(b,rb)=pts[i],pts[i+1]
        for t in [x/6 for x in range(7)]:
            r=ra+(rb-ra)*t; out.append(ball(tuple(Vector(a).lerp(Vector(b),t)),(r,)*3,m))
    return out
# ---------------- khuôn mặt: chiếu lên bề mặt ----------------
def decal(target,pts,cx,cz,m,off,thick,name,rings=6,dome=0):
    C.view_layer.update(); dg=C.evaluated_depsgraph_get(); ev=target.evaluated_get(dg); inv=target.matrix_world.inverted()
    n=len(pts); mx=sum(p[0] for p in pts)/n; mz=sum(p[1] for p in pts)/n
    vs=[];fs=[]
    def hit(x,z):
        ok,p,no,_=ev.ray_cast(inv@Vector((x,-9,z)),(inv.to_3x3()@Vector((0,1,0))).normalized())
        return (target.matrix_world@p).y if ok else None
    ys=hit(cx+mx,cz+mz)
    def add(x,z,h):
        y=hit(x,z); y=ys if y is None else y
        vs.append((x,y-off-h,z))
    add(cx+mx,cz+mz,dome)
    for r in range(1,rings+1):
        k=math.sin(r/rings*math.pi/2)
        for p in pts: add(cx+mx+(p[0]-mx)*k,cz+mz+(p[1]-mz)*k,dome*math.sqrt(max(0,1-k*k)))
    for i in range(n): fs.append((0,1+(i+1)%n,1+i))
    for r in range(rings-1):
        for i in range(n):
            a=1+r*n+i;b=1+r*n+(i+1)%n; fs.append((a,b,b+n,a+n))
    return obj(name,vs,fs,m,solid=thick)
ell=lambda a,b,n=48,rot=0:[(a*math.cos(t)*math.cos(rot)-b*math.sin(t)*math.sin(rot),a*math.cos(t)*math.sin(rot)+b*math.sin(t)*math.cos(rot)) for t in [2*math.pi*i/n for i in range(n)]]
def face(target,cz,s,dx=.40):
    blk=mat('blk','080405',0,.05,1.5); wht=mat('wht','FFFFFF',0,.2,1.4,emit=1.6); brn=mat('iris','4A1C0C',0,.05,1.5)
    pink=mat('blush','FF7F9E',0,.3,1.3,emit=.25); dark=mat('mouth','4A0A12',0,.2,1.4); ton=mat('tongue','FF5A6E',0,.25,1.4,emit=.15)
    for q in (-1,1):
        x=q*dx*s
        decal(target,ell(.165*s,.195*s),x,cz,blk,.012,.012,'eye',dome=.07*s)
        decal(target,ell(.10*s,.055*s),x,cz-.105*s,brn,.03+.045*s,.004,'iris')
        decal(target,ell(.058*s,.066*s),x-.05*s,cz+.075*s,wht,.035+.07*s,.006,'hl')
        decal(target,ell(.026*s,.028*s),x+.06*s,cz-.06*s,wht,.035+.065*s,.006,'hl2')
        decal(target,ell(.115*s,.068*s),q*(dx+.15)*s,cz-.255*s,pink,.012,.008,'blush',dome=.012)
    m=[(-.15+.30*i/16, -.035*math.sin(math.pi*i/16)) for i in range(17)]+[(.15*math.cos(t),-.17*math.sin(t)) for t in [math.pi*i/16 for i in range(1,16)]]
    decal(target,[(a*s,b*s) for a,b in m],0,cz-.15*s,dark,.014,.012,'mouth')
    decal(target,ell(.075*s,.045*s),0,cz-.262*s,ton,.026,.006,'tongue')
# ---------------- thân lá ----------------
def body(top):
    before=set(bpy.data.objects)
    g=mat('green','6AD818',.92,.01,1.5,emit=.05)
    b=[ball((0,0,-.62),(.40,.35,.42),g),ball((0,0,-.35),(.30,.27,.35),g),ball((0,.02,-.1),(.2,.2,.35),g)]
    for q in (-1,1):
        b+=limb([((q*.20,-.03,-.92),.19),((q*.23,-.05,-1.12),.19)],g); b+=[ball((q*.25,-.13,-1.20),(.22,.29,.15),g)]
        b+=limb([((q*.26,-.02,-.48),.13),((q*.50,-.08,-.40),.12)],g)
    fuse(b,g,'body')
    lg=mat('leafg','3CC414',.82,.02,1.45,col2='A2F048',emit=.05)
    for q in (-1,1):
        o=leaf(lg,.74,.25,.35,.08); o.matrix_world=Matrix.Translation((q*.42,-.10,-.45))@Matrix.Rotation(q*math.radians(52),4,'Y')@Matrix.Rotation(math.radians(-6),4,'X')
        v=limb([((q*.45,-.17,-.43),.022),((q*.80,-.225,-.155),.012)],g)
        fuse(v,g,'vein',.008)
    C.view_layer.update(); K=Matrix.Diagonal((.90,.90,.86,1))
    for o in set(bpy.data.objects)-before: o.matrix_world=K@o.matrix_world
    return g,lg
if which=='huongduong':
    cz=.82
    P1=mat('p1','FFA200',.80,.02,1.45,col2='FFD81A',emit=.12); P2=mat('p2','FF8200',.80,.02,1.45,col2='FFBE0A',emit=.08)
    for lay,(N,m,L,W,r0,y,tilt) in enumerate([(15,P2,.72,.235,.60,.16,4),(15,P1,.60,.215,.58,-.02,14)]):
        for i in range(N):
            a=2*math.pi*(i+.5*lay)/N; o=leaf(m,L*(1+.05*math.sin(i*5)),W,.45,.075)
            o.matrix_world=Matrix.Translation((0,y,cz))@Matrix.Rotation(a,4,'Y')@Matrix.Translation((0,0,r0-.08))@Matrix.Rotation(math.radians(tilt),4,'X')
    br=mat('disc','D47418',.80,.02,1.5,emit=.09); rim=mat('rim','6B2C08',.35,.06,1.45,emit=.05)
    d=ball((0,-.02,cz),(.70,.34,.70),br,name='disc')
    seed=mat('seed','FFB23A',.4,.05,1.4,emit=.15)
    # hạt nhỏ quanh viền nhuỵ
    for ring,(r,n,s) in enumerate([(.665,44,.040),(.60,38,.030)]):
        for i in range(n):
            a=2*math.pi*(i+.5*ring)/n; y=-.02-.34*math.sqrt(max(0,1-(r/.70)**2)); ball((r*math.sin(a),y-.01,cz+r*math.cos(a)),(s,s,s),seed)
    C.view_layer.update(); face(d,cz+.05,1.02,.30); zc,sc=.82,2.8
else:
    cz=.80
    cols=[('F0206E','FF8DBB'),('E8125F','FF79AC'),('D80850','FF5F98'),('E01060','FF5A98')]
    M=[mat('r%d'%i,a,.80,.02,1.5,col2=b,emit=.09) for i,(a,b) in enumerate(cols)]
    def petal(ang,span,R,z0,H,flare,m,spiral=.05,drop=.22,th=.06):
        n,k=16,18; vs,fs,g=[],[],[]
        for i in range(n+1):
            v=i/n
            for j in range(k+1):
                u=j/k*2-1; e=max(0,(v-.72)/.28); e=e*e*(3-2*e)
                r=R*(.22+.80*math.sin(math.pi*(.03+.66*min(v,1)))**.62)+flare*e+spiral*u
                z=z0+H*v*(1-drop*abs(u)**3.2)-flare*.55*e*e
                a=ang+span*u*math.sqrt(max(.04,1-(max(0,v-.45)/.55)**2*.62))
                vs.append((r*math.sin(a),-r*math.cos(a),z)); g.append(min(1,max(0,.15+.35*v+.5*e)))
        for i in range(n):
            for j in range(k):
                a=i*(k+1)+j; fs.append((a,a+1,a+k+2,a+k+1))
        return obj('petal',vs,fs,m,g,sub=1,solid=th)
    D=math.radians
    def canh(ang,r1,W,y0,m,tw=.16,cup=.24,th=.07,n=14,k=40):   # cánh tròn bản rộng, mép cong ra sau, xếp gối lên nhau
        c=r1*.52; b=r1-c; vs,fs,g=[(0,0,0)],[],[0]; vs=[]; g=[]
        def add(q,t):
            x=q*math.sin(t); z=q*math.cos(t); lip=max(0,(q-.74)/.26)
            top=1-.07*math.exp(-(t/.28)**2) if abs(t)<1.2 else 1          # khía nhẹ giữa mép cánh
            z2=z*top if z>0 else z*1.25
            vs.append((x*W,y0-cup*q*q+.30*lip*lip+tw*x,c+z2*b)); g.append(min(1,max(0,.05+.9*max(0,(z+.6)/1.6)*q)))
        add(0,0)
        for a in range(1,n+1):
            for h in range(k): add(a/n,((h/k*2-1)*math.pi))
        for h in range(k): fs.append((0,1+h,1+(h+1)%k))
        for a in range(n-1):
            for h in range(k): p=1+a*k+h;q=1+a*k+(h+1)%k; fs.append((p,p+k,q+k,q))
        o=obj('canh',vs,fs,m,g,sub=1,solid=th)
        o.matrix_world=Matrix.Translation((0,0,cz))@Matrix.Rotation(ang,4,'Y'); return o
    for i in range(5): canh(D(36+72*i),1.36,.80,.34,M[0])
    for i in range(5): canh(D(72*i),1.17,.68,.14,M[1])
    for i in range(5): canh(D(36+72*i),.97,.56,-.06,M[2])
    f=ball((0,-.10,cz),(.66,.40,.64),mat('nhuy','FF6FA8',.72,.02,1.5,emit=.12),name='nhuy')
    C.view_layer.update(); face(f,cz+.05,.98,.30); zc,sc=.82,2.8
# ---------------- ánh sáng, máy quay ----------------
def area(loc,tgt,size,e,col='FFFFFF',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=lin(col)[:3]
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); C.collection.objects.link(o)
area((-3.2,-4.2,4.2),(0,0,.4),1.1,230,sy=1.8); area((3.8,-3.2,2.2),(0,0,.4),.4,80,sy=2.6); area((0,3.5,3),(0,0,.5),3,480); area((-3.6,1.5,.2),(0,0,.4),.6,120,sy=3); area((3.6,1.5,.2),(0,0,.4),.6,120,sy=3); area((-.9,-5,5.5),(0,0,.4),.5,90)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange')
mr.inputs['From Min'].default_value=-1; nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs['Z'],mr.inputs[0]); nt.links.new(mr.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0])
rp.color_ramp.elements[0].color=(.7,.7,.74,1); rp.color_ramp.elements[1].color=(1,1,1,1); e=rp.color_ramp.elements.new(.47); e.color=(.10,.10,.13,1); e=rp.color_ramp.elements.new(.56); e.color=(.95,.95,1,1)
bg.inputs[1].default_value=1.0
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); C.collection.objects.link(co); S.camera=co
el=math.radians(5); dist=12; tgt=Vector((0,0,zc)); co.location=tgt+Vector((0,-dist*math.cos(el),dist*math.sin(el))); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.lens=85; cam.sensor_width=36; cam.lens=36*dist/sc
S.render.engine='CYCLES'; S.cycles.samples=spp; S.cycles.use_denoising=True; S.cycles.max_bounces=14; S.cycles.transmission_bounces=12; S.cycles.caustics_refractive=True; S.cycles.sample_clamp_indirect=4
S.render.film_transparent=True; S.render.resolution_x=S.render.resolution_y=res; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'
S.render.filepath=out; bpy.ops.render.render(write_still=True)
