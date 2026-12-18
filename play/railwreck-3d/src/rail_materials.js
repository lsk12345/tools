'use strict';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), PI=Math.PI, TAU=2*PI,
  clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, mod=(a,b)=>(a%b+b)%b;
function randomStream(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
const cubeGeo=new THREE.BoxGeometry(), unitGem=new THREE.DodecahedronGeometry(1,0),
  geoCache={}, paintCache=new Map();
function pigment(c){
  if(c.isColor)return c;
  if(!paintCache.has(c))paintCache.set(c,new THREE.Color(c));
  return paintCache.get(c);
}
const coat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.08});
const matte=new THREE.MeshLambertMaterial({vertexColors:true});
const unlit=new THREE.MeshBasicMaterial({vertexColors:true});
const metal=0x354557, iron=0x1b2939, rubber=0x131e2b, silver=0xa7b8bf, white=0xfff5da,
  signal=0xffb512, red=0xea3524, lake=0x13787e, glass=0x16374c, blue=0x095baa, timber=0xa05b35;
const finishes=['Enamel','Forged steel','Smoked glass','Marker lamp','Oak','Graphite'];
function finish(c){
  return c===rubber?5:[silver,metal,iron].includes(c)?1:c===glass?2:c===timber?4:c===0xfffac2?3:0;
}
// Parts are baked into local indexed meshes. Moving subassemblies keep their own pivot.
class Parts{
  constructor(){this.p=[];this.n=[];this.i=[];this.c=[];this.u=[];this.f=[]}
  put(g,c,x,y,z,a,b,d,q){
    const {position:P,normal:N,uv:U}=g.attributes,C=pigment(c),start=this.p.length/3,
      idx=g.index&&g.index.array,v=V(),n=V();
    for(let j=0;j<P.count;j++){
      v.fromBufferAttribute(P,j);v.set(v.x*a,v.y*b,v.z*d);
      n.fromBufferAttribute(N,j);n.set(n.x/a,n.y/b,n.z/d).normalize();
      if(q){v.applyQuaternion(q);n.applyQuaternion(q)}
      this.p.push(x+v.x,y+v.y,z+v.z);this.n.push(n.x,n.y,n.z);
      const shade=.90+.1*n.y;
      this.c.push(C.r*shade,C.g*shade,C.b*shade);
      this.u.push(U?U.getX(j):v.x,U?U.getY(j):v.y);
    }
    let k=idx?idx.length:P.count,mat=finish(c);
    for(let j=0;j<k;j++){this.i.push(start+(idx?idx[j]:j));if(j%3===0)this.f.push(mat)}
    return this;
  }
  box(c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
    return this.put(cubeGeo,c,x,y,z,a,b,d,(rx||ry||rz)?new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)):null)
  }
  gem(c,x,y,z,a,b,d,r=0){
    return this.put(unitGem,c,x,y,z,a,b,d,r?new THREE.Quaternion().setFromAxisAngle(V(0,1),r):null)
  }
  cyl(c,x,y,z,r,h,axis='y',sides=12,top=1){
    const key=sides+'/'+top, g=geoCache[key]??=new THREE.CylinderGeometry(top,1,1,sides,1,false);
    let q=axis==='y'?null:new THREE.Quaternion().setFromAxisAngle(axis==='z'?V(1):V(0,0,1),PI/2);
    return this.put(g,c,x,y,z,r,h,r,q)
  }
  beam(c,a,b,w,d=w,round=0){
    const v=V(...a),e=V(...b),dir=e.clone().sub(v),len=dir.length();
    if(len<.0001)return this;
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1),dir.normalize());
    v.lerp(e,.5);
    return this.put(round?(geoCache['r'+round]??=new THREE.CylinderGeometry(.5,.5,1,round)):cubeGeo,c,v.x,v.y,v.z,w,len,d,q)
  }
  tri(c,a,b,d){
    const n=V(...b).sub(V(...a)).cross(V(...d).sub(V(...a)));
    if(n.lengthSq()<1e-14)return this;
    n.normalize();
    const C=pigment(c),s=.90+.1*n.y,start=this.p.length/3;
    for(let v of [a,b,d]){
      this.p.push(...v);this.n.push(n.x,n.y,n.z);this.u.push(v[0]+v[2],v[1]+v[2]);this.c.push(s*C.r,s*C.g,s*C.b)
    }
    this.i.push(start,start+1,start+2);this.f.push(finish(c));return this
  }
  quad(c,a,b,d,e){return this.tri(c,a,b,d).tri(c,a,d,e)}
  // Clockwise sections, viewed from the rear. Each band can carry a separate finish.
  loft(sections,colors,caps){
    const rings=sections.map(([x,y,z,w,h,cut])=>[
      [x,y+h,z-w+cut],[x,y+h,z+w-cut],[x,y+h-cut,z+w],[x,y+cut,z+w],
      [x,y,z+w-cut],[x,y,z-w+cut],[x,y+cut,z-w],[x,y+h-cut,z-w]]);
    for(let j=1;j<rings.length;j++){
      let a=rings[j-1],b=rings[j];
      for(let k=0;k<8;k++){let l=(k+1)%8;this.quad(Array.isArray(colors)?colors[k]:colors,a[k],a[l],b[l],b[k])}
    }
    for(let r of [rings[0].slice().reverse(),rings.at(-1)])for(let k=1;k<7;k++)this.tri(caps??(Array.isArray(colors)?colors[0]:colors),r[0],r[k],r[k+1]);
    return this
  }
  build(name,material=coat,shadow=true){
    const g=new THREE.BufferGeometry();
    for(const [attr,data,size] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(attr,new THREE.Float32BufferAttribute(data,size));
    g.setIndex(this.i);
    if(location.search.includes('export'))g.userData.finish=this.f;
    const m=new THREE.Mesh(g,material);m.name=name;m.receiveShadow=material!==unlit;m.castShadow=shadow;return m
  }
}
function group(name,...parts){let g=new THREE.Group();g.name=name;for(let p of parts)g.add(p);return g}
function at(obj,x,y,z,rot=0){obj.position.set(x,y,z);obj.rotation.y=rot;return obj}
const library={};
function cached(key,fn){return (library[key]??=fn()).clone(true)}
function stripes(p,x,y,z,width,height,count,base=iron){
  p.box(base,x,y,z,.115,height,width);
  for(let j=0;j<count;j++)p.box(signal,x+.063*Math.sign(x),y,z+width*((j+.5)/count-.5),.022,height*.98,width*.46/count,.48)
}
