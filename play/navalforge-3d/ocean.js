'use strict';
const T=THREE, V=T.Vector3, TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t;
const spectrum=[[.6,.8,36,.55,0],[-.8,.6,18,.265,1.3],[.96,-.28,9,.125,2.5],[.28,.96,4.5,.06,4.1]];
const settings={height:1.25,steep:.72,density:1025,drag:1};
const bands=spectrum.map(([x,z,l,w,p])=>[x,z,TAU/l,w,p,Math.sqrt(9.8*TAU/l)]);
function sample(X,Z,t){
 let x=X,z=Z,H,xx,xz,zz,hx,hz,vy;
 for(let n=0;n<6;n++){
   let u=x-X,v=z-Z; H=xz=hx=hz=vy=0; xx=zz=1;
   for(let j=0;j<4;j++){
     const f=bands[j],dx=f[0],dz=f[1],k=f[2],a=f[3]*settings.height,b=f[3]*Math.min(2.12,settings.height*settings.steep);
     const p=k*(dx*x+dz*z)-t*f[5]+f[4],c=Math.cos(p),s=Math.sin(p),g=-b*s*k;
     u+=dx*b*c; v+=dz*b*c; H+=a*s; xx+=dx*dx*g; zz+=dz*dz*g; xz+=dx*dz*g; hx+=a*c*k*dx; hz+=a*c*k*dz; vy-=a*c*f[5];
   }
   if(u*u+v*v<1e-10) break;
   let det=xx*zz-xz*xz;x-=(zz*u-xz*v)/det; z-=(xx*v-xz*u)/det;
 }
 return {h:H,n:new V(hz*xz-zz*hx,xx*zz-xz*xz,hx*xz-xx*hz).normalize(),vy};
}
let seed=125;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function noiseMap(){
 const length=256,raw=new Uint8Array(length*length*4);
 for(let i=0;i<raw.length;i++)raw[i]=rnd()*256;
 const a=new T.DataTexture(raw,length,length,T.RGBAFormat);
 a.wrapS=a.wrapT=T.RepeatWrapping;a.magFilter=T.LinearFilter;a.minFilter=T.LinearMipmapLinearFilter;a.generateMipmaps=true;a.needsUpdate=true;return a;
}
const env={tm:{value:0},amp:{value:1.25},steep:{value:.72},weather:{value:0},sunDir:{value:new V()},grain:{value:noiseMap()},keel:{value:new T.Vector4()},axis:{value:new T.Vector2()},beacon:{value:new T.Vector2()},others:{value:Array.from({length:13},()=>new T.Vector4())}};
const shaderBasis=`
uniform float tm,amp,steep,weather;
uniform vec3 sunDir;
uniform sampler2D grain;
varying vec3 wp;
float noise(vec2 p){return texture2D(grain,p/256.).r;}
float fb(vec2 p){return noise(p)*.54+noise(p*2.11)*.26+noise(p*4.26)*.14+noise(p*8.63)*.06;}
vec3 horizon(vec3 d){
 float glow=pow(max(dot(d,sunDir),0.),7.);
 return mix(vec3(.65,.86,.94)+glow*vec3(.37,.16,.11),vec3(.84,.45,.42)+glow*vec3(.52,.3,.02),weather);
}
`;
const skyVertex=`varying vec3 wp; void main(){wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const skyFragment=shaderBasis+`
void main(){
 vec3 d=normalize(wp);
 float y=max(d.y,0.),glow=max(0.,dot(d,sunDir));
 vec3 col=mix(horizon(d),mix(vec3(.045,.4,.74),vec3(.146,.126,.29),weather),1.-exp(-y*5.9));
 if(y>.002){
   vec2 uv=d.xz*vec2(3.2,4.5)/(y+.035)+vec2(.1*tm,16.);
   float a=fb(uv),b=fb(uv*.37+9.);
   float storm=weather*.16;
   float cloud=smoothstep(.51,.645,a*.68+b*.42+storm)*smoothstep(.002,.072,y);
   vec3 shadow=mix(vec3(.61,.78,.89),vec3(.23,.22,.36),weather);
   vec3 c=mix(mix(vec3(1.,1.,.98),vec3(1.,.54,.32),weather),shadow,smoothstep(.52,.78,a+storm*.8));
   col=mix(col,c,cloud*.93);
 }
 col+=vec3(1.,.65,.36)*(pow(glow,70.)*.32+pow(glow,800.)*.65+smoothstep(.99944,.99964,glow)*1.9);
 gl_FragColor=vec4(col,1.);
}`;
const waveVertex=shaderBasis+`
varying vec3 wn; varying float comp;
#ifdef RIBBON
varying vec2 strand;
#endif
void band(vec2 d,float l,float weight,float phase,vec2 q,inout vec3 p,inout vec3 dx,inout vec3 dz){
 float k=6.28318530718/l,theta=k*dot(q,d)-sqrt(9.8*k)*tm+phase;
 float a=amp*weight,b=min(amp*steep,2.12)*weight,c=cos(theta),s=sin(theta);
 p+=vec3(d.x*b*c,a*s,d.y*b*c);
 vec3 g=vec3(-d.x*b*s,a*c,-d.y*b*s);
 dx+=g*k*d.x;dz+=g*k*d.y;
}
void main(){
 vec2 q=(modelMatrix*vec4(position,1.)).xz;
 vec3 p=vec3(q.x,0.,q.y),dx=vec3(1.,0.,0.),dz=vec3(0.,0.,1.);
 band(vec2(.6,.8),36.,.55,0.,q,p,dx,dz);
 band(vec2(-.8,.6),18.,.265,1.3,q,p,dx,dz);
 band(vec2(.96,-.28),9.,.125,2.5,q,p,dx,dz);
 band(vec2(.28,.96),4.5,.06,4.1,q,p,dx,dz);
 wn=normalize(cross(dz,dx));comp=1.-(dx.x*dz.z-dx.z*dz.x);
 #ifdef RIBBON
 strand=uv;p.y+=.115;
 #endif
 wp=p;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const waterFragment=shaderBasis+`
varying vec3 wn;varying float comp;
uniform vec4 keel;
uniform vec2 axis,beacon;
uniform vec4 others[13];
void main(){
 vec3 ray=cameraPosition-wp;
 float dist=length(ray);
 vec3 v=ray/dist;
 vec2 q=wp.xz;float t=tm;
 vec3 a=texture2D(grain,(q*vec2(1.,2.)+t*vec2(.7,-.59))/256.).rgb;
 vec3 b=texture2D(grain,(q*vec2(3.,5.)-t*vec2(.9,1.34)+a.xy*.7)/256.).rgb;
 vec3 c=texture2D(grain,(q*9.7+t*1.71+b.xy*1.18)/256.).rgb;
 vec2 chord=(a.xy-.5)*.088+(b.yz-.5)*.076+(c.yz-.5)*.068;
 vec3 n=normalize(wn+vec3(chord.x,0.,chord.y)*(1.-smoothstep(43.,165.,dist)));
 vec3 r=reflect(-v,n);
 float up=max(0.,dot(v,n)),f=.065+.935*pow(1.-up,4.);
 float spec=max(0.,dot(r,sunDir));
 vec3 sky=mix(horizon(r),mix(vec3(.15,.53,.92),vec3(.24,.22,.42),weather),smoothstep(.0,.58,r.y));
 float shoal=.5+.5*sin(q.x*.062+sin(q.y*.16))*cos(q.y*.082);
 float crest=smoothstep(-.05,.46,comp);
 float shore=length(q-beacon);
 float light=.19+.34*shoal+.42*crest+.26*(1.-smoothstep(9.,34.,shore));
 vec3 deep=mix(vec3(.007,.105,.23),vec3(.045,.054,.145),weather);
 vec3 turquoise=mix(vec3(.0,.71,.68),vec3(.09,.295,.36),weather);
 vec3 col=mix(deep,turquoise,light*(.53+.44*smoothstep(-.36,.66,dot(sunDir,n))));
 col+=vec3(.018,.1,.134)*smoothstep(.01,.43,n.x);
 col=mix(col,sky,f*.84);
 col+=vec3(.1,.36,.36)*crest*pow(1.-up,2.);
 vec2 rel=wp.xz-keel.xy;
 vec2 ship=vec2(dot(rel,axis)/keel.z,dot(rel,vec2(-axis.y,axis.x))/keel.w);
 float shadow=1.-smoothstep(.18,.66,length(ship*vec2(.73,1.)));
 float foamline=1.-smoothstep(.025,.155,abs(length(ship*vec2(.87,1.17))-.51));
 float dock=1.-smoothstep(7.,9.,shore);
 for(int i=0;i<13;i++){
    vec4 z=others[i];vec2 p=wp.xz-z.xy;
    float d=dot(p,p)/(z.z*z.z);
    shadow=max(shadow,(1.-smoothstep(.28,1.18,d))*z.w);
 }
 col*=1.-.54*max(shadow,dock);
 float speckle=a.b*.27+b.r*.4+c.x*.33;
 float foam=smoothstep(.235,.419,comp+.49*(speckle-.5));
 foam=max(foam,smoothstep(.27,.73,speckle)*max(foamline,1.-smoothstep(.3,1.9,abs(shore-8.2))));
 col=mix(col,mix(vec3(.79,.99,.98),vec3(.87,.76,.78),weather),foam);
 vec3 sun=mix(vec3(1.,.94,.83),vec3(1.,.49,.18),weather);
 col+=sun*(pow(spec,76.)*.23+pow(spec,680.)*1.75+pow(spec,2600.)*3.);
 col+=sun*pow(clamp(dot(reflect(-normalize(vec3(.43,.81,-.38)),n),v),0.,1.),500.)*.64*(1.-weather);
 col=mix(col,horizon(-v),1.-exp(-max(0.,dist-50.)*.0048));
 gl_FragColor=vec4(col,1.);
}`;
const foamFragment=shaderBasis+`
varying vec2 strand;uniform float strength;
void main(){
 float x=abs(strand.x*2.-1.),y=strand.y;
 vec2 q=wp.xz;
 float a=fb(q*1.5+tm*.9),b=noise(q*6.2+a*5.-tm*2.);
 float d=abs(x-.64+(a-.5)*.44);
 float bank=1.-smoothstep(.02,.24,d);
 float wash=(1.-smoothstep(.1,.74,x))*.81;
 float breakup=smoothstep(.2,.68,b*.5+a*.5);
 float alpha=(.56+.82*breakup)*max(bank,wash)*smoothstep(.0,.24,y*4.)*(1.-smoothstep(.2,1.,y));
 gl_FragColor=vec4(mix(vec3(.15,.74,.81),vec3(.92,1.,1.),bank*.61+breakup*.38),alpha*strength);
}`;
function createOcean(scene){
 const sky=new T.Mesh(new T.SphereGeometry(650,48,24),new T.ShaderMaterial({side:T.BackSide,uniforms:env,depthWrite:false,vertexShader:skyVertex,fragmentShader:skyFragment}));
 sky.renderOrder=-10;scene.add(sky);
 let g=new T.PlaneGeometry(2,2,320,320);g.rotateX(-Math.PI/2);
 let p=g.attributes.position;
 function spread(x){return 69*x+510*x**11}
 for(let i=0;i<p.count;i++){p.setX(i,spread(p.getX(i)));p.setZ(i,spread(p.getZ(i)))}
 const sea=new T.Mesh(g,new T.ShaderMaterial({uniforms:env,vertexShader:waveVertex,fragmentShader:waterFragment,side:T.DoubleSide}));
 sea.frustumCulled=false;scene.add(sea);
 return {sea,sky};
}
function ribbon(scene){
 const count=82,width=17,g=new T.PlaneGeometry(1,1,width-1,count-1),p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setY(i,Math.floor(i/width)/(count-1));
 const power={value:0};
 const mesh=new T.Mesh(g,new T.ShaderMaterial({defines:{RIBBON:1},uniforms:{...env,strength:power},transparent:true,vertexShader:waveVertex,fragmentShader:foamFragment,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}));
 mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);
 return {mesh,update(body){
   const history=body.path;
   power.value=clamp(Math.abs(body.speed)*.25)*clamp(1+body.y*.18);
   if(!history.length||Math.hypot(history[0].x-body.x,history[0].z-body.z)>.55){
     history.unshift({x:body.x,z:body.z,dx:Math.cos(body.yaw),dz:-Math.sin(body.yaw)});if(history.length>count)history.pop();
   }
   for(let i=0;i<count;i++){
     let h=history[Math.min(i,history.length-1)],k=i/(count-1);
     let half=body.w*(.33+.61*clamp(k*3.7))+k*7.4;
     for(let j=0;j<width;j++){
       let lateral=(j/(width-1)*2-1)*half;
       let axial=body.l*(-.43+.62*clamp(k*2.1));
       p.setXYZ(i*width+j,h.x+h.dx*lateral-h.dz*axial,0,h.z+h.dz*lateral+h.dx*axial);
     }
   }
   p.needsUpdate=true;
 }};
}
