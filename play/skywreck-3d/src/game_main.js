'use strict';
(()=>{
const {V,rad,clamp,step:H}=S,T=THREE,$=id=>document.getElementById(id);
const studio=location.search.includes('studio'),test=location.search.includes('test');
const canvas=$('view'),scope=$('scope'),g=scope.getContext('2d');
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:studio||test,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.55,10000),world=S.airbase(scene);
const fx=new S.Effects(scene),audio=fx.audio=new S.Sound(),hazards=new S.Hazards(scene,fx,world);
const modes=['Crash & Aero Sandbox','Mayday Emergency Landings','Flak Gauntlet Strike'];
const variants=[['Mid-flight start','Runway departure','Carrier approach'],['01 / Engine fire','02 / Belly landing','03 / One tip • Carrier'],['Canyon • Radar depot']];
const cameras=['Tail chase','Wing camera','Tower flyby','Free orbit'];
const buttons=[...document.querySelectorAll('.mode')];
let width,height,aircraft=0,mode=0,variant=0,state='menu',f,elapsed=0,carry=0,last=0,night=false,slow=false,xray=false,mouse=false,view=0;
let tower=V(),azimuth=.57,elevation=.3,range=1.9,drag,stickId,knob=[0,0],cursor=[0,0],keys=new Set(),reportAt=0;
function size(){
 width=innerWidth;height=innerHeight;
 renderer.setPixelRatio(studio?1:Math.min(1.5,devicePixelRatio,Math.max(1,1710/width)));
 renderer.setSize(width,height,false);scope.width=width;scope.height=height;
 cam.aspect=width/height;cam.updateProjectionMatrix();
 let title=document.querySelector('h1');
 if(title.offsetWidth)title.style.setProperty('--fit',title.parentElement.offsetWidth*.914/title.offsetWidth);
}
size();window.addEventListener('resize',size);
function replace(id){
 f?.destroy();fx.reset();hazards.reset();f=new S.Flight(scene,id,fx);return f;
}
function draw(t,dark,display=false){
 cam.updateMatrixWorld(true);
 world.update(cam,f.p,t,dark);fx.draw(f,cam,dark,display);renderer.render(scene,cam);
}
function home(){
 state='menu';$('hud').hidden=$('modal').hidden=true;$('menu').hidden=false;
 keys.clear();clearStick();mouse=false;
 replace(aircraft);
 $('craft').textContent=f.spec.name;$('variantId').textContent=f.spec.code+'   /   '+f.spec.role;
 $('tabs').innerHTML=S.specs.map((a,i)=>'<i class="'+(i===aircraft?'on':'')+'"></i>').join('');
 selectMode();elapsed=0;size();preview(0);audio.update(f,false);
}
function selectMode(){
 $('variant').textContent=variants[mode][variant];
 buttons.forEach((b,i)=>b.classList.toggle('active',i===mode));
 $('variants').querySelectorAll('button').forEach(b=>b.style.visibility=mode===2?'hidden':'');
}
function preview(t){
 let narrow=height>width&&width<=700,scale=f.id===1?2.35:f.id===2?1.08:1;
 let a=.8+.23*Math.sin(t*.28),d=scale*25.5*(narrow?1.27*height/width:Math.max(height<590?1.048:.95,1.71*height/width));
 f.pose(857+28*Math.sin(t*.14),132+6*Math.sin(t*.33),70+57*Math.cos(t*.17),0,.061,0,.51+.112*Math.sin(t*.68));
 for(let u of f.engines)if(u.rotor)u.rotor.rotation.z=t*39;
 cam.fov=39;cam.near=.71;
 cam.setViewOffset(width,height,narrow?0:-width*.181,height*(narrow?(height<710?.188:.169):.052),width,height);
 cam.position.copy(f.p).add(V(-Math.sin(a)*d,d*.212,-Math.cos(a)*d));
 cam.up.set(0,1,0);cam.lookAt(f.p);cam.rotateZ(-.044);
 fx.tick=Math.floor(t*120);
 for(let [i,s] of [-1,1].entries())fx.trails[i]=Array.from({length:31},(_,j)=>f.toWorld(V(s*f.spec.span*.491,f.id===1?1.41:.07, (f.id?1:5.25)+j*2)));
 draw(t,false,true);
}
function launch(){
 state='play';elapsed=0;carry=0;reportAt=0;view=0;night=slow=xray=false;
 keys.clear();clearStick();cursor=[0,0];
 cam.clearViewOffset();cam.up.set(0,1,0);
 $('hud').hidden=false;$('menu').hidden=$('modal').hidden=true;
 replace(aircraft);
 const jet=f.id===0,big=f.id===1;
 let speed=big?76:jet?89:81;
 if(!mode){
  if(!variant)f.pose(365,216,1440,f.spec.speed,0,-.19,-.18);
  if(variant===1){
   f.gear=true;f.takeoff=true;f.pose(0,5.15+f.spec.gear,920,21);
   fx.message('BOOST + PULL UP  /  SHIFT + S',5);
  }
  if(variant===2){
   f.gear=true;f.throttle=jet?.099:big?.429:.473;
   f.trim=jet?.002:0;f.pose(1020,jet?50:51,864,speed,.016,0,0,jet?-3.8:-4.35);
   fx.message('GEAR DOWN  /  CATCH A WIRE');
  }
 }else if(mode===1){
  f.gear=variant!==1;
  if(variant===2){
   f.pose(1010,45,637,speed,.027,-.013,0,-3.78);
   f.break('TipL',1,true);f.fail(f.engines[0],true);f.throttle=jet?.205:big?.67:.89;
   fx.message('PORT TIP LOST  /  COUNTER RIGHT',3);
  }else{
   f.pose(variant?18:-12,variant?71:82,variant?1776:2010,speed+9,.012,variant?-.025:0,0,variant?-5.52:-5.23);
   f.throttle=jet?.13:big?.46:.62;
   if(!variant){f.fail(f.engines[0]);fx.message('PORT FIRE  /  HOLD THE LINE',3)}
   else{
    for(let k of ['WheelL','WheelR','WheelN'])f.break(k,1,true);
    f.break('StabR',1,true);fx.message('GEAR LOST  /  SKID TO A STOP',3);
   }
  }
 }else{
  f.pose(-1450,84,2460,f.spec.speed);hazards.nextGun=4.5;
  fx.message('STAY LOW  /  FIRE WITH 1',3);
 }
 f.showGear();$('weapon').textContent=mode?'Rockets':'Flak';
 $('mission').textContent=modes[mode].toUpperCase().replace('MAYDAY','Mayday');
 audio.start();updateCamera();draw(0,false);hud();
}
function target(){
 if(mode===2&&!hazards.bombed)return V(-1450,38,-1676);
 if(variant===2&&mode!==2)return V(1020,22,237);
 if(mode===1||mode===2||variant===1)return V(0,7,mode===2?-616:722);
 return null;
}
function objective(){
 let dest=target(),range=dest?Math.round(dest.distanceTo(f.p))+' m':'';
 if(mode===2&&!hazards.bombed)return (f.p.y<66?'Low • Fire on depot':'Below 66 m • Depot')+' · '+range;
 if(mode===2)return 'Return and stop on runway · '+range;
 if(mode===1)return ['Fire • Stop on runway','Gear out • Belly land','Port tip lost • Trap wire'][variant]+' · '+range;
 return ['Free flight • '+hazards.kills+' drones down','Runway • Boost & pull up','Hook the deck • '+range][variant];
}
function outcome(){
 let stopped=f.ended==='STOPPED',trapped=f.ended==='DECK SECURED'&&f.caught;
 let runway=stopped&&Math.abs(f.p.x)<39&&Math.abs(f.p.z)<1054;
 if(mode===1)return variant===2?trapped:runway;
 if(mode===2)return hazards.bombed&&runway;
 return stopped||trapped;
}
function modal(done=false){
 let flying=state!=='menu';state=flying?(done?'result':'pause'):'help';
 keys.clear();clearStick();audio.update(f,false);$('modal').hidden=false;$('manual').hidden=done;
 $('overline').textContent=flying?f.spec.code+'  /  '+modes[mode]:'SKYWRECK 3D';
 $('heading').textContent=done?(outcome()?'Landing complete':f.ended):flying?'Flight paused':'Pilot controls';
 $('result').textContent=done?('Peak '+f.peak.toFixed(1)+' G   •   '+f.parts.filter(u=>!u.live).length+' parts lost   •   '+(f.sink!=null?'Descent '+f.sink.toFixed(1)+' m/s':'Flight '+f.time.toFixed(1)+' s')+(mode&&!outcome()?'   •   Objective missed':'')):'';
 $('return').textContent=done?'Retry':flying?'Resume':'Back';
 $('quit').hidden=!flying;
}
function resume(){
 $('modal').hidden=true;
 if(state==='result')launch();else state=state==='help'?'menu':'play';
}
function cameraSwitch(){
 view=(view+1)%4;fx.message(cameras[view],1.2);
 if(view===2)tower.setScalar(0);
}
function event(key){
 if(state==='menu'){
  if(key==='Space'||key==='Enter')launch();
  else if(key==='ArrowLeft'||key==='ArrowRight')cycle(key==='ArrowLeft'?-1:1);
  else if(key==='KeyH'||key==='Escape')modal();
  return;
 }
 if(state!=='play'){
  if(key==='Escape'||key==='Enter'||key==='Space'||(key==='KeyR'&&state==='result'))resume();
  return;
 }
 if(key==='KeyR'){launch();return}
 if(key==='Escape'){modal();return}
 switch(key){
  case 'KeyT':slow=!slow;break;
  case 'KeyV':xray=!xray;break;
  case 'KeyL':night=!night;break;
  case 'KeyM':mouse=!mouse;cursor=[0,0];fx.message(mouse?'MOUSE STEERING':'KEYBOARD STEERING');break;
  case 'KeyC':cameraSwitch();break;
  case 'Digit1':if(!mode){if(hazards.flak.length<17)hazards.barrage(f)}else hazards.shoot(f);break;
  case 'Digit2':f.stressTest();break;
  case 'Digit3':if(hazards.objects.length<25)hazards.spawn(f);break;
  case 'Digit4':if(!f.contact){f.gear=!f.gear;f.showGear();fx.message(f.gear?'GEAR + HOOK DOWN':'GEAR RETRACTED')}break;
 }
}
function cycle(n){aircraft=(aircraft+n+3)%3;home()}
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;variant=0;selectMode()});
$('prevPlane').onclick=()=>cycle(-1);$('nextPlane').onclick=()=>cycle(1);
$('back').onclick=()=>{variant=(variant+2)%3;selectMode()};$('next').onclick=()=>{variant=(variant+1)%3;selectMode()};
$('launch').onclick=launch;$('quit').onclick=home;$('return').onclick=resume;$('help').onclick=()=>modal();
$('sound').onclick=()=>{audio.enabled=!audio.enabled;$('sound').textContent=audio.enabled?'SOUND ON':'SOUND OFF'};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(!e.repeat){keys.add(e.code);event(e.code)}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();clearStick();if(state==='play'&&!studio&&!test)modal()});
for(let b of document.querySelectorAll('[data-key],[data-hold]')){
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();b.setPointerCapture(e.pointerId);
  if(b.dataset.key)event(b.dataset.key);
  if(b.dataset.hold){keys.add(b.dataset.hold);b.classList.add('pressed')}
 });
 b.onlostpointercapture=()=>{keys.delete(b.dataset.hold);b.classList.remove('pressed')};
}
function clearStick(){stickId=null;knob=[0,0];$('stick').firstElementChild.style.transform='none'}
function steer(e){
 let rect=$('stick').getBoundingClientRect(),x=e.clientX-rect.x-rect.width/2,y=e.clientY-rect.y-rect.height/2,d=Math.max(44,Math.hypot(x,y));
 knob=[x/d,y/d];$('stick').firstElementChild.style.transform='translate('+knob[0]*40+'px,'+knob[1]*40+'px)';
}
$('stick').onpointerdown=e=>{stickId=e.pointerId;e.currentTarget.setPointerCapture(stickId);steer(e)};
$('stick').onpointermove=e=>{if(stickId===e.pointerId)steer(e)};
$('stick').onlostpointercapture=clearStick;
canvas.onpointerdown=e=>{if(view===3){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointermove=e=>{
 if(view===3&&drag){
  azimuth-=(e.clientX-drag[0])*.008;elevation=clamp(elevation+(e.clientY-drag[1])*.008,-1.38,1.38);drag=[e.clientX,e.clientY];
 }else if(mouse)cursor=[clamp((e.clientX/width-.5)*3,-1,1),clamp((e.clientY/height-.5)*3,-1,1)];
};
canvas.onwheel=e=>{if(view===3)range=clamp(range+e.deltaY*.002,.77,6)};
function tick(){
 const down=k=>keys.has(k)?1:0;
 const {input}=f;
 let pitch=down('KeyS')-down('KeyW')+knob[1]+(mouse?cursor[1]:0),roll=down('KeyD')-down('KeyA')+knob[0]+(mouse?cursor[0]:0);
 input.pitch+=(clamp(pitch,-1,1)-input.pitch)*.083;
 input.roll+=(clamp(roll,-1,1)-input.roll)*.107;
 input.yaw+=(down('KeyE')-down('KeyQ')-input.yaw)*.079;
 input.boost=!!(down('ShiftLeft')||down('ShiftRight'));input.brake=!!down('KeyB');
 if(input.brake)f.throttle=Math.max(0,f.throttle-H*.64);
 if(input.boost)f.throttle=Math.min(.79,f.throttle+H*.09);
 if(mode&&down('Digit1'))hazards.shoot(f);
 f.integrate();hazards.step(f,mode,night);fx.step(f);
 if(f.ended&&!(reportAt>0))reportAt=f.time+3.16;
 if(reportAt&&f.time>reportAt)modal(true);
}
function updateCamera(){
 const {p,q,spec}=f,ratio=clamp(1.44*height/width,1,2.45),unit=Math.max(spec.span,spec.length*.96);
 cam.near=.59;cam.up.set(0,1,0);
 let look=p.clone();
 if(view===0){
  cam.fov=51+Math.min(9,f.speed()*.029);
  const back=V(0,0,1).applyQuaternion(q);
  if(!f.contact&&!f.ended&&f.speed()>25)back.lerp(f.v.clone().normalize().negate(),.56).normalize();
  let up=V(0,1,0).applyQuaternion(q);
  cam.up.lerp(up,.38).normalize();
  cam.position.copy(p).addScaledVector(back,unit*1.59*ratio).addScaledVector(up,unit*.32).addScaledVector(cam.up,unit*.136);
  look.addScaledVector(back,-unit*.29).addScaledVector(cam.up,unit*(height<475?.051:.176));
 }else if(view===1){
  cam.near=.14;cam.fov=72;
  cam.up.applyQuaternion(q);
  cam.position.copy(f.toWorld(V(-spec.span*.44,spec.length*.121,spec.length*.29)));
  look.copy(f.toWorld(V(.04*spec.span,0,-unit*.31)));
 }else if(view===2){
  if(!tower.length()||tower.distanceTo(p)>490){
   tower.copy(p).addScaledVector(f.v.clone().normalize(),237).add(V(36,11,0));
   tower.y=Math.max(S.ground(tower.x,tower.z)+12,tower.y-46);
   if(Math.abs(p.x)<112&&Math.abs(p.z-548)<351)tower.set(97,44,538);
  }
  cam.position.copy(tower);cam.fov=clamp(118*unit*ratio/p.distanceTo(tower),7,65);
 }else{
  cam.fov=46;
  cam.position.copy(p).addScaledVector(V(Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)),unit*range*ratio);
 }
 let ground=S.ground(cam.position.x,cam.position.z);
 cam.position.y=Math.max(ground+1.04,cam.position.y);
 cam.lookAt(look);
 if(fx.shake)cam.rotateZ(Math.sin(f.time*69)*fx.shake*.13);
 cam.updateProjectionMatrix();
}
function project(p){
 const v=p.clone().project(cam);
 return [(v.x*.5+.5)*width,(.5-v.y*.5)*height,v.z<1&&v.z>-1];
}
function line(a,b,color,w=1){
 g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
}
function skeleton(){
 const inner=f.id===0?.54:.56;
 for(let s of [-1,1]){
  const side=s<0?'L':'R';
  let anchors=f.id===0?[[0,0],[inner,2.22],[.946,4.83]]:[[0,0],[inner,-.56],[.961,-.23]];
  let path=anchors.map(([x,z])=>project(f.toWorld(V(s*x*f.spec.span*.5,f.id===1?1.51:.09,z))));
  for(let [j,k] of ['Inner','Tip'].entries()){
   let u=f.index[k+side];
   if(!u.live||!path[j][2]||!path[j+1][2])continue;
   let a=path[j],b=path[j+1],color=u.stress<.54?'#60f8ff':u.stress<.82?'#ffce4d':'#ff3921';
   line(a,b,'#082239cc',7);line(a,b,color,3);
   g.fillStyle=color;g.beginPath();g.arc(b[0],b[1],4,0,Math.PI*2);g.fill();
  }
 }
}
function vector(u,key,col){
 let a=f.toWorld(u.point),vec=u[key].clone();
 let length=clamp(vec.length()/(f.spec.mass*9.81)*f.spec.span*(key==='lift'?1.7:6),.26,f.spec.span*.81);
 let [x,y,inFront]=project(a),[dx,dy]=project(a.add(vec.normalize().applyQuaternion(f.q).multiplyScalar(length)));
 if(!inFront)return;
 line([x,y],[dx,dy],col,2.7);
 let t=Math.atan2(dy-y,dx-x);
 for(let sign of [-1,1])line([dx,dy],[dx-9*Math.cos(t+.51*sign),dy-9*Math.sin(t+.51*sign)],col,2.7);
}
function hud(){
 let speed=f.speed(),agl=f.p.y-S.ground(f.p.x,f.p.z),cx=width/2,cy=height*.46,small=width<760||height<550;
 g.clearRect(0,0,width,height);g.save();g.shadowBlur=4;g.shadowColor='#00182c';
 const ice='#dbffff',warning='#ff7742',mint='#59ffd1';
 g.strokeStyle=ice;g.fillStyle=ice;g.lineWidth=1.4;g.textAlign='center';
 g.font='bold 12px monospace';
 let gap=Math.min(width*.354,height*.52);
 for(let s of [-1,1]){
  let x=cx+s*gap,measure=s<0?speed:agl;
  g.fillStyle='#04192c9c';g.fillRect(x-29,cy-16,58,32);g.strokeStyle=ice;g.strokeRect(x-29,cy-16,58,32);
  g.fillStyle=ice;g.font='bold 19px monospace';g.fillText(Math.round(measure),x,cy+6);
  g.font='bold 11px monospace';g.fillText(s<0?'M/S':'AGL M',x,cy-24);
  for(let j=0;j<11;j++){
   let y=cy-80+j*16+measure%10*1.6;if(Math.abs(y-cy)<36)continue;
   line([x-28*s,y],[x-(j%3?34:41)*s,y],ice,1.5);
  }
 }
 g.save();g.translate(cx,cy);
 let bank=new T.Euler().setFromQuaternion(f.q,'YXZ').z;
 g.rotate(view===0?-bank*.57:0);
 for(let s of [-1,1]){line([s*11,0],[s*33,0],ice,2);line([s*33,0],[s*33,-6],ice)}
 g.strokeStyle=ice;g.beginPath();g.arc(0,0,5,0,6.284);g.stroke();g.restore();
 if(mouse){g.beginPath();g.arc((cursor[0]/3+.5)*width,(cursor[1]/3+.5)*height,9,0,6.29);g.stroke()}
 let dest=target();
 if(dest){
  let [x,y,front]=project(dest);
  if(!front){x=x>cx?22:width-22;y=cy}
  x=clamp(x,24,width-24);y=clamp(y,78,height-58);
  g.save();g.translate(x,y);g.rotate(.7854);g.strokeStyle='#ffe566';g.lineWidth=2.5;g.strokeRect(-8,-8,16,16);g.restore();
 }
 for(let o of hazards.objects)if(o.type!=='rocket'){
  let [x,y,front]=project(o.p);
  if(front){g.strokeStyle=warning;g.strokeRect(x-10,y-10,20,20)}
 }
 if(xray){
  skeleton();
  for(let u of f.panels)if(u.live){
   vector(u,'lift',mint);vector(u,'drag',warning);
   if(u.surface==='tip'||u.surface==='inner'){
    let [x,y]=project(f.toWorld(u.point));
    g.fillStyle=u.stress>.75?warning:ice;g.fillText(Math.round(100*u.stress)+'%',x,y+16);
   }
  }
  if(!small&&width>950){
   let stripY=105;
   g.fillStyle='#031728c0';g.fillRect(cx-143,stripY-16,286,26);
   g.fillStyle=mint;g.fillText('LIFT',cx-114,stripY);g.fillStyle=warning;g.fillText('DRAG',cx-59,stripY);
   g.fillStyle=ice;g.fillText('SPAR '+Math.round(f.spar*100)+'%',cx+9,stripY);
   g.fillText('AoA '+Math.round(f.aoa/rad)+'°',cx+92,stripY);
  }
 }
 g.restore();
 $('objective').textContent=objective();
 $('physical').textContent=f.load.toFixed(1)+' G  /  '+(f.v.y>=0?'+':'')+f.v.y.toFixed(1)+' m/s  /  '+(f.gear?'DOWN':'UP');
 $('health').textContent=f.spec.code+'  •  '+f.engines.filter(u=>u.live&&!u.failed).length+' ENG  •  '+f.parts.filter(u=>!u.live).length+' LOST';
 $('toast').textContent=f.stalled?'STALL  /  LOWER NOSE':fx.ttl>0?fx.note:'';
 for(let [key,on] of [['KeyV',xray],['KeyT',slow],['KeyL',night],['Digit4',f.gear]])document.querySelector('[data-key='+key+']').classList.toggle('on',on);
}
function loop(now){
 let dt=Math.min(.097,(now-last)*.001);last=now;
 if(state==='menu'){elapsed+=dt;preview(elapsed)}
 if(state==='play'){
  carry+=dt*(slow?.22:1);
  while(carry>=H&&state==='play'){tick();carry-=H}
  updateCamera();draw(f.time,night);hud();audio.update(f,state==='play');
 }
 if(!studio&&!test)requestAnimationFrame(loop);
}
S.app={cam,scene,renderer,world,fx,hazards,replace,draw,launch,tick,event,loop,preview,updateCamera,hud,get flight(){return f},get state(){return state},get flags(){return {mode,variant,view,night,slow,xray}},get width(){return width},get height(){return height}};
if(studio){$('menu').hidden=true;S.director(S.app)}
else{home();if(!test)requestAnimationFrame(loop)}
})();
