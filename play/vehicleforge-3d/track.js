'use strict';
const T=THREE, V=T.Vector3, PI=Math.PI, TAU=PI*2, {sin,cos,abs,min,max,sqrt}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
let seed=1541; function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const studio=!!window.renderShot&&location.search.includes('studio'), road=document.querySelector('#road'),dash=document.querySelector('#dash');
const gl=road.getContext('webgl2',{antialias:true,preserveDrawingBuffer:studio,alpha:false});
if(!gl){document.querySelector('#load').textContent='This track requires WebGL 2.';throw Error('WebGL 2 required')}
const renderer=new T.WebGLRenderer({canvas:road,context:gl,antialias:true,preserveDrawingBuffer:studio});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,16/9,.12,650);
scene.fog=new T.FogExp2(0xffb398,.0052);
const sun=new T.DirectionalLight(0xffe1be,2.65), skyLight=new T.HemisphereLight(0xfff3ff,0xd7b2fc,1.65);
scene.add(sun,sun.target,skyLight);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:1,far:122});
sun.shadow.mapSize.set(studio?2048:1024,studio?2048:1024);
sun.shadow.normalBias=.032;sun.shadow.bias=-.0002;sun.shadow.radius=2;
const assets={},matBank=new Map(),geos={};
function flat(c,lit=true){
 const key=c+'_'+lit;
 if(!matBank.has(key))matBank.set(key,lit?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c}));
 return matBank.get(key)
}
const carMats={
 Enamel:new T.MeshPhongMaterial({vertexColors:true,shininess:23,specular:0x424052}),
 Light:new T.MeshBasicMaterial({vertexColors:true}),
 Rubber:new T.MeshLambertMaterial({vertexColors:true})
};
carMats.Enamel.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
 float grazing=pow(1.0-max(0.,dot(normalize(vViewPosition),normal)),3.2);
 vec3 ref=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 outgoingLight+=grazing*vec3(.44,.32,.48)+smoothstep(.12,.22,ref.y)*(1.-smoothstep(.22,.64,ref.y))*vec3(.16,.11,.12);
 #include <opaque_fragment>`);
};
async function unpack([key,raw]){
 const gz=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
 const bytes=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const size=new DataView(bytes).getUint32(12,true);
 const file=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
 const attr=i=>{
  let a=file.accessors[i],v=file.bufferViews[a.bufferView],d=a.type==='SCALAR'?1:3;
  return new T.BufferAttribute(new (d===1?Uint16Array:Float32Array)(bytes,28+size+v.byteOffset,a.count*d),d)
 };
 const shapes=file.meshes.map(m=>m.primitives.map(p=>{
  let g=new T.BufferGeometry(),a=p.attributes;
  g.setAttribute('position',attr(a.POSITION));g.setAttribute('normal',attr(a.NORMAL));g.setAttribute('color',attr(a.COLOR_0));g.setIndex(attr(p.indices));
  const o=new T.Mesh(g,carMats[file.materials[p.material].name]);o.castShadow=o.receiveShadow=true;return o
 }));
 let root=new T.Group();
 for(const n of file.nodes){
  let part=new T.Group();part.name=n.name;part.position.fromArray(n.matrix,12);
  for(const m of shapes[n.mesh])part.add(m.clone());root.add(part)
 }
 assets[key]=root
}
const mesh=(geo,mat,parent=scene)=>{const obj=new T.Mesh(geo,mat);parent.add(obj);return obj};
const cube=new T.BoxGeometry(),matrix=new T.Object3D(),batches=new Map();
function batch(geo,col,x,y,z,w,h,l,rx=0,ry=0,rz=0,light=true,shadow=true){
 const id=geo.uuid+light+shadow;
 if(!batches.has(id))batches.set(id,{geo,light,shadow,list:[]});
 matrix.position.set(x,y,z);matrix.scale.set(w,h,l);matrix.rotation.set(rx,ry,rz,'YXZ');matrix.updateMatrix();
 batches.get(id).list.push([matrix.matrix.clone(),new T.Color(col)])
}
function block(col,x,y,z,w,h,l,ry=0,rz=0,rx=0,light=true,shadow=true){batch(cube,col,x,y,z,w,h,l,rx,ry,rz,light,shadow)}
function flush(){
 for(const {geo,light,shadow,list} of batches.values()){
  let inst=new T.InstancedMesh(geo,flat(0xffffff,light),list.length);
  for(let i=0;i<list.length;i++){inst.setMatrixAt(i,list[i][0]);inst.setColorAt(i,list[i][1])}
  inst.receiveShadow=light;inst.castShadow=shadow;scene.add(inst)
 }batches.clear()
}
function prop(name,x,z,angle=0,y=0){
 let ob=assets[name].clone();ob.position.set(x,y,z);ob.rotation.y=angle;scene.add(ob);return ob
}
let sky;
function backdrop(){
 sky=mesh(new T.SphereGeometry(535,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sunDir:{value:new V(-.485,.276,-1).normalize()}},
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;uniform vec3 sunDir;
 void main(){
 vec3 p=normalize(d);
 float h=max(0.,p.y); float r=length(p-sunDir);
 vec3 c=mix(vec3(1.,.71,.43),vec3(1.,.27,.22),smoothstep(-.02,.27,h));
 c=mix(c,vec3(.205,.094,.41),smoothstep(.18,.60,h));
 c=mix(c,vec3(.034,.042,.20),smoothstep(.39,1.,h));
 c+=vec3(1.,.58,.13)*exp(-7.*r)+vec3(1.2,1.3,.77)*(1.-smoothstep(.099,.101,r));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));
 sky.renderOrder=-100;
 const cone=new T.ConeGeometry(1,1,6),rock=new T.DodecahedronGeometry(1,0),cap=new T.CylinderGeometry(.76,1,1,7);
 block(0xbc6150,35,-1.12,-85,910,2,1000,0,0,0,true,false);
 for(let i=0;i<66;i++){
  let a=i*2.4,r=238+rnd()*87,h=24+rnd()*65;
  batch(cone,0x64406b,38+r*cos(a),h*.27-14,-85+sin(a)*(r+85),52+rnd()*83,h*1.66,71,0,a,0,true,false)
 }
 for(let i=0;i<98;i++){
  let a=i*2.3999,r=121+rnd()*96,x=38+r*cos(a),z=-85+sin(a)*(r+170),h=10+rnd()**2*39;
  let w=8+rnd()*27;
  if(abs(x-38)<86&&z>-304&&z<136)continue;
  batch(cap,0x9a4750,x,h*.43-2,z,w,h*.94,w*.84,0,a,0,true,false);
  batch(cap,0xe27649,x,h*.895-2,z,w*.793,h*.105,w*.69,0,a,0,true,false);
  batch(cap,0xb74d38,x,h-2,z,w*.745,h*.15,w*.64,0,a,0,true,false);
  for(let k=0;k<5;k++)batch(rock,0xb05d56,x+rnd()*34-17,0,z+rnd()*38-19,17,h*.46,16,0,k,.17,true,false)
 }
 for(let i=0;i<860;i++){
  let x=rnd()*275-99,z=rnd()*460-319,dx=x-38,dz=z-clamp(z,-244,70);
  if(abs(Math.hypot(dx,dz)-38)<19)continue;
  let s=1.5+rnd()**2*8;
  if(abs(x-38)<18&&dz===0)s*=.45;
  if(i%3===0)batch(rock,0xe69361,x,0,z,s*.83,s*.45,s,0,s,s*.054);
  else{
   block(0x382138,x,s*.23,z,.2,s*.47,.2);
   batch(cone,0x272641,x,s*.53,z,s*.223,s*.84,s*.223,0,i,0);
   batch(cone,0x323651,x,s*.776,z,s*.177,s*.673,s*.177,0,i,0)
  }
 }
 for(let i=0;i<105;i++){
  let a=i*2.4;
  batch(rock,i%3?0xffac88:0xffd69d,320*cos(a),47+rnd()*87,-95+330*sin(a),15+rnd()*61,.35+rnd()*1.29,8+rnd()*18,0,-a+PI/2,0,false,false)
 }
}
const lemon=0xe0ff27,ink=0x171626,red=0xf32e43;
function surface(){
 let m=new T.MeshLambertMaterial({color:0x45405a});
 m.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 wp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n wp=(modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader='varying vec3 wp;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   vec2 st=floor(wp.xz*vec2(13.,5.));
   float n=fract(52.982*fract(dot(st,vec2(.06711056,.00583715))));
   float d=length(vec2(wp.x-38.,wp.z-clamp(wp.z,-244.,70.)))-38.;
   float skid=abs(sin((d+1.3*sin(wp.z*.14+wp.x*.023))*1.61));
   float tire=(1.-smoothstep(.18,.46,skid))*(1.-smoothstep(2.,8.,abs(d)));
   diffuseColor.rgb*=.905+n*.16-.31*tire;
   diffuseColor.rgb+=vec3(.017,.005,.011)*smoothstep(5.,11.,abs(d));
  `)
 };
 for(let x of [0,76]){
  let o=mesh(new T.BoxGeometry(24,.15,314),m);o.position.set(x,-.075,-87);o.receiveShadow=true
 }
 for(let z of [70,-244]){
  let o=mesh(new T.RingGeometry(26,50,85,1,z===70?PI:0,PI),m);o.rotation.x=-PI/2;o.position.set(38,0,z);o.receiveShadow=true
 }
 function strip(x,z,a,k,dl,curve){
  const piece=(off,h,y,w,l,c,angle=0,lit=true)=>block(c,x+off*cos(a),y,z-off*sin(a),w,h,l,a+angle,0,0,lit,false);
  if(!curve&&k%2===0)piece(0,.012,.004,.152,3.8,0xf6e8d3);
  for(let s of [-1,1]){
   let len=dl*(curve?1+s*curve/38:1);
   piece(9.38*s,.02,.003,.191,len+.05,0xfff1da);
   piece(10.25*s,.11,.035,1.31,len+.042,k%2===0?red:0xefecee);
   piece(11.6*s,1.03,.49,.728,len+.07,k%6<3?ink:0x36344a);
   piece(11.58*s,.145,.967,.771,len+.06,k%6<3?lemon:0xfff1db);
   if(k%4===0){
    piece(11.19*s,.37,.556,.04,.68,lemon,0,false)
   }
  }
 }
 for(let j=0;j<79;j++){
  for(let x of [0,76])strip(x,70-(j+.5)*314/79,0,j,314/79,0)
 }
 for(let s of [-1,1])for(let k=0;k<44;k++){
  let a=(k+.5)*PI/44;
  strip(38-38*cos(a),(s===1?70:-244)+38*sin(a)*s,a*s,k,38*PI/44,-1)
 }
 for(let z of [17,-232]){
  for(let j=-12;j<12;j++)for(let k=0;k<2;k++)block((j+k)%2?0xf7f4e7:ink,j*.8+.4,.012,z+k*.8,.8,.014,.8,0,0,0,true,false)
 }
 for(let z=22;z<68;z+=10)for(let s of [-1,1]){
  let x=s*4.4,t=z+s*2.5;
  block(0xffffff,x,.006,t,3.4,.013,.122,0,0,0,true,false);
  for(let k of [-1,1])block(0xffffff,x+k*1.65,.006,t+.62,.11,.012,1.25,0,0,0,true,false)
 }
 prop('timing_gantry',0,17);prop('nitro_gate',0,-83);
 prop('launch_ramp',0,-133);
 for(let j=0;j<9;j++)for(let s of [-1,1]){
  let z=-25-j*4-(j%3===0?s*.69:0);
  block(ink,s*2.23,.063,z,4.41,.219,1.432);
  block(j%2?0xf33341:0xfffbdf,s*2.23,.165,z,4.41,.106,.698)
 }
}
function sign(text,x,y,z,w,h,a=0,bg='#171723',fg='#e3ff26',size=95){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=192;
 let c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,1024,192);c.fillStyle=fg;c.textAlign='center';
 c.font='italic 1000 '+size+'px "Arial Black",Arial';c.fillText(text,512,96+size*.358,980);
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let panel=mesh(new T.BoxGeometry(w,h,.08),new T.MeshBasicMaterial({map:tex}));panel.position.set(x,y,z);panel.rotation.y=a
}
function details(){
 sign('N I T R O     / / /',0,4.65,-82.572,9.42,1.19,0,'#101427','#56fff9',124);
 for(let z of [58,1,-63,-90,-151,-212]){
  for(let s of [-1,1]){
   let x=s*15.25;
   block(ink,x,5.45,z,.217,10.9,.217);
   block(ink,x,10.7,z,3.87,1.17,.189);
   for(let j=-2;j<3;j++)block(0xfffada,x+j*.73,10.7,z,.61,.879,.27,0,0,0,false,false)
  }
 }
 for(let z of [38,5,-45,-117,-174,-234]){
  for(let s of [-1,1]){
   for(let i=0;i<4;i++){
    let x=s*12.1,t=z-i*5,h=5.69-i*.42;
    block(ink,x,h*.5,t,.077,h,.087);
    block(i%2?ink:lemon,x+s*.076,h*.61,t,1.05,h*.732,.089,s*.87,-s*.114,0,false);
    for(let j=-1;j<=1;j++)block(i%2?lemon:ink,x+s*.076,h*.61+j*.38,t+.074,1.077,.166,.097,s*.87,s*.31,0,false)
   }
  }
 }
 for(let j=0;j<2;j++){
  let z=j?-110:25,x=j?22:-22,s=j?-1:1;
  for(let k=0;k<7;k++){
   block(k%2?0x343450:0x211e32,x-s*(5-k),k*.434,z,1.36,k*.891+.552,54);
   for(let i=0;i<50;i++)block([lemon,red,0xecd4cc,0xff7d2f,0x37375c][Math.floor(rnd()*5)],x-s*(5-k),k*.885+.626,z+i-25,.491,.5+rnd()*.5,.543)
  }
  block(ink,x,9,z,12,.559,56,0,-s*.14);
  block(lemon,x+s*6,8.18,z,.181,.435,56);
  for(let k=-2;k<3;k++)block(ink,x-s*2,4.5,z+k*12,.367,9,.359)
 }
 for(let x of [-12,12,64,88])for(let j=0;j<8;j++){
  let z=57-39*j;
  sign(j%3===0?'VEHICLEFORGE    / / /':j%3===1?'‹‹‹   PROVING GROUNDS   ›››':'Micky     /     0 7',x,1.81,z,15,1.85,PI/2,j%2?'#dfff25':'#181526',j%2?'#171525':'#fffbf4')
 }
 for(let s of [1,-1])for(let k=0;k<13;k++){
  let a=(k+.5)*PI/13,x=38-51*cos(a),z=(s==1?70:-244)+51*sin(a)*s;
  sign(s==1?'‹‹‹‹‹':'›››››',x,2.46,z,10.7,2.73,PI/2+s*a,'#171524','#e2ff32',189)
 }
 for(let i=0;i<4;i++){
  let z=[-22,-119,-194,-244][i];sign(['01    BUMP BOARD','02    MEGA JUMP','03    IMPACT','04    HAIRPIN'][i],-8.77,2.75,z,4.4,1.18,.22,'#201a31','#ffefce',107);
  block(ink,-10,1.46,z,.14,2.93,.14)
 }
 for(let j=0;j<10;j++){
  let x=j%2?65:87,z=55-j*29;
  prop('streetlamp',x,z,x==87?PI:0)
 }
 flush()
}
function followLight(x,z){
 const tx=Math.round(x),tz=Math.round(z);
 sun.position.set(tx-27,42,tz+19);sun.target.position.set(tx,0,tz);sky.position.copy(cam.position)
}
