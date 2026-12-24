'use strict';
function keg(b){
 b.put('disc','red',0,.62,0,.891,1.24,.891,0,0,0,'powder');
 for(let j=0;j<12;j++)b.group(0,0,0,j*PI/6,()=>b.box(j%2?'red':'wine',0,.61,.44,.217,1.12,.041));
 for(let j=0;j<4;j++)b.put('disc','iron',0,[.064,.3,.927,1.191][j],0,.984,.113,.984);
 b.put('disc','oak',0,1.238,0,.83,.053,.83);
 b.put('log','sand',.1,1.33,0,.09,.19,.09,0,0,-.26);
 for(let s of [1,-1])b.box('shine',0,.62,s*.48,.344,.344,.043,0,0,PI/4);
}
function powder(b){
 for(let [x,z] of [[-.56,.21],[.56,.16],[0,-.74]])b.group(x,0,z,0,()=>keg(b));
 b.group(-.09,1.266,-.16,0,()=>keg(b),.91)
}
function brazier(b){
 b.put('disc','iron',0,.088,0,1.03,.175,1.03);
 b.put('bell','bronze',0,.57,0,.45,.956,.45);
 b.put('bell','iron',0,1.213,0,1.09,.61,1.09,PI);
 for(let y of [.28,.844,1.5])b.put('disc','brass',0,y,0,y===1.5?1.157:.511,.102,y===1.5?1.157:.511);
 for(let i=0;i<8;i++)b.group(0,1.511,0,PI*i/4,()=>{
  b.box('iron',0,0,.49,.104,.504,.127,.17);
  b.put('gem',i%2?'ember':'flame',0,.354,.227,.441,.89+b.rand()*.557,.49,.25)
 });
 b.put('tip','light',0,2.15,0,.55,1.42,.63,.16)
}
function fence(b,n=9){
 for(let j=0;j<n;j++){
  let x=(j-(n-1)*.5)*.414,y=1.78+b.rand()*.45;
  b.put('log',j%2?'oak':'beam',x,y*.5,0,.445,y,.445,0,0,0,'timber');
  b.put('tip','honey',x,y+.32,0,.44,.69,.44)
 }
 for(let y of [.56,1.53]){
  b.plank(0,y,.236,.42*n,.18,.126,'beam');
  for(let j=0;j<n;j+=2)b.put('log','steel',(j-(n-1)*.5)*.414,y,.32,.09,.073,.09,PI/2)
 }
}
function wagon(b){
 cart(b,1.1,2.57,.693);
 for(let j=-2;j<=2;j++)b.plank(j*.47,1.16,0,.45,.17,3.25,j%2?'oak':'honey');
 for(let s of [-1,1]){
  for(let k=0;k<4;k++){
   b.plank(s*1.173,1.36+.234*k,0,.146,.217,3.27,k%2?'oak':'honey');
   b.plank(0,1.36+.234*k,s*1.55,2.368,.217,.187,k%2?'oak':'beam');
  }
  for(let j of [-1,0,1])b.box('iron',s*1.237,1.69,1.54*j,.119,1.047,.17);
  b.plank(.783*s,.86,2.24,.17,.167,3.66,'beam')
 }
 b.group(-.432,1.24,-.697,0,()=>keg(b));
 for(let z of [0,.63])for(let j=0;j<2;j++)b.put('rough','sand',.5,1.47+.379*j,z,1,.579,.758);
}
function standard(b){
 b.put('ashlar','stone',0,.23,0,1.16,.46,1.16);
 b.put('disc','gold',0,.495,0,.726,.17,.726);
 b.put('log','beam',0,3.25,0,.151,5.48,.151);
 for(let y of [1,5.38,5.91])b.put('disc','brass',0,y,0,.26,.17,.26);
 b.put('tip','gold',0,6.38,0,.35,.89,.35);
 banner(b,0,5.576,.128,1.65)
}
function forge(b){
 for(let j=0;j<4;j++)for(let i of [-1,1])b.block(.764*i,.22+j*.44,-.55,1.53,.44,1.89,'smoke');
 for(let j=0;j<7;j++)b.block(0,2+j*.46,-1.036,1.159,.46,1.11,j%2?'stone':'smoke');
 b.put('cut','stone',0,5.16,-1.03,1.57,.36,1.55);
 for(let s of [-1,1])for(let z of [-1.57,1.71])b.plank(s*2,1.676,z,.22,3.35,.22,'beam');
 b.group(0,3.26,0,0,()=>pitched(b,0,0,0,4.76,1.56,4.253,'apricot'));
 b.put('cut','coal',0,1.1,.43,1.36,1.2,.09);
 for(let k=0;k<7;k++)b.put('gem',k%2?'flame':'ember',.535-k*.18,.874,.59,.41,.966+b.rand()*.71,.35);
 b.put('log','oak',-.844,.4,1.62,.97,.79,.97);
 b.put('bell','iron',-.844,1,1.62,.79,.47,.79);
 b.put('cut','steel',-.877,1.3,1.62,1.33,.257,.594);
 b.put('tip','iron',-.058,1.3,1.62,.363,.517,.359,0,0,-PI/2);
 b.bar('oak',[.33,.05,1.69],[1.7,1,.74],.107,.119);
 b.put('cut','iron',1.599,1.05,.741,.36,.665,.36,0,0,.559);
}
function rubble(b){
 for(let j=0;j<28;j++){
  let a=j*2.4,r=Math.sqrt(j)*.46,w=(1.28-b.rand()*.53)*(1-j/41);
  b.put(j%3?'rough':'facet',stones[j%8],r*sin(a),.34*w+Math.max(0,1-r*.91),r*cos(a),w,.624*w,.82*w,b.rand(),a,b.rand()*.41)
 }
}
function knight(b,step=0){
 for(let s of [-1,1])b.box('iron',s*.164,.283,s*step,.192,.61,.215,step*s*2);
 b.put('cut','steel',0,.887,0,.584,.697,.438);b.box('red',0,.815,-.22,.53,.987,.098);
 b.put('log','silver',0,1.469,0,.49,.52,.435);b.put('tip','steel',0,1.827,0,.541,.252,.54);
 b.box('soot',0,1.49,.215,.399,.104,.076);
 b.put('gem','red',0,2.076,-.04,.168,.48,.456,-.38);
 b.put('cut','red',-.35,.88,.259,.63,.839,.165);
 b.box('gold',-.35,.88,.352,.269,.27,.062,0,0,PI/4);
 b.put('log','beam',.385,1.244,0,.069,2.469,.069);b.put('tip','silver',.385,2.641,0,.188,.41,.182)
}
const recipes=[trebuchet,bombard,belfry,ram,ballista,tower,wall,gatehouse,bridge,buttress,keep,powder,brazier,fence,wagon,standard,forge,rubble];
function exportKit(i){
 const b=new Kit(i+151);recipes[i](b);
 let shapes={},parts=[];
 for(let p of b.parts){
  const g=forms[p.form];
  if(!shapes[p.form]){
   const a=g.attributes;shapes[p.form]=[...['position','normal','uv'].map(k=>Array.from(a[k].array)),g.index?Array.from(g.index.array):Array.from({length:a.position.count},(_,i)=>i)]
  }
  const color=new C(paint[p.col]);parts.push([p.form,p.col,color.toArray(),p.m.toArray(),p.section])
 }
 return {name:modelNames[i],shapes,parts}
}
