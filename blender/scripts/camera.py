# Front-mounted FOCUS body. Use as part of studio.py, after the products.
# View plane XY, positive Z toward viewer.
from math import sqrt
grip=mat('Leather','232325',.15,.61)
foam=mat('Graphite','242426',.51,.38)
brand=mat('Badge','ff9019',.04,.41)
def plate(points,z0,z1,m,bevel):
    l=len(points)
    geom=[(x,y,z) for z in [z0,z1] for x,y in points]
    faces=[tuple(reversed(range(l))),tuple(range(l,l*2))]+[(i,(i+1)%l,(i+1)%l+l,i+l) for i in range(l)]
    o=obj(m.name,geom,faces,m)
    mod=o.modifiers.new('Rounded cast','BEVEL');mod.width=bevel;mod.segments=5
    mod=o.modifiers.new('Weighted','WEIGHTED_NORMAL')
    return o
def label(text,x,y,z,size,m=ink):
    cv=b.data.curves.new('Nameplate','FONT');cv.body=text;cv.size=size;cv.align_x='CENTER';cv.align_y='CENTER';cv.resolution_u=5
    o=b.data.objects.new('Label',cv);b.context.collection.objects.link(o)
    o.location=(x,y,z);o.data.materials.append(m)
def dot(x,y,z,r,h,m):
    o=disk(m,r,z,h,48);o.location.xy=(x,y)
def wheel(x,y,z,r,h,m):
    o=disk(m,r,0,h,72);o.rotation_euler.x=-pi/2;o.location=(x,y,z)
def knurl(x,y,z,r,h):
    wheel(x,y,z,r,h,black)
    for i in range(54):
        a=tau*i/54
        o=rect(edge,.022,h*.9,.019,x+r*cos(a),y+h/2,z+r*sin(a),.003)
        o.rotation_euler.y=-a
def camera():
    # Chassis, seals, bottom rails and shutter grip.
    rect(body,3.99,2.22,.882,-.214,.032,-1.26,.178)
    rect(black,3.943,.18,.85,-.214,-1.00,-1.259,.081)
    rect(foam,3.94,2.01,.779,-.21,.061,-1.185,.14)
    rect(grip,3.865,1.587,.532,-.21,-.104,-1.038,.09)
    rect(tread,1.064,2.164,1.162,-1.745,.05,-1.046,.234)
    rect(grip,.992,1.936,.872,-1.743,-.04,-.844,.19)
    rect(foam,1.08,.572,1.22,-1.742,.89,-1.021,.198)
    rect(black,.769,.207,.113,-1.783,.794,-.395,.054)
    rect(edge,.672,.148,.084,-1.783,.797,-.368,.04)
    for i in range(27):rect(tread,.013,.136,.023,-2.1+i*.0244,.799,-.32,.005)
    rect(tread,.114,1.75,.25,-1.212,-.063,-.728,.05)
    plate([(-1.38,.659),(1.69,.659),(1.79,.81),(1.79,1.067),(1.17,1.179),(.65,1.179),(.38,1.39),(-.572,1.39),(-.873,1.156),(-1.38,1.156)],-1.62,-.817,foam,.064)
    plate([(-.889,.822),(.845,.822),(.527,1.542),(.426,1.61),(-.44,1.61),(-.559,1.541)],-1.651,-.61,body,.084)
    plate([(-.763,.943),(.763,.943),(.51,1.467),(.432,1.484),(-.438,1.484),(-.511,1.467)],-1.11,-.585,foam,.04)
    rect(edge,.649,.077,.62,0,1.625,-1.206,.021)
    rect(black,.492,.037,.58,0,1.672,-1.227,.012)
    label('FOCUS',0,1.297,-.579,.269)
    # Drive and exposure wheels.
    knurl(-1.28,1.135,-1.27,.345,.225)
    knurl(1.27,1.12,-1.283,.373,.193)
    wheel(1.27,1.315,-1.283,.301,.023,edge)
    wheel(-1.28,1.36,-1.27,.288,.023,body)
    wheel(-1.85,1.12,-.876,.248,.09,black)
    wheel(-1.85,1.21,-.876,.22,.028,steel)
    wheel(-1.85,1.238,-.876,.199,.064,body)
    rect(brand,.049,.074,.018,1.304,1.074,-.883,.006)
    for x,y in [(-2.24,.934),(1.8,.868)]:
        rect(steel,.205,.132,.339,x,y,-1.202,.051)
        rect(black,.088,.062,.021,x,y,-1.031,.018)
    dot(-1.058,.893,-.821,.14,.045,black)
    dot(-1.058,.893,-.776,.096,.014,glass)
    dot(-1.06,.913,-.761,.023,.008,steel)
    for x,y in [(1.544,-.756),(-1.118,-.793)]:
        dot(x,y,-.78,.05,.02,edge)
        for a in [0,pi/2]:
            o=rect(black,.059,.009,.004,x,y,-.757,.0);o.rotation_euler.z=a+.3
    rect(black,.21,.524,.157,1.115,-.289,-.729,.068)
    rect(edge,.161,.453,.112,1.115,-.284,-.672,.052)
    rect(black,.136,.418,.065,1.115,-.284,-.645,.03)
    # Printed orange camera emblem.
    x=1.362;y=.882;r=.166
    plate([(x-r,y-r),(x+r,y-.53*r),(x+r,y+.57*r),(x-r,y+r)],-.797,-.732,brand,.002)
    rect(brand,.078,.025,.006,x-.072,y+.148,-.732,.0)
    dot(x-.057,y+.08,-.73,.013,.003,ink)
    o=ring(ink,.084,-.73,.004,.013,n=48);o.location.xy=(x+.036,y-.016)
    label('FX',1.384,.429,-.766,.164,ink)
    label('AF  /  MF',1.38,.195,-.766,.06,ink)
    ring(steel,1.044,-.858,.113,.159,.012)
    ring(black,1.033,-.751,.084,.202,.009)
    ring(foam,.994,-.68,.135,.19,.021)
    ring(edge,.986,-.549,.03,.124,.007)
    ring(black,.964,-.515,.073,.145,.012)
    dot(-.954,.511,-.797,.049,.117,brand)
    lens()
camera()
save('camera')
