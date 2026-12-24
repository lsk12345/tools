'use strict';
// All dimensions in metres. A piece groups the parts sharing one rigid transform.
const palette={
 steel:[0x344965],dark:[0x10192e],edge:[0x7188a0],silver:[0xceddea],black:[0x050c18],
 chalk:[0xc3c7d5],grate:[0x182a44],gold:[0xf79630],red:[0xcd2343],violet:[0x643876],
 cyan:[0x43faff,1],blue:[0x287aff,1],pink:[0xff1969,1],rose:[0xff93bb,1],amber:[0xffab42,1],
 ice:[0xccfcff,1],purple:[0xb566ff,1],hot:[0xff4324,1],glass:[0x2182b6,2],tint:[0x483da0,2],
 screen:[0x091630,3],shard:[0x80eaff,4],road:[0x162541,5],mask:[0xff1969,6],skyport:[0x28cdff,7],
 pad:[0x414f64,8],pier:[0xff2666,9],azure:[0x1d5ca8],alloy:[0x566f85],brass:[0xd6864b]
};
const shapes={box:new T.BoxGeometry(),tube:new T.CylinderGeometry(.5,.5,1,16),
 ring:new T.TorusGeometry(.452,.048,6,32),tile:new T.PlaneGeometry(),
 nut:new T.CylinderGeometry(.5,.5,1,8),tip:new T.CylinderGeometry(.24,.5,1,16),
 stone:new T.DodecahedronGeometry(.55)};
const models={};
let recipe,unit;
function piece(type,x,y,z,tag=0){unit={type,p:v(x,y,z),tag,parts:[]};recipe.push(unit);return unit}
function part(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const q=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
 const m=new T.Matrix4().compose(v(x,y,z),q,v(w,h,d));
 unit.parts.push({shape,c,m});return unit
}
function box(...a){return part('box',...a)}
function tube(...a){return part('tube',...a)}
function ring(c,x,y,z,r,vertical=false){return part('ring',c,x,y,z,r,r,r,vertical?0:-pi/2)}
function face(c,x,y,z,w,h,rx=0,ry=0){return part('tile',c,x,y,z,w,h,1,rx,ry)}
function beam(c,x,y,z,u,f,g,w,d=w){
 const dir=v(u-x,f-y,g-z),l=dir.length();
 return box(c,(x+u)/2,(y+f)/2,(z+g)/2,w,l,d,new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()))
}
function build(name,fn){recipe=[];fn();models[name]=recipe;return recipe}
const sides=[-1,1],floors=10,ht=3.6,topY=ht*floors,span=4;
function panel(w=2.8,yaw=0,c='glass'){
 box(c,0,0,0,w-.08,3.38,.1,0,yaw);
 for(let s of sides){
  box('grate',s*(w/2-.039)*Math.cos(yaw),0,-s*(w/2-.039)*Math.sin(yaw),.073,3.49,.18,0,yaw);
  box('alloy',0,s*1.66,0,w,.075,.17,0,yaw)
 }
}
build('Neon_Corporate_Glass_Tower',()=>{
 for(let f=0;f<floors;f++){
  const y=ht*f,lum=f%3===2?'cyan':'blue';
  piece('floor',0,y+.07,0,f);
  box('dark',0,0,0,16.95,.3,14.15);
  box('steel',0,-.18,0,17.08,.11,14.28);
  for(let s of sides){
   box(lum,0,-.1,s*7.15,16.94,.06,.07);box(lum,8.55*s,-.1,0,.07,.06,14.25);
   box('dark',0,.48,5.2*s,16,.8,.15);
   box('edge',0,2.99,4.5*s,15,.07,.08);
   for(let i=-1;i<=1;i++)box((f+i)%4?'ice':'amber',i*4.7,3.19,s*4.8,3.25,.09,.25)
  }
  piece('core',0,y+1.75,0,f);
  box('grate',0,0,0,5.4,3.6,4.4);
  for(let a of sides)for(let b of sides){
   piece('column',7.98*a,y+1.8,6.6*b,f);
   box('steel',0,0,0,.9,3.59,.86);
   box('black',.37*a,0,.33*b,.4,3.55,.4);
   box('cyan',.53*a,.05,.5*b,.13,3.42,.14);
   box('alloy',-.25*a,.06,.49*b,.13,3.4,.11);
   box('dark',0,1.48,0,1.12,.51,1.1);
   box('ice',0,1.51,0,1.13,.07,1.11)
  }
  for(let s of sides){
   for(let i=0;i<6;i++){
    piece('glass',(i-2.5)*2.8,y+1.82,s*7,f);panel(2.8,s===1?0:pi,(i+f)%5?'glass':'tint')
   }
   for(let i=0;i<5;i++){
    piece('glass',s*8.4,y+1.82,(i-2)*2.8,f);panel(2.8,s*pi/2)
   }
  }
 }
 piece('roof',0,topY,0,floors);box('steel',0,0,0,17.6,.51,14.8);box('dark',0,-.34,0,17.85,.36,15.1);
 box('cyan',0,-.43,0,17.93,.08,15.18);box('edge',0,.27,0,17.4,.04,14.65);
 for(let s of sides){
  box('grate',s*8.58,.38,0,.3,.31,14.65);
  box('ice',s*8.58,.56,0,.28,.05,14.67);
  for(let j=-4;j<=4;j++){box('dark',j*1.91,.29,s*7.21,1.85,.21,.22);box('cyan',j*1.91,.406,s*7.21,1.23,.035,.13)}
 }
});
build('Suspended_Glass_Skybridge_Span',()=>{
 for(let i=0;i<3;i++){
  piece('deck',0,3.6*i,0,i);
  box('steel',0,0,0,span-.018,.32,5.55);box('black',0,-.16,0,span-.018,.12,5.8);
  for(let s of sides){
   box('edge',0,0,s*2.84,span-.01,.38,.17);
   box(i===1?'pink':'cyan',0,0,s*2.95,span-.025,.15,.08);
   box('ice',0,-.23,s*2.74,span-.12,.07,.11);
   box('dark',s*1.82,-.28,0,.21,.25,5.67);
   if(i<2)box('amber',0,.19,s*2.31,3.89,.025,.08)
  }
 }
 for(let i=0;i<2;i++)for(let s of sides){
  for(let d of sides){
   piece('glass',d,1.8+i*3.6,2.53*s,i);panel(2,0,i?'glass':'tint')
  }
  piece('truss',0,1.8+i*3.6,2.86*s,i);
  box('dark',-1.93,0,0,.25,3.62,.38);
  for(let j of sides){
   beam('alloy',-1.86,j*1.61,0,1.9,-j*1.61,0,.23,.23);
   beam(i?'cyan':'rose',-1.86,j*1.61,.124*s,1.9,-j*1.61,.124*s,.059,.045)
  }
  box('black',0,0,0,.51,.5,.41,0,0,pi/4);
  box('ice',0,0,.21*s,.22,.22,.03,0,0,pi/4)
 }
});
build('Rooftop_LED_Billboard_Rig',()=>{
 for(let i of sides){
  piece('strut',3.55*i,1.94,0,i);
  for(let s of sides){
   box('grate',0,-1.7,1.41*s,1.2,.45,1.2);
   box('gold',0,-1.45,1.41*s,1.05,.16,1.05);
   beam('steel',0,-1.42,1.46*s,0,1.9,0,.51,.49);
   beam('amber',.27,-1.42,1.46*s,.27,1.9,0,.04,.135);
   beam('pink',0,-1.42,1.72*s,0,1.9,.26*s,.19,.08)
  }
  box('edge',0,.12,0,.35,.23,2.11);
  box('dark',0,1.37,0,1,.9,1.36);box('pink',0,1.37,0,1.05,.12,1.4)
 }
 piece('sign',0,7.45,0);
 box('dark',0,0,0,18.22,7.93,1.13);
 face('mask',0,0,.575,17.8,7.42);
 for(let i of sides){
  box('steel',0,i*3.95,0,18.43,.27,1.38);
  box('pink',0,i*3.97,.706,18.46,.108,.08);
  box('rose',0,i*3.78,.61,17.96,.055,.06);
  box('alloy',9.14*i,0,0,.31,7.97,1.24);box('pink',9.17*i,0,.67,.19,7.8,.135);
  for(let j=-4;j<=4;j++){
   box('black',2*j,i*4.13,0,1.75,.15,1.05);box('rose',2*j,i*4.23,.39,.95,.056,.17);
   if(i>0)box('steel',2*j,0,-.68,.21,7.8,.31)
  }
  beam('edge',8.9*i,-3.83,-.8,0,3.85,-.8,.28);
  box('grate',i*5,0,-.84,3.18,2.6,.57);
  for(let k=-4;k<=4;k++)box('black',i*5,k*.22,-1.14,2.81,.09,.08)
 }
});
build('Penthouse_Helipad_Deck',()=>{
 piece('heli',0,.47,0);
 part('nut','dark',0,-.09,0,10.7,.64,10.7,0,pi/8);
 box('steel',0,.19,0,9.8,.18,9.8);face('pad',0,.293,0,9.6,9.6,-pi/2);
 for(let j=0;j<8;j++){
  let x=5*Math.cos(j*pi/4),z=5*Math.sin(j*pi/4);
  tube('gold',x,.29,z,.4,.22,.4);tube('amber',x,.46,z,.32,.15,.32);
  box('dark',x*.83,-.28,z*.83,.52,.46,.52)
 }
});
build('Industrial_Rooftop_HVAC_Chiller',()=>{
 piece('hvac',0,1.22,0);
 box('alloy',0,0,0,4.6,1.94,2.36);
 for(let s of sides){
  box('dark',1.57*s,-1.05,0,.5,.3,2.65);box('dark',0,.04,1.2*s,4.4,1.6,.07);
  for(let j=-4;j<=4;j++)box('edge',0,j*.161,1.25*s,4.34,.048,.12,.19);
  tube('black',1.13*s,1,0,2,.14,2);ring('edge',1.13*s,1.1,0,2.05);
  for(let i=0;i<6;i++)box('steel',1.13*s,1.08,0,1.78,.072,.16,0,i*pi/6);
  tube('alloy',1.13*s,1.146,0,.45,.22,.45);
  box('grate',2.36*s,.15,0,.2,1.26,1.77);box('amber',2.47*s,.3,0,.03,.13,1.4)
 }
 box('gold',0,0,0,.23,2.06,2.66)
});
build('Elevated_Maglev_Track_Pier',()=>{
 piece('transit',0,0,0);
 box('steel',0,.68,0,4.12,1.34,3.9);box('dark',0,8.85,0,12,.76,5.23);
 box('edge',0,9.13,0,12,.29,5.49);
 for(let s of sides){
  box('alloy',0,4.8,.82*s,2.11,8.1,.94);
  box('dark',0,4.86,1.34*s,.77,7.67,.16);
  box('pink',0,4.86,1.45*s,.13,7.66,.08);
  beam('steel',s*3.9,8.51,0,0,5.41,0,1.15,2.03);
  box('black',0,9.46,1.41*s,12,.41,.4);
  box('blue',0,9.72,1.41*s,12,.13,.37);
  box('cyan',0,8.82,2.64*s,11.75,.105,.12)
 }
});
build('Armored_Server_Vault_Pod',()=>{
 piece('vault',0,1.87,0);
 box('gold',0,0,0,4.11,3.45,3.43);box('black',0,0,0,3.72,3.09,3.57);
 for(let s of sides){
  box('dark',1.64*s,0,0,.49,3.74,3.82);box('amber',1.65*s,0,1.94,.152,3.56,.04);
  for(let j=-4;j<=4;j++){
   box('alloy',0,j*.28,s*1.82,2.68,.2,.13);
   box(j%2?'amber':'cyan',.8,j*.28,s*1.92,.63,.048,.1)
  }
  box('grate',0,1.54*s,0,4.16,.14,3.59)
 }
 box('gold',0,0,1.97,1.17,1.17,.14,0,0,pi/4);ring('black',0,0,2.06,.85,true);
});
build('Patrol_Quad_Security_Drone',()=>{
 piece('drone',0,.76,0);
 box('black',0,0,0,1.55,.66,1.75);box('silver',0,.27,0,1.72,.31,1.96);
 box('red',0,.4,0,.43,.14,1.92);box('hot',0,.026,.9,1.3,.134,.11);
 part('stone','grate',0,-.46,.43,.82,.72,.82);ring('pink',0,-.46,.829,.44,true);
 tube('ice',0,-.455,.84,.25,.16,.25,pi/2);
 for(let a of sides)for(let s of sides){
  let x=a*1.51,z=s*1.18;
  beam('steel',0,-.19,0,x,.23,z,.27);
  tube('dark',x,.24,z,.4,.53,.4);ring('alloy',x,.31,z,1.46);
  ring(s>0?'pink':'cyan',x,.39,z,1.47);ring('blue',x,.16,z,.57);
  for(let j=0;j<3;j++)box('grate',x,.33,z,1.21,.062,.11,0,pi*j/3);
  box('gold',a*.9,.02,.15,.29,.4,.84)
 }
});
build('Cyber_Cargo_Hover_Van',()=>{
 piece('van',0,1.35,0);
 box('black',0,-.55,0,2.56,.5,5.94);box('silver',0,.31,-.77,2.61,2.01,4.39);
 box('azure',0,-.09,1.95,2.55,1.33,2.18);box('glass',0,.49,2.25,2.29,.94,1.31,.29);
 box('steel',0,1.03,1.84,2.55,.21,1.38);
 for(let s of sides){
  box('grate',1.342*s,.27,-.82,.16,1.73,4.02);
  for(let j=-4;j<=4;j++)box('alloy',1.44*s,.25,-.81+j*.414,.1,1.58,.11);
  box('amber',1.52*s,.16,-.8,.067,.15,3.98);
  box('ice',.87*s,-.15,3.08,.65,.19,.11);box('hot',.87*s,-.26,-3.035,.6,.16,.13);
  for(let a of sides){
   let x=1.37*s,z=1.95*a;
   part('nut','steel',x,-.58,z,1.23,.82,1.23);
   part('tip','dark',x,-1.02,z,1.07,.48,1.07);
   ring('cyan',x,-1.28,z,1.13);tube('blue',x,-1.31,z,.73,.084,.73)
  }
 }
 box('dark',0,-.21,3.09,.86,.36,.08);box('cyan',0,-.17,3.15,.62,.065,.04)
});
build('Street_Neon_Kiosk_Booth',()=>{
 piece('kiosk',0,0,0);
 box('steel',0,.16,0,4.3,.31,3.35);box('black',0,1.79,-1.25,3.91,3.33,.34);
 box('grate',0,.73,1,3.96,1.23,.6);box('alloy',0,1.39,1,4.15,.12,.97);
 for(let s of sides){
  box('glass',1.87*s,1.76,0,.12,3.2,2.4);
  box('alloy',1.93*s,1.79,1.23,.23,3.3,.25);box('pink',1.93*s,1.79,1.385,.125,3.3,.07);
  box('cyan',0,1+s*.24,1.33,3.47,.066,.06)
 }
 box('violet',0,3.39,0,4.57,.41,3.69);box('pink',0,3.61,0,4.59,.12,3.7);
 box('black',0,4.2,.35,3.38,1.41,.21);face('mask',0,4.2,.47,3.27,1.36);
 for(let i=-3;i<=3;i++){box('steel',i*.48,2.29,-.95,.33,1.29,.19);box(i%2?'pink':'blue',i*.48,2.7,-.825,.23,.32,.11)}
});
build('High_Voltage_Transformer_Bank',()=>{
 piece('power',0,1.53,0);
 box('dark',0,-1.38,0,4.18,.29,2.52);box('alloy',0,-.31,0,3.85,2.02,2.02);
 for(let i=-6;i<=6;i++)box('grate',i*.271,-.3,0,.14,1.93,2.29);
 for(let i=-1;i<=1;i++){
  tube('steel',1.25*i,1.1,0,.29,1,.29);
  for(let j=0;j<5;j++)tube(j%2?'cyan':'azure',1.25*i,.79+j*.16,0,.55,.09,.55);
  tube('brass',1.25*i,1.64,0,.38,.24,.38)
 }
 box('gold',0,0,1.18,.75,.75,.07,0,0,pi/4);box('black',0,0,1.24,.15,.59,.08,0,0,-.31)
});
build('Hologram_Projector_Pylon',()=>{
 piece('pylon',0,0,0);
 part('nut','steel',0,.39,0,2.66,.78,2.66);
 part('tip','dark',0,2.63,0,1.68,4.32,1.68);
 for(let j=0;j<6;j++){
  let x=Math.cos(j*pi/3),z=Math.sin(j*pi/3);
  beam('cyan',x*.88,.69,z*.88,x*.45,4.62,z*.45,.11);
  box('edge',x,1.07,z,.31,.84,.31)
 }
 for(let j=0;j<4;j++)ring(j%2?'cyan':'blue',0,4.65+j*.26,0,1.56+j*.52);
 part('stone','ice',0,6.37,0,.9,1.53,.9);ring('cyan',0,6.37,0,2.96,true)
});
build('Reinforced_Concrete_Core_Pillar',()=>{
 piece('column',0,2.4,0);
 box('alloy',0,0,0,1.82,4.57,1.82);
 for(let s of sides){
  box('dark',0,s*2.12,0,2.2,.55,2.2);box('gold',0,s*1.86,0,2.12,.116,2.12);
  for(let d of sides){
   box('steel',.85*s,0,.85*d,.28,4.75,.28);
   for(let i=-1;i<=1;i++)tube('grate',.61*s,i*.94,.923*d,.13,.07,.13,pi/2)
  }
 }
});
build('Tempered_Glass_Facade_Panel',()=>{
 piece('glass',0,1.8,0);panel();
 for(let a of sides)for(let b of sides){
  box('steel',a*1.28,1.53*b,0,.25,.42,.21);
  tube('silver',a*1.28,1.53*b,.119,.14,.07,.14,pi/2)
 }
});
build('Rooftop_Comms_Dish_Mast',()=>{
 piece('dish',0,0,0);
 tube('steel',0,.38,0,1.8,.75,1.8);tube('edge',0,3.46,0,.23,6.29,.23);
 for(let s of sides)beam('alloy',s*.88,.22,0,0,3.62,0,.14);
 for(let i=1;i<6;i++)box('grate',0,i,0,.66,.12,.36);
 part('tip','chalk',0,4.48,.25,2.61,.53,2.61,-1.2);
 ring('alloy',0,4.58,.49,2.69,true);
 beam('steel',0,4.46,0,0,5.01,1.59,.14);
 tube('gold',0,5.03,1.64,.36,.29,.36,-1.2);
 tube('hot',0,6.63,0,.31,.29,.31)
});
const looseFragments=cells(2.4,1.9,9,seed(55));
looseFragments.forEach((f,k)=>shapes['splinter'+k]=f.shape.center());
build('Shattered_Glass_And_Steel_Debris',()=>{
 piece('scrap',0,0,0);let r=seed(24);
 for(let j=0;j<52;j++){
  let x=(r()-.5)*5,z=(r()-.5)*3.8;
  const a=r(),h=.4*Math.exp(-.7*(x*x+z*z));
  if(j%6===0)part('stone','alloy',x,h+.08,z,.16+a,.15+r()*.36,.39+r()*.6,r()*.55,r()*5,r()*.38);
  else part('splinter'+(j%9),j%3?'glass':'shard',x,h+.11,z,.41+a,.56+r()*.85,1+r()*.91,pi*.5+r()*.53,r()*6,r()*.51)
 }
 for(let i=0;i<5;i++){
  let a=r()*2,x=r()*2-1,z=r()-.5;
  box('steel',x,.45,z,.16,.21,2.48,.17,a,.4);box('cyan',x,.57,z,.09,.042,2.45,.17,a,.4)
 }
});
// Convex polygon clipping against the perpendicular bisectors of nearby seeds.
function cells(w,h,n,random){
 const dots=Array.from({length:n},()=>[(random()-.5)*w,(random()-.5)*h]);
 return dots.map(([x,y])=>{
  let p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  for(let [u,f] of dots){
   const a=u-x,b=f-y,d=(u*u+f*f-x*x-y*y)*.5;
   if(a===0&&b===0)continue;
   const out=[];
   for(let j=0;j<p.length;j++){
    let s=p[j],e=p[(j+1)%p.length],l=s[0]*a+s[1]*b-d,r=e[0]*a+e[1]*b-d;
    if(l<=0)out.push(s);
    if((l<=0)!==(r<=0)){const t=l/(l-r);out.push([mix(s[0],e[0],t),mix(s[1],e[1],t)])}
   }
   p=out
  }
  return {x,y,shape:new T.ExtrudeGeometry(new T.Shape(p.map(([a,b])=>new T.Vector2(a-x,b-y))),{depth:.024,bevelEnabled:false})}
 })
}
