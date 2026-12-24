'use strict';
S.director=app=>{
 const {V,clamp}=S,{cam,renderer,fx}=app;
 const reel=window.reel=document.createElement('canvas'),ctx=reel.getContext('2d',{alpha:false});
 const W=reel.width=1920,H=reel.height=1080;
 const starts=[0,144,300,438,576,762,900];
 const cards=[
  ['Micky   /   3D PHYSICS SERIES','SKYWRECK','3D'],
  ['01   /   STRUCTURAL BREAKUP','LOSE A WING.'],
  ['02   /   THREE FLYABLE CRAFT','FLY THE GAUNTLET.'],
  ['03   /   NIGHT INTERCEPT','DODGE THE FLAK.'],
  ['04   /   EMERGENCY LANDINGS','BRING IT HOME.'],
  ['Micky   /   3D PHYSICS & .GLB SERIES','SKYWRECK','3D']
 ];
 let shot=-1,at=-1,f;
 function start(s){
  shot=s;at=-1;f=app.replace([0,1,2,0,0,0][s]);fx.reset(8402+shot);
  if(s===0)f.pose(858,144,228,149,.04,0,.55);
  if(s===1)f.pose(254,177,773,107,.025,0,-.11);
  if(s===2)f.pose(995,63,451,141,0,0,-.35);
  if(s===3)f.pose(-1449,97,1510,164,0,0,.12);
  if(s===4){
   f.gear=true;f.pose(0,13.57,684,123,-.034,0,.15,-9.1);
   f.fail(f.engines[0],true);f.throttle=.1;f.break('TipL',1,true);
  }
  if(s===5)f.pose(823,169,183,124,.062,0,.42);
  for(let [i,side] of [-1,1].entries()){
   fx.trails[i]=Array.from({length:31},(_,j)=>f.toWorld(V(side*f.spec.span*.49,f.id===1?1.36:.1,(f.id===0?5.4:1)+j*f.speed()/60)));
  }
 }
 function advance(t){
  const burst=(x,y,z,size,carry=0)=>fx.burst(f.p.clone().add(V(x,y,z)),size,f.v,carry);
  if(shot===0){
   f.input.roll=t<121?-.42:.08;f.input.pitch=.068;f.input.boost=true;
  }else if(shot===1){
   f.input.roll=.09;
   if(t===2)burst(15,5,-48,10);
   if(t===32)burst(-45,-16,-32,14);
   if(t===91){
    f.fail(f.engines[1]);f.break('TipL',2.12);
    burst(-16,1,1,6,.41);
   }
   if(t===118)f.break('EngineL1',1.79);
   if(t===136)burst(48,14,-13,11);
   if(t===181)burst(-9,7,-22,6.5);
  }else if(shot===2){
   f.input.roll=t<96?.24:-.37;f.input.pitch=.058;
   if(t%16===0){
    const s=t%32?1:-1;
    fx.push('trace',f.toWorld(V(s*1.63,0,-5)),V(s*7,-57,-343),.46,.77);
   }
   if(t===36)burst(-25,6,-43,9);
   if(t===89)burst(17,-3,-37,7);
   if(t===159)burst(-12,4,0,6);
   if(t===247)burst(37,14,-2,14);
  }else if(shot===3){
   f.input.roll=t<94?-.62:.56;f.input.pitch=.14;f.input.boost=true;
   if(t%4===0){
    let s=t%8?1:-1;
    fx.push('trace',f.p.clone().add(V(s*(9+fx.rand()*105),-47,-56-fx.rand()*147)),V(-s*58,145,114),.56,1.44);
   }
   if(t===13||t===152||t===244)burst(29,12,-72,11);
   if(t===45||t===108)burst(-24,4,-32,9.2);
   if(t===178)burst(14,6,-13,6.2);
   if(t===218)f.break('FinL',1.2);
  }else if(shot===4){
   f.input.roll=.12;
   if(t===155)f.break('TipR',1.53);
   if(t===200)burst(-3,1,9,5.2,.42);
   if(t===251)f.break('Rear',1.18);
   if(t===269)burst(1,1,6,7.38,.49);
  }else{
   f.input.roll=-.21;f.input.pitch=.02;
   if(t===4)burst(14,5,28,12,.54);
   if(t===48)burst(9,3,12,7.2,.54);
   if(t===73)burst(8,4,21,6.4,.36);
  }
  f.integrate();fx.step(f);
 }
 function paint(s,u){
  let pos,bank=0,shift=0,up=.042,angle=40;
  if(s===0){
   let a=.32+.79*u,d=29-9.5*u;
   pos=V(-Math.sin(a)*d,5.6-u*2.4,-Math.cos(a)*d);bank=-.091+u*.18;shift=.068;
  }else if(s===1){
   pos=V(-28+47*u,10.5+8*u,40-7*u);
   shift=.054;bank=.03-.16*u;angle=43;
  }else if(s===2){
   pos=V(-10+18*u,5.3-2*u,18.5+4*u);bank=.19-.31*u;up=.031;
  }else if(s===3){
   pos=V(6.13-10*u,5.6,18.2+3*u);angle=44;bank=.24*Math.sin(u*5);
  }else if(s===4){
   pos=V(-17.6-3.9*Math.sin(u*3.14),3.39+Math.sin(6*u)*1.58,-16+29*u);shift=-.078;
   bank=-.079+Math.sin(u*4)*.034;up=.061;angle=39;
  }else{
   pos=V(-17+1.9*u,5.6,-17.7+1.31*u);shift=.183;up=-.038;bank=-.095;
  }
  cam.near=.68;cam.fov=angle;cam.setViewOffset(W,H,-W*shift,H*up,W,H);
  cam.position.copy(f.p).add(pos);
  cam.position.y=Math.max(cam.position.y,S.ground(cam.position.x,cam.position.z)+.87);
  cam.up.set(0,1,0);
  cam.lookAt(f.p);cam.rotateZ(bank+fx.shake*.086*Math.cos(71*f.time));cam.updateProjectionMatrix();
  app.draw(shot*3+f.time,shot===3,true);
 }
 function slant(ctx,text,x,y,width,size,color){
  ctx.save();ctx.font='900 '+size+'px "Arial Black",Impact,Arial,sans-serif';
  ctx.translate(x,y);ctx.transform(1,0,-.185,1,0,0);
  ctx.scale(width/ctx.measureText(text).width,1);
  ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
 }
 function backdrop(ctx,x,y,w,h,side=false){
  let grad=ctx.createLinearGradient(x,y,side?w:x,side?y:y+h);
  grad.addColorStop(0,'#031323ec');grad.addColorStop(.56,'#0517288a');grad.addColorStop(1,'#00102100');
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h<0?-h*4:h);
 }
 function title(i,s,u){
  let end=s===5,first=s===0,[label,line]=cards[s],frame=i-starts[s],n=starts[s+1]-i;
  let fade=clamp(frame/13,0,1)*(end?1:clamp((n-2)/11,0,1));
  if(end)backdrop(ctx,0,0,1150,H,true);else backdrop(ctx,0,H,W,-422);
  ctx.save();
  ctx.globalAlpha=fade;
  let x=92-(1-fade)**3*116,y=end?508:944,w=first?712:end?664:[0,705,987,855,876][s];
  ctx.fillStyle='#ff542a';ctx.fillRect(x,y-155,68,7);
  ctx.fillStyle='#fff';ctx.font='bold 26px Menlo,monospace';ctx.fillText(label,x+84,y-142);
  slant(ctx,line,x,y,w,end?129:first?123:102,'#ffffff');
  if(end||first){
   ctx.save();ctx.translate(x+w+50,y-94);ctx.transform(1,0,-.185,1,0,0);
   ctx.fillStyle='#ff5528';ctx.fillRect(0,0,121,94);ctx.restore();
   slant(ctx,'3D',x+w+49,y-23,96,63,'#ffffff');
  }
  if(end){
   ctx.fillStyle='#e4f2ff';ctx.font='bold 28px Menlo,monospace';ctx.fillText('FLIGHT SANDBOX   +   16 .GLB MODELS',x+8,y+74);
   ctx.fillStyle='#ff5627';ctx.fillRect(x+8,y+112,286,7);
  }
  ctx.restore();
  if(!end&&n<=5||s&&frame<=4){ctx.fillStyle='rgba(255,242,206,'+(Math.max(5-n,4-frame)*.084)+')';ctx.fillRect(0,0,W,H)}
 }
 window.__renderTrailerFrame=(i,total=900,clean=false)=>{
  i=clamp(Math.floor(i*900/total),0,899);
  const s=starts.findLastIndex(n=>n<=i),u=(i-starts[s])/(starts[s+1]-starts[s]);
  let frames=i-starts[s];
  let tick=Math.round(s===1?Math.min(95,frames*2)+Math.max(frames-47.5,0)*.92:s===5?frames*.71:frames*2);
  if(s!==shot||tick<at)start(s);
  while(at<tick)advance(++at);
  paint(s,u);
  ctx.drawImage(renderer.domElement,0,0,W,H);
  if(!clean)title(i,s,u);
  return [s,at,f.damage,+f.p.y.toFixed(1),f.ended];
 };
 window.reelTitle=slant;
};
