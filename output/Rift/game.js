'use strict'
const $=s=>document.querySelector(s),canvas=$('#hud'),overlay=canvas.getContext('2d'),back=$('#sky').getContext('2d');let g=overlay,world
const W=1440,H=810,end=21840,floor=652,pi=Math.PI,{sin,cos,abs,min,max,random,hypot}=Math
const clamp=(v,l,h)=>min(h,max(l,v)), touch=matchMedia('(pointer:coarse)').matches
const art=['valley','atlas','ace','port','profile'].map(n=>{let a=new Image();a.src=window.localArt?.[n]||'assets/'+n+'.png';return a})
const [valley,atlas,ace,port,profile]=art
const gates=[5900,12600,20400]
const groundTiles=[[0,1560,652],[1710,960,610],[2830,1170,652],[4170,940,590],[5260,2120,652],
[7540,1020,604],[8720,940,652],[9840,1360,600],[11375,1990,652],
[13520,1450,575],[15140,1080,652],[16405,980,589],[17540,1320,645],[19020,2820,652]]
const terrain=[...groundTiles,
[864,455,475],[1430,310,360],[2030,320,430],[2520,360,335],[3040,400,490],[3620,410,350],[4100,320,430],[4750,395,398],[5240,310,315],[5610,350,475],[6130,240,450],
[7100,405,489],[7720,450,408],[8320,503,337],[8850,331,494],[9350,380,334],[10020,409,422],[10640,484,286],[11160,408,440],[11770,430,470],[12160,351,295],[12790,257,453],
[13220,417,404],[13980,330,369],[14450,490,244],[14900,364,452],[15500,390,451],[15960,496,317],[16820,384,411],[17300,387,294],[17840,360,451],[18400,389,299],[18960,310,440],[19460,400,315],[20160,312,450]]
const startMobs=[[754,340],[1125,475,1],[1336,222],[1890,610,1],[2180,335],[2440,240],[2580,610,1],[3020,290],[3260,490,1],[3470,652,1],[3820,239],[4100,310],[4450,590,1],[4710,297],[4970,398,1],[5280,225],[5550,652,1],[5710,351],[6050,264]]
for(let [x,w,y] of groundTiles.slice(5)){
 for(let j=0;j<w-170;j+=460){
  let a=x+160+j
  if(a>20150||gates.some(k=>a>k&&a<k+1120))continue
  startMobs.push([a,y-230-(j%3)*54],[a+91,y,j===460?2:1])
 }
}
for(let [x,w,y] of terrain.slice(groundTiles.length+11))if(!gates.some(k=>x>k&&x<k+1170))startMobs.push([x+w*.56,y,1])

let lastBeat=-1,fireQ=0,anchor=null,restoreReady=false,pausedFrom
let p,enemies,bullets,fx,drops,cam,t,mode,score,boss,shake,flash,checkpoint,banner,notice,jumpQ,keys={},muted=false,ac,noise,clock=0
function reset(retry=false){
 if(!retry){anchor=null;playTime=0}
 gate=stage=anchor?.gate??0;cds=[0,0,0];ray=pulse=angle=0;rockets=[]
 lastPing=-1;lastBeat=-1;fireQ=0;restoreReady=false
 p={size:.81,pose:{flight:0,pace:0,air:0,crouch:0,phase:0,hip:117,land:0,lean:0,tilt:0,gunX:15,gunY:172,recoil:0},mods:[],boost:{},x:239,y:floor,dir:1,v:0,hp:4,ground:true,air:1,grace:.1,cd:0,inv:0,power:0,run:0,duck:false}
 enemies=startMobs.map(([x,y,tank],i)=>({x,y:y-(tank?49:0),base:y,tank,elite:tank===2,hp:tank===2?18:tank?9:4,cd:(x<3000?1.32:.86)+i%3*.19,hit:0,phase:i}))
 let airIndex=0,landIndex=0
 for(let e of enemies){
  e.home=e.x
  e.kind=e.elite?'elite':e.tank?['sniper','walker','turret','mortar'][landIndex++%4]:['scout','wasp','bomber'][airIndex++%3]
  if(e.kind==='walker'){e.y=e.base-67;e.hp=7}
  if(e.kind==='wasp'){e.hp=3;e.cd=.83}
 }
 drops=[[475,550,'spread'],[2100,350,'rapid'],[3200,405,'pierce'],[4810,320,'spread'],
 [7940,330,'rapid'],[9120,565,'spread'],[10780,208,'guard'],[11920,385,'pierce'],
 [14110,288,'spread'],[15640,365,'rapid'],[17980,368,'pierce'],[19660,233,'spread']]
 drops=drops.map(([x,y,kind])=>({x,y,kind}))
 p.orbitCD=0;p.guard=0
 bullets=[];fx=[];t=cam=score=shake=flash=checkpoint=jumpQ=banner=0;boss=null;mode='ready';keys={};$('#overlay').hidden=true
 if(anchor){
  checkpoint=anchor.checkpoint;score=anchor.score;p.x=anchor.x;p.y=anchor.y;p.inv=1.6;cam=p.x-390
  enemies=enemies.filter(e=>e.x>p.x+135)
  p.mods=[...anchor.mods];syncMods();p.guard=anchor.guard
  drops=drops.filter(d=>d.x>p.x&&!anchor.taken.includes(d.x))
  restoreReady=true
 }
}
const names=['裂谷水电站','深潜机房','熔光港区']
const cooldowns=[12,16,19],powers=['聚能光束','蜂群导弹','电磁脉冲']
let cds=[0,0,0],stage=0,gate=0,lockX=0,ray=0,pulse=0,angle=0,rockets=[],rayLine,playTime=0
const bgm=['rush','siege'].map(k=>{let m=new Audio('assets/'+k+'.mp3');m.loop=true;m.volume=.51;return m})
let track=-1
const slider=$('#musicGain'),shots=$('#fxGain')
function setMix(){
 for(let m of bgm)m.volume=Number(slider.value)/100
 if(ac)ac.out.gain.setTargetAtTime(muted?0:Number(shots.value)/100,ac.currentTime,.012)
}
slider.oninput=shots.oninput=setMix
setMix()
function music(){
 let i=muted||(mode!=='play'&&mode!=='ready')?-1:boss?1:0
 if(track===i)return
 if(track>=0)bgm[track].pause()
 track=i
 if(i>=0)bgm[i].play().catch(()=>track=-1)
}
function audio(){
 if(!ac){
  ac=new AudioContext()
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1
  ac.master=ac.createDynamicsCompressor();ac.master.threshold.value=-14;ac.master.ratio.value=5;ac.out=ac.createGain();ac.master.connect(ac.out).connect(ac.destination);setMix();prime()
 }
 if(ac.state==='suspended')ac.resume()
}
function sfx(freq,to,len,vol=.07,hiss=false,delay=0,kind='sine'){
 if(!ac||muted)return
 const a=hiss?ac.createBufferSource():ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+delay
 if(hiss){a.buffer=noise;let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;f.frequency.exponentialRampToValueAtTime(to,now+len);a.connect(f);f.connect(gain)}
 else{a.type=kind;a.frequency.value=freq;a.frequency.exponentialRampToValueAtTime(to,now+len);a.connect(gain)}
 gain.gain.value=0;gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(vol,now+.003);gain.gain.exponentialRampToValueAtTime(.0001,now+len);gain.connect(ac.master);a.start(now);a.stop(now+len)
}
const sampleurls=['shot1','shot2','shot3'].map(k=>window.localArt?.[k]||'assets/'+k+'.mp3')
const clips=[]
function prime(){
 for(const [i,url] of sampleurls.entries()){
  const decode=b=>ac.decodeAudioData(b).then(x=>clips[i]=x)
  if(url.startsWith('data:'))fetch(url).then(r=>r.arrayBuffer()).then(decode)
  else{let req=new XMLHttpRequest();req.open('GET',url);req.responseType='arraybuffer';req.onload=()=>decode(req.response);req.send()}
 }
}
let index=0,lastPing=-1
function gunSound(){
 if(muted||!ac)return
 let sample=clips[index++%3]
 if(sample){
  let source=ac.createBufferSource(),amp=ac.createGain()
  source.buffer=sample;source.playbackRate.value=.94+random()*.1+(p.boost.rapid>0?.19:0);amp.gain.value=.84
  source.connect(amp).connect(ac.master);source.start()
 }else sfx(8500,120,.17,.6,true)
 sfx(126,38,.199,.36)
 if(p.power>0)sfx(270,43,.16,.19,false,.009,'triangle')
 if(p.boost.pierce>0)sfx(1320,180,.16,.12,false,0,'triangle')
 if(index%4===1)sfx(3410,2750,.097,.045,false,.119)
}
function animate(dt){
 let r=p.pose,blend=1-Math.exp(-17*dt),moving=!!keys.a!==!!keys.d
 r.pace+=(Number(moving&&p.ground)-r.pace)*blend
 r.air+=(Number(!p.ground)-r.air)*blend
 r.crouch+=(Number(!!p.duck)-r.crouch)*blend
 r.flight+=(clamp(p.v/780,-1,1)-r.flight)*(1-Math.exp(-dt*26))
 r.land*=Math.exp(-dt*10)
 r.recoil*=Math.exp(-dt*31)
 r.phase+=dt*2*pi*2.02*r.pace
 r.hip=117-r.crouch*55-7*r.pace+sin(r.phase*2)*4*r.pace+1.3*sin(t*4)-r.land
 r.lean=.052+.20*r.pace+(.13-.085*r.flight)*r.air+.006*r.land+.17*r.crouch-.065*r.recoil
 let desired=Math.atan2(-sin(angle),cos(angle)*p.dir)
 r.tilt+=(desired-r.tilt)*(1-Math.exp(-dt*36))
 r.tilt=clamp(r.tilt,-pi/2,pi/2)
 r.gunX=15+sin(r.lean)*55+max(0,sin(r.tilt))*12-5*r.recoil
 r.gunY=r.hip+55+sin(t*4)*1.3+2*r.recoil
}
function aim(){
 const dx=Number(!!keys.d)-Number(!!keys.a),dy=Number(!!keys.s)-Number(!!keys.w)
 if(dy&&(dx||dy<0||!p.ground))return Math.atan2(dy,dx)
 let target,dist=770
 for(const e of enemies){
  const h=(e.x-p.x)*p.dir,v=e.y-p.y+p.size*p.pose.gunY,r=hypot(h,v)
  if(h>29&&abs(v)<h*.26+36&&r<dist&&e.x<cam+W+24){dist=r;target=e}
 }
 return target?Math.atan2(target.y-p.y+p.size*p.pose.gunY,target.x-p.x):p.dir===1?0:pi
}
function muzzle(){
 let r=p.pose
 return {x:p.x+p.dir*p.size*(r.gunX+101*cos(r.tilt)),y:p.y-p.size*(r.gunY+101*sin(r.tilt))}
}
function fire(){
 p.pose.recoil=1
 let {x,y}=muzzle()
 for(let lane=-p.power;lane<=p.power;lane++){
  const off=lane*(.18-.013*max(0,p.power-1))
  bullets.push({x,y,vx:cos(angle+off)*1440,vy:sin(angle+off)*1440,good:true,penetration:p.boost.pierce,extra:off!==0,life:.96,pierce:p.boost.pierce>0?new Set():null})
 }
 p.cd=[.118,.094,.078,.066][p.boost.rapid||0];burst(x,y,6,'#ffbc37',170);gunSound()
 fx.push({x:p.x+p.dir*29*p.size,y:p.y-p.size*p.pose.gunY,vx:-p.dir*(135+random()*160),vy:-160-random()*125,c:'#ffe39a',life:.58,shell:true})
}
function damage(e,d){
 if(e.hp<=0||mode!=='play')return
 e.hit=.06
 if(e.shield){burst(e.x-94,e.y,3,'#9fffff');return}
 if(t-lastPing>.13){lastPing=t;sfx(e.tank?1070:1720,367,.084,.104);sfx(6100,920,.077,.13,true)}
 e.hp-=d
 if(e.hp>0)return
 e.hp=0
 score+=e.boss?5000:e.elite?750:e.tank?450:300
 boom(e.x,e.y,e.boss?2:1)
 if(e.boss){
  bullets=[];rockets=[]
  if(gate===2){mode='finish';e.hit=1.55;music()}
  else{
   boss=null;gate++;stage=gate;p.hp=min(4,p.hp+1);cds=[0,0,0];music()
   checkpoint=gates[gate-1]+300
   anchor={mods:[...p.mods],guard:p.guard,taken:drops.filter(d=>d.used).map(d=>d.x),checkpoint,x:checkpoint,y:652,score,gate}
   message('区域突破  /  '+names[stage]);shake=15
  }
 }
}
function ult(i){
 if(cds[i]>0||mode!=='play')return
 cds[i]=cooldowns[i];angle=aim();const {x,y}=muzzle()
 let group=enemies.filter(e=>e.hp>0&&e.x>=cam-60&&e.x<=cam+W+50)
 if(i===0){
  ray=.45;rayLine={x,y,a:angle};shake=10;sfx(1840,52,.62,.23,false,0,'sawtooth');sfx(4500,85,.7,.3,true)
  for(let e of group){
   let dx=e.x-x,dy=e.y-y
   if(dx*cos(angle)+dy*sin(angle)>-80&&abs(dx*sin(angle)-dy*cos(angle))<(e.boss?164:83))damage(e,24)
  }
 }else if(i===1){
  for(let j=0;j<9;j++)rockets.push({x:p.x,y:p.y-99,vx:(j-4)*149,vy:-490-random()*220,lock:group[j%group.length],age:-j*.04})
  for(let j=0;j<6;j++)sfx(3600,100,.31,.27,true,.062*j)
 }else{
  pulse=.72;p.inv=3.5;bullets=bullets.filter(b=>b.good);shake=14
  sfx(115,28,.93,.6);sfx(1800,70,.65,.28,false,0,'triangle')
  group.forEach(e=>damage(e,12))
 }
}
function advancePowers(dt){
 cds=cds.map(v=>max(0,v-dt));ray-=dt;pulse-=dt
 for(let r of rockets){
  r.age+=dt
  if(r.age<0){r.x=p.x;r.y=p.y-104;continue}
  if(r.age>.22){
   if(!r.lock||r.lock.hp<=0)r.lock=enemies.find(e=>e.hp>0&&abs(e.x-cam-720)<760)
   let dx=(r.lock?.x??p.x+p.dir*1500)-r.x,dy=(r.lock?.y??p.y-165)-r.y,l=hypot(dx,dy)
   if(r.lock&&l<(r.lock.boss?103:38)){damage(r.lock,3);r.age=4;burst(r.x,r.y,13,'#ff9143');sfx(240,42,.23,.25);continue}
   r.vx+=(dx/l*970-r.vx)*dt*12;r.vy+=(dy/l*970-r.vy)*dt*12
  }
  r.x+=dt*r.vx;r.y+=dt*r.vy
 }
 rockets=rockets.filter(r=>r.age<2.2)
}
function powerArt(){
 for(let r of rockets)if(r.age>=0){
  let {x,y,vx,vy}=r
  glow(x,y,37,'#ff7016');line(x,y,x-vx*.069,y-vy*.069,'#ff8813',7);line(x,y,x-vx*.031,y-vy*.031,'white',4)
 }
 if(ray>0){
  const {x,y,a}=rayLine
  g.save();g.translate(x,y);g.rotate(a)
  for(let w of [165,90,52,22]){g.globalAlpha=w>100?.2:w>70?.4:1;line(0,0,1750,0,w>30?'#11eaff':'#fff',ray*w*2)}
  g.restore()
 }
 if(pulse>0){
  g.globalAlpha=pulse
  for(let i=0;i<3;i++){
   g.beginPath();g.arc(p.x,p.y-65,25+(i+1)*(.73-pulse)*780,0,2*pi);g.strokeStyle='#96faff';g.lineWidth=11;g.stroke()
  }
  g.globalAlpha=1
 }
}

function panel(m){
 pausedFrom=mode;mode=m;music();keys={};fireQ=jumpQ=0;document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'))
 $('#overlay').hidden=false;$('h1').textContent={pause:'战斗暂停',lost:'行动失败',won:'据点已摧毁'}[m]
 $('p').textContent='裂谷水电站　 /　 得分 '+String(score).padStart(6,'0')+'　 /　 '+Math.floor(playTime)+' 秒'
 $('#resume').textContent=m==='pause'?'继续战斗':m==='lost'&&anchor?'检查点续战':'重新挑战'
}
function resume(){audio();if(mode==='pause'){mode=pausedFrom;music();$('#overlay').hidden=true}else reset(mode==='lost')}
function press(k){
 if(!['a','d','w','s','k','j','q','e','r'].includes(k)||!['ready','play'].includes(mode))return
 audio();mode='play';music();if('qer'.includes(k)&&!keys[k])ult('qer'.indexOf(k))
 if(k==='j')fireQ=.16
 if((k==='k')&&!keys[k])jumpQ=.14
 keys[k]=true
}
const mapKey=e=>({ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s',Space:'k',KeyJ:'j',KeyK:'k',KeyA:'a',KeyD:'d',KeyW:'w',KeyS:'s',KeyQ:'q',KeyE:'e',KeyR:'r',Digit1:'q',Digit2:'e',Digit3:'r'})[e.code]
onkeydown=e=>{
 if(e.repeat||e.target.type==="range"&&e.code.startsWith("Arrow"))return
 if(mapKey(e)){e.preventDefault();press(mapKey(e))}
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(mode==='pause')resume();else if(['play','ready'].includes(mode))panel('pause')}
 if(e.code==='Enter'&&!$('#overlay').hidden){e.preventDefault();resume()}
}
onkeyup=e=>{keys[mapKey(e)]=false}
for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);press(el.dataset.key);el.classList.add('down')}
 el.onlostpointercapture=()=>{keys[el.dataset.key]=false;el.classList.remove('down')}
}
onblur=()=>{if(mode==='play')panel('pause')}
document.onvisibilitychange=()=>{if(document.hidden)onblur()}
$('#pause').onclick=()=>{if(['play','ready'].includes(mode))panel('pause')};$('#resume').onclick=resume
$('#sound').onclick=()=>{audio();muted=!muted;setMix();music();$('#wave').setAttribute('d',muted?'M15 9L21 15M15 15L21 9':'M15 8Q19 12 15 16M18 5Q25 12 18 19');$('#sound').ariaLabel=muted?'打开声音':'静音';sfx(500,900,.13)}
function burst(x,y,n,color,force=300){
 for(let i=0;i<n;i++){let a=random()*pi*2,v=random()*force;fx.push({x,y,vx:v*cos(a),vy:v*sin(a)-80,c:color,life:.15+random()*.38})}
}
function boom(x,y,big=1){
 fx.push({x,y,ring:big,life:.36,vx:0,vy:0});shake=max(shake,7*big);sfx(125,26,.82,.62);sfx(7100,120,.84,.77,true);sfx(820,62,.86,.49,true,.093);sfx(1470,280,.29,.22,true,.16)
 burst(x,y,30,'#ffad22',470);burst(x,y,15,'#fff5bd',380)
 for(let i=0;i<15;i++)fx.push({x,y,vx:(random()-.5)*230*big,vy:(random()-.65)*220*big,life:.36+random()*.3,fire:big})
}
const supplies={
 spread:['S','散射弹','#ffca34',9],heal:['+','急救包','#52ffd6',0],rapid:['»','超频射击','#ff7535',8],
 guard:['⬡','屏障 ×1','#47eaff',0],orb:['✧','僚机支援','#9bff5e',12],pierce:['↯','穿甲电弧','#ea93ff',8],
 cool:['↻','全技能就绪','#f6ff9d',0],slow:['◷','时间减速','#97bbff',6]
}
function syncMods(){
 const count=k=>p.mods.filter(m=>m===k).length
 p.power=count('spread')
 p.boost={rapid:count('rapid'),pierce:count('pierce')}
}
function collect(d){
 if(d.used)return
 d.used=true;score+=250
 const [,label,tint]=supplies[d.kind]
 const level=p.mods.filter(k=>k===d.kind).length
 if(d.kind==='guard')p.guard++
 else {p.mods.push(d.kind);syncMods()}
 message(label+(d.kind==='guard'?'':'  Lv.'+(level+1)));burst(d.x,d.y,26,tint)
 for(let j=0;j<3;j++)sfx(487*1.26**j,625*1.26**j,.22,.14,false,j*.053)
}
function satellite(){return {x:p.x-p.dir*73,y:p.y-194+9*sin(t*6)}}
function support(dt){

 p.orbitCD-=dt
 if(p.boost.orb>0&&p.orbitCD<=0){
  let {x,y}=satellite(),enemy=enemies.filter(e=>e.hp>0&&e.x>cam&&e.x<cam+W).sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0]
  if(enemy){
   let a=Math.atan2(enemy.y-y,enemy.x-x)
   bullets.push({x,y,vx:cos(a)*1190,vy:sin(a)*1190,life:1.25,good:true,orb:true})
   p.orbitCD=.28;sfx(1400,450,.12,.04)
  }
 }
}
function hurt(fall=false){
 if((!fall&&p.inv>0)||mode!=='play')return
 if(!fall&&p.guard>0){p.guard--;p.inv=.82;burst(p.x,p.y-105,25,'#67faff');sfx(1130,220,.43,.19);return}
 p.inv=1.25
 const lost=p.mods.pop()
 if(lost){syncMods();message(supplies[lost][1]+'  −1')}
 shake=12;flash=.32;burst(p.x,p.y-50,15,'#72ffff');sfx(360,42,.35,.25)
 if(--p.hp<=0)panel('lost')
}
function message(s){notice=s;banner=1.8}

function hostile(x,y,a,v){bullets.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:4});sfx(250,88,.18)}
function step(dt){
 if(mode==='finish'){
  t+=dt;boss.hit-=dt
  if(boss.hit<=0){panel('won');return}
  if(random()<.073)boom(boss.x+random()*270-135,boss.y+random()*180-90,1.45)
 }else if(mode!=='play')return
 else{
 t+=dt
 playTime+=dt;advancePowers(dt)
 let dir=Number(!!keys.d)-Number(!!keys.a)
 p.cd-=dt;p.inv-=dt;p.grace-=dt;banner-=dt
 p.duck=keys.s&&p.ground&&!dir
 if(dir){p.dir=dir;p.run+=dt*12}
 if(jumpQ>0&&(p.grace>0||p.air)){
  let double=p.grace<=0
  if(double)p.air=0
  if(double)p.pose.flight=-.65
  p.v=double?-750:-815;p.ground=false;p.grace=jumpQ=0;p.duck=false
  sfx(double?510:230,820,.2);burst(p.x,p.y,12,'#a0faff',165)
 }
 jumpQ-=dt
 p.x=clamp(p.x+dir*365*dt,boss?lockX+38:50,boss?boss.x-172:end-80)
 const prev=p.y;p.v+=1750*dt;p.y+=p.v*dt;p.ground=false
 for(const [x,w,y] of terrain)if(p.x>x-12&&p.x<x+w+12&&prev<=y&&p.y>=y&&p.v>=0){
  if(p.v>430){p.pose.land=17;burst(p.x,y,8,'#ffd989',170);sfx(140,39,.18,.16);sfx(2800,180,.146,.16,true)}
  p.y=y;p.v=0;p.ground=true;p.air=1;p.grace=.1
 }
 if(p.y>H+60){
  hurt(true);if(mode==='lost')return;let [x,w,y]=groundTiles.filter(([x])=>x<=p.x).pop()
  p.x=clamp(p.x,x+62,x+w-80);p.y=y-80;p.v=0;p.air=1
 }
 cam=boss?lockX:clamp(p.x-390,0,end-W)
 if(!boss&&gate<3&&p.x>=gates[gate]){
  lockX=cam=gates[gate]-390
  anchor={mods:[...p.mods],guard:p.guard,taken:drops.filter(d=>d.used).map(d=>d.x),checkpoint,score,gate,x:gates[gate]-226,y:652}
  let hp=[94,124,178][gate]
  boss={x:lockX+1192,y:floor-151,hp,maxHp:hp,cd:1.75,hit:0,boss:true,round:0,laser:0}
  enemies=enemies.filter(e=>e.x>lockX+W+70);enemies.push(boss)
  bullets=[];rockets=[];music();message(['守卫  /  赤钳','守卫  /  雷霆','决战  /  烬灭者'][gate]);sfx(110,60,.9,.35)
 }
 if(!boss){
  const tile=groundTiles.find(([x,w])=>p.x>=x+165&&p.x<x+w)
  if(tile&&tile[0]>checkpoint+1280){
   checkpoint=tile[0];anchor={mods:[...p.mods],guard:p.guard,taken:drops.filter(d=>d.used).map(d=>d.x),checkpoint,score,gate,x:tile[0]+110,y:tile[2]};message('检查点  /  已记录')
  }
 }
 angle=aim();animate(dt)
 fireQ-=dt;if((keys.j||fireQ>0)&&p.cd<=0){fire();fireQ=0}
 for(const d of drops)if(!d.used&&abs(p.x-d.x)<54&&abs(p.y-90-d.y)<101)collect(d)
 support(dt)
 const enemyDt=p.boost.slow>0?dt*.48:dt
 for(const e of enemies){
  if((boss&&!e.boss)||e.x>cam+W+40||e.x<cam-100)continue
  e.hit-=dt;e.cd-=enemyDt;e.time=(e.time||0)+enemyDt
  if(e.kind==='walker')e.x=e.home+74*sin(e.time*2.3)
  if(e.kind==='wasp'&&e.cd<.01){
   if(!e.dive)e.dive=Math.atan2(p.y-92-e.y,p.x-e.x)
   e.x+=cos(e.dive)*enemyDt*465;e.y+=sin(e.dive)*enemyDt*465
   if(e.cd< -1.45){e.dive=null;e.cd=1.1}
  }else if(!e.tank&&!e.boss){
   e.y+=(e.base+sin(e.time*2+e.phase)*48-e.y)*min(1,dt*5)
   e.x-=enemyDt*(e.kind==='bomber'?94:44)
  }
  if(e.boss){
   e.laser-=enemyDt
   e.shield=e.round%3===2
   e.x=lockX+1192-62*(1-cos(t*1.55));e.y=floor-151+sin(t*4)*4
   if(e.laser>0&&p.y>floor-56)hurt()
   if(gate>0&&e.round%3===1){
    if(e.cd<1.24&&!e.mark)e.mark=p.x
    if(e.mark&&e.cd<.24&&abs(p.x-e.mark)<55&&p.y>floor-210)hurt()
   }
   if(e.cd<=0){
    if(e.round%3===2){e.laser=.38;shake=10;sfx(930,68,.6,.4)}
    else{
     let a=Math.atan2(p.y-76-e.y,p.x-e.x+93)
     for(let k=-1-gate;k<=1+gate;k++)hostile(e.x-93,e.y,a+k*.19,300+gate*38)
    }
    e.mark=0;e.round++;e.cd=(e.hp<e.maxHp/2?1.88:2.1)-gate*.08
   }
  }else{
   if(e.kind==='sniper'&&e.cd<.68&&e.sight===undefined)e.sight=Math.atan2(p.y-90-e.y,p.x-e.x)
   if(e.cd<=0&&e.kind!=='wasp'){
    const a=Math.atan2(p.y-89-e.y,p.x-e.x)
    if(e.kind==='sniper'){hostile(e.x,e.y,e.sight??a,770);e.sight=undefined;e.cd=2.16}
    else if(e.kind==='mortar'||e.kind==='bomber'){
     const flight=e.kind==='mortar'?1.54:1.13
     bullets.push({x:e.x,y:e.y,vx:(p.x-e.x)/flight,vy:(p.y-62-e.y)/flight-flight*370,life:flight,grenade:true})
     e.cd=1.94
    }else{
     hostile(e.x,e.y,a,e.tank?430:350)
     if(e.elite)for(let n of [-.21,.21])hostile(e.x,e.y,a+n,310)
     e.cd=e.tank?1.72:2.25
     if(e.kind==='walker'){e.volley=((e.volley||0)+1)%3;e.cd=e.volley?.16:2.25}
    }
   }
   if(abs(e.x-p.x)<45&&abs(e.y-p.y+66)<70)hurt()
  }
 }
 for(const b of bullets){
  let u=b.good?dt:enemyDt
  if(b.grenade)b.vy+=740*u
  b.life-=u;b.x+=b.vx*u;b.y+=b.vy*u
  if(b.grenade&&b.life<=0){boom(b.x,b.y,.64);if(hypot(b.x-p.x,b.y-p.y+72)<87)hurt();continue}
  if(b.good){
   for(const e of enemies)if(e.hp>0&&!b.pierce?.has(e)&&abs(e.x-b.x)<(e.boss?127:50)&&abs(e.y-b.y)<(e.boss?115:39)){
    if(b.pierce)b.pierce.add(e);else b.life=0;e.hit=.065;burst(b.x,b.y,6,'#ffc138')
    if(!(e.boss&&b.extra))damage(e,b.penetration&&!e.boss?b.penetration:1)
    break
   }
  }else if(abs(b.x-p.x)<23*p.size&&b.y<p.y&&b.y>p.y-p.size*(p.duck?94:164)){b.life=0;hurt()}
 }
 enemies=enemies.filter(e=>e.hp>0||e===boss);bullets=bullets.filter(b=>b.life>0&&b.x>cam-60&&b.x<cam+W+70)
 }
 for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*(f.fire?-80:670);f.life-=dt}
 fx=fx.filter(f=>f.life>0);shake=max(0,shake-dt*35);flash=max(0,flash-dt)
}
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(c,...v){g.fillStyle=c;g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fill()}
function line(x,y,X,Y,c,w=2){g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
function grad(y,h,...colors){let q=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q}
function glow(x,y,r,c){let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,q)}
function txt(s,x,y,size,c='#fff',align='left',font='Arial',w=800){g.font=w+' '+size+'px '+font+', "PingFang SC",sans-serif';g.fillStyle=c;g.textAlign=align;g.fillText(s,x,y)}
function plant(x,y,w,flip=1){
 g.save();g.translate(x,y);g.scale(flip,1);g.drawImage(atlas,631,632,622,621,-w/2,-w,w,w);g.restore()
}
function bush(x,y,size){
 for(let i=0;i<5;i++)plant(x+(i-2)*size*.46,y+sin(i*3)*28,size*(.68+.25*cos(x+i*2)),i%2?1:-1)
}
function chevron(x,y,size,c){poly(c,x,y,x+size*.43,y,x+size,y+size*.7,x+size*.43,y+size*1.4,x,y+size*1.4,x+size*.56,y+size*.7)}
function backdrop(){
 g.save()
 if(stage===2)g.drawImage(port,-(cam-11800)*.066,0,2050,810)
 else if(stage===1)rect(0,0,W,H,'#082033')
 else g.drawImage(valley,-cam*.102,0,2105,810)
 g.restore()
 rect(0,0,W,H,grad(0,H,'#02203e33','#d9ffff00','#46cfc344'))
 if(!stage)for(let i=0;i<8;i++)bush(i*623-cam*.46,830,340)
 rect(0,400,W,370,grad(400,370,'#3fa8b000','#408a9540','#052439aa'))
 for(let i=0;i<32;i++){
  let x=(i*273+clock*(16+i%13)-cam*.64+26000)%1730-90,y=120+i*143%514+sin(clock+i)*44
  g.save();g.translate(x,y);g.rotate(clock*2+i);poly(i%2?'#efff91c4':'#4b930fb0',-6,0,1,-3,7,1,-1,3);g.restore()
 }
}
function actor(){
 const {x,y}=muzzle()
 if(p.boost.orb>0){
  const {x,y}=satellite()
  glow(x,y,41,'#79ff65c0');poly('#152638',x-31,y-10,x+31,y-10,x+12,y+11,x-12,y+11)
  line(x-25,y-7,x+25,y-7,'#a8ff72',4);dot(x,y,6,'white')
 }
 if(p.inv>0||p.guard>0){
  glow(p.x,p.y-82,116,'#15cffd52')
  g.beginPath();g.arc(p.x,p.y-84,94,0,pi*2);g.strokeStyle='#61faffaf';g.lineWidth=3;g.stroke()
 }
 if(p.pose.recoil>.17){
  g.save();g.translate(x,y);g.rotate(p.dir>0?-p.pose.tilt:pi+p.pose.tilt)
  glow(0,0,65,'#ff9f18de');poly('#ffb11d',-4,0,22,-17,17,-6,59,0,20,7,24,15);poly('#ffffde',-2,0,17,-6,44,0,18,7)
  g.restore()
 }
}
function mob(e){
 if(e.x<cam-170||e.x>cam+W+170)return
 const x=e.x,y=e.y+(mode==='ready'&&!e.tank?sin(clock*2+e.phase)*13:0)
 g.save();g.translate(x,y);g.scale(e.x<p.x&&!e.boss?-1:1,1)
 if(e.hit>0&&!e.boss){
  g.globalAlpha=min(1,e.hit*20)
  glow(0,0,53,'#fffabbd0');g.globalAlpha=1
 }
 if(e.hit>0&&mode!=='finish')g.filter=e.boss?'brightness(1.35)':'brightness(2.15)'
 if(e.sight!==undefined){
  let x=cos(e.sight)*1600*(e.x<p.x?-1:1),y=sin(e.sight)*1600
  line(0,0,x,y,'#ff2145c0',2);glow(0,0,44,'#ff2145')
 }
 if(e.mark){
  let u=e.mark-e.x
  rect(u-55,-510,110,660,e.cd<.24?'#ff801abb':'#fe311232')
  if(e.cd<.24)rect(u-15,-510,30,650,'#fff2b6')
  else{line(u,-430,u,145,'#ff4926',3);txt('▼',u,120,29,'#ff380e','center')}
 }
 if(e.tank||e.boss){
  let r=e.boss?1:.343
  g.scale(r,r)
  if(!world)g.drawImage(atlas,0,666,627,530,-177,-153,355,310)
  glow(-34,9,40,'#ff1624c9')
  if(e.shield){
   g.beginPath();g.arc(0,0,184,2.27,4.11);g.strokeStyle='#58eeff';g.lineWidth=6;g.stroke()
   glow(-160,0,144,'#11cbff88')
  }
  if(e.boss&&e.round%3===2&&e.cd<1){
   rect(-808,42,218,52,'#741919df');glow(-140,102,83,'#ff4500de')
   rect(-1290,107,1180,3,'#ff3222');txt('▲  跳跃躲避',-699,79,23,'#fff','center')
  }
  if(e.laser>0){rect(-1300,77,1180,66,grad(77,66,'#ff1a0300','#ff3c18','#fff','#ff4118','#ff150000'));rect(-1300,104,1180,10,'white')}
 }else{
  for(let i of [-10,24]){glow(i,34,21,'#ff7622b0');poly('#ffbf38',i-4,30,i+4,30,i,52+6*sin(clock*39));dot(i,32,3,'#fff')}
  if(!world)g.drawImage(atlas,624,44,630,470,-61,-49,122,91)
  glow(-17,-2,23,'#ff2317ab')
 }
 if(e.cd<.38){glow(-48,0,35,'#ff4717');dot(-48,0,6,'#fff')}
 g.restore()
}
function drawFX(){
 g.save();g.globalCompositeOperation='lighter'
 for(const b of bullets){
  let x=b.x,y=b.y
  if(b.good){
   line(x,y,x-b.vx*.035,y-b.vy*.035,b.orb?'#68ff37':b.pierce?'#ba45ff':'#ff8e0e',b.pierce?11:7);line(x,y,x-b.vx*.03,y-b.vy*.03,'#ffffb7',3)
  }else glow(x,y,32,'#ff1b00')
 }
 g.restore()
 for(const b of bullets)if(!b.good){
  if(b.grenade){glow(b.x,b.y,41,'#ff6122');dot(b.x,b.y,17,'#382231');dot(b.x,b.y,13,'#ffb001');dot(b.x,b.y,9,'#fff9a7');continue}
  line(b.x,b.y,b.x-b.vx*.075,b.y-b.vy*.075,'#ff290acc',10)
  dot(b.x,b.y,10,'#d11f12');dot(b.x,b.y,7,'#ff853b');dot(b.x,b.y,4,'#fffada')
 }
 for(const f of fx){
  g.globalAlpha=min(1,f.life*6)
  if(f.shell){line(f.x,f.y,f.x+8*cos(f.life*23),f.y+8*sin(f.life*23),f.c,3)}else if(f.ring){
   let r=(.37-f.life)*375*f.ring
   g.beginPath();g.arc(f.x,f.y,r,0,2*pi);g.strokeStyle='#ffedaa';g.lineWidth=f.life*14;g.stroke()
   glow(f.x,f.y,r*1.45,'#ff8f2177')
  }else if(f.fire){
   let r=(.72-f.life)*67*f.fire
   dot(f.x,f.y,r,f.life<.235?'#1e2433aa':'#ff571b')
   if(f.life>.22){glow(f.x,f.y,r*2,'#ff9116');dot(f.x,f.y,r*.65,f.life>.38?'#fffcc2':'#ffb626')}
  }else line(f.x,f.y,f.x-f.vx*.035,f.y-f.vy*.035,f.c,3)
 }
 g.globalAlpha=1
}
function pickup(d){
 let x=d.x,y=d.y+sin(clock*3+d.x)*7,[symbol,label,c]=supplies[d.kind]
 glow(x,y,59,c+'9c')
 g.save();g.translate(x,y);g.rotate(pi/4)
 rect(-23,-23,46,46,'#f4ffff');rect(-21,-21,42,42,c);rect(-17,-17,34,34,'#101928');g.restore()
 txt(symbol,x,y+9,28,c,'center')
 if(abs(p.x-x)<410){rect(x-52,y+41,104,25,'#061827e8');txt(label,x,y+60,16,c,'center')}
}
function hud(){
 rect(0,0,W,147,grad(0,147,'#041a2cd6','#09254146','#10324a00'))
 rect(0,676,W,134,grad(676,134,'#05101c00','#020e1edd'))
 const dark='#041829eb',ice='#69f4ff'
 poly(dark,35,25,367,25,354,92,120,92,105,110,35,110)
 rect(34,25,4,85,ice)
 g.drawImage(ace,265,10,495,495,40,24,86,86)
 txt('P1',133,53,21,ice);txt('绯羽',171,52,19)
 txt('0'+p.hp+' / 04',336,52,17,'#ddfcff','right','monospace')
 for(let i=0;i<4;i++){
  let x=134+52*i,c=i>=p.hp?'#334855':p.hp>2?'#2bf8dc':'#ff5439'
  poly(c,x,63,x+48,63,x+44,80,x-4,80)
  if(i<p.hp)line(x,64,x+47,64,'#ffffffaa')
 }
 g.save();g.shadowBlur=5;g.shadowColor='#072139';g.shadowOffsetY=2
 txt(p.power>0?'S  Lv.'+p.power+'   '+(2*p.power+1)+' 路':'AR   脉冲步枪   ∞',133,119,19)
 txt(boss?['赤 钳','雷 霆','烬 灭 者'][gate]:names[stage],W/2+21,53,23,'#fff','center')
 txt(boss?'⚠':'0'+(stage+1),W/2-85,53,24,'#ffcb4a','center')
 txt('得分',touch?1020:1080,58,17,'#c6f7ff')
 txt(String(score).padStart(6,'0'),touch?1190:1260,62,32,'#fff','right','monospace')
 let buffs=Object.entries(p.boost).filter(([,v])=>v>0).map(([k,v])=>[supplies[k][1]+' Lv.'+v,supplies[k][2]])
 if(p.guard)buffs.unshift(['护盾 ×'+p.guard,'#61faff'])
 buffs.forEach(([label,c],i)=>{rect(35,137+27*i,150,25,'#061428ca');txt(label,44,156+i*27,16,c)})
 g.restore()
 const q=boss?max(0,boss.hp/boss.maxHp):p.x/(end-W+390)
 rect(591,68,258,6,dark);rect(591,68,258*q,6,boss?'#ff4f30':'#ffbd33')
 dot(592+257*q,71,5,'white')
 if(notice&&banner>0){
  rect(560,104,320,44,dark);txt(notice,720,134,21,'white','center')
 }
 if(mode==='ready'){
  let x=p.x-cam,y=p.y-243*p.size+sin(clock*4)*4
  poly(ice,x-10,y,x+10,y,x,y+11);txt('P1',x,y-5,19,'#082838','center')
  if(!restoreReady)for(let i=0;i<3;i++)chevron(393+i*29,559,24,'rgba(255,219,68,'+(.7+.28*sin(clock*5-i))+')')
 }
 if(!touch){
  let items=[['AD','移动'],['W','上瞄'],['S','蹲 / 下瞄'],['空格','二段跳'],['J','连射']]
  let x=33
  for(let [key,label] of items){
   let w=key.length===1?33:52
   g.fillStyle='#182c3b';g.strokeStyle='#95a7af';g.lineWidth=1.5;g.beginPath();g.roundRect(x,748,w,32,5);g.fill();g.stroke()
   txt(key,x+w/2,771,18,'#f2f8fc','center');txt(label,x+w+10,771,18,'#e2eef4')
   x+=w+28+label.length*19
  }
 }
 for(let i=0;i<3;i++){
  let v=cds[i],x=835+i*192
  if(touch){document.querySelectorAll('.skill')[i].textContent=v>0?Math.ceil(v):['光束','导弹','脉冲'][i];continue}
  rect(x,738,174,52,'#051626df');rect(x,787,174*(1-v/cooldowns[i]),3,['#6cfaff','#ffbc47','#c59cff'][i])
  txt('QER'[i],x+13,771,23,v>0?'#aaa':'#ffda71')
  txt(v>0?Math.ceil(v)+' 秒':powers[i],x+52,771,19)
 }
 if(flash>0)rect(0,0,W,H,'rgba(255,45,15,'+flash*.69+')')
}
function draw(){
 g=back;backdrop()
 if(world)world(cam,clock,stage,terrain,groundTiles.length,p,angle,keys.a||keys.d,enemies)
 g=overlay;g.clearRect(0,0,W,H)
 $('main').style.transform=shake?'translate('+((random()-.5)*shake)+'px,'+((random()-.5)*shake)+'px)':''
 g.save();g.translate(-cam,0)
 if(!world){
  for(let [x,w,y] of terrain){rect(x,y,w,52,'#273748');rect(x,y,w,6,'#ffbf42')}
  g.save();g.translate(p.x,p.y);g.scale(p.dir,1);g.drawImage(ace,-68,-202,151,202);g.restore()
 }
 if(p.ground){g.fillStyle='#0207148c';g.beginPath();g.ellipse(p.x,p.y+3,52,8,0,0,2*pi);g.fill()}
 for(let d of drops)if(!d.used&&abs(d.x-cam-720)<820)pickup(d)
 enemies.forEach(mob);actor();drawFX();powerArt()
 g.restore()
 if(!stage)for(let i=0;i<13;i++){
  let x=i*727-cam*1.19
  if(x>-350&&x<W+350)plant(x+10,914,i%2?176:268,i%2?-1:1)
 }
 if($('#intro').hidden)hud()
}
let prev=0,acc=0
let loaded=false
if(location.search==='?test')window.render_game_to_text=()=>JSON.stringify({loaded,mode,angle,gate,world:!!world,x:Math.round(p.x),y:Math.round(p.y),hp:p.hp,score,ground:p.ground,spread:p.power>0,guard:p.guard,buffs:Object.keys(p.boost).filter(k=>p.boost[k]>0).join(),checkpoint,bossHP:boss?.hp??null,shield:!!boss?.shield,seconds:Math.floor(t)})
function loop(ms){
 const dt=min(.08,(ms-prev)/1000);prev=ms
 if(!['pause','won','lost'].includes(mode)){
  clock+=dt;acc+=dt
  while(acc>=1/120){step(1/120);acc-=1/120}
  draw()
 }
 requestAnimationFrame(loop)
}
reset()
try{world=window.makeWorld($('#world'),profile)}catch(err){console.warn('WebGL2 unavailable',err)}
Promise.all(art.map(a=>a.decode())).then(()=>{loaded=true;requestAnimationFrame(loop)}).catch(()=>{txt('资源加载失败，请确认 assets 目录完整',720,405,26,'white','center')})
function enterGame(){
 if(!$('#intro').hidden){
  $('#intro').hidden=true;audio();mode='ready';music();sfx(170,920,.32,.16)
 }
}
$('#intro').onclick=enterGame
window.addEventListener('keydown',e=>{if(mapKey(e)||e.code==='Enter')enterGame();else if(!$('#intro').hidden)e.stopImmediatePropagation()},true)
if(location.search==='?test')$('#intro').hidden=true
