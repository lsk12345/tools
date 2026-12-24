'use strict';
// Each cut starts with a freshly seeded block. Frame seeks replay the same physics steps.
const cuts=[0,114,254,450,590,766,900];
const aqua='#55fff4',paper='#f7fdff',hotPink='#ff3264';
let lastCut=-1,lastMovie=-1,tape,film,contactCanvas,adCanvas;
function movieAction(s,k,j){
 const strike=(p,t=1,origin=v(-16,43,61))=>s.fire(new T.Ray(origin,v().subVectors(p,origin).normalize()),t);
 if(k===0){
  if(j===57)strike(v(-19,27,7));
  if(j===79)strike(v(17,27,7))
 }
 if(k===1){
  if(j===9)strike(v(-16.94,26.96,7),3,v(-13,29,38))
 }
 if(k===2){
  if(j===8||j===29)strike(s.rigs[0].legs[j===8?0:1].p)
 }
 if(k===3){
  if(j===0){strike(v(-6,25.18,3.8),4);strike(v(6,25.18,3.8),4)}
  if(j===17)s.detonate()
 }
 if(k===4){
  if(j===0){
   s.dusk=true;
   strike(v(12.42,15.5,6.61),4,v(13,26,51));
   strike(v(-12.42,21,6.61),4,v(-17,29,51));
   strike(v(0,25,3.6),4)
  }
  if(j===16)s.detonate()
 }
 if(k===5){
  if(j===0)strike(v(18,27,7),3,v(10,32,48));
  if(j===29)strike(v(-18,26,7),3);
 }
}
function advanceCut(s,k,j){
 let slow=((k===1&&j>33)||(k===2&&j>93&&j<146)||(k===3&&j>27&&j<71)||(k===5&&j>31));
 let steps=slow?(k===1||k===5?(j%5<3?1:0):1):k===4?3:2;
 movieAction(s,k,j);for(let n=0;n<steps;n++)s.update()
}
function stage(s,k,t,j){
 let a,b,fov=45;
 if(k===0){
  a=[-26+t*22,49-13*t,60-t*4];b=[0,29.6,0]
 }else if(k===1){
  a=[-6.37-12*t,26.1+6.4*t,29+9*t];b=[-17.8,26.7,4];fov=50
 }else if(k===2){
  let turn=clamp((j-29)/146,0,1);
  a=[-24+25*t,43.1-t*13,31+t*13];b=[-14+11*turn,40-15*turn,1];fov=43+8*t
 }else if(k===3){
  a=[-6+13*t,2.25+1.7*t,24+3*t];b=[0,27-8*t,1];fov=51
 }else if(k===4){
  a=[27-24*t,43-18*t,61-1*t];b=[0,26-10*t,1];fov=47
 }else{
  a=[-18+5*t,39+3*t,60];b=[0,29.2,0];fov=45
 }
 const eye=world.camera;eye.fov=fov;eye.updateProjectionMatrix();eye.position.set(...a);
 const shake=s.kick*.19;
 eye.position.x+=Math.sin(j*2)*shake;eye.position.y+=Math.cos(j*2.3)*shake;
 eye.lookAt(...b);eye.updateMatrixWorld();world.draw(s)
}
function shade(b,w,y,h,opacity,top=false){
 const g=b.createLinearGradient(0,top?y+h:y,0,top?y:y+h);
 g.addColorStop(0,'rgba(2,6,20,0)');g.addColorStop(1,'rgba(2,6,20,'+opacity+')');
 b.fillStyle=g;b.fillRect(0,y,w,h)
}
function markBrand(b,x,y,scale=1){
 b.save();b.translate(x,y);b.scale(scale,scale);
 poly(b,[0,29,19,4,53,4,46,13,24,13,12,29,16,39,37,39,30,48,8,48],aqua);
 poly(b,[18,30,28,17,49,17,42,26,31,26,28,30,41,30,37,35,20,35],paper);
 b.restore()
}
function wordmark(b,x,y,width){
 b.save();b.translate(x,y);b.font='900 100px Arial Black,Arial,sans-serif';
 const left=b.measureText('CYBER').width-3,right=b.measureText('BREACH').width,total=left+right+148;
 let s=width/total;
 b.scale(s,s);b.transform(1,0,-.19,1,0,0);
 b.shadowColor='#02051ccc';b.shadowBlur=19*s;b.shadowOffsetY=7*s;
 label(b,'CYBER',0,0,100,paper);
 label(b,'BREACH',left,0,100,aqua);
 b.shadowBlur=b.shadowOffsetY=0;
 b.fillStyle=aqua;b.fillRect(left+right+8,-71,124,71);
 label(b,'3D',left+right+19,-14,63,'#051426');b.restore()
}
function filmType(b,s,k,j,t,w,h){
 const enter=1-(1-Math.min(1,j/17))**4;
 shade(b,w,h*.53,h*.47,.96);shade(b,w,0,h*.16,.47,true);
 if(k===0||k===5){
  b.save();b.translate(0,(1-enter)*56);b.globalAlpha=enter;
  const left=103;
  markBrand(b,left+4,745,1.08);
  label(b,'MICKY  3D PHYSICS  &  .GLB  SERIES',left+81,785,28,paper,'Menlo,monospace');
  wordmark(b,left,944,1610);
  if(k===5)label(b,'PLAY THE SANDBOX     /     FULL SOURCE     /     16 .GLB MODELS',left,1017,31,aqua,'Menlo,monospace');
  else label(b,'NEON SKYSCRAPER DEMOLITION',left,1017,33,paper,'Menlo,monospace');
  b.restore()
 }else{
  const titles=['','EMP SHOCKWAVE','12-TON DROP','BRIDGE BREACH','TOWER COLLAPSE'];
  const sub=['','16 m blast radius','Sever both supports','Detonate linked charges','Cut the load columns'];
  b.save();b.globalAlpha=enter;b.translate(93-(1-enter)*80,0);
  streak(b,17,840,17,12,54,hotPink);streak(b,38,840,17,12,54,hotPink);
  label(b,'0'+k+'   /   '+sub[k],75,881,33,aqua,'Menlo,monospace');
  b.transform(1,0,-.17,1,164,0);label(b,titles[k],0,991,97,paper);b.restore();
  b.save();b.textAlign='right';label(b,String(s.cracks).padStart(3,'0'),1818,946,70,aqua,'Arial Black,sans-serif','right');
  label(b,'PANES BROKEN',1818,989,26,paper,'Menlo,monospace','right');b.restore();
  markBrand(b,85,52,1.23);label(b,'MICKY',165,98,30,paper);
 }
 if(k>0&&j<6){
  let x=w*(j/5);
  streak(b,x+357,0,331,50,h,aqua);
  streak(b,x+96,0,331,231,h,'#030b1a');
  streak(b,x+12,0,331,22,h,hotPink)
 }
 if(k===5&&j>120){b.fillStyle='rgba(1,6,17,'+clamp((j-120)/13,0,1)+')';b.fillRect(0,0,w,h)}
}
function filmFrame(frame,number=900){
 const idx=clamp(Math.floor(frame*900/number),0,899);
 let k=0;while(idx>=cuts[k+1])k++;
 const j=idx-cuts[k],t=j/(cuts[k+1]-cuts[k]-1);
 if(k!==lastCut||lastMovie>idx||!tape){
  tape=new Sim();lastCut=k;lastMovie=cuts[k]-1
 }
 for(let q=lastMovie+1;q<=idx;q++){
  advanceCut(tape,k,q-cuts[k]);tape.events.length=0
 }
 lastMovie=idx;
 if(!film)film=surface(1920,1080,()=>{});
 const b=film.getContext('2d');
 stage(tape,k,t,j);b.drawImage(world.canvas,0,0,1920,1080);
 filmType(b,tape,k,j,t,1920,1080);
 return film
}
window.__renderTrailerFrame=function(i,n=900){
 const c=filmFrame(i,n);
 if(!c.isConnected){
  c.id='trailer';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:20;pointer-events:none';document.body.appendChild(c)
 }
 return c
};
window.__trailerSound=async function(){
 const ctx=new OfflineAudioContext(2,15*48000,48000),out=new SoundField(ctx);
 for(let k=0;k<cuts.length-1;k++){
  const s=new Sim();
  out.weather(k===4,cuts[k]/60);
  for(let f=cuts[k];f<cuts[k+1];f++){
   advanceCut(s,k,f-cuts[k]);
   for(let [name,vol] of s.events)out.fx(name,vol*.83,f/60);
   s.events.length=0
  }
 }
 out.bus.gain.setValueAtTime(.76,14.77);out.bus.gain.linearRampToValueAtTime(0,15);
 const src=await ctx.startRendering(),dst=new Int16Array(src.length*2);
 for(let j=0;j<2;j++){
  const pcm=src.getChannelData(j);
  for(let k=0;k<src.length;k++)dst[k*2+j]=Math.round(clamp(pcm[k],-1,1)*32760)
 }
 let bytes=new Uint8Array(dst.buffer),text='';
 for(let j=0;j<bytes.length;j+=8192)text+=String.fromCharCode(...bytes.subarray(j,j+8192));
 return btoa(text)
};
