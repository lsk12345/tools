'use strict';
const ctx=dash.getContext('2d'),lime='#dfff31',white='#fffef7',mutedText='#b7b9ca',dark='#11111f',aqua='#65f8e6',panel='rgba(15,15,27,.938)';
let W,H,scale=1,open=true,buttons=[],drag=null,touch=false,camMode=0,camYaw=0,HZ=60,portrait=false;
const titleFace='"Arial Black",Arial,sans-serif',mono='Menlo,Consolas,monospace',bold='Impact,"Arial Narrow",sans-serif';
function rect(x,y,w,h,c,r=0){
 ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
function poly(c,...xy){
 ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);ctx.closePath();ctx.fill()
}
function line(x,y,X,Y,c,l=1){
 ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
}
function text(s,x,y,size,col=white,face='Arial',weight=700,align='left',skew=0,width=900){
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,-skew,1,0,0);ctx.fillStyle=col;ctx.font=weight+' '+size+'px '+face;
 ctx.textAlign=align;ctx.fillText(s,0,0,width);ctx.restore()
}
function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
function gradient(x,y,w,h,a,b,vertical=true){
 let g=ctx.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
}
function logo(x,y,s){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 poly(lime,0,0,11,0,17,22,36,0,48,0,20,34,10,34);
 poly(white,51,0,77,0,71,8,54,8,49,14,64,14,58,22,42,22,32,34,23,34);ctx.restore()
}
function action(x,y,w,h,cb){buttons.push({x,y,w,h,cb})}
function keycap(s,x,y,w=26,on=false){
 rect(x,y,w,22,on?lime:'#ffffff2c',4);text(s,x+w*.5,y+15.5,12,on?dark:white,mono,800,'center')
}
function hud(){
 let b=body;
 buttons=[];ctx.clearRect(0,0,W,H);
 gradient(0,0,W,162,'#101023b0','#10102300');gradient(0,H-184,W,184,'#10102300','#080917e3');
 logo(32,29,.9);text('VEHICLEFORGE',109,59,35,white,titleFace,1000,'left',.19,297);text('3D',418,59,35,lime,titleFace,1000,'left',.19);
 if(!portrait){line(497,31,497,60,'#ffffff88');text('GODOT 4',518,43,14,white,mono);text('PROVING GROUNDS',518,61,13,white,mono)}
 let xx=31;
 for(let i=0;i<4;i++){
  let w=[115,158,149,170][i],y=81,sel=idx===i;
  rect(xx,y,w,42,sel?lime:panel,6);
  rect(xx+10,y+10,23,22,sel?'#171729':'#ffffff21',4);
  text(''+(i+1),xx+21,y+26,14,sel?lime:white,mono,800,'center');
  text(fleet[i].name,xx+43,y+27,16,sel?dark:white,'Arial',800);
  action(xx,y,w,42,()=>switchCar(i));xx+=w+5
 }
 let px=W-347,py=28;
 if(!open){px=W-224;rect(px,py,195,47,panel,7);text('Inspector     [ I ]',px+18,py+30,16,lime,mono);action(px,py,195,47,()=>open=true)}
 else{
  if(portrait)py=140;
  rect(px,py,318,458,panel,12);rect(px+1,py,316,56,'#ffffff09',[11,11,0,0]);
  rect(px,py+15,4,26,lime);dot(px+23,py+28,4,lime);
  text('RaycastWheel3D',px+37,py+35,21,white,mono,800);
  text('−',px+296,py+36,25,mutedText,'Arial',600,'center');
  action(px,py,318,56,()=>open=false);
  let slidersDef=[['k','spring_stiffness',16,72],['d','drift_grip',.1,.95],['g','crash_detach_threshold',2,18]];
  slidersDef.forEach(([id,label,lo,hi],i)=>{
   let x=px+20,y=py+83+i*61,l=278,t=(setup[id]-lo)/(hi-lo);
   text(label,x,y,14,white,mono,500);text(id==='d'?setup.d.toFixed(2):id==='k'?setup.k+' kN/m':setup.g+' g',x+l,y,14,lime,mono,800,'right');
   rect(x,y+17,l,5,'#3d3d51',3);rect(x,y+17,l*t,5,lime,3);dot(x+l*t,y+19.5,7,lime);dot(x+l*t,y+19.5,3,dark);
   action(x-6,y+4,l+12,32,(u)=>{drag=pos=>{setup[id]=Math.round((lo+clamp((pos-x)/l)*(hi-lo))*(id==='d'?100:1))/(id==='d'?100:1)};drag(u)})
  });
  line(px+20,py+243,px+298,py+243,'#383849');
  text('COMPRESSION',px+20,py+272,14,mutedText,mono);text('G-FORCE',px+207,py+272,14,mutedText,mono);
  let gy=py+346,gx=px+246;
  wheels.forEach((w,j)=>{
   let y=py+301+j*29;let color=w.c>.79?'#ff8654':aqua;
   text(w.o.name.slice(-2),px+20,y,14,white,mono);
   for(let k=0;k<15;k++)rect(px+47+k*6.1,y-11,4.5,12,w.c*15>k?color:'#34354a',.8);
   text(Math.round(w.c*100)+'%',px+181,y,14,color,mono,700,'right')
  });
  for(let r of [22,45]){ctx.strokeStyle='#444457';ctx.lineWidth=1;ctx.beginPath();ctx.arc(gx,gy,r,0,TAU);ctx.stroke()}
  line(gx-50,gy,gx+50,gy,'#515066');line(gx,gy-50,gx,gy+50,'#515066');
  let g=Math.hypot(b.gx,b.gz),f=43/max(2,g);
  line(gx,gy,gx+b.gx*f,gy-b.gz*f,lime,2);dot(gx+b.gx*f,gy-b.gz*f,5,lime);
  text(g.toFixed(2)+' g',gx,py+414,15,lime,mono,700,'center');
  text('LIVE',px+36,py+438,13,aqua,mono);dot(px+23,py+433,3,aqua);text('I   /   COLLAPSE',px+296,py+438,13,mutedText,mono,600,'right')
 }
 const yy=H-(touch?212:121);
 rect(30,yy,272,65,panel,8);rect(30,yy+15,4,35,lime);
 text('SECTOR   0'+(selected+1)+' / 04',50,yy+22,12,lime,mono);
 text(sectors[selected][0].toUpperCase(),49,yy+49,21,white,titleFace,900,'left',.14,170);
 keycap('TAB',242,yy+22,42);
 action(30,yy,272,65,()=>reset(selected+1));
 function tool(x,label,code,w,cb){
  text(label,x,yy+94,14,white,'Arial');keycap(code,x+w,yy+78,24);
  action(x-4,yy+67,w+33,45,cb)
 }
 tool(32,'Reset','R',45,()=>reset());tool(115,'View','C',39,()=>camMode=(camMode+1)%3);tool(191,muted?'Muted':'Sound','M',52,soundOn);
 if(!touch&&W>1060){
  let x=W/2-243,y=H-62;
  rect(x,y,486,41,'#10101ce0',6);
  keycap('WASD',x+13,y+10,49,!!pressed.KeyW);text('Drive',x+71,y+26,15);
  keycap('SPACE',x+134,y+10,57,!!pressed.Space);text('Drift',x+200,y+26,15);
  keycap('SHIFT',x+253,y+10,58,b.boost);text('Nitro',x+320,y+26,15);
  keycap('I',x+377,y+10,23);text('Inspect',x+411,y+26,15)
 }
 let x=W-304,y=H-(touch?141:50);
 let v=speed(),rev=rpm()/8000;
 text(String(v).padStart(3,'0'),x+174,y-22,96,white,bold,900,'right',.16,165);
 text('KM/H',x+193,y-24,18,white,titleFace,900,'left',.14);
 poly(lime,x+206,y-99,x+259,y-99,x+250,y-57,x+197,y-57);
 text(''+gear(),x+225,y-66,31,dark,titleFace,900,'center',.17);
 for(let k=0;k<25;k++){
  let X=x+k*10.5,Y=y-4;
  poly(k<rev*25?(k>20?'#ff5943':lime):'#ffffff4a',X,Y,X+8,Y,X+5,Y+10,X-3,Y+10)
 }
 text('N₂O',x-5,y+32,16,aqua,titleFace,900,'left',.12);rect(x+42,y+22,214,9,'#ffffff38',3);rect(x+42,y+22,214*b.nitro,9,aqua,3);
 if(eventTime>0&&!portrait){
  let str=lastEvent,w=clamp(str.length*11.7+55,248,485);
  rect(W*.5-w*.5,H*.238,w,41,panel,6);text(str,W*.5,H*.238+27,18,b.flash?'#ff9255':lime,mono,800,'center')
 }
 if(touch){
  for(let [x,s,k] of [[25,'◀','KeyA'],[115,'▶','KeyD'],[W-391,'N₂O','ShiftLeft'],[W-300,'DRIFT','Space'],[W-209,'▼','KeyS'],[W-118,'▲','KeyW']]){
   rect(x,H-96,81,79,pressed[k]?lime:panel,15);text(s,x+40,H-49,19,pressed[k]?dark:white,titleFace,800,'center');action(x,H-96,81,79,()=>k)
  }
 }
}
const pointers=new Map();
function events(){
 function coord(e){return [e.clientX*W/innerWidth,e.clientY*H/innerHeight]}
 function match(x,y){return buttons.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)}
 dash.onpointerdown=e=>{
  dash.focus({preventScroll:true});dash.setPointerCapture(e.pointerId);
  if(e.pointerType==='touch')touch=true;
  let [x,y]=coord(e),k=match(x,y)?.cb(x);
  if(typeof k==='string'){pointers.set(e.pointerId,k);pressed[k]=true}
 };
 dash.onpointermove=e=>{
  let [x,y]=coord(e);
  if(drag)drag(x);dash.style.cursor=match(x,y)?'pointer':'default'
 };
 dash.onpointerup=dash.onpointercancel=e=>{drag=null;let key=pointers.get(e.pointerId);if(key){pressed[key]=false;pointers.delete(e.pointerId)}};
 window.onkeydown=e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  let c=e.code;
  if(c==='Tab'||c==='Space'||c.startsWith('Arrow'))e.preventDefault();
  pressed[c]=true;if(e.repeat)return;
  if(c==='KeyR')reset();
  if(c==='Tab')reset(selected+(e.shiftKey?-1:1));
  if(c==='KeyM')soundOn();
  if(c==='KeyI')open=!open;
  if(c==='KeyC')camMode=(camMode+1)%3;
  if(/^Digit[1234]$/.test(c))switchCar(Number(c.slice(-1))-1)
 };
 window.onkeyup=e=>pressed[e.code]=false;
 window.onblur=()=>{pressed={};pointers.clear();drag=null};
 window.onresize=resize
}
function resize(){
 let w=innerWidth,h=innerHeight;portrait=w/h<1.18;
 let px=studio?1:min(devicePixelRatio,1.5,1920/w);
 renderer.setSize(Math.round(w*px),Math.round(h*px),false);
 dash.width=road.width;dash.height=road.height;
 cam.aspect=w/h;
 W=max(774,min(1560,1020*cam.aspect));H=W/cam.aspect;scale=dash.width/W;ctx.setTransform(scale,0,0,scale,0,0);
 if(!studio&&innerWidth<920){touch=navigator.maxTouchPoints>0;open=!portrait&&!touch}
}
function view(dt){
 let b=body;
 chase=mix(chase,b.started?1:0,1-Math.exp(-dt*3));
 camYaw=mix(camYaw,b.yaw,1-Math.exp(-dt*7));if(!b.started)camYaw=b.yaw;
 let h=camYaw,off=mix(-3.88,.23,chase),d=mix(5.83,camMode===1?5.44:camMode===2?10.52:7.89,chase),height=mix(idx===2?2.16:1.76,camMode===1?2.05:camMode===2?5.25:3.18,chase);
 let y=max(0,b.y);
 cam.position.set(b.x+off*cos(h)-sin(h)*d,y+height+b.flash*.36*sin(clock*72),b.z+off*sin(h)+cos(h)*d);
 cam.lookAt(b.x+sin(h)*chase*5.12+.73*(1-chase),y*.78+mix(1.13,.82,chase),b.z-cos(h)*chase*5.12-.89*(1-chase));
 cam.fov=mix(39,53+min(6,speed()*.03)+(b.boost?4:0),chase)+(portrait?15:0)
}
let last=0,carry=0;
function loop(ms){
 let dt=clamp((ms-last)/1000,0,.064);last=ms;carry+=dt;
 while(carry>=1/120){step(1/120);carry-=1/120}
 flame();view(dt);paint();hud();motorUpdate();requestAnimationFrame(loop)
}
async function init(){
 await Promise.all(Object.entries(models).map(unpack));
 resize();backdrop();surface();details();reset();events();
 document.querySelector('#load').remove();
 if(!studio)requestAnimationFrame(loop);else window.capture=window.renderShot;
 window.ready=true
}
const composite=document.createElement('canvas');
function output(){
 if(composite.width!==road.width||composite.height!==road.height){composite.width=road.width;composite.height=road.height}
 let c=composite.getContext('2d');c.drawImage(road,0,0);c.drawImage(dash,0,0);return composite.toDataURL('image/png')
}
init()
