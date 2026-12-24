# Dựng nhân vật hoa thuỷ tinh 3D cho Class live (cần: pip install bpy pillow)
# python3 hoa.py <tên hoa> <tên hoa>.png 480 48 (tên = tên hàm bên dưới), xong chạy xong.py để ra webp cho classlive/img/pets/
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

# ---------------- hình khối dùng chung ----------------
D=math.radians; cz=.82
def canh(ang,r1,W,y0,m,tw=.16,cup=.24,th=.07,n=14,k=40,c=None,notch=.07,day=1.25,nhon=0,lipk=.30,song=0,gz=0):   # cánh tròn bản rộng, mép cong ra sau, xếp gối lên nhau
    c=c or r1*.52; b=r1-c; vs,fs,g=[(0,0,0)],[],[0]; vs=[]; g=[]
    def add(q,t):
        x=q*math.sin(t); z=q*math.cos(t); lip=max(0,(q-.74)/.26)
        top=1-notch*math.exp(-(t/.28)**2) if abs(t)<1.2 else 1          # khía nhẹ giữa mép cánh
        z2=z*top if z>0 else z*day
        vs.append((x*W,y0-cup*q*q+lipk*lip*lip+tw*x,c+z2*b)); g.append(min(1,max(0,(z+1)/2 if gz else .05+.9*max(0,(z+.6)/1.6)*q)))
    add(0,0)
    for a in range(1,n+1):
        for h in range(k): add(a/n,((h/k*2-1)*math.pi))
    for h in range(k): fs.append((0,1+h,1+(h+1)%k))
    for a in range(n-1):
        for h in range(k): p=1+a*k+h;q=1+a*k+(h+1)%k; fs.append((p,p+k,q+k,q))
    o=obj('canh',vs,fs,m,g,sub=1,solid=th)
    o.matrix_world=Matrix.Translation((0,0,cz))@Matrix.Rotation(ang,4,'Y'); return o

def ong(pts,r,m):   # sợi tròn (nhị hoa)
    cu=bpy.data.curves.new('ong','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('ong',cu); C.collection.objects.link(o); cu.materials.append(m); return o
def nhi(n,r0,r1,y,mo,mh,s=.05,lech=0,r=.014):   # vòng nhị quanh mặt
    for i in range(n):
        a=2*math.pi*(i+lech)/n; R=r1*(1+.07*math.sin(i*4.1)); f=lambda k,yy:(k*math.sin(a),yy,cz+k*math.cos(a))
        ong([f(r0,y+.12),f((r0+R)/2,y-.05),f(R,y-.10)],r,mo); ball(f(R,y-.10),(s,s,s),mh)
def giot(loc,sc,m,nghieng=0,nhon=.55,name='giot'):   # cánh mập, đỉnh nhọn (sen, tulip); xoay quanh gốc
    n,k=40,64; vs,fs,g=[],[],[]
    for i in range(n+1):
        v=i/n; th=math.pi*(1-v); z=math.cos(th); w=math.sin(th)
        if z>0: w*=1-nhon*z**1.6; z*=1+.30*nhon
        for j in range(k):
            a=2*math.pi*j/k; vs.append((sc[0]*w*math.cos(a),sc[1]*w*math.sin(a),sc[2]*(z+1))); g.append(v)
    for i in range(n):
        for j in range(k): p=i*k+j;q=i*k+(j+1)%k; fs.append((p,q,q+k,p+k))
    o=obj(name,vs,fs,m,g); o.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(D(nghieng),4,'Y'); return o
def mattron(col,sc=(.62,.38,.62),y=-.10,tr=.72,emit=.12): return ball((0,y,cz),sc,mat('mat',col,tr,.02,1.5,emit=emit),name='mat')
def xongmat(o,z=.05,s=.95,dx=.30): C.view_layer.update(); face(o,cz+z,s,dx)

def huongduong():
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
    C.view_layer.update(); face(d,cz+.05,1.02,.30); 
def hoahong():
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
    for i in range(5): canh(D(36+72*i),1.36,.80,.34,M[0])
    for i in range(5): canh(D(72*i),1.17,.68,.14,M[1])
    for i in range(5): canh(D(36+72*i),.97,.56,-.06,M[2])
    f=ball((0,-.10,cz),(.66,.40,.64),mat('nhuy','FF6FA8',.72,.02,1.5,emit=.12),name='nhuy')
    C.view_layer.update(); face(f,cz+.05,.98,.30); 
def hoasen():
    A=mat('s1','F56AA6',.72,.02,1.48,col2='FF3F8E',emit=.08); B=mat('s2','FFC4DC',.74,.02,1.48,col2='FF4F98',emit=.10); E=mat('s3','FFE3EE',.74,.02,1.48,col2='FF6BA8',emit=.12)
    z=cz-.95
    for a in (-64,-42,-21,0,21,42,64): giot((0,.42,z),(.34,.12,.98-abs(a)*.0030),A,a,.50)
    for a in (-76,-54,-32,-11,11,32,54,76): giot((0,.20,z-.02),(.34,.13,.86-abs(a)*.0030),B,a,.50)
    for a in (-66,66): giot((0,-.02,z-.03),(.36,.15,.60),E,a,.50)
    for a in (-40,40): giot((0,-.12,z-.03),(.40,.18,.72),E,a)
    f=giot((0,-.24,z-.04),(.60,.30,.72),mat('s4','FFD9E8',.72,.02,1.48,col2='FF86B8',emit=.13),0,.50); xongmat(f,-.32,.86,.30)
def hoamai():
    P=mat('m1','FFB400',.74,.02,1.48,col2='FFDF1E',emit=.22)
    for i in range(5): canh(D(72*i),1.34,.60,.16,P,tw=.05,cup=.20,notch=.05,day=1.1)
    nhi(20,.45,.80,-.12,mat('mo','FFE27A',.4,.05,1.4,emit=.2),mat('mh','F2601A',.3,.05,1.45,emit=.15),.052)
    xongmat(mattron('FF9D0A',(.56,.36,.56),-.14),.04,.88)
def hoadao():
    A=mat('d1','FF86B4',.74,.02,1.48,col2='FFB9D4',emit=.13); B=mat('d2','FF6FA6',.74,.02,1.48,col2='FFCFE1',emit=.14)
    for i in range(5): canh(D(36+72*i),1.32,.52,.32,A,tw=.05,cup=.20,notch=0,nhon=.10)
    for i in range(5): canh(D(72*i),1.22,.56,.12,B,tw=.05,cup=.24,notch=0,nhon=.12)
    nhi(16,.42,.92,-.14,mat('mo','FF5C98',.4,.05,1.4,emit=.15),mat('mh','FFC21A',.3,.05,1.45,emit=.2),.055)
    xongmat(mattron('F0357F',(.54,.36,.54),-.14),.04,.85)
def hoaphuong():
    A=mat('p1','F01808',.72,.02,1.48,col2='FF4A14',emit=.10); T=mat('p2','FFC21A',.74,.02,1.48,col2='FFF0C0',emit=.14); do=mat('dom','E0180A',.3,.05,1.45,emit=.1)
    for a in (72,144,216,288): canh(D(a),1.40,.56,.16,A,tw=.04,cup=.18,c=.88,notch=.05,day=1.75,song=.05)
    t=canh(0,1.38,.52,.14,T,tw=0,cup=.18,c=.88,notch=.05,day=1.75,song=.04)
    C.view_layer.update()
    for x,z in ((0,1.12),(-.16,1.0),(.16,1.0),(-.27,1.14),(.27,1.14),(-.1,.86),(.1,.86),(-.13,1.24),(.13,1.24)): decal(t,ell(.028,.055),x,cz+z,do,.012,.01,'dom',rings=3)
    mo=mat('mo','FF5A3A',.4,.05,1.4,emit=.12); mh=mat('mh','8E1408',.2,.05,1.45)
    for i in range(9):
        a=D(-62+i*15.5+180); R=1.06+.06*math.sin(i*3); f=lambda k,y,l=0:(k*math.sin(a+l),y,cz+k*math.cos(a+l))
        ong([f(.40,-.1),f(.75,-.42),f(R,-.46,.10)],.020,mo); o=ball(f(R,-.46,.10),(.075,.045,.045),mh)
    xongmat(mattron('FF3A12',(.54,.36,.54),-.14),.04,.85)
def hoasu():
    P=mat('u1','FFB400',.62,.02,1.48,col2='F6E9F1',emit=.07)
    cr=[n for n in P.node_tree.nodes if n.type=='VALTORGB'][0].color_ramp; cr.elements[0].position=.22; cr.elements[1].position=.58; e=cr.elements.new(.42); e.color=lin('FFE27A')
    for i in range(5): canh(D(72*i+8),1.40,.60,.16,P,tw=.42,cup=.16,notch=0,nhon=.05,day=1.1,gz=1)
    xongmat(mattron('FFB60A',(.52,.36,.52),-.22),.04,.82)
def cuchoami():
    A=mat('c1','D9E6F7',.66,.02,1.46,col2='FFFFFF',emit=.14); B=mat('c2','B5CCEE',.66,.02,1.46,col2='F4F9FF',emit=.12)
    for k,(m,y,L) in enumerate(((B,.22,1.34),(A,.04,1.28))):
        for i in range(14): canh(2*math.pi*(i+.5*k)/14,L,.165,y,m,tw=.05,cup=.10,c=.88,notch=.03,day=1.3,n=8,k=28,lipk=.1)
    f=mattron('FFB300',(.62,.36,.62),-.08); hat=mat('hat','FFC930',.4,.05,1.4,emit=.18)
    for ring,(r,n,s) in enumerate([(.60,40,.040),(.54,36,.030)]):
        for i in range(n):
            a=2*math.pi*(i+.5*ring)/n; ball((r*math.sin(a),-.09-.36*math.sqrt(max(0,1-(r/.62)**2)),cz+r*math.cos(a)),(s,)*3,hat)
    xongmat(f,.04,.88)
def hoatulip():
    A=mat('t1','6A1FD0',.74,.02,1.48,col2='A858FF',emit=.09); B=mat('t2','7C2BE0',.74,.02,1.48,col2='BE7BFF',emit=.10); z=cz-1.0
    for a in (-13,13): giot((a*.02,.30,z+.06),(.44,.24,1.02),A,a,.5)
    giot((0,.36,z+.05),(.40,.2,1.08),A,0,.5)
    for q in (-1,1): giot((q*.24,-.02,z+.02),(.54,.42,.96),B,q*12,.5)
    f=giot((0,-.24,z),(.66,.46,.86),mat('t3','8A35EC',.72,.02,1.48,col2='CB92FF',emit=.12),0,.55); xongmat(f,-.28,.98,.31)
def camtucau():
    random.seed(4); cols=[('3F6BFF','8FB4FF'),('5A5CFF','A9A6FF'),('2F8CFF','8CD0FF'),('7A6BFF','C3B4FF')]
    M=[mat('k%d'%i,a,.66,.02,1.46,col2=b,emit=.12) for i,(a,b) in enumerate(cols)]; tim=mat('tim','FFF3B0',.3,.05,1.4,emit=.25)
    ball((0,.12,cz),(1.02,.86,1.0),mat('loi','2F55E0',.5,.05,1.45,emit=.08))
    N=150; mesh=[None]*4
    for i in range(N):
        y=1-2*(i+.5)/N; r=math.sqrt(1-y*y); a=i*2.399963; d=Vector((r*math.cos(a),y,r*math.sin(a)))   # y=-1 là phía trước
        if d.y>.55 or (d.y<0 and math.hypot(d.x,d.z)<.50): continue
        p=Vector((d.x*1.12,.12+d.y*.96,cz+d.z*1.10)); R=(-d).to_track_quat('Y','Z').to_matrix().to_4x4(); w=random.uniform(0,1.5); c=(i*7)%4
        if mesh[c] is None:
            os=[]
            for q in range(4):
                o=leafcanh(M[c]); o.matrix_world=Matrix.Rotation(D(90*q),4,'Y'); os.append(o)
            mesh[c]=[(o.data,o.matrix_world.copy(),o) for o in os]
        for me,mw,src in mesh[c]:
            o=src.copy(); C.collection.objects.link(o); o.matrix_world=Matrix.Translation(p)@R@Matrix.Rotation(w,4,'Y')@mw
        q=p+d*.05; ball(tuple(q),(.036,)*3,tim)
    for L in mesh:
        for _,_,o in (L or []): o.hide_render=True
    xongmat(ball((0,-.52,cz),(.60,.42,.58),mat('mat','6C93FF',.70,.02,1.48,emit=.14)),.04,.92)
def leafcanh(m):   # cánh nhỏ của bông tú cầu
    vs,fs,g=[(0,0,.02)],[],[0]; n,k=4,16
    for a in range(1,n+1):
        for h in range(k):
            t=2*math.pi*h/k; q=a/n; x=q*math.sin(t); z=q*math.cos(t); vs.append((x*.125*(1+.25*z),-.05*q*q+.02,.115+z*.115)); g.append((z+1)/2)
    for h in range(k): fs.append((0,1+h,1+(h+1)%k))
    for a in range(n-1):
        for h in range(k): p=1+a*k+h;q=1+a*k+(h+1)%k; fs.append((p,p+k,q+k,q))
    return obj('nho',vs,fs,m,g,sub=1,solid=.03)
def hoalan():
    A=mat('l1','C23BE0',.72,.02,1.48,col2='F0B4FF',emit=.12); B=mat('l2','B02AD8',.72,.02,1.48,col2='EFA8FF',emit=.13); g=mat('gan','A01CC4',.3,.05,1.45,emit=.05)
    for a in (0,140,220): canh(D(a),1.36,.40,.26,A,tw=0,cup=.16,notch=0,nhon=.06,day=1.1)
    for q in (-1,1):
        w=canh(D(q*74),1.50,.74,.08,B,tw=0,cup=.16,notch=0,day=1.05); C.view_layer.update()
        for k in (-34,-17,0,17,34):      # gân cánh
            a=D(q*(74+k*.75)); L=1.22-abs(k)*.006
            pts=[((.52+(L-.52)*t)*math.sin(a),0,(.52+(L-.52)*t)*math.cos(a)) for t in (0,.33,.66,1)]; dg=C.evaluated_depsgraph_get(); ev=w.evaluated_get(dg); inv=w.matrix_world.inverted(); P=[]
            for x,_,z in pts:
                ok,h,_,_=ev.ray_cast(inv@Vector((x,-9,cz+z)),inv.to_3x3()@Vector((0,1,0)))
                if ok: P.append(tuple(w.matrix_world@h))
            if len(P)>1: ong(P,.013,g)
    mo=mat('moi','F0147E',.68,.02,1.48,col2='FF6FB0',emit=.12)
    for q in (-1,1): canh(D(180+q*34),.86,.24,-.12,mo,tw=0,cup=.2,notch=0,day=1.1)
    canh(D(180),1.02,.27,-.20,mo,tw=0,cup=.2,notch=.12,day=1.1)
    xongmat(mattron('E43CC8',(.55,.38,.53),-.20),.05,.86)
def hoatuyet():
    A=mat('b1','7CC4FF',.80,.02,1.48,col2='C9EBFF',emit=.08); B=mat('b2','B4E0FF',.80,.02,1.48,emit=.10); T=mat('b3','D8F0FF',.6,.02,1.48,emit=.14)
    def thanh(a,b,w,m,y=.06):   # thanh băng tròn đầu, dẹt nhẹ
        a,b=Vector(a),Vector(b); d=b-a; o=ball((0,0,0),(1,1,1),m); L=d.length
        for v in o.data.vertices: v.co=Vector((v.co.x*w,v.co.y*w*.8,v.co.z*w+(L/2 if v.co.z>0 else -L/2)))
        o.matrix_world=Matrix.Translation((a+b)/2+Vector((0,y,0)))@d.to_track_quat('Z','Y').to_matrix().to_4x4()
    P=lambda a,r:Vector((r*math.sin(a),0,cz+r*math.cos(a)))
    for i in range(6):
        a=D(60*i); thanh(P(a,.40),P(a,1.30),.125,B)
        for r,l,w in ((.80,.38,.095),(1.07,.27,.080)):
            for q in (-1,1):
                b=P(a,r); e=b+Vector((l*math.sin(a+q*D(55)),0,l*math.cos(a+q*D(55)))); thanh(b,e,w,B,.05); ball(tuple(e+Vector((0,.02,0))),(w*1.25,)*3,T)
        ball(tuple(P(a,1.36)+Vector((0,.03,0))),(.15,.12,.15),T)
        canh(a+D(30),.80,.25,.12,A,tw=0,cup=.10,c=.55,notch=0,nhon=.2,day=1.2)
    xongmat(mattron('9AD6FF',(.60,.40,.60),-.12,.72,.14),.04,.92)
def boconganh():
    random.seed(2); cu=mat('cu','A9C6F0',.3,.05,1.4,emit=.10); bo=mat('bo','D6E6FF',.2,.05,1.45,emit=.10); hat=mat('hat','C98A4A',.3,.05,1.45,emit=.05)
    ball((0,.12,cz),(.90,.80,.90),mat('loi','B4D0F7',.2,.15,1.4,emit=.12))
    # một "chong chóng" tơ dùng lại nhiều lần
    vs,ed=[],[]
    cu1=bpy.data.curves.new('to','CURVE'); cu1.dimensions='3D'; cu1.bevel_depth=.0135; cu1.bevel_resolution=2; cu1.materials.append(bo)
    def day(a,b):
        s=cu1.splines.new('POLY'); s.points.add(1); s.points[0].co=(*a,1); s.points[1].co=(*b,1)
    day((0,0,.0),(0,0,.52))
    for i in range(10):
        a=2*math.pi*i/10; day((0,0,.52),(.23*math.cos(a),.23*math.sin(a),.65))
    N=150
    for i in range(N):
        y=1-2*(i+.5)/N; r=math.sqrt(1-y*y); a=i*2.399963; d=Vector((r*math.cos(a),y,r*math.sin(a)))
        if d.y>.75 or (d.y<0 and math.hypot(d.x,d.z)<.60): continue
        R=d.to_track_quat('Z','Y').to_matrix().to_4x4(); base=Vector((0,.05,cz))+d*.58; s=random.uniform(.94,1.06)
        o=bpy.data.objects.new('to',cu1); C.collection.objects.link(o); o.matrix_world=Matrix.Translation(base)@R@Matrix.Rotation(random.random()*3,4,'Z')@Matrix.Scale(s,4)
        ball(tuple(base+d*.52*s),(.042,)*3,cu)
    xongmat(ball((0,-.42,cz),(.62,.42,.60),mat('mat','FFE2A6',.55,.02,1.46,emit=.22)),.04,.94)
globals()[which](); zc,sc=.82,3.2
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
