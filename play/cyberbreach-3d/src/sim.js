'use strict';
const step=1/120,ground=v(0,1,0),forward=v(0,0,1);
const weights={glass:78,sign:12000,deck:3500,floor:29000,truss:315,roof:25000,column:760,core:3250,hvac:1040,vault:5520,van:2740,drone:118};
const bounds={};
for(let key in shapes){shapes[key].computeBoundingBox();bounds[key]=shapes[key].boundingBox}
const scratchBox=new T.Box3(),unitBox=new T.Box3(v(-.5,-.5,-.5),v(.5,.5,.5));
const names={glass:'Tempered glass',column:'Load column',core:'Service core',truss:'Bridge truss',sign:'12 t LED rig',strut:'A-frame strut',vault:'Server vault',hvac:'Cooling unit',drone:'Patrol drone',roof:'Roof plate',deck:'Bridge deck',floor:'Floor slab',heli:'Helipad',dish:'Dish mast',power:'Transformer',van:'Hover-van',tug:'Lift copter',cradle:'Vault lock',brace:'Suspension cable'};
function extent(b){
 const e=b.q;
 const x=e.x,y=e.y,z=e.z,w=e.w,s=b.half;
 return b.radius.set(
 Math.abs(1-2*(y*y+z*z))*s.x+2*Math.abs(x*y-w*z)*s.y+2*Math.abs(x*z+w*y)*s.z,
 2*Math.abs(x*y+w*z)*s.x+Math.abs(1-2*(z*z+x*x))*s.y+2*Math.abs(y*z-w*x)*s.z,
 2*Math.abs(x*z-w*y)*s.x+2*Math.abs(y*z+w*x)*s.y+Math.abs(1-2*(y*y+x*x))*s.z)
}
function rotateBody(b,dt){
 const f=b.spin.length();if(f>.0001)b.q.premultiply(tmpQ.setFromAxisAngle(tmpVec.copy(b.spin).divideScalar(f),f*dt)).normalize()
}
class Sim{
 constructor(mode=0){
  this.rand=seed(9703);this.mode=mode;this.time=0;this.frames=0;this.bodies=[];this.chips=[];this.effects=[];
  this.groups=[];this.air=[];this.towers=[];this.rigs=[];this.bridge=[];this.cracks=0;this.lost=0;this.shots=0;this.kills=0;
  this.flash=v();this.flare=0;this.wave=v();this.radius=0;this.kick=0;this.scan=false;this.dusk=false;
  this.charges=[];this.pending=[];this.tether=null;this.pick=null;this.status='';this.tip='';this.noteTime=0;this.hitTime=0;
  this.events=[];this.health=100;this.nextDrone=3;this.strikes=[];this.clock=60;
  for(let side of sides){
   const x=side*20.4;
   let tower=this.add(0,x,0,0);tower.side=side;tower.levels=[];
   for(let i=0;i<=floors;i++)tower.levels.push(tower.list.filter(a=>a.tag===i));
   this.towers.push(tower);
   let rig=this.add(2,side*14.75,topY+.26,side===-1?1:-2.8);
   rig.side=side;rig.tower=tower;rig.sign=rig.list.find(b=>b.type==='sign');
   rig.legs=rig.list.filter(b=>b.type==='strut');this.rigs.push(rig);
   if(side>0){
    for(let b of rig.list)b.parts=b.parts.map(p=>({...p,c:({mask:'skyport',pink:'blue',rose:'cyan'})[p.c]||p.c}))
   }
   for(let j=0;j<2;j++)this.add(4,side===1?26.05:-26.15,topY+.31,j*3.24-1.9,pi/2).tower=tower;
   this.add(14,side*26.42,topY+.31,-5.94).tower=tower;
   this.add(10,side*21.25,topY+.31,-4.8).tower=tower
  }
  this.add(3,18.71,topY+.31,2.56).tower=this.towers[1];
  this.vault=this.add(6,20.4,topY+.6,9.6).list[0];
  this.locks=[];
  for(let a of sides){
   recipe=[];piece('cradle',20.4+1.61*a,36.37,8.31);
   box('dark',0,0,0,.81,.46,5.71);box('amber',0,0,2.89,.68,.29,.093);
   beam('steel',0,-2.02,-1.21,0,-.09,2.62,.35);
   this.locks.push(this.make(recipe,v()).list[0])
  }
  for(let i=0;i<6;i++){
   let x=-10+4*i;
   const g=this.add(1,x,21.6,1);g.index=i;g.support=0;
   this.bridge.push(g);
   if(i!==2&&i!==3){
    recipe=[];const a=i<3?-11.96:11.96;
    for(let z of [-1.72,3.72]){
     piece('brace',(x+a)/2,32.32,z);
     beam('alloy',(a-x)/2,3.78,0,(x-a)/2,-3.78,0,.125);
     beam('cyan',(a-x)/2,3.78,.077,(x-a)/2,-3.78,.077,.046)
    }
    this.make(recipe,v(),0,g)
   }
  }
  this.add(8,0,13.3,16);this.add(8,0,21,-9);this.add(8,0,8.1,-7);
  for(let i=0;i<(mode===2?6:3);i++)this.drone(i);
  recipe=[];piece('tug',0,0,0);box('dark',0,0,0,2.1,1.7,4.31);box('glass',0,.3,1.77,2,1.41,1.86,.21);
  beam('edge',0,0,-1.73,0,.8,-6.72,.53);box('gold',0,1.44,-6.38,.23,1.84,1.05,-.28);
  tube('alloy',0,1.47,0,.31,1.47,.31);box('dark',0,2.16,0,12,.08,.26);box('dark',0,2.15,0,.26,.08,12);
  for(let a of sides){box('amber',a*.96,0,0,.25,.31,4.27);box('ice',a*.69,-.5,2.26,.44,.24,.39);box('steel',a*1.1,-1.16,0,.21,.18,4.94);beam('alloy',0,-.49,0,a*1.1,-1.18,0,.19)}
  this.tug=this.make(recipe,v(3,46.2,-12)).list[0];this.air.push(this.tug);
  this.total=this.bodies.length;this.motion(0);
 }
 add(id,x,y,z,yaw=0){return this.make(models[modelKeys[id]],v(x,y,z),yaw)}
 make(list,origin,yaw=0,g){
  if(!g){g={list:[],origin};this.groups.push(g)}
  const q=new T.Quaternion().setFromAxisAngle(ground,yaw);
  for(let u of list){
   const aabb=new T.Box3();
   for(let p of u.parts)aabb.union(scratchBox.copy(bounds[p.shape]).applyMatrix4(p.m));
   const half=aabb.getSize(v()).multiplyScalar(.5).max(v(.07,.07,.07));
   if(u.type==='floor')half.y=.21;
   if(u.type==='deck')half.y=.26;
   if(u.type==='roof')half.y=.49;
   const pos=u.p.clone().applyQuaternion(q).add(origin);
   const b={p:pos,at:pos.clone(),q:q.clone(),vel:v(),spin:v(),group:g,tag:u.tag,type:u.type,parts:u.parts,half,
    mass:weights[u.type]||720,radius:half.clone(),aabb,damage:0,dead:false,loose:false,sleep:false,age:0,idx:this.bodies.length};
   extent(b);g.list.push(b);this.bodies.push(b);
   if(b.type==='van'){b.path=this.air.length;this.air.push(b)}
  }
  return g
 }
 drone(i){
  const b=this.add(7,0,0,0).list[0];b.path=i;b.born=this.time;b.next=this.time+4+(i%4)*1.1;this.air.push(b)
 }
 motion(dt){
  const t=this.time;
  for(let b of this.air){
   if(b.loose||b.dead)continue;
   const k=b.path;
   if(b.type==='van'){
    let s=k===1?-1:1;
    b.p.set(((t*(5+k)+k*24+42)%108-54)*s,b.at.y+.28*Math.sin(t*2+k),b.at.z);
    b.q.setFromEuler(new T.Euler(0,s*pi/2,.03*Math.sin(t*2)))
   }else if(b.type==='tug'){
    b.p.set(Math.sin(.23*t)*8+1,43+.8*Math.sin(t),-11);b.q.setFromAxisAngle(ground,-.49+.24*Math.sin(t*.57))
   }else{
    let a=k*2.11+t*.47;
    if(this.mode===2)b.p.set(Math.sin(a)*(12+k%4*4),28+9*Math.cos(1.4*a),13+Math.cos(a)*6);
    else if(k===0)b.p.set(7.6+6*Math.sin(t*.45),34+.84*Math.sin(t*1.8),10+2*Math.cos(t*.31));
    else if(k===1)b.p.set(-20+7*Math.sin(t*.45),23.5+3*Math.cos(t*.8),13+3*Math.sin(t*.32));
    else b.p.set(23*Math.cos(a),17+2.2*Math.cos(t),14*Math.sin(a));
    b.q.setFromEuler(new T.Euler(.09*Math.cos(t*2+k),.57*Math.sin(a),-.17*Math.cos(a)));
    if(this.mode===2&&!this.status&&t>b.next){
     b.next=t+5;
     this.line(b.p,v(0,24.8,2.8),'hot',.19,.088);
     this.health=Math.max(0,this.health-5);this.sparks(v(0,24.8,2.8),14,1);this.fx('zap',.36);
     if(!this.health)this.end(false,'Bridge offline')
    }
   }
  }
 }
 paint(pools){
  for(let b of this.bodies){
   if(b.dead)continue;
   matA.compose(b.p,b.q,ones);
   const stat=b.type==='glass'?.16+b.damage*.16:b.loose?1.4:b.type==='column'?1.14-b.tag*.077+b.damage:b.type==='strut'||b.type==='truss'?1.15:.44+b.damage;
   for(let p of b.parts){
    matB.multiplyMatrices(matA,p.m);
    if(b.type==='tug'&&p.m.elements[13]>2.1){
     matB.multiplyMatrices(matA,new T.Matrix4().makeRotationY(this.time*18)).multiply(p.m)
    }
    pools[p.shape].put(matB,p.c,b.type!=='glass'&&p.c==='glass'?.16:stat)
   }
  }
  for(let b of this.chips){
   matA.compose(b.p,b.q,b.scale);pools[b.shape].put(matA,b.c)
  }
  const beamLine=(a,b,c,w)=>{
   const s=tmpVec.subVectors(b,a),len=s.length();if(len<.001)return;
   tmpQ.setFromUnitVectors(ground,s.normalize());
   matA.compose(s.copy(a).lerp(b,.5),tmpQ,v(w,len,w));pools.box.put(matA,c)
  };
  for(let e of this.effects)beamLine(e.a,e.b,e.c,e.w*clamp(e.life*7,.05,1));
  if(this.tether)beamLine(this.tether.b.p,this.tether.anchor.p,'amber',.11);
  if(this.radius>0){
   for(let j=0;j<4;j++){
    let r=this.radius*2;
    matA.compose(this.wave,tmpQ.setFromEuler(new T.Euler(pi/2+j*.28,j*1.5,0)),v(r,r,r));
    pools.wave.put(matA,j%2?'ice':'cyan')
   }
  }
  for(let item of this.charges)if(!item.b.dead){
   matA.makeScale(.56,.56,.56).setPosition(tmpVec.copy(item.b.p).add(item.offset));
   pools.nut.put(matA,Math.sin(this.time*17)>0?'hot':'amber')
  }
 }
}
shapes.wave=new T.TorusGeometry(.5,.0029,5,72);
const rayLocal=new T.Ray(),contact=v(),axis=v(),impulse=v(),inverse=new T.Matrix4();
const isGone=b=>b.dead||b.loose;
const isVehicle=b=>b.type==='drone'||b.type==='van'||b.type==='tug';
const isHeavy=b=>b.type==='floor'||b.type==='roof'||b.type==='deck'||b.type==='sign';
function hitDistance(b,p){
 const t=tmpVec.copy(p).sub(b.p).applyQuaternion(tmpQ.copy(b.q).invert());
 return b.aabb.distanceToPoint(t)
}
function collideBox(a,b){
 const d=contact.subVectors(a.p,b.p),e=a.radius,h=b.radius;
 let x=e.x+h.x-Math.abs(d.x),y=e.y+h.y-Math.abs(d.y),z=e.z+h.z-Math.abs(d.z);
 if(x<=0||y<=0||z<=0)return;
 const depth=Math.min(x,y,z);
 if(depth===x)axis.set(d.x<0?-1:1,0,0);
 else if(depth===y)axis.set(0,d.y<0?-1:1,0);
 else axis.set(0,0,d.z<0?-1:1);
 const sum=a.mass+b.mass,ra=b.mass/sum,rb=a.mass/sum;
 a.p.addScaledVector(axis,depth*ra*.71);b.p.addScaledVector(axis,-depth*rb*.71);
 const rel=impulse.subVectors(a.vel,b.vel),speed=rel.dot(axis);
 if(speed>=0)return;
 rel.addScaledVector(axis,-speed).multiplyScalar(-Math.min(.32,-.61*speed/(.01+rel.length()))).addScaledVector(axis,-1.13*speed);
 a.vel.addScaledVector(rel,ra);b.vel.addScaledVector(rel,-rb);
 a.spin.multiplyScalar(.95);b.spin.multiplyScalar(.95)
}
Object.assign(Sim.prototype,{
 cast(ray){
  const hits=[];
  for(let b of this.bodies){
   if(b.dead)continue;
   inverse.compose(b.p,b.q,ones).invert();
   rayLocal.copy(ray).applyMatrix4(inverse);
   if(!rayLocal.intersectsBox(b.aabb))continue;
   let d=Infinity;
   for(let p of b.parts){
    scratchBox.copy(bounds[p.shape]).applyMatrix4(p.m);
    if(rayLocal.intersectBox(scratchBox,contact)){
     const t=contact.distanceTo(rayLocal.origin);if(t<d)d=t
    }
   }
   if(d!==Infinity)hits.push({b,d,p:ray.at(d,v())})
  }
  return hits.sort((a,b)=>a.d-b.d)
 },
 fx(type,amount=1){
  if(this.events.length<38)this.events.push([type,amount])
 },
 message(s,t=1.8){this.tip=s;this.noteTime=t},
 end(won,s){if(!this.status){this.status=s;this.won=won;this.fx(won?'win':'boom')}},
 light(p,a){this.flash.copy(p);this.flare=a;this.kick=Math.min(.8,this.kick+a*.17)},
 line(a,b,c,life,w){this.effects.push({a:a.clone(),b:b.clone(),c,life,w})},
 chip(p,vel,shape,c,scale,life){
  const r=this.rand;
  return {p,vel,shape,c,q:new T.Quaternion().setFromEuler(new T.Euler(r(),r(),r()*6)),
   spin:v(r()-.5,r()-.5,r()-.5).multiplyScalar(16),scale,life,bounces:0}
 },
 sparks(p,n=22,power=1,ice=false){
  const r=this.rand;
  for(let j=0;j<n;j++){
   let dir=v(r()-.5,r()-.32,r()-.5).normalize().multiplyScalar((4+r()*14)*power);
   let a=this.chip(p.clone(),dir,'box',ice?(j%4?'cyan':'ice'):(j%4?'amber':'ice'),v(.036,.036,.09+r()*.41),.28+r()*.58);
   a.q.setFromUnitVectors(forward,dir.clone().normalize());a.spin.multiplyScalar(.15);
   this.chips.push(a)
  }
 },
 breakPane(b,source,power=1){
  if(b.dead)return;
  b.dead=true;this.lost++;this.cracks++;
  const r=this.rand,dir=v().subVectors(b.p,source).normalize(),span=b.group.index!==undefined?.71:1;
  const mode=dir.z>=-.43?1:-1;
  for(let j=0;j<shardTypes.length;j++){
   const cell=shardTypes[j],delta=v(cell.x*span,cell.y,0).applyQuaternion(b.q);
   const launch=v((r()-.5)*10,r()*8-1,mode*(2+r()*7)).applyQuaternion(b.q);
   launch.addScaledVector(dir,r()*7).addScaledVector(delta,r()*5).multiplyScalar(power);
   const a=this.chip(b.p.clone().add(delta),launch,'chip'+j,'shard',v(.96*span,.96,1),2.3+r()*2.36);
   a.q.copy(b.q);this.chips.push(a)
  }
  for(let j=0;j<6;j++){
   let dir=v(r()-.5,r()-.32,r()-.5).multiplyScalar(22*power);
   this.chips.push(this.chip(b.p.clone(),dir,'box',j%4?'ice':'cyan',v(.033,.145,.028),.45+r()))
  }
  if(!this.glassSound){this.fx('glass');this.glassSound=1}
 },
 fall(b,force,spin){
  if(b.dead)return;
  if(b.type==='glass'){this.breakPane(b,b.p,.72);return}
  if(!b.loose){
   b.loose=true;this.lost++;b.age=0;b.sleep=false;
   if(b.type==='floor')b.parts=b.parts.filter(p=>p.m.elements[13]<1);
   if(b.type==='core'){
    b.dead=true;
    for(let j=0;j<17;j++){
     const r=this.rand;
     const part=this.chip(b.p.clone().add(v(r()*4.2-2,r()*3-1,r()*3-1)),v(r()*13-6,r()*5,r()*12-5),'stone',j%2?'alloy':'steel',v(.4+r()*1.33,.38+r()*.76,.39+r()),3+r()*2);
     part.spin.multiplyScalar(.54);this.chips.push(part)
    }
    return
   }
  }
  b.sleep=false;
  if(force)b.vel.add(force);
  if(spin)b.spin.add(spin);
  else if(b.type!=='vault'){
   let r=this.rand; b.spin.add(v(r()-.5,r()-.5,r()-.5).multiplyScalar(isHeavy(b)?.66:3.58))
  }
  if(b.type==='strut'||b.type==='truss'||b.type==='brace'||b.type==='column'||b.type==='cradle'){
   if(!this.snapped){this.fx('snap');this.snapped=true}
   this.sparks(b.p,13,1)
  }
 },
 rigDrop(g,from){
  if(g.sign.loose)return;
  for(let b of g.legs)if(!b.loose)this.fall(b,v(0,1,4));
  this.fall(g.sign,v(-g.side*6.3,-.7,g.side>0?2.4:0),v(.49,-g.side*.14,g.side*.51));
  this.light(from||g.sign.p,1.7);this.sparks(g.sign.p,64);this.fx('zap');this.fx('boom',.64);
  this.message('12 t rig released')
 },
 sever(b,p,force=1){
  if(isGone(b))return;
  let g=b.group,type=b.type;
  if(type==='glass'){this.breakPane(b,p,force);return}
  if(type==='sign'){this.rigDrop(g,p);return}
  if(type==='vault'){this.releaseVault();return}
  let dir=v().subVectors(b.p,p).normalize();
  if(isVehicle(b)){
   if(type==='drone'){
    this.kills++;b.crash=.74+this.rand()*.56;
    let target=v(b.p.x<0?-20.4:20.4,Math.min(b.p.y-2,30)+4.905*b.crash*b.crash,6.2);
    this.fall(b,target.sub(b.p).divideScalar(b.crash),v(3,12,1));
    this.sparks(b.p,22,1.25,true);this.fx('zap',.61);return
   }
   this.fall(b,dir.multiplyScalar(6).add(v(4,0,-5)));this.sparks(b.p);return
  }
  if(type==='floor'||type==='roof'){
   b.damage+=force;
   if(b.damage>=2.2)this.scheduleFloor(g,b.tag,0);
   return
  }
  if(type==='core'&&force<1.21){b.damage+=.59;if(b.damage<1)return}
  if(type==='deck'){
   b.damage+=force;if(b.damage>=1.45)this.snapSpan(g,p);return
  }
  this.fall(b,dir.multiplyScalar(3.7*force).add(v(0,1,2.9)));
  if(type==='strut'){
   const other=g.legs.find(a=>a!==b);other.damage=1;
   if(isGone(other))this.rigDrop(g,p);
   else {g.until=this.time+1.35;this.message('Support torn  /  overload')}
  }
  if(type==='column'||type==='core')this.testFloor(g,b.tag);
  if(type==='truss'||type==='brace'){
   for(let s of g.list)if(s.type==='glass'&&s.tag===b.tag)this.breakPane(s,p);
   if(g.list.filter(a=>(a.type==='truss'||a.type==='brace')&&a.loose).length>=2)this.snapSpan(g,p)
  }
  if(type==='cradle'){
   if(this.locks.every(isGone))this.releaseVault();
   else this.message('One vault lock left')
  }
 },
 releaseVault(){
  if(this.vault.loose)return;
  for(let b of this.locks)if(!b.loose)this.fall(b,v(0,-2,-5));
  this.fall(this.vault,v(0,-1,0),v());this.message('Vault in free fall',2.5);this.fx('snap')
 },
 testFloor(g,k){
  const level=g.levels[k];
  const n=level.filter(a=>a.type==='column'&&a.loose).length;
  const cut=level.some(a=>a.type==='core'&&a.loose);
  const stress=n*.35+(cut?.64:0);
  for(let a of level)if(a.type==='column'&&!a.loose)a.damage=stress;
  if(stress>=1)this.scheduleFloor(g,k,.06)
 },
 scheduleFloor(g,k,wait){
  if(!g.levels||k<0||k>floors||g.levels[k].cut)return;
  g.levels[k].cut=true;
  this.pending.push({at:this.time+wait,type:'floor',g,k})
 },
 collapse(g,k){
  const y=k*ht;
  for(let a of g.levels[k]){
   if(isGone(a))continue;
   let r=this.rand;
   if(a.type==='glass')this.breakPane(a,v(g.origin.x,y,0),.63);
   else if(isHeavy(a))this.fall(a,v(-g.side*.87,-1.2,r()-.5),v(.035,0,g.side*.075));
   else this.fall(a,v(r()*5-2.5,-1,r()*5-2.5))
  }
  if(k>=6&&k<=8)this.snapSpan(this.bridge[g.side<0?0:5],v(g.origin.x,y,0));
  if(k===10){
   this.rigDrop(this.rigs[g.side===1?1:0]);
   if(g.side===1)this.releaseVault();
   for(let s of this.groups)if(s.tower===g)for(let b of s.list)if(!isGone(b))this.fall(b,v(g.side*-2,0,2))
  }
  this.scheduleFloor(g,k+1,.166);if(k>0)this.scheduleFloor(g,k-1,.21);
  if(k%2===0){this.fx('boom',.75);this.light(v(g.origin.x,y,1),1.34)}
 },
 snapSpan(g,p){
  if(!g||g.cut)return;
  g.cut=true;const i=g.index,dir=i<3?1:-1;
  for(let b of g.list){
   if(isGone(b))continue;
   if(b.type==='glass')this.breakPane(b,p,.84);
   else this.fall(b,v(dir*(this.rand()*2+.5),-1.53,this.rand()*4-2),v(this.rand()*1.08-.54,.15,-dir*.75))
  }
  this.fx('snap');this.light(g.origin,1.22);this.fx('boom',.84);
  if(this.mode===2){this.health=Math.max(0,this.health-20);if(!this.health||this.bridge.filter(s=>s.cut).length>=3)this.end(false,'Bridge lost')}
  for(let n of [i-1,i+1])if(this.bridge[n]&&!this.bridge[n].cut)this.pending.push({type:'snap',g:this.bridge[n],at:this.time+.18+Math.abs(n-2.5)*.062})
 },
 blast(p,emp=false,range=16){
  this.light(p,emp?2.6:3.8);this.fx(emp?'zap':'boom');this.sparks(p,114,1.38,emp);
  this.wave.copy(p);this.radius=.1;this.blastRadius=range;
  if(emp)this.fx('boom',.62);
  const hit=[];
  for(let b of this.bodies){
   if(b.dead)continue;
   if(b.p.distanceToSquared(p)>(range+13)**2)continue;
   const d=hitDistance(b,p);if(d>range)continue;
   if(b.type==='glass'){this.breakPane(b,p,.67+(1-d/range)*.72);continue}
   if(b.loose){
    if(!emp&&b.type!=='vault')b.vel.addScaledVector(v().subVectors(b.p,p).normalize(),(1-d/range)*7);
    continue
   }
   if(emp){
    if(b.type==='drone'||(b.type==='van'&&d<4))this.sever(b,p);
    if(isVehicle(b))this.line(p,b.p,'cyan',.32,.05)
   }else if(range<4&&!isVehicle(b)){
    b.damage=Math.min(1,b.damage+.21)
   }else if(d<range*.91||b.type==='truss'){
    hit.push(b)
   }
  }
  for(let b of hit)this.sever(b,p,b.type==='floor'?1.44:1.95);
  if(emp)this.message('EMP discharged  /  16 m')
 },
 winch(target,p){
  if(!this.pick){
   if(target.type==='strut')target=target.group.sign;
   if(!['sign','hvac','vault','van','power','dish','heli','deck','column','truss','tug','drone'].includes(target.type)){
    this.message('Select a rig, rooftop unit or frame');return false
   }
   this.pick=target;this.message('Cable locked  /  choose an anchor',8);this.fx('snap',.46);return false
  }
  if(this.pick===target){this.pick=null;this.message('Cable removed');return false}
  const b=this.pick;this.pick=null;
  const anchor=target.type==='tug'||isVehicle(target)?target:{p:p.clone()};
  this.tether={b,anchor,until:this.time+2.14,start:this.time,rest:anchor.p.distanceTo(b.p)};
  if(b.type==='sign')this.rigDrop(b.group,b.p);
  else if(b.type==='vault')this.releaseVault();
  else if(b.type==='deck')this.snapSpan(b.group,b.p);
  else this.sever(b,p);
  this.fx('zap');this.message('Winch engaged');return true
 },
 fire(ray,tool){
  if(this.status||(this.mode===1&&this.shots>=3))return false;
  const hits=this.cast(ray),h=hits[0],point=h?h.p:ray.at(58,v());
  if(!h&&tool!==3&&tool!==1){this.message('Select a solid surface');return false}
  this.hitTime=h?.15:0;
  let origin=ray.at(1.85,v()).add(v(.28,-.31,0));
  if(tool===1){
   this.line(origin,ray.at(155,v()),'ice',.15,.075);
   this.line(origin,ray.at(155,v()),'cyan',.072,.17);
   this.fx('shot');this.kick=.39;
   let count=0;
   for(let {b,p} of hits){
    if(isGone(b))continue;
    if(b.type==='glass'){
     if(count>=4)break;
     this.breakPane(b,p,1.04);count++;
     for(let other of b.group.list)if(other.type==='glass'&&!other.dead){
      let d=other.p.distanceToSquared(p);
      if(d<10.4)this.breakPane(other,p,.79);
      else if(d<29)other.damage=.85
     }
    }else if(this.mode===1&&b.type==='vault'){
     const lock=this.locks[p.x>=b.p.x?1:0];
     if(!lock.loose)this.sever(lock,p);
     if(!b.loose)this.message('Shoot the other gold rail');
     break
    }else if(b.type==='sign'){
     b.damage+=.37;this.sparks(p,42,.92);
     if(b.damage>=1)this.rigDrop(b.group,p)
    }else this.sever(b,p);
    if(count===4)break
   }
   if(h){this.sparks(point,53,1.27,true);this.light(point,1.45)}
  }else if(tool===2){
   if(!this.winch(h.b,point))return false
  }else if(tool===3){
   this.fx('shot',.46);this.line(origin,point,'blue',.28,.064);
   this.pending.push({type:'emp',p:point,at:this.time+.24})
  }else if(tool===4){
   this.charges.push({b:h.b,offset:v().subVectors(point,h.b.p)});
   this.message('Charge armed  /  Space to detonate',3);this.fx('arm');this.kick=.085
  }
  this.shots++;return true
 },
 detonate(){
  if(this.status)return;
  if(!this.charges.length){this.message('No live charges');return}
  let shots=this.charges.splice(0);for(let {b,offset} of shots){
   let p=offset.add(b.p);
   if(!isGone(b)&&b.type==='column')this.scheduleFloor(b.group,b.tag,.05);
   this.blast(p,false,7.8)
  }
 },
 impact(b){
  if(b.crash!==undefined){
   b.crash-=step;
   if(b.crash<0){b.dead=true;this.blast(b.p,false,3.6);return}
   if(this.frames%5===0)this.sparks(b.p,3,.39);
   return
  }
  if(b.type==='vault')return;
  if(b.type==='sign'&&b.age<2.5&&this.frames%6===0)this.sparks(b.p,5,.77);
  if(this.frames%3!==b.idx%3)return;
  if(b.type==='sign'||b.type==='hvac'||b.type==='van'||b.type==='tug'){
   if(b.p.y-b.radius.y<29&&b.p.y>20&&Math.abs(b.p.z-1)<3+b.radius.z){
    for(let g of this.bridge)if(!g.cut&&Math.abs(g.origin.x-b.p.x)<b.radius.x+2.1){
     if(b.vel.y<-.4){
      this.snapSpan(g,b.p);b.vel.y*=.90;
      if(b.type==='sign'&&!b.toreJoint){
       b.toreJoint=true;
       this.scheduleFloor(b.group.tower,7,.98);
      }
     }
    }
   }
   const factor=b.type==='sign'?1.2:.8;
   for(let tower of this.towers){
    if(Math.abs(b.p.x-tower.origin.x)>8.8+b.radius.x||Math.abs(b.p.z)>7.2+b.radius.z)continue;
    let lo=Math.max(0,Math.floor((b.p.y-b.radius.y)/ht)),hi=Math.min(floors,Math.floor((b.p.y+b.radius.y)/ht));
    for(let k=lo;k<=hi;k++)for(let a of tower.levels[k]){
     if(isGone(a)||Math.abs(b.p.x-a.p.x)>b.radius.x+a.radius.x||Math.abs(b.p.z-a.p.z)>b.radius.z+a.radius.z)continue;
     if(a.type==='glass')this.breakPane(a,b.p,factor);
     if(a.type==='column'&&b.vel.lengthSq()>104)this.sever(a,b.p)
    }
   }
  }
 },
 update(){
  this.frames++;this.time=this.frames*step;
  const dt=step;
  this.flare*=.923;this.kick*=.853;this.noteTime-=dt;this.hitTime-=dt;
  this.snapped=false;this.glassSound=false;
  if(this.radius>0){this.radius+=dt*32;if(this.radius>=this.blastRadius)this.radius=0}
  for(let i=this.pending.length-1;i>=0;i--){
   const e=this.pending[i];if(this.time+1e-7<e.at)continue;
   this.pending.splice(i,1);
   if(e.type==='floor')this.collapse(e.g,e.k);
   if(e.type==='snap')this.snapSpan(e.g,e.g.origin);
   if(e.type==='emp')this.blast(e.p,true)
  }
  for(let g of this.rigs)if(!g.sign.loose&&g.until&&this.time>=g.until)this.rigDrop(g);
  this.motion(dt);
  if(this.tether){
   let t=this.tether,b=t.b;
   t.rest=Math.max(1,t.rest-dt*26);
   let pull=tmpVec.subVectors(t.anchor.p,b.p),d=pull.length();pull.normalize();
   const force=clamp(20*(d-t.rest)-3.4*b.vel.dot(pull),0,95);
   b.vel.addScaledVector(pull,force*dt);b.sleep=false;
   if(this.time>=t.until||b.dead||d<1.15){this.tether=null;this.fx('snap',.7)}
  }
  let solids=[];
  for(let tower of this.towers)tower.bed=0;
  for(let b of this.bodies){
   if(!b.loose||b.dead)continue;
   const slab=b.type==='floor'||b.type==='roof';
   const support=slab?b.group.bed:0;
   if(b.sleep){
    if(slab){b.p.y=support+b.radius.y;b.group.bed=b.p.y+b.radius.y}
    continue
   }
   b.age+=dt;b.vel.y-=9.81*dt;b.p.addScaledVector(b.vel,dt);rotateBody(b,dt);
   extent(b);this.impact(b);
   if(b.dead)continue;
   if((b.type==='floor'||b.type==='roof')&&b.p.y<8){
    b.q.slerp(q0,.045);b.spin.multiplyScalar(.91)
   }
   if(b.p.y<b.radius.y+support){
    const speed=-b.vel.y;b.p.y=b.radius.y+support;
    if(slab)b.group.bed=b.p.y+b.radius.y;
    if(speed>4){
     if(b.mass>800){this.fx('boom',clamp(b.mass/3700,.3,.95));this.sparks(b.p,25,.89)}
     if(b.type==='van'||b.type==='tug'){b.dead=true;this.blast(b.p,false,4.5);continue}
    }
    b.vel.y=Math.max(0,speed*.16);b.vel.x*=.81;b.vel.z*=.81;b.spin.multiplyScalar(.76);
    if(b.vel.lengthSq()<.11&&b.spin.lengthSq()<.016){b.sleep=true;b.vel.setScalar(0)}
    if(b.type==='vault'&&this.mode===1&&!this.status){
     const success=Math.abs(b.p.x-20.4)<2.68&&Math.abs(b.p.z-9.6)<2.68;
     this.end(success,success?'Vault extracted':'Missed the pad')
    }
   }
   if(slab&&b.p.y-b.radius.y<support+.41)b.group.bed=b.p.y+b.radius.y;
   if(b.mass>=1000&&b.type!=='vault'&&b.type!=='core')solids.push(b)
  }
  for(let i=1;i<solids.length;i++){
   for(let j=0;j<i;j++)if(solids[i].group!==solids[j].group||!solids[i].group.levels)collideBox(solids[i],solids[j])
  }
  for(let b of solids)b.p.y=Math.max(b.p.y,b.radius.y);
  if(this.chips.length>3900)this.chips.splice(0,this.chips.length-3900);
  let k=0;
  for(let b of this.chips){
   b.life-=dt;if(b.life<=0)continue;
   b.vel.y-=9.81*dt;b.p.addScaledVector(b.vel,dt);rotateBody(b,dt);
   if(b.p.y<.055){
    b.p.y=.055;b.vel.multiplyScalar(.61);b.vel.y*=-.52;b.spin.multiplyScalar(.64);
    if(++b.bounces>2){b.q.setFromAxisAngle(v(1,0,0),pi*.5);b.life=Math.min(.64,b.life)}
   }
   this.chips[k++]=b
  }
  this.chips.length=k;
  for(let j=this.effects.length-1;j>=0;j--)if((this.effects[j].life-=dt)<=0)this.effects.splice(j,1);
  if(this.mode===1&&this.shots>=3&&!this.status&&!this.charges.length&&!this.vault.loose){
   if(!this.lastShot)this.lastShot=this.time;
   if(this.time-this.lastShot>4)this.end(false,'Shot limit reached')
  }
  if(this.mode===2&&!this.status){
   this.clock=Math.max(0,60-this.time);
   if(this.time>=this.nextDrone){this.nextDrone+=3.65;this.drone(10+Math.floor(this.time/3))}
   if(this.clock<=0)this.end(true,'Skybridge secure')
  }
 }
});
