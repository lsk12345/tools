'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const overlay=$('#overlay'),ctx=overlay.getContext('2d'),touch=matchMedia('(pointer: coarse)').matches;
const weaponTitles=['Counterweight giant trebuchet · 400 kg','Royal bombard · iron ball','Greek-fire pitch barrel volley','Sappers’ black-powder mine'];
let noticeTimer,prevTick=0,lag=0,pointerMode='',moved=false,viewStart=null;
const pointers=new Map();
function toast(text){
 clearTimeout(noticeTimer);
 $('#notice').textContent=text;$('#notice').classList.add('on');
 noticeTimer=setTimeout(()=>$('#notice').classList.remove('on'),1640)
}
function sync(){
 const c=state.mode===1;
 all('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.mode));
 all('#contractNav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.contract));
 all('#weapons button').forEach((b,i)=>b.setAttribute('aria-pressed',i===state.weapon));
 for(let k of ['slow','xray','night'])$('#'+k).setAttribute('aria-pressed',state[k]);
 $('#night i').innerHTML=icon(state.night?'sun':'moon');
 $('#audio').innerHTML=icon(state.muted?'muted':'sound');
 $('#audio').setAttribute('aria-pressed',!state.muted);
 $('#contractNav').hidden=!c;
 $('#shade').hidden=!state.paused;
 $('#result').hidden=!state.result;
 $('#legend').hidden=!state.xray;
 $('#legend').style.marginTop=c?'78px':'';
 $('#hints').innerHTML=state.slow?'<b>Bullet-time</b> &nbsp; × 0.2':'<b>Click</b> fire <span>◆</span> <b>Drag</b> orbit <span>◆</span> <b>Scroll</b> zoom';
 updatePanel()
}
function updatePanel(){
 let pct=1-broken/structuralCount,text=broken.toLocaleString('en-US')+' blocks fallen',title='Citadel integrity',metric=Math.ceil(pct*100)+'%';
 if(state.mode===1){
  const c=contracts[state.contract];pct=Math.max(0,objective());text=c.text;
  title=c.title;metric=state.remaining+' left'
 }else if(state.mode===2){
  title='Hold the Keep';text='Stop the engines at the bridge';pct=state.kills/wave.length;metric=state.kills+' / '+wave.length
 }
 $('#sub').textContent=title;$('#detail').textContent=text;$('#percent').textContent=metric;
 $('#meter div').style.width=pct*100+'%';
 if(state.result&&$('#result').hidden){
  let win=state.result==='Contract sealed',next=win&&state.contract<2;
  $('#result small').textContent=state.mode===1?'Contract '+(state.contract+1)+' / 3':state.kills+' of 8 engines stopped';
  $('#result h2').textContent=state.result;
  $('#result button').textContent=next?'Next contract':win?'Return to Free Siege':'Play again';
  $('#result button').onclick=()=>restart(next?1:win?0:state.mode,next?state.contract+1:state.contract);
  $('#result').hidden=false
 }
 let cooldown=Math.max(0,state.ready-ticks);
 $('#fire').disabled=!!(cooldown||state.result||!state.remaining);
 $('#fire span').style.transform='scaleX('+clamp(cooldown/[125,63,156,132][state.weapon],0,1)+')'
}
function restart(mode=state.mode,index=state.contract){
 start(mode,index);sync();setCamera();prevTick=performance.now();
 if(mode===1)toast('Contract '+(index+1)+' of 3');
 if(mode===0)toast('Citadel rebuilt')
}
function selectWeapon(i){
 state.weapon=i;if(i===3)aim.y=.32;else if(aim.y<.4)aim.y=3.49;
 sync();toast(weaponTitles[i])
}
function toggle(k){
 state[k]=!state[k];sync();
 if(k==='xray'){stressColors();toast(state[k]?'Masonry load & powder radii':'Stone view')}
 if(k==='slow')toast(state[k]?'Bullet-time  × 0.2':'Normal speed');
 if(k==='night')toast(state[k]?'Night thunderstorm':'Highland noon');
 if(k==='paused'){prevTick=performance.now();if(state[k])$('#close').focus()}
 ambient()
}
function changeZoom(factor){rig.distance=clamp(rig.distance*factor,14,84);setCamera()}
function pan(dx,dy){
 const scale=rig.distance/innerHeight*.92;
 rig.focus.x=clamp(rig.focus.x+scale*(-dx*cos(rig.yaw)-dy*sin(rig.yaw)),-19,19);
 rig.focus.y=clamp(rig.focus.y+dy*scale*.72,1,18);
 rig.focus.z=clamp(rig.focus.z+scale*(dx*sin(rig.yaw)-dy*cos(rig.yaw)),-16,39)
}
function project(pos){
 let a=pos.clone().project(camera);
 return [(a.x*.5+.5)*innerWidth,(-a.y*.5+.5)*innerHeight,a.z]
}
function ring(p,r,color,thickness){
 ctx.beginPath();ctx.arc(p[0],p[1],r,0,TAU);ctx.lineWidth=thickness;ctx.strokeStyle=color;ctx.stroke()
}
function targeting(){
 ctx.clearRect(0,0,innerWidth,innerHeight);
 if(state.xray){
  let locations=new Set();
  for(let n of blocks)if(n.live&&n.kind==='powder'&&!locations.has(n.site)){
   locations.add(n.site);const xy=project(n.p),r=Math.max(3,4.46*innerHeight/(2*Math.tan(camera.fov*PI/360)*camera.position.distanceTo(n.p)));
   if(xy[2]>1||r>innerHeight)continue;
   ctx.setLineDash([6,5]);ring(xy,r,'#ff654cee',1.6);
   ctx.fillStyle='#fa231821';ctx.fill();ctx.setLineDash([]);ring(xy,7,'#ffddb7',2);ctx.fillStyle='#e7371d';ctx.fill()
  }
 }
 if(state.mode===1&&!state.result){
  let targets=state.contract===2?[[-10.36,4,10],[10.36,4,10]]:[contracts[state.contract].where];
  for(let a of targets){
   let p=project(vec(...a));
   if(p[2]>1)continue;
   ctx.save();ctx.translate(p[0],p[1]-29+sin(now()*4)*3.8);ctx.beginPath();ctx.moveTo(-12,-7);ctx.lineTo(0,3);ctx.lineTo(12,-7);
   ctx.strokeStyle='#3c190f';ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle='#ffd457';ctx.lineWidth=4;ctx.stroke();ctx.restore()
  }
 }
 for(let a of foes){
  let p=project(vec(a.x,a.h+.85,a.z));if(p[2]>1)continue;
  ctx.fillStyle='#101529';ctx.fillRect(p[0]-30,p[1],60,8);
  ctx.fillStyle='#ed4c27';ctx.fillRect(p[0]-28,p[1]+2,56*a.hp/a.max,4)
 }
 if(state.result||state.paused||moved&&pointers.size)return;
 const f=trajectory(state.weapon,aim),target=project(f.b);
 if(target[2]>1)return;
 ctx.save();ctx.shadowColor='#28170dda';ctx.shadowBlur=3;
 if(ticks>=state.ready&&state.remaining){
  for(let j=1;j<25;j++){
   const t=(j+(now()*1.6)%1)/26,p=project(positionAt(f,t,fxPoint));
   if(p[2]>1)continue;
   ctx.fillStyle=j%3?'#fff5cec4':'#ffcd65';ctx.beginPath();ctx.arc(p[0],p[1],j%3?1.62:2.26,0,TAU);ctx.fill()
  }
 }
 ctx.translate(target[0],target[1]);ring([0,0],16,'#21110799',4);ring([0,0],16,'#ffdb92',2);
 for(let j=0;j<4;j++){
  ctx.rotate(PI*.5);ctx.fillStyle='#ffecc5';ctx.fillRect(-1.31,10,2.62,14)
 }
 ctx.rotate(PI/4);ctx.fillStyle='#fff3ba';ctx.fillRect(-3.3,-3.3,6.6,6.6);ctx.restore()
}
function fitOverlay(){
 let r=Math.min(devicePixelRatio,2);
 overlay.width=innerWidth*r;overlay.height=innerHeight*r;ctx.setTransform(r,0,0,r,0,0);
 setCamera()
}
function centerPointers(){
 let [a,b]=pointers.values();if(!b)return [a.x,a.y,0];
 return [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(b.x-a.x,b.y-a.y)]
}
function bindControls(){
 for(let el of all('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
 $('#weapons').innerHTML=tools.map((name,i)=>'<button title="'+weaponTitles[i]+'" aria-label="'+name+'"><kbd>'+(i+1)+'</kbd>'+illustration(i)+'<span>'+name+'</span></button>').join('');
 all('#weapons button').forEach((b,i)=>b.onclick=()=>selectWeapon(i));
 all('nav button').forEach((b,i)=>b.onclick=()=>{if(state.mode!==i||state.result)restart(i,0)});
 all('#contractNav button').forEach((b,i)=>b.onclick=()=>restart(1,i));
 for(let k of ['night','xray','slow'])$('#'+k).onclick=()=>toggle(k);
 $('#reset').onclick=()=>restart();
 $('#home').onclick=home;
 $('#fire').onclick=()=>launch();
 $('#plus').onclick=()=>changeZoom(.845);$('#minus').onclick=()=>changeZoom(1.184);
 $('#audio').onclick=()=>{toggle('muted');unlock()};
 for(let k of ['#help','#close','#resume'])$(k).onclick=()=>toggle('paused');
 $('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('Fullscreen unavailable in this window')}
 };
 if(!document.fullscreenEnabled)$('#full').hidden=true;
 addEventListener('pointerdown',unlock,{passive:true});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(state.paused)return;
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  pointerMode=pointers.size>1||e.button===2?'pan':'orbit';
  viewStart=centerPointers();moved=pointerMode==='pan'
 });
 canvas.addEventListener('pointermove',e=>{
  if(state.paused)return;
  if(!pointers.has(e.pointerId)){
   if(!pointers.size&&e.pointerType==='mouse')pick(e.clientX,e.clientY);
   return
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  let [x,y,d]=centerPointers(),dx=x-viewStart[0],dy=y-viewStart[1];
  if(!moved&&dx*dx+dy*dy<25)return;
  moved=true;
  if(pointerMode==='pan'){
   if(d>12&&viewStart[2]>12)changeZoom(viewStart[2]/d);pan(dx,dy)
  }else{
   rig.yaw-=dx*.006;rig.pitch=clamp(rig.pitch+dy*.005,-.075,1.38)
  }
  viewStart=[x,y,d];setCamera()
 });
 function lift(e){
  if(!pointers.delete(e.pointerId))return;
  if(!moved&&e.type==='pointerup'&&pointerMode==='orbit'){
   pick(e.clientX,e.clientY);launch()
  }
  if(pointers.size)viewStart=centerPointers();else moved=false
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=lift;
 addEventListener('wheel',e=>{if(state.paused)return;e.preventDefault();changeZoom(Math.exp(clamp(e.deltaY*.001,-.3,.3)))},{passive:false});
 addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  unlock();const k=e.key.toLowerCase();
  if(k==='escape'||k==='?'){toggle('paused');return}
  if(state.paused)return;
  if('1234'.includes(k)&&k.length===1)selectWeapon(+k-1);
  if(['v','t','l'].includes(k))toggle(({v:'xray',t:'slow',l:'night'})[k]);
  if(k==='r')restart();if(k==='home')home();
  if(k===' '){e.preventDefault();launch()}
  if(k==='+'||k==='=')changeZoom(.88);if(k==='-')changeZoom(1.13)
 });
 addEventListener('resize',fitOverlay);
 document.addEventListener('visibilitychange',()=>{prevTick=performance.now();if(context)document.hidden?context.suspend():unlock()})
}
function loop(ms){
 if(!state.paused&&!document.hidden){
  lag+=clamp((ms-prevTick)/1000,0,.089)*(state.slow?.2:1);
  while(lag>=step){lag-=step;physics()}
  setCamera();renderWorld();targeting();updatePanel();ambient()
 }
 prevTick=ms;requestAnimationFrame(loop)
}
boot();
if(studio){$('#hud').hidden=true}
else{
 bindControls();start();fitOverlay();sync();prevTick=performance.now();loop(prevTick)
}
