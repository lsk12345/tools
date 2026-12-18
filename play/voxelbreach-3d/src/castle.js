'use strict';
function lancet(b,x,y,z,s=1,lit=false){
 b.group(x,y,z,0,()=>{
  b.box('smoke',0,0,0,.69,1.56,.105);
  b.put('gable','smoke',0,1,0,.69,.5,.105);
  const col=lit?'flame':'ink';
  b.box(col,0,.012,.043,.45,1.4,.091);b.put('gable',col,0,.914,.05,.45,.42,.089);
  b.box('brass',0,.035,.1,.048,1.51,.05);b.box('brass',0,.2,.1,.49,.052,.05);
  b.put('cut','ivory',0,-.795,.06,.91,.18,.28);
  for(let i of [-1,1])b.box('chalk',i*.219,.995,.07,.136,.63,.15,0,0,i*.657)
 },s)
}
function spire(b,y,d,h,n=4){
 b.section='Slate spire';
 b.put('disc','navy',0,y-.047,0,d,.25,d);
 b.put('disc','gold',0,y+.068,0,d*.993,.076,d*.993);
 for(let i=0;i<n;i++){
  const f=i/n,w=d*(1-.88*f),a=d*(1-.88*(i+1)/n);
  let key='cone'+n+'_'+i;
  if(!forms[key])lathe(key,16,a/w*.965);
  b.put(key,i%2?'slate':'blue',0,y+h*(i+.5)/n,0,w,h/n+.041,w);
  b.put('disc','navy',0,y+h*f+.12,0,w*.987,.108,w*.987);
 }
 b.put('bell','brass',0,y+h,0,d*.157,.37,d*.157);
 b.put('tip','gold',0,y+h+.46,0,d*.146,.76,d*.146);
 b.put('facet','shine',0,y+h+.78,0,.29,.36,.29);
}
function tower(b,roofed=true,levels=14,r=2.67,id='round'){
 let n=r<2?10:14,H=.75*levels;
 for(let j=0;j<levels;j++){
  const thick=j<2||j===levels-1,rad=r+(thick?.11:0),y=j*.75+.375;
  b.section='Ring '+(j+1);b.link=id;
  for(let i=0;i<n;i++){
   let a=(i+.5*(j%2))*TAU/n;
   b.group(0,y,0,a,()=>{
    const w=(rad+.55)*Math.tan(PI/n)*2;
    b.block(0,0,rad,w,.75,1.1,j===0?'smoke':j===levels-1?'chalk':null,'wedge');
    if(j===levels-2)b.put('cut','chalk',0,0,rad+.69,.43,.83,.49,-.21);
    if(j===levels-1||j===1||j===Math.floor(levels*.5))b.put('cut',j===1?'stone':'ivory',0,.305,rad+.592,w+.04,.18,.164);
    if(j===levels-4&&!(i%2))lancet(b,0,-.2,rad+.57,r>2?1.01:.72,i%4===0);
    if(j===4&&!(i%3))b.box('ink',0,.17,rad+.56,.17,1.02,.06);
    if(j===levels-1&&i%2===0){
     b.block(0,.87,rad+.14,w*.79,1.01,.84,'chalk','wedge');
     b.put('cut','ivory',0,1.359,rad+.14,w*.85,.163,.91);
    }
   });
  }
 }
 // Roof weight is distributed over the last complete ring.
 b.link=id;b.block(0,H-.1,0,r*2,.31,r*2,'navy','disc',0,0,'cap');
 if(roofed){
  b.put('disc','chalk',0,H+.93,0,r*1.72,2.18,r*1.72);
  for(let i=0;i<8;i++)b.group(0,H+1.23,0,PI*i/4,()=>lancet(b,0,0,r*.86,.66,i%3===1));
  spire(b,H+2.1,r*2.35,r*1.88);flag(b,0,H+2.1+r*1.88+.42,0,r*.47);
 }else flag(b,0,H,0,1.33);
 b.group(0,H-.19,0,-.17,()=>banner(b,0,0,r+.96,r*.529));
}
function wall(b,w=10,rows=8,id='wall',flags=true,d=1.4){
 const n=Math.round(w/1.44),step=w/n;
 for(let j=0;j<rows;j++){
  b.section='Course '+(j+1);b.link=id;
  const offset=j%2*.5;
  for(let i=0;i<n+(j%2);i++){
   let l=Math.max(0,i-offset),r=Math.min(n,i+1-offset),width=(r-l)*step,x=-w*.5+(l+r)*step/2,y=.75*j+.375;
   b.block(x,y,0,width,.75,d+(j<2?.26:0),j===0?'smoke':j===rows-1?'chalk':null);
   if(j===1||j===rows-1)b.put('cut',j===1?'stone':'ivory',x,y+.285,0,width,.2,d+.43);
   if(j===rows-2&&i%2)b.put('cut','chalk',x,y+.04,d*.54,.37,.83,.5,-.21);
   if(j===rows-3&&i%3===1)b.box('navy',x,y,d*.5+.02,.16,.85,.055);
   if(j===rows-1&&flags&&i%6===3)banner(b,x,y+.27,d*.5+.244,1.04);
  }
 }
 let teeth=Math.round(w/1.97);
 for(let i=0;i<teeth;i++){
  let x=-w/2+(i+.5)*w/teeth;
  b.block(x,rows*.75+.49,.17,1.046,.98,d*.69,'chalk');
  b.put('cut','ivory',x,rows*.75+.99,.17,1.146,.16,d*.79)
 }
}
function arch(b,r=2.36,y=3,d=2.37,id='arch'){
 b.section='Voussoirs';b.link=id;
 const n=13;
 for(let i=0;i<n;i++){
  let a=PI*((i+.5)/n-.5),key=i===6;
  const p=b.block(sin(a)*(r+.42),y+cos(a)*(r+.42),0,(r+.68)*PI/n,key?1.16:.94,d+(key?.28:0),key?'ivory':i%2?'chalk':'lime','ashlar',0,-a,'arch');
  p.voussoir=i;
  b.box(key?'brass':'stone',sin(a)*(r+.4),y+cos(a)*(r+.4),d*.51+(key?.16:0),.13,.53,.078,0,0,-a);
 }
}
function gatehouse(b){
 for(let s of [-1,1]){
  b.group(s*4.06,0,0,0,()=>{
   b.link='gate pier '+s;
   for(let j=0;j<13;j++){
    b.section='Guard room '+(j+1);
    const y=j*.75+.375;
    for(let t of [-1,1]){
     b.block(t*.819,y,0,1.64,.75,j<2?4.59:4.24,j===0?'smoke':null);
     if([1,8,12].includes(j))b.put('cut',j===1?'stone':'ivory',t*.819,y+.25,0,1.67,.24,4.72);
     if(j===11)b.put('cut','chalk',t*.97,y+.07,2.29,.45,.86,.65,-.23);
     if(j===10)lancet(b,t*.657,y,2.13,.79,true);
     if(j===5&&t===1)banner(b,-.8,y+1.81,2.21,1.39);
     if(j===12){
      for(let u of [-1,1]){
       b.block(t*1.09,y+.9,u*1.6,1.03,1.05,1.01,'chalk');
       b.put('cut','ivory',t*1.09,y+1.45,u*1.6,1.14,.16,1.13)
      }
      b.block(t*1.09,y+.9,0,1.03,1.05,.87,'chalk');
     }
    }
   }
   flag(b,0,9.75,0,1.27)
  })
 }
 arch(b,2.39,3.01,3.56,'gate arch');
 for(let i of [-1,1]){
  b.link='gate pier '+i;
  for(let j=0;j<3;j++)b.block(i*(2.38-j*.26),4.49+j*.75,0,.66+j*.52,.75,3.16);
 }
 b.group(0,6.181,0,0,()=>wall(b,4.94,2,'gate lintel',false,3.41));
 b.anchor=b.parts.find(p=>p.link==='gate lintel'&&p.kind==='stone'&&p.section==='Course 1'&&Math.abs(p.m.elements[12]-b.root.elements[12])<.14)||b.anchor;
 b.section='Royal arms';b.put('cut','navy',0,7,1.97,1.21,1.21,.22,0,0,PI/4);crest(b,0,6.94,2.11,1.48);
 b.section='Portcullis';b.link='grille';
 for(let i=-6;i<=6;i++){
  let x=i*.36,h=3+Math.sqrt(5.8-x*x);
  b.plank(x,h*.5+.1,-.47,.182,h,.24,'beam');
  for(let j of [1,2.6,3.6])b.put('log','gold',x,j,-.244,.083,.08,.083,PI/2);
 }
 for(let y of [1,2.6,3.6])b.plank(0,y,-.314,4.66,.21,.081,'iron')
}
function bridge(b,w=4.65,l=11){
 b.link='deck';
 for(let s of [-1,1]){
  b.plank(s*w*.389,.21,0,.36,.42,l,'beam');
  for(let i=0;i<=4;i++){
   let z=l*(i/4-.5);
   b.plank(s*w*.48,.73,z,.273,1.46,.29,'beam');
   b.box('iron',s*w*.48,1.32,z,.32,.18,.35);
   b.put('tip','brass',s*w*.48,1.57,z,.38,.27,.38)
  }
  b.plank(s*w*.48,1.13,0,.18,.19,l+.15,'oak');
  b.bar('iron',[s*w*.49,.79,l*.45],[s*w*.49,3.61,-l*.5],.067,.067,'log');
 }
 let n=Math.round(l/.42);
 for(let j=0;j<n;j++){
  const z=l*((j+.5)/n-.5);
  b.plank(0,.462,z,w,.17,l/n-.014,j%3===1?'oak':'honey');
  for(let s of [-1,1])b.put('log','iron',s*w*.389,.551,z,.09,.04,.09);
 }
}
function buttress(b){
 for(let s of [-1,1])for(let j=0;j<6;j++){
  b.link='pier '+s;
  b.block(2.51*s,.375+j*.75,0,j<2?1.61:1.26,.75,j<2?1.96:1.5);
  if(j===5||j===1)b.put('cut','ivory',2.51*s,.667+j*.75,0,1.66,.22,1.82);
 }
 arch(b,2,4.48,1.37,'arc');
 for(let i of [-1,1]){
  b.link='pier '+i;
  for(let j=0;j<3;j++)b.block(i*2.51,4.875+j*.75,0,1,.75,1.17);
  b.put('hip','slate',i*2.51,7.74,0,2.2,2,2.2);b.put('facet','gold',i*2.51,8.84,0,.26,.27,.26)
 }
}
function keep(b){
 for(let s=0;s<4;s++)b.group(0,0,0,s*PI/2,()=>{
  b.group(0,0,4,0,()=>wall(b,8.3,20,'keep '+s,false,1.32));
  for(let x of [-1.88,0,1.88])lancet(b,x,12.15,4.714,1.68,true);
  banner(b,0,9.92,4.77,1.92);
  b.group(4.05,0,4.05,0,()=>tower(b,true,16,1.86,'turret '+s),.893);
 });
 b.link='crown';b.block(0,15,0,8.58,.3,8.58,'navy','box',0,0,'cap');
 b.put('hip','slate',0,17.28,0,12.38,4.52,12.38);
 b.put('disc','chalk',0,18.68,0,4.74,4.16,4.74);
 for(let j=0;j<12;j++)b.group(0,19.33,0,j*PI/6,()=>lancet(b,0,0,2.37,.98,true));
 spire(b,20.66,5.93,5.86);flag(b,0,27,0,1.51)
}
function hall(b){
 for(let s of [-1,1]){
  b.group(s*3.15,0,0,s*PI/2,()=>wall(b,11.39,12,'nave '+s,false,1.09));
  b.group(0,0,s*5.28,s===1?0:PI,()=>{
   wall(b,6.37,12,'apse '+s,false,1.2);
   b.put('gable','chalk',0,10.75,0,6.94,3.5,.84);
   b.put('disc','gold',0,7.4,.61,2.69,.16,2.69,PI/2);
   b.put('disc','navy',0,7.4,.73,2.36,.11,2.36,PI/2);
   for(let i=0;i<6;i++)b.box('brass',0,7.4,.8,.087,2.4,.075,0,0,i*PI/6);
   b.put('facet','flame',0,7.4,.93,.59,.61,.19);
   for(let x of [-1.49,0,1.49])lancet(b,x,3.42,.62,1.63,true)
  });
  for(let j=0;j<3;j++){
   b.group(s*5.28,0,j*4.22-4.22,0,()=>buttress(b),.79);
   b.group(s*3.73,5.89,j*4.22-2.89,s*PI/2,()=>lancet(b,0,0,0,1.53,true))
  }
 }
 b.link='hall roof';pitched(b,0,9.57,0,8.26,3.78,12.55,'apricot',10);
 for(let s of [-1,1]){
  b.box('gold',0,13.73,s*5.34,.15,1.76,.184);
  b.box('gold',0,14.02,s*5.34,1.043,.16,.184);
 }
}
function vault(b){
 for(let s of [-1,1]){
  b.link='abutment '+s;
  for(let j=0;j<5;j++){
   b.block(1.98*s,j*.75+.375,0,1.23,.75,3.12,j<1?'smoke':null);
   if(j===2)banner(b,1.98*s,2.12,1.68,.57,'wine')
  }
  b.block(1.64*s,3.93,0,1.537,.41,3.06,'stone')
 }
 arch(b,1.37,1.94,3.17,'barrel vault');
 b.link='vault cap';b.block(0,4.19,0,5.38,.38,3.34,'chalk','cut',0,0,'cap');
 for(let j=0;j<5;j++)b.put('cut','slate',-2.15+j*1.074,4.42,0,1.072,.22,3.47)
}
