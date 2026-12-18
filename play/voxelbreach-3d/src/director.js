'use strict';
// Each take has its own reset point so scrubbing uses the same simulation as playback.
const takes=[
 {start:0,weapon:0,rate:2,pre:0,events:[[46,0,16.45,2.7,10]],camera:u=>[[24-17*u,17.3+4*u,63-u*4.9],[0,7.88,3],41]},
 {start:150,weapon:0,rate:1.25,pre:317,events:[[21,0,15.45,2.68,11.73]],camera:u=>[[29-u*10,13.3+4*u,34+u*3.4],[13,7.23,9.8],44]},
 {start:304,weapon:2,rate:2.06,night:true,pre:184,events:[[1,2,-10.3,3,10.13]],camera:u=>[[-30+u*14,18.47-u*6,37.9-u*3],[-6.87,6.09,10],42]},
 {start:452,weapon:1,rate:1.49,pre:0,events:[[46,1,0,5.72,12.7],[141,1,-5.2,2.3,11.9]],camera:u=>[[-12+u*19,5.32+u*5.26,32-u*2.4],[0,5.65,11],41]},
 {start:592,weapon:1,rate:1.8,pre:0,mode:2,events:[[77,1,.08,3.53,26.7],[150,1,-.39,3.43,26.38],[187,1,3,1.6,32]],camera:u=>[[11+u*4.17,7.49+u*6.91,15.51-u*2.94],[.11,3.74,30],46]},
 {start:736,weapon:3,rate:1.36,pre:82,events:[[0,3,-17,.36,10],[26,3,16.35,.44,10]],camera:u=>[[15-u*10.7,16.26+u*3.4,53.66+u*5.36],[0,6.99,7],40]}
];
let directorTake=-1;
function renderTrailerFrame(i,total=900){
 const index=clamp(Math.floor(i*900/total),0,899),j=takes.findLastIndex(a=>a.start<=index),take=takes[j];
 const n=index-take.start,u=n/((takes[j+1]?.start||900)-take.start),end=Math.floor(take.pre+n*take.rate);
 if(j!==directorTake||ticks>end){
  directorTake=j;
  state.night=!!take.night;state.xray=false;
  start(take.mode||0);state.weapon=take.weapon;
  if(take.mode===2){
   foes[0].x=foes[0].side=0;foes[0].z=27.67;
   spawnFoe(1,34.5);foes[1].x=foes[1].side=4.13;
   spawnFoe(2,37.24);foes[2].x=foes[2].side=-4.3;
  }
 }
 while(ticks<end){
  for(let [at,w,x,y,z] of take.events)if(ticks===at){state.ready=0;launch(vec(x,y,z),w)}
  physics()
 }
 const [p,f,lens]=take.camera(u);
 camera.fov=lens;camera.aspect=16/9;camera.updateProjectionMatrix();camera.position.set(...p);camera.lookAt(...f);jitter();renderWorld();
 return {index,broken,chains,take:j,foes:foes.length,seconds:now()}
}
window.__renderTrailerFrame=renderTrailerFrame;
const master=document.createElement('canvas');master.width=1920;master.height=1080;
function titleFrame(i){
 if(i>119&&i<770)return canvas;
 const ctx=master.getContext('2d'),out=i>=770;
 ctx.drawImage(canvas,0,0);ctx.save();
 ctx.globalAlpha=clamp(out?(i-770)/34:(119-i)/24,0,1);
 let grad=ctx.createLinearGradient(0,0,0,1080);
 grad.addColorStop(0,out?'#07142882':'#07142800');grad.addColorStop(.51,out?'#091121a5':'#09112100');grad.addColorStop(1,out?'#080f22e9':'#080e20c7');
 ctx.fillStyle=grad;ctx.fillRect(0,0,1920,1080);
 ctx.translate(960,out?534:950);
 const scale=out?1+.07*(899-i)/129:.51;ctx.scale(scale,scale);
 ctx.shadowColor='#070a19';ctx.shadowBlur=16;ctx.shadowOffsetY=7;
 ctx.textAlign='center';ctx.font='bold 157px Georgia,serif';ctx.letterSpacing='-3px';ctx.lineJoin='round';
 let word='VOXELBREACH',size=ctx.measureText(word).width,tag=ctx.measureText(' 3D').width;
 function letters(t,x,y,gold){
  let g=ctx.createLinearGradient(0,y-122,0,y+7);
  g.addColorStop(0,gold?'#fff6b2':'#fff');g.addColorStop(.6,gold?'#ffbf40':'#fff1cb');g.addColorStop(1,gold?'#cd7121':'#ccab75');
  ctx.strokeStyle='#160f19';ctx.lineWidth=13;ctx.strokeText(t,x,y+3);ctx.fillStyle=g;ctx.fillText(t,x,y)
 }
 letters(word,-tag/2,0,false);letters(' 3D',size/2,0,true);
 ctx.font='bold 34px Arial';ctx.fillStyle='#fff2d9';ctx.letterSpacing='8px';
 ctx.fillText(out?'CASTLE SIEGE SANDBOX   /   18 .GLB MODELS':'CASTLE SIEGE  •  COLLAPSE PHYSICS',4,87);
 ctx.fillStyle='#ffc866';
 for(let s of [-1,1])ctx.fillRect(s*695-86,72,172,3);
 if(out){
  ctx.font='bold 40px Georgia, serif';ctx.letterSpacing='4px';ctx.fillText('Micky',1,-186);
  for(let s of [-1,1]){ctx.save();ctx.translate(s*123,-198);ctx.rotate(PI/4);ctx.fillRect(-7,-7,14,14);ctx.restore()}
 }
 ctx.restore();return master
}
