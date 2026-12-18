'use strict';
const step=1/120,gravity=9.81;
const cell=(x,z)=>Math.floor(x/2.5)+256*Math.floor(z/2.5);
const center=m=>vec().setFromMatrixPosition(m);
function bounds(m){
 const a=m.elements;
 return vec(...[0,1,2].map(i=>(Math.abs(a[i])+Math.abs(a[i+4])+Math.abs(a[i+8]))*.5))
}
const blocks=[],sites=[],grid=new Map(),joints=[],arches=[],ruin=[],charges=[],dust=[],flashes=[],fires=[],foes=[],shots=[],embers=[];
let rand=rng(1321),ticks=0,structuralCount=0,broken=0,chains=0,shake=0,fracture=false;
const now=()=>ticks*step;
function indexBlock(n){
 for(let i=Math.floor((n.p.x-n.h.x)/2.5);i<=Math.floor((n.p.x+n.h.x)/2.5);i++){
  for(let j=Math.floor((n.p.z-n.h.z)/2.5);j<=Math.floor((n.p.z+n.h.z)/2.5);j++){
   let key=i+256*j;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(n);
  }
 }
}
function initStructure(){
 for(let plan of buildingPlan){
  fort.add(plan.parts);
  const site={...plan,nodes:[],sections:new Map()};sites.push(site);
  let independent=['powder','castle','bridge'].includes(site.type);
  function create(p,pos,half,kind){
   let n={site,part:p,p:pos,h:half,kind,parts:[],bearing:[],peers:[],links:[],link:p.link,live:true,index:blocks.length};
   n.mass=Math.max(.2,Math.min(16,half.x*half.y*half.z*8));
   n.masonry=site.type==='castle'&&kind!=='timber';
   n.foot=pos.y-half.y;n.top=pos.y+half.y;
   n.base=n.foot<.125||!independent||kind==='powder'||site.type==='bridge'&&Math.abs(pos.z-19.75)>4.95;
   if(n.masonry)structuralCount++;
   blocks.push(n);site.nodes.push(n);
   if(!site.sections.has(p.link))site.sections.set(p.link,[]);
   site.sections.get(p.link).push(n);
   indexBlock(n);return n
  }
  if(independent){
   for(let p of plan.parts)if(p.kind)p.node=create(p,center(p.m),bounds(p.m),p.kind);
  }else{
   const a=new THREE.Box3();
   for(let p of plan.parts){
    let h=bounds(p.m),c=center(p.m);a.expandByPoint(c.clone().sub(h));a.expandByPoint(c.clone().add(h))
   }
   create(plan.parts[0],a.getCenter(vec()),a.getSize(vec()).multiplyScalar(.5),site.type)
  }
  for(let p of site.parts){
   p.pos=center(p.m);p.ext=bounds(p.m);
   if(!p.node)p.node=p.anchor?.node||closest(site.nodes,p.pos);
   p.node.parts.push(p);
  }
  linkSite(site)
 }
 // Connect wall-top fixtures to a stone underneath.
 for(let site of sites)if(site.y>5){
  let n=site.nodes[0],base=closest(blocks.filter(q=>q.masonry),vec(site.x,site.y-.31,site.z));
  n.base=false;n.bearing.push(base);n.fixture=true;
 }
 joints.push(...blocks.slice().sort((a,b)=>a.p.y-b.p.y));
 fort.build();
 resetPhysics()
}
function closest(list,p){
 let best=Infinity,out;
 for(let n of list){let d=n.p.distanceToSquared(p);if(d<best){out=n;best=d}}
 return out
}
function linkSite(site){
 for(let [link,group] of site.sections){
  if(group[0].kind==='arch'){
   let ring=group.filter(n=>n.kind==='arch');
   const ends=[ring[0],ring[ring.length-1]].map(n=>closest(site.nodes.filter(a=>a.kind==='stone'&&a.top<=n.p.y+.008),n.p));
   arches.push({ring,ends});
   for(let i=0;i<ring.length;i++){
    const n=ring[i],other=ring[i+1];
    if(other){n.links.push(other);other.links.push(n)}
    n.arc=true
   }
  }
  if(group.length>50&&group[0].part.form==='wedge'){
   group.foundation=group.filter(n=>n.base);
   for(let n of group)n.drum=group
  }
 }
 for(let n of site.nodes){
  if(n.arc||n.kind==='powder')continue;
  for(let a of site.nodes){
   if(n===a)continue;
   let dx=Math.abs(n.p.x-a.p.x),dz=Math.abs(n.p.z-a.p.z),dy=n.p.y-a.p.y;
   let overlapX=n.h.x+a.h.x-dx,overlapZ=n.h.z+a.h.z-dz;
   const same=n.link===a.link;
   if(!same&&n.kind!=='cap'&&!a.arc&&n.link!=='gate lintel'&&n.link!=='hall roof'&&n.link!=='grille')continue;
   const tol=n.kind==='timber'?.21:.034;
   if(overlapX< -tol||overlapZ< -tol)continue;
   if(dy>.095&&n.foot<=a.top+tol+.075&&a.top<=n.p.y+.33){
    if(Math.min(overlapX,overlapZ)<.055&&n.masonry)continue;
    n.bearing.push(a);a.links.push(n);n.links.push(a)
   }else if(Math.abs(dy)<.118&&same&&a.kind!=='cap'){
    n.peers.push(a);n.links.push(a)
   }
  }
  if(!n.base&&!n.bearing.length&&!n.peers.length){
   let below=site.nodes.filter(a=>a.p.y<n.p.y-.15&&a.kind!=='powder');
   if(below.length){
    const a=closest(below,n.p);
    n.bearing.push(a);n.links.push(a);a.links.push(n)
   }
  }
 }
}
function resetPhysics(){
 ticks=0;broken=0;chains=0;rand=rng(82137);shake=0;fracture=false;
 for(let list of [ruin,charges,dust,flashes,fires,shots,foes,embers,wrecks])list.length=0;
 for(let n of blocks){
  n.live=true;n.hp=1;n.due=0;n.burning=false;n.weak=0;
  for(let p of n.parts){p.mesh.setMatrixAt(p.i,p.m);p.mesh.setColorAt(p.i,tint(p.col));p.mesh.geometry.attributes.surface.array[p.i]=surfaceTypes[p.col]||0}
 }
 for(let site of sites)site.lost=0;
 settleGraph(true);
 fort.flush();shadeDirty=true;
}
function settleGraph(initial=false){
 fracture=false;
 for(let n of joints){
  n.cost=n.base&&n.live?0:Infinity;n.path=null;n.load=n.mass;n.depth=0
 }
 for(let site of sites)for(let list of site.sections.values())if(list.foundation){
  const f=list.foundation;
  list.toppled=f.filter(n=>n.live).length<f.length*.47;
 }
 // Propagate compressive contact up through overlapping courses. Lateral ties
 // have a finite span. A complete arch diverts its load into both springers.
 for(let k=0;k<6;k++){
  let changed=false;
  for(let {ring,ends} of arches){
   if(!ring.every(n=>n.live)||!ends.every(n=>n.cost<Infinity))continue;
   for(let n of ring)if(n.cost===Infinity){n.cost=0;n.path=ends;changed=true}
  }
  for(let n of joints){
   if(!n.live||n.base||n.arc||n.drum?.toppled)continue;
   let best=n.cost,route=null;
   for(let a of n.bearing){
    if(a.cost===Infinity)continue;
    let cost=a.cost+(a.hp<.4?.48:0);
    if(cost<best){best=cost;route=a}
   }
   if(best>0)for(let a of n.peers){
    if(a.cost+1<best){best=a.cost+1;route=a}
   }
   if(route&&best<=(n.kind==='timber'?3:1.25)){
    n.path=[route];n.cost=best;n.depth=route.depth+1;changed=true
   }
  }
  if(!changed)break
 }
 const loose=[];
 for(let j=joints.length-1;j>=0;j--){
  let n=joints[j];if(!n.live)continue;
  if(n.cost===Infinity){loose.push(n);continue}
  if(!n.path)continue;
  const bases=n.arc?n.path:n.bearing.filter(a=>a.cost<=n.cost);
  if(bases.length)n.path=bases;
  for(let a of n.path)a.load+=n.load/n.path.length
 }
 for(let n of joints)if(n.live){
  if(initial)n.limit=Math.max(n.load*1.57,7+n.mass*8);
  n.stress=n.load/(n.limit*(.37+.63*n.hp));
  if(n.masonry&&(n.hp<.85||n.stress>1.13)){
   let p=n.part,buf=p.mesh.geometry.attributes.surface;buf.array[p.i]=13;buf.needsUpdate=true
  }
  if(!initial&&n.masonry&&n.stress>1.17&&!n.due)n.due=ticks+11+Math.floor(rand()*17);
 }
 if(initial&&loose.length)console.warn('Free joints at reset',loose.length,Array.from(new Set(loose.map(n=>n.link))).join('/'));
 if(!initial&&loose.length){
  release(loose);
  if(loose.length>7){sound('fall',Math.min(1,loose.length/50));shake=Math.max(shake,.13)}
 }
 if(state.xray)stressColors()
}
function stressColors(){
 const cool=new C(.065,.57,.75),mid=new C(.99,.799,.186),hot=new C(1,.112,.054);
 for(let n of blocks)for(let p of n.parts){
  let color=tint(p.col);
  if(state.xray&&n.live){
   let s=clamp((n.stress||0)+.28*n.cost+(n.due?.7:0),0,1);
   color=n.kind==='powder'?hot:s<.52?cool.clone().lerp(mid,s/.52):mid.clone().lerp(hot,(s-.52)/.48);
  }
  p.mesh.setColorAt(p.i,color);p.mesh.instanceColor.needsUpdate=true
 }
}
function mark(n){
 if(!n.live)return;
 n.live=false;n.site.lost++;if(n.masonry)broken++;
 fracture=true;shadeDirty=true;
 if(n.kind==='powder'&&!n.burning){
  n.burning=true;charges.push({p:n.p.clone(),due:ticks+9+Math.floor(rand()*11),type:'powder'})
 }
}
function release(list,origin=null,kick=0){
 const pool=new Set(list.filter(n=>n.live));
 for(let n of pool){
  mark(n);
  if(n.kind==='prop'&&n.parts.length>25){splitProp(n);pool.delete(n);sound('wood',.66)}
 }
 while(pool.size){
  let first=pool.values().next().value;
  const cluster=[first],max=origin?1:10+Math.floor(rand()*36);
  pool.delete(first);
  for(let i=0;i<cluster.length&&cluster.length<max;i++)for(let a of cluster[i].links){
   if(pool.has(a)&&a.link===first.link&&cluster.length<max){pool.delete(a);cluster.push(a)}
  }
  let p=vec(),mass=0;
  for(let n of cluster){p.addScaledVector(n.p,n.mass);mass+=n.mass}p.divideScalar(mass);
  let away=origin?p.clone().sub(origin).normalize():vec(rand()-.5,.07,-.64+rand()*.61);
  if(origin)away.y=Math.max(.19,away.y+.43);
  let v=away.multiplyScalar(origin?kick*(.34+rand()*.86):1.6+rand()*2.3);
  let w=vec(rand()-.7,rand()-.5,rand()-.5).multiplyScalar(origin?7:1.51);
  if(!origin)w.x-=.44;
  let body={nodes:cluster,p,old:p.clone(),v,w,q:new Q(),mass,age:0,jolt:0,wait:origin?0:Math.min(29,Math.floor(p.y*1.37)),sleep:false};
  for(let n of cluster)n.delta=n.p.clone().sub(p);
  ruin.push(body)
 }
}
function splinter(n,p){
 const wood=!n.masonry;
 for(let k=0;k<(n.parts.length>8?15:4);k++)puff(p,wood?'chip':'rock',4.6);
 if(wood&&n.kind!=='powder')sound('wood',.43)
}
function detonate(p,r,strength,type='impact',silent=false){
 let list=[],wood=false;
 for(let n of blocks){
  if(!n.live)continue;
  const x=Math.max(Math.abs(n.p.x-p.x)-n.h.x,0),y=Math.max(Math.abs(n.p.y-p.y)-n.h.y,0),z=Math.max(Math.abs(n.p.z-p.z)-n.h.z,0);
  if(x>r||z>r||y>r)continue;
  let d=Math.hypot(x,y,z);if(d>=r)continue;
  let force=strength*(1-d/r)*(n.masonry?1:2.2);
  n.hp-=force;
  if(n.hp<=.01){list.push(n);if(!n.masonry)wood=true}
  else if(force>.1){
   fracture=true;
   for(let e of n.parts){
    e.mesh.setColorAt(e.i,tint(e.col).clone().multiplyScalar(.59+.41*n.hp));e.mesh.instanceColor.needsUpdate=true
   }
  }
 }
 if(list.length)release(list,p,Math.min(15,3.4+2*r));
 for(let a of foes)if(a.hp>0){
  let d=Math.hypot(Math.max(0,Math.abs(p.x-a.x)-1.6),Math.max(0,Math.abs(p.y-a.h/2)-a.h/2),Math.max(0,Math.abs(p.z-a.z)-2));
  if(d<r)a.hp-=Math.max(1,Math.round(strength*(1-d/r)));
 }
 const powder=type==='mine'||type==='powder',burn=powder||type==='pitch'||type==='impact';
 if(type==='powder')chains++;
 if(!silent)sound(powder?'boom':'hit',type==='pitch'?.59:1);
 if(wood)sound('wood',.66);
 if(burn)fires.push({p:p.clone(),life:powder?3.2:2.06,scale:r*.52});
 burst(p,r,burn);
 shake=Math.max(shake,.085*r);
}
const tempRot=new Q(),uAxis=vec(),bMatrix=new M(),bShift=new M(),checkPos=vec();
function showBody(body){
 bMatrix.makeRotationFromQuaternion(body.q).setPosition(body.p);
 bMatrix.multiply(bShift.makeTranslation(-body.old.x,-body.old.y,-body.old.z));
 for(let n of body.nodes)for(let p of n.parts){
  p.mesh.setMatrixAt(p.i,bShift.multiplyMatrices(bMatrix,p.m));p.mesh.instanceMatrix.needsUpdate=true
 }
}
function floorAt(x,z){return z>=24||Math.abs(x)<21.73&&z>=-18.1&&z<15.1?0:-2.36}
function integrateBodies(){
 const pending=[];
 for(let b of ruin){
  if(b.sleep)continue;
  if(b.wait>0){b.wait--;continue}
  b.age+=step;b.v.y-=gravity*step;b.p.addScaledVector(b.v,step);
  const angular=b.w.length();
  if(angular>.001)b.q.premultiply(tempRot.setFromAxisAngle(uAxis.copy(b.w).divideScalar(angular),angular*step));
  let deepest=0,obstacle=null,impact=null;
  for(let n of b.nodes){
   let pos=checkPos.copy(n.delta).applyQuaternion(b.q).add(b.p),base=pos.y-Math.min(.62,n.h.y*.83);
   let d=floorAt(pos.x,pos.z)-base;
   if(d>deepest){deepest=d;impact=pos.clone();obstacle=null}
   if(b.v.y>-.4||b.age<.145)continue;
   let members=grid.get(cell(pos.x,pos.z));
   if(!members)continue;
   for(let a of members){
    if(!a.live||Math.abs(pos.x-a.p.x)>a.h.x+.16||Math.abs(pos.z-a.p.z)>a.h.z+.16)continue;
    let penetration=a.top-base;
    if(penetration<=deepest||penetration>Math.min(1.38,a.h.y*2+.31))continue;
    deepest=penetration;impact=pos.clone();obstacle=a
   }
  }
  if(b.v.y< -3.5&&b.mass>1.4)for(let a of foes){
   if(a.hp>0&&Math.abs(a.x-b.p.x)<1.87&&Math.abs(a.z-b.p.z)<2.06&&b.p.y<a.h&&b.p.y>a.h-.25){
    a.hp-=b.mass>5?4:1;b.v.y*=.29
   }
  }
  if(deepest>0&&b.v.y<0){
   const speed=-b.v.y,energy=b.mass*speed;
   if(obstacle&&(!obstacle.masonry||speed>6.8)&&energy>(obstacle.masonry?72+obstacle.mass*24:1.8)){
    if(!obstacle.masonry)splinter(obstacle,obstacle.p);
    release([obstacle],impact,3.6);b.v.y*=.83;
   }else{
    b.p.y+=Math.min(deepest,.47);b.v.y*=-.195;b.v.x*=.648;b.v.z*=.648;b.w.multiplyScalar(.61);b.jolt++;
    if(b.nodes.length>1&&speed>3.5){
     b.sleep=true;
     for(let n of b.nodes){
      let v=vec(rand()-.5,rand()*.8,rand()-.5).multiplyScalar(4.1);
      let pos=n.delta.clone().applyQuaternion(b.q).add(b.p);n.delta=vec();
      pending.push({nodes:[n],p:pos,old:n.p,v:v.add(b.v),w:v.clone(),q:b.q.clone(),mass:n.mass,age:0,jolt:0,wait:0,sleep:false});
     }
    }
    if(b.jolt>4||speed<.72)b.sleep=true
   }
   if(speed>4&&energy>3&&dust.length<560){
    for(let k=0;k<3;k++)puff(impact,'dust',2.6);
    if(energy>14){shake=Math.max(shake,.122);sound('fall',.61)}
   }
  }
  if(b.age>6||b.p.y< -4)b.sleep=true;
  if(b.sleep)showBody(b)
 }
 if(pending.length)ruin.push(...pending);
 if(ruin.length>180&&ticks%30===0){
  let i=0;for(let b of ruin)if(!b.sleep)ruin[i++]=b;ruin.length=i
 }
}
