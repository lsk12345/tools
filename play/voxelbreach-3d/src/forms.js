'use strict';
// All dimensions are in metres. Geometry is shared by the scene and the model exporter.
const V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4,C=THREE.Color;
const PI=Math.PI, TAU=2*PI, sin=Math.sin, cos=Math.cos, clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t;
const vec=(x=0,y=0,z=0)=>new V(x,y,z);
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function mat(x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
 return new M().compose(vec(x,y,z),rx instanceof Q?rx:new Q().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),vec(w,h,d));
}
const forms={};
function poly(key,faces){
 const p=[],n=[],uv=[],ix=[];
 for(let f of faces){
  const a=f.map(v=>new V(...v)),normal=a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).normalize();
  const u=a[1].clone().sub(a[0]).normalize(),v=normal.clone().cross(u),start=p.length/3;
  for(let t of a){p.push(...t.toArray());n.push(...normal.toArray());uv.push(t.dot(u)+.5,t.dot(v)+.5)}
  for(let i=1;i<f.length-1;i++)ix.push(start,start+i,start+i+1);
 }
 const g=new THREE.BufferGeometry();
 for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
 g.setIndex(ix);forms[key]=g;
}
function brick(key,b,back=1){
 const faces=[],axes=[[0,1,2],[1,2,0],[2,0,1]],a=.5-b;
 for(let [i,j,k] of axes)for(let s of [-1,1]){
  function xyz(x,y,z){let p=[];p[i]=x;p[j]=y;p[k]=z;return p}
  faces.push([[-a,-a],[a,-a],[a,a],[-a,a]].map(([u,v])=>xyz(.5*s,u*s,v)));
  for(let t of [-1,1]){
   const f=[xyz(s*.5,t*a,-a),xyz(s*a,t*.5,-a),xyz(s*a,t*.5,a),xyz(s*.5,t*a,a)];
   faces.push(s*t<0?f.reverse():f);
  }
 }
 for(let x of [-1,1])for(let y of [-1,1])for(let z of [-1,1]){
  let f=[[.5*x,a*y,a*z],[a*x,.5*y,a*z],[a*x,a*y,.5*z]];
  faces.push(x*y*z<0?f.reverse():f);
 }
 for(let f of faces)for(let p of f)p[0]*=mix(back,1,p[2]+.5);
 poly(key,faces);
}
brick('ashlar',.053);brick('wedge',.046,.64);brick('cut',.034);brick('rough',.15);
forms.box=new THREE.BoxGeometry();
function lathe(key,count,top,phase=0) {
 let lo=[],hi=[],f=[];
 for(let i=0;i<count;i++){
  let a=i*TAU/count+phase,x=sin(a)*.5,z=cos(a)*.5;
  lo.push([x,-.5,z]);hi.push([x*top,.5,z*top]);
 }
 for(let i=0;i<count;i++){let j=(i+1)%count;f.push(top?[lo[i],lo[j],hi[j],hi[i]]:[lo[i],lo[j],hi[i]])}
 if(top)f.push(hi);f.push(lo.reverse());poly(key,f);
}
lathe('disc',16,1);lathe('log',8,1,PI/8);lathe('tip',8,0,PI/8);lathe('roof',16,.105);lathe('bell',16,.71);lathe('hip',4,.08,PI/4);lathe('point',4,0,PI/4);lathe('arch',10,.78);lathe('gem',5,0);
forms.facet=new THREE.DodecahedronGeometry(.555);forms.shard=new THREE.OctahedronGeometry(.625);
poly('gable',[[[-.5,-.5,.5],[.5,-.5,.5],[0,.5,.5]],[[.5,-.5,-.5],[-.5,-.5,-.5],[0,.5,-.5]],
 [[-.5,-.5,-.5],[-.5,-.5,.5],[0,.5,.5],[0,.5,-.5]],[[.5,-.5,.5],[.5,-.5,-.5],[0,.5,-.5],[0,.5,.5]],
 [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]]);
const paint={
 lime:0xc3b599,ivory:0xf4e0b7,stone:0xad9c86,smoke:0x7c7472,chalk:0xdecdb1,clay:0x97694b,
 sand:0xe6ba7a,soot:0x242336,coal:0x101627,oak:0x9f5226,beam:0x64351f,honey:0xd88a3e,bark:0x4c2618,
 brass:0xcc7926,gold:0xffbf44,shine:0xffde83,bronze:0xa96020,iron:0x3b3943,steel:0x8794a3,silver:0xc8cddd,
 red:0xc5102b,wine:0x790f27,scarlet:0xf42b27,navy:0x182941,slate:0x204370,blue:0x345785,ink:0x102038,
 ember:0xff5316,flame:0xffab16,light:0xffed96,apricot:0xd34a22,teal:0x17606a
};
const stones=['stone','lime','lime','chalk','lime','stone','chalk','lime'];
class Kit{
 constructor(seed=88){this.rand=rng(seed);this.parts=[];this.root=new M();this.anchor=null;this.link='';this.section='Base'}
 put(form,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,kind=''){
  const p={form,col,kind,m:mat(x,y,z,w,h,d,rx,ry,rz).premultiply(this.root),anchor:this.anchor,link:this.link,section:this.section};
  if(kind){this.anchor=p;p.anchor=null}
  this.parts.push(p);return p;
 }
 box(...a){return this.put('box',...a)}
 bar(col,a,b,r,d=r,form='box',kind=''){
  let A=new V(...a),B=new V(...b),l=B.distanceTo(A),dir=B.clone().sub(A).normalize(),q=new Q().setFromUnitVectors(vec(0,1,0),dir);
  return this.put(form,col,...A.lerp(B,.5).toArray(),r,l,d,q,0,0,kind);
 }
 group(x,y,z,ry,fn,s=1,rx=0,rz=0){
  const old=this.root,anchor=this.anchor,part=this.section,link=this.link;
  this.root=old.clone().multiply(mat(x,y,z,s,s,s,rx,ry,rz));fn(this);this.root=old;this.anchor=anchor;this.section=part;this.link=link;
 }
 block(x,y,z,w=1.2,h=.75,d=1,col=null,form='ashlar',ry=0,rz=0,kind='stone'){
  return this.put(form,col||stones[Math.floor(this.rand()*stones.length)],x,y,z,w,h,d,0,ry,rz,kind)
 }
 plank(x,y,z,w,h,d,col='oak',ry=0,rz=0,rx=0){return this.put('cut',col,x,y,z,w,h,d,rx,ry,rz,'timber')}
}
const modelNames=['Counterweight_War_Trebuchet','Bronze_Siege_Bombard_Cannon','Rolling_Belfry_Siege_Tower','Armored_Oak_Battering_Ram','Torsion_Field_Ballista','Citadel_Corner_Watchtower','Crenellated_Curtain_Wall_Segment','Fortified_Portcullis_Gatehouse','Moat_Timber_Drawbridge','Gothic_Stone_Buttress_Arch','Central_Royal_Keep_Spire','Black_Powder_Keg_Cluster','Flaming_Pitch_Brazier','Sharpened_Timber_Palisade','Medieval_War_Wagon','Royal_Banner_And_Crest_Pole','Courtyard_Blacksmith_Forge','Shattered_Masonry_Rubble_Kit'];
