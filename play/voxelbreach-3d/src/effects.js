'use strict';
function puff(p,type,power){
 if(dust.length>1220)return;
 let a=rand()*TAU,f=power*(.28+rand()*.87),v=vec(sin(a)*f,(.13+rand()*1.13)*power,cos(a)*f);
 let life=.44+rand()*.71,size=.145+rand()*.49;
 if(type==='spark'){life*=.81;size*=.27;v.y*=1.23}
 if(type==='dust'||type==='smoke'){life*=1.74;size*=2.9;v.multiplyScalar(.64)}
 if(type==='trail'){size*=power;life*=.63}
 dust.push({p:p.clone(),v,type,size,life,total:life,spin:rand()*6})
}
function burst(p,r,burn){
 flashes.push({p:p.clone(),radius:r,life:.39});
 for(let j=0;j<Math.ceil(r*11);j++){
  puff(p,burn?'spark':'rock',r*3.616);
  if(j%2===0)puff(p,burn?'smoke':'dust',r*2.19);
  if(j%3===0)puff(p,'rock',r*2.59)
 }
}
function updateFX(){
 let i=0;
 for(let a of dust){
  a.life-=step;if(a.life<=0)continue;
  a.p.addScaledVector(a.v,step);
  if(a.type==='smoke'||a.type==='dust'||a.type==='trail'){
   a.v.multiplyScalar(.988);a.v.y+=.023
  }else{
   a.v.y-=gravity*step;
   if(a.p.y<-.18)continue
  }
  dust[i++]=a
 }
 dust.length=i;
 for(let list of [fires,flashes]){
  let j=0;for(let a of list){
   a.life-=step;if(a.life<=0)continue;
   if(list===fires&&ticks%7===0){
    a.p.y=Math.max(.25,a.p.y-.118);puff(a.p,'smoke',2.02);puff(a.p,'spark',5.74)
   }
   list[j++]=a
  }
  list.length=j
 }
}
const tmp=new M(),offset=new M(),fxPoint=vec();
const drawFx=(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,k=0)=>effects.draw(g,c,mat(x,y,z,w,h,d,rx,ry,rz),k);
function fireBall(p,r,seed,t){
 for(let j=0;j<9;j++){
  let a=j*2.4+seed,f=.327+.65*Math.abs(cos(j*2.63+t*5.12)),s=r*(.39+f*.57);
  drawFx('facet',j%2?'flame':'ember',p.x+r*.49*cos(a),p.y+r*.33*sin(j*1.13+t*7),p.z+r*.56*sin(a),s,s*1.137,s,t+j,0,a,6)
 }
 drawFx('facet','light',p.x,p.y,p.z,r*1.49,r*1.6,r*1.49,t*4,t,0,6)
}
function drawEffects(){
 effects.start();
 const t=now(),points=uniforms.lights.value;
 let index=0;
 function lamp(p,f){if(index<8)points[index++].set(p.x,p.y,p.z,f)}
 for(let b of ruin)if(!b.sleep)showBody(b);
 for(let a of flashes.slice(-10)){
  let f=1-a.life/.39,r=a.radius*(.45+.67*sin(f*PI))*(1-f*f);
  fireBall(a.p,r,1,t);lamp(a.p,a.radius*3.37*(1-f))
 }
 for(let f of shots){
  let p=f.p,w=f.w;
  if(w===3){
   drawFx('gem','light',p.x,.53,p.z,.33,1.17,.33,0,t,0,6);continue
  }
  if(w===1){
   drawFx('facet','iron',p.x,p.y,p.z,.64,.64,.64,0,t*8);
   const v=f.v.clone().normalize();
   for(let j=1;j<14;j++)drawFx('facet','light',p.x-j*.36*v.x,p.y-j*.36*v.y,p.z-j*.36*v.z,.19-j*.011,.19-j*.011,.18,0,0,0,6);
   continue
  }
  let r=w===0?1.28:.71;
  drawFx(w===0?'rough':'log',w===0?'soot':'wine',p.x,p.y,p.z,r,r*1.18,r,t*5,t*6);
  if(w===2){
   const rotation=new Q().setFromEuler(new THREE.Euler(t*5,t*6,0));
   for(let k of [-1,1]){let u=vec(0,k*.274,0).applyQuaternion(rotation).add(p);drawFx('log','brass',u.x,u.y,u.z,.759,.102,.759,rotation)}
  }
  const v=vec().copy(f.v);v.y-=f.g*f.age;v.normalize();
  for(let j=0;j<(w===0?11:5);j++){
   let q=fxPoint.copy(p).addScaledVector(v,-.36*j),s=r*(.99-.07*j);
   drawFx('facet',j>5?'ember':j>2?'flame':'light',q.x+sin(t*16+j)*.128,q.y+.26,q.z,s,s*1.193,s,t*9,j,0,6)
  }
  lamp(p,3.1)
 }
 for(let a of fires.slice(-16)){
  let f=Math.min(1,a.life)*a.scale;
  lamp(a.p,f*1.014);
  for(let j=0;j<8;j++){
   let k=j*2.39,v=.64+.23*sin(t*15+k),s=f*(1-j*.064);
   drawFx('gem',j%3===0?'light':j%2?'ember':'flame',a.p.x+f*.63*sin(k),a.p.y+s*v,a.p.z+f*.53*cos(k),s,3.8*v*s,s,.28*sin(k+t*9),k,.144,6)
  }
 }
 for(let site of sites)if(site.name==='Fire'&&site.nodes[0].live){
  let p=vec(site.x,site.y+2.19,site.z);lamp(p,(state.night?8.31:1.14)+.58*sin(8*t+site.x));
  drawFx('gem','light',p.x,p.y+.196,p.z,.375+.08*sin(t*20),1.16+.38*sin(12*t+site.x),.456,.15,t*4,0,6);
  for(let j=0;j<4;j++){
   let f=(t*.74+j*.25)%1;
   drawFx('shard','flame',p.x+sin(j*5+t*2)*.33,p.y+f*1.89,p.z+.2*cos(t+j),.049,.1,.067,0,t,0,6)
  }
 }
 if(state.night)for(let p of [vec(0,5,13.2),vec(-4,14,0),vec(15,7,12),vec(-16,8,13)])lamp(p,8);
 while(index<8)points[index++].set(0,0,0,0);
 for(let a of dust){
  let f=a.life/a.total,q=a.p,s=a.size,k=a.spin;
  if(a.type==='spark'){
   let v=a.v.clone().normalize(),rot=new Q().setFromUnitVectors(vec(0,1,0),v);
   drawFx('shard',f>.6?'light':'flame',q.x,q.y,q.z,s*.49,s*(1.7+f*4.41),s*.54,rot,0,0,6)
  }else if(a.type==='rock'||a.type==='chip'){
   drawFx('rough',a.type==='rock'?stones[Math.floor(k)]:k>3?'beam':'honey',q.x,q.y,q.z,s*.56*f,s*f*(a.type==='rock'?1:3),s*.59*f,k+t*7.2,k-t*7)
  }else{
   let d=s*Math.pow(sin(PI*f),.69)*1.49;
   let color=a.type==='dust'?0xba9a72:a.type==='trail'?(f>.61?'ember':0x74453a):f>.76?0x664339:f>.48?0x534449:0x89756b;
   drawFx('facet',color,q.x,q.y,q.z,d,d*.943,d,k,t+k,k,f>.61&&a.type==='trail'?6:0)
  }
 }
 for(let i=0;i<8;i++){
  let a=i*.39+.17*t,x=29*sin(a)+i*1.1,y=21+sin(i*3.55+t*.923)*2.8,z=-14+11*cos(a);
  for(let s of [-1,1])drawFx('shard','navy',x+s*.31,y+.149*sin(t*5+i),z,.78,.106,.37,.08,a*.43,s*.54*sin(t*5+i))
 }
}
function drawMachines(){
 const t=now(),elapsed=t-state.swung;
 if(state.mode!==2){
  let kick=0;
  if(state.weapon!==1&&elapsed<1.2)kick=elapsed<.26?Math.sin(elapsed/.26*1.57):1-(elapsed-.26)/.94;
  const by=state.weapon===1;
  let b=by?engineModels[1]:engineModels[0];
  if(!by&&kick>0){b=new Kit();trebuchet(b,-.86-1.19*kick)}
  offset.copy(mat(-6,0,28+(by?recoil*.71:0),1.03,1.03,1.03,0,by?PI+.11:-.16));
  for(let p of b.parts)effects.draw(p.form,p.col,tmp.multiplyMatrices(offset,p.m),surfaceTypes[p.col]||0)
 }
 for(let a of foes){
  offset.copy(mat(a.x,0,a.z,.84,.84,.84,.012*sin(t*7),PI,.027*cos(t*5.14)));
  for(let p of a.kit.parts){
   effects.draw(p.form,p.col,tmp.multiplyMatrices(offset,enginePart(a,p)),surfaceTypes[p.col]||0)
  }
 }
 drawWrecks();
 for(let site of sites)if(site.type==='soldier'&&site.nodes[0].live){
  let s=site.name==='Patrol',n=site.nodes[0];
  let dz=s?0:1.23*sin(t*1.41),dx=s?.61*sin(t*1.694):0;
  offset.makeTranslation(dx,Math.abs(.076*sin(t*6.73+site.x)),dz);
  for(let p of site.parts){
   tmp.multiplyMatrices(offset,p.m);if(p.pos.y<site.y+.51)tmp.elements[14]+=Math.sign(p.pos.x-site.x)*.157*sin(t*6.73+site.x);
   p.mesh.setMatrixAt(p.i,tmp);p.mesh.instanceMatrix.needsUpdate=true
  }
 }
}
const engineModels=[new Kit(),new Kit()];
trebuchet(engineModels[0]);bombard(engineModels[1]);
function boot(){
 landscape();citadel();initStructure();
 let extra={};
 for(let g of Object.keys(forms))extra[g]=64;
 Object.assign(extra,{box:1940,cut:1024,log:364,rough:1100,facet:2400,shard:1300,gem:486,disc:142,tip:128});
 effects.build(extra)
}
function renderWorld(){
 drawEffects();drawMachines();effects.flush();
 let pulse=now()%5.41,storm=state.night?Math.max(0,1-Math.abs(pulse-1.89)*10,.58-Math.abs(pulse-2.15)*9):0;
 paintScene(now(),state.night?1:0,storm,studio||ticks%6<2||ruin.length>0&&ticks%4===0)
}
