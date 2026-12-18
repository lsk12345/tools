'use strict';
(()=>{
const {V,clamp,step:H}=S,T=THREE;
let maps;
function sprites(){
 if(maps)return maps;
 const rand=S.rnd(4);
 let cloud=S.texture(256,256,(ctx,w,h)=>{
  let img=ctx.createImageData(256,256),table=Array.from({length:65536},rand);
  function noise(x,y){
   let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
   const sample=(x,y)=>table[(x&255)+256*(y&255)];
   u=u*u*(3-2*u);v=v*v*(3-2*v);
   return (1-v)*((1-u)*sample(a,b)+u*sample(a+1,b))+v*((1-u)*sample(a,b+1)+u*sample(a+1,b+1));
  }
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let n=0,amp=.54,scale=.019;
   for(let j=0;j<6;j++){
    n+=amp*noise(x*scale,y*scale);
    amp*=.54;scale*=2.19;
   }
   let d=Math.hypot(x-128,y-128)/128,v=clamp(1-d+.89*(n-.566),0,1);
   let i=4*(x+y*256),c=clamp(.19+.93*(n-.283)+v*.48,0,1);
   img.data[i]=img.data[i+1]=img.data[i+2]=255*c;
   img.data[i+3]=255*clamp(3.1*v-.23,0,1)*clamp(7*(1-d),0,1);
  }
  ctx.putImageData(img,0,0);
 });
 let flare=S.texture(128,128,ctx=>{
  let g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(let [p,a] of [[0,1],[.1,.84],[.24,.49],[.56,.12],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 });
 return maps=[cloud,flare];
}
class BillboardBatch{
 constructor(scene,hot){
  const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);
  g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
  for(let key of ['from','to','tint'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(4096*4),4).setUsage(T.DynamicDrawUsage));
  let m=new T.ShaderMaterial({
   uniforms:{map:{value:sprites()[hot?1:0]}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:hot?T.AdditiveBlending:T.NormalBlending,
   vertexShader:`attribute vec4 from,to,tint;varying vec2 v;varying vec4 col;
   void main(){
    vec4 a=modelViewMatrix*vec4(from.xyz,1.),b=modelViewMatrix*vec4(to.xyz,1.);
    vec2 d=b.xy-a.xy;float len=length(d);vec2 axis=len>.001?d/len:vec2(cos(to.w),sin(to.w));
    vec4 p=(a+b)*.5;
    p.xy+=axis*position.x*(len+from.w)+vec2(-axis.y,axis.x)*position.y*from.w;
    gl_Position=projectionMatrix*p;v=uv;col=tint;}`,
   fragmentShader:`uniform sampler2D map;varying vec2 v;varying vec4 col;
   void main(){vec4 t=texture2D(map,v);
    vec3 color=pow(t.rgb,vec3(.52))*col.rgb;
    if(col.b<0.){
     float h=color.r*1.14+col.g-.65;
     color=mix(vec3(.073,.046,.052),vec3(.96,.176,.021),smoothstep(.19,.62,h));
     color=mix(color,vec3(1.,.658,.074),smoothstep(.58,.91,h));
     color=mix(color,vec3(1.,.99,.89),smoothstep(.92,1.29,h));
    }
    gl_FragColor=vec4(color,t.a*col.a);}`
  });
  this.obj=new T.Mesh(g,m);this.obj.frustumCulled=false;this.obj.renderOrder=hot?7:5;scene.add(this.obj);this.n=0;
 }
 put(a,b,width,r,g,bl,alpha,angle=0){
  if(this.n>=4096)return;
  let {from,to,tint}=this.obj.geometry.attributes;
  from.setXYZW(this.n,a.x,a.y,a.z,width);to.setXYZW(this.n,b.x,b.y,b.z,angle);
  tint.setXYZW(this.n++,r,g,bl,alpha);
 }
 commit(){
  let g=this.obj.geometry;g.instanceCount=this.n;
  for(let k of ['from','to','tint'])g.attributes[k].needsUpdate=true;
  this.n=0;
 }
}
class Effects{
 constructor(scene){
  this.scene=scene;this.cloud=new BillboardBatch(scene,false);this.hot=new BillboardBatch(scene,true);
  this.light=new T.PointLight(0xff751d,0,90,1.4);scene.add(this.light);this.reset();
 }
 reset(seed=71){
  this.rand=S.rnd(seed);this.tick=0;this.part=[];this.shake=0;this.light.intensity=0;
  this.trails=[[],[]];this.dust=[];this.note='';this.ttl=0;
 }
 message(msg,seconds=2){this.note=msg;this.ttl=seconds}
 sound(type){this.audio?.effect(type)}
 push(kind,p,v,size,life){
  this.part.push({kind,p:p.clone(),v,size,life,t:0,angle:this.rand()*6.28});
 }
 dir(r){return V(this.rand()-.5,this.rand()-.5,this.rand()-.5).normalize().multiplyScalar(this.rand()*r)}
 burst(p,r=8,velocity=V(),carry=.09){
  const rand=this.rand;
  for(let i=0;i<Math.min(36,11+r*2.2);i++){
   let vel=this.dir(r*2.24).addScaledVector(velocity,carry*rand());
   this.push('puff',p.clone().add(this.dir(r*.51)),vel,r*(.52+rand()*.68),1+rand()*2.1);
   this.push('fire',p.clone().add(this.dir(r*.36)),vel.clone().multiplyScalar(1.34),r*(.41+rand()*1.16),.31+rand()*.54);
  }
  for(let i=0;i<Math.min(110,r*12);i++)this.push('spark',p,this.dir(r*6+13).addScaledVector(velocity,carry),rand()*.17+.076,rand()*1.14+.34);
  this.push('flash',p,V(),r*6,.27);
  if(r>3){
   this.light.position.copy(p);this.light.intensity=r*123;
   this.shake=Math.max(this.shake,.25);this.sound('blast');
  }
 }
 sparks(p,v,n){
  for(let i=0;i<n;i++){
   let vel=this.dir(37);vel.y=Math.abs(vel.y)*.52;vel.z+=14;
   this.push('metal',p,vel.addScaledVector(v,this.rand()*.47),.09+this.rand()*.18,this.rand()*.81+.12);
  }
 }
 smoke(p,r,fire=false){
  let v=this.dir(4);v.y+=2;
  this.push('puff',p,v,r*(1.02+this.rand()),2.73);
  if(fire)this.push('fire',p,v.clone(),r*2.6,.13+this.rand()*.24);
 }
 splash(p,r){for(let i=0;i<41;i++){let v=this.dir(r*3);v.y=Math.abs(v.y);this.push('spray',p,v,r,1.49)}}
 step(f){
  this.tick++;this.ttl-=H;this.shake*=.945;this.light.intensity*=.936;
  let n=0;
  for(let a of this.part){
   a.t+=H;if(a.t>=a.life)continue;
   if(['metal','spark','spray','trace'].includes(a.kind))a.v.y-=H*(a.kind==='metal'?23:10);
   else{a.v.multiplyScalar(.984);a.v.y+=H*2}
   a.p.addScaledVector(a.v,H);
   this.part[n++]=a;
  }
  this.part.length=n;if(n>2600)this.part.splice(0,n-2600);
  if(f&&this.tick%2===0){
   for(let [i,s] of [-1,1].entries()){
    let points=this.trails[i];
    points.unshift(f.index['Tip'+(i?'R':'L')].live&&!f.contact&&!f.ended?f.toWorld(V(s*f.spec.span*.49,f.id===1?1.35:.13,f.id===0?5.32:1)):null);
    if(points.length>31)points.pop();
   }
  }
 }
 draw(f,camera,dark=false,display=false){
  let {hot,cloud}=this;
  let list=this.part.slice();
  for(let a of list)a.d=a.p.distanceToSquared(camera.position);
  list.sort((a,b)=>b.d-a.d);
  for(let a of list){
   let {p,v,kind,size,angle}=a,t=a.t/a.life,k=1-t;
   if(kind==='puff'||kind==='spray'){
    let c=kind==='puff'?(.12+.32*t)*(dark?.62:1):1;
    cloud.put(p,p,size*(.89+t*3.17),c,c+.013,c+.039,k**.8,angle+t);
   }else if(kind==='fire'){
    cloud.put(p,p,size*(.64+t*.76),1.07,.77*k+.024,-1,Math.min(k*2.6,1),angle-t*1.3);
    hot.put(p,p,size*1.66,.96,.264*k+.034,.012,.123*k**1.29);
   }else if(kind==='flash'){
    hot.put(p,p,size*(1.2-k*.43),1.32,.735,.362,k*k*.77);
   }else{
    let q=p.clone().addScaledVector(v,kind==='metal'?-.164:-.065);
    hot.put(p,q,size*1.37,3.1,1.74,kind==='metal'?.66:.127,Math.min(1,k*2.08));
    hot.put(p,q,size*3.9,1.12,.38,.055,k*.58);
   }
  }
  if(f){
   let power=display||f.input.boost?1:f.throttle;
   if(!f.ended)for(let u of f.engines){
    if(!u.live||u.failed||!u.nozzle)continue;
    let p=f.toWorld(u.nozzle),q=f.toWorld(u.nozzle.clone().add(V(0,0,1.41+5.6*power)));
    let flicker=.94+.061*Math.sin(this.tick*2.12);
    hot.put(p,p,5.52*flicker,1,.29,.028,.91);
    hot.put(p,q,2.2*flicker,1.35,.37,.04,.76);
    hot.put(p,q,1.29*flicker,1.8,1.1,.58,1);
    hot.put(p,p,1.92,1.28,1.19,1.39,.8);
   }
   for(let points of this.trails)for(let j=1;j<points.length;j++)if(points[j]&&points[j-1]){
    let k=1-j/points.length;
    hot.put(points[j-1],points[j],.21+(1-k)*.75,.71,.88,1,k*(display?.66:clamp(.14+Math.abs(f.load)*.076,.19,.85)));
   }
  }
  hot.commit();cloud.commit();
 }
}
class Hazards{
 constructor(scene,fx,world){
  this.scene=scene;this.fx=fx;this.world=world;this.reset();
 }
 reset(){
  for(let o of this.objects||[])o.mesh?.removeFromParent();
  this.objects=[];this.flak=[];this.kills=0;this.bombed=false;this.world.depot.visible=true;this.last=0;this.fireAt=0;this.nextGun=1.46;
 }
 spawn(f){
  for(let j=-2;j<=2;j++){
   const mesh=S.prop(this.scene,3,0,0,0);
   mesh.position.copy(f.toWorld(V(j*17,j===0?0:Math.abs(j)*1.6,-355-23*Math.abs(j))));
   mesh.quaternion.copy(f.q);
   this.objects.push({type:'drone',mesh,p:mesh.position,v:V(0,0,-31).applyQuaternion(f.q),life:14});
  }
  this.fx.message('5 CONTACTS  /  DEAD AHEAD');
 }
 barrage(f,count=8){
  const rand=this.fx.rand;
  for(let i=0;i<count;i++){
   let t=.22+i*.14,off=V((rand()-.5)*61,(rand()-.49)*32,(rand()-.5)*29);
   if(i===2){
    off.copy(f.index.TipL.live?f.index.TipL.center:f.index.TipR.center);
    if(count===6)off.x+=(off.x<0?-1:1)*(f.p.y<66?24:3);
   }
   let p=f.p.clone().addScaledVector(f.v,t).add(off.applyQuaternion(f.q));
   this.flak.push({p,t,hit:i===2});
  }
  this.fx.message('FLAK  /  BREAK AWAY');
 }
 shoot(f){
  if(f.time<this.fireAt)return;
  this.fireAt=f.time+.36;
  this.fx.sound('shot');
  for(let i of [-1,1]){
   let p=f.toWorld(V(i*2,-.54,-4)),v=V(-i*.024,-.027,-1).normalize().applyQuaternion(f.q);
   let target=this.objects.find(o=>o.type==='drone'&&o.p.clone().sub(p).normalize().dot(v)>.976);
   let depot=V(-1450,29,-1676).sub(p);
   if(target)v.copy(target.p).sub(p).normalize();
   else if(depot.length()<1260&&v.dot(depot.clone().normalize())>.872)v.copy(depot).normalize();
   this.objects.push({type:'rocket',p,v:v.multiplyScalar(533),life:3.2});
  }
 }
 step(f,mode,night){
  const fx=this.fx;
  if(!f.ended&&f.time>this.nextGun&&(mode===2||night)){
   let near=this.world.guns.slice().sort((a,b)=>a.distanceToSquared(f.p)-b.distanceToSquared(f.p))[0];
   if(near.distanceTo(f.p)<1400||night){
    if(this.last++%2===0||f.p.y<66)this.barrage(f,6);
    else{
     let p=near.distanceTo(f.p)<1400?near.clone():f.toWorld(V(132,-58,-450));
     this.objects.push({type:'sam',p,v:f.p.clone().sub(p).normalize().multiplyScalar(194),life:6});
     fx.message('MISSILE  /  EVADE');
    }
   }
   this.nextGun=f.time+(night?2.18:3.93);
  }
  for(let b of this.flak){
   b.t-=H;
   if(b.t<=0){
    fx.burst(b.p,5.1+fx.rand()*3.4);
    if(f.p.distanceTo(b.p)<f.spec.span*.49+3&&b.hit)f.impact(b.p);
   }else if(fx.tick%8===0)fx.push('trace',b.p.clone().add(V(0,-b.t*126,0)),V(0,121,0),.24,.08);
  }
  this.flak=this.flak.filter(b=>b.t>0);
  for(let o of this.objects){
   if(o.life<=0)continue;
   let {p,v,type}=o;o.life-=H;p.addScaledVector(v,H);
   if(type==='drone'){
    if(p.distanceTo(f.p)<f.spec.span*.46+1.61){
     fx.burst(p,6,f.v);f.impact(p,1.78);o.life=0;
    }
   }else{
    if(fx.tick%3===0)fx.smoke(p,type==='sam'?1.43:.61);
    if(fx.tick%2===0)fx.push('trace',p,v,.36,.045);
    if(type==='sam'){
     if(f.p.y>=66)v.lerp(f.p.clone().sub(p).normalize().multiplyScalar(302),.037);
     if(p.distanceTo(f.p)<11){
      fx.burst(p,9.6);f.impact(p,1.51);o.life=0;
     }
    }else{
     for(let d of this.objects)if(d.type==='drone'&&d.life>0&&d.p.distanceTo(p)<6.5){
      d.life=o.life=0;this.kills++;fx.burst(p,8);fx.message('CONTACT DOWN  /  '+this.kills);break;
     }
     if(!this.bombed&&Math.abs(p.x+1450)<118&&Math.abs(p.z+1676)<89&&p.y<62){
      this.bombed=true;o.life=0;this.world.depot.visible=false;
      for(let j=-2;j<=2;j++)fx.burst(V(-1450+j*39,24,-1676+Math.sin(j)*52),39);
      fx.message('DEPOT DOWN  /  RETURN TO STRIP',4);
     }
    }
   }
   if(p.y<S.ground(p.x,p.z)){fx.burst(p,4);o.life=0}
  }
  this.objects=this.objects.filter(o=>{if(o.life<=0)o.mesh?.removeFromParent();return o.life>0});
 }
}
Object.assign(S,{Effects,Hazards});
})();
