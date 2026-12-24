'use strict';
Orbit.audio=function(){
  let ctx,master,noise,on=true,seed=Orbit.randomStream(73);
  const recent={};
  function unlock(){
    if(!on)return;
    if(ctx){if(ctx.state==='suspended')ctx.resume();return}
    ctx=new AudioContext();master=ctx.createGain();master.gain.value=.52;
    const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-15;
    master.connect(compressor);compressor.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
    const s=noise.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=seed()*2-1;
    play('radio');
  }
  function play(type,level=1){
    if(!on||!ctx)return;
    const t=ctx.currentTime,vol=Math.min(1.3,level);
    if(recent[type]>t)return;
    recent[type]=t+.061;
    function tone(start,end,delay,len,v,wave='sine'){
      const node=ctx.createOscillator();node.type=wave;
      node.frequency.setValueAtTime(start,t+delay);
      node.frequency.exponentialRampToValueAtTime(end,t+delay+len);
      envelope(node,delay,len,v);
    }
    function envelope(node,delay,len,v,filter){
      const gain=ctx.createGain(),at=t+delay;
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(vol*v,at+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,at+len);
      (filter?node.connect(filter):node).connect(gain);gain.connect(master);
      node.start(at);node.stop(at+len+.01);
    }
    function rush(hz,end,delay,len,v,q=.82){
      const src=ctx.createBufferSource();src.buffer=noise;
      const eq=ctx.createBiquadFilter();eq.type='bandpass';eq.frequency.setValueAtTime(hz,t+delay);
      eq.frequency.exponentialRampToValueAtTime(end,t+delay+len);eq.Q.value=q;
      envelope(src,delay,len,v,eq);
    }
    if(type==='boom'||type==='thud'){
      const big=type==='boom';
      tone(big?106:167,32,0,big?1.74:.58,.82);
      rush(big?504:396,58,0,big?2.1:.57,big?2.2:1.4);
      tone(287,54,.024,.31,.16,'triangle');
    }else if(type==='hiss'){
      rush(4800,1100,0,2.17,.31);rush(2350,650,.15,2.28,.23,1.3);
    }else if(type==='stress'){
      tone(216,83,0,1.72,.23,'triangle');tone(394,178,.091,1.39,.13);
      rush(470,321,0,1.56,.57,13);
    }else if(type==='rail'){
      tone(368,2630,0,.29,.32,'triangle');tone(1702,103,.087,.39,.42);
      rush(2100,267,.061,.72,.69);tone(152,31,.093,.9,.93);
    }else if(type==='crack'){
      for(let j=0;j<5;j++)tone(1440+seed()*1600,610+seed()*440,j*.029,.32,.074);
    }else if(type==='radio'){
      rush(2851,1536,0,.24,.19,1.9);tone(780,783,.01,.14,.119);tone(1130,1130,.13,.18,.083);
      for(let i=0;i<7;i++)rush(1100+seed()*1800,940,.01+i*.076,.073,.09);
    }else tone(692,1020,0,.09,.074);
  }
  return {play,unlock,get enabled(){return on},toggle(){
    on=!on;if(on)unlock();if(master)master.gain.setTargetAtTime(on?.52:0,ctx.currentTime,.021);
    if(on)play('click');return on;
  }};
};
