'use strict';
const Orbit = (() => {
  const V=THREE.Vector3, Q=THREE.Quaternion, M=THREE.Matrix4;
  const {cos,sin,PI,abs,min,max,sqrt,pow}=Math, turn=PI*2;
  function randomStream(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  }
  const pigments={
    porcelain:[0xe8eff2,.36,.34], pearl:[0xb2c2d2,.52,.4], steel:[0x708397,.69,.32],
    graphite:[0x29374a,.67,.42], carbon:[0x101b2b,.43,.61], glass:[0x093450,.61,.16],
    foil:[0xe99732,.68,.31], paint:[0xff6517,.28,.38], stripe:[0xffb321,.35,.38],
    copper:[0xb95521,.66,.35], crystal:[0x2244ae,.36,.24], cobalt:[0x132e7d,.42,.19],
    ice:[0x82edff,.18,.16,2.3], exhaust:[0x28baff,.12,.26,4.5], beacon:[0xff4324,.25,.3,3.5],
    sodium:[0xffac45,.32,.26,2.2], snow:[0xfffffb,.1,.4,1.65], stone:[0x75695f,.28,.88],
    basalt:[0x413c3b,.33,.78], nickel:[0xa08f76,.62,.68]
  };
  const pieces={}, shapes={}, merged={};
  let list=[], basis=new M();
  const shape=(name,fn)=>shapes[name]||(shapes[name]=fn());
  function pose(p,r=[0,0,0],s=[1,1,1]){
    const rot=r.isQuaternion?r:new Q().setFromEuler(new THREE.Euler(...r));
    return new M().compose(new V(...p),rot,new V(...s));
  }
  function group(p,r,fn,s){
    const parent=basis;
    basis=parent.clone().multiply(pose(p,r,s));fn();basis=parent;
  }
  function add(geo,paint,p,s,r){
    list.push({geo,paint,m:basis.clone().multiply(pose(p,r,s))});
  }
  function box(p,s,paint='pearl',r){
    add(shape('box',()=>new THREE.BoxGeometry()),paint,p,s,r);
  }
  // Bevel the four longerons of a rectangular pressure shell.
  function shell(p,s,paint='porcelain',r,k=.15){
    const geom=shape('chamfer'+k,()=>{
      const h=.5,b=h-k;
      const path=new THREE.Shape([[-b,-h],[b,-h],[h,-b],[h,b],[b,h],[-b,h],[-h,b],[-h,-b]].map(([x,y])=>new THREE.Vector2(x,y)));
      return new THREE.ExtrudeGeometry(path,{bevelEnabled:false,depth:1}).translate(0,0,-.5);
    });
    add(geom,paint,p,s,r);
  }
  function cyl(p,radius,length,paint='pearl',n=16,r,ratio=1){
    const geo=shape('drum'+n+'_'+ratio,()=>new THREE.CylinderGeometry(ratio,1,1,n).rotateX(PI/2));
    add(geo,paint,p,[radius,radius,length],r);
  }
  function sphere(p,s,paint,n=12,r){
    add(shape('bulb'+n,()=>new THREE.SphereGeometry(1,n,Math.ceil(n*.67))),paint,p,s,r);
  }
  function tube(a,b,d,paint='steel',n=6,ratio=1){
    const start=new V(...a),end=new V(...b),axis=end.clone().sub(start);
    cyl(start.lerp(end,.5).toArray(),d,axis.length(),paint,n,new Q().setFromUnitVectors(new V(0,0,1),axis.normalize()),ratio);
  }
  function hoop(p,R,t,paint='steel',r,n=24){
    const g=shape('hoop'+[R,t,n],()=>new THREE.TorusGeometry(R,t,6,n));
    add(g,paint,p,[1,1,1],r);
  }
  function radial(n,dist,z,fn,offset=0){
    for(let j=0;j<n;j++){
      const a=(j+offset)*turn/n;
      group([-dist*sin(a),dist*cos(a),z],[0,0,a],()=>fn(j,a));
    }
  }
  const R=14, step=turn/24;
  function band(d,h,z,w,paint,span=1,c=0){
    const id='arc'+[d,h,z,w,span,c];
    const g=shape(id,()=>{
      const geom=new THREE.BoxGeometry(1,h,w,4,1,1);
      const v=geom.attributes.position,n=geom.attributes.normal;
      for(let i=0;i<v.count;i++){
        const a=(v.getX(i)*span+c)*step,rad=R+d+v.getY(i),nx=n.getX(i),ny=n.getY(i);
        v.setXYZ(i,rad*sin(a),rad*cos(a)-R,z+v.getZ(i));
        n.setXYZ(i,nx*cos(a)+ny*sin(a),ny*cos(a)-nx*sin(a),n.getZ(i));
      }
      return geom;
    });
    add(g,paint,[0,0,0],[1,1,1]);
  }
  function register(name,recipe){
    list=[];basis.identity();recipe();pieces[name]=list;
  }
  function geometry(name){
    if(merged[name])return merged[name];
    const positions=[],normals=[],uv=[],colors=[],props=[],ix=[];
    for(const {geo,paint,m} of pieces[name]){
      const base=positions.length/3,attr=geo.attributes,normal=new THREE.Matrix3().getNormalMatrix(m);
      const [color,metal,rough,power=0]=pigments[paint],tint=new THREE.Color(color);
      const v=new V();
      for(let i=0;i<attr.position.count;i++){
        v.fromBufferAttribute(attr.position,i).applyMatrix4(m);
        positions.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attr.normal,i).applyMatrix3(normal).normalize();normals.push(v.x,v.y,v.z);
        uv.push(attr.uv.getX(i),attr.uv.getY(i));
        colors.push(tint.r,tint.g,tint.b);props.push(metal,rough,power,paint==='crystal'||paint==='cobalt'?1:0);
      }
      if(geo.index)for(const i of geo.index.array)ix.push(base+i);
      else for(let i=0;i<attr.position.count;i++)ix.push(base+i);
    }
    const g=new THREE.BufferGeometry();
    for(const [key,data,dim] of [['position',positions,3],['normal',normals,3],['uv',uv,2],['tone',colors,3],['surface',props,4]]){
      g.setAttribute(key,new THREE.Float32BufferAttribute(data,dim));
    }
    g.setIndex(ix);g.computeBoundingSphere();merged[name]=g;
    return g;
  }
  return {PI,turn,cos,sin,abs,min,max,sqrt,pow,V,Q,M,randomStream,geometry,pieces,pigments,
          shape,add,group,box,shell,cyl,sphere,tube,hoop,radial,register,band,R,step};
})();
