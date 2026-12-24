'use strict';
const state={mode:0,weapon:0,night:false,xray:false,slow:false,muted:false,paused:false,contract:0,remaining:0,result:'',ready:0,kills:0,spawned:0,swung:-99,lastShot:0};
const contracts=[
 {title:'The leaning crown',text:'Drop 70% of the east tower',shots:2,where:[17,3.5,10],weapon:3},
 {title:'Open the arch',text:'Collapse the arch. Save both gate piers.',shots:1,where:[0,5.72,12.71],weapon:1},
 {title:'Twin breaches',text:'Bring down half of each front wall',shots:2,where:[10,2.3,10],weapon:2}
];
const tools=['Trebuchet','Bombard','Pitch volley','Powder mine'],aim=vec(1.53,6.4,12.61);
const rig={focus:vec(0,7.93,4),yaw:.317,pitch:.18,distance:61.9};
let recoil=0;
function home(){
 const hold=state.mode===2;
 rig.focus.set(0,hold?3.96:8.42,hold?26:4);
 rig.yaw=hold?1.06:.317;rig.pitch=hold?.555:.18;rig.distance=hold?44:63.7;
 aim.set(...(hold?[0,3,30]:[0,state.mode===1?3.1:5.6,12.68]))
}
function setCamera(){
 const ratio=camera.aspect;
 const d=rig.distance,a=rig.yaw,e=rig.pitch;
 camera.position.set(d*sin(a)*cos(e),d*sin(e),d*cos(a)*cos(e)).add(rig.focus);
 camera.position.y=Math.max(2.18,camera.position.y);
 camera.fov=Math.max(innerHeight<545?45:41,Math.min(101,360/PI*Math.atan(.46/ratio)));
 camera.updateProjectionMatrix();camera.lookAt(rig.focus);jitter()
}
function jitter(){
 if(shake>.006){
  camera.position.x+=shake*sin(ticks*7.79);camera.position.y+=shake*cos(2.78*ticks);
  camera.rotateZ(sin(ticks*1.35)*shake*.017)
 }
 camera.updateMatrixWorld()
}
function start(mode=state.mode,contract=state.contract){
 resetPhysics();Object.assign(state,{mode,contract,remaining:mode===1?contracts[contract].shots:Infinity,
  result:'',ready:0,kills:0,spawned:0,paused:false,slow:false,lastShot:0,swung:-99});
 if(mode===1)state.weapon=0;
 if(mode===2){state.weapon=1;spawnFoe(0,39)}
 if(state.xray)stressColors();home();recoil=0;
}
function ratioLost(name){
 let set=sites.find(s=>s.name===name);return set.lost/set.nodes.length
}
function objective(){
 if(state.contract===0)return Math.min(1,ratioLost('East tower')/.7);
 if(state.contract===1){
  let {sections}=sites[0];
  if([-1,1].some(s=>sections.get('gate pier '+s).filter(n=>!n.live).length>=14))return -1;
  return sections.get('gate arch').some(n=>n.live)?0:1
 }
 return Math.min(.5,ratioLost('West wall'))+Math.min(.5,ratioLost('East wall'))
}
const wave=[2,3,2,3,3,2,3,2];
function spawnFoe(index,z=43){
 let model=wave[index],h=model===2?8.38:3.46,side=(index%3-1)*3.71;
 let a={x:side,z,h,side,model,hp:model===2?4:3,max:model===2?4:3,speed:(model===2?1.59:2.16)+index*.064,kit:new Kit()};
 recipes[a.model](a.kit);a.travel=0;foes.push(a);state.spawned++
}
function advanceFoes(){
 if(state.mode!==2||state.result)return;
 if(state.spawned<wave.length&&ticks>=state.spawned*455)spawnFoe(state.spawned);
 for(let i=foes.length-1;i>=0;i--){
  let a=foes[i];
  if(a.hp<=0){
   state.kills++;foes.splice(i,1);
   breakEngine(a);
   let p=vec(a.x,a.h*.44,a.z);burst(p,3.19,true);
   for(let j=0;j<60;j++)puff(p,'chip',7);
   sound('wood',1);shake=.205;continue
  }
  a.travel+=step*a.speed;a.z-=step*a.speed;a.x=a.side*clamp((a.z-24)/11,0,1);
  if(a.z<=14.23){
   detonate(vec(0,2.25,11.45),4.29,3.34,'bore');
   state.result='The gate was breached'
  }
 }
 if(state.kills===wave.length)state.result='The keep stands'
}
function checkContract(){
 if(state.mode!==1||state.result||shots.length||charges.length||ticks-state.lastShot<213||state.remaining===contracts[state.contract].shots)return;
 const progress=objective();
 if(progress<0)state.result='Gate pier lost';
 else if(progress>=1)state.result='Contract sealed';
 else if(state.remaining<=0)state.result='Out of shots'
}
function origin(w=state.weapon){
 if(state.mode===2)return vec(0,9.3,11.65);
 return w===1?vec(-6,2.5,25.9):vec(-6,8.33,26.55)
}
const pointer=new THREE.Raycaster(),box=new THREE.Box3(),hit=vec(),mouse=new THREE.Vector2();
function pick(x,y){
 mouse.set(2*x/innerWidth-1,1-2*y/innerHeight);pointer.setFromCamera(mouse,camera);
 let dist=Infinity,out=null,ray=pointer.ray;
 function visit(pos,half,obj){
  box.min.copy(pos).sub(half);box.max.copy(pos).add(half);
  if(ray.intersectBox(box,hit)){
   let d=hit.distanceTo(ray.origin);if(d<dist){dist=d;out=obj;aim.copy(hit)}
  }
 }
 for(let n of blocks)if(n.live){
  visit(n.p,n.h,n);
  if(n.kind==='cap'||n.parts.length>9)for(let p of n.parts)visit(p.pos,p.ext,n)
 }
 for(let a of foes)visit(vec(a.x,a.h*.5,a.z),vec(1.69,a.h*.5,2.02),a);
 if(!out){
  if(ray.direction.y<-.0001)ray.at(-ray.origin.y/ray.direction.y,aim);
  else aim.copy(ray.origin).addScaledVector(ray.direction,rig.distance);
  aim.x=clamp(aim.x,-23,23);aim.z=clamp(aim.z,-20,state.mode===2?48:18);aim.y=clamp(aim.y,0,27)
 }
 if(state.weapon===3){
  if(out?.drum||out?.site?.name==='West tower'||out?.site?.name==='East tower'){aim.x=out.site.x;aim.z=out.site.z}
  if(out?.site?.name?.endsWith('wall'))aim.z=out.site.z;
  if(out?.model){aim.x=out.x;aim.z=out.z}
  aim.y=.32
 }
}
function trajectory(w,target){
 let a=origin(w),b=target.clone(),d=b.distanceTo(a);
 if(w===3){a.y=.12;b.y=.28}
 let t=w===1?Math.max(.08,d/74):w===3?.87:clamp(1.85+d*.026,2.16,3.19);
 let g=w===0||w===2?gravity:0;
 const velocity=b.clone().sub(a).divideScalar(t);velocity.y+=g*t*.5;
 return {w,a,b,p:a.clone(),prev:a.clone(),v:velocity,t,g,age:0,hit:new Set(),punch:3,skip:0}
}
function positionAt(f,t,out){out.copy(f.a).addScaledVector(f.v,t);out.y-=.5*f.g*t*t;return out}
function launch(target=aim,w=state.weapon){
 if(state.paused||state.result||ticks<state.ready||state.remaining===0)return;
 state.remaining--;state.lastShot=ticks;state.ready=ticks+[125,63,156,132][w];state.swung=now();recoil=1;
 sound(['whip','boom','whip','fuse'][w],.89);
 if(w===1){burst(origin(w),1.73,true);shake=.13}
 shots.push(trajectory(w,target));
 if(w===2)for(let i=0;i<6;i++){
  let a=TAU*i/6;let t=target.clone().add(vec(3.28*sin(a),.49*cos(a*2),2.32*cos(a)));
  let f=trajectory(w,t);f.t+=i*.047;f.v.copy(t).sub(f.a).divideScalar(f.t);f.v.y+=f.g*f.t*.5;shots.push(f)
 }
}
function strike(f){
 const p=f.p;
 if(f.w===3)detonate(p,5.91,3.94,'mine');
 if(f.w===2)detonate(p,2.88,2.06,'pitch');
 if(f.w===0)detonate(p,4.21,2.96,'impact')
}
function progressShots(){
 for(let j=shots.length-1;j>=0;j--){
  let f=shots[j],w=f.w,p=f.p;f.age+=step;f.prev.copy(p);
  positionAt(f,Math.min(f.age,w===1?5:f.t),p);
  if(w===1){
   let inside=false;
   for(let a of foes)if(!f.hit.has(a)&&Math.abs(a.x-p.x)<1.81&&Math.abs(a.z-p.z)<2.34&&p.y<a.h+.41){
    f.hit.add(a);detonate(p,2.24,3.4,'bore');f.punch--
   }
   if(f.skip<=0)for(let n of grid.get(cell(p.x,p.z))||[]){
    if(!n.live||f.hit.has(n.site)||Math.abs(p.x-n.p.x)>n.h.x+.207||Math.abs(p.y-n.p.y)>n.h.y+.207||Math.abs(p.z-n.p.z)>n.h.z+.207)continue;
    f.hit.add(n.site);f.skip=2;inside=true;
    detonate(p,1.84,3.15,'bore');f.punch--;break
   }
   if(!inside)f.skip--;
   if(f.age>=f.t&&!f.hit.size&&!f.past){detonate(f.b,1.9,3.1,'bore');f.punch--;f.past=true}
   if(f.punch<=0||f.age>1.26||p.y<-.1||Math.abs(p.x)>44||Math.abs(p.z)>59)shots.splice(j,1)
  }else if(f.age>=f.t-.00001){
   strike(f);shots.splice(j,1)
  }else if(w===3){
   if(ticks%3===0){puff(p,'dust',1.55);puff(p,'spark',1.42)}
  }else if(ticks%2===0){
   puff(p,'spark',1.64);puff(p,'trail',w===0?1.07:.74)
  }
 }
}
function physics(){
 ticks++;shake*=.953;recoil*=.954;
 if(state.night&&ticks%649===286)sound('fall',.89);
 advanceFoes();progressShots();
 for(let j=charges.length-1;j>=0;j--)if(ticks>=charges[j].due){
  let a=charges.splice(j,1)[0];detonate(a.p,4.46,2.23,'powder',ticks%3===1)
 }
 if(ticks%6===0){
  let cracked=[];
  for(let n of blocks)if(n.live&&n.due&&ticks>=n.due){
   n.due=0;if(n.stress>1.17){n.hp-=.43;if(n.hp<=.07)cracked.push(n);else fracture=true}
  }
  if(cracked.length)release(cracked)
 }
 if(fracture)settleGraph();
 integrateBodies();stepWrecks();updateFX();checkContract()
}
