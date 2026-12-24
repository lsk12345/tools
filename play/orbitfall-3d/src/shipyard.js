'use strict';
(()=>{
const {turn,PI,sin,cos,V,Q,shape,add,randomStream,group,box,shell,cyl,sphere,tube,hoop,radial,register,band,R,step}=Orbit;
const half=PI/2;
function hatch(z,r=1){
  group([0,0,z],undefined,()=>{
    cyl([0,0,0],1,.35,'carbon',12);
    cyl([0,0,.17],.89,.22,'steel',12);
    cyl([0,0,.31],.71,.11,'graphite',12);
    hoop([0,0,.355],.67,.033,'ice',undefined,16);
    cyl([0,0,.38],.49,.06,'glass',8);
    box([0,0,.42],[.77,.06,.038],'steel');
    radial(8,.925,.18,i=>box([0,0,0],[.21,.16,.26],i%2?'pearl':'stripe'));
  },[r,r,r]);
}
function bell(r,z){
  group([0,0,z],undefined,()=>{
    cyl([0,0,0],.78,.86,'graphite',16,undefined,1.28);
    cyl([0,0,.32],1.03,.12,'steel');
    cyl([0,0,.44],.82,.05,'glass');
    hoop([0,0,.47],.78,.06,'ice',undefined,16);
    cyl([0,0,.48],.53,.09,'exhaust',12);
    cyl([0,0,.54],.33,.04,'snow',12);
  },[r,r,r]);
}
register('ring',()=>{
  band(0,3.2,0,3.9,'graphite',.999);
  band(0,3.54,0,3.38,'pearl',.956);
  for(const s of [-1,1]){
    band(0,2.9,s*1.84,.46,'steel',.89);
    band(0,.97,s*2.08,.18,'carbon',.975);
    band(1.03,1.04,s*1.91,.7,'porcelain',.916);
    band(-1,1.03,s*1.88,.69,'pearl',.925);
    band(1.77,.41,s*1.52,1.13,'porcelain',.942);
    band(-1.72,.32,s*1.26,.97,'steel',.957);
    band(-1.36,.17,s*2.22,.09,'paint',.92);
    band(1.53,.14,s*2.24,.12,'foil',.95);
    band(.99,1.32,s*2.22,.12,'paint',.19,-.275);
    band(-.71,.21,s*2.22,.07,'graphite',.55,-.09);
    for(let j=-3;j<=3;j++){
      let a=j*step*.128;
      group([sin(a)*R,cos(a)*R-R,s*2.171],[0,0,-a],()=>{
        box([0,0,0],[.365,.52,.06],'glass');
        box([0,0,s*.042],[.294,.31,.04],j==-3?'sodium':'ice');
        if(j>0)box([0,.97,s*.107],[.183,.61,.09],'graphite');
      });
    }
  }
  band(1.78,.16,0,1.95,'carbon',.98);
  for(const j of [-1,0,1]){
    box([j*1.05,1.9,0],[.89,.13,1.64],j?'steel':'pearl',[0,0,-j*.076]);
    box([j*1.05,2,.2],[.62,.07,.76],'graphite');
  }
  for(const s of [-1,1]){
    box([s*1.69,1.89,0],[.15,.23,3.79],'foil',[0,0,-s*.117]);
    box([s*1.45,-1.89,0],[.14,.2,3.36],'pearl',[0,0,-s*.117]);
  }
});
function drum(radius,length,n,style){
  cyl([0,0,0],radius*.98,length,'graphite',n);
  radial(n,radius*.97,0,i=>{
    const w=radius*turn/n;
    shell([0,0,0],[w*.92,.18*radius,length*.77],i%4===0?style:'porcelain');
    box([0,.095*radius,-length*.21],[w*.95,.046*radius,.54],i%2?'paint':'stripe');
    box([0,.105*radius,length*.147],[w*.77,.05*radius,length*.26],i%2?'pearl':'steel');
    if(i%2===0){
      box([0,.145*radius,length*.147],[w*.53,.05*radius,length*.155],'glass');
      box([0,.174*radius,length*.19],[w*.46,.03*radius,length*.046],'ice');
    }else{
      tube([-.16*w,.125*radius,-.34*length],[-.16*w,.125*radius,.32*length],.056,'foil');
    }
  },.5);
  for(const s of [-1,1]){
    cyl([0,0,length*s*.441],radius*1.055,length*.06,'steel',n);
    cyl([0,0,length*s*.411],radius*1.066,length*.02,'pearl',n);
    cyl([0,0,length*s*.495],radius*.939,length*.057,'pearl',n);
  }
}
register('hub',()=>{
  drum(2.7,5.4,12,'paint');
  radial(6,2.9,0,i=>{
    cyl([0,0,0],1.22,1.38,'graphite',12,[half,0,0]);
    cyl([0,.37,0],1.3,.37,'pearl',12,[half,0,0]);
    group([0,.71,0],[-half,0,0],()=>hatch(0,1.16));
  });
  for(const s of [-1,1])group([0,0,s*2.86],[0,s<0?PI:0,0],()=>hatch(0,2.15));
});
register('wing',()=>{
  const w=11,h=4.6;
  box([0,0,-.09],[w,h,.16],'carbon');
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
    box([(j-3.5)*1.36,(k-1.5)*1.11,.015],[1.332,1.085,.054],(j+k)%3?'crystal':'cobalt');
  }
  for(let j=-4;j<=4;j++)box([j*1.366,0,.04],[j%2?.027:.058,h,.052],j%2?'steel':'foil');
  for(let i=-2;i<=2;i++)box([0,i*1.126,.045],[w,i===0?.081:.038,.058],'pearl');
  for(const s of [-1,1]){
    box([0,h*s/2,0],[w+.1,.093,.22],'foil');
    tube([-5.5,1.16*s,-.18],[5.5,1.16*s,-.18],.064);
    tube([-5.3,0,-.34],[0,s*2.29,-.18],.051,'pearl');
    tube([0,s*2.29,-.18],[5.3,0,-.34],.051,'pearl');
    box([s*5.49,0,0],[.14,h+.04,.29],'pearl');
    for(let j=-1;j<=1;j++)box([s*5.48,2.16*j,.03],[.23,.36,.31],'graphite');
  }
  tube([-5.6,0,-.21],[5.6,0,-.21],.18,'graphite',10);
});
register('lab',()=>{
  drum(2.24,8.25,12,'pearl');
  for(const s of [-1,1])group([0,0,s*4.34],[0,s<0?PI:0,0],()=>{
    cyl([0,0,.21],2,.62,'porcelain',12,undefined,.75);hatch(.58,1.42);
  });
  radial(4,2.48,-.65,()=>{shell([0,0,0],[.92,.45,2.81],'steel');box([0,.246,.52],[.64,.05,.78],'graphite')});
});
register('pod',()=>{
  cyl([0,0,0],1.49,4,'foil',20);
  for(const s of [-1,1]){
    sphere([0,0,s*1.93],[1.485,1.485,1.22],'porcelain',16);
    for(const [z,r,d,mat] of [[1.47,1.53,.31,'graphite'],[1.7,1.56,.11,'pearl'],[2,1.52,.28,'paint'],[2.48,1.39,.18,'steel'],[3.18,.47,.24,'graphite'],[3.33,.4,.12,'sodium']]){
      cyl([0,0,s*z],r,d,mat,20);
    }
  }
  cyl([0,0,0],1.502,1.23,'porcelain',20);
  radial(8,1.495,0,i=>{
    box([0,0,0],[.136,.21,4.36],i%2?'pearl':'steel');
    if(i%2)box([0,.11,0],[.42,.18,.61],'graphite');
  });
});
register('cupola',()=>{
  cyl([0,0,-.71],2.12,1.17,'pearl',12);
  cyl([0,0,-.78],2.16,.58,'graphite',12);
  cyl([0,0,-.31],2.18,.12,'paint',12);
  cyl([0,0,.55],1.99,1.36,'glass',12,undefined,.62);
  radial(12,1.61,.55,()=>{
    box([0,0,0],[.146,.22,1.63],'porcelain',[.51,0,0]);
    box([0,.41,-1.13],[.54,.26,.42],'steel');
  });
  cyl([0,0,1.25],1.31,.18,'pearl',12);
  cyl([0,0,1.39],1.09,.12,'glass',12);
  hoop([0,0,1.45],1.02,.033,'ice');
  radial(6,.5,1.47,()=>box([0,0,0],[.047,1,.04],'steel'));
});
function girder(len,width,n){
  const d=width*.5;
  box([0,0,0],[width*.49,width*.49,len],'graphite');
  radial(4,0,0,(side)=>{
    tube([d,d,-len/2],[d,d,len/2],.116,'pearl');
    for(let i=0;i<n;i++){
      const a=len*(i/n-.5),b=a+len/n,t=(i+side)%2?d:-d;
      tube([t,d,a],[-t,d,b],.078,'steel');
      tube([-d,d,a],[d,d,a],.047,'pearl');
    }
    if(side%2)tube([0,d*.66,-len/2],[0,d*.66,len/2],.09,'foil');
  });
  for(let j=-1;j<=1;j++)shell([0,0,j*(len*.5-.14)],[width+.34,width+.34,.28],j?'steel':'porcelain');
}
register('truss',()=>girder(8.4,1.59,5));
register('spoke',()=>{
  girder(8.9,1.24,5);
  box([0,.67,0],[1.27,.12,6.48],'porcelain');
  for(let s of [-1,1]){
    box([s*.67,0,0],[.15,1.31,3.9],'pearl');
    box([0,.75,s*2.65],[1.3,.09,.57],'paint');
    box([0,.75,s*1.78],[1.3,.09,.21],'graphite');
  }
});
function dish(){
  cyl([0,0,0],.54,.48,'foil');
  cyl([0,0,.42],.54,.36,'porcelain',24,undefined,3.5);
  const bowl=shape('reflector',()=>{
    let pts=[new THREE.Vector2(.06,0),new THREE.Vector2(.67,.03),new THREE.Vector2(1.32,.17),new THREE.Vector2(1.98,.44),new THREE.Vector2(2.36,.68),new THREE.Vector2(2.36,.59),new THREE.Vector2(1.39,.03),new THREE.Vector2(.67,-.09),new THREE.Vector2(.06,-.09)];
    pts.reverse();
    const g=new THREE.LatheGeometry(pts,32).rotateX(half);
    // Equal angle weighting on the thin rolled lip keeps both sides facing out.
    for(let j=0;j<=32;j++){
      const a=j*turn/32;
      for(const [row,t] of [[3,-PI/6],[4,1.067]]){
        g.attributes.normal.setXYZ(9*j+row,sin(a)*cos(t),-cos(a)*cos(t),sin(t));
      }
    }
    return g;
  });
  add(bowl,'porcelain',[0,0,.56],[1,1,1]);
  hoop([0,0,1.24],2.345,.047,'steel',undefined,32);
  radial(4,0,0,()=>tube([0,2.22,1.18],[0,.12,2.3],.049,'graphite'));
  cyl([0,0,2.31],.24,.51,'foil',10);cyl([0,0,2.61],.14,.15,'beacon',8);
}
register('relay',()=>{
  girder(6,1,5);cyl([0,0,2.99],.91,.56,'steel',12);
  group([0,0,3.34],[.3,-.45,0],dish);
  for(let s of [-1,1]){
    box([s*.71,0,.3],[.35,.97,2.22],'pearl');
    tube([s*.8,0,.61],[s*1.32,0,4.71],.055,'steel');
    sphere([s*1.32,0,4.71],[.088,.088,.118],'beacon',8);
  }
});
function cockpit(z,r=1){
  group([0,0,z],undefined,()=>{
    shell([0,0,0],[2.85,1.82,3.81],'porcelain');
    shell([0,.31,-.77],[2.63,1.75,2.49],'graphite',[-.19,0,0]);
    shell([0,.45,-.9],[2.73,1.44,2.46],'glass',[-.19,0,0]);
    shell([0,1.12,-.29],[2.38,.21,1.49],'pearl',[-.19,0,0]);
    box([0,.27,-2.115],[.12,.93,.14],'steel',[-.19,0,0]);
    for(const s of [-1,1]){
      box([s*1.381,.48,-.94],[.12,.09,1.91],'ice',[-.19,0,0]);
      box([s*.98,-.39,-1.945],[.54,.166,.1],'snow');
    }
  },[r,r,r]);
}
register('shuttle',()=>{
  shell([0,-.71,0],[3.74,1.62,10.12],'graphite');
  cockpit(-4.68,1.27);
  for(let i=-1;i<=1;i++){
    shell([0,.32,i*2.21+.91],[3.54,3.28,2.06],i===0?'paint':'foil');
    for(let j=-1;j<=1;j++)box([0,1.951,i*2.21+.91+j*.451],[3.07,.098,.18],'copper');
    for(let s of [-1,1])box([0,.26,i*2.21+.91+s*.93],[3.73,3.46,.16],'steel');
  }
  for(const s of [-1,1]){
    shell([2.12*s,-.46,.35],[1.22,1.98,9.71],'porcelain');
    shell([s*3.14,-.87,2.51],[3.8,.58,3.9],'pearl',[0,s*-.42,0]);
    shell([s*4.11,-.55,3.47],[1.41,1.59,5.07],'steel');
    shell([s*4.11,-.41,3.37],[1.52,1.66,2.14],'porcelain');
    shell([s*4.11,-.41,4.13],[1.54,1.69,.44],'paint');
    shell([s*4.11,1.03,4.73],[.26,2.65,1.84],'porcelain',[.56,0,-.23*s]);
    box([s*4.42,2.08,5.4],[.21,.3,.91],'beacon');
    group([s*4.11,-.55,6],undefined,()=>bell(.79,0));
    group([s*1.37,-.17,5.03],undefined,()=>bell(1.13,0));
    for(let j=0;j<5;j++)box([2.12*s,.56,j*.41-3.76],[.81,.06,.214],'graphite');
    box([s*2.75,-.27,-2],[.086,.27,3.73],'paint');
  }
  shell([0,0,4.62],[4.43,3.24,1.295],'pearl');
  box([0,1.15,5.28],[2.41,.22,.06],'graphite');
  box([0,1.15,5.33],[1.47,.11,.04],'ice');
});
register('corvette',()=>{
  shell([0,0,0],[2.82,2.47,15.11],'graphite');
  shell([0,.32,-4.72],[3.13,2.01,8.51],'pearl');
  shell([0,1.28,-.17],[2.53,1.13,6.86],'steel');
  cockpit(-1.6,.79);
  shell([0,-.11,4.49],[4.39,3.47,5.38],'pearl');
  shell([0,1.25,4.24],[2.52,1.77,4.51],'graphite');
  for(let i=0;i<7;i++)box([0,2.18,2.82+i*.46],[1.98,.14,.25],'steel');
  for(const s of [-1,1]){
    shell([s*1.56,.07,-5.68],[1.05,1.58,9.99],'porcelain');
    box([s*1.56,.88,-6.43],[.69,.04,5.13],'paint');
    for(const z of [-10.72,-4.92,-4.33])box([s*1.56,.061,z],[1.09,1.61,.24],'graphite');
    box([s*1.57,.14,-10.88],[.63,.29,.12],'ice');
    shell([s*3.38,0,.53],[2.7,1.19,10.21],'pearl',[0,s*.49,0]);
    shell([s*2.89,.37,3.14],[2.33,1.89,7.34],'graphite');
    shell([s*4.27,.05,3.69],[1.89,2.18,8.51],'porcelain');
    for(let z of [.84,1.34,6.32])shell([s*4.27,.05,z],[1.94,2.23,.29],'paint');
    for(let i=0;i<6;i++)box([s*4.27,1.14,2.38+i*.42],[1.36,.11,.26],'steel');
    shell([s*2.76,1.71,5.07],[.43,3.37,1.63],'steel',[.48,0,-.41*s]);
    sphere([s*3.42,3.23,5.83],[.13,.14,.16],'beacon',8);
    group([s*4.27,.05,8],undefined,()=>bell(1.06,0));
    group([s*1.18,.13,7.46],undefined,()=>bell(1.22,0));
    box([s*1.41,1.69,1],[.088,.12,1.53],'ice');
    tube([s*.73,1.86,3.27],[s*.75,3.51,3.65],.065,'steel');
  }
  shell([0,.46,-8.11],[1.93,1.87,2.87],'steel');
  box([0,1.44,-7.83],[1.13,.104,2.81],'graphite');
});
register('tug',()=>{
  shell([0,0,0],[2.2,2.07,2.4],'stripe');
  group([0,0,-.86],[0,PI,0],()=>hatch(0,.98));
  shell([0,.35,-.46],[2.26,1.21,1.34],'glass');
  shell([0,1.04,-.42],[2.25,.22,1.34],'porcelain');
  for(let s of [-1,1]){
    cyl([s*1.23,-.08,.21],.47,2.37,'pearl',12);
    group([s*1.23,-.08,1.4],undefined,()=>bell(.49,0));
    tube([1.18*s,-.53,0],[s*2.13,-.65,-1.11],.157,'graphite');
    tube([2.13*s,-.65,-1.11],[s*1.94,.06,-2.51],.127,'stripe');
    sphere([2.13*s,-.65,-1.11],[.32,.32,.32],'steel');
    for(let j of [-1,1])box([s*1.94+j*.193,.07,-2.51],[.15,.32,.57],'graphite',[0,-j*.21,0]);
  }
  hatch(1.2,.84);
});
register('turret',()=>{
  for(let [y,d,h,c] of [[-1,2.1,.43,'graphite'],[-.68,1.94,.23,'foil'],[-.42,1.81,.36,'steel']])cyl([0,y,0],d,h,c,16,[-half,0,0]);
  shell([0,.51,0],[3.17,1.65,2.22],'pearl');
  group([0,.86,0],[-.26,.3,0],()=>{
    shell([0,0,-.24],[1.93,1.71,2.97],'graphite');
    for(let s of [-1,1]){
      shell([s*.62,0,2.45],[.65,.64,5.85],'steel');
      box([s*.62,.328,2.45],[.37,.068,5.64],'ice');
      for(let j of [1.12,1.47,2.34,2.62,4.98])shell([s*.62,0,j],[.79,.78,.18],j>4?'paint':'pearl');
      shell([s*1.12,.09,-.44],[.84,1.81,2.63],'porcelain');
    }
    box([0,.99,-.52],[1.12,.57,1.18],'steel');
    box([0,1,.09],[.77,.24,.11],'beacon');
  });
});
register('satellite',()=>{
  shell([0,0,0],[2.09,1.87,2.76],'foil');
  for(let s of [-1,1]){
    box([0,0,1.31*s],[2.14,1.92,.18],'pearl');
    tube([0,0,0],[s*6.11,0,0],.092,'steel');
    for(let j=0;j<4;j++){
      box([s*(2.14+j*1.19),0,.12],[1.16,2.18,.08],j%2?'cobalt':'crystal');
      box([s*(2.14+j*1.19),0,.166],[1.16,.034,.02],'pearl');
    }
    for(let t of [-1,1])box([3.927*s,t*1.08,.1],[4.91,.08,.11],'pearl');
    tube([s*.94,.67,0],[s*1.17,.86,2.51],.037,'steel');
  }
  group([0,0,1.39],[.45,0,0],dish,[.57,.57,.57]);bell(.69,-1.75);
});
register('capsule',()=>{
  cyl([0,0,0],2.26,3.51,'porcelain',24,undefined,.41);
  cyl([0,0,-1.63],2.33,.54,'graphite',24,undefined,.975);
  cyl([0,0,-1.28],2.19,.27,'paint',24,undefined,.945);
  sphere([0,0,-1.86],[2.3,2.3,.41],'basalt',20);
  radial(8,1.63,-.04,i=>{
    group([0,0,0],[.366,0,0],()=>{
      shell([0,0,0],[.79,.11,.94],i%2?'steel':'pearl');
      box([0,.06,.13],[.56,.063,.51],'glass');
      box([0,.095,.32],[.45,.02,.081],'ice');
      box([0,0,-.91],[.51,.13,.29],'graphite');
    });
  });hatch(1.74,.98);
});
function rock(seed,detail){
  const rnd=randomStream(seed);
  return shape('ore'+seed,()=>{
    const geo=new THREE.IcosahedronGeometry(1,detail),p=geo.attributes.position,v=new V();
    const dents=Array.from({length:17},()=>[new V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),.088+rnd()*.43]);
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j);const {x,y,z}=v;
      let r=1+.14*sin(y*5+cos(x*4))*cos(4*z)+.063*sin(11*x+8*z)*sin(8*y)+.04*cos(37*x+5*y)*cos(33*z);
      for(const [d,w] of dents){let a=v.distanceTo(d)/w;if(a<1.17)r+=w*(a>.94?.13*(1.17-a):-.54*(.94-a));}
      p.setXYZ(j,x*r*1.14,y*r*.93,z*r);
    }
    geo.computeVertexNormals();return geo;
  });
}
register('rock',()=>{
  add(rock(92,13),'stone',[0,0,0],[4.6,4.26,4.05]);
  const rand=randomStream(32);
  for(let j=0;j<49;j++){
    let p=new V(rand()-.5,rand()-.5,rand()-.5).normalize(),r=.24+rand()*.72;
    add(rock(77,1),j%5?'basalt':'nickel',[p.x*4.76,p.y*3.57,p.z*3.67],[r,r*.79,r],[rand(),rand(),rand()]);
  }
});
register('fin',()=>{
  for(let s of [-1,1]){
    box([s*1.39,0,0],[.185,7.89,.25],'steel');
    for(let j=0;j<=6;j++)box([0,s*.58*j,-.08],[2.68,.145,.16],'graphite');
  }
  for(let i=-7;i<=7;i++)box([i*.178,0,.07],[.14,7.74,.21],i%3?'pearl':'steel');
  for(let j of [-1,0,1])box([0,j*3.77,.12],[3,.19,.29],j?'foil':'porcelain');
});
register('wreck',()=>{
  const rand=randomStream(71);
  for(let j=0;j<9;j++){
    group([rand()*2-1,rand()*2-1,rand()*2-1],[rand()*3,rand()*3,rand()*3],()=>{
      const c=['steel','copper','pearl','crystal','graphite'][j%5];
      let a=[0,0,0];for(let i=0;i<4;i++){
        let b=[a[0]+.66,a[1]+rand()-.5,a[2]+rand()-.5];
        tube(a,b,.098,i%2?'steel':'foil');a=b;
        box(a,[.86,.069,.39+.42*rand()],c,[.18*i,.14*i,rand()-.5]);
      }
    });
  }
});
register('chip',()=>add(rock(42,1),'basalt',[0,0,0],[1,1,1]));
register('collar',()=>{drum(1.67,3.74,8,'paint');hatch(1.96,1.45)});
register('mine',()=>{cyl([0,0,0],.43,.63,'paint',8);bell(.38,.32);radial(4,.51,-.26,()=>box([0,0,0],[.19,.41,.57],'steel'))});
Orbit.models={
 ring:'Centrifuge_Habitat_Ring_Segment',hub:'Hex_Pressurized_Docking_Hub',wing:'Photovoltaic_Solar_Wing_Array',
 lab:'Orbital_Science_Lab_Module',pod:'Cryogenic_Propellant_Tank_Pod',cupola:'Cupola_Observation_Dome',
 relay:'Deep_Space_Relay_Antenna_Truss',shuttle:'Heavy_Cargo_Space_Shuttle',corvette:'Patrol_Corvette_Frigate',
 tug:'EVA_Repair_Tug_Pod',turret:'Orbital_Defense_Rail_Turret',satellite:'Recon_Communications_Satellite',
 capsule:'Escape_Reentry_Capsule',rock:'Metallic_Iron_Asteroid_Large',fin:'Station_Radiator_Fin_Panel',wreck:'Twisted_Hull_Debris_Cluster'
};
})();
