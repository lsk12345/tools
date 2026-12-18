'use strict';
class RailroadSound{
  constructor(){this.enabled=true;this.last={};this.distance=0}
  unlock(){
    if(!this.enabled)return;
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
    const a=this.ctx=new AudioContext(),bus=this.bus=a.createGain(),lim=a.createDynamicsCompressor();
    bus.gain.value=.49;bus.connect(lim);lim.connect(a.destination);
    const noise=this.noise=a.createBuffer(1,Math.ceil(a.sampleRate*2),a.sampleRate);
    const v=noise.getChannelData(0),r=randomStream(9);
    for(let i=0;i<v.length;i++)v[i]=r()*2-1;
    this.motor=a.createOscillator();this.motor.type='triangle';this.motorGain=a.createGain();
    this.motorGain.gain.value=0;this.motor.connect(this.motorGain);this.motorGain.connect(bus);this.motor.start()
  }
  mute(){
    this.enabled=!this.enabled;
    if(this.ctx)this.bus.gain.setTargetAtTime(this.enabled?.49:0,this.ctx.currentTime,.015);
    if(this.enabled)this.unlock()
  }
  note(hz,to,vol,len,type='sine',delay=0){
    let a=this.ctx,g=a.createGain(),src,t=a.currentTime+delay,f;
    if(type==='noise'){
      src=a.createBufferSource();src.buffer=this.noise;src.loop=true;
      const filter=a.createBiquadFilter();filter.type='bandpass';filter.Q.value=.731;
      f=filter.frequency;src.connect(filter);filter.connect(g)
    }else{
      src=a.createOscillator();src.type=type;f=src.frequency;src.connect(g)
    }
    f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(to,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.025,len*.11));
    g.gain.exponentialRampToValueAtTime(.0001,t+len);
    g.connect(this.bus);src.start(t);src.stop(t+len+.02)
  }
  event(which,express=false){
    if(!this.enabled||!this.ctx)return;
    let time=this.ctx.currentTime;
    if(time-(this.last[which]??-10)<.081)return;
    this.last[which]=time;
    if(which==='horn'){
      for(let hz of (express?[522,781,1042]:[233,277,349,415])){
        this.note(hz,hz*.981,.154,1.549,express?'sine':'triangle');
        this.note(hz,hz*.947,.096,1.128,'triangle',.183)
      }
    }else if(which==='switch'){
      this.note(941,481,.284,.142,'triangle');this.note(357,258,.195,.153,'triangle',.089)
    }else if(which==='clack'){
      this.note(1341,362,.31,.11,'noise');this.note(657,169,.234,.109,'noise',.065);
      this.note(189,114,.099,.089,'sine',.044)
    }else if(which==='snap'||which==='crash'){
      let l=which==='snap'?.368:1.436;
      this.note(3556,81,.838,l,'noise');this.note(212,39,.56,l*.66,'triangle');
      for(let hz of [474,667,951,1813])this.note(hz,hz*.361,.071,l,'sawtooth',.038)
    }else if(which==='boom'||which==='rock'||which==='splash'){
      this.note(811,45,.996,2.627,'noise');this.note(4208,195,.623,1.33,'noise',.087);
      this.note(99,28,which==='boom'?.963:.31,2.118)
    }else if(which==='screech'){
      this.note(2091,1452,.048,.48,'sawtooth');this.note(3762,1291,.119,.511,'noise')
    }
  }
  update(dt,speed,brake,paused){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    this.motor.frequency.setTargetAtTime(33+speed*.841,t,.071);
    this.motorGain.gain.setTargetAtTime(paused?0:.094+speed*.002,t,.054);
    if(paused)return;
    this.distance+=speed*dt;
    if(this.distance>11){this.distance%=11;this.event('clack')}
    if(brake&&speed>3)this.event('screech')
  }
}
