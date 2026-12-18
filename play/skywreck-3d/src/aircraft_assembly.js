'use strict';
(()=>{
const {V,group,box,ball,loft,rod,plate,cyl,glow,glass,batch}=S;
const white=0xe9f1f3,steel=0x738397,iron=0x333e50,dark=0x17202d,black=0x090f19,heat=0xff4821,gold=0xffb619;
const specs=S.specs=[
 {name:'Delta Interceptor',code:'VX-07',role:'Twin afterburner',span:14.6,length:18,mass:9100,area:55,thrust:182000,speed:155,gear:2.1,belly:1.02,skin:0xd1dade,trim:0xff4114,shade:0x263449,number:7},
 {name:'Heavy Gunship',code:'AT-42',role:'Quad turboprop',span:40,length:32,mass:42000,area:181,thrust:224000,speed:100,gear:3.43,belly:2.18,skin:0x78847a,trim:0xffb819,shade:0x34403e,number:42},
 {name:'Twin-Boom Striker',code:'SB-12',role:'Ground attack',span:17,length:13,mass:5300,area:37,thrust:38400,speed:115,gear:2,belly:1.03,skin:0x316491,trim:0xffb313,shade:0x142d48,number:12}
];
function cockpit(p,x,y,z,k){
 let ring=[[-1.9,.08,.05],[-1.1,.51,.63],[.12,.62,.83],[.88,.52,.62],[1.7,.16,.06]];
 for(let r of [1.1,1])loft(p,r>1?dark:glass(0x146083),x,y+(r>1?-.16:0)*k,ring.map(([a,b,c])=>[a*k+z,b*k*r,c*k,0]),16);
 for(let [a,b,c] of [ring[1],ring[3]])loft(p,iron,x,y,[[z+a*k-.045,b*k*1.035,c*k*1.04],[z+a*k+.045,b*k*1.055,c*k*1.05]],16);
 rod(p,glow(0xa8e9ff),[x-.32*k,y+.52*k,z-1.05*k],[x-.39*k,y+.66*k,z+.09*k],.026*k);
}
function fan(p,x,y,z,r,exhaust=false){
 cyl(p,iron,x,y,z,r,r*1.16,'z',exhaust?.84:.98,24);
 let h=z+(exhaust?.6:-.6)*r;
 cyl(p,steel,x,y,h,r*(exhaust?.88:1),.16*r,'z',1,24);
 cyl(p,black,x,y,h+(exhaust?.09:-.09)*r,r*(exhaust?.76:.89),r*.04,'z',1,24);
 if(exhaust){
  for(let i=0;i<16;i++){
   let a=i*Math.PI/8;
   box(p,i%2?dark:iron,x+Math.cos(a)*r*.914,y+Math.sin(a)*r*.914,z,r*.095,r*.32,r*.95,0,0,a);
  }
  cyl(p,glow(0xff5715),x,y,h+.12*r,r*.65,.04,'z',1,20);
  cyl(p,glow(0xffe997),x,y,h+.15*r,r*.39,.04,'z');
 }else{
  for(let i=0;i<18;i++){
   let a=i*Math.PI/9;
   box(p,steel,x+Math.cos(a)*r*.51,y+Math.sin(a)*r*.51,h-r*.12,r*.65,r*.093,r*.056,.3,0,a+.19);
  }
  cyl(p,iron,x,y,h-r*.28,r*.24,r*.35,'z',1);
 }
}
function rocket(p,x,y,z,k){
 cyl(p,white,x,y,z,.115*k,2.6*k,'z');
 cyl(p,iron,x,y,z-1.5*k,.015*k,.47*k,'z',7);
 for(let a of [0,Math.PI/2])box(p,steel,x,y,z+1.06*k,k*.64,.045*k,.47*k,0,0,a);
 for(let a of [-1,.75])cyl(p,gold,x,y,z+a*k,.119*k,.14*k,'z');
}
function prop(p,r,N,trim){
 cyl(p,dark,0,0,0,.19*r,.23*r,'z');
 for(let j=0;j<N;j++){
  let a=j*2*Math.PI/N;
  const blade=group(p,'Blade');blade.rotation.z=a;
  box(blade,black,0,r*.54,0,.15*r,.83*r,r*.032,0,.28);
  box(blade,trim,0,r*.94,0,.135*r,.11*r,r*.038,0,.28);
 }
 cyl(p,trim,0,0,-.18*r,.045*r,.29*r,'z',3.4);
}
function wheel(p,x,y,z,r,top,dual){
 rod(p,steel,[x,y+r,z],[x,top,z-.3],r*.24);
 rod(p,iron,[x,y+r*1.6,z-.04],[x,top,z+.56],r*.13);
 for(let side of (dual?[-1,1]:[0])){
  const a=x+side*r*.39;
  cyl(p,black,a,y+r,z,r,.65*r,'x',1,16);
  cyl(p,steel,a,y+r,z,r*.53,.68*r,'x');
  cyl(p,dark,a,y+r,z,r*.26,.7*r,'x');
 }
}
function fin(p,x,y,z,w,h,skin,accent,lean){
 let f=group(p,'Rudder',x,y,z);f.rotation.z=-lean;
 plate(f,skin,[[0,-w*.67],[h,-w*.06],[h,w*.41],[0,w*.53]],0,.16,true);
 plate(f,accent,[[h*.72,-w*.24],[h,-w*.06],[h,w*.411],[h*.72,w*.452]],0,.173,true);
 plate(f,dark,[[h*.5,-w*.37],[h*.67,-w*.267],[h*.67,w*.456],[h*.52,w*.474]],0,.178,true);
 plate(f,iron,[[.08*h,w*.32],[.46*h,w*.27],[.45*h,w*.479],[.09*h,w*.515]],0,.166,true);
 box(f,glow(0xff6854),0,h,w*.3,.135,.13,.18);
 for(let s of [-1,1])box(f,white,.1*s,h*.32,-.03*w,.03,.24*h,.12*w,-.53);
}
function digits(p,x,y,z,k,num,color){
 let sets=['abcdef','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg','abcdfg'];
 for(let [i,n] of [Math.floor(num/10),num%10].entries()){
  for(let l of sets[n]){
   let [dx,dz,v]=[[0,-.5,0],[.28,-.25,1],[.28,.25,1],[0,.5,0],[-.28,.25,1],[-.28,-.25,1],[0,0,0]]['abcdefg'.indexOf(l)];
   box(p,color,x+(dx+(i-.5)*.79)*k,y,z+dz*k,k*(v?.115:.6),.018,k*(v?.5:.115));
  }
 }
}
function build(id,render=false){
 const spec=specs[id],{skin,trim,shade,span,length}=spec,jet=id===0,big=id===1;
 let root=group(null,spec.name),parts=[],engines=[];
 function part(key,center,parent='',surface=null){
  let pivot=group(root,key,...center);
  const body=group(pivot,'Fittings',...center.map(n=>-n));
  const unit={key,pivot,center:V(...center),parent,surface,body,stress:0,live:true};
  parts.push(unit);body.userData.part=parts.length-1;return body;
 }
 let core=part('Hull',[0,0,0]),nose=part('Nose',[0,0,jet?-6.36:big?-11:-4],'Hull'),
 aft=part('Rear',[0,0,jet?4:big?9:2.2],'Hull');
 if(jet){
  loft(core,skin,0,0,[[-4.4,.83,.79],[-2,1.1,1.08],[.5,1.86,.91],[2.91,1.95,.84]],12);
  loft(core,shade,0,.48,[[-2.78,.72,.45],[-.9,1.02,.69],[2.92,.55,.53]]);
  loft(nose,skin,0,0,[[-7.52,.5,.44,-.18],[-6.08,.75,.66,-.09],[-4.38,.83,.79]]);
  loft(nose,shade,0,0,[[-9.78,.022,.022,-.31],[-8.3,.32,.28,-.22],[-7.53,.51,.452,-.18]]);
  loft(nose,trim,0,0,[[-7.48,.52,.47,-.18],[-7.26,.568,.5,-.17]]);
  cockpit(nose,0,.66,-4.36,1.21);
  loft(aft,skin,0,0,[[2.9,1.95,.84],[5,1.91,.69],[6.82,1.46,.52]]);
  loft(aft,shade,0,.46,[[2.9,.56,.55],[5,.51,.36],[6.8,.26,.13]]);
  for(let s of [-1,1]){
   loft(core,shade,s*1.18,-.11,[[-3,.42,.5],[-1.7,.63,.74],[2.95,.86,.79]],8);
   loft(core,black,s*1.18,-.11,[[-3.035,.36,.42],[-3.01,.37,.43]],8);
   plate(core,skin,[[s*.62,-5.35],[s*2.22,-.37],[s*.6,.53]],.12,.18);
   plate(core,trim,[[s*.72,-5.13],[s*1.72,-2.02],[s*1.32,-2.17]],.24,.024);
   for(let j=0;j<6;j++)box(core,steel,s*1.38,.553,-1.11+j*.19,.57,.039,.094,0,.17*s);
  }
 }else if(big){
  loft(core,skin,0,0,[[-7,2.24,2.14],[4.77,2.24,2.14]],16);
  loft(nose,skin,0,0,[[-14.6,.42,.43,-.7],[-13.64,1.66,1.34,-.51],[-11.33,2.19,2.04],[-7,2.24,2.14]],16);
  loft(nose,glass(0x163140),0,0,[[-13.94,1.15,.23,.26],[-13.15,1.84,.52,.62],[-11.74,2.19,.59,.85],[-10.27,2.23,.39,.85]],12);
  for(let s of [-1,1]){
   rod(nose,skin,[s*1.86,.26,-13.12],[s*1.75,1.06,-12.84],.094);
   rod(nose,skin,[s*2.16,.34,-11.89],[s*2.13,1.23,-11.73],.092);
   box(nose,trim,s*1.53,-.59,-13.45,.23,.26,.74,0,-s*.36);
   box(core,trim,s*2.64,-1.09,1.21,.06,.16,5.35);
  }
  loft(nose,shade,0,0,[[-14.73,.14,.17,-.7],[-14.22,1.12,1.03,-.61],[-13.97,1.34,1.19,-.58]],16);
  for(let j of [-1,0,1])rod(nose,steel,[j*1.53,.38,-13.48+.36*Math.abs(j)],[j*1.62,1.55,-11.47],.09);
  loft(aft,skin,0,0,[[4.76,2.24,2.14],[8,2.04,1.89,.26],[13,.99,1.13,1.05],[16.7,.34,.38,1.72]],16);
  loft(aft,trim,0,0,[[8.22,2.04,1.9,.29],[9.38,1.82,1.7,.46]],16);
  for(let s of [-1,1]){
   box(core,shade,s*1.96,-1.13,.3,1.32,1.32,8.4);
   for(let j=0;j<8;j++)cyl(core,dark,s*2.16,.39,-6.12+1.32*j,.31,.17,'x');
   for(let z of [-4.58,3.76]){
    box(core,iron,s*2.22,0,z,.06,2.25,1.6);
    box(core,skin,s*2.27,0,z,.06,2.08,1.47);
    cyl(core,dark,s*2.31,.48,z,.29,.04,'x');
   }
  }
  for(let z of [-2.36,-1.53,2.25])cyl(core,dark,-2.96,-.27,z,.155,2.03,'x');
  ball(core,white,0,2.14,2,.61,.37,1.3);
  fin(part('Fin',[0,4,12.6],'Rear','fin'),0,1.32,12.81,7.23,6.49,shade,trim,0);
 }else{
  loft(nose,skin,0,0,[[-6,.21,.28],[-5.3,.59,.66],[-3.14,.93,.96]]);
  loft(nose,trim,0,0,[[-5.79,.4,.48],[-5.36,.61,.66]]);
  for(let a of [-.26,-.09,.09,.26])cyl(nose,iron,a,.08,-5.92,.059,.89,'z');
  loft(core,skin,0,0,[[-3.15,.93,.96],[-.71,1.03,1.06],[1.1,.78,.85]]);
  cockpit(core,0,.86,-1.72,1.18);
  loft(aft,shade,0,0,[[1.06,.78,.85],[3.14,.18,.31,.09]]);
 }
 const wing=jet?[1,3.96,7.3,-3.91,1.02,4.15,5.13,5.24,5.55,.07,.32]:big?[1.59,11.48,20,-4.84,-3.59,-1.76,1.94,1.28,.9,1.28,.62]:[.63,4.65,8.5,-2.6,-1.81,-.95,1.68,1.2,.58,0,.26];
 const [base,mid,end,le,me,oe,te,mt,ot,wy,wt]=wing;
 for(let s of [-1,1]){
  let side=s<0?'L':'R',P=(p,c,a,y,t)=>plate(p,c,a.map(([x,z])=>[s*x,z]),y,t);
  let inner=part('Inner'+side,[s*(mid+base)*.5,wy,jet?1.64:big?-1.42:-.32],'Hull','inner'),
      outer=part('Tip'+side,[s*(mid+end)*.5,wy,(me+mt+oe+ot)*.25],'Inner'+side,'tip'),
      ail=part('Aileron'+side,[s*(mid+end)*.5,wy,(ot+mt)*.5-.27],'Tip'+side,'roll');
  P(inner,skin,[[base,le],[mid,me],[mid,mt],[base,te]],wy,wt);
  P(inner,shade,[[base,le-.012],[mid,me-.012],[mid,me+.35],[base,le+.61]],wy,.016+wt);
  P(inner,shade,[[base,te-.54],[mid-.06,mt-.55],[mid-.06,mt-.06],[base,te-.06]],wy,.009+wt);
  P(inner,trim,[[mid*.63,le*.29+me*.71],[mid,me+.39],[mid,me+1.37],[mid*.63,le*.29+me*.71+.33]],wy,wt+.046);
  P(outer,skin,[[mid,me],[end,oe],[end,ot-.34],[mid,mt-.64]],wy,wt*.8);
  P(ail,shade,[[mid,mt-.62],[end,ot-.32],[end,ot],[mid,mt]],wy,wt*.68);
  const lerp=(a,b,t)=>a+(b-a)*t;
  let band=(a,b,c)=>P(outer,c,[[lerp(mid,end,a),lerp(me,oe,a)-.013],[lerp(mid,end,b),lerp(me,oe,b)-.013],[lerp(mid,end,b),lerp(mt-.64,ot-.34,b)+.012],[lerp(mid,end,a),lerp(mt-.64,ot-.34,a)+.012]],wy,wt*.86);
  band(.69,1,trim);band(.52,.63,shade);band(.024,.045,steel);
  let ink=jet?shade:white,k=jet?.79:big?1.53:.83;
  if(s>0)digits(outer,s*lerp(mid,end,.28),wy+wt*.43+.012,(me+mt)*.5,k,spec.number,ink);
  else{
   let x=s*lerp(mid,end,.28),z=(me+mt)*.5;
   cyl(outer,shade,x,wy,z,.63*k,wt*.9);
   cyl(outer,white,x,wy,z,.49*k,wt*.93);
   cyl(outer,trim,x,wy,z,.3*k,wt*.95);
  }
  box(outer,glow(s<0?0xff2834:0x3affb5),s*end,wy,oe+.19,.1,.14,.32);
  if(!big){
   rocket(outer,s*(end-.13),wy-.21,oe+.17,jet?1.01:.71);
   rocket(inner,s*(mid-.65),wy-.46,me+.22,jet?1.31:.86);
   if(!jet)rocket(outer,s*(mid+.88),wy-.34,-.95,.89);
  }
  let tailParent='Rear';
  for(let j=0;j<(big?2:1);j++){
   let ex=s*(jet?.99:big?5.23+j*5.92:3.23),ey=jet?-.08:big?.45:.12,ez=jet?5.96:big?-4.21:-1.82;
   let engine=part('Engine'+side+j,[ex,ey,ez],jet?'Rear':'Inner'+side),unit=parts.at(-1);
   engines.push(unit);unit.engine=true;
   if(jet){
    loft(engine,iron,ex,ey,[[3.2,.73,.74],[5.73,.91,.88],[6.44,.84,.85]]);
    for(let z of [4.91,5.49,6.12])cyl(engine,steel,ex,ey,z,.92,.1,'z',1,20);
    fan(engine,ex,ey,6.99,.88,true);unit.nozzle=V(ex,ey,7.68);
   }else{
    let a=big?1.07:.76,z=ez-(big?2.18:1.83);
    loft(engine,shade,ex,ey,[[z,a*.81,a*.8],[z+.93,a,a],[ez+1.37,a,a],[ez+3.37,a*.46,a*.52]],16);
    cyl(engine,trim,ex,ey,z+.46,a*.962,.65,'z',1.04,16);
    cyl(engine,dark,ex,ey,z,a*.76,.24,'z',1,16);
    for(let d of [-1,1])for(let t=0;t<4;t++)box(engine,black,ex+d*a*.99,ey,ez-.73+t*.28,.07,a*.64,.12);
    let rotor=group(unit.pivot,'Propeller',0,0,z-ez-.26);prop(rotor,big?2.49:1.53,big?4:3,trim);unit.rotor=rotor;
   }
  }
  if(id===2){
   let boom=part('Boom'+side,[s*3.23,.13,3.38],'Inner'+side);
   loft(boom,skin,s*3.23,.13,[[.6,.57,.58],[4.4,.32,.41,.19],[6.94,.22,.3,.38]]);
   cyl(boom,trim,s*3.23,.39,4.92,.39,.72,'z',1);
   tailParent='Boom'+side;
  }
  if(!big){
   let x=jet?1.29:3.23,z=jet?5.39:5.86;
   fin(part('Fin'+side,[s*x,1.81,z],tailParent,'fin'),s*x,jet?.42:.27,z,jet?3.94:2.27,jet?3.1:2.28,shade,trim,jet?.26*s:0);
  }
  let hy=jet?-.18:big?2.17:.61,hz=jet?6.46:big?13.62:6.06,
   stab=part('Stab'+side,[s*(jet?2.57:big?4.09:1.72),hy,hz],tailParent,'pitch');
  P(stab,skin,jet?[[1.25,4.81],[4.37,6.89],[4.37,7.89],[1.25,7.39]]:big?[[.38,10.76],[8.13,13.99],[8.13,16.3],[.38,15.38]]:[[0,5.06],[3.64,5.28],[3.64,6.83],[0,6.83]],hy,big?.39:.17);
  P(stab,trim,jet?[[2.97,6.02],[3.76,6.51],[3.76,7.78],[2.97,7.65]]:big?[[6.58,13.38],[8.14,13.99],[8.14,16.3],[6.58,16.12]]:[[2.45,5.22],[2.94,5.27],[2.94,6.83],[2.45,6.83]],hy,big?.41:.19);
 }
 for(let s of [-1,0,1]){
  let x=s*(jet?1.96:big?2.1:3.18),z=s?(jet?1.41:big?2.3:.68):(jet?-4.93:big?-9.26:-3.88);
  const gear=part('Wheel'+(s<0?'L':s?'R':'N'),[x,-spec.gear+.42,z],s?'Inner'+(s<0?'L':'R'):'Nose');
  parts.at(-1).gear=true;wheel(gear,x,-spec.gear,z,big?.62:.38,0,big);
  if(big&&s)wheel(gear,x,-spec.gear,z-1.43,.62,0,true);
 }
 let hook=part('Hook',[0,-.67,length*.33],'Rear');parts.at(-1).gear=true;
 rod(hook,iron,[0,-.31,length*.21],[0,-spec.gear,length*.44],.073);
 rod(hook,steel,[0,-spec.gear,length*.44],[0,-spec.gear+.04,length*.41],.119);
 if(render)for(let p of parts){
  batch(p.body);
  if(p.rotor)batch(p.rotor);
 }
 return {root,parts,engines,spec,id};
}
Object.assign(S,{build,fan,cockpit,rocket,prop,fin,wheel});
S.models.push('Supersonic_Delta_Jet_Fighter','Heavy_Quad_Turboprop_Transport','Twin_Boom_Strike_Aircraft');
S.makers.push(...[0,1,2].map(i=>()=>build(i).root));
})();
