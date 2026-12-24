'use strict';
const $=id=>document.getElementById(id);
const icons={
 sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 help:'<circle cx="12" cy="12" r="9.2"/><path d="M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.1"/>',
 modes:'<path d="m12 2 10 5-10 5L2 7zm-10 9 10 5 10-5M2 15l10 5 10-5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 cam:'<rect x="2" y="5" width="13" height="14" rx="2"/><path d="m15 10 7-4v12l-7-4z"/>',
 time:'<circle cx="12" cy="13.5" r="8.5"/><path d="M10 2h4m-2 0v3m6.3 2.5L20 6m-8 7.5 3.5-4"/>',
 ray:'<path d="M2 9V3h6m8 0h6v6m0 6v6h-6M2 15v6h6M1 12h22m-11-5-5 3m5-3 5 3m-10 4 5 3 5-3"/>',
 light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5m0-14.2-1.5 1.5M6.4 17.6l-1.5 1.5"/>',
 reset:'<path d="M3 4v6h6M3.6 9A9 9 0 1 1 4 16"/>',
 pane:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 0-1 7 3 2-3 3 1 8M3 7l8 4m3 0 7-4"/>',
 shot:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 2v8H5"/>',
 drag:'<path d="M2 12h20M12 2v20M5 9l-3 3 3 3m14 0 3-3-3-3M9 5l3-3 3 3M9 19l3 3 3-3"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 vault:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="4"/><path d="M12 6v2m0 8v2m-6-6h2m8 0h2"/>',
 shield:'<path d="m12 2 9 4v6c0 5-6 9-9 10-3-1-9-5-9-10V6zM8 12l3 3 5-6"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>';
const logo='<svg viewBox="0 0 54 52" aria-hidden="true"><path fill="#4cf8f4" d="M0 29 19 4h34l-7 9H24L12 29l4 10h21l-7 9H8z"/><path fill="#fff" d="m18 30 10-13h21l-7 9H31l-3 4h13l-4 5H20z"/></svg>';
const gear=[
 '<path d="m5 23 13-6h17l5-3h31l4 3h16v5H74l-4 3H52l-3 3H36l-7 9h-8l3-10h-9L5 33zm73-9h13v2H78zM40 8h17v5H40zm-6 1h5v3h-5zm26 1h6v3h-6zM93 17h14v5H93zM41 29h9l2 6h-8z"/><path fill="#092535" d="M53 17h18v3H53zm-25 3h15v2H28zm-14 2h8v2h-8z"/>',
 '<path d="M18 15h13l5-4h26l4 5h12v8H59l-5 3H40l-9 10h-9l5-12H16zm61 2h7l6-8 10-3-6 6h-3l-3 7 5 7h4l6 6-12-3-8-7h-6zM42 8h14v2H42z"/><circle cx="48" cy="21" r="10" fill="#0d263b"/><circle cx="48" cy="21" r="8"/><circle cx="48" cy="21" r="4" fill="#0d263b"/>',
 '<path d="M42 8h23l1 4H43zM47 3h15v4H47zM43 14h22l4 5v11l-6 6H45l-6-6V19zm24-7 10 3 4 14-3 1-5-12-6-2z"/><path d="m49 23 9-8-2 6h5l-10 11 2-8z" fill="#0d263b"/><path d="M30 17q-4 7 0 14m5-11q-2 4 0 8m48-12q4 7 0 14" stroke="currentColor" stroke-width="2" fill="none"/>',
 '<path d="M30 11h46l5 5v16l-4 4H30l-5-4V16zm1-4h14v3H31z"/><path stroke="currentColor" stroke-width="2.4" d="M41 10C45-3 70 0 68 12M55 12q18-19 26 2" fill="none"/><path fill="#0d263b" d="M33 11h5v25h-5zm35 0h5v25h-5zM42 16h22v13H42z"/><path d="M45 19h16v5H45zm0 7h6v1h-6z"/>'
];
const modes=['Free Sandbox','Precision Heist','Drone Siege'],cams=['Heli-Orbit','Street Level','Bridge Action','Free Orbit'];
const weaponNames=['Rail Rifle','Grapple Winch','EMP Grenade','Breach Charge'];
const details=['Pierce glass and columns','Choose an object, then an anchor','Break glass within 16 m','Plant charges, then press Space'];
function control(id,k,caption,key=''){
 return '<button id="'+id+'" aria-label="'+caption+'" data-tip="'+caption+'">'+svg(k)+(key?'<kbd>'+key+'</kbd>':'')+'</button>'
}
function renderHUD(){
 $('hud').innerHTML=`
 <header><div class="brand">${logo}<div><div class="titleline">CYBER<span>BREACH</span><small>3D</small></div><div class="by">Micky 3D Physics &amp; .GLB Series</div></div></div>
 <div class="modebox"><button id="choose" aria-label="Switch game mode" aria-expanded="false" class="mode">${svg('modes')}<span id="modeName">Free Sandbox</span>${svg('down')}</button>
 <div id="modes" hidden>${['Free Skyline Sandbox','Precision Heist Demolition','Drone Siege Defense'].map((s,i)=>'<button id="mode'+i+'">'+svg(['modes','vault','shield'][i])+'<span>'+s+'<small>'+['Unlimited demolition','Extract the vault in 3 shots','Protect the bridge for 60 seconds'][i]+'</small></span></button>').join('')}</div></div>
 <div class="actions">${control('audio','sound','Toggle sound · M')+control('help','help','Controls · H')+control('pause','pause','Pause · P')}</div></header>
 <div id="markers"></div><div id="reticle"><i></i><span id="target"></span></div>
 <div id="mission" class="objective" hidden></div>
 <div id="slow" hidden>0.20× &nbsp; BULLET TIME</div><div id="scanInfo" hidden>STRUCTURAL X-RAY<br><b>■ Glass</b> &nbsp; <span>■ High load</span><br><span id="fractures"></span></div>
 <button id="detonate" hidden>Detonate</button><div id="note" hidden></div>
 <footer><div class="telemetry"><div class="readout">Destruction <strong id="damage">0%</strong></div>
 <div class="track"><div id="amount"></div></div><div class="meta">${svg('pane')}<b id="broken">0</b> panes<i></i>${svg('shot')}<b id="shots">0</b> shots</div></div>
 <div id="loadout"><div class="strip">${gear.map((s,i)=>'<button id="slot'+(i+1)+'" class="slot" data-tip="'+details[i]+'"><kbd>'+(i+1)+'</kbd><svg viewBox="0 0 110 40">'+s+'</svg><span>'+weaponNames[i]+'</span></button>').join('')}</div>
 <div class="hint">${svg('mouse')} Click to fire <i></i> ${svg('drag')} Drag to orbit <i></i> ${svg('zoom')} Scroll to zoom</div></div>
 <div class="tools"><button class="camera" id="cam" aria-label="Change camera">${svg('cam')}<span id="viewName"></span><kbd>C</kbd></button><div class="controls">${control('time','time','Bullet time','T')+control('scan','ray','Structural X-ray','V')+control('light','light','Switch lighting','L')+control('reset','reset','Rebuild skyline','R')}</div></div></footer>
 <div id="veil" class="veil" hidden><section class="dialog" role="dialog" aria-modal="true" id="dialog"></section></div>`
}
let world,sim,tool=1,cam=0,paused=false,slow=false,dialog='',lastFrame=0,carry=0,manual=false;
let focus=v(0,28.5,0),yaw=-.30,pitch=.202,distance=59,orbitTime=0,quality=1;
const pointer={x:0,y:0},pointers=new Map(),pickRay=new T.Raycaster();
function rayAt(x,y){
 pickRay.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),world.camera);
 return pickRay.ray
}
function view(which,notify=true){
 cam=which;const x=[[0,28.9,0,-.285,.222,62],[0,19,1,.078,-.605,26],[-1,26,1,-.29,.098,32],[0,25,0,.69,.45,58]][cam];
 focus.set(...x);yaw=x[3];pitch=x[4];distance=x[5];orbitTime=0;manual=false;
 if(cam===0&&sim.mode===1){focus.set(16,30,4);yaw=.21;pitch=.21;distance=46}
 $('viewName').textContent=cams[cam];if(notify)sim.message(cams[cam]+' camera',1.1);
 updateCamera()
}
function updateCamera(){
 const a=world.camera,aspect=innerWidth/innerHeight;
 const factor=cam===0&&sim.mode!==1?Math.max(1,1.36/aspect):Math.max(1,1.02/aspect);
 const ratio=Math.min(1.075,factor);
 const fov=360/pi*Math.atan(Math.tan(pi*47/360)*factor/ratio);
 if(a.fov!==fov){a.fov=fov;a.updateProjectionMatrix()}
 if(sim.mode===1&&sim.vault.loose&&cam===0&&!manual){
  focus.set(18.6,Math.max(5,sim.vault.p.y-5.6),6)
 }
 const az=yaw+(manual||cam!==0?0:.083*Math.sin(orbitTime*.19));
 const el=clamp(pitch,-1.38,1.38),radius=distance*ratio;
 a.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(radius).add(focus);
 a.position.y=Math.max(1.3,a.position.y);
 const shake=sim.kick*.32;
 if(shake){a.position.x+=Math.cos(sim.time*193)*shake;a.position.y+=Math.sin(sim.time*235)*shake}
 a.lookAt(focus);a.updateMatrixWorld()
}
function selectWeapon(k,notify=true){
 tool=k;sim.pick=null;
 for(let i=1;i<=4;i++){
  $('slot'+i).classList.toggle('selected',i===k);$('slot'+i).setAttribute('aria-pressed',i===k)
 }
 if(notify)sim.message(details[k-1],1.6)
}
function rebuild(mode=sim.mode,notify=true){
 const dusk=sim&&sim.dusk;
 sim=new Sim(mode);sim.dusk=!!dusk;slow=false;carry=0;paused=false;dialog='';
 $('veil').hidden=true;$('modeName').textContent=modes[mode];menu(false);
 for(let i=0;i<3;i++)$('mode'+i).classList.toggle('selected',mode===i);
 view(0,false);selectWeapon(mode===2?3:1,false);
 if(notify)sim.message(mode?'Mission started':'Skyline rebuilt',1.2)
}
function toggle(id,b){
 $(id).classList.toggle('selected',b);$(id).setAttribute('aria-pressed',b)
}
function menu(open){
 $('modes').hidden=!open;$('choose').setAttribute('aria-expanded',open);
 paused=open||!!dialog
}
function overlay(kind=''){
 dialog=kind;$('veil').hidden=!kind;menu(false);
 if(!kind)return;
 const help=`<h2>Field controls</h2>
 <p>Tap or click a target to fire. Drag to orbit. Pinch or scroll to zoom. Shift-drag or use two fingers to pan.</p>
 <div class="key"><kbd>1</kbd><span><b>Kinetic rail rifle</b> cuts through four panes. Shoot both A-frames to drop a neon rig.</span></div>
 <div class="key"><kbd>2</kbd><span><b>Grapple winch</b> locks onto a sign or chiller. Select the lift copter or a lower column to pull.</span></div>
 <div class="key"><kbd>3</kbd><span><b>EMP grenade</b> breaks glass and shorts drones within 16 m.</span></div>
 <div class="key"><kbd>4</kbd><span><b>Breaching charges</b> can stack. Use Space or Detonate to fire them together.</span></div>
 <p><b>C</b> Camera &nbsp; <b>T</b> Bullet time &nbsp; <b>V</b> X-ray &nbsp; <b>L</b> Light<br><b>R</b> Rebuild &nbsp; <b>M</b> Sound &nbsp; <b>P</b> Pause &nbsp; <b>H</b> Controls</p>`;
 $('dialog').innerHTML=(kind==='help'?help:kind==='end'?'<h2>'+sim.status+'</h2><p>'+sim.shots+' shots &nbsp; / &nbsp; '+sim.cracks+' broken panes &nbsp; / &nbsp; '+sim.kills+' drones down</p>':'<h2>Paused</h2><p>'+modes[sim.mode]+' &nbsp; / &nbsp; '+sim.cracks+' broken panes</p>')+
 '<button id="go" class="go">'+(kind==='end'?'Play again':'Resume')+'</button>'+(kind==='help'?'':'<button class="secondary" id="changeMode">'+(kind==='end'?'Free Sandbox':'Restart')+'</button>');
 $('go').onclick=()=>kind==='end'?rebuild():overlay();
 if($('changeMode'))$('changeMode').onclick=()=>rebuild(kind==='end'?0:sim.mode)
}
function action(key){
 if(key==='m'){muted=!muted;listen();$('audio').innerHTML=svg(muted?'mute':'sound');return}
 if(key==='r'){rebuild();return}
 if(key==='escape'||key==='p'||key==='h'){
  if(! $('modes').hidden){menu(false);return}
  if(dialog==='end'){rebuild();return}
  if(sim.pick&&key==='escape'){sim.pick=null;sim.noteTime=0;return}
  overlay(dialog?'':key==='h'?'help':'pause');return
 }
 if(paused||sim.status)return;
 if(['1','2','3','4'].includes(key))selectWeapon(+key);
 if(key==='c')view((cam+1)%4);
 if(key==='t')slow=!slow;
 if(key==='v')sim.scan=!sim.scan;
 if(key==='l'){
  sim.dusk=!sim.dusk;sim.message(sim.dusk?'Cyber sunset':'Neon rainstorm',1);
  if(field)field.weather(sim.dusk,field.ctx.currentTime)
 }
 if(key===' ')sim.detonate()
}
function pinUI(){
 const el=world.canvas;
 el.onpointerleave=()=>pointer.away=true;el.onpointerenter=()=>pointer.away=false;
 for(let [id,k] of Object.entries({audio:'m',pause:'p',help:'h',cam:'c',scan:'v',light:'l',reset:'r',time:'t',detonate:' ',slot1:'1',slot2:'2',slot3:'3',slot4:'4'}))$(id).onclick=()=>action(k);
 $('choose').onclick=()=>menu($('modes').hidden);
 for(let i=0;i<3;i++)$('mode'+i).onclick=()=>rebuild(i);
 addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  let k=e.key.toLowerCase();if(!['1','2','3','4',' ','m','p','h','v','l','r','c','t','escape'].includes(k))return;
  e.preventDefault();listen();action(k)
 });
 addEventListener('pointerdown',e=>{listen();if(e.target.closest('button'))e.target.closest('button').blur()},{capture:true});
 el.oncontextmenu=e=>e.preventDefault();
 el.onwheel=e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.0012),6,104);manual=true};
 el.onpointerdown=e=>{
  if(paused){if(!$('modes').hidden)menu(false);return}
  const x=e.clientX,y=e.clientY;
  el.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x,y,ox:x,oy:y,moved:e.button!==0,pan:e.button===2||e.shiftKey});
  if(pointers.size>1)for(let p of pointers.values())p.moved=true
 };
 function pan(dx,dy){
  let amt=.00085*distance;
  focus.x-=dx*amt*Math.cos(yaw);focus.z+=dx*amt*Math.sin(yaw);focus.y=clamp(focus.y+dy*amt,1,57)
 }
 el.onpointermove=e=>{
  let x=e.clientX,y=e.clientY;pointer.x=x;pointer.y=y;
  let p=pointers.get(e.pointerId);if(!p)return;
  let dx=x-p.x,dy=y-p.y;
  if(Math.hypot(x-p.ox,y-p.oy)>5)p.moved=true;
  if(p.moved){
   manual=true;
   if(pointers.size>1){
    let b=[...pointers.values()].find(o=>o!==p);
    distance=clamp(distance*Math.max(6,Math.hypot(p.x-b.x,p.y-b.y))/Math.max(6,Math.hypot(x-b.x,y-b.y)),6,104);
    pan(dx*.5,dy*.5)
   }else if(p.pan)pan(dx,dy);
   else{yaw-=dx*.006;pitch=clamp(pitch+dy*.005,-1.38,1.38)}
  }
  p.x=x;p.y=y
 };
 el.onpointercancel=e=>pointers.delete(e.pointerId);
 el.onpointerup=e=>{
  let p=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(!p||p.moved||paused)return;
  pointer.x=e.clientX;pointer.y=e.clientY;
  sim.fire(rayAt(pointer.x,pointer.y),tool)
 };
 addEventListener('resize',()=>{world.resize(quality);pointer.x=innerWidth*.5;pointer.y=innerHeight*.5});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!paused&&modeQuery!=='capture')overlay('pause');
  lastFrame=0
 })
}
function setText(id,t){if($(id).textContent!==String(t))$(id).textContent=t}
function refresh(){
 let pct=Math.round(100*sim.lost/sim.total);
 setText('damage',pct+'%');$('amount').style.width=pct+'%';setText('broken',sim.cracks);setText('shots',sim.shots);
 $('reticle').style.left=pointer.x+'px';$('reticle').style.top=pointer.y+'px';
 $('reticle').hidden=paused||pointer.away||pointers.size&&[...pointers.values()].some(p=>p.moved);
 $('reticle').classList.toggle('hit',sim.hitTime>0);
 $('slow').hidden=!slow;$('scanInfo').hidden=!sim.scan;
 if(sim.scan||tool===2){
  const h=sim.cast(rayAt(pointer.x,pointer.y))[0];
  setText('target',h?(names[h.b.type]||''):'');
  setText('fractures',sim.cracks+' fractured panes')
 }else setText('target','');
 toggle('scan',sim.scan);toggle('time',slow);toggle('light',sim.dusk);
 $('note').hidden=sim.noteTime<=0;setText('note',sim.tip);
 $('detonate').hidden=sim.charges.length===0;setText('detonate','Detonate × '+sim.charges.length+'  [Space]');
 $('mission').hidden=sim.mode===0;
 if(sim.mode===1)setText('mission',sim.vault.loose?'Land on the gold pad':(sim.locks.some(isGone)?'Shoot the other rail':'Shoot both gold vault rails')+'  ·  '+(3-sim.shots)+' shots left');
 if(sim.mode===2)setText('mission','Bridge '+sim.health+'%   /   '+Math.ceil(sim.clock)+' s   /   '+sim.kills+' down');
 let marks=[];
 function mark(point,gold=false){
  let p=point.clone().project(world.camera);
  if(Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1)return;
  marks.push('<div class="marker '+(gold==='lock'?'lock':gold?'gold':'')+'" style="left:'+(50+50*p.x)+'%;top:'+(50-50*p.y)+'%"></div>')
 }
 if(sim.pick)mark(sim.pick.p,true);
 if(sim.mode===1){
  if(sim.vault.loose){mark(sim.vault.p,true);mark(v(20.4,0,9.6),true)}
  else for(let a of sim.locks)if(!a.loose)mark(v(a.p.x,sim.vault.p.y,11.5),'lock')
 }
 if(sim.mode===2)for(let b of sim.air)if(!isGone(b)&&b.type==='drone')mark(b.p);
 if(sim.pick)mark(sim.tug.p);
 if(marks.length||$('markers').firstChild)$('markers').innerHTML=marks.join('');
 if(sim.status&&dialog!=='end')overlay('end')
}
function loop(stamp){
 let elapsed=lastFrame?Math.min((stamp-lastFrame)*.001,.08):0;lastFrame=stamp;
 if(!paused){
  let dt=elapsed*(slow?.2:1);carry+=dt;orbitTime+=elapsed;
  while(carry>=step){sim.update();carry-=step}
  updateCamera();world.draw(sim);refresh();flush(sim)
 }
 requestAnimationFrame(loop)
}
if(modeQuery!=='models'){
 world=startWorld();renderHUD();pointer.x=innerWidth/2;pointer.y=innerHeight/2;
 rebuild(0,false);pinUI();refresh();world.draw(sim);
 if(modeQuery!=='capture')requestAnimationFrame(loop)
}
