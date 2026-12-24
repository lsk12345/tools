'use strict';
(()=>{
class Sound{
 constructor(){this.enabled=true;this.cool={}}
 start(){
  if(this.ctx){this.ctx.resume();return}
  const ac=this.ctx=new AudioContext();
  let out=this.out=ac.createGain();out.gain.value=.41;out.connect(ac.destination);
  this.noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  let arr=this.noise.getChannelData(0),rand=S.rnd(23);
  for(let j=0;j<arr.length;j++)arr[j]=rand()*2-1;
  this.tones=['sine','sine','sawtooth','triangle','square','noise','noise'].map((t,i)=>{
   let src,flt=ac.createBiquadFilter();
   if(t==='noise'){src=ac.createBufferSource();src.buffer=this.noise;src.loop=true}
   else{src=ac.createOscillator();src.type=t}
   flt.type=i===5?'bandpass':'lowpass';flt.frequency.value=[960,2800,392,450,1700,1480,4500][i];
   let gain=ac.createGain();gain.gain.value=0;src.connect(flt).connect(gain).connect(out);src.start();
   return {src,gain:gain.gain,flt};
  });
 }
 effect(key){
  if(!this.ctx||!this.enabled)return;
  const ac=this.ctx,t=ac.currentTime;
  if(this.cool[key]>t)return;
  this.cool[key]=t+.082;
  const [time,low,freq,end,vol]=({shot:[.19,81,3150,205,.83],tear:[.57,271,7663,394,.79],crunch:[.29,128,1623,136,.82],blast:[1.08,89,3658,76,1.31]})[key];
  for(let n=0;n<2;n++){
   let src=n?ac.createOscillator():ac.createBufferSource(),flt=ac.createBiquadFilter(),gain=ac.createGain();
   if(n){src.type=key==='tear'?'sawtooth':'sine';src.frequency.value=low;src.frequency.exponentialRampToValueAtTime(27,t+time)}
   else src.buffer=this.noise;
   flt.frequency.value=freq;flt.frequency.exponentialRampToValueAtTime(end,t+time);
   gain.gain.value=vol*(n?.56:1);gain.gain.exponentialRampToValueAtTime(.001,t+time);
   src.connect(flt).connect(gain).connect(this.out);src.start();src.stop(t+time);
  }
 }
 update(f,play){
  if(!this.ctx)return;
  const t=this.ctx.currentTime;
  this.out.gain.setTargetAtTime(this.enabled&&play?.39:0,t,.042);
  if(!play)return;
  let jet=f.id===0,rpm=(f.input.boost?1.2:f.throttle)*.75+f.speed()*.0014;
  let power=f.engines.filter(e=>e.live&&!e.failed).length/f.engines.length*(f.ended?0:.44+rpm*.4);
  const freq=[jet?86+rpm*88:43+rpm*37,jet?721+rpm*803:88+rpm*76,jet?63+rpm*72:39+rpm*40,jet?144+rpm*136:66+rpm*57,814];
  const volume=[.31*power, (jet?.055:.22)*power,(jet?.093:.22)*power,.14*power,.146*(f.stalled&&t%.71<.42&&t%.21<.14),.42*power+(f.ended?0:.00037*f.speed()),f.contact&&f.skid&&f.speed()>4?.35:0];
  this.tones.forEach(({gain,src,flt},i)=>{
   gain.setTargetAtTime(volume[i],t,.043);src.frequency?.setTargetAtTime(freq[i],t,.076);
   if(i===5)flt.frequency.setTargetAtTime(220+rpm*1322,t,.17);
  });
 }
}
S.Sound=Sound;
})();
