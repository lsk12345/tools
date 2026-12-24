'use strict';
// Short filtered noise bursts, metal resonances and impact envelopes.
class SoundField{
 constructor(ctx){
  this.ctx=ctx;this.bus=ctx.createGain();
  this.bus.gain.value=.76;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-13;limiter.ratio.value=7;limiter.attack.value=.002;
  this.bus.connect(limiter);limiter.connect(ctx.destination);
  this.rand=seed(33);this.noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const a=this.noise.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=this.rand()*2-1;
  this.shower=ctx.createGain();this.shower.gain.value=.065;this.shower.connect(this.bus);
  const wind=ctx.createBufferSource(),band=ctx.createBiquadFilter();band.type='lowpass';band.frequency.value=2800;
  wind.buffer=this.noise;wind.loop=true;wind.connect(band);band.connect(this.shower);wind.start();
  this.last={}
 }
 weather(dusk,t){this.shower.gain.setTargetAtTime(dusk?.002:.071,t,.25)}
 tone(time,frequency,end,duration,level,wave='sine',pos=0){
  const ctx=this.ctx,g=ctx.createGain(),source=ctx.createOscillator(),pan=ctx.createStereoPanner();
  pan.pan.value=pos;source.type=wave;source.frequency.setValueAtTime(frequency,time);source.frequency.exponentialRampToValueAtTime(end,time+duration);
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(level,time+.003);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  source.connect(g);g.connect(pan);pan.connect(this.bus);source.start(time);source.stop(time+duration+.01)
 }
 burst(t,dur,cut,q,amp){
  const ctx=this.ctx,b=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  b.buffer=this.noise;f.type='bandpass';f.frequency.value=cut;f.Q.value=q;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  b.connect(f);f.connect(g);g.connect(this.bus);b.start(t,this.rand()*.79,dur+.02)
 }
 fx(name,vol,t=this.ctx.currentTime){
  const r=this.rand;
  if(this.last[name]!==undefined&&t-this.last[name]<(name==='glass'?.108:.053))return;
  this.last[name]=t;
  if(name==='glass'){
   this.burst(t,.34,7800,.85,.81*vol);this.burst(t+.025,.64,2980,1.3,.35*vol);
   for(let i=0;i<23;i++){
    const f=1700+r()*7800,a=t+r()**2*.78;
    this.tone(a,f,f*.978,.064+r()*.41,(.034+r()*.062)*vol,'sine',r()*2-1);
    this.burst(a,.058,f,2.6,.23*vol)
   }
  }else if(name==='snap'){
   this.burst(t,.19,1430,.61,1.44*vol);
   this.tone(t,790,102,.31,.32*vol,'triangle');this.tone(t+.024,1494,133,.42,.09*vol,'sawtooth')
  }else if(name==='shot'){
   this.tone(t,136,30,.42,.94*vol);this.tone(t,1722,49,.18,.23*vol,'sawtooth');
   this.burst(t,.24,806,.45,1.61*vol);this.burst(t+.06,.58,1680,.86,.5*vol)
  }else if(name==='boom'){
   this.tone(t,81,23,1.57,.99*vol);this.burst(t,1.9,147,.67,2.28*vol);
   this.burst(t,.48,470,.41,1.11*vol);this.burst(t+.17,1.4,75,.41,1.7*vol)
  }else if(name==='zap'){
   this.tone(t,154,34,.7,.31*vol,'sawtooth');this.tone(t,1904,71,.54,.19*vol,'triangle');
   for(let i=0;i<13;i++)this.burst(t+r()*.39,.041,2400+r()*5400,.54,.7*vol)
  }else{
   this.burst(t,.094,1016,1.67,.41);
   this.tone(t,440,name==='win'?1917:851,.127,.16,'triangle')
  }
 }
}
let field,muted=false;
function listen(){
 if(!field&&window.AudioContext)field=new SoundField(new AudioContext());
 if(field&&field.ctx.state==='suspended')field.ctx.resume();
 if(field)field.bus.gain.setTargetAtTime(muted?0:.76,field.ctx.currentTime,.02)
}
function flush(sim){
 if(field&&!muted)for(let [k,a] of sim.events)field.fx(k,a);
 sim.events.length=0
}
