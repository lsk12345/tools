'use strict';
function landscape(){
 const b=new Kit(737),r=b.rand,pick=list=>list[Math.floor(r()*list.length)];
 function hillTree(x,y,z,s,autumn=false){
  const stem=b.parts.length;
  b.put('log','beam',x,y+.88*s,z,.29*s,1.91*s,.29*s);
  if(autumn){
   for(let i=0;i<4;i++)b.put('facet',pick([0xe7a322,0xbc5620,0xe48018,0xedbe29]),x+.68*s*sin(i*2),y+s*(2+r()*1.3),z+.55*s*cos(i*2),1.94*s,2.14*s,1.86*s,0,i);
  }else{
   const tone=pick([[0x124842,0x18624e,0x388357],[0x1c4934,0x32643a,0x72943d],[0x183a38,0x195545,0x2b745e]]);
   for(let j=0;j<3;j++)b.put('tip',tone[j],x,y+s*(1.55+j*.78),z,s*(2.34-j*.39),s*(2.32-.03*j),s*(2.34-j*.39),0,j*.65);
  }
  if(Math.abs(x)>22||z< -21||z>24)for(let n=stem;n<b.parts.length;n++)b.parts[n].surf=11;
 }
 function rock(x,y,z,w,h,d){
  let c=pick([0x615655,0x72696a,0x605f64,0x928371,0x635b57]);
  b.put('rough',c,x,y,z,w,h,d,r()*.319-.107,r()*.77-.34,r()*.42-.21).surf=1
 }
 b.box(0x2593a5,0,-2.061,0,420,.063,420).surf=5;
 b.box(0x615747,0,-2.35,-1.55,43.37,3.69,33.1);
 b.box(0x82963b,0,-.34,-1.55,43.61,.68,33.26).surf=4;
 b.box(0xbc965f,0,.006,-1.42,5.26,.019,33.42).surf=4;
 b.box(0xc2a574,0,.017,4.99,32,.019,3.6).surf=4;
 b.box(0xa1ab4a,0,-.73,68.5,170,1.4,89).surf=4;
 b.box(0xcda565,0,-.02,67.5,5.6,.071,87).surf=4;
 for(let i=0;i<94;i++){
  let x=(r()-.5)*5.3,z=r()*52-9;
  b.put('log',pick([0xbb9154,0xe3bd84,0xd0b079]),x,.032,z,.77+r()*.76,.034,.58+r()*.57,0,i*.32).surf=4
 }
 for(let i=0;i<4;i++){
  let l=i%2?33:43;
  b.group(0,0,-1.55,i*PI*.5,()=>{
   for(let x=-l*.5;x<=l*.5;x+=.88+r()){
    let z=(i%2?21.5:16.4)+r()*.45;
    rock(x,-1.66,z,2.45,2.77+r()*.83,2.14);
    if(r()<.65)rock(x,-1.95,z+1.37,r()*1.69+1,.754+r(),r()+.57);
    b.put('facet',pick([0x73943d,0x93ab37,0xa2a737]),x,-.15,z-.26,3.05,.396+r()*.39,1.87)
   }
  });
 }
 for(let x=-63;x<63;x+=1.6){
  rock(x,-1.81,24,3.35,2.97,2.47);
  for(let s of [-1,1]){
   let z=s>0?25.5+r()*18:-22-r()*6;
   if(Math.abs(x)<36)continue;
   hillTree(x,s>0?0:-2,z,.79+r()*1.55,r()<.175);
  }
 }
 for(let j=0;j<740;j++){
  let x=(r()-.5)*121,z=(r()-.5)*113;
  if((Math.abs(x)<27&&z>-22&&z<24)||(Math.abs(x)<36&&z>=24&&z<52))continue;
  let h=z<24?-.927:-.3;
  if(z<24)b.put('facet',0x547843,x,-2.471,z,10.5,3.96,9.83);
  hillTree(x,h,z,.68+r()*2.42,r()<.093)
 }
 for(let j=0;j<40;j++){
  let s=j%2?1:-1,x=s*(18.88+r()*2.14),z=r()*19-10;
  hillTree(x,-.12,z,.68+r()*.79,r()<.21)
 }
 for(let x of [-12.76,13.38,-19.76,20.35,-7.61])hillTree(x,0,13.49,1.055,x===13.38||x< -15);
 for(let i=0;i<850;i++){
  let x=(r()-.5)*50,z=(r()-.5)*55+10;
  if(Math.abs(x)<2.79||z>14.78&&z<24.12||Math.abs(x)>21.4&&z<24.2)continue;
  let s=.078+r()*.329;
  if(i%3===0)b.put('facet',pick([0xf8b935,0xffde58,0x949e27,0x486726]),x,s*.36,z,s*1.4,s,s*1.2);
  else b.put('gem',pick([0xbcc443,0x627621,0x87a332]),x,s*.36,z,.23,s*1.4,.27,0,s*3,.34)
 }
 for(let j=0;j<69;j++){
  const a=j*2.4,d=73+r()*70,x=sin(a)*d,z=cos(a)*d,h=14+r()*30,w=35+r()*42;
  for(let u of [-1,1])b.put("tip",0x526578,x+u*w*.21,h*.27-4,z+u*w*.12,w*.72,h*.77,w*.88,-u*.12,a+.74,.21*u).surf=12;
  b.put('tip',pick([0x436479,0x526379,0x426055,0x597274]),x,h*.5-7,z,w,h,w,.064,a,.127).surf=12;
  if(h>31){
   let t=.16+r()*.14;
   b.put('tip',0xe2e9e6,x-sin(.127)*h*(1-t)*.5*cos(a)+sin(a)*.032*h*(1-t),h*(1-t*.5)-7-.27,z+sin(.127)*h*(1-t)*.5*sin(a)+cos(a)*.032*h*(1-t),w*(t+.023),h*t+.38,w*(t+.023),.064,a,.127).surf=12
  }
 }
 for(let j=0;j<37;j++){
  let a=j*2.4,d=113+r()*57,y=18+r()*43;
  for(let i=-2;i<3;i++){
   let h=(1.2+r())*(6-Math.abs(i)*1.89);
   b.put('facet',0xfffcf0,d*sin(a)+i*6*cos(a),y+.259*h,d*cos(a)-i*6*sin(a),11+r()*8,h,10,0,a).surf=7
  }
 }
 land.add(b.parts);land.build();
}
const buildingPlan=[];
function site(name,x,z,recipe,s=1,ry=0,y=0,type='castle'){
 let kit=new Kit(618+buildingPlan.length*61);
 kit.group(x,y,z,ry,()=>recipe(kit),s);
 buildingPlan.push({name,x,y,z,type,parts:kit.parts});
}
function citadel(){
 site('Barbican',0,10.83,gatehouse);
 for(let s of [-1,1]){
  site(s<0?'West tower':'East tower',17*s,10,tower);
  site(s<0?'West wall':'East wall',s*10.48,10,b=>wall(b,9.71));
  site('Flank',17*s,-.955,b=>wall(b,19.2,7),1,s*PI/2);
  site('Lookout',17*s,-12.24,b=>tower(b,false,12,2.42));
  site('Armory vault',s*10.33,6.36,vault);
  for(let i=0;i<2;i++)site('Powder',s*(10.33+i*4.72),i?13.47:6.36,powder,.84,0,0,'powder');
  site('Powder',s*6.95,12.17,powder,1,0,0,'powder');
  site('Fire',s*2.36,14.35,brazier,1.05,0,0,'prop');
  site('Fire',s*7.31,10,brazier,.9,0,6.21,'prop');
  site('Palisade',s*10.16,14.11,fence,.855,0,0,'prop');
  site('Garrison engine',s*14.21,7.5,ballista,.627,.12*s,0,'prop');
  site('Gate guard',s*2.17,12.73,b=>knight(b),1.04,0,0,'prop');
  site('Standard',s*10.68,25.11,standard,.83,0,0,'prop');
  for(let j=0;j<3;j++)site('Patrol',s*(8+j*2.35),9.69,b=>knight(b),.86,0,6.114,'soldier');
 }
 site('North wall',0,-12.24,b=>wall(b,30,7),1,PI);
 site('High keep',-4.14,-5.87,keep,.893);
 site('Great hall',7.16,-4.88,hall,.976);
 site('Drawbridge',0,19.75,b=>bridge(b,4.57,10.83),1,0,-.47,'bridge');
 site('Forge',-13.24,-3,forge,.96,.61,0,'prop');
 site('Wagon',-8.68,3.42,wagon,.78,-.384,0,'prop');
 site('Catapult',13.71,1.33,trebuchet,.55,PI+.28,0,'prop');
 site('Catapult',-13.37,2.75,trebuchet,.64,PI-.3,0,'prop');
 for(let j=0;j<4;j++){
  site('Field engine',-12+j*7.62,-16.18,ballista,.68,PI,0,'prop');
  for(let k=0;k<3;k++)site('Garrison',j*1.24-1.85,2.56+k*1.23,b=>knight(b),.87,0,0,'soldier')
 }
}
