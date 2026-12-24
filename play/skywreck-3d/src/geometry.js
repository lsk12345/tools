'use strict';
const S = {
  V:(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  rnd(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)},
  rad:Math.PI/180, models:[], makers:[]
};
(()=>{
const {V}=S,T=THREE;
const boxGeo=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,16,10);
const shapes=new Map(), paints=new Map();
function paint(c){
  if(c.isMaterial)return c;
  if(!paints.has(c))paints.set(c,new T.MeshPhongMaterial({color:c,flatShading:false,shininess:25,specular:0x24282c}));
  return paints.get(c);
}
function add(p,m,x=0,y=0,z=0,name=''){
  m.position.set(x,y,z);m.name=name;p?.add(m);return m;
}
function group(p,name,x,y,z){return add(p,new T.Group(),x,y,z,name)}
function mesh(p,g,c,x,y,z,n){return add(p,new T.Mesh(g,paint(c)),x,y,z,n)}
function box(p,c,x,y,z,w,h,l,rx=0,ry=0,rz=0){
  const m=mesh(p,boxGeo,c,x,y,z,'Block');m.scale.set(w,h,l);m.rotation.set(rx,ry,rz);return m;
}
function ball(p,c,x,y,z,w,h=w,l=w){
  const m=mesh(p,sphere,c,x,y,z,'Fairing');m.scale.set(w,h,l);return m;
}
function cyl(p,c,x,y,z,r,h,axis='y',k=1,n=12){
  const key=k+'/'+n;
  if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(k,1,1,n));
  const m=mesh(p,shapes.get(key),c,x,y,z,'Drum');m.scale.set(r,h,r);
  if(axis==='x')m.rotation.z=-Math.PI/2;
  if(axis==='z')m.rotation.x=Math.PI/2;
  return m;
}
function rod(p,c,a,b,r,k=1,n=8){
  const mid=V(...a).lerp(V(...b),.5), d=V(...b).sub(V(...a));
  let m=cyl(p,c,...mid,r,d.length(),'y',k,n);
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;
}
// Convex, tapered sections. Positive Z points to the exhaust.
function loft(p,c,x,y,stations,N=12){
  const pos=[],ix=[],uv=[];
  stations.forEach(([z,rx,ry,dy=0,dx=0],i)=>{
    for(let j=0;j<N;j++){
      let a=(j+.5)*Math.PI*2/N;
      pos.push(dx+Math.cos(a)*rx,dy+Math.sin(a)*ry,z);
      uv.push(j/N,i/(stations.length-1));
      if(i){
        let b=(i-1)*N+j,f=(i-1)*N+(j+1)%N;
        ix.push(b,f,b+N,f,f+N,b+N);
      }
    }
  });
  for(let end of [0,1]){
    const offset=end*(stations.length-1)*N, start=pos.length/3;
    for(let j=0;j<N;j++){
      pos.push(...pos.slice((offset+j)*3,(offset+j+1)*3));uv.push(0,0);
      if(j>1)ix.push(start,start+j-1+1-end,start+j-1+end);
    }
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return mesh(p,g,c,x,y,0,'Shell');
}
// Cut a polygon from plate stock in the wing or fin plane.
function plate(p,c,outline,level,thick,vertical=false){
  let s=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)));
  let g=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,steps:1});
  g.translate(0,0,-thick/2);
  if(vertical){g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2)}
  else g.rotateX(Math.PI/2);
  return mesh(p,g,c,vertical?level:0,vertical?0:level,0,'Panel');
}
const combined=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x202326,side:T.DoubleSide});
const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const glass=new T.MeshPhongMaterial({vertexColors:true,shininess:75,specular:0xbfeeff,side:T.DoubleSide});
function special(c,type){
  if(!paints.has(type+c)){
    let m=paint(c).clone();m.userData.kind=type;paints.set(type+c,m);
  }
  return paints.get(type+c);
}
// Bake fixed fittings once. Moving pieces retain separate pivots.
function batch(root,shadow=true){
  let lists=[[],[],[]];
  root.updateWorldMatrix(true,true);
  let inv=root.matrixWorld.clone().invert();
  root.traverse(m=>{
    if(m.isMesh)lists[m.material.userData.kind||0].push(m);
  });
  root.clear();
  lists.forEach((list,k)=>{
    if(!list.length)return;
    let count=0,inds=0;
    for(let m of list){count+=m.geometry.attributes.position.count;inds+=m.geometry.index?.count||m.geometry.attributes.position.count}
    const pos=new Float32Array(count*3),normal=new Float32Array(count*3),rgb=new Float32Array(count*3),idx=new (count>65535?Uint32Array:Uint16Array)(inds);
    const v=V(),mat=new T.Matrix4(),nm=new T.Matrix3();let i=0,j=0;
    for(let m of list){
      mat.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mat);
      const g=m.geometry,a=g.attributes,c=m.material.color,neg=mat.determinant()<0;
      for(let h=0,hmax=g.index?.count||a.position.count;h<hmax;h++){
        let l=neg?h+[0,1,-1][h%3]:h;
        idx[j++]=i+(g.index?g.index.array[l]:l);
      }
      for(let h=0;h<a.position.count;h++,i++){
        v.fromBufferAttribute(a.position,h).applyMatrix4(mat).toArray(pos,i*3);
        v.fromBufferAttribute(a.normal,h).applyNormalMatrix(nm).toArray(normal,i*3);
        if(a.color)v.fromBufferAttribute(a.color,h).multiply(c).toArray(rgb,i*3);
        else c.toArray(rgb,i*3);
      }
    }
    let g=new T.BufferGeometry();
    for(let [attr,buf] of [['position',pos],['color',rgb],['normal',normal]])g.setAttribute(attr,new T.BufferAttribute(buf,3));
    g.setIndex(new T.BufferAttribute(idx,1));
    let m=mesh(root,g,[combined,lit,glass][k]);m.castShadow=shadow&&!k;m.receiveShadow=!k;
  });
  return root;
}
function dispose(o){
  o.removeFromParent();o.traverse(m=>{if(m.geometry)m.geometry.dispose()})
}
Object.assign(S,{group,mesh,paint,box,ball,cyl,rod,loft,plate,batch,dispose,glow:c=>special(c,1),glass:c=>special(c,2)});
})();
