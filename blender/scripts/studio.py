"""Run with blender -b -t 4 -P blender/scripts/studio.py"""
from pathlib import Path
from math import sin,cos,pi,radians
import bpy as b
from mathutils import Vector
root=Path(__file__).resolve().parents[2]
tau=2*pi
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.edit.use_global_undo=False
b.context.preferences.filepaths.save_version=0
def mat(name,hex,metal=0,rough=.42):
    m=b.data.materials.new(name)
    m.use_nodes=True
    n=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value=tuple((int(hex[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    return m
body=mat('Anodized','1c1d20',.68,.32)
black=mat('Plastic','111115',.28,.38)
tread=mat('Rubber','171719',.04,.58)
edge=mat('Turned','3a3b3d',.81,.25)
steel=mat('Steel','adaeb3',.91,.24)
orange=mat('Enamel','ff5010',.3,.26)
ink=mat('Ink','ede9df',0,.4)
blade=mat('Blade','282532',.38,.53)
glass=mat('Glass','180e21',.53,.13)
ceramic=mat('Ceramic','f7f4eb',0,.17)
stock=mat('Card','dbcdb5',0,.68)
paper=mat('Paper','f7f4ed',0,.72)
pvc=mat('PVC','24252b',0,.34)
gloss=mat('Gloss','eeebdf',0,.26)
printmat=mat('Print','ffffff',0,.32)
def obj(name,vs,fs,m,uv=None,smooth=False):
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(vs,[],fs)
    mesh.update()
    o=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(o)
    o.data.materials.append(m)
    layer=mesh.uv_layers.new()
    for j,p in enumerate(mesh.polygons):
        p.use_smooth=smooth
        for i,k in enumerate(p.loop_indices):
            v=vs[mesh.loops[k].vertex_index]
            layer.data[k].uv=uv[j][i] if uv else (v[0]*.5+.5,v[1]*.5+.5)
    return o
def lathe(m,points,n=96,name=None,start=0):
    vs=[];fs=[];uv=[]
    for r,z in points:
        for i in range(n):
            a=i*tau/n+start
            vs.append((r*cos(a),r*sin(a),z))
    for j in range(len(points)-1):
        for i in range(n):
            a=j*n+i; c=j*n+(i+1)%n
            fs.append((a,c,c+n,a+n))
            x=i/n;y=j/(len(points)-1)
            uv.append(((x,y),(x+1/n,y),(x+1/n,(j+1)/(len(points)-1)),(x,(j+1)/(len(points)-1))))
    return obj(name or m.name,vs,fs,m,uv,True)
def ring(m,r,z,h,t=.035,d=.003,n=128):
    d=min(t*.42,h*.4,d)
    s=r-t; e=z+h
    return lathe(m,[(s+d,z),(r-d,z),(r,z+d),(r,e-d),(r-d,e),(s+d,e),(s,e-d),(s,z+d),(s+d,z)],n)
def disk(m,r,z,h,n=64):
    o=ring(m,r,z,h,r-.0001,min(.018,h*.16),n)
    return o
def rect(m,w,h,d,x=0,y=0,z=0,bevel=.018):
    b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
    o=b.context.object;o.name=m.name
    o.dimensions=(w,h,d)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(m)
    if bevel:
        mod=o.modifiers.new('Bevel','BEVEL');mod.width=min(bevel,d*.42);mod.segments=7 if bevel>.09 else 3
        b.ops.object.modifier_apply(modifier=mod.name)
        if bevel>.09:
            for p in o.data.polygons:p.use_smooth=True
            mod=o.modifiers.new('Surface','WEIGHTED_NORMAL')
            b.ops.object.modifier_apply(modifier=mod.name)
    return o
def face(w,h,z,x=0,y=0):
    a=w*.5;c=h*.5
    return obj('Artwork',[(x-a,y-c,z),(x+a,y-c,z),(x+a,y+c,z),(x-a,y+c,z)],[(0,1,2,3)],printmat,[[(0,0),(1,0),(1,1),(0,1)]])
def path(m,coords,r):
    cv=b.data.curves.new('Bend','CURVE');cv.dimensions='3D';cv.bevel_depth=r;cv.bevel_resolution=3
    s=cv.splines.new('POLY');s.points.add(len(coords)-1)
    for k,v in enumerate(coords):s.points[k].co=(*v,1)
    o=b.data.objects.new(m.name,cv);b.context.collection.objects.link(o)
    o.data.materials.append(m)
    return o
def mark(text,r,a,z,size,m=ink,flip=1,tracking=.82):
    for i,c in enumerate(text):
        if c==' ':continue
        th=a-flip*(i-(len(text)-1)/2)*size*tracking/r
        cv=b.data.curves.new('Engraving','FONT')
        cv.body=c; cv.align_x='CENTER';cv.align_y='CENTER';cv.size=size;cv.resolution_u=3
        o=b.data.objects.new('Type',cv);b.context.collection.objects.link(o)
        o.rotation_euler.z=th-pi/2*flip
        o.location=(r*cos(th),r*sin(th),z);o.data.materials.append(m)
def save(name):
    b.ops.object.select_all(action='SELECT')
    b.context.view_layer.objects.active=list(b.context.scene.objects)[0]
    b.ops.object.convert(target='MESH')
    for m in b.data.materials:
        if m==blade:continue
        group=[o for o in b.context.scene.objects if o.active_material==m]
        if not group:continue
        b.ops.object.select_all(action='DESELECT')
        for o in group:o.select_set(True)
        b.context.view_layer.objects.active=group[0]
        if len(group)>1:b.ops.object.join()
        o=b.context.object;o.name=m.name
        b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    b.ops.wm.save_as_mainfile(filepath=str(root/'blender/source'/f'{name}.blend'),compress=True,copy=True)
    b.ops.export_scene.gltf(filepath=str(root/'public/models'/f'{name}.glb'),export_format='GLB',export_cameras=False,export_animations=False,export_yup=True)
    b.ops.object.select_all(action='SELECT');b.ops.object.delete()
    for d in [b.data.meshes,b.data.curves]:
        for item in list(d):
            if not item.users:d.remove(item)
def iris():
    for i in range(9):
        a=i*tau/9
        pts=[(.51,0),(.40,.19),(.22,.29),(.05,.32),(-.16,.32),(-.37,.28),(-.26,.435),(.05,.56),(.3,.51),(.54,.19)]
        o=obj('Petal'+str(i),[(x-.48,y,0) for x,y in pts],[tuple(range(len(pts)))],blade)
        o.location=(.48*cos(a),.48*sin(a),.36+i*.0007);o.rotation_euler.z=a
        mod=o.modifiers.new('Edge','SOLIDIFY');mod.thickness=.00045
iris();save('iris')
def ribbing(n,z,h,r):
    # Individual flutes of the grip share a single indexed mesh.
    vs=[];fs=[]
    for i in range(n):
        k=len(vs)
        for zz,s in [(z,r-.009),(z+.009,r),(z+h-.009,r),(z+h,r-.009)]:
            for da,dr in [(-.44,-.014),(-.255,0),(.255,0),(.44,-.014)]:
                a=tau*(i+da)/n;vs.append(((s+dr)*cos(a),(s+dr)*sin(a),zz))
        for j in range(3):
            for l in range(3):
                p=k+j*4+l;fs.append((p,p+1,p+5,p+4))
    obj('Knurl',vs,fs,tread)
def lens():
    ring(body,.957,-.48,1.15,.31,.009)
    ring(body,.863,-.75,.32,.35,.02)
    ring(steel,.802,-.82,.09,.17)
    ring(black,.838,-.77,.06)
    for z,r,h,m in [(-.701,.87,.025,edge),(-.66,.89,.163,black),(-.47,.96,.042,edge),(-.42,.974,.26,body),(-.16,.98,.02,black),(-.132,.986,.017,edge),(-.108,.99,.03,black),(-.07,.98,.434,tread),(.37,.99,.025,body),(.399,1,.03,orange),(.43,.996,.012,edge),(.446,.994,.18,body),(.63,.998,.023,edge),(.654,1,.062,body),(.716,.995,.02,edge)]:
        ring(m,r,z,h,.08)
    ribbing(160,-.658,.16,.904);ribbing(212,-.062,.421,.994)
    for j in range(84):
        a=j*tau/84
        o=rect(ink if j%7 else orange,.006,.003,.068 if j%7==0 else .034,.975*cos(a),.975*sin(a),-.206,0)
        o.rotation_euler.z=a-pi*.5
    for j,s in enumerate(['1.4','2','2.8','4','5.6','8','11','16','22']):
        a=j*tau/12+.24
        for k,char in enumerate(s):
            t=a+(k-(len(s)-1)/2)*.054
            cv=b.data.curves.new('Number','FONT');cv.body=char;cv.size=.096;cv.align_x='CENTER';cv.resolution_u=3
            o=b.data.objects.new('Etching',cv);b.context.collection.objects.link(o)
            o.rotation_euler=(pi/2,0,t+pi/2)
            o.location=(.975*cos(t),.975*sin(t),-.365);o.data.materials.append(ink)
    for j in range(3):
        ring(black,.964,.702+j*.012,.009,.022)
    ring(black,.962,.664,.04,.208)
    ring(edge,.928,.703,.004,.006)
    ring(body,.917,.697,.01,.148)
    mark('FOCUS',.845,pi*.66,.709,.094,tracking=.94)
    mark('50mm  1:1.4',.845,pi*.21,.709,.072,tracking=.73)
    mark('ASPHERICAL',.844,pi*1.49,.709,.066,flip=-1)
    mark('Ø77',.841,pi*1.12,.709,.068,flip=-1)
    for a in [2.86,5.93]:
        o=disk(orange,.021,.707,.005,24);o.location.x=.85*cos(a);o.location.y=.85*sin(a)
    for j in range(9):
        ring(edge if j in (0,5) else black,.778-.009*j,.664-j*.008,.041,.025,.0025)
    ring(body,.714,.375,.23,.065)
    for j in range(12):
        ring(black if j%3 else edge,.676-j*.019,.544-j*.015,.028,.04)
    ring(black,.54,.335,.048,.129)
    disk(black,.45,.31,.03)
    iris()
    lathe(glass,[(.0001,.682),(.19,.676),(.35,.665),(.48,.649),(.59,.627),(.69,.596)],128,'Coating')
lens();save('lens')
# Product axis is Z, artwork faces +Z on flat products and -Y on vessels.
for name,m in [('mug',ceramic),('magic',black)]:
    lathe(m,[(.001,-1),(.69,-1),(.746,-.995),(.77,-.96),(.78,-.83),(.8,.94),(.795,.97),(.78,.99),(.76,.993),(.737,.984),(.729,.96),(.707,-.78),(.68,-.84),(.62,-.86),(.001,-.86)])
    lathe(printmat,[(.782,-.81),(.801,.86)],128,'Wrap',pi/2)
    path(m,[(.745+.647*sin(pi*i/48)**.79,0,.04+.62*cos(pi*i/48)+.12*sin(pi*i/48)) for i in range(49)],.109)
    save(name)
lathe(printmat,[(sin(pi*i/48),-cos(pi*i/48)) for i in range(49)],96,'Wrap',pi/2)
ring(steel,.208,.956,.165,.19,.019,48)
for i in range(18):
    a=tau*i/18
    o=disk(steel,.022,.96,.129,10);o.location.xy=(.198*cos(a),.198*sin(a))
path(steel,[(.145*cos(tau*i/40),0,1.233+.137*sin(tau*i/40)) for i in range(41)],.024)
save('ball')
for name,w,h,t,m in [('paper',1.45,2,.014,gloss),('photo',2,1.42,.018,gloss),('card',2,1.15,.025,stock),('cards',2,1.15,.52,paper),('notebook',1.48,2,.22,paper),('journal',1.48,2,.105,paper),('calendar',1.56,1.89,.12,paper),('magnet',1.57,1.57,.08,tread),('banner',2.6,1.04,.024,stock),('sign',2,1.3,.074,pvc)]:
    rect(m,w,h,t)
    if name in ['cards','notebook','journal','calendar']:
        for i in range(13):
            rect(stock if i%3 else ink,w+.007,h+.006,.003,z=t*(i/13-.5),bevel=0)
        rect(black,w+.02,h+.016,.021,z=-t/2)
    if name in ['notebook','calendar']:
        for j in range(16):
            path(steel,[(-w/2+.03+.177*cos(tau*i/25),-.92+j*.12+.06*i/25,.166*sin(tau*i/25)) for i in range(26)],.018)
    if name=='journal':rect(orange,.054,h+.001,t+.018,x=-w/2+.01)
    if name=='calendar':
        for j in range(7):
            for k in range(5):rect(black if j<5 else orange,.114,.061,.005,x=-.51+j*.177,y=-.705+k*.121,z=t/2+.002)
        face(w-.088,1.002,t/2+.004,0,.381)
    else:
        inset=.12 if name=='photo' else .036
        if name!='paper':face(w-inset,h-inset,t/2+.003)
    if name in ['banner','sign']:
        for i in [-1,1]:
            for j in [-1,1]:
                o=ring(steel,.044,t/2+.002,.009,.02,.003,32);o.location.xy=(i*(w/2-.08),j*(h/2-.08))
                o=disk(black,.026,t/2+.002,.006,24);o.location.xy=(i*(w/2-.08),j*(h/2-.08))
    save(name)
disk(gloss,1,-.013,.025)
obj('Artwork',[(.96*cos(tau*i/96),.96*sin(tau*i/96),.013) for i in range(96)],[tuple(range(96))],printmat)
save('sticker')
for name,roundbase in [('seal',True),('stamp',False)]:
    if roundbase:
        disk(tread,.791,-.95,.17);disk(black,.83,-.795,.31);ring(orange,.836,-.61,.04);disk(body,.704,-.51,.144)
    else:
        rect(tread,2,1,.125,z=-.823)
        rect(body,2.06,1.05,.353,z=-.597,bevel=.06)
        rect(orange,2.08,1.06,.048,z=-.525)
    lathe(black,[(.54,-.44),(.51,-.36),(.35,-.3),(.294,-.16),(.31,.15),(.45,.46),(.51,.61),(.502,.73),(.47,.82),(.37,.88),(.01,.882)])
    disk(orange,.392,.854,.04);save(name)
vs=[]
for z in [-.071,.071]:
    for i in range(24):
        a=tau*i/24;r=1 if i%2==0 else .61;vs.append((r*cos(a),r*sin(a),z))
o=obj('Sun',vs,[tuple(reversed(range(24))),tuple(range(24,48))]+[(i,(i+1)%24,(i+1)%24+24,i+24) for i in range(24)],orange)
mod=o.modifiers.new('Finish','BEVEL');mod.width=.033;mod.segments=3
disk(ink,.42,.066,.019);mark('FOCUS',.28,pi/2,.087,.082,black)
save('figure')
exec((root/'blender/scripts/camera.py').read_text(encoding='utf8'))
