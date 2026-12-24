'use strict';
const modeQuery=location.search.slice(1);
const u=(value)=>({value}),texes={};
for(const [k,c] of Object.entries(art)){
 const t=texes[k]=new T.CanvasTexture(c);if(k==='panels')t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
}
const lightSettings={tick:u(0),sun:u(0),scan:u(0),flare:u(new T.Vector4()),pulse:u(new T.Vector4()),
 gridTex:u(texes.panels),redAd:u(texes.mask),cyanAd:u(texes.skyport),port:u(texes.pad),strip:u(texes.pier)};
const instVert=`
attribute vec4 tone;
attribute vec4 dims;
varying vec4 tint;
varying vec3 W,N,P;
varying vec2 st;
varying vec4 size;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec4 w=m*vec4(position,1.);
 W=w.xyz;P=position;st=uv;tint=tone;size=dims;
 mat3 r=mat3(m);
 N=normalize(r*(normal/vec3(max(.00001,dot(r[0],r[0])),max(.00001,dot(r[1],r[1])),max(.00001,dot(r[2],r[2])))));
 gl_Position=projectionMatrix*viewMatrix*w;
}`;
const atmosphere=`
uniform float sun,scan,tick;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){ vec2 f=fract(p); f=f*f*(3.-2.*f);vec2 i=floor(p);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec3 haze(vec3 ray){
 float h=clamp(ray.y*1.65+.18,0.,1.);
 float s=smoothstep(-.76,.53,ray.x);
 vec3 night=mix(mix(vec3(.052,.32,.58),vec3(.52,.126,.43),s),vec3(.017,.018,.121),h);
 vec3 dusk=mix(vec3(1.,.494,.325),vec3(.285,.095,.46),h);
 return mix(night,dusk,sun);
}`;
const instFrag=atmosphere+`
uniform sampler2D gridTex,redAd,cyanAd,port,strip;
uniform vec4 flare,pulse;
varying vec4 size,tint;
varying vec3 W,N,P;
varying vec2 st;
vec3 rose=vec3(1.,.055,.37), aqua=vec3(.025,.88,1.);
vec3 reflected(vec3 R,vec3 point){
 vec2 uv=vec2(atan(R.x,R.z)*.65+point.x*.004,R.y*1.7+point.y*.006);
 vec2 cell=vec2(uv.x*12.,uv.y);float k=hash(vec2(floor(cell.x),.91));
 float w=texture2D(gridTex,uv*.74).r;
 vec3 neon=mix(rose,aqua,step(.42,k));
 vec3 c=vec3(.017,.046,.124)+vec3(.026,.093,.21)*k+neon*w*(k+.39);
 c+=neon*.77*step(.954,fract(cell.x))*step(.52,k);
 c+=neon*step(.959,fract(uv.y*8.))*step(.69,k);
 return mix(c,haze(R)*1.24,step(.31+k*.64,uv.y));
}
void main(){
 vec3 C=tint.rgb,n=normalize(N),dir=W-cameraPosition;
 if(size.w<-.5&&length(W.xz)>42.&&dot(W.xz,dir.xz)<0.)discard;
 float d=length(dir);dir/=max(.001,d);vec3 R=reflect(dir,n);
 float f=tint.w;
 float rim=pow(1.-abs(dot(dir,n)),3.);
 float diffuse=max(0.,dot(n,normalize(vec3(-.5,.8,.33))));
 float line=sin(W.y*3.+W.x*.19+W.z*.11);
 vec3 local=mix(rose,aqua,smoothstep(-23.,19.,W.x+.47*W.z));
 if(f<.5){
  float ao=.75+.25*smoothstep(0.,5.,W.y);
  vec3 sky=mix(vec3(.64,.81,1.04),vec3(1.45,.94,.67),sun);
  C*=((.29+.72*diffuse)*sky+vec3(.27,.14,.41)*max(0.,-n.x))*ao;
  C+=rim*(.057+.07*max(0.,line))*vec3(.46,.82,1.);
  C+=local*(.04+.14*pow(max(0.,n.y),2.))*(.61+.39*line);
  if(n.y>.9&&W.y>35.8&&W.y<36.48){
   float x=abs(W.x)-14.75,z=W.z-(W.x<0.?1.:-2.8);
   float shadow=1.-smoothstep(.24,1.9,length(vec2(abs(x)-3.55,abs(z)-1.46)));
   C=mix(C,C*local*1.3,.57*exp(-z*z*.09));
   C*=.65-.51*shadow;
  }
  C+=pow(max(0.,dot(R,normalize(vec3(-.6,.46,-.64)))),17.)*vec3(.42,.68,.90);
  if(n.y>.96)C+=.072*reflected(R,W);
 }else if(f<1.5){
  C*=1.11+.055*sin(tick*7.+W.x*.05+W.y);
 }else if(f<2.5){
  vec2 uv=st;vec2 id=floor(W.xz*.36+.4)+floor(W.y/3.6);
  float k=hash(id);
  float band=smoothstep(.06,.1,uv.y)*(1.-smoothstep(.86,.93,uv.y));
  vec3 ref=reflected(R,W);float x=dir.x*.16+uv.x;
  float blinds=.6+.4*smoothstep(.25,.63,fract((uv.y-dir.y*.13)*18.));
  vec3 shade=mix(vec3(.027,.064,.139),tint.rgb*.48,k)*(.48+.42*uv.y);
  if(k>.71)shade+=mix(vec3(.26,.45,.71),vec3(1.,.51,.24),step(.936,k))*band*blinds*(.42+.45*k);
  float bar=step(.92,fract(x*1.3+uv.y*.04));
  shade+=vec3(.32,.47,.6)*step(.93,fract(uv.y*.96+dir.y*.18+.27))*step(.22,k);
  shade*=1.-bar*.44;
  C=shade*.74+ref*(.51+.34*rim)+local*.052;
  C+=local*.27*pow(abs(uv.x*2.-1.),9.)+aqua*.27*pow(1.-uv.y,9.);
  if(size.w>.165||scan>0.){
   vec2 uv2=uv*5.;vec2 i=floor(uv2);float near1=9.,near2=9.;
   for(int X=-1;X<=1;X++)for(int Y=-1;Y<=1;Y++){
    vec2 p=i+vec2(float(X),float(Y));
    float dist=length(p+vec2(hash(p+k),hash(p+7.7))-uv2);
    if(dist<near1){near2=near1;near1=dist;}else near2=min(near2,dist);
   }
   C+=(vec3(.32,.94,1.)*(1.-smoothstep(.0,.073,near2-near1)))*clamp((size.w-.16)*10.+scan*.16,0.,1.);
  }
  C+=mix(vec3(.01,.035,.105),rose*.23,sun)*max(0.,R.y);
 }else if(f<3.5){
  vec2 ex=vec2(abs(n.z)>.5?size.x:size.z,size.y);
  vec2 uv=st*ex;
  float h=hash(floor(W.xz-vec2(P.x,P.z)*size.xz+.5));
  vec2 cell=uv*vec2(.90,.51);
  float l=texture2D(gridTex,vec2(cell.x/51.,cell.y/64.)+h).r;
  float band=step(.947,fract(cell.y*.25));
  float gutter=step(.936,fract(cell.x*.2));
  vec3 lamps=mix(vec3(.38,.69,1.),vec3(.99,.56,.28),step(.76,h));
  C=C*(.32+.55*st.y)*(.53+.47*abs(n.z))+lamps*l*(.6+.73*h)*(1.-gutter*.93);
  C+=band*tint.rgb*.6+gutter*.019;
  if(abs(n.y)>.5)C=tint.rgb*.52;
 }else if(f<4.5){
  float a=pow(.5+.5*sin(R.x*11.+R.z*9.+R.y*21.),5.);
  float split=smoothstep(.42,.445,fract(P.x*.78+P.y*.71+R.y*.45));
  float facet=.18+.41*split+.31*abs(R.y);
  C=mix(vec3(.043,.146,.31),mix(aqua,rose,step(.18,R.x)),facet);
  C+=pow(max(0.,1.-abs(.43-fract(P.x*.78+P.y*.71+R.y*.45))*8.),6.)*vec3(.58,.84,1.);
  
  C+=a*vec3(.87,.95,.98)+rim*.52+reflected(R,W)*.42;
 }else if(f<5.5){
  vec2 p=W.xz;
  float noiseW=noise(p*vec2(3.,18.)+tick*.46);
  vec3 refl=reflected(R+vec3(noiseW*.05,0.,.01),W);
  C=vec3(.014,.027,.074)+refl*(.45+rim*.22);
  C+=mix(rose,aqua,smoothstep(-9.,8.,p.x))*(.10+.32*noiseW)*pow(.5+.5*cos(.43*p.x+.7*noiseW),6.);
  float roadline=1.-step(.10,abs(abs(p.x)-6.));
  C+=vec3(.52,.42,.16)*roadline;
  if(abs(p.x)<.12&&mod(p.y,6.)<3.)C+=.41;
  if(mod(p.x,4.)<.042||mod(p.y,4.)<.042)C*=.5;
 }else{
  if(f<6.5)C=texture2D(redAd,st).rgb;
  else if(f<7.5)C=texture2D(cyanAd,st).rgb;
  else if(f<8.5)C=texture2D(port,st).rgb;
  else C=texture2D(strip,st).rgb;
  if(abs(f-8.)>.1)C*=1.13+.07*sin(st.y*700.+tick*6.);
 }
 if(scan>.0&&size.w>0.){
  vec3 load=mix(aqua,vec3(1.,.19,.055),clamp(size.w-.4,0.,1.));
  float edge=pow(max(abs(st.x-.5),abs(st.y-.5))*2.,8.);
  C=mix(C,load*(.28+edge*.7)+.13*step(.96,fract(W.y*3.+tick)),size.w<.4?.48:.79);
  if(size.w<.4&&fract((gl_FragCoord.x+gl_FragCoord.y)*.25)>.48)discard;
 }
 float dl=length(W-flare.xyz);
 C+=vec3(1.,.56,.25)*flare.w/(1.+dl*dl*.037);
 C+=aqua*max(0.,1.-abs(length(W-pulse.xyz)-pulse.w))*step(.01,pulse.w);
 float fog=1.-exp(-max(0.,d-63.)*.009);
 if(f>3.&&f<4.)fog=1.-exp(-max(0.,d-26.)*.0112);
 C=mix(C,haze(dir),fog);
 gl_FragColor=vec4(C,1.);
}`;
const skyFrag=atmosphere+`
varying vec3 look;
void main(){
 vec3 d=normalize(look);
 vec2 uv=d.xy*3.+d.z;
 float clouds=.57*noise(uv*vec2(3.,6.)+tick*.009)+.27*noise(uv*vec2(7.,14.))+.16*noise(uv*vec2(21.,38.));
 vec3 c=haze(d)+(.5-clouds)*vec3(.28,.19,.36);
 vec3 solar=normalize(vec3(.304,.12,-1.));float sd=length(d-solar);
 c+=vec3(1.,.29,.38)*.39*exp(-sd*4.7);
 if(sd<.091){
  vec3 disk=mix(vec3(1.,.15,.37),vec3(1.,.9,.70),smoothstep(.026,.20,d.y));
  if(d.y>.113||fract(d.y*93.)>.18)c=disk;
 }
 c+=step(.9984,hash(floor(d.xy*880.)))*.45;
 gl_FragColor=vec4(c,1.);
}`;
const screenVert=`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const downFrag=`varying vec2 p;uniform sampler2D pic;uniform vec2 dx;uniform float threshold;
vec3 readAt(vec2 a){
 vec3 c=texture2D(pic,a).rgb;
 return c*mix(1.,smoothstep(.57,.98,max(c.r,max(c.g,c.b))),threshold);
}
void main(){
 vec2 a=vec2(dx.x,-dx.y);
 gl_FragColor=vec4((readAt(p-dx)+readAt(p+dx)+readAt(p-a)+readAt(p+a)+4.*readAt(p))*.125,1.);
}`;
const finishFrag=`varying vec2 p;uniform sampler2D pic,b1,b2,b3;uniform float hit;
void main(){
 vec2 c=p-.5;float fall=dot(c,c);
 vec2 a=c*fall*(.0035+hit*.035);
 vec3 base=vec3(texture2D(pic,p+a).r,texture2D(pic,p).g,texture2D(pic,p-a).b);
 vec3 glow=texture2D(b1,p).rgb*.21+texture2D(b2,p).rgb*.38+texture2D(b3,p).rgb*.61;
 vec3 col=base+glow*(1.-base*.63);
 col=pow(max(vec3(0.),(col-.027)*1.042),vec3(1.035));
 col=mix(vec3(dot(col,vec3(.24,.58,.18))),col,1.13);
 col*=1.-.80*fall;
 col+=vec3(.8,.35,.22)*hit*(fall+.06);
 gl_FragColor=vec4(col,1.);
}`;
class Batch{
 constructor(g,limit,mat,scene){
  const geo=g.clone();
  this.rgb=new T.InstancedBufferAttribute(new Float32Array(limit*4),4);
  this.size=new T.InstancedBufferAttribute(new Float32Array(limit*4),4);
  geo.setAttribute('tone',this.rgb);geo.setAttribute('dims',this.size);
  this.mesh=new T.InstancedMesh(geo,mat,limit);this.mesh.frustumCulled=false;
  this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);this.mesh.count=0;scene.add(this.mesh)
 }
 put(m,c,state=0,override){
  const j=this.mesh.count++;
  if(j>=this.rgb.count){this.mesh.count--;return}
  this.mesh.setMatrixAt(j,m);
  const [col,f=0]=override||palette[c],s=m.elements;
  this.rgb.setXYZW(j,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,f);
  this.size.setXYZW(j,Math.hypot(s[0],s[1],s[2]),Math.hypot(s[4],s[5],s[6]),Math.hypot(s[8],s[9],s[10]),this.fixed?-1:state)
 }
 update(){
  this.mesh.visible=this.mesh.count!==0;
  if(this.mesh.visible)for(const a of [this.mesh.instanceMatrix,this.rgb,this.size]){
   a.clearUpdateRanges();a.addUpdateRange(0,this.mesh.count*a.itemSize);a.needsUpdate=true
  }
 }
}
const matA=new T.Matrix4(),matB=new T.Matrix4(),q0=new T.Quaternion(),ones=v(1,1,1),tmpVec=v(),tmpQ=new T.Quaternion();
const modelKeys=Object.keys(models);
const shardTypes=cells(2.8,3.36,26,seed(455));
shardTypes.forEach((cell,k)=>shapes['chip'+k]=cell.shape);
function startWorld(){
 const canvas=document.getElementById('city');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:modeQuery==='capture',powerPreference:'high-performance'});
 if(!gl){document.body.textContent='WebGL 2 is required. Enable hardware acceleration to play.';throw Error('WebGL 2 required')}
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.18,560);
 const metal=new T.ShaderMaterial({vertexShader:instVert,fragmentShader:instFrag,uniforms:lightSettings,side:modeQuery==='capture'?T.DoubleSide:T.FrontSide});
 const sky=new T.Mesh(new T.SphereGeometry(460,32,24),new T.ShaderMaterial({uniforms:lightSettings,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 look;void main(){look=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:skyFrag}));
 sky.renderOrder=modeQuery==='capture'?-50:7;scene.add(sky);
 const panels=metal.clone();panels.uniforms=lightSettings;panels.side=T.DoubleSide;
 const pools={},fixed={};
 for(let [name,geo] of Object.entries(shapes)){
  if(name.startsWith('splinter'))continue;
  pools[name]=new Batch(geo,name==='box'?9200:name.startsWith('chip')?165:1050,name==='tile'?panels:metal,scene);
  if(!name.startsWith('chip'))fixed[name]=new Batch(geo,name==='box'?7500:760,name==='tile'?panels:metal,scene)
 }
 for(let key in fixed)fixed[key].fixed=true;
 const glowMat=new T.SpriteMaterial({map:texes.glow,color:0xffffff,depthWrite:false,transparent:true,blending:T.AdditiveBlending});
 const lamps=[];
 function lamp(x,y,z,w,h,c,alpha=.5){
  const s=new T.Sprite(glowMat.clone());s.material.color.setHex(c,T.LinearSRGBColorSpace);s.material.opacity=alpha;
  s.position.set(x,y,z);s.scale.set(w,h,1);scene.add(s);lamps.push(s);return s
 }
 const r=seed(77);
 function block(x,y,z,w,h,d,c,kind=0){
  matA.makeScale(w,h,d);matA.setPosition(x,y,z);
  fixed.box.put(matA,null,0,[c,kind])
 }
 function place(id,x,y,z,yaw=0){
  for(let p of models[modelKeys[id]]){
   matA.makeRotationY(yaw);matA.setPosition(x,y,z);
   matA.multiply(matB.makeTranslation(...p.p));
   for(let b of p.parts)fixed[b.shape].put(matB.multiplyMatrices(matA,b.m),b.c)
  }
 }
 block(0,-.14,0,420,.25,420,0x13203e,5);
 const ink=[0x152553,0x132649,0x211a48,0x19264c,0x202954],neons=[0x01e8ff,0xff1070,0x5372ff,0xff3061,0x508dff,0xb752ff];
 for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++){
  if((Math.abs(i)<3&&Math.abs(j)<=3)||(Math.abs(i)<2&&j>=2&&j<6))continue;
  if(r()<.2)continue;
  let x=i*17+r()*6-3,z=j*17+r()*6-3;
  const dist=Math.hypot(x,z),w=8+r()*8,d=8+r()*7;
  let h=dist<75?9+r()*30:23+r()**1.45*87;
  if(z<0&&Math.abs(x)<90){h*=.54;if(Math.abs(x)<55)h*=.81}
  if(z>0&&z<90&&Math.abs(x)<33)h*=.38;
  const c=neons[Math.floor(r()*neons.length)],b=ink[Math.floor(r()*ink.length)];
  block(x,h/2,z,w,h,d,b,3);
  const sign=r();
  if(sign<.25){
   matA.makeScale(w*.41,Math.min(23,h*.8),1);matA.setPosition(x-w*.22,h*.61,z+d*.51);
   fixed.tile.put(matA,'pier')
  }
  if(sign>.3){
   block(x,h+.1,z,w+.1,.32,d+.1,c,1);
   if(r()>.5)block(x,h-1,z,w+.14,.17,d+.14,c,1);
   const t=r()*.22*h;
   block(x,h+t*.5,z,w*.65,t,d*.68,b,3);
   if(r()>.55){
    block(x,h+t+3,z,.28,9,.28,b);
    block(x,h+t+7.7,z,.55,.67,.55,0xff273d,1)
   }
  }
  let len=h*(.24+.7*r());
  block(x+w*.49,h-len*.5,z+d*.51,.36,len,.37,c,1);
  if(dist<121){
   for(let q=0;q<4;q++)block(x+w*.32,h-2-q*1.17,z+d*.51,w*.28,.32,.23,c,1);
   if(sign>.46)lamp(x,h+.6,z+d*.52,w*2.4,w*1.56,c,.45)
  }
 }
 for(let [x,z,h,c] of [[-56,-66,67,0x10eeff],[48,-88,70,0xff2583],[-18,-121,64,0x9578ff],[65,4,84,0x368aff]]){
  for(let j=0;j<5;j++){
   let a=h*(1-j*.092),w=5.3+j*2.65;
   block(x,a*.5,z,w,a,w,0x19244d,3);
   block(x,a,z,w+.1,.32,w+.1,c,1);
   for(let s of sides)block(x+s*w*.47,a-3,z+w*.509,.22,5.7,.29,c,1)
  }
  block(x,h+5,z,.39,14,.39,0x4e6985);
  block(x,h+12,z,.64,1,.64,0xff2244,1);
  for(let j=0;j<2;j++){
   matA.makeRotationX(pi/2);matA.scale(v(8+j*3,8+j*3,2));matA.setPosition(x,h+3+j*1.4,z);
   fixed.ring.put(matA,null,0,[c,1])
  }
  lamp(x,h+5,z,19,17,c,.7)
 }
 for(let i=-6;i<=6;i++){place(5,i*12,0,-16);if(Math.abs(i)>2)place(5,i*12,0,-38)}
 for(let s of sides){
  for(let j=-2;j<=3;j++){
   place(9,s*10,0,j*10,s>0?-1.57:1.57);place(11,s*8,0,j*10-4);
   lamp(s*7,3.65,j*10,7,8,0xf7186a);
   block(7.7*s,.11,j*10,.11,.18,9.8,0x19f5ff,1)
  }
  for(let j=-3;j<=3;j++)block(s*4.07,.012,14+j*.54,2.45,.015,.23,0xadbaba);
  place(10,31*s,0,-1);
 }
 for(let s of sides)for(let i=0;i<2;i++)block(20.4+(i?2.64*s:0),.037,9.6+(i?0:2.64*s),i?.17:5.36,.062,i?5.36:.17,0xffa723,1);
 block(20.4,.015,9.6,5.12,.032,5.12,0x553328);
 for(let k of Object.values(fixed))k.update();
 const rainG=new T.BufferGeometry(),drops=[];
 for(let i=0;i<3000;i++){
  const x=r()*120-60,y=r()*90,z=r()*120-60;drops.push(x,y,z,x,y,z)
 }
 rainG.setAttribute('position',new T.Float32BufferAttribute(drops,3));
 const rain=new T.LineSegments(rainG,new T.ShaderMaterial({uniforms:lightSettings,vertexShader:`
 varying float a;uniform float tick;
 void main(){vec3 p=position;p.y=mod(p.y-tick*22.,90.)-45.;p.x=mod(p.x+tick*1.4,120.)-60.;
 if(gl_VertexID%2==1){p.y-=.61;p.x+=.051;}
 a=.25*smoothstep(0.,5.,length(p))*(1.-smoothstep(26.,58.,length(p)));
 gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,
 fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.41,.71,1.,a);}`,
 transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 rain.frustumCulled=false;scene.add(rain);
 const results=[1,2,4,8,16,32].map((k,j)=>new T.WebGLRenderTarget(2,2,{depthBuffer:!j,samples:j?0:2}));
 const postScene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const filter=new T.ShaderMaterial({uniforms:{pic:u(null),dx:u(new T.Vector2()),threshold:u(1)},vertexShader:screenVert,fragmentShader:downFrag});
 const finish=new T.ShaderMaterial({uniforms:{pic:u(results[0].texture),b1:u(results[2].texture),b2:u(results[3].texture),b3:u(results[5].texture),hit:u(0)},vertexShader:screenVert,fragmentShader:finishFrag});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),filter);quad.frustumCulled=false;postScene.add(quad);
 function resize(scale=1){
  let w=Math.floor(innerWidth*scale),h=Math.floor(innerHeight*scale);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  results.forEach((rt,i)=>rt.setSize(Math.max(1,w>>i),Math.max(1,h>>i)))
 }
 resize();
 function draw(sim){
  for(let p of Object.values(pools))p.mesh.count=0;
  sim.paint(pools);
  for(let p of Object.values(pools))p.update();
  lightSettings.sun.value=sim.dusk?1:0;lightSettings.scan.value=sim.scan?1:0;
  lightSettings.tick.value=sim.time;
  lightSettings.flare.value.set(...sim.flash,sim.flare);
  lightSettings.pulse.value.set(...sim.wave,sim.radius);
  rain.visible=!sim.dusk;sky.position.copy(camera.position);
  renderer.setRenderTarget(results[0]);renderer.render(scene,camera);
  quad.material=filter;
  for(let i=1;i<results.length;i++){
   let a=results[i-1],p=filter.uniforms;
   p.pic.value=a.texture;p.dx.value.set(1.18/a.width,1.18/a.height);p.threshold.value=+(i===1);
   renderer.setRenderTarget(results[i]);renderer.render(postScene,lens)
  }
  finish.uniforms.hit.value=sim.kick;
  quad.material=finish;renderer.setRenderTarget(null);renderer.render(postScene,lens)
 }
 return {renderer,camera,draw,resize,canvas,lamp,scene,pools}
}
