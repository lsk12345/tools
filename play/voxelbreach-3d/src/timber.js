'use strict';
// Moving carriages use the same model parts as the static props.
const wrecks=[],carriage=new M(),axle=new M(),wheelShift=new M();
function enginePart(a,p){
 if(!p.hub)return p.m;
 const {y,z,r}=p.hub;
 return axle.makeTranslation(0,y,z).multiply(wheelShift.makeRotationX(a.travel/(.84*r))).multiply(wheelShift.makeTranslation(0,-y,-z)).multiply(p.m)
}
function breakEngine(a){
 const local=rng(1158+ticks),groups=new Map();
 const root=mat(a.x,0,a.z,.84,.84,.84,0,PI);
 for(let p of a.kit.parts){
  const m=root.clone().multiply(enginePart(a,p)),q=center(m);
  const key=p.hub||Math.floor(q.y/2.02)+':'+Math.sign(q.x-a.x);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push({form:p.form,m,col:p.col})
 }
 for(let parts of groups.values()){
  const c=vec();
  for(let p of parts)c.add(center(p.m));
  c.divideScalar(parts.length);
  const rel=new M().makeTranslation(-c.x,-c.y,-c.z);
  for(let p of parts)p.m.premultiply(rel);
  let s=Math.sign(c.x-a.x);
  wrecks.push({parts,c,v:vec(s*(.87+local()*2.26),local()*2.6,-1.83+local()*3.71),
   w:vec(1.6*(local()-.5),local()-.5,-s*(.55+local()*1.26)),r:vec(),delay:c.y*.032,age:0,hit:false})
 }
}
function stepWrecks(){
 for(let i=wrecks.length-1;i>=0;i--){
  let b=wrecks[i];b.age+=step;
  if(b.age<b.delay)continue;
  if(b.age>6.6){wrecks.splice(i,1);continue}
  b.v.y-=gravity*step;
  b.c.addScaledVector(b.v,step);b.r.addScaledVector(b.w,step);
  if(b.c.y<.22&&b.v.y<0){
   if(!b.hit){b.hit=true;for(let j=0;j<5;j++)puff(b.c,'chip',4.19);sound('wood',.37)}
   b.c.y=.22;b.v.y*=-.14;b.v.x*=.69;b.v.z*=.69;b.w.multiplyScalar(.44)
  }
 }
}
function drawWrecks(){
 for(let b of wrecks){
  const d=clamp((6.61-b.age)*1.21,.01,1);
  carriage.copy(mat(b.c.x,b.c.y,b.c.z,d,d,d,b.r.x,b.r.y,b.r.z));
  for(let p of b.parts)effects.draw(p.form,p.col,tmp.multiplyMatrices(carriage,p.m),surfaceTypes[p.col]||0)
 }
}
// Crushed timber props break into bundles around their original centres of mass.
function splitProp(n){
 const bins=new Map();
 for(let p of n.parts){
  let k=p.hub||Math.round(p.pos.x)+':'+Math.round(p.pos.z)+':'+Math.floor(p.pos.y);
  if(!bins.has(k))bins.set(k,[]);
  bins.get(k).push(p)
 }
 let random=rng(n.index+ticks);
 for(let parts of bins.values()){
  let q=vec();for(let p of parts)q.add(p.pos);q.divideScalar(parts.length);
  let v=q.clone().sub(n.p).normalize().multiplyScalar(1.41+random()*3.83);
  v.y=1.91+random()*2.23;
  const w=vec(random()-.5,random()-.5,random()-.5).multiplyScalar(8.1);
  ruin.push({nodes:[{p:q,h:vec(.35,.34,.35),delta:vec(),parts}],p:q.clone(),old:q,v,w,q:new Q(),mass:.61,age:0,jolt:0,wait:0,sleep:false});
 }
}
