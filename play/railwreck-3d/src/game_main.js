'use strict';
const pointsVisual=group('Point blades');
for(let z of [-.826,.826]){
  let blade=new Parts().box(signal,3.2,.021,z,6.302,.049,.096).build('Moving point rail');
  pointsVisual.add(blade)
}
scene.add(at(pointsVisual,POINTS,0,0));
const $=id=>document.getElementById(id),audio=new RailroadSound();
sim.onSound=event=>audio.event(event);
const drawings={
 mode:'M3 7l9-4 9 4-9 4-9-4Zm0 5 9 4 9-4M3 17l9 4 9-4',
 train:'M6 18h12a2 2 0 002-2V6a3 3 0 00-3-3H7a3 3 0 00-3 3v10a2 2 0 002 2Zm-2-7h16M12 3v8M8 14.5h.3m7.4 0h.3M8 18l-3 3m11-3 3 3',
 down:'M5 9l7 7 7-7',
 sound:'M4 9h4l5-5v16l-5-5H4zM16 8q4 4 0 8m3-11q6 7 0 14',
 mute:'M4 9h4l5-5v16l-5-5H4zM17 10l5 5m0-5-5 5',
 horn:'M3 10h5l10-5v14L8 14H3zM8 10v4m-1 0 2 6h3l-1-4m10-7q2 3 0 6',
 sun:'M7 12a5 5 0 1010 0 5 5 0 10-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20.5 15A9 9 0 019 3.5 9 9 0 1020.5 15Z',
 sunset:'M3 17h18M6 21h12M7 14a5 5 0 0110 0m-5-8V3m-9 9h1m16 0h1M6 7 4 5m14 2 2-2',
 help:'M2 12a10 10 0 1020 0 10 10 0 10-20 0M9 9a3 3 0 115 2l-2 2v1m0 3h.01',
 place:'M12 22s8-8 8-13A8 8 0 104 9c0 5 8 13 8 13Zm-3-13a3 3 0 106 0 3 3 0 10-6 0',
 switch:'M6 21V3M3 6l3-3 3 3M6 17 18 5M13 5h5v5',
 charge:'M6 8h12a2 2 0 012 2v9H4v-9a2 2 0 012-2ZM8 8v11m8-11v11M12 8V6c0-3 4-3 5-2M2 12h20M2 15h20',
 power:'M14 2 4 14h6l-1 8 11-13h-7z',
 rocks:'M2 19 7 9l3 5 3-3 6 8zM12 6l2-4 4 2-2 4zM19 11l2-2 2 3-2 2z',
 block:'M3 7h18v8H3zM6 15v6m12-6v6M3 20h6m6 0h6M3 13l5-6m-1 8 7-8m-1 8 7-8m-1 8 2-2',
 burst:'M13 2l1 7 7-4-4 7 5 3-8 1-2 6-3-6-7 2 4-6-4-5 7 2z',
 plus:'M12 5v14M5 12h14',
 slow:'M4 13a8 8 0 1016 0 8 8 0 10-16 0ZM12 13l4-4M9 2h6m-3 0v3m7 1 1-1',
 reset:'M4 11a8.5 8.5 0 118 10 8 8 0 01-7-4M4 4v7h7',
 stress:'M3 7V3h4m10 0h4v4m0 10v4h-4M3 17v4h4M2 12h5l3-5 4 10 3-5h5',
 cam:'M3 7h4l2-3h6l2 3h4v13H3zM8 13a4 4 0 108 0 4 4 0 10-8 0',
 run:'M6 4v16l14-8z',pause:'M8 5v14M16 5v14',brake:'M6 6h12v12H6z',check:'M4 12l5 5L20 6'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+k+'"><path d="'+drawings[k]+'"/></svg>';
const key=s=>'<kbd>'+s+'</kbd>';
const modes=['Free Rail Sandbox','Demolition Contracts','Runaway Junction Chaos'],trains=['Ironhorse Heavy Freight','Apex Bullet Express'],
  sites=['Gorge Viaduct','Depot Junction','Rockslide Portal','Level Crossing'],
  contracts=['01 · Vault Drop','02 · Stone Wall','03 · Break Bulk'],
  cameras=['Locomotive Chase','Canyon Overview','Trackside Action','Free Orbit'],
  toolNames=['C4 charge','Power','Rockslide','Blockade'],toolIcons=['charge','power','rocks','block'];
let mode=0,site=0,train=0,mission=0,tool=0,viewId=0,running=false,slow=false,stress=false,finished=false,lastTime=0,bank=0,
  angle=.813,tilt=.273,radiusView=39,autoCam=true,remote=0,noticeTimer,menuOpen=null,resume=false,switchHit=null,markers=[],used=0,idle=0,lookAt=null;
const toolButtons=[...document.querySelectorAll('[data-tool]')];
function notice(s){
  $('notice').textContent=s;$('notice').classList.add('show');clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),2114)
}
function bind(id,fn){$(id).onclick=ev=>{ev.stopPropagation();audio.unlock();if(!['mode','place','train'].includes(id))closeMenu();fn()}}
function compact(full,short){return '<span>'+short+'<span class="long">'+full+'</span></span>'}
function action(id,glyph,label,k=''){$(id).innerHTML=icon(glyph)+label+(k?key(k):'')}
function label(){
  $('mode').innerHTML=icon('mode')+[compact(' Sandbox','Free Rail'),compact(' Contracts','Demolition'),compact(' Chaos','Runaway Junction')][mode]+icon('down');
  $('train').innerHTML=icon('train')+(train?compact(' Express','Apex Bullet'):compact(' Heavy Freight','Ironhorse'))+icon('down');
  $('train').disabled=mode===1;
  $('place').innerHTML=icon('place')+(mode===1?contracts[mission]:sites[mode===2?1:site])+icon('down');
  $('place').hidden=mode===2;
  $('switch').classList.toggle('active',sim.switched);
  action('switch','switch',sim.switched?'Siding':'Main line','E');
  $('sound').innerHTML=icon(audio.enabled?'sound':'mute');$('sun').innerHTML=icon(['sun','sunset','moon'][lightMode]);
  action('run',running?'pause':'run',running?'Pause':sim.time===0?'Run':'Resume','Enter');
  action('cam','cam',cameras[viewId],'C');
  $('stress').classList.toggle('active',stress);$('slow').classList.toggle('active',slow);
  toolButtons.forEach((b,j)=>{b.classList.toggle('active',j===tool);b.disabled=mode===1&&j!==[0,2,3][mission]});
  if(tool===0){
    action('aux','plus','Plant C4');
    action('fire','burst','Detonate · '+sim.charges.length,'Space')
  }else if(tool===1){
    action('aux','brake',sim.throttle===0?'Cruise':'Brake');action('fire','power','Overdrive')
  }else{
    const active=tool===2?sim.rocks.length:sim.rig;
    action('aux','cam',remote?'Follow train':'View site');
    action('fire',toolIcons[tool],active?(tool===2?'Drop more':'Block set'):(tool===2?'Drop rocks':'Spawn dozer'))
  }
  $('goal').hidden=mode===0;
  if(mode===1)$('goal').innerHTML=[
    '<b>Vault Drop · '+(2-used-sim.charges.length)+' spare</b>Use two charges to drop the vault car into the marked river zone.',
    '<b>Stone Wall</b>Trigger the rockslide. Derail five express cars before the nose enters the tunnel.',
    '<b>Break Bulk</b>Block the crossing. Spill four containers and break three couplers.'
  ][mission];
  if(mode===2)$('goal').innerHTML='<b>Opposing trains</b>Route the freight to the siding or let the trains meet on the bridge.'.replace('the freight',train?'the express':'the freight')
}
function meter(){
  let b=sim.lead,speed=Math.round(b.v.length()*3.6);
  $('speed').textContent=speed;
  $('state').textContent=!running?(sim.time?'PAUSED':'READY'):slow?'0.25×':!b.ride?'OFF RAIL':sim.throttle===0?'BRAKE':sim.throttle>53?'BOOST':'CRUISE';
  document.querySelector('.ticks i').style.width=clamp(100*speed/220,0,100)+'%';
  let lost=sim.cars.filter(c=>!c.ride).length;
  $('stats').textContent=lost?lost+' OFF RAIL  /  '+sim.snaps+' SNAPS':sim.cars.length+' CARS  /  '+(sim.switched?'SIDING':sim.opposing?'TWO TRAINS':'MAIN LINE')
}
function run(value){
  running=value;bank=0;lastTime=performance.now();label();
  if(value&&sim.time===0)audio.event('horn',train)
}
function setup(){
  previousCut=-1;running=slow=stress=finished=false;used=0;idle=0;bank=0;remote=0;lookAt=null;
  $('result').hidden=true;$('notice').classList.remove('show');
  let id=mode===1?[0,2,3][mission]:mode===2?1:site;
  if(mode===1)train=mission===1?1:0;
  let [x,speed]=[[4,train?36:13],[-316,42],[15,train?52:39],[165,48]][id];
  if(mode===2)speed=52;
  if(mode===1&&mission===0){x=53;speed=7}
  sim.reset(x,speed,train,mode===2);
  if(!mode&&!site){sim.plant(-10);sim.plant(10)}
  viewId=mode===1&&mission===0?1:0;
  tool=[0,0,2,3][id];autoCam=true;label();meter();paint()
}
function closeMenu(){
  $('menu').hidden=true;menuOpen=null
}
function choices(id,items,value,handler){
  if(menuOpen===id){closeMenu();return}
  let m=$('menu'),r=$(id).getBoundingClientRect();m.replaceChildren();
  items.forEach((s,j)=>{
    let b=document.createElement('button');b.textContent=s;
    if(j===value){b.className='current';b.innerHTML+=icon('check')}
    b.onclick=e=>{e.stopPropagation();closeMenu();handler(j);setup()};m.append(b)
  });
  m.hidden=false;menuOpen=id;m.style.left=clamp(r.left,8,W-m.offsetWidth-8)+'px';m.style.top=r.bottom+6+'px'
}
function help(){
  if($('guide').hidden){resume=running;run(false);$('guide').hidden=false}
  else{$('guide').hidden=true;run(resume)}
}
function plant(s,branch=false){
  if(mode===1&&mission!==0)return;
  if(mode===1&&used+sim.charges.length>=2){notice('Two charges only · Tap a marker to remove');return}
  if(s===undefined){
    if((viewId===1||Math.abs(sim.lead.p.x)<24)&&!sim.broken){
      s=[0,-10,10,-20,20].find(t=>!sim.charges.some(c=>c.s===t));
      if(s===undefined){notice('All five piers armed');return}
    }else{
      s=wrap(sim.lead.s+16);branch=sim.lead.wheels[0];
      if(branch&&s>=-47)s=-49
    }
  }
  let added=sim.plant(s,branch);
  if(added)audio.event('switch');
  notice(added?'Charge set · '+sim.charges.length+' armed':'Choose another rail section');label()
}
function detonate(){
  if(mode===1&&mission!==0)return;
  if(!sim.charges.length){tool=0;label();notice('Tap a rail or use Plant C4');return}
  if(mode===1&&mission===0&&sim.charges.length<2){notice('Set both charges before firing');return}
  let canyonShot=sim.charges.some(c=>Math.abs(c.s)<30&&!c.branch);
  used+=sim.charges.length;
  sim.detonate();remote=0;
  if(canyonShot&&autoCam){viewId=1;lookAt=null}
  run(true)
}
function power(brake){
  if(mode===1)return;
  sim.throttle=brake?0:61.111;
  if(!running)run(true);
  notice(brake?'Emergency brake':'Overdrive · 220 km/h');label()
}
function hazard(){
  let rocks=tool===2;
  if(rocks?sim.rockslide():sim.blockade()){
    notice(rocks?'Rockslide · Tunnel approach':'Dozer · Level crossing');
    if(!running&&mode!==1)remote=rocks?PORTAL-13:CROSSING;
  }else notice(rocks?'Rockslide at capacity':'Crossing already blocked');
  label()
}
function selectTool(n){
  if(mode===1&&n!==[0,2,3][mission])return;
  let same=n===tool;tool=n;remote=0;
  if(n===0&&same)plant();else if(n===0)notice('Tap track to plant a charge');
  if(n===1)power(sim.throttle>53);
  if(n>=2)hazard();
  label()
}
function switchTrack(){
  sim.switch();label();notice(sim.switched?'Switch set · Depot siding':'Switch set · Main line')
}
function moveCam(){
  viewId=(viewId+1)%4;remote=0;autoCam=false;lookAt=null;
  if(viewId===3){angle=.544;tilt=.328;radiusView=42}
  label();notice(cameras[viewId])
}
function cycleLight(){
  lighting((lightMode+1)%3);label();notice(['Alpine noon','Sunset','Headlight night'][lightMode])
}
function result(title,copy,won=false){
  finished=true;$('result').hidden=false;
  $('outcome').innerHTML='<b>'+title+'</b>'+copy;
  $('next').hidden=mode!==1||!won;
  $('next').textContent=mission===2?'Free rail':'Next contract'
}
function checkGoal(){
  if(finished||!mode)return;
  if(mode===2){
    if(sim.headOn)result('Head-on crash','Both trains derailed');
    else if(sim.firstCrash&&sim.time>sim.firstCrash.t+2)result('Route lost','Try an earlier switch');
    else if(sim.trains[0].branch&&sim.trains[1].cars.at(-1).p.x<-263)result('Clear line','Both trains safe',true);
    return
  }
  if(mission===0){
    const b=sim.cars[5];
    if(b.wet&&Math.abs(b.p.x)<=20&&Math.abs(b.p.z)<=21&&used===2)result('Contract complete','Vault captured',true);
    else if(sim.time>14||b.wet)result('Outside the zone','Adjust the blast timing')
  }else if(mission===1){
    if(sim.lead.p.x>=PORTAL-sim.lead.h.x||sim.time>7)result('Tunnel reached','Drop the rocks earlier');
    else if(sim.obstacle==='rock'&&sim.cars.filter(c=>!c.ride).length>=5)result('Contract complete','Express stopped',true)
  }else if(sim.obstacle==='block'&&sim.spill>=4&&sim.snaps>=3)result('Contract complete','Cargo released',true);
  else if(sim.time>8)result('Cargo intact','Block the line sooner')
}
function marker(p,color,caption,dy=42){
  let q=screen(p);if(!q.seen)return null;
  let {x,y}=q,g=ink;y+=dy;
  g.save();g.lineWidth=1.7;g.strokeStyle=color;g.setLineDash([4,3]);
  g.beginPath();g.moveTo(x,q.y);g.lineTo(x,y);g.stroke();g.setLineDash([]);
  g.beginPath();g.arc(x,q.y,4.7,0,TAU);g.fillStyle=color;g.fill();g.strokeStyle='#082036';g.stroke();
  g.font='bold 11px Arial';let w=Math.max(44,g.measureText(caption).width+14);
  rect(g,x-w/2,y-13,w,26,7,'#0b1629ef');g.strokeStyle=color;g.stroke();
  typeOn(g,caption,x,y+4,'bold 11px Arial',color,'center');g.restore();
  return {x,y,w}
}
function cues(){
  switchHit=null;markers=[];
  if(stress)xray();
  if(Math.abs(camera.position.x-POINTS)<162&&camera.position.z>-100){
    switchHit=marker(V(POINTS,1.94,2.54),sim.switched?'#60ffd2':'#ffc731',sim.switched?'E   SIDING':'E   MAIN',-43)
  }
  if(tool===0&&!stress){
    sim.charges.forEach((c,i)=>{
      const hit=marker(c.point,'#ffbe48','C4 · '+(i+1),screen(c.point).y>H-(H<520?166:225)?-42:(i%2?46:37));
      if(hit)markers.push({...hit,i})
    })
  }
  if(mode===1&&mission===0&&viewId===1){
    const b=sim.cars[5];marker(b.p.clone().add(V(0,b.h.y,0)),'#ffdf44','VAULT',b.p.x<-17?64:-34);
    ink.save();ink.beginPath();
    for(let [x,z] of [[-20,-21],[20,-21],[20,21],[-20,21]]){
      let q=screen(V(x,-25.8,z));ink.lineTo(q.x,q.y)
    }
    ink.closePath();ink.fillStyle='#00ffb82e';ink.fill();
    ink.strokeStyle='#64ffd6';ink.lineWidth=2;ink.setLineDash([9,5]);ink.stroke();ink.restore()
  }
}
function paint(){
  let c=sim.lead,p=c.p.clone(),eye,aim,zoom=44;
  const narrow=clamp((1.66-camera.aspect)*.91,0,1.14),dist=1+narrow*.688;
  pointsVisual.rotation.y=sim.switched?.031:0;
  if(remote){
    let rocks=remote<CROSSING;
    aim=V(remote,rocks?6:2,0);eye=aim.clone().addScaledVector(rocks?V(-21,10,32):V(-16,9,22),dist)
  }else if(viewId===0&&p.x<-226&&p.x>-329&&Math.abs(p.z)<6&&!sim.firstCrash){
    const focus=clamp(p.x+31,-284,-237)+narrow*12;
    aim=V(focus,1,0);eye=V(focus+4,30*dist,40*dist);zoom=58+narrow*10;
    if(camera.aspect<.9){
      aim=V((p.x+POINTS)/2+12,0,0);eye=aim.clone().add(V(60,60,20));zoom=65
    }
  }else if(viewId===1||autoCam&&sim.opposing&&Math.abs(c.p.x)<80&&!c.train.branch){
    const plunge=sim.broken?clamp((sim.time-sim.bents[2].when)*.268,0,1):0;
    aim=V(0,-2-11*plunge,0);eye=V((21-27*plunge)*dist,14+14*plunge,57*dist);
    if(mode===1){aim.y=-6.6-8*plunge;eye.set(12,26+11*plunge,70*dist)}
    zoom=45+narrow*11
  }else if(viewId===3){
    const axis=V(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt));
    aim=p;eye=aim.clone().addScaledVector(axis,radiusView);eye.y=Math.max(ground(eye.x,eye.z)+1.5,eye.y);zoom=48
  }else if(sim.firstCrash&&viewId===0){
    let f=sim.firstCrash,elapsed=sim.time-f.t,mid=f.p.clone();
    for(let b of f.c.train.cars.slice(0,4))mid.add(b.p);mid.multiplyScalar(.2);
    if(!lookAt)lookAt=f.p.clone();lookAt.lerp(mid,.097);aim=lookAt;
    eye=aim.clone().addScaledVector(V(17*Math.cos(elapsed*.41),12,38),dist);zoom=50
  }else if(viewId===2){
    let ahead=sim.firstCrash?0:26-mod(c.s+4,38),base=sim.firstCrash?sim.firstCrash.p:rail(c.s+ahead,c.wheels[0]);
    aim=p;eye=base.clone().addScaledVector(c.axes[2],14*dist);eye.y=4.88;zoom=57
  }else{
    let a=sim.time>0?0:Math.sin(idle*.42);
    aim=p.clone().addScaledVector(c.axes[0],-1.68);aim.y=1.178;
    eye=p.clone().addScaledVector(c.axes[0],(21.03+a)*dist).addScaledVector(c.axes[2],(18.624-a)*dist);
    eye.y=(8.29+a*.86)*dist;
    const rise=clamp((Math.abs(p.x)+Math.abs(p.z)-27)/32,0,1);
    eye.y+=rise*4.2;
    if(p.z>-4&&p.x>80&&p.x<132){
      let progress=clamp((p.x-80)/19,0,1);
      eye.lerp(V(Math.min(p.x+7,110),9.8*dist,25.8*dist),progress);
      aim.x+=4*progress;zoom=47
    }else if(p.z>-4&&p.x>=132&&p.x<166){
      eye=V(177,4.67,3.3);aim=V(p.x,2,0);zoom=38
    }
  }
  shot(eye,aim,zoom+narrow*6,sim.shake*.53);cues()
}
function animate(now){
  if(studio)return;
  let dt=clamp((now-lastTime)*.001,0,.09);lastTime=now;
  if(running){
    bank+=dt*(slow?.25:1);
    while(bank>=STEP){sim.tick();checkGoal();bank-=STEP}
    meter()
  }else if(sim.time===0)idle+=dt;
  audio.update(dt,sim.lead.v.length(),sim.throttle===0||sim.lead.g>1.1,!running);
  paint();requestAnimationFrame(animate)
}
function hit(h,x,y){return h&&Math.abs(h.x-x)<Math.max(22,h.w/2)&&Math.abs(h.y-y)<22}
function trackClick(x,y){
  if(hit(switchHit,x,y)){switchTrack();return}
  if(tool!==0)return;
  for(let h of markers)if(hit(h,x,y)){
    sim.unplant(h.i);label();notice('Charge removed');return
  }
  const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(2*x/W-1,1-2*y/H),camera);
  let pt=ray.ray.intersectPlane(new THREE.Plane(UP,0),V());
  if(!pt)return;
  let best=Infinity,s,branch=false;
  function test(t,b){
    let p=rail(t,b),d=p.distanceToSquared(pt);
    if(d<best){s=t;best=d;branch=b}
  }
  for(let t=-HALF;t<LOOP-HALF;t+=1)test(t,false);
  for(let t=POINTS;t<-47;t+=1)test(t,true);
  if(best<25)plant(s,branch);
  else{
    let d=1e6,bent;
    for(let b of sim.bents){
      for(let y0=-3;y0>-24;y0-=2){
        let q=screen(V(b.x,y0,2.18)),gap=Math.hypot(q.x-x,q.y-y);
        if(q.seen&&gap<d){d=gap;bent=b}
      }
    }
    if(d<33)plant(bent.x);else notice('Choose a rail or a timber pier')
  }
}
function inputs(){
  action('help','help','');action('horn','horn','');action('slow','slow','','T');action('stress','stress','','V');action('reset','reset','','R');
  bind('mode',()=>choices('mode',modes,mode,j=>{mode=j;site=0;mission=0;if(mode===2)train=0}));
  bind('train',()=>choices('train',trains,train,j=>{train=j}));
  bind('place',()=>choices('place',mode===1?contracts:sites,mode===1?mission:site,j=>{if(mode===1)mission=j;else site=j}));
  bind('help',help);bind('close',help);
  bind('run',()=>{if(!running&&remote){remote=0;viewId=0}run(!running)});
  bind('switch',switchTrack);bind('cam',moveCam);bind('horn',()=>audio.event('horn',train));
  bind('reset',setup);bind('again',setup);
  bind('next',()=>{if(++mission===3){site=0;mode=0;mission=0}setup()});
  bind('sound',()=>{audio.mute();label()});bind('sun',cycleLight);
  bind('slow',()=>{slow=!slow;label();notice(slow?'Bullet time · 0.25×':'Normal speed')});
  bind('stress',()=>{stress=!stress;label();notice(stress?'Speed · Coupler tension · Span load':'X-ray off')});
  bind('aux',()=>{
    if(tool===0)plant();
    else if(tool===1){if(!sim.throttle){sim.throttle=38;label()}else power(true)}
    else{remote=remote?0:tool===2?PORTAL-13:CROSSING;label()}
  });
  bind('fire',()=>{if(!tool)detonate();else if(tool===1)power(false);else hazard()});
  toolButtons.forEach((b,j)=>{
    b.innerHTML=key(j+1)+icon(toolIcons[j])+toolNames[j];
    b.onclick=()=>{audio.unlock();closeMenu();selectTool(j)}
  });
  const hotkeys={e:'switch',v:'stress',r:'reset',t:'slow',c:'cam',l:'sun',h:'horn',enter:'run',p:'run','?':'help',m:'sound'};
  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    let k=e.key.toLowerCase();if(!$('guide').hidden){if(['?','escape'].includes(k))help();return}
    if(k==='escape'){closeMenu();return}
    if(k in hotkeys||'1234 b'.includes(k)){
      e.preventDefault();audio.unlock();closeMenu();
      if(k in hotkeys)$(hotkeys[k]).click();
      else if(k===' ')detonate();else if(k==='b')power(true);else selectTool(+k-1)
    }
  });
  const fingers=new Map();let dragged=false,start,span=0;
  function pinch(){let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
  function orbit(){
    if(viewId===3)return;
    let d=camera.position.clone().sub(sim.lead.p);angle=Math.atan2(d.x,d.z);tilt=Math.asin(d.y/d.length());radiusView=clamp(d.length(),8,172);
    viewId=3;remote=0;autoCam=false;label()
  }
  canvas.onpointerdown=e=>{
    audio.unlock();canvas.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY};
    fingers.set(e.pointerId,start);dragged=!!menuOpen||fingers.size>1;
    if(fingers.size>1)span=pinch();
    closeMenu()
  };
  canvas.onpointermove=e=>{
    let old=fingers.get(e.pointerId);if(!old)return;
    const x=e.clientX,y=e.clientY;fingers.set(e.pointerId,{x,y});
    if(!dragged&&Math.hypot(x-start.x,y-start.y)<6)return;
    dragged=true;orbit();
    if(fingers.size===1){
      angle-=(x-old.x)*.006;tilt=clamp(tilt+(y-old.y)*.006,-.78,1.446)
    }else{
      const next=pinch();radiusView=clamp(radiusView*span/Math.max(1,next),8,172);span=next
    }
  };
  canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(!dragged)trackClick(e.clientX,e.clientY)};
  canvas.onpointercancel=e=>fingers.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();orbit();radiusView=clamp(radiusView*Math.exp(e.deltaY*.0015),8,172)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)run(false)})
}
if(!studio){inputs();setup();requestAnimationFrame(animate)}
else $('hud').hidden=true;
