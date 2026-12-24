'use strict';
(()=>{
const {group,box,ball,cyl,plate,loft,rod,glow,glass}=S;
const light=0xd9e1de,grey=0x82929b,navy=0x475865,iron=0x283440,black=0x0e1920,deck=0x404955,red=0xeb401e,amber=0xffbb24,sand=0xc6b889,green=0x626b49,pane=glass(0x135778);
function drone(){
 let m=group(null,'Recon drone');
 loft(m,red,0,0,[[-3.1,.08,.1],[-2,.63,.53],[1.43,.46,.53],[2.61,.32,.33]]);
 for(let s of [-1,1]){
  plate(m,amber,[[0,-1.3],[s*4,1.36],[s*4,2.04],[0,.73]],.07,.16);
  plate(m,black,[[s*2.8,.57],[s*3.35,.91],[s*3.35,1.84],[s*2.8,1.67]],.07,.18);
  S.fin(m,s*.24,.16,1.84,1.41,1.12,red,light,s*.42);
 }
 ball(m,pane,0,-.33,-1.71,.48);cyl(m,black,0,0,2.59,.27,.31,'z');
 return m;
}
function aerial(p,x,y,z,h){
 for(let i=0;i<5;i++)cyl(p,i%2?red:light,x,y+(i+.5)*h/5,z,h*.025,h*.2);
 ball(p,glow(0xff3e16),x,y+h,z,h*.054);
}
function carrier(){
 let m=group(null,'Fleet carrier'),base=group(m,'Hull'),d=group(m,'Flight deck',0,19,0);
 loft(base,navy,0,0,[[-160,.43,4,9],[-138,13,10,6],[-95,27,12,4],[113,27,12,4],[160,19,10,6]],8);
 loft(base,grey,0,0,[[-163,9,2,15],[-107,32,5,13],[98,35,5,13],[159,26,4,14]],8);
 let outline=[[-28,-164],[23,-164],[34,-102],[34,-50],[40,-34],[40,116],[29,131],[29,164],[-25,164],[-37,123],[-37,-77],[-28,-111]];
 plate(d,light,outline,-1.01,1.81);plate(d,deck,outline,-.09,.18);
 for(let side of [-1,1]){
  box(d,light,side*19,.025,0,.41,.048,322);
  box(d,amber,side*20.1,.025,0,.6,.06,321);
  for(let z=-150;z<161;z+=10){
   box(d,glow(z>110?0xff6321:0x7afaff),side*21.6,.06,z,.66,.15,1.27);
   if(z%20===0&&z>=-80&&z<115){
    box(d,navy,side*32,-3,z,12,4,13);
    box(d,iron,side*34,-3,z,9,2,11);
    for(let j=0;j<3;j++)box(d,grey,side*37,-5,z+4*j-4,5,2,2.3);
   }
   if(z<0)box(d,iron,side*9,.04,z,1,.05,9.94);
  }
  for(let j=0;j<4;j++)box(d,light,side*(4+j*3.4),.05,147,2,.06,16);
  for(let z of [-82,-39,54,105]){
   box(d,grey,side*31,-.4,z,12,.63,18);
   box(d,black,side*31,-.036,z,10,.09,16);
  }
  for(let z of [-68,71]){
   cyl(d,light,side*38,0,z,2,2.54);ball(d,light,side*38,1.34,z,1.9);
  }
 }
 for(let z=-156;z<154;z+=10)box(d,amber,0,.041,z,.74,.05,6.8);
 for(let z of [57,69,81,93]){
  box(d,black,0,.16,z,39,.2,.29);
  for(let s of [-1,1])box(d,amber,19*s,.18,z,1.12,.41,1.2);
 }
 for(let s of [-1,1]){
  let x=s*5.1;
  for(let z of [-145,-123])box(d,light,x,.077,z,8,.04,1.64);
  for(let a of [-1,1])box(d,light,x+a*3.21,.077,-134,1.65,.04,22);
 }
 let masts=group(d,'Island',30,0,4);
 box(masts,grey,0,6,0,12,12,54);box(masts,light,0,16,3,11,14,34);
 for(let i=0;i<3;i++){
  let h=11+i*5,z=2*i-3;
  box(masts,navy,0,h,z,16,1.04,41-i*3);
  box(masts,pane,0,h+1.62,z,14,2.46,39-i*3);
  for(let a=-16;a<=17;a+=4)box(masts,light,0,h+1.62,a+z,14.19,2.6,.41);
 }
 box(masts,light,0,24,0,16,1.31,36);
 for(let z of [-12,12]){
  cyl(masts,navy,0,28,z,1.4,8);ball(masts,light,0,32,z,3.1);aerial(masts,3,24,z+2,14);
 }
 cyl(masts,grey,0,33,0,2.3,18,'y',.54);box(masts,iron,0,40,0,11,4.38,.79,0,-.62);
 aerial(masts,0,42,0,7);
 return m;
}
function tower(){
 let m=group(null,'Approach tower');
 box(m,light,0,2,0,17,4,11);
 cyl(m,grey,0,14,0,4.6,23,'y',.74,8);
 for(let i=0;i<3;i++)cyl(m,i%2?light:red,0,20+i*1.6,0,3.99,1.57,'y',1,8);
 cyl(m,navy,0,25,0,4,4,'y',2.25,8);
 cyl(m,light,0,27,0,9.7,1,'y',1,8);
 cyl(m,pane,0,30,0,7.06,5,'y',1.17,8);
 for(let i=0;i<8;i++){let a=i*Math.PI/4;rod(m,light,[Math.sin(a)*7,27,Math.cos(a)*7],[Math.sin(a)*8.37,32.6,Math.cos(a)*8.37],.21)}
 cyl(m,light,0,33,0,8.96,1,'y',1,8);aerial(m,5,33,0,9);
 cyl(m,iron,0,35,0,1.1,6);box(m,red,0,38,0,9,2.7,1,0,.64);ball(m,light,-4,35,2,2.41);
 return m;
}
function hangar(){
 let m=group(null,'Ribbed hangar');
 box(m,grey,0,4,0,47,8,56);
 for(let s of [-1,1]){
  let z=s*28;box(m,navy,0,5.3,z,42,10.6,1);
  for(let j=-4;j<=4;j++)box(m,j%2?grey:light,j*4.3,5.08,z+s*.5,4.2,10,.36);
  box(m,pane,0,7.1,z+s*.74,38,1.6,.16);
  box(m,amber,0,10.42,z+s*.71,41,.42,.15);
 }
 for(let j=0;j<12;j++){
  let a=(j+.5)*Math.PI/12,x=24*Math.cos(a),y=7+10*Math.sin(a);
  let w=2*Math.sin(Math.PI/24)*Math.hypot(24*Math.sin(a),10*Math.cos(a)),r=Math.atan2(-10*Math.cos(a),24*Math.sin(a));
  box(m,light,x,y,0,w+.1,1,58,0,0,r);
  for(let i=-28;i<=28;i+=8)box(m,navy,x,y, i,w+.4,1.44,.48,0,0,r);
 }
 for(let s of [-1,1])for(let i=-26;i<=26;i+=8)box(m,iron,s*23.56,4,i,.73,8.1,.92);
 return m;
}
function gun(){
 let m=group(null,'Flak emplacement');
 cyl(m,grey,0,.23,0,3.84,.48);cyl(m,green,0,.72,0,2.1,.53);
 box(m,green,0,1.61,0,3.16,1.51,2.72);
 for(let s of [-1,1]){
  box(m,sand,1.52*s,1.95,-.24,.64,2.15,3,.18);
  for(let h of [1.77,2.52]){
   let x=.76*s;
   rod(m,iron,[x,h,0],[x,h+2.44,-4.82],.148);
   rod(m,black,[x,h+2.26,-4.47],[x,h+2.58,-5.06],.206);
   rod(m,navy,[x,h,0],[x,h+1,-2],.254);
  }
 }
 cyl(m,iron,0,2.93,1,.14,2);box(m,sand,0,3.86,1,1.72,1,.31,.23);
 return m;
}
function truck(fuel){
 let m=group(null,fuel?'Fuel bowser':'Missile truck'),c=fuel?0xe56917:green;
 box(m,iron,0,.89,0,2.88,.56,9.85);box(m,c,0,1.96,-3.76,3,2.19,2.94);
 box(m,pane,0,2.37,-4.33,3.1,.87,1.96);box(m,iron,0,1.26,-5.26,1.64,.65,.13);
 box(m,iron,0,.72,-5.33,3.21,.22,.37);box(m,iron,0,1.14,4.98,3.15,.29,.16);
 box(m,c,0,2.37,-5.33,.139,.91,.11);
 for(let j=0;j<4;j++)box(m,grey,0,1.02+j*.143,-5.34,1.54,.05,.06);
 for(let s of [-1,1]){
  rod(m,iron,[s*1.41,2.77,-4.91],[s*1.85,2.73,-4.97],.047);
  box(m,iron,1.82*s,2.55,-4.93,.27,.52,.11);
  box(m,c,s*1.53,2.39,-5.28,.11,.89,.11);
  box(m,black,s*1.53,1.79,-3.65,.054,.094,.36);
  box(m,glow(0xff3929),s*1.19,1.16,5.09,.32,.19,.13);
  box(m,glow(0xffedb8),s*1.13,1.35,-5.24,.53,.37,.12);
  for(let z of [-3.39,-1.56,2.52,4])S.wheel(m,s*1.47,0,z,.66,1.29,false);
 }
 if(fuel){
  cyl(m,light,0,2,.98,1.32,6.28,'z',1,16);
  for(let z of [-1.36,2.31,3.02])cyl(m,red,0,2,z,1.34,.35,'z',1,16);
  box(m,iron,0,3.3,1,.92,.12,5.92);cyl(m,grey,0,3.37,-1,.44,.19);
  for(let i=0;i<6;i++)box(m,iron,0,1.13+i*.34,4.23,.78,.09,.09);
  for(let s of [-1,1])box(m,iron,.39*s,2.12,4.23,.08,2.27,.13);
 }else{
  cyl(m,sand,0,1.57,1.55,1.57,.82);
  let t=group(m,'Launcher',0,2.84,1.14);t.rotation.x=.49;
  for(let x of [-.69,.69])for(let y of [0,1.13]){
   cyl(t,green,x,y,0,.55,6.81,'z');
   for(let z of [-3.31,-2.6,1,3.34])cyl(t,sand,x,y,z,.57,.21,'z');
   cyl(t,black,x,y,-3.45,.53,.13,'z');
  }
 }
 return m;
}
function gantry(){
 let m=group(null,'Approach lights');
 for(let x of [-4,4]){
  box(m,grey,x,.25,0,1.4,.5,1.51);aerial(m,x,.36,0,3.68);
  rod(m,red,[x,.43,0],[-x,3.8,0],.091);
 }
 box(m,red,0,3.74,0,11,.38,.37);
 for(let i=-5;i<=5;i++){cyl(m,iron,i,4.16,0,.37,.76,'z');cyl(m,glow(0xffeb92),i,4.16,.44,.31,.19,'z')}
 return m;
}
function dome(){
 let m=group(null,'Tracking station');
 cyl(m,grey,0,3.41,0,8.6,6.82);cyl(m,navy,0,6.55,0,9.2,1.07);
 let g=new THREE.IcosahedronGeometry(8.74,2);
 g.computeVertexNormals();S.mesh(m,g,light,0,11.6,0,'Radome');
 let a=g.attributes.position;
 for(let i=0;i<a.count;i+=3)for(let j=0;j<3;j++){
  let u=S.V().fromBufferAttribute(a,i+j),v=S.V().fromBufferAttribute(a,i+(j+1)%3);
  if(u.x<v.x&&u.y>-5.1)rod(m,grey,[u.x,u.y+11.6,u.z],[v.x,v.y+11.6,v.z],.051,1,5);
 }
 box(m,iron,0,1.72,8.55,2.11,3.44,.16);aerial(m,9,0,0,17);
 return m;
}
function engine(){
 let m=group(null,'Turbofan');
 S.fan(m,0,0,-1.52,1.54);
 cyl(m,grey,0,0,.07,1.49,1.92,'z',.74,24);
 for(let i=0;i<9;i++)cyl(m,i%2?iron:0x77848c,0,0,.19+i*.15,1.38-.039*i,.13,'z',1,24);
 for(let j=0;j<12;j++){
  let a=j*Math.PI/6;
  rod(m,j%3?sand:red,[Math.sin(a)*1.49,Math.cos(a)*1.49,-.75],[Math.sin(a)*1.23,Math.cos(a)*1.23,1.12],.032);
 }
 box(m,light,0,1.54,-.16,.51,.48,1.68);S.fan(m,0,0,1.93,1.09,true);return m;
}
function seat(){
 let m=group(null,'Canopy kit');
 box(m,iron,0,.31,0,.99,.29,1.06);box(m,navy,0,1.09,.45,1,1.68,.31,.15);
 box(m,green,0,.51,-.16,.85,.24,.83);box(m,green,0,1.18,.21,.81,1.04,.26,.15);
 box(m,black,0,1.83,.37,.71,.48,.47,.15);
 for(let s of [-1,1]){
  box(m,iron,s*.52,.69,-.11,.12,.23,.79);
  box(m,sand,s*.21,1.17,.044,.12,1.12,.08,.15);
  cyl(m,grey,s*.46,1.14,.6,.11,1.86);
  rod(m,amber,[s*.19,1.96,.12],[s*.22,2.13,.26],.052);
 }
 rod(m,amber,[-.22,2.13,.26],[.22,2.13,.26],.052);
 S.cockpit(m,1.73,.21,.05,1.16);return m;
}
function sock(){
 let m=group(null,'Wind indicator');
 cyl(m,grey,0,.27,0,.79,.54);aerial(m,0,.4,0,6.6);
 for(let i=0;i<7;i++)rod(m,i%2?light:red,[i*.45,6.26-i*i*.018,0],[(i+1)*.45,6.26-(i+1)**2*.018,0],.62-i*.056,.9,16);
 for(let x of [-1,4]){box(m,iron,x,.56,2,.24,1.13,.23);box(m,iron,x,.12,2,.72,.22,1)}
 box(m,light,1.5,.86,2,6,.75,.19);
 for(let i=0;i<8;i++)box(m,red,-1.15+i*.75,.86,2,.36,.79,.205,0,0,-.36);
 return m;
}
function wreck(){
 let m=group(null,'Wing fracture');
 plate(m,light,[[.1,-2.27],[5.89,.35],[6.45,2],[.34,1.69],[-.6,.7],[.63,.12],[-.52,-.42],[.61,-1.05]],0,.39);
 plate(m,red,[[4.5,-.29],[5.92,.33],[6.46,2.03],[5.06,1.92]],0,.421);
 box(m,navy,3.08,.035,1.84,5.45,.32,.46,0,-.044);
 for(let i=0;i<9;i++){
  let z=i*.4-1.87;
  rod(m,i%2?iron:grey,[.78,0,z],[-.61-Math.sin(i)*.48,.29*Math.cos(i*3),z+.18],.101);
  box(m,iron,.83+i*.079,.21,z,.52,.024,.26,0,i*.52);
 }
 return m;
}
S.models.push('Target_Recon_Target_Drone','Naval_Aircraft_Carrier_Hull','Airfield_Control_Radar_Tower','Arch_Steel_Aircraft_Hangar','Quad_Barrel_AA_Flak_Battery','Mobile_SAM_Launcher_Truck','Aviation_Fuel_Bowser_Tanker','Runway_Approach_Light_Gantry','Radar_Tracking_Geodesic_Dome','Detached_Turbofan_Jet_Engine','Ejection_Seat_And_Canopy_Kit','Windsock_And_Tarmac_Barrier_Kit','Sheared_Wing_Airframe_Wreckage');
S.makers.push(drone,carrier,tower,hangar,gun,()=>truck(false),()=>truck(true),gantry,dome,engine,seat,sock,wreck);
})();
