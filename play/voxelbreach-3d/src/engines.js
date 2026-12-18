'use strict';
function crest(b,x,y,z,s=1){
 b.group(x,y,z,0,()=>{
  b.box('gold',0,0,0,.37,.37,.045,0,0,PI/4);
  b.box('shine',0,.165,.012,.105,.68,.04);
  for(let i of [-1,1])b.bar('gold',[i*.09,.08,0],[i*.36,.32,0],.105,.045);
  b.box('gold',0,-.27,0,.53,.064,.06);b.box('red',0,0,.036,.13,.13,.034,0,0,PI/4);
 },s)
}
function banner(b,x,y,z,s=1,col='red'){
 b.group(x,y,z,0,()=>{
  b.box('wine',0,-1,-.01,1.43,2.06,.07);
  b.box(col,0,-.94,.02,1.32,1.94,.07);
  b.put('gable',col,0,-2.22,.02,1.32,.66,.08,0,0,PI);
  for(let i of [-1,1]){
   b.box('gold',i*.565,-.98,.062,.036,1.95,.026);
   b.bar('gold',[i*.565,-1.95,.063],[0,-2.46,.063],.044,.026);
   b.put('facet','gold',i*.88,0,0,.15,.15,.15);
  }
  b.box('brass',0,0,.086,1.78,.086,.086);
  crest(b,0,-1.06,.086,1.15);
 },s)
}
function flag(b,x,y,z,s=1,col='red'){
 b.group(x,y,z,0,()=>{
  b.put('log','brass',0,1.37,0,.084,2.76,.084);
  b.put('facet','gold',0,2.82,0,.21,.23,.21);
  b.put('tip','shine',0,3,0,.155,.34,.155);
  for(let i=0;i<6;i++){
   let wave=t=>.21*sin(t*1.22),a=wave(i),d=wave(i+1),u=i/6;
   b.box(i===2?'gold':col,(i+.5)*.44,2.17+.09*sin(i*1.65)+.22*u,(a+d)/2,.04+Math.hypot(.44,d-a),.91-u*.49,.047,0,-Math.atan2(d-a,.44),.12*cos(i*1.55));
  }
  b.put('gable',col,2.96,2.45,.19,.44,.74,.05,0,0,-PI/2);
 },s)
}
function wheel(b,x,y,z,r=1){
 const start=b.parts.length;
 b.group(x,y,z,PI/2,()=>{
  b.section='Spoked wheel';
  for(let j=0;j<12;j++){
   let a=j*PI/6;
   b.box('beam',.855*sin(a),.855*cos(a),0,.48,.18,.28,0,0,-a);
   b.box('iron',.955*sin(a),.955*cos(a),0,.52,.08,.33,0,0,-a);
   if(!(j%2))b.box('honey',.455*sin(a),.455*cos(a),0,.12,.84,.13,0,0,-a);
  }
  for(let [c,z,w,h] of [['oak',0,.52,.42],['iron',0,.34,.55],['brass',0,.19,.63]])b.put('log',c,0,0,z,w,h,w,PI/2);
 },r)
 const pivot={x,y,z,r};
 for(let j=start;j<b.parts.length;j++)b.parts[j].hub=pivot
}
function cart(b,w,l,r,wheels=2){
 for(let i of [-1,1]){
  b.plank(i*w,r+.18,0,.34,.38,l+.65,'beam');
  b.box('honey',i*(w+.174),r+.24,0,.025,.075,l+.63);
 }
 for(let j=0;j<wheels;j++){
  const z=mix(-l/2,l/2,j/(wheels-1));
  b.plank(0,r,z,w*2+1,.25,.25,'iron');
  for(let i of [-1,1])wheel(b,i*(w+r*.34+.18),r,z,r);
 }
 for(let j=0;j<5;j++)b.plank(0,r+.4,l*(j*.25-.5),2*w+.32,.22,.32,j%2?'oak':'honey');
}
function trebuchet(b,angle=-.86){
 cart(b,1.44,4.65,.72);
 for(let s of [-1,1]){
  let x=s*1.24;
  b.plank(x,3.12,0,.36,4.4,.44);
  for(let h of [-1,1]){
   b.bar('beam',[x,1.22,h*2.41],[x,5.06,0],.34,.36,'cut','timber');
   b.bar('honey',[x+s*.18,1.27,h*2.38],[x+s*.18,4.98,0],.08,.11);
   b.box('iron',x,1.51,h*2.21,.47,.32,.53);
   b.bar('oak',[x,1.25,h*1.6],[x,2.7,-h*.75],.19,.18);
  }
  b.box('iron',x,5.01,0,.5,.55,.57);
  for(let y of [1.54,3,4.44])b.box('iron',x,y,0,.42,.17,.49);
  b.put('disc','brass',x*1.3,5.1,0,.56,.18,.56,0,0,PI/2);
 }
 b.put('log','iron',0,5.1,0,.43,3.64,.43,0,0,PI/2);
 b.put('log','oak',0,1.67,1.7,.6,2.96,.6,0,0,PI/2);
 for(let i=-2;i<=2;i++)b.put('log','sand',i*.12,1.67,1.7,.665,.1,.665,0,0,PI/2);
 b.group(0,5.1,0,0,()=>{
  b.section='Throwing arm';
  b.plank(0,0,1.6,.42,.44,7.65,'oak');
  b.box('honey',0,.225,1.64,.24,.036,7.58);
  for(let z of [-2,-.54,.48,2.9,4.35,5.26])b.box('iron',0,0,z,.49,.5,.164);
  b.group(0,0,-2,0,()=>{
   b.section='Hanging counterweight';
   b.put('log','iron',0,0,0,.21,1.46,.21,0,0,PI/2);
   for(let s of [-1,1])b.box('iron',s*.6,-.68,0,.14,1.42,.23);
   for(let i=0;i<4;i++)b.plank(0,-1.02-.25*i,0,1.68,.242,1.37,i%2?'beam':'oak');
   for(let x of [-.67,.67])b.box('iron',x,-1.41,0,.14,1.12,1.43);
   for(let z of [-.49,.49])b.box('iron',0,-1.41,z,1.74,1.12,.108);
   for(let i=-1;i<=1;i++)b.put('rough','smoke',i*.42,-.87,0,.5,.37,1);
  },1,-angle);
  b.group(0,0,5.24,0,()=>{
   b.section='Sling';
   for(let s of [-1,1])b.bar('sand',[0,0,0],[s*.43,-1.73,.22],.051,.051,'log');
   b.put('facet','soot',0,-1.54,.22,.86,.83,.83);
   b.put('cut','bark',0,-1.88,.22,1.03,.24,.7);
   for(let s of [-1,1])b.box('brass',s*.42,-1.8,.22,.085,.36,.68);
  },1,-angle);
 },1,angle);
 for(let s of [-1,1])b.group(s*1.46,3.76,0,s*PI/2,()=>banner(b,0,0,0,.58));
}
function bombard(b){
 cart(b,1.01,2.27,.72);
 for(let i of [-1,1]){
  b.plank(i*.73,1.48,0,.32,1.1,1.46,'beam');
  b.put('disc','iron',i*.98,1.71,0,.79,.29,.79,0,0,PI/2);
  b.put('log','gold',i*1.16,1.71,0,.44,.15,.44,0,0,PI/2)
 }
 b.group(0,1.82,0,0,()=>{
  b.section='Bronze tube';
  b.put('disc','bronze',0,0,.65,1.31,4.02,1.31,PI/2);
  b.put('facet','bronze',0,0,-1.33,1.34,1.44,.86);
  for(let z of [-1.31,-.98,.21,1.98,2.54])b.put('disc','brass',0,0,z,1.54,.196,1.54,PI/2);
  for(let z of [-1.17,.37,2.14,2.39])b.put('disc','gold',0,0,z,1.39,.065,1.39,PI/2);
  b.put('disc','coal',0,0,2.674,1.02,.025,1.02,PI/2);
  for(let j=0;j<12;j++)b.put('facet','gold',.656*sin(j*PI/6),.656*cos(j*PI/6),.93,.103,.103,.15);
 },1,-.17)
}
function pitched(b,x,y,z,w,h,d,col='slate',count=5){
 b.group(x,y,z,0,()=>{
  for(let s of [-1,1])for(let j=0;j<count;j++){
   let f=(j+.5)/count;
   b.plank(s*w*.5*f,h*(1-f),0,Math.hypot(w/2,h)/count+.08,.17,d,j%2?col:(col==='slate'?'blue':'oak'),0,-s*Math.atan2(h,w/2))
  }
  b.plank(0,h,0,.26,.24,d+.12,'brass')
 })
}
function belfry(b){
 cart(b,1.61,3.42,.72,3);
 for(let k=0;k<3;k++){
  b.section='Deck '+(k+1);
  let w=1.53-k*.09,y=1.23+k*2.3;
  for(let i=-3;i<=3;i++)b.plank(i*w/3,y,0,w*.32,.16,3.86);
  for(let s of [-1,1]){
   for(let h of [-1,1])b.plank(s*w,y+1.15,h*1.64,.265,2.52,.26,'beam');
   for(let h of [-1,1])b.bar(h===1?'honey':'beam',[s*w,y+.17,h*1.58],[s*w,y+2.21,-h*1.58],.167,.17,'cut','timber');
   b.plank(s*w,y+2.17,0,.34,.28,3.83,'oak');
   b.box('iron',s*w,y+2.14,0,.365,.108,3.93);
   for(let i of [-1,1])b.put('log','gold',s*(w+.17),y+2.14,i*1.63,.216,.106,.216,0,0,PI/2);
  }
  for(let i=0;i<(k<2?7:3);i++)b.plank(0,y+.23+.3*i,1.82,w*2+.3,.28,.16,i%2?'oak':'honey');
  for(let s of [-1,1])b.box('iron',s*(w-.14),y+1,1.93,.13,2.1,.1);
 }
 for(let i=0;i<14;i++)b.box('honey',0,1.57+.47*i,-1.92,.93,.103,.18);
 for(let s of [-1,1])b.box('beam',s*.5,4.55,-1.92,.114,7.01,.19);
 pitched(b,0,8.11,0,3.85,1.3,4.36,'beam');
 for(let s of [-1,1]){
  b.group(s*1.68,7.81,0,s*PI/2,()=>banner(b,0,0,0,1.02));
  b.bar('iron',[s*1.37,7.76,1.83],[s*1.37,5.53,3.14],.047,.047);
 }
 b.plank(0,5.76,2.47,2.97,.18,1.52,'beam',0,0,.36);flag(b,0,9.39,-1,1.08)
}
function ram(b){
 cart(b,1.14,3.81,.55);
 for(let s of [-1,1])for(let h of [-1,1]){
  b.plank(s*1.09,1.89,h*1.74,.23,2.18,.23,'beam');
  b.bar('iron',[s*.74,2.92,h*1.37],[0,1.67,h*1.37],.098,.098,'log');
  b.bar('oak',[s*1.09,1,h*1.8],[s*1.09,2.88,-h*1.8],.17,.14,'cut','timber');
 }
 b.put('log','oak',0,1.62,.38,.79,5.85,.79,PI/2,0,0,'timber');
 for(let z of [-2.33,-1.37,1.37,2.84,3.21])b.put('log','iron',0,1.62,z,.93,.21,.93,PI/2);
 b.put('tip','steel',0,1.62,3.66,.936,.79,.936,PI/2);
 pitched(b,0,2.91,0,3.52,1.22,4.83,'slate');
 for(let z of [-2.22,-1,1,2.22])for(let s of [-1,1])b.bar('iron',[0,4.26,z],[s*1.81,3,z],.165,.153);
 banner(b,0,4.05,2.46,.59)
}
function ballista(b){
 cart(b,.83,1.88,.51);
 b.plank(0,1.39,0,.64,1.13,.65,'beam');
 b.plank(0,2,0,.59,.34,4.08);
 for(let s of [-1,1]){
  b.plank(0,2+s*.47,.87,3.6,.22,.62,'beam');
  b.put('log','sand',s*1.34,2,.87,.57,1.38,.57);
  for(let h of [-1,1])b.put('disc','iron',s*1.34,2+h*.67,.87,.7,.21,.7);
  b.bar('honey',[s*1.35,2,.87],[s*2.85,2,.28],.2,.24,'cut');
  b.bar('sand',[s*2.85,2,.28],[0,2.22,-1.86],.045,.045);
 }
 b.put('log','oak',0,2.25,.42,.144,4.64,.144,PI/2);
 b.put('tip','steel',0,2.25,2.89,.43,.76,.43,PI/2);
 b.box('red',0,2.34,-1.4,.059,.39,.67);
}
