'use strict';
const carSpecs={
 diesel:[17.8,5.05,127,5.8],express:[19,4.05,65,5.98],coach:[17,3.93,46,5.7],tail:[19,4.05,54,5.98],
 tanker:[14.8,4.62,82,4.95],flat:[16.6,6,74,5.85],vault:[13.2,4.23,102,4.35],hopper:[14,4.25,70,4.8],caboose:[11.4,4.55,33,3.55]
};
const consists=[['diesel','diesel','tanker','flat','tanker','vault','flat','caboose'],['express','coach','coach','coach','coach','coach','tail']];
function bogie(heavy){
  return cached('truck'+heavy,()=>{
    const p=new Parts();
    p.box(iron,0,.77,0,heavy?3.98:3.26,.36,1.86);
    for(let s of [-1,1]){
      p.box(metal,0,.55,s*1.03,heavy?3.87:3.02,.24,.19);
      for(let t of [-1,1]){
        p.cyl(iron,t*.61,.73,s*1.09,.19,.46);
        for(let j=0;j<3;j++)p.cyl(metal,t*.61,.58+j*.119,s*1.09,.21,.056,'y',8);
      }
    }
    for(let x of (heavy?[-1.49,0,1.49]:[-1.11,1.11])){
      p.cyl(iron,x,.482,0,.135,2.29,'z',8);
      for(let s of [-1,1]){
        p.cyl(iron,x,.485,s*.827,.485,.223,'z',16);
        p.cyl(silver,x,.485,s*.735,.523,.052,'z',16);
        p.cyl(rubber,x,.485,s*.953,.387,.05,'z',12);
        p.box(metal,x,.507,s*1.12,.43,.36,.195);
        p.cyl(silver,x,.5,s*1.223,.132,.039,'z',8)
      }
    }
    return p.build('Wheelset and suspension')
  })
}
function runningGear(L,heavy,stream=false){
  let p=new Parts();
  p.box(iron,0,1.129,0,L-.52,.295,2.64);
  for(let s of [-1,1]){
    if(stream&&s>0)continue;
    p.box(rubber,s*(L/2-.21),.968,0,.96,.21,.26);
    p.box(metal,s*(L/2+.18),.968,0,.23,.33,.36);
    p.box(metal,0,1.132,s*1.34,L-.47,.195,.094);
    p.box(iron,s*(L/2-.35),.871,0,.21,.54,2.38);
    if(heavy)p.cyl(iron,.22,.69,s*.57,.437,6.25,'x');
    for(let j=0;j<6;j++)p.box(signal,(j-2.5)*(L-1.8)/5,1.135,s*1.397,.34,.071,.025)
  }
  p.box(metal,0,.73,0,heavy?5.7:2.93,.66,2.25);
  return p.build('Underframe and draft gear')
}
function ladder(p,x,y,z,h,s,c=iron){
  for(let t of [-1,1])p.box(c,x+t*.28,y,z,.061,h,.076);
  for(let j=0;j<h-.12;j+=.34)p.box(c,x,y-h/2+j+.09,z+s*.018,.59,.048,.063)
}
function handrail(p,x1,x2,y,z,n,c=signal){
  p.box(c,(x1+x2)/2,y+.95,z,Math.abs(x2-x1),.071,.065);
  p.box(c,(x1+x2)/2,y+.46,z,Math.abs(x2-x1),.04,.042);
  for(let i=0;i<=n;i++)p.box(c,mix(x1,x2,i/n),y+.47,z,.061,.982,.058)
}
function digits(p,x,y,z,s,num,scale,c){
  for(let [index,val] of [...num].entries()){
    const mask=[119,36,93,109,46,107,123,37,127,111][+val];
    for(let i=0;i<7;i++)if(mask>>i&1){
      const [u,v,w,h]=[[0,2,2,.48],[-.8,1,.48,2],[.8,1,.48,2],[0,0,2,.46],[-.8,-1,.48,2],[.8,-1,.48,2],[0,-2,2,.48]][i];
      p.box(c,x+s*(u+(index-(num.length-1)/2)*2.64)*scale,y+v*scale,z,w*scale,h*scale,.029)
    }
  }
}
function diesel(){
  const p=new Parts(),gold=0xffaa0b,orange=0xef500f,navy=0x142944;
  p.box(navy,0,1.39,0,17.64,.32,3.19).box(white,0,1.515,0,17.73,.085,3.22);
  p.loft([[-8.05,1.56,0,1.12,2.84,.23],[3.12,1.56,0,1.12,2.84,.23]],[navy,navy,orange,orange,navy,orange,orange,navy],orange);
  p.box(navy,-5.78,4.06,0,4.42,.754,2.55);
  p.loft([[2.63,1.56,0,1.52,3.35,.35],[5.64,1.56,0,1.52,3.35,.35],[6.04,1.56,0,1.44,3.08,.28]],gold);
  p.loft([[2.43,4.66,0,1.61,.34,.13],[6.22,4.66,0,1.61,.34,.13]],navy);
  p.loft([[5.89,1.575,0,1.31,1.685,.18],[7.56,1.575,0,1.31,1.685,.18],[8.34,1.575,0,.924,1.49,.12]],gold);
  p.box(navy,8.417,2.717,0,.135,.677,.535);
  for(let s of [-1,1]){
    p.box(navy,4.33,3.951,1.531*s,2.63,1.109,.045);
    for(let k=0;k<2;k++){
      p.box(glass,3.705+k*1.19,3.969,1.561*s,1.082,.84,.04);
      p.box(0x5191aa,3.705+k*1.19,4.25,1.584*s,1.072,.22,.028)
    }
    p.box(navy,6.057,3.948,.704*s,.13,1.231,1.31);
    p.box(glass,6.127,3.948,.704*s,.051,1.02,1.156);
    p.box(0x548993,6.16,4.28,.704*s,.027,.24,1.145);
    p.beam(rubber,[6.19,3.49,s*.18],[6.19,4.034,s*1.1],.035);
    p.box(navy,4.15,2.795,s*1.531,1.77,1.067,.039);
    digits(p,4.15,2.8,s*1.561,s,'87',.172,white);
    p.box(orange,4.32,1.961,s*1.529,3.42,.51,.053);
    p.box(white,4.32,2.244,s*1.531,3.42,.088,.057);
    p.box(gold,-2.64,2.99,s*1.126,10.73,1.017,.045);
    p.box(white,-2.64,2.401,s*1.13,10.73,.161,.051);
    p.box(navy,-2.71,1.899,s*1.136,10.65,.66,.044);
    for(let j=0;j<11;j++){
      const x=-7.65+j*.949;
      p.box(navy,x,2.663,s*1.155,.021,1.94,.02);
      p.box(silver,x+.137,2.36,s*1.172,.137,.064,.019)
    }
    for(let j=0;j<5;j++){
      const x=-7.27+1.47*j,z=j<3?1.292:1.174;
      p.box(iron,x,3.883,s*z,1.335,.835,.051);
      for(let k=0;k<6;k++)p.box(metal,x,3.548+.121*k,s*(z+.034),1.286,.043,.038)
    }
    for(let k=0;k<3;k++)p.box(navy,.39+k*.521,2.973,s*1.162,.301,1.032,.031,0,0,-.36);
    p.box(orange,7,2.009,s*1.324,1.723,.571,.037);
    p.box(navy,8.365,2.356,s*.537,.092,.354,.643, s*.42);
    p.box(white,8.415,2.427,s*.537,.028,.105,.643,s*.42);
    p.cyl(0xfffac2,8.51,2.711+s*.144,0,.115,.08,'x');
    p.box(navy,8.79,1.52,s*1.12,.23,.42,.53);
    p.cyl(0xfffac2,8.927,1.535,s*1.12,.152,.078,'x');
    p.cyl(red,6.27,4.673,s*1.29,.086,.105,'x');
    p.box(navy,8.644,.561,s*.733,.258,.832,1.52,0,s*.12,.15);
    handrail(p,-8.52,2.66,1.565,s*1.545,8);
    handrail(p,6.1,8.572,1.566,s*1.534,2);
    ladder(p,7.988,1.09,1.582*s,1.65,s,silver);
    p.cyl(metal,1,4.65,s*.48,.226,.532);
    p.cyl(iron,1,4.93,s*.48,.174,.053);
    p.cyl(navy,3.9,5.127,s*.297,.14,.756,'x',10,.47);
    p.beam(signal,[8.58,1.56,s*1.48],[8.58,2.535,s*1.48],.068);
    p.box(signal,8.58,2.535,s*1.149,.071,.071,.691)
  }
  stripes(p,8.893,1.023,0,3.084,.465,9);
  for(let j=0;j<3;j++){
    const x=-6.996+1.517*j;
    p.cyl(metal,x,4.456,0,.713,.123,'y',20);p.cyl(iron,x,4.531,0,.627,.061,'y',20);
    for(let k=0;k<6;k++)p.box(metal,x,4.577,0,.065,.045,1.214,0,PI*k/6)
  }
  return p.build('Summit 87 • road diesel')
}
function streamline(engine){
  let p=new Parts(),L=engine?19:17,a=-L/2+.25,b=engine?2:L/2-.25,
    col=0xf5f9ff,nav=0x092648,accent=0x00b7d3;
  let stages=[[a,1,0,1.516,2.885,.429],[b,1,0,1.516,2.885,.429]];
  if(engine)stages.push([3.06,1,0,1.47,2.732,.41],[5.85,1,0,1.33,1.596,.38],[8.54,1,0,.834,.862,.305],[9.26,1.052,0,.451,.59,.216]);
  p.loft(stages,[col,col,col,nav,nav,nav,col,col],col);
  p.box(rubber,a-.128,2.361,0,.256,2.223,2.515);
  if(!engine)p.box(rubber,b+.128,2.361,0,.256,2.223,2.515);
  for(let s of [-1,1]){
    const z=s*1.526;
    p.box(nav,(a+b)/2,2.817,z,b-a,1.023,.044);
    p.box(accent,(a+b)/2,2.183,z,b-a,.217,.046);
    p.box(blue,(a+b)/2,1.874,z,b-a,.365,.048);
    p.box(nav,(a+b)/2,1.411,z,b-a,.231,.043);
    let n=engine?6:10;
    for(let j=0;j<n;j++){
      let x=a+1.97+j*(b-a-3.47)/(n-1);
      p.box(glass,x,2.836,z+s*.026,1.11,.772,.037);
      p.box(0x447492,x,3.077,z+s*.048,1.094,.241,.017);
    }
    for(let x of (engine?[a+.699]:[a+.698,b-.698])){
      p.box(blue,x,2.444,z+s*.027,.924,2.24,.05);
      p.box(glass,x,2.91,z+s*.071,.634,.81,.048);
      p.box(silver,x+.315,2.282,z+s*.069,.058,.269,.03)
    }
    if(engine){
      let pts=[[1.99,3.33,z],[3.069,3.291,s*1.494],[5.96,2.28,s*1.34],[1.99,2.305,z]];
      p.quad(nav,...(s<0?pts:pts.reverse()));
      for(let i=1;i<stages.length-1;i++){
        const [x,, ,w]=stages[i],[X,,,W]=stages[i+1],y=[0,2.183,2.135,2.017,1.589,1.403];
        p.beam(accent,[x,y[i],s*(w+.018)],[X,y[i+1],s*(W+.018)],.164,.06)
      }
      p.beam(nav,[6.109,2.324,s*1.049],[8.32,1.795,s*.575],.301,.181);
      p.beam(0xfffac2,[6.242,2.42,s*1.11],[8.292,1.906,s*.625],.135,.174);
    }
  }
  if(engine){
    p.loft([[2.51,3.168,0,1.111,.668,.169],[3.175,3.142,0,1.216,.592,.154],[5.85,2.35,0,1.081,.331,.118]],nav);
    p.loft([[1.98,.489,0,1.438,.821,.204],[5.87,.45,0,1.281,.893,.23],[8.72,.709,0,.761,.627,.196],[9.298,1.03,0,.36,.27,.087]],nav);
    p.box(0x36657e,4.131,3.412,0,2.11,.048,1.977,0,0,-.381);
    p.box(nav,4.14,3.447,0,2.19,.043,.069,0,0,-.381)
  }
  p.box(silver,a+3,3.938,0,3.77,.161,1.772);
  for(let j=0;j<7;j++)p.box(metal,a+2+j*.292,4.036,0,.109,.04,1.426);
  return p.build(engine?'Apex • streamlined power car':'Panorama saloon')
}
function tank(){
  const p=new Parts(),c=0xf02d16;
  p.cyl(c,0,2.717,0,1.369,11.38,'x',32);
  for(let s of [-1,1]){
    p.cyl(c,s*5.878,2.717,0,1.369,.381,'x',32,s===1?1:.84);
    p.cyl(c,s*6.073,2.717,0,1.137,.246,'x',32);
    p.cyl(0xb32114,s*6.201,2.717,0,.771,.054,'x',20);
    p.box(metal,s*4.819,1.513,0,1.881,.445,2.415);
    for(let x of [2.9,5.36])p.cyl(iron,x*s,2.717,0,1.399,.143,'x',32);
    p.cyl(white,4.962*s,2.717,0,1.381,.295,'x',32);
    p.box(iron,0,2.724,s*1.373,10.46,.339,.039);
    p.box(white,0,2.724,s*1.399,10.45,.095,.04);
    p.box(iron,1.64,2.797,s*1.429,.805,.805,.063,0,0,PI/4);
    p.box(signal,1.64,2.797,s*1.472,.637,.637,.033,0,0,PI/4);
    p.box(iron,1.64,2.9,s*1.497,.12,.31,.039);
    p.box(iron,1.64,2.586,s*1.497,.116,.095,.039);
    digits(p,-1.679,3.035,s*1.415,s,'04',.142,white);
    ladder(p,0,2.748,s*1.49,3.651,s,silver);
    handrail(p,-1.295,1.295,4.096,s*.714,2,iron)
  }
  p.box(metal,0,4.099,0,2.842,.095,1.622);
  p.cyl(iron,0,4.29,0,.431,.347).cyl(signal,0,4.491,0,.491,.118);
  return p.build('Pressure vessel')
}
function container(c){
  const p=new Parts();
  p.box(c,0,0,0,12,2.246,2.518);
  for(let s of [-1,1]){
    for(let i=-15;i<=15;i++)p.box(c,i*.378,0,s*1.282,.091,2.175,.091);
    for(let t of [-1,1]){
      p.box(c,0,1.066*t,s*1.275,12.104,.164,.155);
      p.box(iron,5.94*s,1.059*t,0,.184,.161,2.643);
      p.box(silver,6.029*s,0,t*.817,.088,2.145,.068);
      p.box(c,5.934*t,0,s*1.25,.216,2.182,.185)
    }
    p.box(white,3.76,0,1.345*s,2.835,1.155,.048);
    for(let j=0;j<3;j++)p.box(c,3.076+j*.64,0,1.382*s,.375,.886,.042,0,0,-.27)
  }
  return p.build('Corrugated container')
}
function freightCar(k,L){
  let p=new Parts();
  p.box(k==='caboose'?red:metal,0,1.32,0,L-.36,.17,3.01);
  for(let s of [-1,1]){
    if(k==='vault'){
      p.box(0x41526a,0,2.727,0,11.874,2.762,2.879);
      p.box(iron,0,2.684,s*1.462,3.114,2.629,.108);
      p.box(metal,0,2.684,s*1.53,2.738,2.313,.077);
      p.cyl(iron,0,2.666,s*1.609,1.031,.151,'z',16);
      p.cyl(signal,0,2.666,s*1.699,.78,.105,'z',16);
      p.cyl(iron,0,2.666,s*1.77,.612,.087,'z',16);
      for(let j=0;j<3;j++)p.box(silver,0,2.666,s*1.84,.121,1.131,.17,0,0,j*PI/3);
      for(let t of [-1,1])for(let j=0;j<4;j++){
        let x=t*(2.097+j*1.213);
        p.box(iron,x,2.704,s*1.467,.242,2.791,.175);
        for(let u of [1.693,3.775])p.cyl(silver,x,u,s*1.556,.063,.06,'z',6)
      }
      for(let t of [-1,1])p.box(signal,t*3.836,2.664,s*1.443,4.291,.29,.049);
      p.box(iron,0,4.169,0,11.99,.18,3.114)
    }else if(k==='hopper'){
      p.box(0x89432b,0,3.042,1.365*s,12.582,2.24,.149);
      p.box(0x783b29,s*6.255,3.042,0,.156,2.24,2.731);
      p.box(metal,0,4.186,s*1.39,12.718,.111,.18);
      for(let j=0;j<10;j++)p.box(metal,-6.137+j*1.357,2.954,1.467*s,.123,2.263,.114);
      p.box(iron,0,1.682,s*.967,12.245,1.174,.156,-s*.749);
      p.box(rubber,0,2.58,0,12.196,1.897,2.519);
    }else if(k==='caboose'){
      p.box(red,0,2.507,0,8.272,2.347,2.772);
      p.box(iron,0,3.72,0,8.721,.158,3.045);
      p.box(red,0,4.115,0,2.8,.89,2.721);
      p.box(iron,0,4.604,0,3.136,.158,2.91);
      p.box(glass,0,4.135,s*1.377,2.171,.518,.049);
      p.box(white,0,1.92,s*1.395,8.115,.248,.052);
      for(let x of [-2.725,0,2.725]){
        p.box(white,x,2.816,s*1.412,1.465,1.019,.088).box(glass,x,2.816,s*1.47,1.216,.844,.077);
        p.box(white,x,2.816,s*1.524,.076,.8,.082)
      }
      ladder(p,-4.014,2.487,1.553*s,3.684,s,iron);
      for(let t of [-1,1])handrail(p,t*4.269,t*5.385,1.423,s*1.432,2,white);
      p.cyl(iron,2.8,4,0,.221,1.014)
    }else{
      p.box(0xa02c1f,0,1.287,s*1.467,16.41,.306,.151);
      for(let j=0;j<7;j++)p.box(white,j*2.2-6.6,1.31,s*1.557,.409,.09,.023)
    }
  }
  if(k==='hopper'){
    let r=randomStream(65);
    for(let j=0;j<39;j++)p.gem(0x26303a,r()*10.492-5.25,3.482+r()*.414,r()*1.46-.73,.917,.521,.458,r()*5)
  }
  return p.build(k+' superstructure')
}
function railcar(kind){
  return cached(kind,()=>{
    const [L,,,wheel]=carSpecs[kind],heavy=kind==='diesel',bullet=['express','tail','coach'].includes(kind);
    let shell=heavy?diesel():bullet?streamline(kind!=='coach'):kind==='tanker'?tank():freightCar(kind,L);
    if(kind==='tail')shell.rotation.y=PI;
    let under=runningGear(L,heavy,kind==='express'||kind==='tail');
    if(kind==='tail')under.rotation.y=PI;
    let g=group(kind,under,shell);
    for(let s of [-1,1]){
      let truck=at(bogie(heavy),s*wheel,0,0);truck.name=s===1?'Front bogie':'Rear bogie';g.add(truck)
    }
    if(kind==='flat')for(let j of [0,1])g.add(at(container([0x037fa2,0xe7551b][j]),0,2.574+2.283*j,0));
    return g
  })
}
