'use strict';
(()=>{
const {V,clamp,box,cyl,rod,plate,ball,group,batch,glow}=S,T=THREE;
const islands=[
 [0,0,364,1360,5],[ -622,-247,511,1069,411],[-913,-1404,434,605,234],[-761,1028,355,517,175],
 [1880,-800,533,948,267],[1982,1589,562,723,168],[1414,-2386,881,503,236],
 [-2056,931,488,1021,391],[-2010,-1172,478,887,356],[-1450,-1676,350,381,12],
 [-3360,-2482,828,1264,545],[-2923,731,713,892,228],[1071,3155,745,723,321],
 [3492,481,760,1243,375],[272,-3347,443,512,216],[-837,3594,403,591,142],
 [-795,2632,178,225,89],[516,-1788,119,217,44],[2017,321,144,286,66],
 [-1174,245,124,184,48],[518,1915,134,222,51],[-1991,2431,366,654,177]
];
function radius(a,i){
 return 1+(Math.sin(a*5+i)+.66*Math.sin(a*7+3*i)+.43*Math.sin(a*15-i)+.21*Math.sin(a*27+i))*(i===0?.034:.067)
}
function height(r,a,i,h){
 if(r>1)return 0;
 if(i===0||i===9)return Math.min(1,(1-r)*13)*h;
 let ridge=.78+.17*Math.sin(a*5+i+r*4)+.12*Math.cos(a*9-3*r)+.065*Math.sin(a*19+2*i)+.032*Math.sin(a*31+i+r*12);
 let base=Math.pow(clamp(1-r,0,1),.8);
 return (base*.53+(.25+.55*base)*clamp((.968-r)*9,0,1)*ridge)*h;
}
function ground(x,z){
 if(Math.abs(x-1020)<(z>282?28:34)&&Math.abs(z-150)<164)return 19;
 let y=0;
 for(let i=0;i<islands.length;i++){
  const a=islands[i],dx=(x-a[0])/a[2],dz=(z-a[1])/a[3];
  if(Math.abs(dx)>1.22||Math.abs(dz)>1.22)continue;
  let t=Math.atan2(dz,dx);
  y=Math.max(y,height(Math.hypot(dx,dz)/radius(t,i),t,i,a[4]));
 }
 return y;
}
S.ground=ground;
const skyVertex=`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const skyFragment=`varying vec3 dir;
 uniform vec3 sun;
 uniform float night;
 float rnd(vec2 p){return fract(sin(dot(p,vec2(15.523,81.27)))*47538.25);}
 void main(){
 vec3 v=normalize(dir);
 float h=clamp(v.y,0.,1.);
 vec3 sky=mix(vec3(.99,.863,.658),vec3(.24,.657,.915),smoothstep(-.03,.31,h));
 sky=mix(sky,vec3(.028,.209,.463),smoothstep(.15,.9,h));
 float sunward=max(0.,dot(sun,v));
 float dusk=pow(sunward,5.);
 sky+=vec3(.39,.23,.097)*dusk;
 vec3 dark=mix(vec3(.105,.159,.255),vec3(.008,.02,.073),smoothstep(0.,.55,h));
 vec2 tile=vec2(atan(v.x,v.z),asin(v.y))*300.;
 dark+=smoothstep(.9981,1.,rnd(floor(tile)))*(1.-smoothstep(.13,.38,length(fract(tile)-.5)))*smoothstep(.0,.31,h);
 sky=mix(sky,dark,night);
 sky+=mix(vec3(1.,.78,.44),vec3(.134,.19,.31),night)*(.6*pow(sunward,27.)+.47*pow(sunward,190.)+1.2*pow(sunward,1580.));
 sky+=1.6*smoothstep(.9992,.99937,sunward);
 gl_FragColor=vec4(sky,1.);
 }`;
const seaVertex=`varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const seaFragment=`uniform float time,night;
 varying vec3 w;uniform vec3 sun;
 uniform sampler2D ripples,shoals;
 void main(){
 vec2 x=w.xz;
 vec3 v=normalize(cameraPosition-w);
 float dist=length(cameraPosition-w);
 vec2 p=x*vec2(.011,.043);
 float t=time*.049;
 vec3 n=texture2D(ripples,p*.048+vec2(t*.041,t*.17)).xyz-.5;
 n+=texture2D(ripples,p*.127+vec2(t*.015,-t*.4)).xyz-.5;
 n+=texture2D(ripples,p*.49+vec2(-t*.43,t)).xyz-.5;
 float shoal=texture2D(shoals,x/10000.+.5).x;
 float band=.15+.92*shoal+.18*texture2D(ripples,x*.000029+vec2(.1,.65)).x;
 band+=.057*texture2D(ripples,x*.00018+vec2(.1,.65)).x;
 vec3 water=mix(vec3(.019,.239,.444), vec3(.025,.698,.727),smoothstep(.03,1.,band));
 water+=n.x*vec3(.021,.067,.073);
 float dx=abs(x.x-1020.);
 float along=x.y-93.;
 float bow=1.-smoothstep(.1,1.,abs(dx-16.-.16*along)/max(4.,along*.033));
 float trail=1.-smoothstep(.1,1.,dx/(32.+max(0.,along)*.093));
 float foam=max(bow,trail)*smoothstep(-106.,79.,along)*(1.-smoothstep(180.,675.,along));
 water=mix(water,vec3(.86,.98,.98),clamp(foam*(.48+n.y*1.2),0.,1.));
 vec3 normal=normalize(vec3(n.y*.137,1.,n.z*.184));
 float fresnel=pow(1.-clamp(v.y,0.,1.),4.);
 water=mix(water,vec3(.53,.764,.836),fresnel*.68);
 float glint=max(0.,dot(normal,normalize(sun+v)));
 float highlight=pow(glint,660.);
 water+=vec3(.46,.76,.78)*smoothstep(.29,.48,n.x)*.52;
 water=mix(water,vec3(.011,.062,.123)+water*.054,night);
 water+=mix(vec3(1.,.85,.67),vec3(.31,.51,.77),night)*(highlight*1.92+.28*pow(glint,41.));
 water=mix(water,mix(vec3(1.,.865,.669),vec3(.092,.139,.226),night),smoothstep(1250.,6300.,dist));
 gl_FragColor=vec4(water,1.);
 }`;
function texture(w,h,draw){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'),w,h);
 let m=new T.CanvasTexture(canvas);m.colorSpace=T.SRGBColorSpace;return m;
}
S.texture=texture;
function atmosphere(scene){
 const rand=S.rnd(314),sun=V(-.61,.317,-.72).normalize(),night={value:0},time={value:0};
 let pix=new Uint8Array(256*256*4);
 for(let i=0;i<pix.length;i++)pix[i]=rand()*255;
 const tex=new T.DataTexture(pix,256,256);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
 let shoals=texture(1024,1024,ctx=>{
  ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);
  ctx.translate(512,512);ctx.scale(.1024,-.1024);
  ctx.globalCompositeOperation='lighter';
  for(let [x,z,w,l] of islands){
   ctx.save();ctx.translate(x,z);ctx.scale(w+370,l+370);
   let grad=ctx.createRadialGradient(0,0,.02,0,0,1.3);
   grad.addColorStop(0,'white');grad.addColorStop(.52,'#d7d7d7');grad.addColorStop(1,'black');
   ctx.fillStyle=grad;ctx.fillRect(-1.4,-1.4,2.8,2.8);ctx.restore();
  }
 });
 shoals.colorSpace=T.NoColorSpace;
 let uniforms={shoals:{value:shoals},sun:{value:sun},night,time,ripples:{value:tex}};
 let sky=new T.Mesh(new T.SphereGeometry(8300,40,24),new T.ShaderMaterial({vertexShader:skyVertex,fragmentShader:skyFragment,uniforms,side:T.BackSide,depthWrite:false}));
 sky.renderOrder=-20;scene.add(sky);
 let sea=new T.Mesh(new T.PlaneGeometry(16500,16500),new T.ShaderMaterial({vertexShader:seaVertex,fragmentShader:seaFragment,uniforms}));
 sea.rotation.x=-Math.PI/2;scene.add(sea);
 let clouds=[];
 for(let i=0;i<6;i++){
  let map=texture(768,288,(ctx,w,h)=>{
   for(let j=0;j<92;j++){
    let x=rand()*584+92,r=rand()*47+18+44*Math.sin((x-92)/584*Math.PI),y=222-r*(.37+rand()*.84);
    let g=ctx.createRadialGradient(x,y-r*.28,2,x,y,r);
    g.addColorStop(0,'#fffdf2');g.addColorStop(.51,'#fffdfaee');g.addColorStop(.79,'#fefcff96');g.addColorStop(1,'#ffffff00');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
   ctx.globalCompositeOperation='source-atop';
   let g=ctx.createLinearGradient(0,99,0,270);g.addColorStop(0,'#f8f8fb00');g.addColorStop(1,'#93b7dcdb');
   ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
  let m=new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false});clouds.push(m);
  for(let j=0;j<9;j++){
   let c=new T.Sprite(m),a=rand()*6.28,d=3300+rand()*2420,w=680+rand()*1510;
   c.scale.set(w,w*(.162+rand()*.176),1);c.position.set(Math.sin(a)*d,300+rand()*1020,Math.cos(a)*d);sky.add(c);
  }
 }
 const hemi=new T.HemisphereLight(0xc8e6ff,0x8297ac,1.69),key=new T.DirectionalLight(0xffedcc,2.34);
 key.castShadow=true;key.shadow.mapSize.set(1536,1536);
 Object.assign(key.shadow.camera,{left:-42,right:42,bottom:-42,top:42,near:1,far:260});key.shadow.normalBias=.031;key.shadow.bias=-.00032;key.shadow.radius=2;
 scene.add(hemi,key,key.target);scene.fog=new T.FogExp2(0xc4dce5,.000385);
 return (cam,center,t,dark)=>{
  sky.position.copy(cam.position);
  sea.position.x=cam.position.x;sea.position.z=cam.position.z;
  key.target.position.copy(center);key.position.copy(center).addScaledVector(sun,119);key.position.y+=39;
  if(night.value!==+dark||t===0){
   scene.fog.color.set(dark?0x192840:0xc4dce5);
   scene.fog.density=dark?.00062:.000385;
   key.color.set(dark?0x9cc6ff:0xffedcc);key.intensity=dark?1.14:2.34;
   hemi.color.set(dark?0x718cce:0xc8e6ff);hemi.groundColor.set(dark?0x2a3047:0x8297ac);hemi.intensity=dark?.85:1.69;
   for(let m of clouds){m.color.set(dark?0x2e405e:0xfff7eb);m.opacity=dark?.65:.94}
  }
  night.value=+dark;time.value=t;
 };
}
function terrain(scene){
 let rand=S.rnd(551),pos=[],rgb=[],foam=[],fc=[],normal=V(),c=new T.Color();
 function tri(a,b,d,water=false){
  let dest=water?foam:pos,colors=water?fc:rgb;
  normal.subVectors(b,a).cross(V().subVectors(d,a)).normalize();
  if(normal.y<0){normal.negate();[b,d]=[d,b]}
  let y=(a.y+b.y+d.y)/3;
  if(!water){
   c.set(y<3.1?0xf4da9f:normal.y<.48?0x596457:normal.y<.73?0x57764f:y>218?0x648949:y<7?0x719e56:0x38714d);
   c.multiplyScalar(.82+.32*rand());
  }
  for(let v of [a,b,d]){
   dest.push(...v);if(water)colors.push(...v.tint,v.fade);else colors.push(...c)
  }
 }
 let green=group(scene,'Coastal trees');
 const foliage=new T.IcosahedronGeometry(1,0);
 for(let [i,[x,z,rx,rz,h]] of islands.entries()){
  let n=i===0?120:66,prev;
  for(let j=0;j<=18;j++){
   let row=[];
   for(let k=0;k<n;k++){
    let a=(k+(rand()-.5)*(j>11?.17:.6))*Math.PI*2/n,r=j<=12?j*.077:j===13?.963:j===14?.999:[1.006,1.019,1.065,1.209][j-15]+rand()*.004;
    let rr=r*radius(a,i),v=V(x+rx*rr*Math.cos(a),height(r,a,i,h),z+rz*rr*Math.sin(a));
    if(j>=14){
     v.y=.12+(18-j)*.037;
     v.tint=new T.Color([0xb7ede2,0xeaffff,0x53f2e5,0x21dcdb,0x13adce][j-14]);v.fade=[.73,.96,.61,.43,0][j-14];
    }
    if(j===0)v.set(x,h,z);
    row.push(v);
    if(j>1&&j<12&&i!==0&&i!==9&&rand()<.105){
     let size=6+rand()*16;
     S.mesh(green,foliage,rand()<.5?0x356047:0x47783c,v.x,v.y+1,v.z).scale.set(size,size*.94,size);
    }
   }
   if(prev)for(let k=0;k<n;k++){
    let f=(k+1)%n;
    tri(prev[k],row[k],row[f],j>14);
    if(j>1)tri(prev[k],row[f],prev[f],j>14);
   }
   prev=row;
  }
 }
 for(let [verts,colors,water] of [[pos,rgb,false],[foam,fc,true]]){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,water?4:3));g.computeVertexNormals();
  const m=water?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}):new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
  let land=new T.Mesh(g,m);land.receiveShadow=!water;scene.add(land);
 }
 batch(green,false);
}
const cache=[];
function prop(p,id,x,y,z,a=0){
 if(!cache[id])cache[id]=batch(S.makers[id]());
 let copy=cache[id].clone();copy.position.set(x,y,z);copy.rotation.y=a;p.add(copy);return copy;
}
S.prop=prop;
function base(scene){
 scene.background=new T.Color(0x78bced);
 const sky=atmosphere(scene);terrain(scene);
 let rand=S.rnd(997),field=group(scene,'Tarmac',0,5,0),nav=group(scene,'Beacons');
 const chalk=0xf7f5de,sun=0xffac1b,pave=0x4a515d;
 box(field,0x858681,-50,.013,0,230,.09,2110);
 for(let i=-17;i<18;i++){
  box(field,i%2?pave:0x474f59,0,.079,60*i,76,.068,59.96);
  box(field,chalk,0,.14,60*i,1.32,.05,31);
  for(let s of [-1,1]){
   box(field,chalk,36*s,.149,60*i,.87,.048,59.93);
   box(field,sun,39*s,.142,60*i,.66,.047,59.95);
   for(let j=0;j<3;j++)box(field,glow(Math.abs(i)>14?0xff7334:0xb9faff),41*s,.37,60*i+20*(j-1),.66,.61,1.64);
   if(Math.abs(i)>9)box(field,chalk,22*s,.14,60*i,4.31,.05,22.21);
  }
  box(field,sun,-108,.13,60*i,1,.04,59.97);
  if(i%4===0)box(field,sun,-76,.14,60*i,66,.04,1.2);
 }
 for(let s of [-1,1]){
  for(let k=0;k<6;k++)box(field,chalk,s*(5+k*5),.142,1015,3.2,.052,52);
  for(let j of [-1,1]){
   for(let z of [904,957])box(field,chalk,j*12,.153,s*z,17,.049,3.7);
   for(let a of [4.88,19.32])box(field,chalk,j*a,.153,s*931,3.5,.049,53);
  }
  for(let j=0;j<2;j++)prop(scene,10,s*31,5,1069+j*37);
  for(let j=0;j<7;j++)prop(scene,14,s*51,5,900-270*j);
  for(let j=0;j<5;j++)box(field,sun,-18+j*9,.155,-1031,5,.05,3.4);
 }
 for(let j=0;j<76;j++)box(field,0x343d48,rand()*23-11,.143,660+rand()*295,.19+rand()*.41,.026,rand()*77+4,0,(rand()-.5)*.064);
 box(field,0x777e83,-223,.01,0,136,.14,1120);
 for(let i=-5;i<6;i++){
  if(i===1)continue;
  prop(scene,6,-237,5,i*88,Math.PI/2);
  prop(scene,9,-184,5.15,i*88+19,-.42);
  if(i%3===0)prop(scene,11,-277,5,i*88+41);
 }
 prop(scene,5,-194,5,81);prop(scene,5,97,5,538);prop(scene,11,105,5,498);
 for(let j=0;j<69;j++){
  let s=j%2?-1:1,x=s*(s<0?rand()*45+168:rand()*163+81),z=(rand()-.5)*1779,h=6+rand()*9;
  if(s<0&&Math.abs(z)<500)continue;
  rod(field,0x947352,[x,0,z],[x+1,h,z],.43,.5);
  for(let a=0;a<6.28;a+=1.04)rod(field,a<3?0x418046:0x63953c,[x+1,h,z],[x+1+Math.cos(a)*6,h-2+rand()*3,z+Math.sin(a)*6],1.11,.051,4);
 }
 for(let s of [-1,1]){
  const row=group(field,'Overrun fence',0,0,s*1046);
  for(let j=-4;j<=4;j++)box(row,0xf44914,j*8,1.21,0,7.86,2.42,1.76);
  for(let j=-12;j<=12;j++)box(row,chalk,j*2.81,1.25,0,1.21,2.44,1.81,0,0,-.33);
 }
 batch(field,false);
 let ship=prop(scene,4,1020,0,150);
 for(let s of [-1,1])for(let j=0;j<3;j++)prop(scene,3,1020+26*s,20.6,208+14*j,Math.PI-.4*s);
 let depot=group(scene,'Radar depot',-1450,12,-1676);
 box(depot,0x756e63,0,.14,0,281,.27,212);
 for(let x of [-86,-31,31,86])for(let z of [-32,32]){
  cyl(depot,0xc9b897,x,16,z,22,33,'y',1,18);
  cyl(depot,0xb53d24,x,27,z,22.17,6,'y',1,18);
  cyl(depot,0x606573,x,33,z,22,4,'y',.31,18);
 }
 batch(depot);prop(scene,11,-1310,12,-1581);prop(scene,5,-1573,12,-1738);
 let guns=[];
 for(let [x,z] of [[-1664,1769],[-1181,1234],[-1662,490],[-1221,-64],[-1256,-762],[-1732,-1188],[-1527,-1487],[-1359,-1513]]){
  let y=ground(x,z);
  if(y<3){cyl(nav,0x676968,x,1,z,21,4);y=3}
  prop(scene,guns.length%2?8:7,x,y,z,.4);
  prop(scene,11,x+22,y,z+9);guns.push(V(x,y+4,z));
 }
 batch(nav,false);
 const shoal=scene.children.find(m=>m.material?.vertexColors&&m.material?.transparent&&m.isMesh);
 const beams=group(scene,'Searchlights');
 const beamMat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.7,.81,1.,.116*(1.-v.y));}`});
 let lamps=[];
 for(let [x,z] of [[-172,407],[88,-410],[122,841],[979,207],[1077,110],...guns.map(p=>[p.x,p.z])]){
  let arm=group(beams,'Beam',x,ground(x,z)+2,z);
  S.mesh(arm,new T.CylinderGeometry(67,1.12,1250,16,1,true),beamMat,0,625,0);
  lamps.push(arm);
 }
 return {depot,guns,ship,update(cam,center,t,dark){
  sky(cam,center,t,dark);beams.visible=dark;if(shoal)shoal.material.opacity=dark?.26:1;
  if(dark)for(let [i,b] of lamps.entries())b.rotation.set(Math.sin(t*.48+i)*1,0,Math.cos(t*.32+3*i)*.84);
 }};
}
S.airbase=base;
})();
