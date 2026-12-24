'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$('#sea'),overlay=$('#overlay'),ctx=overlay.getContext('2d');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
if(!gl){$('#loading').textContent='WebGL 2 is required for this range.';throw Error('WebGL 2 unavailable')}
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(41,1,.22,900),ocean=createOcean(scene);
const ambient=new T.HemisphereLight(0xe0f3ff,0x8dbacb,1.83),sun=new T.DirectionalLight(0xffefd3,2.66);
sun.castShadow=true; sun.shadow.mapSize.set(1536,1536);
Object.assign(sun.shadow.camera,{near:1,far:145,left:-27,right:27,bottom:-27,top:27});
sun.shadow.normalBias=.045;sun.shadow.bias=-.00027;
scene.add(sun,sun.target,ambient);
scene.fog=new T.FogExp2(0xb6e6ff,.0057);
const capture=location.search.includes('capture'),models={},clips={},keys={},up=new V(0,1,0);
let W,H,opened=innerWidth>=910&&innerHeight>520,probes=false,storm=false,weather=0,muted=true,soundCtx;
let time=0,age=0,index=0,player,bodies=[],targets=[],shots=[],flecks=[],flashes=[],fired=0,hits=0,kills=0,reload=0,shudder=0;
let cruising=false;
let azimuth=2.23,elevation=.199,zoom=1,orbit=false,follow=false,pointer,cue=0,aim=null,clean=false;
const ships=['corvette','patrol','brigantine'],names=['Corvette Frigate','Fast Patrol Boat','Broadside Brigantine'];
const specs={corvette:[5.65,27,1.16,13],patrol:[3.74,15.8,.8,18],brigantine:[6.2,23,1.48,9.6],tugboat:[5.52,16.8,1.1,7],mine:[1.8,1.8,.73,0],crate:[1.54,1.54,.59,0],drum:[1.1,1.1,.49,0],buoy:[2.36,2.36,.86,0]};
async function unpack(s){
 let bytes=Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
}
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.085});
async function loadModel(k){
 let blob=await unpack(fleet[k]),size=new DataView(blob).getUint32(12,true);
 let file=JSON.parse(new TextDecoder().decode(new Uint8Array(blob,20,size)));
 function read(i){
   const a=file.accessors[i],v=file.bufferViews[a.bufferView],ctor=a.componentType===5126?Float32Array:Uint16Array;
   return new T.BufferAttribute(new ctor(blob,28+size+v.byteOffset,v.byteLength/ctor.BYTES_PER_ELEMENT),a.type==='VEC3'?3:1);
 }
 let root=new T.Group();
 for(const node of file.nodes){
   const m=file.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();
   for(let key of ['POSITION','NORMAL','COLOR_0'])g.setAttribute(key==='COLOR_0'?'color':key.toLowerCase(),read(m.attributes[key]));
   g.setIndex(read(m.indices));
   const obj=new T.Mesh(g,paint);obj.name=node.name;obj.position.fromArray(node.matrix,12);obj.castShadow=true;obj.receiveShadow=true;root.add(obj);
 }
 models[k]=root;
}
function place(name,x,y,z,yaw=0){
 const obj=models[name].clone();obj.position.set(x,y,z);obj.rotation.y=yaw;scene.add(obj);return obj;
}
async function audioStart(){
 if(!soundCtx){
   soundCtx=new AudioContext();
   await Promise.all(Object.entries(sounds).map(async ([key,value])=>clips[key]=await soundCtx.decodeAudioData(await unpack(value))));
 }
 if(soundCtx.state==='suspended')await soundCtx.resume();
}
function sound(k,gain=.5){
 if(muted||!clips[k])return;
 const source=soundCtx.createBufferSource(),g=soundCtx.createGain();source.buffer=clips[k];g.gain.value=gain;source.connect(g).connect(soundCtx.destination);source.start();
}
function landscape(){
 const xyz=[],rgb=[],color=new T.Color();
 function tri(a,b,c,tint){
   color.set(tint);xyz.push(...a,...b,...c);for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
 }
 function rock(x,y,z,r,h,col,n=7){
   const bottom=[],top=[],yaw=rnd()*TAU;
   for(let i=0;i<n;i++){
     let a=i*TAU/n+yaw,rad=r*(.8+rnd()*.32);
     bottom.push([x+Math.sin(a)*rad,y,z+Math.cos(a)*rad]);
     top.push([x+Math.sin(a)*rad*.58,y+h*(.76+rnd()*.26),z+Math.cos(a)*rad*.54]);
   }
   for(let i=0;i<n;i++){
     let j=(i+1)%n;
     tri(bottom[i],bottom[j],top[i],col);tri(top[i],bottom[j],top[j],col);tri(top[i],top[j],[x,y+h,z],col);
   }
 }
 function palm(x,y,z,s){
   let dx=(rnd()-.5)*s*.56,dz=(rnd()-.5)*s*.45,base=[x,y,z],tip=[x+dx,y+s,z+dz];
   for(let i=0;i<5;i++){
     let a=i*TAU/5,b=(i+1)*TAU/5;
     let P=(q,v,r)=>[v[0]+Math.cos(q)*s*r,v[1],v[2]+Math.sin(q)*s*r];
     tri(P(a,base,.036),P(a,tip,.016),P(b,base,.036),0x633a29);tri(P(b,base,.036),P(a,tip,.016),P(b,tip,.016),0x975b34);
   }
   for(let j=0;j<10;j++){
     let a=j*2.4,r=.35+rnd()*.31,h=(rnd()-.49)*.35;
     let p=(t,w)=>[tip[0]+s*(Math.cos(a)*t*r-Math.sin(a)*w),tip[1]+s*(.12*Math.sin(Math.PI*t)+t*h-.8*Math.abs(w)),tip[2]+s*(Math.sin(a)*t*r+Math.cos(a)*w)];
     for(let k of [-1,1]){
       let c=[0x15684c,0x379547,0x488335,0x78a833][j%4];
       tri(tip,p(.49,.089*k),p(.5,0),c);tri(p(.5,0),p(.49,.089*k),p(1,0),c);
     }
   }
 }
 function isle(x,z,r){
   rock(x,-4,z,r,7,0xe9c585,13);
   for(let j=0;j<13;j++){
     let a=j*TAU/13,d=(.37+rnd()*.65)*r;
     let X=x+d*Math.sin(a),Z=z+d*Math.cos(a),h=4+rnd()*r*.52;
     rock(X,-3,Z,r*.39,h,[0x63595b,0x81726a,0x686268][j%3]);
     rock(X,h*.76-3.2,Z,r*.26,h*.31,[0x398441,0x266149,0x738d38][j%3]);
     if(j%2) palm(X,h*.86-3,Z,5+rnd()*7);
   }
 }
 for(let i=0;i<48;i++){
   let a=i*TAU/48,d=205+rnd()*135;
   rock(Math.sin(a)*d,-15,Math.cos(a)*d,22+rnd()*66,18+rnd()**2*51,0x425670,8);
 }
 for(let p of [[72,62,19],[-85,14,18],[-138,-93,32],[21,-160,25],[125,-33,21],[-24,151,20],[-112,89,22]])isle(...p);
 place('lighthouse',-66,0,115).scale.setScalar(.88);env.beacon.value.set(-66,115);
 for(let i=0;i<7;i++)rock(-69+rnd()*17,-3,115+rnd()*10,3+rnd()*5,3.9+rnd()*2,0x685d54);
 place('pier',-62,.21,104);place('wreck',41,-.86,-55,.48);
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.computeVertexNormals();
 const land=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(land);
}
const birds=[];
function gulls(){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.22,-.86,.26,.31,-.31,.08,.15,0,0,-.22,-.31,.08,.15,0,.02,.24,0,0,-.22,.86,.26,.31,.31,.08,.15,0,0,-.22,.31,.08,.15,0,.02,.24],3));
 let material=new T.MeshBasicMaterial({color:0x253752,side:T.DoubleSide});
 for(let i=0;i<15;i++){let m=new T.Mesh(g,material);birds.push(m);scene.add(m)}
}
const count=2600,parts=new T.BufferGeometry(),coordinates=new Float32Array(count*3),hues=new Float32Array(count*4);
parts.setAttribute('position',new T.BufferAttribute(coordinates,3));parts.setAttribute('tint',new T.BufferAttribute(hues,4));
const particleMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{height:{value:1}},vertexShader:`attribute vec4 tint;varying vec3 hue;uniform float height;
void main(){vec4 view=modelViewMatrix*vec4(position,1.);hue=tint.rgb;gl_Position=projectionMatrix*view;gl_PointSize=clamp(tint.w*height/(-view.z),.1,235.);}`,
fragmentShader:`varying vec3 hue;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(hue,1.-smoothstep(.32,1.,r));}`});
const particles=new T.Points(parts,particleMat);particles.frustumCulled=false;particles.renderOrder=3;scene.add(particles);
function mote(p,v,t,r,c,gravity=9.8,growth=0){
 if(flecks.length<count)flecks.push({p,v,t,d:t,r,c,gravity,growth});
}
function burst(p,kind){
 const splash=kind==='water',muzzle=kind==='muzzle',n=splash?138:muzzle?56:215;
 for(let i=0;i<n;i++){
   let a=TAU*rnd(),b=rnd(),vel=(.1+rnd())*(splash?4:8);
   let flame=!splash&&b<.61;
   let c=splash?[.78+b*.36,.94,1]:flame?[1,.25+b,.06]:[b*.42,b*.4,b*.36];
   mote(p.clone(),new V(Math.cos(a)*vel,b*(muzzle?6:14),Math.sin(a)*vel),splash?.5+b*.83:flame?.21+rnd()*.23:.67+b*.64,splash?.24+rnd()*.61:(muzzle?.67:1.33)*(1+rnd()),c,splash?14:flame?5:3,splash?-.32:flame?.3:1.2);
 }
 if(!splash){
   let lamp=new T.PointLight(0xff7425,muzzle?168:310,15);lamp.position.copy(p);scene.add(lamp);flashes.push({lamp,t:.22});
 }
}
function stepEffects(dt){
 for(let i=flashes.length-1;i>=0;i--){let f=flashes[i];f.t-=dt;f.lamp.intensity*=Math.exp(-dt*11);if(f.t<0){scene.remove(f.lamp);flashes.splice(i,1)}}
 for(let i=flecks.length-1;i>=0;i--){
   let f=flecks[i];f.t-=dt;f.v.y-=dt*f.gravity;f.p.addScaledVector(f.v,dt);
   if(f.t<=0||f.p.y<-3){flecks[i]=flecks[flecks.length-1];flecks.pop()}
 }
}
function renderEffects(){
 for(let i=0;i<flecks.length;i++){
   const m=flecks[i];m.p.toArray(coordinates,3*i);hues.set(m.c,4*i);
   hues[i*4+3]=Math.max(0,(m.r+m.growth*(m.d-m.t))*Math.min(1,m.t/m.d*3));
 }
 parts.setDrawRange(0,flecks.length);parts.attributes.position.needsUpdate=parts.attributes.tint.needsUpdate=true;
}
function vessel(key,x,z,yaw,speed,foe=false){
 const [w,l,draft,max]=specs[key],obj=place(key,x,0,z,yaw);
 let b={key,x,z,y:0,w,l,draft,obj,max,yaw,speed,throttle:max?speed/max:0,pitch:0,roll:0,turn:0,vy:0,vp:0,vr:0,hp:1,foe,dead:false,probes:[],path:[],wake:max?ribbon(scene):null};
 for(let j=0;j<4;j++)for(let k of [-1,1])b.probes.push({x:k*w*(j?.42:.33),z:(j/3-.5)*l*.8,depth:0,flood:0,tip:new V()});
 for(let j=0;j<82;j++)b.path.push({x:x+Math.sin(yaw)*j*.57,z:z+Math.cos(yaw)*j*.57,dx:Math.cos(yaw),dz:-Math.sin(yaw)});
 if(foe||key==='mine')targets.push(b);
 bodies.push(b);return b;
}
function release(b){
 scene.remove(b.obj);
 if(b.wake){scene.remove(b.wake.mesh);b.wake.mesh.geometry.dispose();b.wake.mesh.material.dispose()}
 bodies=bodies.filter(x=>x!==b);targets=targets.filter(x=>x!==b);
}
function resetScene(){
 for(let b of bodies.slice())release(b);
 for(let f of flashes)scene.remove(f.lamp);
 cruising=false;shots=[];flashes=[];flecks=[];age=0;time=2.22;reload=shudder=0;
 player=vessel(ships[index],0,0,0,6);
 vessel('patrol',-32,51,-1.67,3.8,true);
 vessel('tugboat',-63,-17,-.4,2.2,true);
 vessel('patrol',29,-72,1.36,4.2,true);
 for(let [x,z] of [[-23,-25],[-40,12],[41,-42],[-5,-82],[22,38]])vessel('mine',x,z,0,0);
 for(let [x,z] of [[12,24],[-13,-20],[-39,7],[23,-37]])vessel('crate',x,z,x,0);
 vessel('buoy',2,28,0,0);vessel('drum',23,29,.28,0);
 for(let i=0;i<118;i++){time+=1/60;for(let b of bodies)physics(b,1/60,true)}
 azimuth=2.23;elevation=.199;zoom=1;follow=false;aim=null;
 for(const b of bodies)if(b.wake)b.wake.update(b);
}
function swap(i){
 if(index===i)return;
 index=i;let b=player;release(b);player=vessel(ships[i],b.x,b.z,b.yaw,b.speed);
 Object.assign(player,{pitch:b.pitch,roll:b.roll,y:Math.max(-.9,b.y),throttle:b.throttle,path:b.path});reload=0;
 $$('.tabs button').forEach((one,j)=>one.classList.toggle('active',j===index));say(names[i]);sound('switch');
}
function physics(b,dt,settle=false){
 const isUser=b===player;
 if(!settle&&b.max){
   let steering=0;
   if(isUser){
     const gas=(keys.KeyW?1:0)-(keys.KeyS?1:0);
     steering=(keys.KeyD?1:0)-(keys.KeyA?1:0);
     if(gas||steering){follow=true;cruising=true}
     if(!cruising&&!capture&&age>2)b.throttle=Math.max(0,b.throttle-dt*.22);
     b.throttle=clamp(b.throttle+dt*gas*.58,-.38,1);
   }else{
     const delta=Math.atan2(b.x,b.z)-b.yaw,dist=Math.hypot(b.x,b.z);
     steering=dist>85?-clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*3,-1,1):.43+Math.sin(time*.23+b.w)*.49;
   }
   b.turn=mix(b.turn,steering,1-Math.exp(-dt*3.8));
   const desired=b.max*b.throttle*b.hp;
   if(isUser&&!cruising&&!capture&&age>4)b.speed*=Math.exp(-dt*1.5);
   b.speed+=dt*(desired*Math.abs(desired)-b.speed*Math.abs(b.speed)*settings.drag)*(.057*12/b.max);
   b.yaw-=dt*b.turn*clamp(b.speed*.1,-.72,1)*(b.key==='patrol'?.84:.52);
   b.x-=Math.sin(b.yaw)*b.speed*dt;b.z-=Math.cos(b.yaw)*b.speed*dt;
 }
 if(b.max&&!settle){
   for(let [x,z,r] of [[72,62,18],[-85,14,18],[-138,-93,32],[21,-160,25],[125,-33,21],[-24,151,20],[-112,89,22],[-66,115,8],[41,-55,4]]){
     const dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz),bound=r+b.l*.3;
     if(d<bound&&d>.001){
       b.x=x+dx*bound/d;b.z=z+dz*bound/d;b.speed*=.92;
       if(b.foe)b.yaw+=dt*1.5;
     }
   }
 }
 let sin=Math.sin(b.yaw),cos=Math.cos(b.yaw),ay=-9.8,ap=0,ar=0;
 const cp=Math.cos(b.pitch),sp=Math.sin(b.pitch),cr=Math.cos(b.roll),sr=Math.sin(b.roll);
 for(let i=0;i<8;i++){
   let p=b.probes[i],xx=p.x*cr+b.draft*sr,yy=p.x*sr-b.draft*cr,zz=p.z*cp+yy*sp;
   p.tip.set(b.x+cos*xx+sin*zz,b.y+yy*cp-p.z*sp,b.z-sin*xx+cos*zz);
   let h=sample(p.tip.x,p.tip.z,time);
   if(b.hp<.8){
     let limit=b.hp<.15?1:clamp((1-b.hp)*1.5-(i%2)*.37-Math.floor(i/2)*.09);
     p.flood=clamp(p.flood+dt*.15*(1-b.hp)/(1+(i%2)*1.7+i*.11),0,limit);
   }
   p.depth=clamp(h.h-p.tip.y,0,b.draft*2.2);
   let wet=clamp(p.depth/b.draft),dv=b.vy-p.z*b.vp+p.x*b.vr-h.vy;
   p.force=p.depth*9.8*settings.density/1025/b.draft*(1-p.flood);
   let f=(p.force-clamp(dv*(2.22+.65*Math.abs(dv))*settings.drag,-14,22)*wet)/8;
   ay+=f; ap-=p.z*f; ar+=p.x*f;
 }
 b.vy=clamp(b.vy+ay*dt,-8,8);b.y+=b.vy*dt;
 b.vp+=dt*(ap*10/b.l**2+.007*b.speed-(.92+1.72*Math.abs(b.vp))*b.vp*settings.drag);
 b.vr+=dt*(ar*8/b.w**2-.088*b.turn*b.speed-(.8+1.72*Math.abs(b.vr))*b.vr*settings.drag);
 b.pitch=clamp(b.pitch+b.vp*dt,-.76,.76);b.roll=clamp(b.roll+b.vr*dt,-1.48,1.48);
 b.obj.position.set(b.x,b.y,b.z);b.obj.rotation.set(b.pitch,b.yaw,b.roll,'YXZ');
 if(!settle&&b.max){
    b.wake.update(b);
    if(b.speed>2&&b.y>-2){
      for(let j=0;j<(isUser?5:2);j++){
        const s=rnd()<.5?1:-1,lateral=s*b.w*(.16+.17*rnd());
        const x=b.x-sin*b.l*.39+lateral*cos,z=b.z-cos*b.l*.39-lateral*sin;
        let h=sample(x,z,time).h;
        mote(new V(x,h+.02,z),new V(cos*s*(1+3*rnd()),rnd()*Math.min(b.speed*.66,5.6),-sin*s*2),.25+.46*rnd(),.08+.32*rnd(),[.86,.98,1]);
      }
    }
 }
}
function choose(){
 let best=155;
 aim=null;
 for(let b of targets){
   if(!b.hp)continue;
   let dist=Math.hypot(b.x-player.x,b.z-player.z);
   const pos=b.obj.position.clone().project(camera);
   if(pos.z>1||pos.z<0||Math.abs(pos.x)>(opened?.65:.96)||Math.abs(pos.y)>.85)dist*=2.9;
   if(dist<best){best=dist;aim=b}
 }
}
function shoot(){
 if(reload>0||player.hp<=0)return;
 choose();
 let b=player,base=aim?aim.obj.position.clone():b.obj.localToWorld(new V(0,0,-78));base.y+=.44;
 let side=Math.sign(b.obj.worldToLocal(base.clone()).x)||1;
 let ports=index===2?Array.from({length:6},(_,i)=>[3.62*side,2.84,-4.8+1.91*i]):index===1?[[0,2,-4.5]]:[[0,2.84,-7.68],[0,2.8,5.83]];
 for(let j=0;j<ports.length;j++){
   let p=b.obj.localToWorld(new V(...ports[j]));
   let goal=base.clone(),travel=1,vel;
   for(let k=0;k<6;k++){
     let offset=goal.clone().sub(p),r=Math.hypot(offset.x,offset.z),a=51*51;
     let theta=Math.atan2(a-Math.sqrt(Math.max(0,a*a-9.8*(9.8*r*r+2*offset.y*a))),9.8*r);
     travel=r/(51*Math.cos(theta));
     vel=offset.divideScalar(Math.max(.05,travel));vel.y+=4.9*travel;
     if(aim)goal.copy(base).add(new V(-Math.sin(aim.yaw),0,-Math.cos(aim.yaw)).multiplyScalar(aim.speed*travel));
   }
   let pivot=b.obj.getObjectByName(j?'AftTurret':'ForeTurret');
   if(pivot)pivot.rotation.y=Math.atan2(-vel.x,-vel.z)-b.yaw+(j?Math.PI:0);
   let muzzle=p.clone().addScaledVector(vel,.056);
   burst(muzzle,'muzzle');shots.push({p,v:vel,t:0});
 }
 reload=index===2?2.2:1.5;shudder=.2;fired++;sound('cannon',.81);
}
function strike(b,p,damage){
 b.hp=clamp(b.hp-damage);hits++;burst(p,'hit');sound('impact');
 if(b.hp<=0){
   kills++;
   if(b.key==='mine'){release(b);burst(p,'water');say('Mine cleared')}
   else{b.speed*=.35;say('Hull breached  /  Flooding');sound('bell')}
 }else say('Direct hit  /  '+Math.round(100*b.hp)+'% hull');
}
function combat(dt){
 reload=Math.max(0,reload-dt);shudder=Math.max(0,shudder-dt);
 if(keys.Space)shoot();
 for(let j=shots.length-1;j>=0;j--){
   let s=shots[j];s.t+=dt;s.v.y-=9.8*dt;s.p.addScaledVector(s.v,dt);
   mote(s.p.clone(),new V(),.19,.32,[1,.76,.25],0);
   let touch=false;
   for(let b of targets){
     if(!b.hp)continue;
     let p=b.obj.worldToLocal(s.p.clone());
     if(Math.abs(p.x)<b.w*.67&&Math.abs(p.z)<b.l*.54&&Math.abs(p.y)<(b.max?2.4:1.5)){
       strike(b,s.p,b.max?(index===2?.24:.43):1);touch=true;break;
     }
   }
   if(!touch&&s.p.y<sample(s.p.x,s.p.z,time).h){touch=true;burst(s.p,'water');sound('splash')}
   if(touch||s.t>6)shots.splice(j,1);
 }
 for(let b of targets.slice()){
   if(b.key==='mine'&&b.obj.position.distanceTo(player.obj.position)<player.w*.58+1.2){
     strike(b,b.obj.position,1);player.hp=clamp(player.hp-.42);shudder=.4;
   }
   if(b.y<-14)release(b);
 }
 if(player.y<-9||Math.hypot(player.x,player.z)>182){resetScene();say('Returned to the range')}
}
function step(dt){
 age+=dt;time+=dt;weather=mix(weather,+storm,1-Math.exp(-dt*2.35));
 for(let b of bodies)physics(b,dt);
 combat(dt);stepEffects(dt);
}
function say(s){$('#notify').textContent=s;cue=age+1.7}
function resize(){
 W=innerWidth;H=innerHeight;
 renderer.setPixelRatio(capture?1:Math.min(devicePixelRatio,1.45,Math.sqrt(2150000/(W*H))));
 renderer.setSize(W,H,false);
 overlay.width=W;overlay.height=H;particleMat.uniforms.height.value=canvas.height*1.27;
 camera.aspect=W/H;camera.updateProjectionMatrix();
}
function togglePanel(value=!opened){
 opened=value;$('#drawer').classList.toggle('closed',!opened);$('#inspect').classList.toggle('selected',opened);
}
function readSliders(){
 for(let el of $$('input')){
   let n=+el.value;settings[el.id]=n;
   el.style.setProperty('--value',(n-el.min)/(el.max-el.min)*100+'%');
   el.previousElementSibling.querySelector('output').textContent=el.id==='density'?n+' kg/m³':n.toFixed(2)+(el.id==='height'?' m':'');
 }
}
function skyMode(value=!storm){
 storm=value;$('#weather span').textContent=storm?'Stormy sunset':'Tropical noon';
 $('#height').value=storm?3.1:1.25;$('#steep').value=storm?.94:.72;readSliders();
}
function toggleProbe(value=!probes){
 probes=value;$('#probe').classList.toggle('on',probes);
}
async function soundMode(){
 muted=!muted;
 $('#soundmark').setAttribute('d',muted?'m16 9 6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14');
 $('#audio').title=muted?'Enable audio (M)':'Mute audio (M)';
 if(!muted){await audioStart();sound('switch')}
}
function flood(){player.hp=clamp(player.hp-.36);say(player.hp?'Port compartment flooding':'Hull lost  /  Abandon ship');sound('bell')}
function input(){
 const actions={KeyI:()=>togglePanel(),KeyV:()=>toggleProbe(),KeyF:flood,KeyL:()=>skyMode(),KeyM:soundMode,KeyR:()=>{resetScene();say('Range reset')},Digit1:()=>swap(0),Digit2:()=>swap(1),Digit3:()=>swap(2)};
 addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.code==='Space'||actions[e.code])e.preventDefault();
   if(!e.repeat){if(actions[e.code])actions[e.code]();if(e.code==='Space')shoot()}
   keys[e.code]=true;
 });
 addEventListener('keyup',e=>keys[e.code]=false);
 addEventListener('blur',()=>{for(let key in keys)keys[key]=false;pointer=null});
 canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,a:azimuth,h:elevation};orbit=false};
 canvas.onpointermove=e=>{
   if(!pointer)return;
   let x=e.clientX-pointer.x,y=e.clientY-pointer.y;
   if(Math.hypot(x,y)>4)orbit=true;
   if(orbit){follow=false;azimuth=pointer.a-x*.008;elevation=clamp(pointer.h+y*.005,.088,1.28)}
 };
 canvas.onpointerup=()=>{if(pointer&&!orbit)shoot();pointer=null};
 canvas.onpointercancel=()=>pointer=null;
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0008),.68,1.8)},{passive:false});
 $('#probe').onclick=actions.KeyV;$('#weather').onclick=actions.KeyL;$('#audio').onclick=actions.KeyM;$('#inspect').onclick=actions.KeyI;$('#fire').onclick=shoot;
 $('#reset').onclick=()=>{$('#density').value=1025;$('#drag').value=1;skyMode(false);sound('switch')};
 for(let el of $$('input'))el.oninput=readSliders;
 $$('.tabs button').forEach((el,i)=>el.onclick=()=>swap(i));
 for(let el of $$('#touch button')){
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.key]=true};
   el.onlostpointercapture=()=>keys[el.dataset.key]=false;
 }
 for(let i=0;i<8;i++)$('.probe-bars').append(document.createElement('i'));
 addEventListener('resize',resize);resize();readSliders();togglePanel(opened);
}
const daylight=new T.Color(0xe1f3ff),twilight=new T.Color(0xc6bde7),bright=new T.Color(0xfff3d8),late=new T.Color(0xff9152),fogDay=new T.Color(0xb0dbec),fogLate=new T.Color(0xd38a8e);
function positionCamera(){
 let b=player;
 const space=opened&&!clean&&W>=830?$('#drawer').offsetWidth+W*.023:0;
 const shape=(W-space)/H;
 const range=[33.6,21.2,37][index]*zoom*Math.max(1,1.36/shape);
 const focus=[2.19,1.63,5.21][index]+.55*b.y;
 let a=b.yaw+azimuth,planar=range*Math.cos(elevation);
 camera.position.set(b.x+Math.sin(a)*planar,Math.max(3.6,focus+range*Math.sin(elevation)),b.z+Math.cos(a)*planar);
 camera.position.y+=shudder*.58*Math.sin(time*164);
 camera.clearViewOffset();
 camera.setViewOffset(W,H,space*.47,0,W,H);
 camera.lookAt(b.x,focus,b.z);
 camera.updateMatrixWorld();
}
function world(){
 const b=player;
 env.tm.value=time;env.amp.value=settings.height;env.steep.value=settings.steep;env.weather.value=weather;
 env.keel.value.set(b.x,b.z,b.w,b.l);env.axis.value.set(Math.cos(b.yaw),-Math.sin(b.yaw));
 let j=0;
 for(let o of bodies)if(o!==b&&j<env.others.value.length)env.others.value[j++].set(o.x,o.z,o.w*(o.max?1.25:.86),clamp(1+o.y*.24));
 for(;j<env.others.value.length;j++)env.others.value[j].set(1000,1000,1,0);
 const dir=env.sunDir.value.set(mix(.54,-.67,weather),mix(.79,.155,weather),mix(-.42,.74,weather)).normalize();
 ambient.color.copy(daylight).lerp(twilight,weather);ambient.intensity=mix(1.81,1.03,weather);
 sun.color.copy(bright).lerp(late,weather);sun.intensity=mix(2.55,3,weather);
 sun.position.copy(b.obj.position).addScaledVector(dir,70);sun.target.position.copy(b.obj.position);
 scene.fog.color.copy(fogDay).lerp(fogLate,weather);
 ocean.sea.position.set(Math.round(b.x),0,Math.round(b.z));ocean.sky.position.copy(camera.position);
 birds.forEach((m,i)=>{
   let a=time*(.065+i*.0008)+i*1.62;
   m.position.set(Math.sin(a)*(48+i),13+Math.sin(i*7)*5+Math.sin(a*3),Math.cos(a)*61);
   m.rotation.y=a-Math.PI/2;m.rotation.z=Math.sin(a)*.42;m.scale.y=.7+.72*Math.sin(i+time*4);
 });
}
function screen(p){const a=p.clone().project(camera);return [(a.x+1)*W*.5,(1-a.y)*H*.5,a.z]}
function hud(){
 ctx.clearRect(0,0,W,H);
 if(clean&&!probes)return;
 const b=player;
 ctx.save();ctx.textAlign='center';ctx.lineWidth=1.55;
 ctx.shadowColor='#02172ed0';ctx.shadowBlur=4;
 if(probes){
   let top=[];
   for(let [i,p] of b.probes.entries()){
     let [x,y]=screen(p.tip),[u,v]=screen(p.tip.clone().addScaledVector(up,.42+p.force*.53));
     let color=p.force>0?'#64ffe2':'#ffc65c';
     ctx.strokeStyle=ctx.fillStyle=color;
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=2.4;ctx.stroke();
     ctx.beginPath();ctx.arc(x,y,5,0,TAU);ctx.fill();ctx.strokeStyle='#003d53';ctx.lineWidth=1.4;ctx.stroke();
     ctx.beginPath();ctx.moveTo(u,v-7);ctx.lineTo(u-5,v+4);ctx.lineTo(u+5,v+4);ctx.fill();
     ctx.font='bold '+Math.max(11,W*.0085)+'px Menlo,monospace';ctx.fillText((i+1).toString().padStart(2,'0'),u,v-13);
     top.push([x,y]);
   }
   ctx.setLineDash([5,4]);ctx.strokeStyle='#9efff8cf';ctx.beginPath();
   for(let i of [0,2,4,6,7,5,3,1,0])ctx.lineTo(...top[i]);ctx.stroke();ctx.setLineDash([]);
 }
 if(clean){ctx.restore();return}
 if(aim){
   const [x,y,z]=screen(aim.obj.position.clone().addScaledVector(up,aim.max?6.1:2.75));
   if(Math.abs(x-screen(b.obj.position)[0])>W*.06&&z<1&&y>94&&y<H-131&&x>25&&x<W-(opened?$('#drawer').offsetWidth+66:31)){
     ctx.strokeStyle=ctx.fillStyle='#ffb96c';ctx.lineWidth=1.9;
     ctx.beginPath();ctx.moveTo(x-6,y-6);ctx.lineTo(x,y);ctx.lineTo(x+6,y-6);ctx.stroke();
     ctx.font='bold '+Math.max(10,W*.0075)+'px Menlo,monospace';
     const text=(aim.max?'HOSTILE':'MINE')+'  '+Math.round(b.obj.position.distanceTo(aim.obj.position))+' m';
     let w=ctx.measureText(text).width+15;ctx.fillStyle='#08192cce';ctx.beginPath();ctx.roundRect(x-w/2,y-34,w,21,4);ctx.fill();ctx.fillStyle='#ffd28d';ctx.fillText(text,x,y-19);
   }
 }
 if(W>1110){
   const heading=(((-b.yaw/TAU*360)%360)+360)%360;
   const y=W*.021+9,x=W*.482;
   let step=clamp(W/356,3.4,5.8);
   ctx.font='bold 11px Menlo,monospace';ctx.fillStyle='#fff';
   for(let i=-180;i<=540;i+=5){
     const X=x+step*(i-heading);if(Math.abs(X-x)>W*.091)continue;
     ctx.globalAlpha=clamp(1.45-Math.abs(X-x)/(W*.073));
     ctx.fillRect(X,y,1.25,i%15?5:10);
     if(i%30===0&&Math.abs(X-x)>33)ctx.fillText(['N','','','E','','','S','','','W','',''][(i+360)%360/30]||((i+360)%360),X,y+24);
   }
   ctx.globalAlpha=1;ctx.fillStyle='#ffbf55';
   ctx.beginPath();ctx.moveTo(x-5,y-7);ctx.lineTo(x+5,y-7);ctx.lineTo(x,y);ctx.fill();
   ctx.fillStyle='#fff';ctx.font='bold 15px Menlo,monospace';ctx.fillText((Math.round(heading)%360).toString().padStart(3,'0')+'°',x,y+28);
 }
 ctx.restore();
 const degree=n=>(n*180/Math.PI).toFixed(1)+'°';
 $('#pitch').textContent=degree(b.pitch);$('#roll').textContent=degree(b.roll);
 $('#wet').textContent=b.probes.filter(p=>p.depth>.01).length+' / 8';
 $$('.probe-bars i').forEach((el,i)=>{let p=b.probes[i];el.style.background=p.flood>.3?'#ff8658':p.depth>.01?'rgba(95,248,222,'+clamp(p.depth/b.draft,.25,1)+')':'#39536a'});
 $('.speed').textContent=(Math.abs(b.speed)*1.944).toFixed(1);
 $('#hp').textContent=$('#health').style.width=Math.round(b.hp*100)+'%';
 $('#reload').textContent=reload?reload.toFixed(1)+' s':'Ready';$('#loaded').style.width=100*(1-reload/(index===2?2.2:1.5))+'%';
 $('#notify').style.opacity=cue>age?1:0;
}
function draw(){
 positionCamera();world();choose();renderEffects();renderer.render(scene,camera);hud();
}
let last=0,carry=0;
function loop(now){
 const dt=Math.min(.083,(now-last)/1000);last=now;carry+=dt;
 while(carry>=1/60){step(1/60);carry-=1/60}
 if(follow&&!pointer){azimuth+=Math.atan2(Math.sin(.38-azimuth),Math.cos(.38-azimuth))*(1-Math.exp(-dt*2.36))}
 draw();requestAnimationFrame(loop);
}
function status(){
 return {time,index,storm,probes,opened,muted,fired,hits,kills,settings:{...settings},hp:player.hp,x:player.x,z:player.z,y:player.y,roll:player.roll,pitch:player.pitch,speed:player.speed,yaw:player.yaw,wet:player.probes.map(p=>p.depth),bodies:bodies.length,triangles:renderer.info.render.triangles,frames:renderer.info.render.frame};
}
async function init(){
 await Promise.all(Object.keys(fleet).map(loadModel));
 landscape();gulls();input();resetScene();draw();
 $('#loading').remove();window.rangeStatus=status;
 if(!capture)requestAnimationFrame(loop);
}
init().catch(error=>{$('#loading').textContent=error.message;console.error(error)});
