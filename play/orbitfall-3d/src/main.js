'use strict';
(()=>{
  const studio=new URLSearchParams(location.search).has('studio');
  const canvas=document.getElementById('orbit'),overlay=document.getElementById('overlay');
  const view=Orbit.viewport(canvas,studio),audio=Orbit.audio();
  const world=new Orbit.System(studio?()=>{}:audio.play);
  const game={view,world,overlay,canvas,audio,slow:false,tool:0,studio,
    home(){
      const aspect=innerWidth/innerHeight;
      Object.assign(view.rig,{pitch:.297,yaw:.455,roll:.235,radius:Math.max(93,147/aspect)});
      view.rig.focus.set(1.47,-.51,0);
    },
    reset(mode){
      world.reset(mode);this.home();this.slow=false;this.tool=mode?1:0;
      if(mode===1){view.rig.yaw=.074;view.rig.pitch=.42;view.rig.radius*=.85}
      if(mode===2){view.rig.yaw=.23;view.rig.pitch=.17;view.rig.roll=.1}
    }
  };
  window.orbitfall=game;
  function resize(){
    const w=studio?1920:innerWidth,h=studio?1080:innerHeight;
    const dpr=studio?1:Math.min(devicePixelRatio,2,Math.max(1,Math.sqrt(2370000/(w*h))));
    view.resize(w,h,dpr);overlay.width=canvas.width;overlay.height=canvas.height;
  }
  resize();game.home();
  if(studio)document.body.classList.add('studio');
  if(Orbit.director)Orbit.director(game);
  if(studio){view.render(world);return}
  const hud=Orbit.hud(game);game.hud=hud;
  addEventListener('resize',()=>{resize();game.home()});
  let last=performance.now(),bank=0;
  function loop(now){
    if(game.recording)return;
    const elapsed=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
    if(!hud.paused){
      bank+=elapsed*(game.slow?.18:1);
      while(bank>=Orbit.dt){world.step();bank-=Orbit.dt}
      view.render(world);hud.draw();
    }
    requestAnimationFrame(loop);
  }
  loop(last);
})();
