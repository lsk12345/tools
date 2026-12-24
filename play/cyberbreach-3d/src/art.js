'use strict';
const T=THREE, v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), pi=Math.PI, tau=pi*2;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), mix=(a,b,t)=>a+(b-a)*t;
function seed(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}
function surface(w,h,paint){
 const c=document.createElement('canvas'); c.width=w;c.height=h;
 const b=c.getContext('2d');paint(b,w,h);return c;
}
function poly(b,p,c,stroke=0){
 b.beginPath();for(let i=0;i<p.length;i+=2)b.lineTo(p[i],p[i+1]);b.closePath();
 if(stroke){b.lineWidth=stroke;b.strokeStyle=c;b.stroke()}else{b.fillStyle=c;b.fill()}
}
function label(b,s,x,y,size,fill,font='Arial Black, sans-serif',align='left'){
 b.textAlign=align;b.fillStyle=fill;b.font='900 '+size+'px '+font;b.fillText(s,x,y);
}
function streak(b,x,y,u,w,h,c){poly(b,[x,y,x+w,y,x+w-u,y+h,x-u,y+h],c)}
function fox(b,x,y,s){
 b.save();b.translate(x,y);b.scale(s,s);
 const white='#fffcef',red='#f51657',dk='#39052f',shade='#ffb6d7';
 for(let i=0;i<2;i++){
  b.scale(-1,1);
  poly(b,[-4,-124,59,-130,189,-230,168,-48,192,1,172,70,121,128,61,158,25,201,-4,202],dk);
  poly(b,[-1,-115,65,-120,176,-211,157,-47,182,2,162,63,113,118,53,151,23,192,-1,194],i?white:shade);
  poly(b,[65,-95,166,-189,133,-39,129,-103,99,-71],red);
  poly(b,[99,-83,153,-161,130,-98,133,-119],dk);
  poly(b,[0,-100,48,-74,19,-54,0,-8],red);
  poly(b,[0,-71,23,-68,0,-42],white);
  poly(b,[172,-5,109,-45,45,-14,18,33,79,-6,115,-8],red);
  poly(b,[22,54,64,11,160,0,131,17,93,63,59,65],dk);
  poly(b,[39,50,76,26,122,20,83,49],red);
  poly(b,[85,25,73,51,64,34],white);
  poly(b,[164,34,111,66,53,81,39,118,73,91,142,72],red);
  poly(b,[104,94,62,121,21,134,41,147,81,116],red);
  poly(b,[-1,109,19,117,0,134],dk);
  poly(b,[-1,149,38,143,17,163,-1,169],dk);
 }
 b.restore()
}
const art={};
art.mask=surface(1536,640,(b,w,h)=>{
 const g=b.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#570028');g.addColorStop(.38,'#fe0960');g.addColorStop(.72,'#ad034f');g.addColorStop(1,'#43032b');
 b.fillStyle=g;b.fillRect(0,0,w,h);
 for(let k=0;k<12;k++)streak(b,200*k,0,470,k%2?98:40,h,k%2?'#ff126b':'#770036');
 for(let j=0;j<30;j++)streak(b,850+j*28,0,480,3,h,'#ff648466');
 b.fillStyle='#2c0728';b.beginPath();b.arc(357,321,265,0,tau);b.fill();
 for(let j=0;j<9;j++){b.lineWidth=j===1?6:2;b.strokeStyle='#ff728d';b.beginPath();b.arc(357,321,257+8*j,0,tau);b.stroke()}
 for(let j=0;j<15;j++)streak(b,50,235+16*j,5,630,5,'#f01460');
 fox(b,353,347,1.17);
 b.save();b.translate(630,70);b.transform(1,-.025,-.13,1,0,0);
 label(b,'夜 狐',34,356,333,'#4a002a','Hiragino Sans GB, sans-serif');
 label(b,'夜 狐',26,345,333,'#fff3ee','Hiragino Sans GB, sans-serif');
 b.restore();
 b.fillStyle='#440225';b.fillRect(645,443,762,98);
 label(b,'N I G H T   F O X',1022,517,76,'#fff7de','Arial Black, sans-serif','center');
 for(let j=0;j<7;j++)streak(b,650+j*28,55,25,16,33,'#ffd6d5');
 label(b,'東京    •    2 0 9 9',1400,88,42,'#ffd5d1','sans-serif','right');
 for(let j=0;j<h;j+=5){b.fillStyle='#22002232';b.fillRect(0,j,w,1)}
});
art.skyport=surface(1536,640,(b,w,h)=>{
 const g=b.createLinearGradient(0,0,0,h);g.addColorStop(0,'#087dff');g.addColorStop(1,'#050b44');b.fillStyle=g;b.fillRect(0,0,w,h);
 for(let j=0;j<36;j++)streak(b,j*61,0,280,j%4===1?25:4,h,'#22e9ff48');
 b.save();b.translate(300,323);
 for(let j=0;j<3;j++){b.rotate(tau/3);poly(b,[0,-253,166,31,98,31,0,-133,-55,-36,-129,-36],'#cbffff')}
 b.restore();
 label(b,'空 港',560,369,305,'#e9ffff','Hiragino Sans GB, sans-serif');
 label(b,'S K Y P O R T',582,523,109,'#7dffff');
 for(let j=0;j<h;j+=6){b.fillStyle='#0d146644';b.fillRect(0,j,w,2)}
});
art.pier=surface(256,1024,(b,w,h)=>{
 b.fillStyle='#0c1439';b.fillRect(0,0,w,h);
 b.strokeStyle='#ff2974';b.lineWidth=10;b.strokeRect(6,6,244,1012);
 for(let j=0;j<4;j++)label(b,'超高速線'[j],128,212+224*j,184,'#ff4d92','Hiragino Sans GB,sans-serif','center');
 for(let j=0;j<8;j++)streak(b,44+25*j,932,19,13,39,'#ff3377');
});
art.pad=surface(512,512,(b,w,h)=>{
 b.fillStyle='#20334a';b.fillRect(0,0,w,h);
 b.strokeStyle='#435366';b.lineWidth=2;
 for(let i=0;i<w;i+=64){b.strokeRect(i,0,64,h);b.strokeRect(0,i,w,64)}
 b.translate(256,256);b.lineWidth=11;
 for(let i=0;i<44;i++){b.rotate(tau/44);b.fillStyle=i%11===0?'#ffce69':'#64ffff';b.fillRect(-11,-244,22,11)}
 b.strokeStyle='#ffb432';b.beginPath();b.arc(0,0,193,0,tau);b.stroke();
 label(b,'H',0,89,245,'#fffad3','Arial Black, sans-serif','center')
});
art.panels=surface(512,1024,(b,w,h)=>{
 const r=seed(8);
 for(let y=0;y<h;y+=16){
  b.fillStyle='#030611';b.fillRect(0,y,w,16);
  let l=r()*.65;
  for(let x=0;x<w;x+=10){
   let k=r()<.62?r()*.6:.01;
   let n=(l+k)*(.12+r()*.86)*255;
   b.fillStyle='rgb('+n+','+n+','+n+')';b.fillRect(x,y+2,8,10);
   if(r()<.28){b.fillStyle='#000000b0';b.fillRect(x,y+6,8,3)}
  }
 }
});
art.glow=surface(128,128,b=>{
 const g=b.createRadialGradient(64,64,0,64,64,64);
 ['#ffffffff','#ffffff66','#ffffff22','#ffffff08','#ffffff00'].forEach((c,i)=>g.addColorStop([0,.05,.22,.53,1][i],c));b.fillStyle=g;b.fillRect(0,0,128,128)
});
