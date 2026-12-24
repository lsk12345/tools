'use strict';
const STEP=1/120, UP=V(0,1), AXES=[V(1),UP,V(0,0,1)];
const distanceOnLoop=(a,b)=>mod(a-b+LOOP/2,LOOP)-LOOP/2;
function body(mesh,pos,half,mass,kind){
  const [a,b,c]=half.toArray();
  return {mesh,kind,p:pos,h:half,q:new THREE.Quaternion(),v:V(),w:V(),im:1/mass,
    ii:V(3/(mass*(b*b+c*c)),3/(mass*(a*a+c*c)),3/(mass*(a*a+b*b))),axes:AXES.map(n=>n.clone()),
    fixed:false,ride:false,wet:false,heat:0,crashed:-20,fire:0}
}
function axes(b){for(let i=0;i<3;i++)b.axes[i].copy(AXES[i]).applyQuaternion(b.q)}
function inertia(b,t){
  return t.clone().applyQuaternion(b.q.clone().invert()).multiply(b.ii).applyQuaternion(b.q)
}
function kick(b,j,r){
  if(b.fixed)return;
  b.v.addScaledVector(j,b.im);
  b.w.add(inertia(b,r.clone().cross(j))).clampLength(0,5)
}
function rate(b,r){return b.w.clone().cross(r).add(b.v)}
function mobility(b,r,n){
  return b.im+n.dot(inertia(b,r.clone().cross(n)).cross(r))
}
function radius(b,n){
  return b.h.x*Math.abs(n.dot(b.axes[0]))+b.h.y*Math.abs(n.dot(b.axes[1]))+b.h.z*Math.abs(n.dot(b.axes[2]))
}
// The six face normals and nine edge pairs of the oriented boxes.
function separation(a,b,d){
  let best=1e6,N=null;
  function test(n){
    const proj=d.dot(n),overlap=radius(a,n)+radius(b,n)-Math.abs(proj);
    if(overlap<=0)return false;
    if(overlap<best){best=overlap;N=n.clone().multiplyScalar(proj<0?-1:1)}
    return true
  }
  for(let x of a.axes)if(!test(x))return;
  for(let x of b.axes)if(!test(x))return;
  for(let x of a.axes)for(let y of b.axes){
    const n=x.clone().cross(y);if(n.lengthSq()>.00001&&!test(n.normalize()))return
  }
  return [N,best]
}
function anchor(c,front){
  return V((c.h.x+.284)*(front?1:-1),1-c.h.y,0).applyQuaternion(c.q)
}
class Simulation{
  constructor(world,line){
    this.root=group('Dynamic objects');world.add(this.root);this.line=line;
    this.clouds=new THREE.InstancedMesh(unitGem,new THREE.MeshLambertMaterial({flatShading:true}),1200);
    this.glints=new THREE.InstancedMesh(cubeGeo,new THREE.MeshBasicMaterial(),1800);
    this.chips=new THREE.InstancedMesh(cubeGeo,new THREE.MeshLambertMaterial(),1100);
    this.flames=new THREE.InstancedMesh(unitGem,new THREE.MeshBasicMaterial(),670);
    this.fx=[this.clouds,this.glints,this.chips,this.flames];
    for(let m of this.fx){m.count=0;m.frustumCulled=false;world.add(m)}
    this.flash=new THREE.PointLight(0xff7820,0,43,1.5);world.add(this.flash);
    this.onSound=()=>{}
  }
  reset(start=0,speed=38,type=0,opposing=false,seed=111){
    this.root.clear();
    Object.assign(this,{rnd:randomStream(seed),time:0,stepCount:0,entities:[],cars:[],trains:[],joints:[],particles:[],spans:[],bents:[],
      missing:[],charges:[],switched:false,pointsTime:-5,shake:0,impact:null,spill:0,snaps:0,blasts:0,hits:0,broken:0,rig:null,
      blocks:[],rocks:[],opposing,opposingSpeed:speed,obstacle:null,throttle:speed,firstCrash:null,lastBoom:-5,headOn:false,film:false});
    this.flash.intensity=0;
    for(let part of this.line)part.m.visible=true;
    for(let x=-25;x<30;x+=10){
      const mesh=at(cached('span',span),x,0,0);this.root.add(mesh);
      this.spans.push({x,mesh,when:Infinity,fallen:false,load:0})
    }
    for(let x=-20;x<30;x+=10){
      const mesh=at(cached('bent',bent),x,-3.14,0);this.root.add(mesh);
      this.bents.push({x,mesh,when:Infinity,sign:this.rnd()>.5?1:-1})
    }
    this.train(type,start,speed,1);
    if(opposing)this.train(1-type,-start,speed,-1);
    this.lead=this.cars[0];this.bridge();this.sync()
  }
  train(type,start,speed,dir){
    const train={type,dir,cars:[],branch:false,stopped:false,crash:false};
    this.trains.push(train);
    for(let kind of consists[type]){
      const [L,H,M,wheel]=carSpecs[kind],last=train.cars.at(-1);
      if(last)start-=dir*(last.h.x+L/2+.568);
      let mesh=railcar(kind),c=body(mesh,V(),V(L/2,H/2,1.486),M,kind);
      Object.assign(c,{wheel,s:start,speed,dir,train,ride:true,wheels:[false,false],bogies:mesh.children.slice(2,4),load:kind==='flat',index:train.cars.length});
      this.guide(c);train.cars.push(c);this.root.add(mesh);this.cars.push(c);this.entities.push(c);
      if(last)this.joints.push({a:last,b:c,snapped:false,stress:0})
    }
  }
  guide(c){
    let {s,wheel,dir}=c,pts=[];
    // Each axle truck can take a different route while the chassis bridges the points.
    for(let j=0;j<2;j++){
      const t=s+wheel*(1-2*j)*dir;
      if(dir>0&&wrap(t)>=POINTS&&wrap(t)<-30&&!c.wheels[j]&&wrap(t)-POINTS<.72&&this.switched)c.wheels[j]=true;
      if(c.wheels[j])c.train.branch=true;
      pts.push(rail(t,c.wheels[j]))
    }
    let gap=pts[0].clone().sub(pts[1]),yaw=Math.atan2(-gap.z,gap.x);
    c.q.setFromAxisAngle(UP,yaw);axes(c);
    c.p.copy(pts[0]).lerp(pts[1],.5);c.p.y=c.h.y;
    c.v.copy(c.axes[0]).multiplyScalar(c.speed);
    for(let j=0;j<2;j++){
      const t=s+wheel*(1-2*j)*dir;
      c.bogies[j].rotation.y=railYaw(t,c.wheels[j])+(dir===-1?PI:0)-yaw;
      c.bogies[j].position.x=(.5-j)*gap.length()
    }
  }
  switch(){
    this.switched=!this.switched;this.pointsTime=this.time;
    for(let c of this.cars)if(c.ride&&c.dir===1&&Math.abs(wrap(c.s)-POINTS)<c.wheel+.6&&c.speed>7)this.derail(c,'split',1);
    this.onSound('switch')
  }
  plant(s,branch=false){
    s=wrap(s);
    if(Math.abs(s)<=30&&!branch)s=clamp(Math.round(s/10)*10,-20,20);
    if(this.charges.some(c=>Math.abs(c.s-s)<2&&c.branch===branch)||this.charges.length>=8)return false;
    let mesh=cached('charge',()=>{
      let p=new Parts();
      for(let z of [-.178,0,.178])p.cyl(red,0,0,z,.119,.681,'x',8);
      for(let x of [-.187,.187])p.box(iron,x,0,0,.102,.281,.63);
      p.box(signal,0,.164,0,.182,.102,.174);return p.build('Remote charge')
    });
    let point=rail(s,branch);point.y=Math.abs(s)<=30&&!branch?-.898:.127;point.z+=Math.abs(s)<=30?2.053:1.018;
    mesh.position.copy(point);this.root.add(mesh);this.charges.push({s,mesh,branch,point});return true
  }
  unplant(j){this.root.remove(this.charges[j].mesh);this.charges.splice(j,1)}
  detonate(){
    if(!this.charges.length)return false;
    for(let charge of this.charges){
      let {s,point,mesh,branch}=charge;this.root.remove(mesh);this.explode(point,1.06);
      if(Math.abs(s)<=30&&!branch){
        for(let bent of this.bents)bent.when=Math.min(bent.when,this.time+Math.abs(bent.x-s)*.024);
        for(let part of this.spans)part.when=Math.min(part.when,this.time+Math.max(0,Math.abs(part.x-s)-5)*.029);
      }else{
        
        const piece=this.line.find(p=>p.a<=s&&p.b>s&&p.branch===branch);
        if(piece){piece.m.visible=false;this.missing.push(piece)}
      }
      for(let c of this.cars){
        let d=c.p.distanceTo(point);
        if(d<c.h.x+7){
          this.derail(c,'blast',.93);c.v.multiplyScalar(.53);
          c.v.add(V((c.p.x-point.x)*.437,4+this.rnd()*6,(this.rnd()-.5)*14));
          c.w.z+=(c.p.x-point.x)*.122
        }
      }
    }
    this.charges=[];return true
  }
  loose(mesh,p,h,mass,kind,offset=V()){
    this.root.add(mesh);let b=body(mesh,p,h,mass,kind);b.offset=offset;
    this.entities.push(b);return b
  }
  blockade(){
    if(this.rig&&!this.rig.wet)return false;
    let b=this.loose(cached('dozer',dozer),V(CROSSING,2,0),V(3.22,2,2.197),126,'block',V(0,-2,0));
    b.fixed=true;b.q.setFromAxisAngle(UP,PI);axes(b);
    this.blocks.push(b);this.rig=b;this.onSound('switch');return true
  }
  rockslide(){
    if(this.rocks.length>=24)return false;
    for(let j=0;j<8;j++){
      let r=1.459+this.rnd()*1.42;
      let mesh=cached('rock'+j%3,()=>new Parts().gem([0x9d4630,0xbc673e,0x734133][j%3],0,0,0,1.152,1.127,1.213,j).build('Boulder',matte));
      mesh.scale.setScalar(r);
      let b=this.loose(mesh,V(PORTAL-4-j*3.048,9+this.rnd()*8,(-1)**j*(5+this.rnd()*2)),V(r,r,r),8*r**3,'rock');
      b.v.set(-1,-6,-b.p.z*.749);b.w.set(this.rnd(),this.rnd(),this.rnd());this.rocks.push(b)
    }
    this.onSound('rock');return true
  }
  bridge(){
    for(let bt of this.bents){
      let t=clamp(this.time-bt.when,0,2.43);
      if(t<=0)continue;
      let f=Math.min(1.513,t*t*.607),[upper,lower]=bt.mesh.children;
      upper.rotation.z=f*bt.sign;lower.rotation.z=-f*bt.sign;
      upper.position.y=23.14*(Math.cos(f)-1);lower.position.y=11.57*(Math.cos(f)-1)-11.57;
      lower.position.x=Math.sin(f)*11.57*bt.sign
    }
    for(let deck of this.spans){
      deck.load=0;
      for(let c of this.cars)if(c.ride&&Math.abs(c.p.z)<2.5){
        for(let s of [-1,1])if(Math.abs(c.p.x+s*c.wheel-deck.x)<5)deck.load+=.5/c.im
      }
      if(!deck.fallen&&deck.when<=this.time){
        let b=this.loose(deck.mesh,V(deck.x,-1.51,0),V(4.99,1.51,1.9),31,'girder',V(0,1.51,0));
        b.v.set((this.rnd()-.5)*4,-1.8-deck.load*.027,(this.rnd()-.5)*7);b.w.set(this.rnd()-.45,.376*(this.rnd()-.5),-Math.sign(deck.x)*(.399+this.rnd()*.703));
        deck.fallen=true;this.broken++;
        this.spray(b.p,17,2,0xc26636,9);this.spray(b.p,15,1,signal,14)
      }
    }
  }
  derail(c,why,strength=1){
    if(!c.ride)return;
    c.ride=false;c.train.crash=true;c.crashed=this.time;
    this.firstCrash??={t:this.time,p:c.p.clone(),c,why};
    this.impact=c.p.clone();this.shake=Math.max(this.shake,.185*strength);
    let side=this.rnd()>.5?1:-1,drop=why==='drop';
    c.v.z+=side*(drop?1.5:5.6)*strength;
    c.v.y+=drop?-2:(2+this.rnd()*3.93)*strength;
    c.w.set((this.rnd()-.5)*2.626,side*(drop?.218:.755),drop?-.77*c.dir:(this.rnd()-.44)*1.788).multiplyScalar(strength);
    if(why==='split'){c.v.multiplyScalar(.69);c.w.y*=2.4}
    if(c.kind==='tanker')c.fire=this.time+.66+this.rnd()*.79;
    if(c.load){
      c.load=false;
      for(let i=0;i<2;i++){
        let mesh=c.mesh.children[4],d=V(0,mesh.position.y-c.h.y,0).applyQuaternion(c.q);
        let b=this.loose(mesh,c.p.clone().add(d),V(6,1.131,1.302),19,'load');
        b.q.copy(c.q);axes(b);b.v.copy(c.v).add(V(this.rnd()*5-3,2+i*3,(1-2*i)*(4+this.rnd()*6)));
        b.w.copy(c.w).add(V(this.rnd(),-.7+this.rnd(),this.rnd()));this.spill++
      }
      c.p.y-=c.h.y-.71;c.h.y=.71
    }
    this.spray(c.p,29,1,signal,18);this.onSound('crash')
  }
  snap(j){
    if(j.snapped)return;
    j.snapped=true;this.snaps++;
    this.spray(j.a.p.clone().add(anchor(j.a,false)),21,1,0xffdd61,14);this.onSound('snap')
  }
  couple(j){
    if(j.snapped)return;
    const {a,b}=j;
    if(a.ride&&b.ride){
      let dx=(a.s-b.s)*a.dir-a.h.x-b.h.x-.568,dv=a.speed-b.speed;
      let force=clamp(dx*16500+dv*1120,-16000,16000);
      // Steady drawbar pull balances rolling and aerodynamic drag on the trailing cars.
      let trailing=0;
      for(let i=b.index;i<b.train.cars.length;i++){let car=b.train.cars[i];if(!car.ride)break;trailing+=1/car.im}
      const draw=trailing*(.039+.000145*b.speed*b.speed)*Math.min(1,b.speed);
      j.stress=Math.abs(force+draw)/8200;
      if(force>8200){this.snap(j);return}
      a.speed-=force*a.im*STEP;b.speed+=force*b.im*STEP;
      return
    }
    const ra=anchor(a,false),rb=anchor(b,true),d=b.p.clone().add(rb).sub(a.p).sub(ra),length=d.length();
    d.normalize();
    const dv=rate(b,rb).sub(rate(a,ra)).dot(d);
    const f=length*8800+dv*478;
    j.stress=Math.abs(f)/8700;
    const frontHit=!a.ride&&b.ride&&a.p.clone().sub(b.p).dot(b.axes[0])<a.h.x+b.h.x+.282;
    if(frontHit||(length>.493&&Math.abs(f)>3300)){
      const follower=b.ride?b:a.ride?a:null;
      if(follower&&(!a.ride&&a.v.dot(b.axes[0])<b.speed-1||length>.824||frontHit)){
        this.derail(follower,'joint',.75);
        if(frontHit){b.v.multiplyScalar(.782);b.w.y*=1.842}
      }
    }
    if(length>1.48||f>8700){this.snap(j);return}
    let impulse=d.multiplyScalar(clamp(f,-8200,8700)*STEP);
    if(!a.ride)kick(a,impulse,ra);else a.speed+=impulse.dot(a.axes[0])*a.im;
    if(!b.ride)kick(b,impulse.negate(),rb);else b.speed-=impulse.dot(b.axes[0])*b.im
  }
  advance(c){
    let target=c.dir<0?this.opposingSpeed:this.throttle;
    if(c.train.branch)target=Math.min(target,Math.sqrt(Math.max(0,2*13*(-62-c.train.cars[0].s))));
    if(c.train.crash)target=0;
    const brake=c.train.branch?14:target===0?12:7;
    let accel=clamp((target-c.speed)*2.34,-brake,7.6);
    if(!c.train.crash&&!c.train.branch){
      // Tractive effort enters through the powered axles. Each service brake acts locally.
      if(accel>0)accel*=c.kind==='diesel'?2.55:c.kind==='express'?5.12:.026;
      if(accel<0)accel*=1-c.index*.024
    }
    c.speed=Math.max(0,c.speed+accel*STEP);
    c.s+=c.dir*c.speed*STEP;this.guide(c);
    let s=wrap(c.s),k=Math.abs(Math.sin(railYaw(s+1,c.wheels[0])-railYaw(s-1,c.wheels[0])))/2;
    c.g=c.speed*c.speed*k/9.81;
    if(c.g>(c.wheels[0]?2.82:2.18)||c.wheels[0]!==c.wheels[1]&&s>POINTS+c.wheel&&c.speed>5){
      this.derail(c,'split');return
    }
    if(c.wheels[0]&&s>-48){this.derail(c,'buffer');c.v.x*=-.233;return}
    for(let j=0;j<2;j++){
      let t=wrap(s+c.dir*c.wheel*(1-2*j));
      if(Math.abs(t)<30&&!c.wheels[j]&&this.spans[Math.floor((t+30)/10)].fallen){
        this.derail(c,'drop');return
      }
      if(this.missing.some(g=>g.branch===c.wheels[j]&&t>=g.a&&t<g.b)){
        this.derail(c,'rail');return
      }
    }
  }
  contact(a,b){
    if(a.ride&&b.ride&&a.train===b.train||a.fixed&&b.fixed)return;
    let d=b.p.clone().sub(a.p),max=a.h.length()+b.h.length();
    if(d.lengthSq()>max*max)return;
    const result=separation(a,b,d);if(!result)return;
    let [n,depth]=result,rel=a.v.clone().sub(b.v).dot(n);
    if(a.ride||b.ride){
      if(rel<.98&&depth<.117)return;
      let head=a.ride&&b.ride&&a.dir!==b.dir;
      if(head)this.headOn=true;
      for(let [c,o] of [[a,b],[b,a]])if(c.ride){
        if(o.kind==='block'||o.kind==='rock'){this.hits++;this.obstacle=o.kind}
        this.derail(c,head?'head-on':o.kind,head?1.486:1);
        if(head){c.v.y+=2.111;c.w.z+=c.dir*.682}
      }
      if(head)this.explode(a.p.clone().lerp(b.p,.5),.85);
    }
    a.fixed=b.fixed=false;
    const sum=a.im+b.im,correction=Math.min(.57,Math.max(0,depth-.013)*.613);
    a.p.addScaledVector(n,-correction*a.im/sum);b.p.addScaledVector(n,correction*b.im/sum);
    const point=a.p.clone().addScaledVector(n,radius(a,n)).lerp(b.p.clone().addScaledVector(n,-radius(b,n)),.5);
    const ra=point.clone().sub(a.p),rb=point.clone().sub(b.p);
    const vel=rate(a,ra).sub(rate(b,rb)),closing=vel.dot(n);
    if(closing<=0)return;
    let normal=closing*1.116/(mobility(a,ra,n)+mobility(b,rb,n));
    let tangent=vel.addScaledVector(n,-closing),slip=tangent.length();tangent.normalize();
    let impulse=n.clone().multiplyScalar(normal).addScaledVector(tangent,Math.min(normal*.42,slip/(mobility(a,ra,tangent)+mobility(b,rb,tangent))));
    kick(b,impulse,rb);kick(a,impulse.negate(),ra);
    if(closing>6){
      this.spray(point,Math.min(37,Math.ceil(closing)),1,0xffac22,closing*.461);
      this.shake=Math.max(this.shake,Math.min(.554,closing*.008));
      if(closing>14)this.onSound('crash')
    }
  }
  free(b){
    if(b.fixed)return;
    if(b.train)b.v.y=Math.min(b.v.y,15);
    const water=canyon(b.p.z)&&Math.abs(b.p.x)<30&&b.p.y<riverLevel+b.h.y;
    if(water&&!b.wet){
      b.wet=true;this.spray(b.p,54,2,0x70efe4,16);this.spray(b.p,24,0,0xbef5ee,12);this.onSound('splash')
    }
    b.v.y-=9.81*STEP;
    if(water){
      b.v.multiplyScalar(.974);b.w.multiplyScalar(.976);
      b.v.y+=STEP*clamp((riverLevel-b.p.y)*5,0,21)
    }
    b.p.addScaledVector(b.v,STEP);
    let rot=b.w.length();
    if(rot>.0001)b.q.premultiply(new THREE.Quaternion().setFromAxisAngle(b.w.clone().normalize(),rot*STEP)).normalize();
    axes(b);b.w.multiplyScalar(.9986);
    const bottom=b.p.y-radius(b,UP);
    if(bottom>0)return;
    let deepest=0;
    const h=b.h;
    for(let i=0;i<8;i++){
      let r=V(i&1?h.x:-h.x,i&2?h.y:-h.y,i&4?h.z:-h.z).applyQuaternion(b.q),pt=b.p.clone().add(r);
      const supported=Math.abs(pt.x)<30&&Math.abs(pt.z)<2.11&&!this.spans[Math.floor((pt.x+30)/10)].fallen;
      const floor=supported&&b.p.y>-.41?0:ground(pt.x,pt.z);
      if(floor===riverLevel||pt.y>=floor)continue;
      if(b.p.y<-3&&canyon(b.p.z)&&Math.abs(b.p.x)<30){
        let sign=Math.sign(pt.x);
        if(sign*b.v.x>0){b.v.x*=-.18;b.p.x-=sign*.062}
        continue
      }
      let pen=floor-pt.y;deepest=Math.max(deepest,pen);
      let vel=rate(b,r);
      if(vel.y>=0)continue;
      let mag=-vel.y*(vel.y<-3?1.2:1.015)/mobility(b,r,UP);
      let dir=vel.clone().setY(0),slip=dir.length();dir.normalize();
      kick(b,V(0,mag,0).addScaledVector(dir,-Math.min(.616*mag,slip/mobility(b,r,dir))),r);
      if(vel.y<-6&&this.particles.length<1550)this.spray(pt,6,2,0xc16339,7)
    }
    if(deepest>0){
      b.p.y+=Math.min(.618,deepest*.648);b.w.multiplyScalar(.975);
      if(b.v.lengthSq()<.016&&b.w.lengthSq()<.005){b.v.setScalar(0);b.w.setScalar(0)}
      else if(b.v.lengthSq()>95&&this.stepCount%5===0)this.spray(V(b.p.x,-.149,b.p.z),2,1,0xffaf3d,7)
    }
  }
  spray(p,count,style,color,force){
    let r=this.rnd;
    for(let j=0;j<count&&this.particles.length<2600;j++){
      let v=V(r()-.5,r()*.886,r()-.5).normalize().multiplyScalar(force*(.18+r()*.831));
      const size=style===0?.397+r()*.883:style===1?.032+r()*.079:.088+r()*.23;
      this.particles.push({p:p.clone(),v,t:0,style,color,size,life:.295+r()*(style===1?.64:1.49),spin:r()*7})
    }
  }
  explode(p,power){
    let r=this.rnd;
    this.shake=.69;this.blasts++;this.onSound('boom');this.lastBoom=this.time;
    this.flash.position.copy(p);this.flash.intensity=1543*power;
    this.spray(p,104,1,0xffcc36,37*power);this.spray(p,52,2,0x592f23,26*power);
    for(let j=0;j<67;j++){
      let v=V(r()-.5,r()*.848-.181,r()-.5).normalize().multiplyScalar((3+r()*16)*power);
      this.particles.push({p:p.clone(),v,t:0,style:3,size:(.901+r()*2.331)*power,life:.826+r()*1.607,spin:r()*6})
    }
  }
  ignite(c){
    c.fire=-1;this.explode(c.p,1.46);c.v.y+=6.741;
    for(let b of this.entities){
      if(b===c)continue;
      const d=b.p.clone().sub(c.p),dist=d.length();
      if(dist>32)continue;
      if(b.ride&&dist<21)this.derail(b,'shock');
      if(!b.ride)b.v.addScaledVector(d.normalize(),(32-dist)*.594);
      if(b.kind==='tanker'&&b.fire===0)b.fire=this.time+.528
    }
  }
  tick(){
    this.time=++this.stepCount*STEP;
    if(this.stepCount%13===0)for(let c of this.cars){
      if(c.ride&&c.kind==='diesel'){
        let point=c.p.clone().addScaledVector(c.axes[0],.99);point.y=4.994;
        this.particles.push({p:point,v:V(0,2.86,.36),t:0,style:0,color:0x707681,size:.234,life:.847,spin:this.rnd()*6})
      }
      if(c.ride&&c.speed>5&&(c.g>1.28||this.throttle===0))this.spray(V(c.p.x,.125,c.p.z+1.1),4,1,signal,5)
    }
    this.shake*=.964;this.flash.intensity*=.937;
    this.bridge();
    for(let j of this.joints)this.couple(j);
    for(let c of this.cars){
      if(c.ride)this.advance(c);
      if(c.fire>0&&this.time>=c.fire)this.ignite(c);
      if(c.fire===-1&&!c.wet&&this.stepCount%14===0)this.spray(c.p,2,0,0x4a4142,6)
    }
    for(let b of this.entities)if(!b.ride)this.free(b);
    for(let j=0;j<this.entities.length;j++)for(let i=0;i<j;i++)this.contact(this.entities[i],this.entities[j]);
    for(let i=this.particles.length-1;i>=0;i--){
      let f=this.particles[i];f.t+=STEP;
      if(f.t>f.life){this.particles[i]=this.particles.at(-1);this.particles.pop();continue}
      f.p.addScaledVector(f.v,STEP);
      if(f.style===3){f.v.multiplyScalar(.981);f.v.y+=.149}
      else f.v.y-=STEP*(f.style===0?3:13)
    }
  }
  sync(){
    for(let b of this.entities){
      b.mesh.position.copy(b.offset||V(0,-b.h.y,0)).applyQuaternion(b.q).add(b.p);b.mesh.quaternion.copy(b.q)
    }
    const obj=new THREE.Object3D(),C=new THREE.Color();
    for(let m of this.fx)m.count=0;
    for(let f of this.particles){
      let u=f.t/f.life,size=f.size*(1-u**3),style=f.style;
      let m=this.fx[style===3?(u<.46?3:0):style];
      if(m.count>=m.instanceMatrix.count)continue;
      obj.position.copy(f.p);
      obj.rotation.set(f.spin+f.t*3,f.spin+f.t*2,f.spin-f.t*4);
      if(style===3){
        size*=.21+Math.sin(Math.min(1,u*2.4)*PI/2);
        obj.scale.setScalar(size*(u<.46?.948:.887));
        C.setHex(u<.158?0xfffee6:u<.295?0xffd43c:u<.46?0xff6211:u<.548?0x8a4930:0x49444a);
        C.multiplyScalar(.84+.159*Math.sin(f.spin))
      }else{
        C.setHex(f.color);
        obj.scale.set(size,size,size*(style===1?6.7:style===2?3:1));
        if(style===1)obj.quaternion.setFromUnitVectors(AXES[2],f.v.clone().normalize())
      }
      obj.updateMatrix();m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,C)
    }
    for(let m of this.fx){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
}
