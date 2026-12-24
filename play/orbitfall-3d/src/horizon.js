'use strict';
// Cache the planet at full resolution. Only the camera drift and flare move per frame.
Orbit.vista=function(renderer){
  const {randomStream}=Orbit,rng=randomStream(3217);
  const raw=new Uint8Array(512*512*4);
  for(let i=0;i<raw.length;i++)raw[i]=Math.floor(rng()*256);
  const noise=new THREE.DataTexture(raw,512,512);
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
  noise.minFilter=noise.magFilter=THREE.LinearFilter;noise.needsUpdate=true;
  const quad=new THREE.PlaneGeometry(2,2);
  const vertexShader=`
    varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`;
  const fragmentShader=`
  uniform sampler2D field;
  uniform float eclipse;
  varying vec2 coord;
  float n(vec2 p){return texture2D(field,(p+.5)/512.).r;}
  mat2 rot=mat2(.81,-.586,.586,.81);
  float fbm(vec2 p){
    float v=0.,w=.51;
    for(int i=0;i<8;i++){v+=n(p)*w;p=rot*p*2.05+14.;w*=.505;}
    return v;
  }
  vec3 stars(vec2 p,float freq,float frac){
    vec2 grid=p*freq;
    vec4 cell=texture2D(field,(floor(grid)+.5)/512.);
    float r=length(fract(grid)-.15-cell.xy*.7);
    float a=step(frac,cell.z)*pow(cell.w,3.);
    vec3 tint=mix(vec3(.55,.76,1.),vec3(1.,.89,.76),cell.x);
    return tint*a*(exp(-r*r*13000./(freq*.22))+.14*exp(-r*11.));
  }
  void main(){
    vec2 p=(coord-.5)*vec2(2.65,1.32);
    vec2 center=vec2(-.68,-2.35);
    float rr=2.381;
    vec2 loc=p-center;
    float d=length(loc)-rr;
    float sun=length((p-vec2(-.659,.083))*vec2(1.,1.03));
    float day=1.-eclipse;
    float lit=day*(1.-smoothstep(.12,.98,p.x-.57*p.y));
    vec3 color=vec3(.007,.015,.038);
    float fog=exp(-abs(p.y-p.x*.43-.32)*5.);
    float dust=fbm(p*vec2(4.,8.)+80.);
    float neb=pow(clamp((dust-.26)*1.62,0.,1.),2.)*fog;
    color+=vec3(.079,.185,.298)*neb+vec3(.011,.023,.044)*dust;
    color+=stars(p+50.,51.,.82)*1.7+stars(p,145.,.8)*1.25+stars(p,335.,.87)*.8;
    vec3 air=mix(vec3(.082,.22,.62),vec3(.15,.58,1.),lit);
    if(d>0.){
      color+=air*(.23*exp(-d*9.)+.33*exp(-d*32.)+1.04*exp(-d*168.))*(.56+.61*lit);
      color+=vec3(.62,.91,1.)*exp(-d*530.)*(.33+.6*lit);
    }else{
      float z=sqrt(abs(rr*rr-dot(loc,loc)));
      vec2 st=vec2(atan(loc.x,loc.y)*rr,z*.671);
      float h=fbm(st*4.0+10.);
      vec2 eddy=vec2(n(st*5.1),n(st*5.1+54.));
      float continents=fbm(st*6.+h*1.4);
      float land=smoothstep(.48,.515,continents);
      float twilight=clamp(1.-smoothstep(.1,.8,p.x-p.y*.69+h*.38-.25)*.99,0.,1.)*day;
      vec3 sea=vec3(.009,.047,.097)+vec3(.02,.147,.29)*twilight;
      float shine=exp(-abs(p.x+.695-p.y*.38)*8.)*day;
      sea+=vec3(.68,.58,.49)*shine*exp(d*3.)*(.45+.51*h);
      vec3 soil=mix(vec3(.018,.037,.078),vec3(.16,.27,.33)*(h+.44),twilight);
      color=mix(sea,soil,land);
      float network=fbm(st*29.+eddy);
      float block=n(st*450.)*.42+n(st*920.)*.58;
      float cities=smoothstep(.66,.92,block+.045)*smoothstep(.52,.78,network)*smoothstep(.46,.53,continents);
      cities+=.23*smoothstep(.55,.69,network)*land;
      color+=vec3(1.,.59,.2)*cities*2.34*(1.-twilight);
      vec2 uv=st*vec2(7.8,11.9)+eddy*1.33+4.1*h;
      float cloud=fbm(uv*1.83+2.3*fbm(uv*1.27));
      float base=smoothstep(.418,.758,cloud+.28*(h-.48));
      float details=fbm(st*87.+57.);
      float cov=clamp(base*.77+details*base*.62,0.,1.);
      vec3 vapor=mix(vec3(.074,.135,.204),vec3(.91,.94,1.),twilight);
      vapor=mix(vapor,vapor*vec3(.38,.57,.8),.71*(1.-base));
      color=mix(color,vapor,cov);
      color+=vec3(.27,.18,.11)*shine*exp(d*4.);
      color=mix(color,air*vec3(.69,.84,1.)*(.56+.53*lit),.76*exp(d*11.5));
      color+=vec3(.4,.64,1.)*exp(d*67.)*(.24+.68*lit);
      color+=vec3(.67,.96,1.)*exp(d*330.)*(.32+.63*lit);
    }
    vec2 flare=p-vec2(-.659,.083);
    color+=day*vec3(1.,.56,.24)*(.37*exp(-sun*6.)+.72*exp(-sun*22.));
    color+=day*vec3(1.,.87,.65)*(2.05*exp(-sun*37.)+1.7*exp(-sun*sun*1950.));
    color+=day*vec3(1.,.76,.53)*.48*exp(-abs(flare.y)*510.-abs(flare.x)*4.);
    color+=day*vec3(.29,.52,1.)*.12*exp(-abs(flare.y+.004)*380.-abs(flare.x)*3.);
    color+=day*vec3(.29,.53,.76)*.15*exp(-abs(sun-.165)*168.)*smoothstep(-.1,.24,p.y);
    color*=1.-.16*smoothstep(.31,1.02,length(p*vec2(.85,1.)));
    gl_FragColor=vec4(color,1.);
  }`;
  const fixed=new THREE.Mesh(quad,new THREE.ShaderMaterial({vertexShader,fragmentShader,depthWrite:false,
    uniforms:{field:{value:noise},eclipse:{value:0}}}));
  fixed.frustumCulled=false;
  const camera=new THREE.Camera(),maps=[];
  function map(i){
    if(!maps[i]){
      const target=new THREE.WebGLRenderTarget(2784,1386,{depthBuffer:false});
      fixed.material.uniforms.eclipse.value=i;
      renderer.setRenderTarget(target);renderer.render(fixed,camera);renderer.setRenderTarget(null);
      maps[i]=target;
    }
    return maps[i].texture;
  }
  const backdrop=new THREE.Mesh(quad,new THREE.ShaderMaterial({vertexShader,depthTest:false,depthWrite:false,uniforms:{
    sky:{value:map(0)},offset:{value:new THREE.Vector2()},roll:{value:0},frame:{value:new THREE.Vector2(1,1)}
  },fragmentShader:`
    varying vec2 coord;
    uniform sampler2D sky;
    uniform vec2 offset,frame;
    uniform float roll;
    void main(){
      vec2 p=(coord-.5)*frame;
      float c=cos(roll),s=sin(roll);
      p=mat2(c,s,-s,c)*p;
      gl_FragColor=texture2D(sky,(p+offset)/vec2(2.65,1.32)+.5);
    }`}));
  backdrop.frustumCulled=false;
  return (night,aspect,yaw,pitch,roll)=>{
    const u=backdrop.material.uniforms;
    u.sky.value=map(night?1:0);u.roll.value=roll;
    const h=Math.min(1,2.25/aspect);
    u.frame.value.set(h*aspect,h);u.offset.value.set(.091*Math.sin(yaw-.37),Math.min(.087,Math.max(-.087,(.28-pitch)*.16)));
    renderer.render(backdrop,camera);
  };
};
