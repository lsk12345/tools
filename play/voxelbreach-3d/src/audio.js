'use strict';
let context,masterVolume,noiseSource,roar;
const soundTimes={};
function unlock(){
 if(studio||state.muted)return;
 if(!context){
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  context=new Audio();masterVolume=context.createGain();masterVolume.gain.value=.47;
  let limiter=context.createDynamicsCompressor();masterVolume.connect(limiter);limiter.connect(context.destination);
  noiseSource=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
  let a=noiseSource.getChannelData(0),random=rng(9413);
  for(let i=0;i<a.length;i++)a[i]=random()*2-1;
  let source=context.createBufferSource(),filter=context.createBiquadFilter();
  source.buffer=noiseSource;source.loop=true;filter.type='lowpass';filter.frequency.value=547;
  roar=context.createGain();roar.gain.value=0;source.connect(filter);filter.connect(roar);roar.connect(masterVolume);source.start()
 }
 if(context.state==='suspended')context.resume().catch(()=>{})
}
function ambient(){
 if(!context)return;
 const power=state.paused||state.muted?0:1;
 masterVolume.gain.setTargetAtTime(.47*power,context.currentTime,.05);
 roar.gain.setTargetAtTime(power*(.017+(state.night?.106:0)+Math.min(1,fires.length*.17)*(.29+.05*cos(now()*17))),context.currentTime,.13)
}
function sound(name,volume=1){
 if(studio||state.muted||!context)return;
 const at=context.currentTime;
 if(at-(soundTimes[name]??-1)<.065)return;
 soundTimes[name]=at;
 function pulse(f1,f2,duration,level,noise=false,delay=0,wave='sine'){
  let src=noise?context.createBufferSource():context.createOscillator(),g=context.createGain(),t=at+delay;
  const last=t+duration;
  let freq=src.frequency;
  if(noise){
   let filter=context.createBiquadFilter();filter.type='lowpass';filter.Q.value=.69;
   freq=filter.frequency;src.buffer=noiseSource;src.connect(filter);filter.connect(g)
  }else{src.type=wave;src.connect(g)}
  freq.setValueAtTime(f1,t);freq.exponentialRampToValueAtTime(f2,last);
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(level*volume,t+.004);g.gain.exponentialRampToValueAtTime(.0001,last);
  g.connect(masterVolume);src.start(t);src.stop(last+.01)
 }
 if(name==='whip'){
  pulse(238,1410,.32,.27,false,0,'triangle');pulse(570,8430,.45,.74,true);pulse(12643,470,.34,.87,true,.135)
 }else if(name==='wood'){
  for(let j=0;j<6;j++){pulse(1680+j*391,229,.17,.57,true,j*.039);pulse(341+j*36,111,.139,.24,false,j*.036,'triangle')}
 }else if(name==='fall'){
  pulse(518,96,1.51,1.48,true);
  for(let j=0;j<6;j++)pulse(164+j*83,43,.36,.238,false,.076*j,'triangle')
 }else if(name==='fuse')pulse(1648,3456,1.19,.68,true);
 else{
  pulse(name==='boom'?143:87,27,.897,1.03);pulse(4914,87,.771,1.11,true);pulse(431,38,1.87,2.57,true,.019);
  pulse(74,39,.81,.64,false,.17)
 }
}
