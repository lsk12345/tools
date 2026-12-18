'use strict';
Orbit.hud=function(game){
  const {world,view,audio,canvas,overlay}=game;
  const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
  const ctx=overlay.getContext('2d'),manual=$('#manual'),report=$('#report');
  const paths={
    cube:'M12 2 21 7V17L12 22 3 17V7ZM3 7L12 12 21 7M12 12V22M7.5 4.5 16.5 9.5',
    target:'M20 13A8 8 0 1 1 11 4M16 13A4 4 0 1 1 11 8M12 12 21 3M16 7V4L19 1V5H23L20 8H16',
    shield:'M12 2 21 6 20 13Q19 18 12 22Q5 18 4 13L3 6ZM12 6V17',
    speaker:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
    quiet:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
    info:'M22 12A10 10 0 1 1 2 12 10 10 0 1 1 22 12M9 9C9 4.5 16 5 15.5 9Q15 11 12 12V14M12 17V17.5',
    full:'M9 4H4V9M15 4H20V9M4 15V20H9M15 20H20V15',
    shard:'M3 5 10 3 13 11 6 14ZM17 13 22 16 17 21 13 19ZM6 18 9 21M17 5 20 7',
    speed:'M4 18A10 10 0 1 1 20 18H4ZM12 15 17 9M5 12H6M8 7 9 8M12 5V6',
    nodes:'M3 4H8V9H3ZM16 15H21V20H16ZM17 3H21V7H17ZM8 6H17M6 9 16 17M19 7V15',
    clock:'M21 13A9 9 0 1 1 3 13 9 9 0 1 1 21 13M12 8V13L16 15M10 1H14M18 6 20 4',
    moon:'M20.5 15.5A9 9 0 0 1 9 3.5 9.1 9.1 0 1 0 20.5 15.5ZM17 3V8M14.5 5.5H19.5',
    sun:'M17 12A5 5 0 1 1 7 12 5 5 0 1 1 17 12M12 2V4M12 20V22M2 12H4M20 12H22M5 5 6 6M18 18 19 19M5 19 6 18M18 6 19 5',
    reset:'M4 11A8.5 8.5 0 1 1 6 18M4 4V11H11',
    click:'M5 9Q5 2 12 2Q19 2 19 9V15Q19 22 12 22Q5 22 5 15ZM5 11H19M12 2V11M8 6V9M10 4V9',
    drag:'M2 12H22M12 2V22M5 9 2 12 5 15M19 9 22 12 19 15M9 5 12 2 15 5M9 19 12 22 15 19',
    wheel:'M5 9Q5 2 12 2Q19 2 19 9V15Q19 22 12 22Q5 22 5 15ZM12 6V11'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  all('i[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  function select(group,check){
    all(group).forEach(el=>{let yes=!!check(el);el.classList.toggle('active',yes);el.setAttribute('aria-pressed',yes)});
  }
  function sync(){
    select('[data-mode]',el=>+el.dataset.mode===world.mode);
    select('[data-tool]',el=>+el.dataset.tool===game.tool);
    select('[data-key]',el=>({t:game.slow,l:view.rig.night,v:view.rig.vectors}[el.dataset.key]));
    const label=$('[data-key=l]');
    label.querySelector('span').textContent=view.rig.night?'Daylight':'Eclipse';
    label.querySelector('i').innerHTML=icon(view.rig.night?'sun':'moon');
    $('#sound i').innerHTML=icon(audio.enabled?'speaker':'quiet');
    $('#sound').setAttribute('aria-pressed',audio.enabled);
    $('#speed').textContent=game.slow?'0.18×':'1.00×';
  }
  function restart(mode){
    if(report.open)report.close();game.reset(mode);sync();
  }
  function input(key){
    audio.unlock();
    if(manual.open){
      if(['?','h','/'].includes(key))manual.close();
      return;
    }
    if(report.open&&key!=='r')return;
    if(['1','2','3','4'].includes(key))game.tool=Number(key)-1;
    else switch(key){
      case 'l':view.rig.night=!view.rig.night;break;
      case 't':game.slow=!game.slow;break;
      case 'v':view.rig.vectors=!view.rig.vectors;break;
      case 'r':restart(world.mode);break;
      case 'm':audio.toggle();break;
      case 'home':game.home();break;
      case 'h':case '/':case '?':manual.showModal();break;
      case 'f':
        if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
        else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>world.note('Fullscreen unavailable'));
        else world.note('Fullscreen unavailable');
        break;
      default:return;
    }
    audio.play('click');sync();
  }
  all('[data-tool]').forEach(el=>el.onclick=()=>input(String(Number(el.dataset.tool)+1)));
  all('[data-key]').forEach(el=>el.onclick=()=>input(el.dataset.key));
  all('[data-mode]').forEach(el=>el.onclick=()=>{
    audio.unlock();if(+el.dataset.mode!==world.mode)restart(+el.dataset.mode);audio.play('radio');
  });
  $('#sound').onclick=()=>input('m');$('#full').onclick=()=>input('f');$('#help').onclick=()=>input('h');
  $('#manual .close').onclick=$('#manual .resume').onclick=()=>manual.close();
  $('#report .resume').onclick=()=>restart(world.mode);$('#report .back').onclick=()=>restart(0);
  report.oncancel=e=>{e.preventDefault();restart(world.mode)};
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
    input(e.key.toLowerCase());
  });
  const points=new Map(),cursor={x:-1,y:-1};
  const distance=()=>{let [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
    if(e.button!==0&&e.button!==2)return;
    canvas.focus({preventScroll:true});audio.unlock();
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,drag:e.button!==0});
    if(points.size>1)for(let a of points.values())a.drag=true;
  };
  function zoom(factor){view.rig.radius=THREE.MathUtils.clamp(view.rig.radius*factor,21,235)}
  canvas.onpointermove=e=>{
    cursor.x=e.clientX;cursor.y=e.clientY;
    const p=points.get(e.pointerId);
    if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,span=points.size===2?distance():0;
    if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>4)p.drag=true;
    p.x=e.clientX;p.y=e.clientY;
    if(span>0)zoom(span/Math.max(distance(),1));
    else if(p.drag){
      view.rig.yaw-=dx*.0054;
      view.rig.pitch=THREE.MathUtils.clamp(view.rig.pitch+dy*.0047,-1.34,1.34);
    }
  };
  canvas.onpointerleave=()=>{cursor.x=-1};
  canvas.onpointercancel=e=>points.delete(e.pointerId);
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerup=e=>{
    const p=points.get(e.pointerId);
    if(p&&!p.drag){
      const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
      let shot=view.pick(x,y);
      if(world.mode!==0){
        for(const b of world.bodies)if(!b.gone&&!b.burning&&(b.target||b.incoming)){
          const v=view.screen(b.p);
          if(Math.hypot((v.x-x)*innerWidth,(v.y-y)*innerHeight)<30){
            shot=[view.camera.position,b.p.clone().sub(view.camera.position).normalize(),b,b.p.clone()];break;
          }
        }
      }
      world.fire(game.tool,...shot);
    }
    points.delete(e.pointerId);if(e.pointerType==='touch')cursor.x=-1;
  };
  canvas.ondblclick=e=>{if(!view.pick(e.clientX/innerWidth,e.clientY/innerHeight)[2])game.home()};
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.max(-.25,Math.min(.25,e.deltaY*.0014))))};
  const color='#76ecff',amber='#ffb159';
  const px=v=>({x:v.x*innerWidth,y:v.y*innerHeight});
  const screen=b=>px(view.screen(b.p));
  function marker(x,y,r,c){
    ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=1.6;
    for(let i of [-1,1])for(let j of [-1,1]){
      ctx.moveTo(x+i*r*.6,y+j*r);ctx.lineTo(x+i*r,y+j*r);ctx.lineTo(x+i*r,y+j*r*.6);
    }
    ctx.stroke();
  }
  function tag(x,y,text,c){
    ctx.font='bold 11px Menlo,monospace';ctx.textAlign='center';
    const w=ctx.measureText(text).width+12;
    x=Math.max(w/2+5,Math.min(innerWidth-w/2-5,x));
    ctx.fillStyle='#020d20e8';ctx.fillRect(x-w/2,y-12,w,18);
    ctx.fillStyle=c;ctx.fillText(text,x,y+1);
  }
  function draw(){
    const width=innerWidth,height=innerHeight,s=overlay.width/width;
    ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,width,height);
    if(view.rig.vectors){
      const labels=[];
      for(const b of world.bodies){
        if(b.gone)continue;
        const {x,y}=screen(b);
        if(b.attached&&b.parent){
          const parent=world.entry(b.parent);
          if(parent&&!parent.gone){
            const to=screen(parent);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(to.x,to.y);
            ctx.strokeStyle=b.joint<.8?'#ff9845':'#71eaff91';ctx.lineWidth=1;ctx.stroke();
          }
        }
        ctx.beginPath();ctx.arc(x,y,2.8,0,Math.PI*2);
        ctx.fillStyle=b.attached?color:amber;ctx.fill();
        if(b.full&&(!b.attached||b.key!=='ring'||parseInt(b.id.slice(1))%4===0)&&
          labels.every(pt=>Math.abs(x-pt.x)>111||Math.abs(y-pt.y)>25)){
          labels.push({x,y,str:Math.round(b.pressure)+' kPa · '+Math.round(Math.max(0,b.joint)*100)+'%',c:b.attached?color:amber});
        }
      }
      for(const a of labels)tag(a.x,a.y-13,a.str,a.c);
    }
    for(const b of world.bodies){
      if(b.gone||!(b.target||b.incoming))continue;
      let {x,y}=screen(b);
      const off=x<24||x>width-24||y<30||y>height-30;
      x=Math.max(24,Math.min(width-24,x));y=Math.max(31,Math.min(height-31,y));
      marker(x,y,21,amber);
      const text=b.incoming?Math.max(0,b.eta).toFixed(1)+' s':b.burning?'BURN':b.label.toUpperCase()+' · '+Math.round(b.low)+' km';
      tag(x,y-28,off?'OFFSCREEN':text,amber);
    }
    if(cursor.x>=0&&points.size<2){
      const x=cursor.x,y=cursor.y;
      const hit=view.pick(x/width,y/height)[2];
      ctx.save();ctx.shadowColor='#02101d';ctx.shadowBlur=4;
      const col=world.cool>0?amber:'#fff';
      if(hit)marker(x,y,14,col);
      ctx.strokeStyle=col;ctx.lineWidth=1.45;ctx.beginPath();
      for(let i of [-1,1]){
        ctx.moveTo(x+4*i,y);ctx.lineTo(x+10*i,y);
        ctx.moveTo(x,y+4*i);ctx.lineTo(x,y+10*i);
      }
      ctx.stroke();ctx.fillStyle=col;ctx.fillRect(x-1,y-1,2,2);ctx.restore();
      if(hit)tag(x,y+32,hit.label.toUpperCase()+(hit.full?'  '+Math.round(hit.pressure)+' kPa':''),color);
    }
    const percent=world.integrity;
    $('#percent').textContent=percent+'%';
    $('#segments div').style.width=percent+'%';
    $('#segments div').style.background=$('#percent').style.color=percent>65?color:amber;
    $('#debris').textContent=world.chips.length;
    const event=world.event,notice=$('#callout');
    notice.hidden=!event||world.time>event.end;
    if(!notice.hidden){notice.textContent=event.text;notice.style.color=event.warm?amber:color}
    $('#goal').hidden=!world.mode;
    if(world.mode===1){
      $('#goal b').textContent='Deorbit  /  '+world.burns+' of 2';
      $('#goal div').textContent='Hit reactors below 100 km  ·  Shots '+world.shots;
    }
    if(world.mode===2){
      $('#goal b').textContent='Wave '+Math.max(1,world.wave)+' of 3  /  '+world.hits+' cleared';
      $('#goal div').textContent='Protect the ring  ·  '+world.losses+' / 3 lost';
    }
    if(world.over&&!report.open){
      $('#report h2').textContent=world.over;
      $('#report p').textContent=(world.mode===1?world.burns+' reactors deorbited':world.hits+' asteroids intercepted')+'  ·  '+world.shots+' shots  ·  '+percent+'% integrity';
      report.showModal();
    }
  }
  sync();return {draw,sync,get paused(){return manual.open||report.open}};
};
