import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,hypot,sqrt,max,min,atan2}=Math
const clamp=x=>max(0,min(1,x)),mix=(x,y,a)=>x+(y-x)*a
export function feather(renderer,image){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1440,810,0,1,2000)
 cam.position.z=700
 function node(parent,x=0,y=0,z=0){let n=new T.Group();parent.add(n);n.position.set(x,y,z);return n}
 const root=node(scene),coat=node(root),head=node(coat,1,74,0),gun=node(root)
 const shine=new T.DirectionalLight(0xffefdc,2.85),rim=new T.DirectionalLight(0xff9e66,4)
 shine.position.set(-5,11,7);rim.position.set(-5,4,-6)
 const flare=new T.PointLight(0xffae5b,0,175)
 root.add(flare);scene.add(shine,rim,new T.HemisphereLight(0xe6efff,0xffcaba,1.18))
 const color=(c,s=28)=>new T.MeshPhongMaterial({color:c,shininess:s,specular:0x47424b})
 const dark=color(0x131222),leather=color(0x211920,40),metal=color(0x535065),crimson=color(0xd20b25),copper=color(0xff8150),skin=color(0xe2a07b),silk=color(0x47303e,16),hair=color(0x261622,45),cyan=new T.MeshBasicMaterial({color:0x57ffff})
 const tex=new T.Texture(image);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const paint=new T.MeshPhongMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,color:0x888888,alphaTest:.48,side:T.DoubleSide,specular:0x101010})
 const cube=new RoundedBoxGeometry(1,1,1,2,.12),sphere=new T.SphereGeometry(1,20,14)
 function mesh(parent,geometry,mat,x=0,y=0,z=0){const m=new T.Mesh(geometry,mat);parent.add(m);m.position.set(x,y,z);return m}
 function box(n,x,y,z,w,h,d,m,a=0){let b=mesh(n,cube,m,x,y,z);b.rotation.z=a;b.scale.set(w,h,d);return b}
 function oval(n,x,y,z,w,h,d,m){let b=mesh(n,sphere,m,x,y,z);b.scale.set(w,h,d);return b}
 // Cross sections follow the chin, temples, collar, rib cage, waist and belt.
 // Each ring is a closed ellipse with its own center and sagittal radius.
 function profile(n,rows,px,py,scale){
  let xyz=[],uv=[],ids=[],N=40
  rows.forEach(([v,l,r,depth],i)=>{
   for(let j=0;j<=N;j++){
    let a=j*2*PI/N,u=(l+r)/2+(r-l)/2*cos(a)
    xyz.push((u-px)*scale,(py-v)*scale,sin(a)*depth)
    uv.push(u/1086,1-v/1448)
    let k=i*(N+1)+j
    if(i&&j)ids.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals()
  return mesh(n,geo,paint)
 }
 profile(head,[[72,695,817,3],[97,631,878,9],[146,591,924,13],[222,566,940,14],[274,573,890,13],[324,588,912,12],[358,622,881,11],[409,616,866,8],[449,631,781,6]],730,422,.086)
 profile(coat,[[391,599,787,9],[442,607,825,12],[504,600,849,14],[573,592,845,16],[637,589,939,18],[704,597,986,19],[757,608,965,18],[808,647,946,15],[930,671,936,13],[1010,681,916,13],[1086,607,936,17],[1156,563,958,19],[1222,541,935,19],[1284,532,924,16],[1341,556,859,10],[1374,614,793,6]],749,1220,.092)
 const tail=node(head,-12,27,-5)
 profile(tail,[[2,463,538,1],[28,381,591,6],[72,324,652,9],[130,254,622,10],[225,49,569,11],[349,19,552,12],[503,5,492,11],[645,8,318,8],[758,4,222,6],[889,2,257,4],[1040,57,254,3],[1164,71,145,1]],603,102,.096)
 // Smooth sampled profiles around each limb's local long axis.
 function limb(n,rows,m){
  let points=new T.SplineCurve(rows.map(([y,r])=>new T.Vector2(r,-y))).getPoints(28)
  const geo=new T.LatheGeometry(points.reverse(),20);geo.computeVertexNormals();return mesh(n,geo,m)
 }
 const legs=[],arms=[]
 for(let side of [-1,1]){
  let leg=node(root,0,0,side*9),shin=node(leg,0,-58),boot=node(shin,0,-55)
  const stocking=side>0?color(0x583942,12):color(0x32202b,12)
  limb(leg,[[-10,0],[-6,10],[3,13.3],[14,13.1],[28,11.2],[45,8.3],[55,6.6],[61,5],[64,0]],stocking)
  limb(leg,[[-10,0],[-4,12],[3,14],[11,13.9],[14,13.6]],leather)
  limb(leg,[[19,13],[23,12.6]],dark)
  if(side>0){
   box(leg,-5,-13,12,9,18,5,leather,-.14)
   box(leg,-4,-8,15,8,3,2,metal);box(leg,-4,-15,15,2,4,1,cyan)
   box(leg,5,-21,12,5,5,2,metal)
  }
  oval(shin,1,0,0,6.3,6.3,6.6,stocking)
  limb(shin,[[-3,5],[3,6],[14,7.6],[26,7],[45,4.2],[55,4.5]],stocking)
  limb(shin,[[10,7.6],[14,8.3],[22,8.2],[35,6],[47,5],[55,6],[59,5]],leather)
  limb(shin,[[10,7.9],[12,8.5],[14,8.4]],crimson)
  box(shin,1,-24,7,1.2,16,1,metal,-.1)
  oval(boot,0,0,0,6,6,6,leather)
  oval(boot,5,-3,0,10,5,6,leather).rotation.z=-.4
  oval(boot,11,-6,0,9,4,6,leather)
  oval(boot,11,-9,0,9,1.4,6,crimson)
  box(boot,-3,-7,0,5,7,7,dark)
  legs.push({side,leg,shin,boot})
  let arm=node(root),fore=node(root)
  profile(arm,[[480,631,708,2],[516,589,765,6],[573,557,780,9],[642,545,761,9],[718,534,706,8],[827,516,671,7],[933,487,646,7],[1005,492,630,6],[1045,516,606,4]],663,580,.08)
  limb(fore,[[-5,0],[0,5.8],[8,6.4],[20,4.9],[31,3.7]],skin)
  limb(fore,[[16,5.7],[18,6.1],[25,5.5],[32,5]],leather)
  box(fore,0,-20,5,8,2,1,metal)
  oval(fore,0,-33,0,6,6,6,dark)
  arms.push({arm,fore,side})
 }
 box(gun,19,0,0,51,14,11,dark);box(gun,58,1,0,42,12,10,metal);box(gun,80,1,0,25,6,7,dark)
 box(gun,94,1,0,14,10,11,leather);box(gun,23,-11,0,10,21,8,dark,.27)
 box(gun,34,10,0,22,7,8,leather);box(gun,43,10,3,3,6,4,cyan)
 box(gun,17,5,6,32,3,1,metal);box(gun,54,1,6,24,2,2,cyan)
 for(let i=0;i<5;i++)box(gun,38+i*7,-3,5,4,2,2,dark)
 for(let i=0;i<3;i++)box(gun,90+i*4,1,6,2,6,1,metal)
 let activated=false
 return (p,camX,time)=>{
  if(!activated){tex.needsUpdate=true;activated=true}
  let {pace,phase,air,crouch,hip,lean,tilt,gunX,gunY,recoil}=p.pose
  root.position.set(p.x-camX,810-p.y,0);root.scale.set(p.dir*p.size,p.size,p.size)
  coat.position.set(0,hip,0);coat.rotation.z=-lean
  head.rotation.z=lean*.64+tilt*.25+.015*sin(time*4)
  const f=p.pose.flight,apex=1-f*f,extend=clamp((f+.12)*1.3)
  tail.rotation.z=-.09-.67*pace+.42*f+.085*sin(time*5)-lean*.3
  for(let {side,leg,shin,boot} of legs){
   let u=(phase/(PI*2)+(side>0?.5:0))%1
   let stride=u<.44?1-u/.22:-cos((u-.44)/.56*PI),lift=u<.44?0:sin((u-.44)/.56*PI)
   let x=mix(32*side,45*stride-6,pace),h=11+lift*35*pace
   const lead=side>0
   const reach=lead?mix(19+9*apex,33,extend):mix(-62+11*apex,-30,extend)
   const liftY=lead?mix(51+apex*15,12,extend):mix(25+apex*25,17,extend)
   x=mix(x,reach,air);h=mix(h,liftY+(!p.air?7*apex:0),air)
   x=mix(x,40*side,crouch)
   let y=hip-h,L=min(112.99,hypot(x,y)),a=atan2(x,y)+Math.acos(min(1,(58*58+L*L-55*55)/(116*L)))
   leg.position.y=hip;leg.rotation.z=a;shin.rotation.z=-Math.acos((L*L-58*58-55*55)/(2*58*55))
   boot.rotation.z=-a-shin.rotation.z-.72*lift*pace-air*(lead?.32:.93)*(1-.8*extend)
  }
  gun.position.set(gunX,gunY,11);gun.rotation.z=tilt
  for(let {side,arm,fore} of arms){
   const near=side>0,d=near?16:44
   const sx=(near?-8:4)+58*sin(lean),sy=hip+58*cos(lean)
   const x=gunX+d*cos(tilt)+6*sin(tilt)-sx,y=sy-gunY-d*sin(tilt)+6*cos(tilt)
   const L=min(67.99,max(2.01,hypot(x,y)))
   const a=atan2(x,y)-Math.acos((L*L+136)/(70*L))
   arm.position.set(sx,sy,near?20:-13)
   arm.rotation.z=a+.226
   fore.position.set(sx+35*sin(a),sy-35*cos(a),near?20:-1)
   fore.rotation.z=atan2(x-35*sin(a),y-35*cos(a))
  }
  flare.position.set(gunX+100*cos(tilt),gunY+100*sin(tilt),36);flare.intensity=recoil*24000
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true
 }
}
