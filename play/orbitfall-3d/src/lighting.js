'use strict';
Orbit.hullShader=function(){
 const uniforms={
   sunDir:{value:new THREE.Vector3(-.81,.71,.35).normalize()},
   shadeMap:{value:null},shadeVP:{value:new THREE.Matrix4()},
   eclipse:{value:0},clock:{value:0},
   bursts:{value:Array.from({length:4},()=>new THREE.Vector4())},
   hues:{value:Array.from({length:4},()=>new THREE.Vector3())}
 };
 return new THREE.ShaderMaterial({uniforms,vertexShader:`
   attribute vec3 tone;
   attribute vec4 surface;
   varying vec3 wp,wn,tint;
   varying vec4 props;
   varying vec2 tex;
   void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     wp=p.xyz;wn=mat3(modelMatrix)*normal;
     tint=tone;props=surface;tex=uv;
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   varying vec3 wp,wn,tint;
   varying vec4 props;
   varying vec2 tex;
   uniform float eclipse,clock;
   uniform vec3 sunDir,hues[4];
   uniform vec4 bursts[4];
   uniform sampler2D shadeMap;
   uniform mat4 shadeVP;
   float shadow(vec3 p){
     vec3 proj=(shadeVP*vec4(p,1.)).xyz*.5+.5;
     if(max(abs(proj.x-.5),abs(proj.y-.5))>.499)return 1.;
     float z=proj.z-.00044;
     float v=0.;
     v+=step(z,texture2D(shadeMap,proj.xy+vec2(-.00031,-.00014)).r);
     v+=step(z,texture2D(shadeMap,proj.xy+vec2(.00031,.00014)).r);
     v+=step(z,texture2D(shadeMap,proj.xy+vec2(.00014,-.00031)).r);
     v+=step(z,texture2D(shadeMap,proj.xy+vec2(-.00014,.00031)).r);
     return v*.25;
   }
   void main(){
     vec3 n=normalize(wn),v=normalize(cameraPosition-wp);
     float nv=max(0.,dot(v,n)),edge=pow(1.-nv,3.);
     vec3 ref=reflect(-v,n);
     float metal=props.x,rough=props.y;
     float nl=max(dot(n,sunDir),0.);
     float vis=nl>0.?shadow(wp+n*.033):0.;
     float day=1.-.96*eclipse;
     vec3 base=tint;
     float line=0.;
     if(props.w>.5){
       vec2 f=tex*vec2(8.,7.);
       vec2 strip=abs(fract(f)-.5);
       vec2 lines=smoothstep(vec2(.445)-fwidth(f)*.4,vec2(.48)+fwidth(f)*.4,strip);
       line=max(lines.x,lines.y);
       base=mix(base,vec3(.48,.66,.89),line*.097);
       base*=vec3(.67+.32*sin(wp.x*.39+wp.y*.3),.94,1.13);
     }
     vec3 lamp=vec3(1.,.858,.698)*2.06*day;
     vec3 bounce=vec3(.094,.161,.294)*(.82-.39*n.y+.25*n.z)*(.4+.6*day);
     vec3 rimDir=normalize(vec3(.64,.13,-.81));
     vec3 rim=vec3(.24,.46,.85)*pow(max(dot(n,rimDir),0.),1.9);
     if(props.z==0.&&props.w<.5&&rough<.65){
       vec2 seams=abs(fract(tex*vec2(3.,2.))-.5);
       float cut=max(seams.x,seams.y);
       base*=1.-.29*smoothstep(.481,.4995,cut);
       base*=.95+.05*cos(floor(tex.y*7.)*1.34);
     }
     vec3 lit=base*(bounce+rim+lamp*nl*vis);
     float fres=.04+.96*edge;
     vec3 f0=mix(vec3(.054),base,metal*.65);
     float shine=pow(max(0.,dot(ref,sunDir)),max(6.,7./(rough*rough)));
     lit+=f0*lamp*vis*shine*(1.+1./rough);
     vec3 env=vec3(.15,.35,.72)*(.06+.67*(1.-smoothstep(-.49,.24,ref.y)));
     env+=vec3(.42,.69,1.)*exp(-abs(ref.y+.17)*18.);
     lit+=env*(f0*.32+fres*.53)*(.59+.41*day);
     lit+=vec3(.33,.61,1.)*edge*.21;
     if(props.w>.5)lit+=vec3(.012,.021,.097)*(1.+.52*cos(wp.x*.29+wp.y*.49))*(.43+.57*day);
     if(props.z>0.){
        float pulse=base.r>.85&&base.g<.12?.28+.72*pow(max(0.,cos(clock*7.1)),4.):1.;
        lit+=base*props.z*vec3(.85,1.29,1.6)*pulse;
     }
     if(eclipse>.5){
       float a=atan(wp.y-0.,wp.x)+clock*.22;
       lit+=base*vec3(.1,.65,1.15)*exp(-abs(length(wp.xy)-14.)*.37)*(.21+.65*pow(max(0.,cos(a*6.)),7.));
       lit+=vec3(.16,.45,1.)*pow(max(0.,dot(n,normalize(vec3(-.83,.42,-.59)))),2.)*.24;
       lit+=base*vec3(.77,.13,.021)*pow(max(0.,sin(clock*5.+wp.x*.21)),22.);
     }
     for(int i=0;i<4;i++){
       if(bursts[i].w<=0.)continue;
       vec3 ray=bursts[i].xyz-wp;
       float power=bursts[i].w/(1.+dot(ray,ray)*.16);
       lit+=hues[i]*power*(base+.12)*(.14+max(0.,dot(n,normalize(ray))));
     }
     lit=max(vec3(0.),lit);
     vec3 mapped=(lit*(1.88*lit+.072))/(lit*(1.81*lit+.68)+.24);
     gl_FragColor=vec4(pow(clamp(mapped,0.,1.),vec3(.4545)),1.);
   }`});
};
