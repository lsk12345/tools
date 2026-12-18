'use strict';
const fleet=[
 {key:'rally_hatch',name:'Rally',rate:35,slip:.37,limit:7,acc:10.3,top:55,turn:1.89,weight:1160,r:.37},
 {key:'drift_coupe',name:'Drift Coupe',rate:42,slip:.21,limit:6,acc:11.9,top:62,turn:2.08,weight:1280,r:.385},
 {key:'baja_pickup',name:'4×4 Truck',rate:32,slip:.49,limit:10,acc:9.48,top:48,turn:1.69,weight:1690,r:.515},
 {key:'interceptor',name:'Interceptor',rate:51,slip:.3,limit:8,acc:14.5,top:72,turn:1.76,weight:1410,r:.393}
];
const sectors=[['Bump board',46],['Mega jump',-61],['Barrier run',-151],['Drift hairpin',-191]];
let car,cfg,idx=0,selected=0,pressed={},wheels=[],body,setup,sliders={},chase=0,lastEvent='',eventTime=0,clock=0;
let fx=[],obstacles=[],marks=[],clouds=[],record=0;
function notice(t){lastEvent=t;eventTime=1.65}
function switchCar(i,preserve=true){
 const previous=body;
 if(car)scene.remove(car);
 idx=(i+4)%4;cfg=fleet[idx];setup=sliders[idx]??={k:cfg.rate,d:cfg.slip,g:cfg.limit};
 car=assets[cfg.key].clone();scene.add(car);
 wheels=car.children.filter(p=>p.name.startsWith('Wheel')).map(o=>({o,p:o.position.clone(),c:.37}));
 body={x:0,y:0,z:sectors[selected][1],vy:0,yaw:0,vx:0,vz:0,roll:0,pitch:0,vr:0,vp:0,steer:0,spin:0,speed:0,side:0,sliding:false,boost:false,nitro:1,gx:0,gz:0,hit:0,ground:4,broken:0,started:false,flash:0};
 if(previous&&preserve){
  for(let k of 'x y z vy yaw vx vz roll pitch steer speed nitro started'.split(' '))body[k]=previous[k];
  notice(cfg.name.toUpperCase()+'   /   READY')
 }
 pose()
}
function pose(){
 let b=body;
 car.position.set(b.x,b.y,b.z);car.rotation.set(b.pitch,-b.yaw,b.roll,'YXZ');
 for(let {o,p,c} of wheels){
  o.position.copy(p);o.position.y=cfg.r+(c-.37)*.345;
  o.rotation.set(-b.spin,p.z<0?-b.steer*.495:0,0,'YXZ')
 }
}
const rubber=new T.CylinderGeometry(.57,.57,.34,12),tile=new T.BoxGeometry(1,.44,.48);
function burst(o,x,y,z,vx,vy,vz,speed,life,rad){
 scene.add(o);o.position.set(x,y,z);
 fx.push({o,vx,vy,vz,speed,life,rad})
}
function damage(g,x=0,z=-1){
 let b=body;
 if(b.hit>0)return;
 b.hit=.27;b.flash=.28;b.gz=-g;notice('IMPACT    '+g.toFixed(1)+' G');
 soundFX('hit');
 let parts=car.children.filter(o=>!o.name.startsWith('Wheel')&&o.name!=='Shell');
 parts.sort((a,b)=>b.position.x*x+b.position.z*z-a.position.x*x-a.position.z*z);
 let count=g>=setup.g?min(parts.length,1+Math.floor((g-setup.g)/2)):0;
 if(!count&&parts.length)parts[0].scale.z=max(.72,parts[0].scale.z-.088);
 for(let j=0;j<count;j++){
  let o=parts[j],p=o.getWorldPosition(new V());scene.attach(o);
  burst(o,p.x,p.y,p.z,b.vx*.7+(j%2?1:-1)*(3+rnd()*7),4+rnd()*6,b.vz*.63+(rnd()-.65)*9,2+rnd()*6,5,.32);b.broken++
 }
 if(count)notice('IMPACT    '+g.toFixed(1)+' G   /   '+count+' RELEASED');
 for(let j=0;j<28;j++){
  let o=new T.Mesh(tile,flat(j%2?0xffb520:0xfff5ad,false));o.scale.set(.3,.08,.088);
  burst(o,b.x,b.y+.57,b.z-1,b.vx*.35+(rnd()-.5)*19,rnd()*10,b.vz*.5+(rnd()-.5)*15,17,.16+rnd()*.45,.06)
 }
}
function reset(s=selected){
 selected=(s+4)%4;switchCar(idx,false);
 for(let a of fx)scene.remove(a.o);
 for(let a of obstacles)scene.remove(a.o);
 for(let a of clouds){a.o.material.dispose();scene.remove(a.o)}
 for(let a of marks)scene.remove(a);
 fx=[];obstacles=[];marks=[];clouds=[];chase=0;eventTime=0;
 if(selected===3)return;
 for(let j=-6;j<=6;j++){
  let x=j*1.24,z=-199+abs(j)*.23;
  obstacles.push({o:prop('tire_stack',x,z),x,z,done:false})
 }
 for(let k=0;k<2;k++)for(let j=-4;j<=4;j++){
  let x=j*1.25+(k?3:-3),z=k?-223:-211;
  obstacles.push({o:prop('tire_stack',x,z),x,z,done:false})
 }
}
function ground(x,z){
 if(abs(x)>4.49)return 0;
 if(z<-127.99&&z>=-138)return (-128-z)*.3;
 if(z<-23&&z>-60){
  let j=Math.round((-z-25)/4),d=z+25+j*4+(j%3===0?Math.sign(x)*.69:0);
  if(j>=0&&j<=8)return .226*clamp(1.37-abs(d)*1.35)
 }
 return 0
}
function suspend(dt){
 let b=body,fy=0,tx=0,tz=0,m=cfg.weight,rate=setup.k*1000,sd=sqrt(rate*m*.25);
 let pre=m*9.81/(4*rate),contacts=0;
 for(let w of wheels){
  let {x,z}=w.p,top=ground(b.x+x*cos(b.yaw)-z*sin(b.yaw),b.z+x*sin(b.yaw)+z*cos(b.yaw));
  let length=top-b.y-x*b.roll+z*b.pitch,delta=b.vy+x*b.vr-z*b.vp;
  // Include surface velocity on the launch slope and enforce the bump stops.
  if(top>0&&b.z< -124&&b.z> -141)delta+=b.vz*.3;
  let compression=clamp(pre+length,0,.305);
  w.c=clamp(.37+length/.345);
  if(compression>0){
   contacts++;
   let f=clamp(rate*compression-(delta<0?1.01:1.23)*sd*delta,0,m*19);
   fy+=f;tx+=f*x;tz-=f*z
  }
 }
 if(!contacts&&b.ground&&b.z< -136&&b.z>-141&&b.vz<0&&b.y>1)b.vy=clamp(b.vy,-b.vz*.24,-b.vz*.29);
 if(contacts&&!b.ground&&b.vy< -5){soundFX('thump');if(b.vy< -13)damage(-b.vy*.86,0,1)}
 b.ground=contacts;
 b.vy+=(fy/m-9.81)*dt;b.y+=b.vy*dt;
 if(b.z< -125&&b.z> -141){
  for(let w of wheels){
   let {x,z}=w.p;
   let top=ground(b.x+x*cos(b.yaw)-z*sin(b.yaw),b.z+x*sin(b.yaw)+z*cos(b.yaw));
   if(top>0)b.y=max(b.y,top-x*b.roll+z*b.pitch-.215)
  }
 }
 if(b.y<-.156){b.y=-.156;b.vy=max(0,b.vy)}
 b.vr+=(tx/(m*.92)+b.gx*2.48-b.roll*8-b.vr*3.4)*dt;
 b.vp+=(tz/(m*1.84)+clamp(b.gz,-2,2)*1.54-b.pitch*(contacts?6:1.67)-b.vp*2.45)*dt;
 b.roll=clamp(b.roll+b.vr*dt,-.34,.34);b.pitch=clamp(b.pitch+b.vp*dt,-.48,.48)
}
function collisions(){
 let b=body;
 let dx=b.x-38,dz=b.z-clamp(b.z,-244,70),dist=Math.hypot(dx,dz)||.001;
 let edge=clamp(dist,28.35,47.65);
 if(edge!==dist){
  let nx=dx/dist,nz=dz/dist,dot=nx*b.vx+nz*b.vz;
  b.x+=nx*(edge-dist);b.z+=nz*(edge-dist);
  if(dot*(dist-edge)>0){
   if(abs(dot)>3.7)damage(abs(dot)*.85,Math.sign(dot*(nx*cos(b.yaw)+nz*sin(b.yaw))),0);
   b.vx-=1.27*nx*dot;b.vz-=1.27*nz*dot
  }
 }
 for(let a of obstacles){
  if(a.done||abs(a.z-b.z)>2.52||abs(a.x-b.x)>1.67||b.y>1.31)continue;
  a.done=true;
  let speed=Math.hypot(b.vx,b.vz);
  if(speed>3&&b.hit<=0){damage(speed*.565);b.vx*=.78;b.vz*=.78}
  scene.remove(a.o);
  for(let j=0;j<4;j++){
   let o=new T.Mesh(rubber,flat(j%2?ink:0xcb2345));o.castShadow=true;
   burst(o,a.x,.22+j*.38,a.z,(a.x-b.x)*4+(rnd()-.5)*6+b.vx*.71,3+rnd()*8,b.vz*(.29+rnd()*.68),rnd()*11,5,.41)
  }
 }
}
function step(dt){
 clock+=dt;
 let b=body,k=pressed,f=+(!!(k.KeyW||k.ArrowUp))-(!!(k.KeyS||k.ArrowDown)),turn=+(!!(k.KeyD||k.ArrowRight))-(!!(k.KeyA||k.ArrowLeft));
 if(turn||f||k.Space)b.started=true;
 let steerEase=1-Math.exp(-dt*7.1);
 b.steer=mix(b.steer,turn,steerEase);
 let h=b.yaw,s=sin(h),c=cos(h),v=b.vx*s-b.vz*c,u=b.vx*c+b.vz*s;
 if(b.nitro<=0)b.cooldown=true;
 if(b.nitro>=.19||!(k.ShiftLeft||k.ShiftRight))b.cooldown=false;
 b.boost=!!((k.ShiftLeft||k.ShiftRight)&&b.nitro>0&&!b.cooldown&&v>2);
 b.nitro=clamp(b.nitro+dt*(b.boost?-.239:.035));
 if(abs(b.z+83)<1.61&&abs(b.x)<5&&b.nitro<.965){b.nitro=1;notice('NITRO   /   RECHARGED');soundFX('gate')}
 let lock=k.Space&&abs(v)>3,drive=signAccel(f,v)+(b.boost?15:0);
 let grip=lock?setup.d:1;
 let rate=b.steer*cfg.turn*clamp(v/8,-1,1)/(1+abs(v)*.027)*(lock?1.49:1);
 let accel=(drive-(lock?v*.28:0))*(b.ground>0?1:0)-v*(.021+.0025*abs(v));
 if(f===0&&abs(v)>.12&&b.ground)accel-=Math.sign(v)*1.36;
 let sideForce=-clamp(u*7.3*grip,-21*grip,21*grip)*(b.ground>0?1:0);
 b.yaw+=rate*dt*(b.ground>0?1:.12);
 b.vx+=(accel*s+sideForce*c)*dt;b.vz+=(-accel*c+sideForce*s)*dt;
 b.x+=b.vx*dt;b.z+=b.vz*dt;
 b.speed=v;b.side=u;b.spin+=dt*v/cfg.r;
 b.sliding=!!(b.ground&&(lock||abs(u)>4.9));
 b.gx=mix(b.gx,sideForce/9.81,dt*8);b.gz=mix(b.gz,accel/9.81,dt*9);
 b.hit=max(0,b.hit-dt);b.flash=max(0,b.flash-dt);eventTime-=dt;
 suspend(dt);collisions();pose();effects(dt)
}
function signAccel(f,v){
 if(f*v<-.1)return f*19.2;
 if(f<0)return v>-12?-7:0;
 return f*cfg.acc*max(0,1-.66*(v/cfg.top)**2)
}
function shadowMaterial(){
 let can=document.createElement('canvas');can.width=can.height=64;
 let c=can.getContext('2d'),rad=c.createRadialGradient(32,32,0,32,32,32);
 rad.addColorStop(0,'#fff');rad.addColorStop(.42,'#ffffffbb');rad.addColorStop(1,'#ffffff00');c.fillStyle=rad;c.fillRect(0,0,64,64);
 return new T.CanvasTexture(can)
}
const soft=shadowMaterial(),shade=mesh(new T.PlaneGeometry(4.3,7.8),new T.MeshBasicMaterial({color:0x0e0816,transparent:true,opacity:.87,map:soft,depthWrite:false}));
const inkMark=new T.MeshBasicMaterial({color:0x1c1627}),markGeo=new T.PlaneGeometry(.223,1.15);
let smokeTimer=0;
function effects(dt){
 for(let i=fx.length-1;i>=0;i--){
  const a=fx[i],p=a.o.position;p.x+=a.vx*dt;p.z+=a.vz*dt;a.vy-=14*dt;p.y+=a.vy*dt;
  if(p.y<a.rad&&a.vy<0){p.y=a.rad;a.vy*=-.45;a.vz*=.79;a.vx*=.8;a.speed*=.6}
  a.o.rotation.x+=a.speed*dt;a.o.rotation.z+=a.speed*dt*.78;
  if((a.life-=dt)<0){scene.remove(a.o);fx.splice(i,1)}
 }
 let b=body;
 if((smokeTimer-=dt)<0&&b.sliding){
  smokeTimer=.035;
  for(let w of wheels.slice(-2)){
   let p=w.o.getWorldPosition(new V()),o=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,color:0xffe6d7}));
   o.position.copy(p);scene.add(o);clouds.push({o,age:0});
   if(p.y<.8){
    let m=new T.Mesh(markGeo,inkMark);m.position.set(p.x,.022,p.z);m.rotation.set(-PI/2,Math.atan2(-b.vx,-b.vz),0,'YXZ');
    scene.add(m);marks.push(m);if(marks.length>148)scene.remove(marks.shift())
   }
  }
 }
 for(let i=clouds.length-1;i>=0;i--){
  let a=clouds[i],age=a.age+=dt;a.o.position.y+=dt*1.24;a.o.scale.setScalar(.99+age*3.8);a.o.material.opacity=clamp(.87-age*.85);
  if(age>1.04){a.o.material.dispose();scene.remove(a.o);clouds.splice(i,1)}
 }
}
function paint(){
 let b=body;
 shade.position.set(b.x,ground(b.x,b.z)+.029,b.z);shade.rotation.set(-PI/2,-b.yaw,0,'YXZ');
 shade.material.opacity=clamp(.94-b.y*.047,.13,.93);
 followLight(b.x,b.z);cam.updateProjectionMatrix();renderer.render(scene,cam)
}
const exhaust=new T.Group();scene.add(exhaust);
for(let s of [-1,1])for(let k of [0,1]){
 let o=mesh(new T.ConeGeometry(k?.115:.19,k?1:1.85,8),new T.MeshBasicMaterial({color:k?0xffffff:0x32caff,transparent:true,opacity:k?1:.74,blending:T.AdditiveBlending,depthWrite:false}),exhaust);
 o.position.set(s*.632,0,k?.5:.925);o.rotation.x=PI/2
}
function flame(){
 let b=body;
 exhaust.visible=b.boost&&!!car.getObjectByName('BumperRear');
 if(exhaust.visible){
  exhaust.quaternion.copy(car.quaternion);
  exhaust.position.copy(car.localToWorld(new V(0,cfg.r*.66+.112,[2.16,2.56,2.64,2.47][idx])));
  exhaust.scale.z=.96+.21*sin(clock*86)
 }
}
let audioCtx,motor,vol,muted=true,windGain;
function soundOn(){
 if(!audioCtx){
  audioCtx=new AudioContext();let a=audioCtx;
  motor=a.createOscillator();motor.type='sawtooth';
  let filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=340;
  vol=a.createGain();vol.gain.value=0;motor.connect(filter).connect(vol).connect(a.destination);motor.start();
  let buf=a.createBuffer(1,a.sampleRate,a.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  let wind=a.createBufferSource();wind.buffer=buf;wind.loop=true;windGain=a.createGain();windGain.gain.value=0;
  let bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1600;bp.Q.value=2;
  wind.connect(bp).connect(windGain).connect(a.destination);wind.start()
 }
 audioCtx.resume();muted=!muted
}
function soundFX(type){
 if(!audioCtx||muted)return;
 let a=audioCtx,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type==='gate'?'sine':'triangle';
 o.frequency.setValueAtTime(type==='gate'?560:173,t);o.frequency.exponentialRampToValueAtTime(type==='gate'?950:28,t+.17);
 g.gain.setValueAtTime(type==='gate'?.086:.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.31);o.connect(g).connect(a.destination);o.start();o.stop(t+.32)
}
function motorUpdate(){
 if(!audioCtx)return;
 let t=audioCtx.currentTime;
 motor.frequency.setTargetAtTime(43+rpm()/41,t,.039);vol.gain.setTargetAtTime(muted?0:.059,t,.026);
 windGain.gain.setTargetAtTime(muted?0:body.sliding?.15:body.boost?.055:.007,t,.03)
}
function speed(){return Math.round(Math.hypot(body.vx,body.vz)*3.6)}
function gear(){return body.speed<-.1?'R':min(6,1+Math.floor(speed()/42))}
function rpm(){return clamp(975+(speed()-42*(gear()==='R'?0:gear()-1))*129+(gear()>1?1520:0),970,7990)}
