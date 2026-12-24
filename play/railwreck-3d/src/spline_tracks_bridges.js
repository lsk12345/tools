'use strict';
const HALF=330,RADIUS=145,ARC=RADIUS*PI,LOOP=4*HALF+2*ARC,POINTS=-250,PORTAL=125,CROSSING=225;
const wrap=s=>mod(s+HALF,LOOP)-HALF;
function rail(s,branch=false){
  s=wrap(s);
  if(s<=HALF){
    const t=branch?clamp((s-POINTS)/105,0,1):0;
    return V(s,0,-17*t*t*(3-2*t))
  }
  s-=HALF;
  if(s<ARC)return V(HALF+RADIUS*Math.sin(s/RADIUS),0,RADIUS*(Math.cos(s/RADIUS)-1));
  s-=ARC;
  if(s<2*HALF)return V(HALF-s,0,-2*RADIUS);
  let t=(s-2*HALF)/RADIUS;
  return V(-HALF-RADIUS*Math.sin(t),0,-RADIUS*(1+Math.cos(t)))
}
function railYaw(s,branch=false){
  const d=rail(s+.12,branch).sub(rail(s-.12,branch));
  return Math.atan2(-d.z,d.x)
}
function railKit(p,from,to,branch=false,deck=false){
  let n=Math.round((to-from)/.743);
  for(let j=0;j<n;j++){
    let s=mix(from,to,(j+.5)/n),v=rail(s,branch);
    p.box(j%4===0?0x654332:0x825539,v.x,-.273,v.z,.269,.195,2.933,0,railYaw(s,branch))
  }
  n=Math.ceil((to-from)/4);
  for(let j=0;j<n;j++){
    let a=mix(from,to,j/n),b=mix(from,to,(j+1)/n),u=rail(a,branch),v=rail(b,branch);
    for(let z of [-.826,.826]){
      let A=u.clone().add(V(0,0,z).applyAxisAngle(V(0,1),railYaw(a,branch))),B=v.clone().add(V(0,0,z).applyAxisAngle(V(0,1),railYaw(b,branch)));
      for(let [y,w,h,c] of [[-.103,.125,.16,metal],[-.023,.155,.046,silver]]){
        let d=B.clone().sub(A),m=A.clone().lerp(B,.5);
        p.box(c,m.x,y,m.z,d.length()+.021,h,w,0,Math.atan2(-d.z,d.x))
      }
    }
    if(!deck){
      let d=v.clone().sub(u),m=u.lerp(v,.5);
      p.box(0x696469,m.x,-.492,m.z,d.length()+.08,.282,3.92,0,Math.atan2(-d.z,d.x))
    }
  }return p
}
function span(){
  const p=railKit(new Parts(),-5,5,false,true),paint=0x973924,brown=0xbf5531;
  for(let s of [-1,1]){
    p.box(iron,0,-.543,1.012*s,10,.345,.289);
    p.box(paint,0,-.668,1.811*s,10,.511,.259);
    p.box(paint,0,-3.081,1.811*s,10,.285,.271);
    p.box(metal,0,-.396,1.759*s,10,.117,.511);
    for(let j=0;j<4;j++){
      let x=j*2.5-5,z=1.811*s;
      p.box(paint,x+.093,-1.914,z,.172,2.449,.248);
      p.beam(brown,[x,-.777,z],[x+2.5,-3,z],.176,.174);
      p.beam(brown,[x,-3,z-.038*s],[x+2.5,-.777,z-.038*s],.145,.138);
      p.box(metal,x+.201,-.838,z+s*.141,.421,.444,.061);
      for(let k=0;k<3;k++)p.cyl(silver,x+.09+k*.109,-.825,z+s*.178,.031,.036,'z',6);
      p.box(metal,x+.11,-.612,0,.191,.412,4.247);
      p.box(metal,x+.097,-3.061,0,.19,.117,3.56)
    }
  }
  for(let j=0;j<13;j++)p.box(timber,-4.62+.769*j,-.339,-2.38,.731,.098,.838);
  handrail(p,-4.98,4.98,-.259,-2.764,5,signal);
  return p.build('Ten metre lattice girder')
}
function bentPart(tier){
  const p=new Parts(),h=11.57,w=1.83+1.344*tier;
  for(let s of [-1,1]){
    for(let t of [-1,1])p.beam(timber,[t*.81,0,s*w],[t*1.42,-h,s*(w+1.344)],.418,.419);
    for(let j=0;j<3;j++){
      let y=-h*j/3,Y=-h*(j+1)/3,a=w+.448*j,b=a+.448;
      p.box(metal,0,y,s*a,3.35,.202,.312);
      p.beam(0xcc7543,[1.37*s,y,a],[1.37*s,Y,-b],.266,.283);
      p.beam(0xb06032,[1.2*s,y,-a],[1.2*s,Y,b],.252,.253);
      p.beam(0x773d27,[-1.2,y,s*a],[1.2,Y,s*b],.21,.215);
      p.box(0x753d25,1.29*s,y,0,.354,.34,a*2+.418)
    }
    p.box(tier?0x837870:metal,0,tier?-h:.061,s*(tier?w+1.34:w),3.672,tier?1.442:.536,1.167)
  }
  return p.build(tier?'Foundation bracing':'Upper bracing')
}
function bent(){return group('Timber pier',bentPart(0),at(bentPart(1),0,-11.57,0))}
function junction(standOnly=false){
  let p=new Parts();
  if(!standOnly){
    railKit(p,-6,8);
    for(let s of [-.826,.826])p.beam(silver,[-3,.011,s],[8,.011,s-2.897],.133);
    for(let j=0;j<14;j++)p.box(timber,-2+j*.739,-.272,-1.352-j*.119,.25,.194,2.571)
  }
  p.box(iron,0,-.18,2.534,.97,.521,1.16);
  p.cyl(metal,0,.522,2.544,.086,1.533);
  p.box(signal,0,1.312,2.544,.123,.449,1.049);
  p.cyl(red,0,1.918,2.544,.429,.165,'x',8);
  p.beam(red,[0,.13,2.7],[.69,1.159,2.81],.111);
  return p.build('Mechanical turnout')
}
function crossing(){
  let p=new Parts();
  p.box(iron,0,.312,0,.739,1.212,.765);
  p.cyl(silver,0,2.414,0,.089,5.208);
  for(let s of [-1,1]){
    p.box(white,0,4.069,.07*s,2.285,.263,.079,0,0,s*.61);
    p.cyl(iron,.389*s,3.116,0,.357,.365,'z');
    p.cyl(red,.389*s,3.116,.2,.249,.111,'z');
    p.box(iron,.389*s,3.405,.165,.567,.073,.537)
  }
  for(let i=0;i<12;i++)p.box(i%2?white:red,.321+i*.631,1.059,0,.633,.209,.18);
  return p.build('Crossbuck and barrier')
}
function tower(){
  let p=new Parts();
  for(let x of [-1.657,1.657])for(let z of [-1.657,1.657]){
    p.box(timber,x,3.539,z,.337,7.111,.337);
    p.beam(timber,[x,.139,z],[x,6.961,-z],.158);
    p.beam(timber,[x,.139,z],[-x,6.961,z],.157);
    p.box(metal,x,.215,z,.651,.435,.651)
  }
  p.box(iron,0,7,0,5.828,.318,5.828);
  p.cyl(0xb56738,0,9.426,0,2.656,4.792,'y',24);
  for(let j=0;j<5;j++)p.cyl(iron,0,7.475+j*1.02,0,2.701,.126,'y',24);
  p.cyl(0x356071,0,12.512,0,3.239,1.576,'y',24,.043);
  ladder(p,0,3.96,2.91,8,1);
  p.cyl(metal,3.567,6.771,0,.192,3.534);
  p.cyl(metal,2.967,8.472,0,.19,1.531,'x');
  return p.build('Summit water tower')
}
function portal(){
  let p=new Parts();
  for(let s of [-1,1]){
    p.box(0x615a57,0,2.03,4.918*s,2.395,5.342,3.021);
    p.box(0x928279,0,.288,5.382*s,3.111,1.575,2.718);
    for(let j=0;j<7;j++)p.box(j%2?0xc2b099:0xa89b8d,0,.178+j*.688,s*3.855,2.686,.649,1.015)
  }
  for(let j=0;j<19;j++){
    let a=(j+.5)*PI/19;
    p.box(j%2?0xbbae9c:0x958a81,0,4.657+3.88*Math.sin(a),3.88*Math.cos(a),2.69,.636,1.118,-a);
    p.box(0x6d6862,0,4.66+5.043*Math.sin(a),5.043*Math.cos(a),2.061,.958,1.399,-a)
  }
  p.box(0x736c65,0,10.11,0,2.607,1.303,12.957);
  p.box(0xb8a891,0,10.836,0,2.932,.259,13.389);
  p.box(iron,-1.348,9.851,0,.195,1.071,3.718);
  for(let i=0;i<6;i++)p.box(signal,-1.462,9.856,-1.456+i*.59,.1,.865,.265,.39);
  return p.build('Ashlar tunnel mouth')
}
function dozer(){
  let p=new Parts();
  p.box(iron,0,1.253,0,5.339,1.011,2.42);
  for(let s of [-1,1]){
    const z=s*1.391;
    p.box(rubber,0,.781,z,4.789,1.483,.782);
    for(let i=-2;i<=2;i++){
      p.cyl(iron,i*1.094,.75,z,.691,.881,'z');
      p.cyl(signal,i*1.094,.75,z,.468,.929,'z');
      p.cyl(metal,i*1.094,.75,z,.235,.981,'z')
    }
    for(let i=0;i<16;i++)for(let y of [.08,1.541])p.box(metal,-2.457+.333*i,y,z,.268,.114,.865);
    p.beam(signal,[0,1.06,2*s],[3.294,.559,2*s],.233);
    p.beam(silver,[1.609,2.361,s*1.147],[3.089,1.199,s*1.722],.182)
  }
  p.box(signal,0,1.883,0,5.399,.584,2.467);
  p.box(signal,1.39,2.486,0,2.553,.751,2.223);
  p.box(glass,-1.212,2.901,0,2.188,1.731,2.23);
  for(let x of [-2.301,-.116])for(let z of [-1.099,1.099])p.box(iron,x,3,z,.127,1.817,.135);
  p.box(signal,-1.221,3.887,0,2.678,.278,2.621);
  p.cyl(iron,1.126,3.218,.839,.136,1.451);
  p.box(signal,3.373,1.107,0,.299,2.046,4.748,0,0,.163);
  p.box(silver,3.653,.217,0,.232,.461,4.758,0,0,.296);
  stripes(p,3.491,1.68,0,4.64,.442,12);
  return p.build('Crawler tractor')
}
function buffer(){
  let p=railKit(new Parts(),-5,5);
  for(let s of [-.851,.851]){
    p.box(iron,3.19,.55,s,.285,1.177,.292);p.beam(metal,[1.842,.029,s],[3.185,1.113,s],.189)
  }
  stripes(p,3.21,1.173,0,3.1,.491,8);
  p.box(red,3.098,1.147,0,.129,.573,3.107);return p.build('End of line')
}
function semi(c){
  const p=new Parts();
  p.box(iron,0,.859,0,2.435,.409,14.332);
  p.box(white,0,2.692,-1.829,2.658,3.276,10.475);
  p.box(c,0,2.378,4.93,2.673,2.735,2.603);p.box(c,0,1.459,6.921,2.511,1.157,1.955);
  p.box(glass,0,2.829,4.977,2.744,1.033,2.655);p.box(silver,0,1.23,7.916,2.591,.566,.138);
  for(let z of [-6,-4.71,2.727,4.026,6.71])p.cyl(rubber,0,.525,z,.566,2.779,'x');
  for(let s of [-1,1])p.box(c,s*1.338,2.13,-1.82,.045,.44,10.479);
  return p.build('Highway rig')
}
const riverLevel=-26;
function canyon(z){return z>-105&&z<245}
function ground(x,z){return canyon(z)&&Math.abs(x)<30?riverLevel:-.57}
function stone(p,x,y,z,w,h,d,color,rand,n=8){
  let corners=[],off=rand()*2;
  for(let i=0;i<n;i++){
    let a=i*TAU/n+off,r=.81+rand()*.32;corners.push([Math.sin(a)*r*w,Math.cos(a)*r*d])
  }
  let edge=(i,t,r)=>[x+corners[i][0]*r,y+h*t,z+corners[i][1]*r],prev;
  for(let [t,r,b] of [[0,1,.68],[.51,.89,.86],[.543,.9,1.06],[.586,.86,.76],[.876,.811,.96],[.981,.675,1.1]]){
    let ring=corners.map((_,i)=>edge(i,t+rand()*.019,r));
    if(prev)for(let j=0;j<n;j++){
      let k=(j+1)%n;
      p.quad(pigment(color).clone().multiplyScalar(b*(.87+rand()*.21)),prev[j],prev[k],ring[k],ring[j])
    }
    prev=ring
  }
  for(let i=0;i<n;i++)p.tri(color,prev[i],prev[(i+1)%n],[x,y+h,z])
}
function pine(p,x,y,z,h,r){
  let c=[0x105556,0x22685c,0x247063,0x3f7960,0x194947][Math.floor(r()*5)];
  p.cyl(0x633f30,x,y+.27*h,z,.045*h,.54*h,'y',5,.67);
  for(let i=0;i<3;i++)p.cyl(pigment(c).clone().multiplyScalar(.74+.25*i),x,y+h*(.419+i*.187),z,h*(.228-.035*i),h*.516,'y',6,.015)
}
function landscape(world){
  const r=randomStream(786),pick=arr=>arr[Math.floor(r()*arr.length)],
    sand=[0xb34d2d,0xc76537,0xe78046,0xaa5136,0xd86439],grass=[0xe1a24b,0xffcf63,0xa7a153,0x88893c],
    p=new Parts(),peaks=new Parts(),w=new Parts(),flora=new Parts();
  p.box(0xba7043,0,-17,-420,1580,32.78,630);
  p.box(0x82a064,0,-.882,-420,1580,.54,630);
  for(let side of [-1,1]){
    p.box(0xbb542e,side*363,-15,70,666,28.8,350);
    p.box(0xd89252,side*362.969,-.998,70,666,.801,350);
    p.box(0xf0b963,side*362.964,-3.387,70,666,.761,350);
    for(let j=0;j<68;j++){
      let z=j*4.8-95+r()*1.8;
      stone(p,side*(32+r()*4),-30,z,6+r()*6,27+r()*2.34,4+r()*6,pick(sand),r,7);
      if(Math.abs(z)>13&&Math.abs(z+17)>6)stone(p,side*(42+r()*20),-3,z,4+r()*7,3+r()*12,3+r()*4,pick(sand),r,6);
      for(let k=0;k<3;k++)p.gem(pick(sand),side*(14+r()*13),-26,z+r()*4,2+r()*4,r()*4+1,2+r()*3,r()*4)
    }
    for(let j=0;j<51;j++){
      let x=(55+r()*477)*side,z=pick([1,-1])*(42+r()*104);
      if(z<-10&&Math.abs(x)>354)continue;
      stone(p,x,-6,z,10+r()*19,6+r()*24,11+r()*15,pick(sand),r,8)
    }
    for(let j=0;j<37;j++){
      let x=(r()-.5)*1225,z=-144+side*(285+r()*113);
      stone(peaks,x,-15,z,43+r()*36,17+r()*49,39+r()*31,pick([0x536977,0x395a65,0x667079]),r,7)
    }
  }
  for(let side of [-1,1]){
    const R=randomStream(side+463);
    for(let j=0;j<31;j++){
      let z=j*5.1-78;
      let x=side*(31+R()*5);
      stone(p,x,-29,z,5+R()*4,20+R()*7,6+R()*3,pick(sand),R);
      if(Math.abs(z)>6){
        stone(p,x,-4.5,z,4+R()*2,3.7+R()*3,3.8,pick(sand),R);
        pine(flora,side*(32+R()*3),-.58,z,2+R()*5,R)
      }
    }
  }
  for(let i=0;i<54;i++){
    let a=i*TAU/54,x=Math.sin(a)*(708+r()*112),z=-121+Math.cos(a)*(515+r()*166),
      h=98+r()*173,size=92+r()*99,N=9;
    let top=[x+24,h,z],low=[],rim=[];
    for(let j=0;j<N;j++){
      let angle=j*TAU/N,base=[x+size*Math.sin(angle),-15,z+size*Math.cos(angle)];
      low.push(base);let f=.534+r()*.276;
      rim.push(null)
      rim[j]=base.map((v,k)=>mix(v,top[k],f)+(k===1?0:r()*25))
    }
    for(let j=0;j<N;j++){
      let k=(j+1)%N;
      peaks.quad(pick([0x495772,0x6b7a8c,0x7c848d]),low[j],low[k],rim[k],rim[j]);
      peaks.tri(pick([0xe8eeee,0xfffaff,0xb5cfdf]),rim[j],rim[k],top)
    }
  }
  for(let i=0;i<39;i++){
    let a=i*TAU/39,x=Math.sin(a)*568,z=Math.cos(a)*539-140,y=63+r()*134;
    for(let j=0;j<6;j++)peaks.gem(0xfff9f2,x+r()*79,y+r()*12,z+r()*23,r()*68+15,r()*13+4,r()*31+10)
  }
  for(let i=0;i<27;i++){
    let x=(r()-.5)*673,z=-143+r()*41;
    stone(p,x,-4,z,19+r()*17,r()*24+8,16+r()*20,pick([0x9e614e,0x875342,0xa9623f]),r)
  }
  for(let block=0;block<10;block++){
    const trees=new Parts();
    for(let i=0;i<235;i++){
      let s=-HALF+(block+r())*LOOP/10,pt=rail(s),yaw=railYaw(s),off=(r()>.47?1:-1)*(5+r()**2*49);
      let x=pt.x+Math.sin(yaw)*off,z=pt.z+Math.cos(yaw)*off;
      if(z>4&&z<22&&x>-335&&x<335&&i%3!==0||canyon(z)&&Math.abs(x)<32||z<0&&z>-31&&x>-270&&x<-37||Math.abs(x-CROSSING)<12||x>117&&x<165&&z>-20)continue;
      let h=r()*8+2;
      if(i%4!==0)pine(trees,x,-.73,z,h,r);
      else trees.gem(pick(sand),x,-.47,z,h*.32,h*.387,h*.376,h)
    }
    world.add(trees.build('Spruce grove',matte,true))
  }
  for(let i=0;i<1004;i++){
    let x=r()*609-301,z=(r()-.5)*51;
    if(Math.abs(z)<2.132||Math.abs(x)<30||Math.abs(x-CROSSING)<6||z<0&&x<0&&z>-21)continue;
    let h=.119+r()*.578;
    if(i%5===0)flora.gem(pick(sand),x,-.556,z,h*1.61,h,h*1.406);
    else for(let j=0;j<3;j++)flora.cyl(pick(grass),x+r()*.293,-.58+h*.4,z+r()*.222,.177,h,'y',4,.014)
  }
  w.box(0x047f95,0,-26.268,74,61,.43,362);
  for(let j=0;j<388;j++)w.box(pick([0x38ddd2,0x75e9db,0xf2f3d2,0x128fa4]),r()*46-23,-26+r()*.037,r()*221-76,.09+r()*.66,.034,r()*6+.75,0,.138*r());
  // Road, loading racks, and cut stone on each side of the tunnel.
  p.box(0x505667,CROSSING,-.399,0,11.51,.476,122);
  for(let s of [-1,1]){
    p.box(white,CROSSING+s*5.282,-.153,0,.169,.04,122);
    for(let j=0;j<7;j++)p.box(signal,CROSSING+s*.148,-.147,j*7.5+6,.111,.031,3.433);
    for(let j=0;j<8;j++)stone(p,PORTAL+2+j*4,-4,s*10.736,5+r()*3.29,13+r()*8,6+r()*2,pick(sand),r);
    p.box(0x443737,PORTAL+17,3.754,s*4.489,34,8.776,1.559)
  }
  p.box(0x553f31,PORTAL+17,10.907,0,34,5.63,9.67);
  for(let j=0;j<11;j++)p.gem(pick(sand),PORTAL+5+r()*25,13.59,r()*8-4,6,5+r()*10,7);
  for(let j=0;j<5;j++){
    let x=-138+12*j;
    p.cyl(0xd7ccc1,x,3.816,-29,4.578,8.87,'y',20);
    p.cyl(red,x,6.141,-29,4.629,.886,'y',20);
    p.cyl(metal,x,8.378,-29,4.71,.811,'y',20,.754);
    ladder(p,x,4.357,-24.283,9.593,1);
    p.box(metal,x,1.836,-21.141,12,.192,.275)
  }
  for(let j=0;j<23;j++){
    let x=-317+j*28;if(Math.abs(x)<42||x>110&&x<170||Math.abs(x-225)<15)continue;
    p.cyl(timber,x,3,-7,.125,7.637,'y',8);p.box(timber,x,6.523,-7,.176,.166,2.442);
    for(let z of [-8,-6]){
      p.cyl(0x7ce3d9,x,6.74,z,.111,.312);
      if(Math.abs(x+28)>=42&&Math.abs(x+28-PORTAL)>21){
        p.beam(iron,[x,6.837,z],[x+14,5.918,z],.039);
        p.beam(iron,[x+14,5.918,z],[x+28,6.837,z],.039)
      }
    }
  }
  world.add(p.build('Painted canyon',matte),peaks.build('Snowline',matte,false),flora.build('Verge',matte),w.build('Rapids',matte,false),
    at(tower(),-77,-.581,9),at(tower(),194,-.58,-10),at(portal(),PORTAL,0,0),at(portal(),PORTAL+34,0,0,PI),
    at(crossing(),CROSSING-4,-.35,3.895),at(crossing(),CROSSING+4,-.35,-3.895,PI),
    at(semi(blue),CROSSING+2.75,-.124,13.815,PI),at(semi(red),CROSSING-2.75,-.124,-13.663),
    at(junction(true),POINTS,0,0),at(buffer(),-42,0,-17));
}
function buildLine(world){
  const sections=[];
  function add(a,b,branch=false){
    const m=railKit(new Parts(),a,b,branch).build('Rail and sleepers',matte,false);
    sections.push({a,b,m,branch});world.add(m)
  }
  for(let s=-HALF;s<-30;s+=10)add(s,s+10);
  for(let s=30;s<LOOP-HALF;s+=10)add(s,Math.min(LOOP-HALF,s+10));
  for(let s=POINTS;s<-47;s+=10)add(s,Math.min(-47,s+10),true);
  return sections
}
