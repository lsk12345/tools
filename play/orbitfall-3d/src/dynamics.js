'use strict';
(()=>{
const {V,Q,PI,turn,sin,cos,sqrt,max,min,abs,step,R,randomStream}=Orbit;
const Z=new V(0,0,1),X=new V(1,0,0),Y=new V(0,1,0);
const dt=1/120,earth=6371000,r0=earth+390000,mu=3.986004418e14;
const mean=sqrt(mu/(r0*r0*r0)),orbital=mean*r0,spin=.058;
const q0=(r)=>new Q().setFromEuler(new THREE.Euler(...r));
const spec={
 ring:['Habitat',3.69,3.61,4.03,2.4,101],spoke:['Rotor strut',1.52,1.55,8.9,1.5],
 hub:['Docking hub',6.74,6.72,6.37,8,101],lab:['Orbital lab',4.61,4.67,9.71,4.5,98],
 wing:['Solar wing',11.02,4.61,.36,.37],truss:['Service truss',1.7,1.7,8.4,1.4],
 pod:['Cryo tank',3.01,3.01,6.27,1.6,340],collar:['Docking collar',3.52,3.52,4.27,1.93,101],
 cupola:['Cupola',4.12,4.12,2.68,1.6,96],relay:['Relay dish',2.57,2.57,8.39,.89],
 fin:['Radiator',2.94,7.8,.45,.54],shuttle:['Cargo shuttle',8.74,3.55,12.41,5.41,97],
 corvette:['Patrol frigate',8.53,3.41,17.2,7.2,92],turret:['Picket turret',3.61,3.21,6.27,1.14],
 tug:['Repair tug',3.64,1.97,3.57,.99,99],capsule:['Lifeboat',4.34,4.34,3.97,1.56,98],
 satellite:['Relay satellite',11,2.13,2.93,.8],rock:['Iron asteroid',9,7.7,8.25,4.3]
};
// Exact central gravity relative to a circular, rotating reference orbit.
// Coordinates are metres. +X is prograde, +Y radial, +Z cross-track.
function drift(a,h){
  const {p,v}=a,x=p.x,y=p.y+r0,z=p.z,inv=mu/(x*x+y*y+z*z)**1.5,delta=mean*mean-inv;
  const ax=delta*x-2*mean*v.y,ay=delta*y+2*mean*v.x;
  v.x+=ax*h;v.y+=ay*h;v.z-=inv*z*h;p.addScaledVector(v,h);
}
function perigee(a){
  const r=a.p.clone().addScaledVector(Y,r0);
  const speed=a.v.clone().add(new V(mean*r.y,-mean*r.x,0));
  const h=r.clone().cross(speed);
  const e=speed.cross(h).divideScalar(mu).sub(r.normalize()).length();
  return (h.lengthSq()/mu/(1+e)-earth)/1000;
}
function axes(b){
  b.x.copy(X).applyQuaternion(b.q);b.y.copy(Y).applyQuaternion(b.q);b.z.copy(Z).applyQuaternion(b.q);
}
// Segment against expanded oriented box. Embedded fragments may exit their source freely.
function sweep(p,d,b,r){
  const u=p.x-b.p.x,v=p.y-b.p.y,w=p.z-b.p.z;
  const reach=b.bound+r+abs(d.x)+abs(d.y)+abs(d.z);
  if(abs(u)>reach||abs(v)>reach||abs(w)>reach)return 2;
  let low=0,high=1;
  for(let i=0;i<3;i++){
    const a=i===0?b.x:i===1?b.y:b.z;
    const half=b.half[i]+r,dist=a.x*u+a.y*v+a.z*w,den=d.dot(a);
    if(abs(den)<1e-8){if(abs(dist)>half)return 2;continue}
    const t=-dist/den,span=half/abs(den);
    low=max(low,t-span);high=min(high,t+span);
    if(low>high)return 2;
  }
  return low;
}
class System{
  constructor(sound=()=>{}){this.sound=sound;this.reset(0)}
  reset(mode=this.mode,seed=731){
    this.rng=randomStream(seed);this.mode=mode;this.time=0;this.tick=0;
    this.bodies=[];this.chips=[];this.fx=[];this.trails=[];this.blasts=[];this.mines=[];
    this.shots=0;this.hits=0;this.burns=0;this.wave=0;this.nextWave=1;
    this.event=null;this.over='';this.shake=0;this.cool=0;this.spawned=0;this.counter=0;
    this.build();this.count=this.bodies.length;
  }
  make(id,key,p,r=[0,0,0],parent='',scale=1,rotor=false){
    const [label,w,h,d,m,pressure=0]=spec[key];
    const half=[w,h,d].map(v=>v*scale*.5);
    const b={id,key,label,parent,p:new V(...p),q:q0(r),v:new V(),w:new V(),half,bound:Math.hypot(...half),
      mass:m*scale**3,pressure,full:pressure,scale,rotor,joint:1,attached:key!=='rock',gone:false,
      x:new V(),y:new V(),z:new V(),life:0,scar:0};
    axes(b);this.bodies.push(b);return b;
  }
  build(){
    const make=(...args)=>this.make(...args),h=PI/2;
    make('axis','hub',[0,0,3.5]);
    make('nose','lab',[0,0,10.88],[0,0,0],'axis',.89);
    make('bridge','cupola',[0,0,16.04],[0,0,0],'nose',.88);
    make('neck','collar',[0,0,-.88],[0,0,0],'base',1.14);
    make('base','hub',[0,0,-6],[0,0,.266]);
    make('tail','lab',[0,0,-13.55],[0,0,0],'base');
    for(let j=0;j<24;j++){
      const a=j*step;
      make('h'+j,'ring',[-R*sin(a),R*cos(a),3.5],[0,0,a],'',1,true);
      if(j%4===0)make('s'+j,'spoke',[-7.99*sin(a),7.99*cos(a),3.5],[-h,0,a],'axis',1,true);
    }
    // Align the spoke's local Z with the corresponding radial bearing.
    for(const b of this.bodies)if(b.key==='spoke'){
      b.q.setFromAxisAngle(Z,Number(b.id.slice(1))*step).multiply(q0([-h,0,0]));axes(b);
    }
    for(let s of [-1,1]){
      let last='base';
      for(let i=0;i<4;i++){
        const id='x'+s+'_'+i;
        make(id,'truss',[s*(7.55+i*8.4),0,-6],[0,h,0],last);last=id;
      }
      make('cap'+s,'collar',[s*38.44,0,-6],[0,h*s,0],last,.9);
      for(let j=0;j<2;j++){
        const x=s*(21.93+11.21*j);
        for(let t of [-1,1]){
          let parent='x'+s+'_'+(j+1);
          for(let k=0;k<3;k++){
            const id='p'+[s,t,j,k].join('_');
            make(id,'wing',[x,t*(3.41+4.84*k),-6-t*.38*k],[-.079,0,0],parent);
            parent=id;
          }
        }
      }
      make('mast'+s,'truss',[0,s*7.58,-6],[-h*s,0,0],'base');
      make('tower'+s,'lab',[0,s*13.97,-6],[-h*s,0,0],'mast'+s,.69);
      make('top'+s,'relay',[0,s*19.21,-6],[-1.18*s,0,s*.4],'tower'+s,.81);
      for(let t of [-1,1]){
        make('f'+s+t,'fin',[s*3.03,10*t,-7.1],[0,-.42*s,0],'mast'+t,.89);
        const pod=make('c'+s+t,'pod',[s*11.09,t*2.69,-4.37],[-h*t,0,0],'x'+s+'_0',.99);
        if(this.mode===1&&t===1){pod.target=true;pod.label='Reactor '+(s<0?'A':'B');pod.low=390}
      }
      make('pier'+s,'collar',[s*19.2,0,-3.86],undefined,'x'+s+'_1');
      make('lock'+s,'truss',[s*19.2,0,1.95],undefined,'pier'+s);
      make('bay'+s,'collar',[s*19.2,0,7.32],[0,0,.34],'lock'+s,.86);
      make('drone'+s,'tug',[s*24.6,.05,-4.03],[.12,s*.27,0],'x'+s+'_2',.75);
      make('dock'+s,'pod',[s*32.7,0,-4.35],[0,h,0],'x'+s+'_3',.83);
    }
    make('freight','shuttle',[-20.8,-.48,13.91],[.16,-.25,-.21],'bay-1',.91);
    make('patrol','corvette',[21.21,.27,14.86],[-.12,.29,.19],'bay1',.91);
    make('def','turret',[0,3.32,4.41],[0,0,0],'axis',.64);
    make('eva','capsule',[0,-4.29,-3.54],[.06,0,0],'mast-1',.73);
  }
  entry(id){return this.bodies.find(b=>b.id===id)}
  get integrity(){return Math.round(this.bodies.filter(b=>b.attached).length/this.count*100)}
  get losses(){return this.bodies.filter(b=>b.key==='ring'&&!b.attached).length}
  note(text,warm=true){this.event={text,warm,end:this.time+2.05}}
  range(d=1){return (this.rng()-.5)*2*d}
  random(){return new V(this.range(),this.range(),this.range()).normalize()}
  effect(p,v,type,size,life,extra=0){
    if(this.fx.length>2100)return;
    this.fx.push({p:p.clone(),v:v.clone(),type,size,life,age:0,extra,angle:this.rng()*turn});
  }
  trace(a,b,tone,width,dur){
    this.trails.push({a:a.clone(),b:b.clone(),tone,width,dur,life:dur});
  }
  blast(p,power=1,ice=false){
    this.blasts.push({p:p.clone(),power,ice,age:0});
    this.shake=max(this.shake,.19*power);
    this.effect(p,new V(),ice?'pulse':'wave',power*11,.75);
    this.effect(p,new V(),ice?'white':'core',power*10,.21);
    for(let i=0;i<24*power;i++){
      const d=this.random(),k=this.rng();
      this.effect(p.clone().addScaledVector(d,k*power),d.multiplyScalar((2+this.rng()*7)*power),
          ice?'steam':'flame',power*(1.5+3.7*this.rng()),.34+this.rng()*.79);
    }
    for(let i=0;i<50*power;i++){
      this.effect(p,this.random().multiplyScalar(11+this.rng()*48),ice?'fleck':'spark',.06+this.rng()*.08,.33+this.rng()*.78);
    }
    this.sound(ice?'thud':'boom',power);
  }
  fragments(b,p,num,speed,direction=null){
    const glass=b.key==='wing',ore=b.key==='rock';
    for(let i=0;i<num;i++){
      if(this.chips.length>=1100)break;
      const d=this.random(),r=(.05+this.rng()**3*(ore?.45:glass?.39:.26))*min(1,b.scale*2);
      let origin=p.clone().addScaledVector(d,.13+this.rng()*.58);
      if(glass)origin=b.p.clone().addScaledVector(b.x,this.range(5.36)).addScaledVector(b.y,this.range(2.22));
      const v=d.multiplyScalar(speed*(.14+this.rng()**3));
      if(direction)v.addScaledVector(direction,speed*this.rng()*.45);
      v.add(b.v);
      if(b.rotor&&b.attached)v.add(new V(-spin*b.p.y,spin*b.p.x,0));
      this.chips.push({p:origin,v,r,source:b.id,age:0,ttl:2.3+5*this.rng(),e:this.rng()*turn,w:this.range(13),
        hot:this.rng()>.62,ore,glass,color:this.rng(),live:i%4===0&&speed>23&&!b.incoming&&!b.target});
      this.spawned++;
    }
  }
  release(b,force,point,vent=true){
    if(!b.attached||b.gone)return;
    b.attached=false;b.joint=0;b.life=0;
    if(b.rotor)b.v.set(-spin*b.p.y,spin*b.p.x,0);
    b.v.addScaledVector(force,1/b.mass);
    b.w.add(point.clone().sub(b.p).cross(force).multiplyScalar(.9/(b.mass*(b.bound*b.bound*.22+.5))));
    if(vent&&b.pressure>0&&!b.target){
      const loc=point.clone().sub(b.p).applyQuaternion(b.q.clone().invert());
      if(loc.length()<.24)loc.copy(this.random());
      loc.clamp(new V(...b.half).negate(),new V(...b.half));
      b.hole=loc;
      b.nozzle=loc.clone().normalize().multiplyScalar(.64).add(new V(.69,-.41,.09)).normalize();
      if(abs(b.nozzle.dot(loc.clone().normalize()))>.94)b.nozzle.add(new V(0,.83,-.5)).normalize();
      b.w.add(this.random().multiplyScalar(.67));
      this.note('Pressure loss  /  '+b.label);this.sound('hiss');
    }
    if(b.w.length()>3)b.w.setLength(3);
    for(const c of this.bodies){
      if(c.parent===b.id&&c.attached&&!c.target){
        this.release(c,c.p.clone().sub(b.p).normalize().add(this.random()).multiplyScalar(1.69),c.p,false);
        c.w.add(this.random().multiplyScalar(.39));
      }
    }
  }
  rupture(b,point,direction,energy){
    if(b.gone)return;
    const solar=b.key==='wing',tank=b.key==='pod',rock=b.key==='rock';
    if(b.attached)this.release(b,direction.clone().multiplyScalar(1.8),point,false);
    b.gone=true;b.pressure=0;
    this.fragments(b,solar?point:b.p,solar?32:rock?56:tank?78:39,solar?29:tank?77:42,direction);
    this.blast(solar?point:b.p,solar?.48:rock?1.07:tank?1.68:.86,solar||rock);
    if(tank){
      this.note('Cryo rupture  /  Debris surge');
      for(const c of this.bodies){
        const d=c.p.distanceTo(b.p);
        if(!c.gone&&d<7.9&&c!==b&&!c.target&&c.key!=='rock')this.hit(c,c.p,c.p.clone().sub(b.p).normalize(),(8-d)*.18,'shock');
      }
    }else if(rock&&b.incoming){this.hits++;this.note('Intercept  /  '+this.hits+' cleared',false)}
    else if(solar)this.sound('crack');
  }
  hit(b,point,dir,energy,cause='shot'){
    if(!b||b.gone||b.burning)return;
    if(b.target){
      if(cause!=='shot'&&cause!=='mine')return;
      if(b.attached)this.release(b,new V(),point,false);
      if(b.attempt)b.v.copy(b.attempt);
      b.v.addScaledVector(dir,energy*24).addScaledVector(X,-energy*57);
      b.w.add(this.random());b.low=perigee(b);
      this.blast(point,.73);this.fragments(b,point,22,39);
      if(b.low<=100){b.burning=1.54;this.note('Reentry confirmed  /  Time skip',false)}
      else{
        b.attempt=b.v.clone();b.v.multiplyScalar(.025);
        this.note('Perigee  /  '+Math.round(b.low)+' km  /  Fire again');
      }
      return;
    }
    if(b.key==='rock'){this.rupture(b,point,dir,energy);return}
    const heavy=['hub','lab','corvette','shuttle'].includes(b.key);
    const fragility=b.key==='wing'?5:b.key==='pod'?1.95:heavy?.49:1.06;
    const damage=energy*fragility;
    if(b.attached){
      b.joint-=damage;
      if(b.joint>0){
        if(cause==='shot'||cause==='mine'){this.fragments(b,point,8,34);this.blast(point,.35,true)}
        return;
      }
      if(['wing','pod'].includes(b.key)){this.rupture(b,point,dir,energy);return}
      this.release(b,dir.clone().multiplyScalar(min(energy,3)*6.5),point,cause!=='mass'||energy>1.55);
      this.fragments(b,point,32,65,dir);this.blast(point,energy>2?1.03:.76);
      if(!b.pressure)this.note('Joint severed  /  '+b.label);
      this.sound('stress');
    }else{
      b.scar+=damage;
      if(b.scar>.92||b.key==='wing'||b.key==='pod')this.rupture(b,point,dir,energy);
      else b.v.addScaledVector(dir,energy*4/b.mass);
    }
  }
  asteroid(p,v,scale,hostile){
    const b=this.make('rock'+this.counter++,'rock',p.toArray(),[this.range(2),this.range(2),this.range(2)],'',scale);
    b.v.copy(v);b.w.copy(this.random()).multiplyScalar(.56);b.incoming=hostile;
    return b;
  }
  fire(tool,origin,dir,target,point,force=false){
    if(this.over||(!force&&this.cool>0))return false;
    this.shots++;this.cool=[.27,.43,.47,1.03][tool];this.shake=.056;
    const end=point||origin.clone().addScaledVector(dir,155);
    const muzzle=origin.clone().addScaledVector(dir,1.9).add(new V(2.07,-1.66,0));
    if(tool===3){
      this.sound('boom',.52);
      for(let j=0;j<5;j++){
        const offset=j===0?new V():new V((j%2?1:-1)*(3+this.rng()*4),(j<3?1:-1)*(2+this.rng()*5),this.range(3));
        const aim=end.clone().add(offset),from=origin.clone().lerp(aim,.32).addScaledVector(offset,1.5);
        this.asteroid(from,aim.clone().sub(from).divideScalar(.67+.124*j),j?.38+this.rng()*.25:.81,false);
      }
      return true;
    }
    if(tool===2){
      this.trace(muzzle,end,0xffac61,.16,.15);
      if(target){
        const inv=target.q.clone().invert();
        const loc=end.clone().sub(target.p).applyQuaternion(inv);
        this.mines.push({host:target,loc,p:end.clone(),q:new Q(),age:0,dir:dir.clone().applyQuaternion(inv)});
        this.note('Mine latched  /  Torque rising',false);this.sound('stress');
      }
      return true;
    }
    const rail=tool===1;
    this.sound(rail?'rail':'thud');
    if(rail){
      this.trace(muzzle,end,0x69eaff,.26,.29);
      this.trace(muzzle,end,0xffffff,.072,.23);
      if(target){
        const leap=dir.clone().multiplyScalar(53);
        const cuts=this.bodies.map(b=>[b,b===target||b.gone?2:sweep(end,leap,b,.058)]).filter(x=>x[1]<=1).sort((a,b)=>a[1]-b[1]);
        this.hit(target,end,dir,2.52);
        if(target.incoming||target.target)return true;
        let k=0,last=end;
        for(const [b,t] of cuts.slice(0,3)){
          last=end.clone().addScaledVector(leap,t);this.hit(b,last,dir,1.77-.35*k++);
        }
        this.trace(end,last.clone().addScaledVector(dir,9),0x86dfff,.131,.24);
      }
    }else{
      if(target)this.hit(target,end,dir,1.28);
      for(let i=0;i<11;i++){
        const dest=end.clone().addScaledVector(this.random(),this.rng()*5.6);
        const d=dest.clone().sub(origin).multiplyScalar(1.13);
        let first=1,obj=null;
        for(const b of this.bodies){
          if(b.gone||b===target||!b.attached)continue;
          const u=sweep(origin,d,b,.04);
          if(u<first){first=u;obj=b}
        }
        const at=origin.clone().addScaledVector(d,first);
        this.trace(muzzle.clone().addScaledVector(this.random(),.39),at,0xffbd6a,.048,.09+this.rng()*.12);
        if(obj&&at.distanceTo(end)<7)this.hit(obj,at,dir,.57);
      }
      if(target&&!target.gone)this.fragments(target,end,18,74,dir);
    }
    return true;
  }
  waveStep(){
    const threats=this.bodies.filter(b=>b.incoming&&!b.gone);
    if(this.losses>=3){this.over='Habitat ring breached';return}
    if(threats.length===0){
      if(this.wave===3){this.over='Orbit secured';return}
      if(this.time>=this.nextWave){
        this.wave++;this.sound('radio');this.note('Asteroid storm  /  Wave 0'+this.wave);
        const duration=11-this.wave*1.54;
        for(let i=0;i<this.wave+2;i++){
          const eta=duration+i*.83,angle=turn*i/(this.wave+2)+this.range(.25);
          const start=new V(cos(angle)*24+7,sin(angle)*16+3,22+this.range(4));
          const idx=Math.round((angle-PI/2)/step);
          const a=idx*step+spin*(this.time+eta);
          const dest=new V(-sin(a)*R,cos(a)*R,3.5);
          const b=this.asteroid(start,dest.sub(start).divideScalar(eta),.48+this.rng()*.24,true);
          b.eta=eta;
        }
        this.nextWave=Infinity;
      }
    }else this.nextWave=this.time+2.6;
  }
  step(){
    this.tick++;this.time=this.tick*dt;this.cool=max(0,this.cool-dt);this.shake*=.951;
    if(!this.over&&this.mode===2)this.waveStep();
    if(!this.over&&this.mode===1&&this.burns===2)this.over='Contract complete';
    const stepRot=new Q().setFromAxisAngle(Z,dt*spin);
    for(const b of this.bodies){
      if(b.rotor&&b.attached){b.p.applyQuaternion(stepRot);b.q.premultiply(stepRot).normalize();axes(b)}
    }
    for(const a of this.mines){
      const b=a.host;
      a.age+=dt;if(b.gone){a.age=5;continue}
      const arm=a.loc.clone().applyQuaternion(b.q);
      a.p.copy(arm).add(b.p);
      const thrust=a.dir.clone().applyQuaternion(b.q).addScaledVector(b.x,.65).normalize();
      a.q.setFromUnitVectors(Z,thrust.clone().negate());
      if(a.age>.24){
        this.effect(a.p,thrust.clone().multiplyScalar(-21).add(this.random()),'jet',.87,.35);
        if(a.age-dt<=.24)this.sound('hiss');
        if(b.attached){
          const load=(1+arm.clone().cross(thrust).length()*.42)*dt*.92;
          b.joint-=load;
          if(b.joint<=0){
            this.hit(b,a.p,thrust,1.82,'mine');
            b.w.add(arm.clone().cross(thrust).normalize().multiplyScalar(1.1));
          }
        }else if(!b.target){
          b.v.addScaledVector(thrust,21*dt/b.mass);
          b.w.addScaledVector(arm.clone().cross(thrust),dt*3.5/(1+b.mass));
        }
      }
    }
    this.mines=this.mines.filter(a=>a.age<2.55&&!a.host.gone);
    const parts=this.bodies.filter(b=>b.attached);
    const delta=new V(),omega=new Q();
    for(const b of this.bodies){
      if(b.attached||b.gone)continue;
      b.life+=dt;
      if(b.burning){
        b.burning-=dt;
        if(b.burning<=0){this.blast(b.p,1.65);b.gone=true;this.burns++;this.note('Reactor burn-up  /  '+this.burns+' of 2',false);continue}
        b.v.lerp(new V(-4,-16,-2),.08);this.effect(b.p,b.v.clone().multiplyScalar(-.27).add(this.random()),'flame',2.83,.61);
      }
      if(b.hole&&b.pressure>.8){
        const nozzle=b.nozzle.clone().applyQuaternion(b.q),arm=b.hole.clone().applyQuaternion(b.q);
        const impulse=-17*dt*b.pressure/b.full;
        b.v.addScaledVector(nozzle,impulse);
        b.w.addScaledVector(arm.clone().cross(nozzle),impulse*1.22/(1+.18*b.bound**2));
        const origin=arm.add(b.p);
        if(this.tick%2===0||b.pressure>25){
          this.effect(origin,nozzle.clone().multiplyScalar(26+this.range(4)).addScaledVector(this.random(),2.8).add(b.v),
                     'vent',.67+1.35*b.pressure/b.full,.39+this.rng()*.36);
          this.trace(origin,origin.clone().addScaledVector(nozzle,4.3*b.pressure/b.full),0x80faff,.36,.036);
        }
        b.pressure*=Math.exp(-dt*1.08);
      }
      const speed=b.w.length();
      if(speed>0)b.q.premultiply(omega.setFromAxisAngle(delta.copy(b.w).normalize(),speed*dt)).normalize();
      axes(b);
      if(b.incoming)b.eta-=dt;
      const old=b.p.clone();drift(b,dt);delta.copy(b.p).sub(old);
      if(b.p.lengthSq()>230**2||b.life>48){b.gone=true;continue}
      if(b.target)continue;
      const rock=b.key==='rock';
      if(rock||b.life>.33&&b.v.lengthSq()>5&&this.tick%3===0){
        for(const other of parts){
          if(!other.attached||other.target&&!rock||other.id===b.parent&&b.life<1.1)continue;
          if(b.incoming&&other.key!=='ring')continue;
          const radius=rock?3.16*b.scale:min(1.45,b.bound*.51);
          const t=sweep(old,delta,other,radius);
          if(t>1)continue;
          const dir=b.v.clone().normalize();
          const point=old.clone().addScaledVector(delta,t).addScaledVector(dir,radius);
          this.hit(other,point,dir,rock?2.65:min(1.9,b.v.length()*b.mass*.041),rock?'shot':'mass');
          if(rock){
            const hostile=b.incoming;b.incoming=false;
            this.rupture(b,point,dir,2);
            if(hostile)this.note('Impact  /  Ring damage');
          }else{
            b.v.multiplyScalar(-.43).add(this.random());b.w.add(this.random());
            b.life=0;this.fragments(b,point,9,32,dir);
          }
          break;
        }
        if(b.incoming&&b.eta<-.75){b.gone=true;this.note('Asteroid passed')}
      }
    }
    let survivors=0;
    for(let k=0;k<this.chips.length;k++){
      const a=this.chips[k];a.age+=dt;a.e+=a.w*dt;
      if(a.age>a.ttl||a.p.lengthSq()>175**2)continue;
      if(a.live&&a.age>.046&&a.age<1.79){
        delta.copy(a.v).multiplyScalar(dt);
        for(const b of parts){
          if(!b.attached||b.target||a.source===b.id)continue;
          const t=sweep(a.p,delta,b,a.r*.56);
          if(t>1)continue;
          const energy=min(.86,.00031*a.v.lengthSq()*(.44+a.r*2.2));
          this.hit(b,a.p.clone().addScaledVector(delta,t),a.v.clone().normalize(),energy,'shard');
          a.live=false;a.hot=true;a.v.multiplyScalar(-.35);break;
        }
      }
      drift(a,dt);this.chips[survivors++]=a;
    }
    this.chips.length=survivors;
    this.fx=this.fx.filter(a=>{
      if((a.age+=dt)>a.life)return false;
      a.p.addScaledVector(a.v,dt);
      if(a.type==='flame')a.v.multiplyScalar(.984);
      return true;
    });
    this.trails=this.trails.filter(a=>(a.life-=dt)>0);
    this.blasts=this.blasts.filter(a=>(a.age+=dt)<.87);
    if(this.tick%240===0)this.bodies=this.bodies.filter(b=>b.key!=='rock'||!b.gone);
  }
}
Object.assign(Orbit,{System,dt,orbital,perigee,drift});
})();
