'use strict';
const canvas=document.querySelector('#world'),studio=new URLSearchParams(location.search).has('studio');
const renderer=new THREE.WebGLRenderer({canvas,context:canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:studio}),antialias:false});
renderer.autoClear=false;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(41,16/9,.28,330);
const sun=new THREE.OrthographicCamera(-49,49,48,-48,1,210);
sun.position.set(-51,68,70);sun.lookAt(0,3,3);sun.updateMatrixWorld();
const lightSpace=new M().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
function target(w,h){const rt=new THREE.WebGLRenderTarget(w,h);rt.depthTexture=new THREE.DepthTexture(w,h);return rt}
const shadow=target(studio?3072:2048,studio?3072:2048),view=target(1,1);
const uniforms={time:{value:0},moon:{value:0},flash:{value:0},lightSpace:{value:lightSpace},shade:{value:shadow.depthTexture},texel:{value:1/shadow.width},lights:{value:Array.from({length:8},()=>new THREE.Vector4())}};
const vertex=`
attribute float surface;
uniform mat4 lightSpace;
uniform float time;
varying vec3 vPos,vNorm,vCol,vLocal,vLight;
varying float vSurf;
void main(){
 vSurf=surface;vCol=instanceColor;
 mat3 basis=mat3(instanceMatrix);
 vec3 p=position;
 vec4 w=instanceMatrix*vec4(p,1.);
 if(surface==11.)w.y-=17.*(1.-smoothstep(10.,23.,distance(cameraPosition.xz,instanceMatrix[3].xz)));
 if(surface==12.&&dot(cameraPosition.xz,instanceMatrix[3].xz)>0.&&distance(cameraPosition.xz,instanceMatrix[3].xz)<59.)w.y-=90.;
 vLocal=p*vec3(length(basis[0]),length(basis[1]),length(basis[2]));
 vPos=w.xyz;
 vNorm=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
 vLight=(lightSpace*w).xyz*.5+.5;
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
const fragment=`
uniform float time,moon,flash,texel;
uniform vec4 lights[8];
uniform sampler2D shade;
varying vec3 vPos,vNorm,vCol,vLocal,vLight;
varying float vSurf;
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float noise2(vec2 p){
 vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
}
float cover(){
 if(max(abs(vLight.x-.5),abs(vLight.y-.5))>.499)return 1.;
 float bias=.00039+.00041*(1.-max(0.,dot(vNorm,normalize(vec3(-51.,65.,67.)))));
 float s=0.;
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=step(vLight.z-bias,texture2D(shade,vLight.xy+vec2(float(i),float(j))*texel).r);
 return s/9.;
}
void main(){
 vec3 n=normalize(vNorm),l=normalize(vec3(-51.,65.,67.)),eye=cameraPosition-vPos,v=normalize(eye);
 vec2 u=vLocal.xz+vLocal.yy*vec2(.746,-1.243);
 vec3 base=vCol;
 float spec=.035,y=n.y*.5+.5,shadow=cover(),sun=clamp(dot(l,n),0.,1.)*shadow;
 int mode=int(vSurf+.5);
 if(mode==1||mode==13){
  float k=noise2(u*4.)*.057+noise2(u*14.)*.047+hash(floor(u*41.))*.037;
  base*=.92+k;
  if(mode==13){
   float line=vLocal.x+.31*vLocal.y+noise2(vLocal.yz*8.)*.29-.19;
   float fork=line+abs(vLocal.y+.07)*1.4;
   base*=.41+.59*smoothstep(.006,.023,min(abs(line),abs(fork)));
  }
 }else if(mode==2){
  float g=noise2(vec2(vLocal.x*22.+vLocal.z*19.,vLocal.y*1.8+vLocal.z*2.))-.5;
  base*=1.+g*.16;
 }else if(mode==3)spec=.31;
 else if(mode==4){
  vec2 p=vPos.xz;
  float q=noise2(p*.73)*.68+noise2(p*2.8)*.32;
  base*=.81+.34*q;
 }else if(mode==5){
  vec2 p=vPos.xz;
  float wave=noise2(p*vec2(.96,3.6)+time*.62)+noise2(p*vec2(.51,4.1)-time*.43);
  float ripples=smoothstep(1.51,1.93,wave);
  vec2 edges=abs(p+vec2(0.,1.5))-vec2(21.76,16.55);
  float surf=1.-smoothstep(.15,1.32,min(max(edges.x,edges.y),24.15-p.y)+wave*.65);
  base=mix(vec3(.073,.49,.598),vec3(.272,.807,.787),.37*wave+.35*surf);
  base+=vec3(.42,.36,.29)*(ripples+surf*smoothstep(.61,1.16,wave));
 }
 vec3 amb=mix(vec3(.45,.375,.39),vec3(.732,.811,.955),y);
 amb*=.83+.17*shadow;
 vec3 lit=base*(amb+vec3(.607,.498,.351)*sun);
 lit+=vec3(1.,.86,.65)*spec*pow(max(dot(n,normalize(v+l)),0.),22.)*shadow;
 lit+=.054*pow(1.-max(0.,dot(n,v)),3.)*y;
 if(mode==5)lit+=.061;
 if(mode==7)lit=base*(.9+.1*y);
 if(mode==8)lit=base;
 if(mode==9)lit=base*vec3(1.22,.87,.71);
 vec3 dark=base*vec3(.34,.473,.76)*(.461+.47*y+.4*sun)+vec3(.012,.013,.038);
 if(mode==7)dark=base*vec3(.261,.39,.57);
 lit=mix(lit,dark,moon)+vec3(.69,.81,1.)*base*flash*(.6+.46*y);
 if(mode==6||mode==9||mode==10)lit=base*(1.07+.071*sin(19.*time+vPos.x*2.))+.066;
 if(mode!=7 && mode!=8 && mode!=10){
  vec3 w=vec3(0.);
  for(int i=0;i<8;i++){
   vec3 delta=lights[i].xyz-vPos;
   float power=lights[i].w/(1.+dot(delta,delta));
   w+=vec3(1.,.438,.088)*power*(.45+.55*max(0.,dot(n,normalize(delta))));
  }
  lit+=min(w,vec3(2.15,.83,.28))*(base+.17);
 }
 float dist=length(eye);
 vec3 haze=mix(vec3(.805,.894,.936),vec3(.072,.142,.248)+flash*.37,moon);
 float fog=1.-exp(-max(0.,dist-22.)*mix(.0035,.006,moon)-max(dist-68.,0.)*.0063);
 if(mode==7)fog*=.34;
 if(mode==10)fog=0.;
 gl_FragColor=vec4(mix(lit,haze,fog),1.);
}`;
const solid=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment});
const depthOnly=new THREE.MeshBasicMaterial({colorWrite:false});
const layers=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const finalPass=new THREE.ShaderMaterial({
 uniforms:{...uniforms,picture:{value:view.texture},depths:{value:view.depthTexture},res:{value:new THREE.Vector2()},skyBasis:{value:camera.matrixWorld},lens:{value:new THREE.Vector2()},grade:{value:1}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D picture,depths;
 uniform vec2 res,lens;
 uniform mat4 skyBasis;
 uniform float time,moon,flash,grade;
 float linearZ(float z){return .28*330./(330.-z*329.72);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005838))));}
 void main(){
  vec2 c=st*2.-1.;
  float z=texture2D(depths,st).x,d=linearZ(z);
  vec3 color=texture2D(picture,st).rgb;
  if(z>.999999){
   vec3 ray=normalize((skyBasis*vec4(c*lens,-1.,0.)).xyz);
   float a=smoothstep(-.086,.42,ray.y);
   color=mix(vec3(1.,.941,.816),vec3(.165,.625,.909),sqrt(a));
   vec3 sky=mix(vec3(.19,.295,.473),vec3(.026,.063,.157),sqrt(a));
   color=mix(color,sky+vec3(.527,.705,.94)*flash,moon);
  }else{
   float occlusion=0.;
   float dh=hash(gl_FragCoord.xy);
   vec2 v=vec2(cos(6.283*dh),sin(6.283*dh));
   float r=clamp(.575/d,.0035,.068);
   for(int i=0;i<10;i++){
    float f=(float(i)+.48)*.1;
    vec2 s=v*vec2(res.y/res.x,1.)*r*f;
    float a=d-linearZ(texture2D(depths,st+s).x);
    float b=d-linearZ(texture2D(depths,st-s).x);
    float threshold=.009+.044*f;
    occlusion+=(smoothstep(threshold,.114+f*.19,a)*(1.-smoothstep(.39,1.86,a))+smoothstep(threshold,.114+f*.19,b)*(1.-smoothstep(.39,1.86,b)))*smoothstep(.0,.16,a+b);
    v=mat2(-.737,.676,-.676,-.737)*v;
   }
   color*=1.-.0325*occlusion;
   vec2 px=1./res;
   vec3 nearCol=(texture2D(picture,st+vec2(px.x,0.)).rgb+texture2D(picture,st-vec2(px.x,0.)).rgb+texture2D(picture,st+vec2(0.,px.y)).rgb+texture2D(picture,st-vec2(0.,px.y)).rgb)*.25;
   color=mix(color,nearCol,smoothstep(.048,.47,length(nearCol-color))*.27);
  }
  if(moon>.01){
   vec2 p=vec2(st.x+.124*st.y,st.y)*vec2(480.,16.);
   p.y+=time*6.;float rain=step(.952,hash(floor(p)))*(1.-fract(p.y))*smoothstep(.14,.5,fract(p.x));
   color+=vec3(.32,.42,.57)*rain*moon*.556;
  }
  color=(color-.46)*1.079+.46;
  color=mix(vec3(dot(color,vec3(.25,.63,.12))),color,1.082);
  color*=1.-.114*dot(c,c)*.6;
  gl_FragColor=vec4(color*grade,1.);
 }`
});
layers.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),finalPass));
function resize(){
 const w=studio?1920:innerWidth,h=studio?1080:innerHeight,scale=studio?1:Math.min(devicePixelRatio,1.55,Math.sqrt(2100000/(w*h)));
 const W=Math.round(w*scale),H=Math.round(h*scale);
 renderer.setSize(W,H,false);view.setSize(W,H);
 camera.aspect=w/h;camera.updateProjectionMatrix();finalPass.uniforms.res.value.set(W,H);
}
const surfaceTypes={};
for(let [n,list] of [[1,'lime ivory stone smoke chalk'],[2,'oak beam honey bark'],[3,'brass bronze iron steel gold silver shine'],[6,'light flame ember']])for(let k of list.split(' '))surfaceTypes[k]=n;
const colors=new Map();
function tint(col){
 if(!colors.has(col))colors.set(col,new C().setHex(paint[col]??col,THREE.LinearSRGBColorSpace));
 return colors.get(col)
}
class Batch{
 constructor(){this.byForm={};this.meshes=[]}
 add(parts){
  for(let p of parts)(this.byForm[p.form]??=[]).push(p)
 }
 build(extra={}){
  this.clear();
  for(let k of Object.keys(extra))this.byForm[k]??=[];
  for(let [k,parts] of Object.entries(this.byForm)){
   const g=forms[k].clone(),n=parts.length+(extra[k]||0),buf=new THREE.InstancedBufferAttribute(new Float32Array(n),1);
   g.setAttribute('surface',buf);
   let m=new THREE.InstancedMesh(g,solid,n);m.frustumCulled=false;
   m.base=parts.length;m.count=m.base;m.parts=parts;
   m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   m.setColorAt(0,tint('chalk'));
   scene.add(m);this.meshes.push(m);this[k]=m;
   parts.forEach((p,i)=>{
    p.i=i;p.mesh=m;
    m.setMatrixAt(i,p.m);
    m.setColorAt(i,tint(p.col));buf.array[i]=p.surf??surfaceTypes[p.col]??0
   })
  }
 }
 clear(){
  for(let m of this.meshes){scene.remove(m);m.geometry.dispose();m.dispose()}
  this.meshes=[];
 }
 start(){for(let m of this.meshes)m.count=m.base}
 draw(form,col,matrix,surf=0){
  let mesh=this[form],n=mesh.count;if(n>=mesh.instanceMatrix.count)return;
  mesh.setMatrixAt(n,matrix);mesh.setColorAt(n,tint(col));
  mesh.geometry.attributes.surface.array[n]=surf;mesh.count++;
 }
 flush(){
  for(let m of this.meshes)if(m.count){
   for(let [a,n] of [[m.instanceMatrix,16],[m.instanceColor,3],[m.geometry.attributes.surface,1]]){
    a.clearUpdateRanges();a.addUpdateRange(0,m.count*n);a.needsUpdate=true
   }
  }
 }
}
const land=new Batch(),fort=new Batch(),effects=new Batch(),hidden=new M().makeScale(0,0,0);
let shadeDirty=true;
function paintScene(t,night,flash,refresh=false){
 uniforms.time.value=t;uniforms.moon.value=night;uniforms.flash.value=flash;
 const h=Math.tan(camera.fov*PI/360);finalPass.uniforms.lens.value.set(camera.aspect*h,h);
 if(refresh||shadeDirty){
  renderer.setRenderTarget(shadow);renderer.clear();scene.overrideMaterial=depthOnly;
  renderer.render(scene,sun);scene.overrideMaterial=null;shadeDirty=false;
 }
 renderer.setRenderTarget(view);renderer.clear();renderer.render(scene,camera);
 renderer.setRenderTarget(null);renderer.clear();renderer.render(layers,ortho);
}
resize();window.addEventListener('resize',resize);
