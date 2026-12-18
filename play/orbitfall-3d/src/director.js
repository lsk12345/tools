'use strict';
// Each cut owns its initial state. Seeking backwards replays its fixed ticks.
Orbit.director=function(game){
  const {world,view,canvas:stage}=game;
  const {V,PI,sin,cos,min,max}=Orbit;
  const film=document.createElement('canvas'),pen=film.getContext('2d',{alpha:false});
  film.width=1920;film.height=1080;film.id='trailer';
  window.canvas=film;
  const cuts=[0,146,308,471,630,797,900];
  let prev=-1,scene=-1;
  const smooth=x=>x*x*(3-2*x);
  const clamp=x=>max(0,min(1,x));
  const cue=(p,a=1)=>clamp(p/a);
  function camera(shot,u){
    const rig=view.rig;
    function pose(yaw,pitch,roll,radius,focus,night=false){
      Object.assign(rig,{yaw,pitch,roll,radius,night,vectors:false});
      rig.focus.set(...focus);
    }
    switch(shot){
      case 0:pose(.78-.52*u,.36-.19*u,.32-.18*u,99-24*u,[1.4,.47,0]);break;
      case 1:pose(-.74+.58*u,.36-.37*u,-.29+.22*u,34+13*u,[-6-2*u,11-3*u,3.5-2*u]);break;
      case 2:pose(.36+.41*u,.14+.24*u,.28-.31*u,49+14*u,[22-4*u,3.89-u,-2]);break;
      case 3:pose(-.32+.53*u,.21-.15*u,-.126+.32*u,79-11*u,[1.2,1.6,6],true);break;
      case 4:pose(.94-.63*u,.26+.14*u,.19+.13*u,63+23*u,[2+2*u,1.14,3]);break;
      case 5:pose(.64-.17*u,.31-.1*u,.24-.05*u,86+6*u,[-20+2*u,2,6]);break;
    }
  }
  function fire(id,tool,offset=[0,0,0]){
    const b=world.entry(id);if(!b||b.gone)return;
    const p=b.p.clone().add(new V(...offset));
    const eye=view.camera.position.clone(),dir=p.clone().sub(eye).normalize();
    world.fire(tool,eye,dir,b,p,true);
  }
  function simulate(shot,t,duration){
    camera(shot,t/duration);
    const {yaw,pitch,radius,focus}=view.rig;
    view.camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(radius).add(focus);
    let steps=2;
    if(shot===1){
      if(t===22)fire('h2',0,[1,.49,1.96]);
      if(t>22&&t<65)steps=t%3===0?0:1;
      if(t===100)fire('h4',0,[.26,-.82,1.85]);
    }
    if(shot===2){
      if(t===3)fire('p1_1_0_1',3);
      if(t===48)fire('p1_1_1_1',1);
      if(t===88)fire('dock1',1,[0,.6,.98]);
      if(t>34&&t<113)steps=1;
    }
    if(shot===3){
      if(t===0){
        for(let i=0;i<6;i++){
          const a=i*PI/3+.17;
          const from=new V(25*cos(a)+3,14*sin(a),28+(i%2)*4);
          const dir=new V(14*cos(a),14*sin(a),4).sub(from).multiplyScalar(.38+.036*i);
          world.asteroid(from,dir,.68+.047*(i%3),true).eta=2.7;
        }
      }
      if(t===28)fire('rock2',1);
      if(t===57)fire('rock0',1);
      if(t===81)fire('rock1',1);
      if(t===109)fire('rock4',1);
    }
    if(shot===4){
      if(t===0)fire('c11',3);
      if(t===35)fire('c-11',1,[0,.54,.76]);
      if(t===57)fire('bay1',1);
      if(t===82)fire('nose',1,[.2,.85,2.23]);
      if(t===101)fire('dock1',1);
      if(t===116)fire('freight',1);
      if(t>=37&&t<138)steps=1;
    }
    for(let j=0;j<steps;j++)world.step();
  }
  const ice='#70eeff',white='#f7fbff',ember='#ffad60';
  function shade(x,y,dx,dy,w,h,strength){
    const g=pen.createLinearGradient(x,y,x+dx,y+dy);
    g.addColorStop(0,'rgba(2,9,21,'+strength+')');g.addColorStop(1,'rgba(2,9,21,0)');
    pen.fillStyle=g;pen.fillRect(x,y,w,h);
  }
  function text(str,x,y,size,fill,weight='700',spacing=0,font='"Avenir Next",Arial,sans-serif'){
    pen.fillStyle=fill;pen.font=weight+' '+size+'px '+font;
    pen.letterSpacing=spacing+'px';pen.fillText(str,x,y);
  }
  function title(x,y,size){
    pen.save();pen.translate(x,y);pen.transform(1.06,0,-.19,1,0,0);
    text('ORBITFALL',0,0,size,white,'1000',-size*.062,'"Arial Black","Avenir Next",Arial,sans-serif');
    const w=pen.measureText('ORBITFALL').width;
    text('3D',w+size*.065,-.39*size,size*.424,ice,'1000',-size*.029,'"Arial Black","Avenir Next",Arial,sans-serif');
    pen.restore();
  }
  function captions(shot,t,len){
    const a=cue(t,11)*cue(len-t,12);
    pen.save();pen.globalAlpha=a;
    if(shot===0){
      shade(0,1080,0,-347,1920,-347,.95);
      title(87,954,89);
      text('ZERO-G DESTRUCTION SANDBOX',97,1009,24,ice,'700',6);
    }else if(shot===5){
      pen.globalAlpha=1;
      shade(0,0,1070,0,1070,1080,.98);
      pen.globalAlpha=cue(t,15);
      text('Micky',95,352,26,ice,'700',9);
      title(77,477,107);
      text('SPACE STATION DECOMPRESSION',94,559,32,white,'700',2);
      text('& DEBRIS PHYSICS',94,604,32,white,'700',2);
      pen.fillStyle=ice;pen.fillRect(96,659,79,4);
      text('3 MODES   /   4 TOOLS   /   16 .GLB MODELS',95,719,23,ice,'700',2);
    }else{
      const titleList=['','Explosive decompression','Solar array fracture','Kessler defense','Orbital debris cascade'];
      const line=['','PRESSURIZED HABITAT','ASTEROID IMPACT','ECLIPSE  /  INTERCEPT','ZERO-G  /  120 HZ'];
      shade(0,1080,0,-280,1920,-280,.96);
      const y=973+(1-a)*17;
      pen.fillStyle=shot%2?ice:ember;pen.fillRect(82,y-70,5,93);
      text(line[shot],114,y-53,21,shot%2?ice:ember,'700',4);
      text(titleList[shot],110,y+17,63,white,'800',-2);
    }
    pen.restore();
  }
  window.__renderTrailerFrame=function(index,total=900,clean=false){
    if(!game.recording){
      game.recording=true;game.audio.play=()=>{};world.sound=()=>{};
      view.resize(1920,1080,1);
      document.body.classList.add('studio');
      stage.style.visibility='hidden';
      film.style.pointerEvents='none';document.body.appendChild(film);
    }
    const i=Math.max(0,Math.min(899,Math.floor(index*900/total)));
    const shot=cuts.findIndex(s=>s>i)-1,lo=cuts[shot],len=cuts[shot+1]-lo;
    if(scene!==shot||i<prev){
      world.reset(0,441+shot*932);scene=shot;prev=lo-1;
    }
    for(let j=prev+1;j<=i;j++)simulate(shot,j-lo,len);
    prev=i;
    view.render(world);pen.drawImage(stage,0,0);
    if(!clean)captions(shot,i-lo,len);
    return {frame:i,shot,tick:world.tick,integrity:world.integrity,debris:world.chips.length};
  };
};
