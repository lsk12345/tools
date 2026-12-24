'use strict';
(()=>{
const {V,clamp,rad}=S,T=THREE;
const gravity=9.81,H=S.step=1/120;
const eq=()=>new T.Quaternion();
const axis=V();
function coefficients(alpha){
 const a=Math.abs(alpha),start=.302,end=.675;
 const blend=clamp((a-start)/(end-start),0,1);
 const cl=4.72*clamp(alpha,-start,start)*(1-blend)+.73*Math.sin(2*alpha)*blend;
 return [cl,.023+.055*cl*cl+1.41*Math.sin(alpha)**2*blend];
}
function panel(unit,f){
 let {span,length,area}=f.spec,side=Math.sign(unit.center.x);
 // Each aerodynamic center is relative to the nominal center of mass.
 let [fraction,arm,offset]={
  inner:[.325,.176,-.047],tip:[.12,.392,.026],roll:[.055,.397,.19],
  pitch:[.077,.138,.37],fin:[f.id===1?.135:.064,.075,.343]
 }[unit.surface];
 unit.point=V(side*span*arm,unit.center.y,length*offset);
 unit.area=area*fraction;unit.side=side;unit.lift=V();unit.drag=V();unit.alpha=0;
}
class Flight{
 constructor(scene,id,fx){
  Object.assign(this,S.build(id,true));
  this.scene=scene;scene.add(this.root);this.fx=fx;
  this.p=this.root.position;this.q=this.root.quaternion;this.v=V();this.w=V();
  this.index={};this.panels=[];this.loose=[];
  for(let u of this.parts){
   this.index[u.key]=u;
   if(u.surface){panel(u,this);this.panels.push(u)}
  }
  let {mass,span,length}=this.spec;
  this.inertia=V(.072*mass*length*length,.065*mass*span*span+.052*mass*length*length,.044*mass*span*span);
  this.time=0;this.gear=false;this.cooldown=0;this.throttle=[.204,.40,.57][id];this.contact=false;
  this.load=1;this.peak=1;this.aoa=0;this.stalled=false;this.damage=0;this.spar=0;
  this.caught=false;this.ended='';this.trim=0;this.skid=0;this.rolled=0;
  this.input={pitch:0,roll:0,yaw:0,boost:false,brake:false};
  this.controls={pitch:0,roll:0,yaw:0};
 }
 pose(x,y,z,speed,pitch=0,yaw=0,roll=0,sink=0){
  this.p.set(x,y,z);this.q.setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));
  this.v.set(-Math.sin(yaw)*speed,sink,-Math.cos(yaw)*speed);
  this.showGear();return this;
 }
 showGear(){
  for(let u of this.parts)if(u.gear&&u.live)u.pivot.visible=this.gear;
 }
 toWorld(local){return local.clone().applyQuaternion(this.q).add(this.p)}
 speed(){return this.v.length()}
 break(key,energy=1,quiet=false){
  const u=this.index[key];if(!u?.live||key==='Hull')return;
  const o=u.pivot,r=this.fx.rand;
  let offset=u.center.clone(),point=this.toWorld(offset);
  u.live=false;this.damage++;u.stress=1;u.lift?.setScalar(0);u.drag?.setScalar(0);
  if(!quiet&&o.visible){
   this.scene.attach(o);
   const dv=V(Math.sign(offset.x)*(3+8*r()),(r()-.27)*15,5+r()*11).multiplyScalar(energy).add(V().crossVectors(this.w,offset)).applyQuaternion(this.q);
   this.loose.push({u,o,v:this.v.clone().add(dv),w:V(r()*8-4,r()*6-3,r()*11-5),age:0,bounces:0});
   this.fx.burst(point,u.engine?5.4:2.1,this.v,.36);
  }else o.visible=false;
  if(u.surface==='tip'||u.engine||u.surface==='fin'){
   this.fx.message((u.surface==='tip'?'WINGTIP':u.engine?'ENGINE':'FIN')+'  /  SEPARATED',2.2);this.fx.sound('tear');
  }
  for(let child of this.parts)if(child.parent===key)this.break(child.key,energy*.78,quiet);
 }
 fail(u,silent=false){
  if(!u?.live||u.failed)return;
  u.failed=true;this.damage++;
  if(!silent)this.fx.burst(this.toWorld(u.center),3,this.v,.4);
  this.fx.sound('tear');this.fx.message('ENGINE FIRE  /  '+(u.center.x<0?'PORT':'STARBOARD'));
 }
 impact(point,strength=1){
  const hit=point.clone().sub(this.p).applyQuaternion(this.q.clone().invert());
  let list=this.parts.filter(u=>u.live&&u.key!=='Hull'&&(!u.gear||this.gear));
  list.sort((a,b)=>a.center.distanceToSquared(hit)-b.center.distanceToSquared(hit));
  if(!list.length)return;
  let u=list[0];
  if(u.engine&&!u.failed&&strength<1.3)this.fail(u);
  else this.break(u.key,strength);
  this.w.z+=Math.sign(hit.x)*.32*strength;
  if(strength>1.65)this.break(list[1]?.key);
 }
 stressTest(){
  let u=this.engines.find(a=>a.live&&!a.failed);
  if(u&&!this.engines.some(e=>e.failed))this.fail(u);
  else{
   let key=['TipL','TipR','FinL','Fin','FinR','InnerL','InnerR','Rear','Nose'].find(k=>this.index[k]?.live);
   if(key){this.index[key].stress=1;this.break(key,1.31)}
   else this.fail(u);
  }
 }
 finish(msg,explode=true){
  if(this.ended)return;
  this.ended=msg;this.fx.message(msg,8);
  if(explode){
   for(let u of this.parts)if(u.live&&u.key!=='Hull')this.break(u.key,1.75);
   this.fx.burst(this.p,15,this.v,.74);this.fx.sound('blast');this.v.multiplyScalar(.28);
  }
 }
 fragments(){
  const {fx}=this;
  for(let b of this.loose){
   if(!b.o.visible)continue;
   b.age+=H;
   let {o,v,w}=b,p=o.position;
   v.y-=gravity*H;v.multiplyScalar(1-H*(.04+.0012*v.length()));
   p.addScaledVector(v,H);
   o.rotateOnAxis(axis.copy(w).normalize(),w.length()*H);
   const y=S.ground(p.x,p.z)+.28;
   if(p.y<y){
    if(y<.3){fx.splash(p,2);o.visible=false;continue}
    p.y=y;
    if(v.y<-4&&b.bounces++<4){fx.sparks(p,v,10);fx.sound('crunch')}
    v.y=Math.abs(v.y)*.29;v.multiplyScalar(.981);w.multiplyScalar(.94);
   }
   if(b.u.engine&&b.age<4&&fx.tick%3===0)fx.smoke(p,2.1,true);
   if(b.age>15)o.visible=false;
  }
 }
 integrate(){
  this.time+=H;this.fragments();
  const {input,controls,fx,w,p,q,v,spec,panels}=this;
  const {mass,area,thrust,span,length}=spec;
  const inv=q.clone().invert(),local=v.clone().applyQuaternion(inv),speed=v.length();
  const pressure=.6125*Math.exp(-Math.max(0,p.y)/8700);
  const force=V(),moment=V(),extra=V(),cross=V(),l=V();
  if(this.ended){
   if(!this.contact){v.y-=gravity*H;p.addScaledVector(v,H);if(p.y<S.ground(p.x,p.z)+.66)this.contact=true}
   if(this.contact){v.multiplyScalar(.973);p.addScaledVector(v,H);p.y=S.ground(p.x,p.z)+this.restHeight}
   return;
  }
  const power=input.boost?1.28:this.throttle;
  for(let unit of this.engines){
   if(!unit.live)continue;
   if(unit.rotor)unit.rotor.rotation.z+=H*(unit.failed?1.7:44+power*91);
   if(unit.failed){
    if(fx.tick%2===0)fx.smoke(this.toWorld(unit.center),1.33,true);
    continue;
   }
   const t=thrust/this.engines.length*power*(this.id?1/(1+speed*.0045):1);
   force.z-=t;
   moment.y+=unit.center.x*t;
  }
  this.aoa=Math.atan2(-local.y,Math.max(1,-local.z));
  const dyn=pressure*Math.max(100,speed*speed)*area;
  const incidence=mass*gravity/(.6125*spec.speed**2*area*4.72);
  const level=clamp(mass*gravity/(dyn*4.72)-incidence,-.08,.235);
  const demand=clamp(level+input.pitch*.376+this.trim,-.39,.42);
  let bank=new T.Euler().setFromQuaternion(q,'YXZ').z;
  const servo=clamp((spec.speed/Math.max(speed,32))**1.3,.36,1.62);
  let pitch=clamp((this.aoa-demand)*1.07+w.x*.41*servo,-.47,.47);
  let roll=clamp((input.roll+w.z*(this.id===1?1.06:.59))*servo+clamp(bank*.61,-.33,.33)*(1-Math.abs(input.roll)),-1,1);
  let yaw=clamp(input.yaw*.32+w.y*.28*servo,-.34,.34);
  controls.pitch=pitch;controls.roll=roll;controls.yaw=yaw;
  let maxStress=0,stall=0;
  for(let u of panels){
   if(!u.live)continue;
   const {surface,point,side}=u;
   l.copy(local).add(cross.crossVectors(w,point));
   let pv=l.length(),qS=pressure*pv*pv*u.area;
   if(pv<.1)continue;
   l.normalize();
   const fin=surface==='fin',tail=surface==='pitch',ail=surface==='roll';
   let flap=this.index['Aileron'+(side<0?'L':'R')]?.live;
   const bias=fin?yaw:tail?pitch-this.aoa*.59:
    incidence-(flap?side*roll*(ail?.32:surface==='tip'?.059:.074):0);
   let alpha=Math.atan2(fin?-l.x:-l.y,-l.z)+bias;
   let [cl,cd]=coefficients(alpha);
   u.alpha=alpha;
   if(fin)u.lift.set(-l.z,0,l.x);
   else u.lift.set(0,-l.z,l.y);
   u.lift.normalize().multiplyScalar(qS*cl);u.drag.copy(l).multiplyScalar(-qS*cd);
   extra.addVectors(u.lift,u.drag);force.add(extra);moment.add(cross.crossVectors(point,extra));
   if(ail||tail)u.pivot.rotation.x=tail?-pitch*.8:side*roll*.23;
   if(fin)u.pivot.rotation.y=-yaw*.33;
   if(!fin&&!tail&&!ail){
    stall=Math.max(stall,Math.abs(alpha));
    const g=Math.abs(u.lift.y)*area/(u.area*mass*gravity);
    const limit=surface==='tip'?11.1+(side>0?.43:0):15.7;
    u.stress=g/limit;
    maxStress=Math.max(maxStress,u.stress);
    if(u.stress>1&&this.time>.22&&this.cooldown<=0){
     this.break(u.key,1.3);this.cooldown=.42;
    }
   }
  }
  this.cooldown-=H;
  this.stalled=stall>.322&&speed>23&&!this.contact;
  this.load=force.y/(mass*gravity);
  this.peak=Math.max(this.peak,Math.abs(this.load));this.spar=maxStress;
  force.addScaledVector(local,-pressure*area*(.015+(this.gear?.036:0)+.003*this.damage)*speed);
  force.x-=local.x*speed*area*.056;
  v.addScaledVector(force.applyQuaternion(q),H/mass);
  v.y-=gravity*H;
  // Euler's equations in principal body axes.
  cross.copy(w).multiply(this.inertia);
  moment.add(extra.crossVectors(cross,w));
  let damp=this.contact?9:1.14;
  w.addScaledVector(moment.divide(this.inertia),H).multiplyScalar(1-damp*H).clampLength(0,5.62);
  q.multiply(eq().setFromAxisAngle(axis.copy(w).normalize(),w.length()*H)).normalize();
  p.addScaledVector(v,H);
  this.collide();
  if(p.length()>7500)this.finish('OUT OF RANGE',false);
 }
 collide(){
  const {p,q,v,w,fx,spec,index}=this;
  let floor=S.ground(p.x,p.z),deck=floor===19&&Math.abs(p.x-1020)<35;
  let angle=new T.Euler().setFromQuaternion(q,'YXZ');
  const gear=this.gear&&index.WheelL.live&&index.WheelR.live&&index.WheelN.live;
  this.restHeight=gear?spec.gear:spec.belly;
  const agl=p.y-floor, speed=this.speed(),sink=-v.y;
  this.contact=false;
  if(p.y<76&&Math.abs(p.x-1050)<9&&Math.abs(p.z-154)<28&&p.y<45)this.finish('BRIDGE IMPACT');
  if(p.y<45&&((Math.abs(p.x+194)<9&&Math.abs(p.z-81)<9)||(Math.abs(p.x-97)<8&&Math.abs(p.z-538)<9)))this.finish('TOWER IMPACT');
  if(p.y<22&&Math.abs(p.x+237)<28&&Math.abs(p.z)<466&&Math.abs(Math.round(p.z/88)*88-p.z)<23)this.finish('HANGAR IMPACT');
  if(agl>spec.span*.55+4)return;
  if(floor>0)for(let u of this.parts){
   if(!u.live||u.gear||u.key==='Hull')continue;
   let end=u.center.clone();
   if(u.surface==='tip')end.x=Math.sign(end.x)*spec.span*.5;
   if(u.key==='Nose')end.z=-spec.length*.47;
   let point=this.toWorld(end);
   if(point.y<S.ground(point.x,point.z)+.22&&speed>8){
    this.break(u.key,1.09);fx.sparks(point,v,16);v.multiplyScalar(.962);
   }
  }
  if(agl>this.restHeight+.16){
   if(agl>this.restHeight+2&&this.takeoff){this.takeoff=false;this.touched=false;fx.message('POSITIVE CLIMB  /  4 RETRACT')}
   return;
  }
  if(floor<.3){fx.splash(p,14);this.finish('DITCHED AT SEA');return}
  if(sink>16||Math.abs(angle.z)>.97||Math.abs(angle.x)>.64||floor>19.2||agl<-.83){
   this.finish('HULL LOST');return;
  }
  if(!this.touched&&!this.takeoff){
   this.touched=true;this.sink=sink;fx.sound('crunch');
   fx.message(deck?'DECK CONTACT':'TOUCHDOWN');
  }
  if(!this.takeoff&&gear&&(sink>6.3||Math.abs(angle.z)>.31||speed>137)){
   for(let k of ['WheelL','WheelR','WheelN'])this.break(k,1.25);
   this.restHeight=spec.belly;fx.message('GEAR SHEARED');fx.sparks(p,v,34);
  }
  this.contact=true;
  p.y=floor+this.restHeight+.15;
  v.y=Math.max(0,v.y);
  if(this.takeoff&&speed>spec.speed*.62&&this.input.pitch>.15){
   w.y*=.71;w.z*=.71;
   q.slerp(eq().setFromEuler(new T.Euler(clamp(angle.x,0,.148),angle.y,0,'YXZ')),.23);
  }else{
   w.multiplyScalar(.72);
   q.slerp(eq().setFromEuler(new T.Euler(0,angle.y,0)),.094);
  }
  let hook=this.toWorld(V(0,-spec.gear,spec.length*.44));
  if(deck&&this.gear&&index.Hook.live&&Math.abs(hook.x-1020)<20&&[207,219,231,243].some(z=>Math.abs(hook.z-z)<1.75)){
   if(!this.caught){fx.message('WIRE CAUGHT');fx.sound('crunch')}
   this.caught=true;
  }
  if(!deck&&Math.abs(p.x)<38&&Math.abs(Math.abs(p.z)-1046)<3.5&&speed>11){
   this.break(v.z<0?'Nose':'Rear');this.caught=true;v.multiplyScalar(.61);fx.sparks(p,v,28);
  }
  const brake=this.caught?45:!gear?10.3:this.input.brake?9:.79;
  if((!this.takeoff&&inputIdle(this))||this.caught||!gear)this.throttle=0;
  v.multiplyScalar(Math.max(0,1-brake*H/Math.max(.01,speed)));
  if(!gear&&speed>5){
   this.skid+=H;
   if(fx.tick%2===0)fx.sparks(V(p.x,floor+.33,p.z),v,5);
   if(fx.tick%6===0)fx.smoke(V(p.x,floor+.62,p.z),.89);
   if(this.skid>.42&&speed>71&&fx.tick%77===0){
    let u=this.engines.find(e=>e.live)||this.parts.find(e=>e.surface==='tip'&&e.live);
    if(u)this.break(u.key,.78);
   }
  }
  if(speed<3&&this.touched&&!this.takeoff)this.finish(deck?'DECK SECURED':'STOPPED',false);
 }
 destroy(){
  S.dispose(this.root);for(let b of this.loose)S.dispose(b.o);
 }
}
function inputIdle(f){return f.input.brake||(!f.takeoff&&f.touched)}
S.Flight=Flight;
})();
