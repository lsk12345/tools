"use strict";
(() => {
  // Start frequency, end frequency, length, offset, waveform.
  const sounds = [
    [[1050,620,.065,0,"sine"]],
    [[540,745,.12,0,"sine"],[810,900,.19,.07,"sine"]],
    [[990,990,.14,0,"square"],[1320,1320,.27,.09,"sine"]],
    [[293,96,.22,0,"triangle"],[255,80,.20,.085,"triangle"]],
    [[330,880,.21,0,"sine"],[660,1320,.21,.06,"triangle"]],
    [[140,43,.35,0,"sine"],[800,65,.06,0,"triangle"]],
    [[880,880,.36,0,"sine"],[1778,1760,.3,.015,"sine"],[2671,2650,.14,0,"sine"]],
    [[392,392,.2,0,"triangle"],[494,494,.2,.085,"triangle"],[587,587,.2,.17,"triangle"],[784,784,.46,.255,"sine"]]
  ];
  const pads = [...document.querySelectorAll(".pad")], vol = byId("level"), note = byId("playing");
  const live = new Set();
  let ctx, master, epoch = 0, end;
  function volume() {
    byId("amount").textContent = vol.value + "%";
    if (master) master.gain.setTargetAtTime(Number(vol.value) / 100, ctx.currentTime, 0.012);
  }
  function stop() {
    epoch++;
    clearTimeout(end);
    for (const voice of live) voice.stop();
    live.clear();
    for (const pad of pads) pad.classList.remove("on");
    note.textContent = "Stopped";
  }
  function play(i) {
    const version = epoch;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.gain.value = Number(vol.value) / 100;
        master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      }
      ctx.resume().then(() => {
        if (version !== epoch) return;
        const t = ctx.currentTime + .01;
        let length = 0;
        for (const [from, to, len, delay, type] of sounds[i]) {
          const start = t + delay;
          const voice = ctx.createOscillator(), env = ctx.createGain();
          voice.type = type;
          voice.frequency.setValueAtTime(from, start);
          voice.frequency.exponentialRampToValueAtTime(to, start + len);
          env.gain.setValueAtTime(0, start);
          env.gain.linearRampToValueAtTime(type === "square" ? .10 : .34, start + .004);
          env.gain.exponentialRampToValueAtTime(.0001, start + len);
          voice.connect(env).connect(master);
          voice.onended = () => { live.delete(voice); voice.disconnect(); env.disconnect(); };
          live.add(voice);
          voice.start(start);
          voice.stop(start + len + .01);
          length = Math.max(length, len + delay);
        }
        const pad = pads[i];
        pad.classList.add("on");
        clearTimeout(pad.timer);
        pad.timer = setTimeout(() => pad.classList.remove("on"), Math.max(180, length * 1000));
        clearTimeout(end);
        note.textContent = "Playing · " + pad.dataset.name;
        end = setTimeout(() => { note.textContent = "Last cue · " + pad.dataset.name; }, length * 1000 + 20);
      }).catch(() => { note.textContent = "Enable audio and try again."; });
    } catch { note.textContent = "Web Audio unavailable in this browser."; }
  }
  pads.forEach((pad, i) => { pad.onclick = () => play(i); });
  vol.oninput = volume;
  byId("stop").onclick = stop;
  document.addEventListener("keydown", e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.isContentEditable) return;
    if (e.key === "Escape") stop();
    if (/^[1-8]$/.test(e.key) && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) play(Number(e.key)-1);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  volume();
})();
