'use strict';
Orbit.viewport=function(canvas,studio){
  const {V,Q,PI,cos,sin}=Orbit;
  const context=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:studio,powerPreference:'high-performance'});
  if(!context)throw Error('WebGL 2 is required');
  const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false,preserveDrawingBuffer:studio});
  renderer.autoClear=false;
  const camera=new THREE.PerspectiveCamera(38,16/9,.25,510);
  const scene=new THREE.Scene(),effects=new THREE.Scene(),craft=new Map();
  const sky=Orbit.vista(renderer),particles=Orbit.particles(effects);
  const surface=Orbit.hullShader(),uniforms=surface.uniforms;
  const sun=new THREE.OrthographicCamera(-48,48,37,-37,1,197);
  sun.position.copy(uniforms.sunDir.value).multiplyScalar(93);sun.lookAt(0,0,0);sun.updateMatrixWorld();
  uniforms.shadeVP.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
  const depth=new THREE.WebGLRenderTarget(2048,1536);
  depth.depthTexture=new THREE.DepthTexture(2048,1536);
  const caster=new THREE.MeshDepthMaterial({colorWrite:false});
  const aim=new THREE.Raycaster();
  const rig={yaw:.39,pitch:.27,roll:.18,radius:90,focus:new V(),night:false,vectors:false};
  function resize(w,h,dpr=1){
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function setup(b){
    const obj=new THREE.Mesh(Orbit.geometry(b.key||'mine'),surface);
    obj.userData.body=b;craft.set(b,obj);scene.add(obj);return obj;
  }
  function render(world){
    const {yaw,pitch,radius,roll,focus,night,vectors}=rig;
    const time=world.time,shake=world.shake;
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(radius).add(focus);
    camera.position.add(new V(sin(121*time),sin(173*time),cos(136*time)).multiplyScalar(shake));
    camera.lookAt(focus);camera.rotateZ(-roll);camera.updateMatrixWorld();
    for(const obj of craft.values())obj.visible=false;
    for(const b of [...world.bodies,...world.mines]){
      if(b.gone)continue;
      const obj=craft.get(b)||setup(b);
      obj.visible=true;obj.position.copy(b.p);obj.quaternion.copy(b.q);obj.scale.setScalar(b.scale||1);
    }
    for(const [b,obj] of craft)if(!obj.visible){scene.remove(obj);craft.delete(b)}
    uniforms.clock.value=time;uniforms.eclipse.value=+night;
    for(let i=0;i<4;i++){
      const b=world.blasts[world.blasts.length-i-1],u=uniforms.bursts.value[i];
      if(!b){u.w=0;continue}
      u.set(b.p.x,b.p.y,b.p.z,12*b.power*Math.exp(-5*b.age));
      uniforms.hues.value[i].set(...(b.ice?[.15,.74,1]:[1,.34,.072]));
    }
    scene.overrideMaterial=caster;
    renderer.setRenderTarget(depth);renderer.clear();renderer.render(scene,sun);
    scene.overrideMaterial=null;uniforms.shadeMap.value=depth.depthTexture;
    renderer.setRenderTarget(null);renderer.clear();
    sky(night,camera.aspect,yaw,pitch,roll*.38);
    renderer.render(scene,camera);
    particles(world,night,vectors);renderer.render(effects,camera);
  }
  function pick(x,y){
    aim.setFromCamera({x:x*2-1,y:1-y*2},camera);
    const result=aim.intersectObjects(scene.children,false).find(hit=>hit.object.userData.body.key);
    return [camera.position.clone(),aim.ray.direction.clone(),result?.object.userData.body,result?.point];
  }
  function screen(p){
    const v=p.clone().project(camera);
    return {x:.5+.5*v.x,y:.5-.5*v.y,z:v.z};
  }
  return {render,resize,camera,rig,screen,pick,renderer};
};
