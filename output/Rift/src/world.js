import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const {sin,cos,PI,abs,max,min,sqrt,atan2,hypot}=Math
import {feather} from "./feather.js"
window.makeWorld=(canvas,profile)=>{
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.setSize(1440,810,false)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(360/PI*Math.atan(405/1180),16/9,5,4400)
 scene.fog=new T.FogExp2(0x78b9c5,.00026)
 const sun=new T.DirectionalLight(0xffecd0,2.45),rim=new T.DirectionalLight(0x9befff,2.8),fill=new T.HemisphereLight(0xcce9ff,0x6e6172,1.55)
 sun.position.set(-6,10,5);rim.position.set(2,4,-6);scene.add(sun,rim,fill)
 const flash=new T.PointLight(0xff821c,0,230);scene.add(flash)
 const batches=[],mat=new T.MeshPhongMaterial({shininess:38,specular:0x353842}),base=new T.BoxGeometry(),white=new T.MeshBasicMaterial()
 function batch(geometry,m=mat){
  let a=new T.InstancedMesh(geometry,m,2200);a.frustumCulled=false;a.count=0;a.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batches.push(a);scene.add(a);return a
 }
 const cube=batch(base),round=batch(new RoundedBoxGeometry(1,1,1,1,.15)),neon=batch(base,white),orb=batch(new T.SphereGeometry(.5,14,10)),beam=batch(new T.CylinderGeometry(.5,.5,1,16)),cone=batch(new T.CylinderGeometry(.49,.32,1,14)),nut=batch(new T.CylinderGeometry(.5,.5,1,28).rotateX(PI/2)),disc=batch(new T.CylinderGeometry(.5,.5,1,32).rotateX(PI/2),white)
 const ob=new T.Object3D(),pal=new Map()
 function shape(batch,x,y,z,w,h,d,c,a=0,tilt=0){
  ob.position.set(x,-y,z);ob.scale.set(w,h,d);ob.rotation.set(0,tilt,-a,'ZYX');ob.updateMatrix()
  if(!pal.has(c))pal.set(c,new T.Color(c))
  batch.setMatrixAt(batch.count,ob.matrix);batch.setColorAt(batch.count++,pal.get(c))
 }
 const box=(...args)=>shape(cube,...args),soft=(...args)=>shape(round,...args),ball=(...args)=>shape(orb,...args),lit=(...args)=>shape(neon,...args)
 function rod(x,y,u,v,z,r,c,b=beam){shape(b,(x+u)/2,(y+v)/2,z,r,hypot(u-x,v-y)+1,r,c,atan2(x-u,v-y))}
 const black=0x101724,iron=0x435568,chrome=0xabbaca,red=0xd91329,orange=0xff7213,cyan=0x59ffff,skin=0xffb188,hair=0x1d1324
 function deck(x,w,y,deep,cam,stage){
  const len=w/Math.ceil(w/181),accent=[0xffa518,0x27d1fb,0xf64c20][stage],depth=deep?210:129
  for(let i=0;i<Math.round(w/len);i++){
   let X=x+len*(i+.5)
   if(X<cam-240||X>cam+1680)continue
   box(X,y+29,0,len,47,depth-14,black)
   if(deep){
    box(X,y+175,-34,len,257,155,0x132433)
    for(let h=0;h<6;h++)box(X,y+89+h*16,56,len-14,8,27,0x263746)
    box(X,y+135,84,21,Math.hypot(185,len-27),24,iron,(i%2?1:-1)*.67)
    box(X-len/2,y+144,80,22,207,42,iron)
    box(X,y-32,-92,7,73,7,iron);box(X,y-65,-92,len+1,6,7,0x455959)
    box(X,y-43,-92,len+1,3,3,black)
    if(i%4===0)lit(X,y-68,-92,8,5,8,0xff500c)
   }
   for(let j=-1;j<=1;j++){
    let a=X+j*len/3
    box(a,y+6,0,len/3-1.7,12,depth,i%4===2?0x687788:0x929c9e)
    for(let side of [-1,1])box(a,y-1,side*(depth/2-12),len/3-2,2,11,i%3===0?accent:0xecd8a1)
    for(let k=-1;k<=1;k++)box(a+k*7,y-.6,1,4,1.4,45,iron)
   }
   let Z=depth/2
   soft(X,y+32,Z-6,len-4,43,21,iron)
   box(X,y+29,Z+5,len*.68,20,4,black)
   if(i%2){
    for(let k=-3;k<=3;k++)box(X+k*len*.081,y+29,Z+8,len*.044,17,2,accent,.48)
   }else lit(X,y+29,Z+9,len*.58,5,2,stage===2?0xff6922:cyan)
   for(let s of [-1,1]){
    let a=X+s*(len/2-12)
    box(a,y+28,Z+5,18,44,10,i===0||i>=(w/len-1.1)?accent:0x6b7a88)
    shape(nut,a,y+25,Z+11,8,8,5,black)
   }
  }
 }
 function turbine(x,y,z,r,time,stage){
  let c=stage===2?0xff6014:0x3cf7ff
  for(let [size,off,col] of [[2.26,0,iron],[2.19,13,black],[2.09,25,chrome],[1.98,34,black]])shape(nut,x,y,z+off,r*size,r*size,68,col)
  for(let i=0;i<18;i++){
   const a=i*PI/9+tOsc(time),b=i*PI/9
   box(x+cos(a)*r*.57,y+sin(a)*r*.57,z+82,r*.8,r*.13,24,iron,a+.2,.37)
   lit(x+cos(b)*r*1.021,y+sin(b)*r*1.021,z+67,r*.18,7,6,c,b+PI/2)
  }
  for(let k=0;k<32;k++){
   let a=k*PI/16
   shape(nut,x+cos(a)*r*1.09,y+sin(a)*r*1.09,z+51,13,13,16,chrome)
   box(x+cos(a)*r*.86,y+sin(a)*r*.86,z+43,18,9,13,0x4ccce5,a)
  }
  shape(nut,x,y,z+92,r*.6,r*.6,46,iron)
  shape(disc,x,y,z+117,r*.38,r*.38,6,c)
  shape(nut,x,y,z+125,r*.29,r*.29,24,black)
 }
 const tOsc=a=>a*.62
 function industry(cam,time,stage){
  for(let i=Math.floor(cam/880)-1;i<=Math.floor(cam/880)+3;i++){
   let x=i*880+347
   if(stage===1){
    for(let k=-2;k<=2;k++){
     box(x+k*171,15,-200,154,77,202,iron)
     box(x+k*171,30,-93,147,42,30,black)
     for(let n=-2;n<=2;n++)lit(x+k*171+n*25,33,-75,13,24,4,k%2?cyan:orange,.25)
    }
    box(x,400,-940,890,1600,85,black)
    for(let j=0;j<7;j++)box(x-390+j*130,405,-835,116,1400,95,iron)
    turbine(x,345,-724,350,time*(i%2?-1:1),stage)
    for(let s of [1,-1]){
     box(x+s*412,405,-510,79,1500,143,0x192434)
     lit(x+s*410,408,-432,9,1060,8,cyan)
    }
    box(x,0,-310,885,105,210,iron)
    for(let j=0;j<3;j++)rod(x-455,716+j*46,x+455,716+j*46,-400,37,j===1?orange:iron)
   }else{
    let h=stage===2?95+143*sin(i):335+158*cos(i)
    if(stage===2?i%3===1:i%3!==1){
     let z=-630
     box(x,h+507,z,145,1000,176,0x213847)
     for(let j=0;j<4;j++)rod(x-52+j*33,h,x-52+j*33,1000,z+99,27,j===1?orange:iron)
     for(let k=0;k<6;k++)box(x,h+k*141,z+32,185,25,241,0x243745)
     box(x,h+11,z,251,31,238,chrome);box(x,h-10,z,207,25,187,black)
     for(let j=-1;j<2;j++){
      box(x+j*36,h-73,z,6,145+61*j,6,black)
      lit(x+j*36,h-148-30*j,z,10,12,10,0xff3009)
     }
     if(stage===2)turbine(x,h+270,z+150,153,time,stage)
    }
    for(let j=0;j<2;j++)box(x,774+j*36,-675,882,23,95,0x1c3544)
    for(let j=-3;j<4;j++)box(x+j*126,796,-660,8,102,11,iron,j%2?.97:-.97)
   }
  }
 }
 const heroine=feather(renderer,profile)
 function bot(e,time,dir){
  const boss=e.boss,x=e.x,y=e.y,r=boss?2.85:e.elite?1.75:1,c=e.hit>0?0xffb489:e.maxHp===124?0x1879cd:e.maxHp===178?0xff490e:e.elite?0xf27813:0xbc1f25
  function part(u,v,z,w,h,d,col,angle=0,b=round){shape(b,x+dir*r*u,y+r*v,z*r,r*w,r*h,r*d,col,angle*dir)}
  if(e.kind==='walker'){
   const phase=(e.time||0)*4.6,armor=e.hit>0?0xffcead:0x7444ae
   for(const side of [-1,1]){
    const foot=side*21*cos(phase),lift=max(0,side*sin(phase))*13,z=side*9
    const knee=foot*.5-9-lift*.6
    function strut(x1,y1,x2,y2,w,col){
     part((x1+x2)/2,(y1+y2)/2,z,w,hypot(x2-x1,y2-y1)+3,w,col,atan2(x1-x2,y2-y1))
    }
    strut(0,8,knee,32-lift*.6,16,iron)
    strut(knee,32-lift*.6,foot,59-lift,14,black)
    part((knee+foot)/2,44-lift*.8,z+6,12,17,6,armor,atan2(knee-foot,27-lift*.4))
    part(knee,32-lift*.6,z+7,14,14,6,black,0,nut)
    part(knee,32-lift*.6,z+10,7,7,3,chrome,0,nut)
    part(foot-3,61-lift,z,23,11,18,iron)
    part(foot-3,66-lift,z,24,4,19,black)
   }
   part(2,-10,0,32,46,31,black)
   part(19,-18,0,17,37,26,iron,-.14)
   for(let i=0;i<4;i++)part(21,-27+i*5,14,10,2,3,black)
   part(-4,-17,4,41,26,30,armor,.2)
   part(-8,-41,1,36,33,31,iron,0,orb)
   part(-10,-48,5,37,16,29,armor,-.13)
   part(-14,-41,15,30,11,6,black,-.13)
   part(-17,-41,19,21,4,2,0xff72ff,-.13,neon)
   part(3,-42,16,13,13,7,chrome,0,nut)
   part(4,-42,21,8,8,4,black,0,nut)
   part(-12,-31,13,15,8,9,iron,.24)
   part(-32,-11,16,58,10,14,black)
   part(-29,-13,23,28,10,7,iron)
   part(-32,-13,27,18,3,2,0xfa62ff,0,neon)
   part(-56,-11,17,12,14,16,iron)
   part(-25,-1,18,9,15,9,black,-.3)
   part(0,-13,22,16,27,14,iron,.32)
   part(-8,-5,23,25,11,12,black,.22)
   part(0,-25,23,23,20,18,armor,-.15)
   part(1,-24,33,14,4,2,chrome,-.15)
   return
  }
  if(e.kind==='wasp'){
   for(let s of [-1,1]){
    part(3,s*16,0,82,10,16,0xffa800,s*.38)
    part(22,s*22,0,33,6,12,black,s*.38)
    part(40,s*25,0,26,3,9,0xffe619,s*.35,neon)
   }
   part(0,0,0,65,26,24,black,0,orb);part(-21,0,13,20,12,6,0xffca20,0,disc)
   part(-21,0,17,9,7,3,0xffffcf,0,disc)
   for(let j=0;j<3;j++)part(j*7,0,13,4,15-j*2,3,iron,.3)
   part(31,0,0,23,9,10,orange,0,cone)
   return
  }
  if(e.kind==='bomber'){
   for(let s of [-1,1]){
    part(35*s,0,0,31,40,42,0x2e5864)
    part(35*s,0,22,25,29,6,iron)
    for(let i=-1;i<=1;i++)part(35*s,i*6,26,16,3,3,black,-.18*s)
    part(35*s,-20,0,19,12,19,black,0,beam)
    part(35*s,22,0,28,7,28,cyan,0,neon)
    part(35*s,-27,0,6+46*abs(cos(time*34)),5,8,iron)
   }
   part(0,-9,0,82,31,35,0x16828f);part(0,10,0,41,39,38,black,0,orb);part(0,10,17,24,24,9,0xff681c,0,disc)
   return
  }
  if(e.kind==='sniper'||e.kind==='mortar'){
   const mortar=e.kind==='mortar',a=mortar?.85:0,c=mortar?0xf17822:0x115c93
   part(0,36,0,91,23,45,black);part(0,25,0,72,14,48,iron)
   part(-31,-3-30*sin(a),0,84,mortar?27:10,20,black,a)
   part(-40,-3-40*sin(a),0,32,mortar?30:13,25,c,a)
   part(0,3,0,58,44,43,c);part(0,3,24,32,32,8,black,0,nut)
   part(0,3,29,17,17,4,mortar?0xffbf00:0xff1152,0,disc)
   for(let j=-2;j<=2;j++)part(j*14,36,24,8,11,4,c,.45)
   part(0,3,32,8,8,3,0xfff2bc,0,disc)
   for(let j of [-1,1]){
    part(j*22,3,22,9,34,6,iron,-j*.2)
    for(let k of [-1,1])part(j*22,k*11+3,26,4,4,3,chrome,0,nut)
    part(j*37,36,23,16,16,6,iron,0,nut)
    part(j*37,36,27,9,9,4,black,0,nut)
   }
   if(!mortar){part(-7,-24,0,42,13,20,iron);part(-27,-24,11,13,8,4,0xff1456,0,neon)}
   return
  }
  if(e.tank||boss){
   for(let s of [-1,1])for(let t of [-1,1]){
    let a=s*(41+t*6)+sin(time*4+s)*2
    part(a,-1,t*20,36,17,15,c,s*.75)
    part(a+s*13,24,t*20,16,53,16,black,-s*.22,cone)
    part(a+s*12,3,t*20,14,20,18,iron,-s*.32)
    part(a+s*11,12,t*20,21,34,21,c,-s*.39)
    part(a+s*12,7,t*20+11,15,15,4,black,0,nut)
    part(a+s*12,7,t*20+14,9,9,4,chrome,0,nut)
    part(a+s*12,7,t*20+17,5,5,3,black,0,nut)
    for(let j=0;j<3;j++)part(a+s*(13+j),19+j*4,t*20+11,11,2,3,black,.1*s,cube)
    part(a+s*17,37,t*20,19,11,19,iron,-s*.22)
    part(a+s*18,46,t*20,21,9,20,c)
   }
   part(4,0,0,84,38,47,black);part(9,-26,0,71,28,43,c)
   part(-34,-26,0,64,12,13,iron);part(-67,-26,0,18,16,16,black)
   part(4,-40,0,47,6,35,black)
   part(-1,-44,0,24,5,28,iron)
   part(27,-25,18,14,31,15,iron)
   part(26,-27,27,10,22,3,black)
   for(let j=0;j<4;j++)part(26,-34+j*4,29,8,1.5,3,chrome,0,cube)
   for(let j=0;j<3;j++)part(-55+11*j,-26,0,4,16,16,black)
   part(-30,-26,20,15,16,10,black)
   part(-30,-26,26,9,6,4,0xff430b,0,neon)
   part(30,-46,-7,3,20,4,iron)
   for(let i=0;i<4;i++)part(6+i*8,-26,23,4,11,2,0xffbc1b,.48,cube)
  }else{
   for(let s of [-1,1]){
    part(13,-5,s*21,59,13,18,c,-.32);part(4,10,s*22,23,19,18,iron);part(4,21,s*22,16,5,14,0xff9323,0,neon)
   }
   part(9,-20,0,42,15,12,c,-.45);part(-28,11,0,49,9,13,black)
  }
  part(0,0,0,63,31,34,c,0,orb)
  part(10,0,17,17,25,10,iron,.24)
  for(let h=-1;h<=1;h++)part(9,h*5,23,12,3,3,black,0,cube)
  part(-13,0,14,34,34,15,chrome,0,nut)
  if(boss){
   for(let k=0;k<8;k++){
    let a=k*PI/4
    part(-13+15*cos(a),15*sin(a),23,2.7,2.7,3,black,0,nut)
   }
   part(-9,-28,23,27,13,4,iron,-.18)
   for(let j=0;j<4;j++)part(-18+j*5,-26-j,26,2.5,7,2,black,.25)
   part(-68,-26,10,13,4,3,orange,0,neon)
   if(e.maxHp===124){
    for(let j=0;j<3;j++){
     part(-15+j*13,-49,0,11,21,23,iron,.21)
     part(-15+j*13,-51,13,5,11,3,cyan,.21,neon)
    }
   }
   if(e.maxHp===178){
    part(0,-55,0,50,17,34,black)
    for(let j=-1;j<=1;j++){
     part(j*15,-55,18,13,13,6,chrome,0,nut)
     part(j*15,-55,22,9,9,4,orange,0,disc)
    }
   }
   if(e.maxHp>60)for(let j=0;j<3;j++){
    part(34+j*8,-40+j*3,-4,9,38,23,iron,.47)
    part(25+j*8,-57+j*3,-4,9,7,24,orange,.47)
   }
  }
  part(-13,0,18,27,27,15,black,0,nut);part(-13,0,27,18,18,5,0xff2010,0,disc);part(-13,0,30,9,9,3,0xfff9a1,0,disc)
 }
 return (cam,clock,stage,terrain,count,p,angle,moving,enemies)=>{
  batches.forEach(b=>b.count=0)
  camera.position.set(cam+720,-405,1180)
  scene.fog.color.setHex([0x64bacc,0x14335c,0xeb6948][stage])
  scene.fog.density=[.00026,.00034,.0003][stage]
  sun.color.setHex([0xffefdc,0xc3ddff,0xffab66][stage])
  rim.color.setHex([0xbdffff,0x38efff,0xff472a][stage])
  industry(cam,clock,stage)
  terrain.forEach(([x,w,y],i)=>{if(x<cam+W0+210&&x+w>cam-210)deck(x,w,y,i<count,cam,stage)})

  for(let e of enemies)if(e.x>cam-180&&e.x<cam+1650)bot(e,clock,e.x<p.x?-1:1)
  batches.forEach(b=>{b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true})
  renderer.render(scene,camera);heroine(p,cam,clock)
 }
}
const W0=1440
