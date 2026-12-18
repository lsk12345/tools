'use strict';
Orbit.particles=function(scene){
  const {V,M,Q,PI}=Orbit;
  const source=new THREE.PlaneGeometry(1,1);
  const geo=new THREE.InstancedBufferGeometry().copy(source);
  const capacity=6000;
  function alloc(name,width){
    const attribute=new THREE.InstancedBufferAttribute(new Float32Array(capacity*width),width);
    attribute.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(name,attribute);return attribute;
  }
  const start=alloc('head',3),end=alloc('tail',3),colors=alloc('hue',4),data=alloc('data',3);
  const mat=new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`
      attribute vec3 head,tail,data;
      attribute vec4 hue;
      varying vec4 col;
      varying vec2 local;
      varying float mode;
      void main(){
        mode=data.y;col=hue;local=uv*2.-1.;
        vec4 v=viewMatrix*vec4(head,1.);
        if(mode<.5){
          vec4 v2=viewMatrix*vec4(tail,1.);
          vec2 along=normalize(v.xy*v2.z-v2.xy*v.z+1.e-6);
          v=mix(v,v2,uv.x);
          v.xy+=vec2(-along.y,along.x)*data.x*local.y;
        }else{
          float a=cos(data.z),b=sin(data.z);
          v.xy+=mat2(a,b,-b,a)*local*data.x;
        }
        gl_Position=projectionMatrix*v;
      }`,fragmentShader:`
      varying vec4 col;
      varying vec2 local;
      varying float mode;
      void main(){
        float r=length(local);
        float alpha=exp(-4.8*r*r)*max(0.,1.-r);
        if(mode<.5)alpha=exp(-5.*local.y*local.y)*(.65-.31*local.x);
        else if(mode>1.5&&mode<2.5)alpha=exp(-abs(.81-r)*63.)+.079*exp(-abs(.78-r)*6.);
        else if(mode>2.5&&mode<3.5)alpha+=.58*exp(-52.*abs(local.y)-2.8*r)+1.32*exp(-313.*r*r);
        else if(mode>3.5){
          float s=sin(local.y*13.+local.x*9.)*sin(local.x*19.-local.y*7.);
          alpha*=.81+.19*s;
        }
        gl_FragColor=vec4(col.rgb,col.a*alpha);
      }`});
  const glow=new THREE.Mesh(geo,mat);glow.frustumCulled=false;glow.renderOrder=5;scene.add(glow);
  const debris=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial(),1100);
  debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);debris.frustumCulled=false;scene.add(debris);
  let n=0;
  function stamp(p,r,color,alpha,type=1,other=p,angle=0){
    if(n>=capacity||alpha<.003||r<.001)return;
    start.setXYZ(n,p.x,p.y,p.z);end.setXYZ(n,other.x,other.y,other.z);
    colors.setXYZW(n,(color>>16)/255,((color>>8)&255)/255,(color&255)/255,alpha);
    data.setXYZ(n,r,type,angle);n++;
  }
  const line=(p,to,w,c,a)=>stamp(p,w,c,a,0,to);
  const vec=new V(),q=new Q(),m=new M(),scale=new V(),color=new THREE.Color(),angle=new THREE.Euler();
  function render(world,night,vectors){
    n=0;
    const t=world.time;
    const exposure=1/Math.sqrt(1+world.blasts.filter(b=>b.age<.37).length*.29);
    debris.count=world.chips.length;
    for(let i=0;i<debris.count;i++){
      const a=world.chips[i],u=a.age/a.ttl,r=a.r*(u>.82?(1-u)/.18:1);
      q.setFromEuler(angle.set(a.e,a.e*.72,a.e*.4));
      scale.set(r*1.69,r*(a.glass?.124:.86),r*.74);
      debris.setMatrixAt(i,m.compose(a.p,q,scale));
      const c=a.hot&&a.age<.67?0xffc24b:a.glass?(a.color>.43?0x3058b5:0x75dfff):a.ore?(a.color>.5?0x554d46:0x928076):a.color>.4?0xadb8cc:0x364556;
      debris.setColorAt(i,color.set(c).multiplyScalar(.46+a.color*.79));
      if(vectors&&i%3===0)line(a.p,vec.copy(a.p).addScaledVector(a.v,.124),.025,0x53f4ff,.8);
      if(a.hot&&a.age<.92){
        stamp(a.p,r*6,c,.71*(1-a.age));line(a.p,vec.copy(a.p).addScaledVector(a.v,-.041),.045,c,.87*(1-a.age));
      }
    }
    debris.instanceMatrix.needsUpdate=true;if(debris.instanceColor)debris.instanceColor.needsUpdate=true;
    for(const a of world.fx){
      const u=a.age/a.life,f=1-u,s=a.size,p=a.p;
      switch(a.type){
        case 'core':case 'white':
          stamp(p,s*(.51+.85*u),a.type==='core'?0xff7216:0x58dcff,1.26*f*exposure,3);break;
        case 'wave':case 'pulse':
          stamp(p,s*Math.sqrt(u)*1.92,a.type==='wave'?0xffb05e:0x8ceaff,.49*f*f,2);break;
        case 'vent':
          stamp(p,s*(.67+1.6*u),0x62dcff,.48*f,4,p,a.angle);break;
        case 'steam':case 'jet':
          stamp(p,s*(.71+1.27*u),a.type==='steam'?0xb9eaff:0x51bdff,a.type==='steam'?.36*f*exposure:1.34*f,4,p,a.angle);break;
        case 'flame':
          stamp(p,s*(.48+u),u<.25?0xff7814:u<.52?0xff4504:0xe9340c,.65*f*exposure,4,p,a.angle);
          if(u<.31)stamp(p,s*.39,0xffd742,.51*f*exposure);break;
        case 'fleck':case 'spark':
          line(p,vec.copy(p).addScaledVector(a.v,-.041*f),s*f,a.type==='spark'?0xffac43:0x75dfff,1.46*f);
          stamp(p,s*4,a.type==='spark'?0xff9237:0x75dfff,.91*f);break;
      }
    }
    for(const a of world.trails){
      line(a.a,a.b,a.width,a.tone,a.life/a.dur*1.23);
      line(a.a,a.b,a.width*4,a.tone,.23*a.life/a.dur);
    }
    for(const b of world.bodies){
      if(b.gone)continue;
      const local=(x,y,z)=>new V(x,y,z).multiplyScalar(b.scale).applyQuaternion(b.q).add(b.p);
      if(b.key==='ring'){
        stamp(local(0,0,2.29),1.76,0x12deff,night?.68:.29);
        if(Number(b.id.slice(1))%4===0)stamp(local(0,2.12,.03),2.06,0xff3d12,.87*Math.max(0,Math.cos(t*6.32))**4,3);
      }
      if(b.key==='shuttle'||b.key==='corvette'){
        const patrol=b.key==='corvette';
        for(const s of [-1,1])for(let i of [0,1]){
          const x=(i?(patrol?4.27:4.11):(patrol?1.18:1.37))*s;
          const y=patrol?.1:i?-.55:-.17,z=(patrol?(i?8:7.46):(i?6:5.03))+.56;
          const p=local(x,y,z);
          stamp(p,night?4:2.61,0x31bcff,1.19,3);
          line(p,local(x,y,z+(night?4.2:1.45)+.18*Math.cos(8*t)),.56,0x44d7ff,.79);
        }
      }
      if(b.key==='relay'||b.key==='turret'){
        const p=local(0,0,b.key==='relay'?5.58:4.9);
        stamp(p,2.23,0xff3b1a,1.24*Math.max(0,Math.cos(t*5.6))**4,3);
      }
      if(b.target){
        stamp(b.p,5.6,0xff8825,.51+.18*Math.cos(6*t));
      }
      if(b.key==='rock'){
        const d=b.v.clone().normalize(),back=b.p.clone().addScaledVector(d,-12);
        stamp(b.p,12*b.scale,0xff6d1e,.63);
        line(b.p,back,b.scale*3.1,0xff9246,.41);
        for(let j=0;j<8;j++){
          const p=local(3.6*Math.cos(j*5),3.7*Math.sin(j*5),1);
          line(p,vec.copy(p).addScaledVector(d,-1.8-j*.79),.13,0xff7628,.65);
        }
      }
    }
    for(const a of [start,end,colors,data]){a.clearUpdateRanges();if(n)a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
    geo.instanceCount=n;
  }
  return render;
};
