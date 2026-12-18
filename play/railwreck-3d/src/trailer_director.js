'use strict';
let studio=location.search.includes('studio');
const canvas=document.querySelector('#world');
const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:studio,powerPreference:'high-performance'});
if(!gl)throw Error('WebGL2 required');
const renderer=new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(47,16/9,.125,1630);
const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();
scene.add(sun,sun.target,hemi);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-66,right:66,bottom:-66,top:66,near:.2,far:310});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.056;sun.shadow.bias=-.000108;
const atmosphere={horizon:{value:new THREE.Color()},zenith:{value:new THREE.Color()},warm:{value:new THREE.Color()},direction:{value:V()},dusk:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1270,48,24),new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,uniforms:atmosphere,
  vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 ray;
    uniform vec3 horizon,zenith,warm,direction;uniform float dusk;
    float hash(vec2 xy){return fract(sin(dot(xy,vec2(34.51,79.214)))*34523.43);}
    void main(){
      vec3 d=normalize(ray);float h=max(0.,d.y);
      vec3 color=mix(horizon,zenith,pow(min(1.,h*1.52),.59));
      float sun=max(0.,dot(d,direction));
      color+=warm*(pow(sun,7.)*.36+pow(sun,220.)*.69+smoothstep(.9978,.9986,sun)*1.9);
      vec2 point=d.xz/(.01+h)*132.;
      color+=dusk*step(.986,hash(floor(point)))*(1.-smoothstep(.0,.19,length(fract(point)-.5)))*.83;
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
}));sky.renderOrder=-100;scene.add(sky);
const lamp=new THREE.SpotLight(0xffedaf,0,120,.385,.55,1.36),pool=new THREE.PointLight(0xffc36e,0,23,1.64);
scene.add(lamp,lamp.target,pool);
const lightData=[
  [0xffecd0,2.66,0xfffaff,0xb1a1a3,1.991,0xb0dcf3,.00237,0x2595df,0xffedc3,[.59,.91,.46]],
  [0xffa552,3.64,0xffc9cd,0xb4829d,1.888,0xffb782,.00283,0x524f98,0xffa041,[-.929,.251,-.389]],
  [0xa3c7ff,1.177,0x85a9ef,0x515374,.867,0x344561,.00317,0x041026,0x7788ab,[.221,.53,-.863]]
];
let lightMode=-1;
function lighting(mode){
  if(mode===lightMode)return;
  lightMode=mode;
  let [key,k,top,base,h,fog,density,zen,warm,pos]=lightData[mode];
  sun.color.setHex(key);sun.intensity=k;hemi.color.setHex(top);hemi.groundColor.setHex(base);hemi.intensity=h;
  atmosphere.horizon.value.setHex(fog);atmosphere.zenith.value.setHex(zen);atmosphere.warm.value.setHex(warm);
  atmosphere.direction.value.set(...pos).normalize();atmosphere.dusk.value=mode===2?1:0;
  scene.fog=new THREE.FogExp2(fog,density);lamp.intensity=[0,316,1459][mode];pool.intensity=[0,14,67][mode]
}
lighting(0);
landscape(scene);
const sim=new Simulation(scene,buildLine(scene));
const view=document.querySelector('#overlay'),ink=view.getContext('2d'),frame=document.createElement('canvas'),compose=frame.getContext('2d',{alpha:false});
let W,H,pixel;
function sizeView(){
  W=studio?1920:innerWidth;H=studio?1080:innerHeight;
  pixel=studio?1:Math.min(devicePixelRatio,1.6,1920/Math.max(W,H));
  renderer.setPixelRatio(pixel);renderer.setSize(W,H,false);
  view.width=Math.round(W*pixel);view.height=Math.round(H*pixel);
  ink.setTransform(pixel,0,0,pixel,0,0);camera.aspect=W/H;
  if(studio){frame.width=W;frame.height=H}
}
sizeView();addEventListener('resize',sizeView);
function flareMaterial(){
  const disc=document.createElement('canvas');disc.width=disc.height=128;
  const g=disc.getContext('2d'),fade=g.createRadialGradient(64,64,0,64,64,64);
  for(let [s,c] of [[0,'#fff7c6'],[.16,'#ffd374bf'],[.386,'#ff891446'],[1,'#ff460000']])fade.addColorStop(s,c);
  g.fillStyle=fade;g.fillRect(0,0,128,128);
  const map=new THREE.CanvasTexture(disc);map.colorSpace=THREE.SRGBColorSpace;
  return new THREE.SpriteMaterial({map,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})
}
const halo=flareMaterial(),lights=Array.from({length:12},()=>{
  let m=new THREE.Sprite(halo.clone());scene.add(m);return m
});
function glows(eye){
  let n=0;
  for(let t of sim.trains){
    const b=t.cars[0];
    if(eye.clone().sub(b.p).dot(b.axes[0])<b.h.x)continue;
    for(let s of [-1,1]){
      const m=lights[n++];
      m.position.copy(V(b.h.x+.174,(t.type?1.318:2.72)-b.h.y,t.type?s*.265:0).applyQuaternion(b.q).add(b.p));
      m.material.opacity=[.41,.863,1][lightMode];
      m.scale.setScalar([.86,1.744,3.149][lightMode])
    }
  }
  for(let f of sim.particles){
    if(f.style!==3||f.t>.778||f.spin<5.46||n>=lights.length)continue;
    const m=lights[n++];
    m.position.copy(f.p).lerp(eye,Math.min(.49,3.889/eye.distanceTo(f.p)));
    m.scale.setScalar(f.size*6);m.material.opacity=(1-f.t/.778)*.722
  }
  lights.forEach((m,i)=>m.visible=i<n)
}
function shot(eye,aim,fov=47,shake=0){
  if(shake>0)eye.add(V(Math.sin(sim.time*137),Math.cos(sim.time*87),Math.sin(sim.time*159)).multiplyScalar(shake));
  camera.position.copy(eye);camera.lookAt(aim);camera.fov=fov;camera.updateProjectionMatrix();
  sky.position.copy(eye);
  sun.position.copy(aim).addScaledVector(atmosphere.direction.value,139);sun.target.position.copy(aim);
  const l=sim.lead;
  lamp.position.copy(l.p).addScaledVector(l.axes[0],l.h.x+.246);
  lamp.target.position.copy(lamp.position).addScaledVector(l.axes[0],51);lamp.target.position.y-=3;
  pool.position.copy(lamp.position).addScaledVector(l.axes[0],2.41);
  glows(eye);sim.sync();renderer.render(scene,camera);
  ink.clearRect(0,0,W,H)
}
function screen(p){
  let v=p.clone().project(camera);
  return {x:(v.x*.5+.5)*W,y:(.5-v.y*.5)*H,seen:Math.abs(v.z)<1&&Math.abs(v.x)<1.12&&Math.abs(v.y)<1.13}
}
function rect(ctx,x,y,w,h,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function typeOn(ctx,s,x,y,style,color='#fff',align='left'){
  ctx.font=style;ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y)
}
function xray(){
  const g=ink,dark='rgba(7,18,32,.92)',labels=[];
  function fits(p,y,w){
    if(!p.seen||p.x<w/2||p.x>W-w/2||y<18||y>H-15)return false;
    if(labels.some(q=>Math.abs(q.y-y)<24&&Math.abs(q.x-p.x)<(q.w+w)*.5+3))return false;
    labels.push({x:p.x,y,w});return true
  }
  g.save();g.fillStyle='#04112466';g.fillRect(0,0,W,H);
  for(let j of sim.joints){
    const a=screen(j.a.p),b=screen(j.b.p),p=screen(j.a.p.clone().add(anchor(j.a,false)));
    if(!p.seen)continue;
    let color=j.snapped?'#ff694a':j.stress>.58?'#ffc033':'#70ffe1';
    g.strokeStyle=color;g.lineWidth=2;g.beginPath();
    if(!j.snapped&&a.seen&&b.seen){g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}
    g.stroke();
    if(!fits(p,p.y+34,66))continue;
    g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x,p.y+25);g.stroke();
    rect(g,p.x-33,p.y+24,66,20,4,dark);typeOn(g,j.snapped?'SNAP':(j.stress<.1?(j.stress*100).toFixed(1):Math.round(j.stress*100))+'% PULL',p.x,p.y+38,'bold 11px monospace',color,'center')
  }
  for(let c of sim.cars){
    let p=screen(c.p);
    if(!fits(p,p.y-30,76))continue;
    rect(g,p.x-38,p.y-41,76,23,5,dark);
    typeOn(g,Math.round(c.v.length()*3.6)+' km/h',p.x,p.y-25,'bold 12px monospace','#fff','center')
  }
  for(let d of sim.spans){
    const p=screen(V(d.x,-4.7,2.48));if(!fits(p,p.y+12,54))continue;
    rect(g,p.x-27,p.y,54,24,5,dark);
    typeOn(g,d.fallen?'GONE':Math.round(d.load)+' t',p.x,p.y+16,'bold 12px monospace',d.fallen?'#ff714c':d.load>85?'#ffc543':'#6de7ff','center')
  }
  g.restore()
}
// A seekable timeline. Replay only the fixed ticks between cuts.
const cuts=[0,144,270,390,558,786,900];
let previousCut=-1;
function filmState(i){
  let id=cuts.findLastIndex(x=>x<=i),local=i-cuts[id],u=local/(cuts[id+1]-cuts[id]);
  const [start,speed,kind,dual,light,rate]=[
    [-14,16,0,false,0,1.57],[-20,61.11,1,false,1,.584],[164,58,0,false,0,2],
    [-56,52,0,true,0,2],[6,13,0,false,0,2.49],[-4,16,0,false,1,.91]
  ][id];
  let tick=id===3&&local>57?114+Math.floor((local-57)*1.16):Math.floor(local*rate);
  if(id!==previousCut||sim.stepCount>tick){
    sim.reset(start,speed,kind,dual,111);previousCut=id;
    if(id===2)sim.blockade();
    if(id===4){sim.plant(-10);sim.plant(10)}
  }
  lighting(light);
  while(sim.stepCount<tick){
    if(id===4&&sim.stepCount===91)sim.detonate();
    sim.tick()
  }
  const glide=[0,1,5].includes(id)?(local*rate-tick)*speed*STEP:0;
  if(glide)for(let c of sim.cars)c.p.x+=glide;
  const x=sim.lead.p.x,shake=sim.shake*.552;
  if(id===0)shot(V(x+23-4*u,5.2+3*u,13+8*u),V(x-.941,1.78,0),40.5);
  if(id===1)shot(V(x+19-u*2,3.67+4.7*u,14+2*u),V(x-.82,1.47,0),41);
  if(id===2){
    let a=Math.min(247,x+5);
    shot(V(a+14-30*u,7.2+u*9.4,23+u*13.7),V(a,2.537,0),46,shake)
  }
  if(id===3){
    const q=clamp(u*1.6-.47,0,1);
    shot(V(-24+u*51,8.24+Math.sin(u*PI)*5,66-23*Math.sin(u*PI)+10*q),V(q*4,1.3+q*3.91,0),47,shake)
  }
  if(id===4)shot(V(21-37*u,12+u*13,51+8*u),V(0,1-20*u*u,0),45,shake);
  if(id===5)shot(V(x+22,4.59,12+u*11),V(x-1.765,1.55,0),43);
  if(glide)for(let c of sim.cars)c.p.x-=glide;
  return {id,u,tick,x,broken:sim.broken,snaps:sim.snaps,blasts:sim.blasts,hits:sim.hits}
}
function wordmark(g,x,y,h){
  g.save();g.translate(x,y);g.transform(1,0,-.135,1,0,0);
  g.font=h+'px Impact, "Arial Black", sans-serif';g.textAlign='left';
  g.shadowColor='#08122288';g.shadowOffsetY=h*.046;
  g.fillStyle='#fff8e9';g.fillText('RAILWRECK',0,0);
  g.fillStyle='#ffc127';g.fillText('3D',g.measureText('RAILWRECK').width+h*.101,0);
  g.restore()
}
function titleArt(g,id,u){
  const grad=g.createLinearGradient(0,540,0,1080);
  grad.addColorStop(0,'#05122900');grad.addColorStop(1,'#04101def');
  g.fillStyle=grad;g.fillRect(0,540,1920,540);
  g.save();g.translate(89,0);
  let t=1-Math.pow(1-clamp(u*9,0,1),4);g.translate(-62*(1-t),0);
  let copy=[
    ['Micky   /   3D PHYSICS & .GLB SERIES',''],
    ['APEX BULLET EXPRESS     /     220 KM/H','FULL THROTTLE'],
    ['04    /    CROSSING BLOCKADE','BLOCK THE LINE'],
    ['RUNAWAY JUNCTION CHAOS','TWO TRAINS.  ONE TRACK.'],
    ['60 M    /    TIMBER & STEEL','DROP THE BRIDGE'],
    ['Micky    /    PLAY IN BROWSER    +    16 .GLB MODELS','']
  ][id];
  for(let i=0;i<3;i++){
    g.save();g.translate(4+i*19,822);g.transform(1,0,-.28,1,0,0);g.fillStyle='#ffc02b';g.fillRect(0,0,12,29);g.restore()
  }
  typeOn(g,copy[0],79,847,'bold 30px Arial','#ffcd56');
  if(copy[1]){g.transform(1,0,-.094,1,92,0);typeOn(g,copy[1],-6,986,'141px Impact, "Arial Black", sans-serif','#fffcf1')}
  else wordmark(g,-6,996,157);
  g.restore()
}
window.__renderTrailerFrame=function(i,n=900,clean=false){
  if(!studio){studio=true;document.getElementById('hud').hidden=true;sizeView()}
  let info=filmState(clamp(Math.floor(i*900/n),0,899));
  compose.drawImage(canvas,0,0,1920,1080);
  if(!clean){
    compose.save();
    if(info.id===4)compose.globalAlpha=clamp((.717-info.u)*6,0,1);
    titleArt(compose,info.id,info.u);compose.restore()
  }
  return info
};
