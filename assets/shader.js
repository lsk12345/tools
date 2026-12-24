"use strict";
(() => {
  const view = byId("gl"), gl = view.getContext("webgl", { alpha: true, premultipliedAlpha: false });
  const toggle = byId("toggle"), level = byId("level"), output = byId("code");
  const status = byId("gpu"), card = byId("crystal"), choices = [...document.querySelectorAll("[data-effect]")];
  const notes = [
    "Sweep a spectrum across the card with UV coordinates and a moving band.",
    "Darken alternating screen rows. Adjust pitch in pixels for your display.",
    "Blend the sprite toward a warm white. Animate flash back to zero after a hit."
  ];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let effect = 0, paused = motion.matches, time = 1.18, last = 0, frame = 0, draw;
  function tick(now) {
    frame = 0;
    if (!draw || document.hidden) return;
    if (!paused && last) time += Math.min(0.06, (now - last) / 1000);
    last = now;
    draw();
    if (!paused && effect !== 1) frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    last = 0;
    byId("amount").textContent = level.value + "%";
    toggle.disabled = !draw || effect === 1;
    toggle.textContent = effect === 1 ? "Static" : paused ? "Play" : "Pause";
    byId("effect-note").textContent = notes[effect];
    byId("file-name").textContent = choices[effect].dataset.file;
    output.value = byId("src-" + effect).textContent.trim() + "\n";
    for (const btn of choices) btn.setAttribute("aria-pressed", Number(btn.dataset.effect) === effect);
    if (draw) frame = requestAnimationFrame(tick);
  }
  for (const btn of choices) btn.onclick = () => { effect = Number(btn.dataset.effect); update(); };
  toggle.onclick = () => { paused = !paused; update(); };
  byId("copy").onclick = e => copyText(output.value, e.currentTarget, output);
  level.oninput = update;
  document.addEventListener("visibilitychange", update);
  motion.addEventListener("change", () => { paused = motion.matches; update(); });

  function fallback() {
    draw = null;
    view.hidden = true;
    card.hidden = false;
    level.disabled = true;
    status.textContent = "Static view · WebGL unavailable";
    update();
  }
  update();
  if (!gl) return fallback();
  view.addEventListener("webglcontextlost", fallback);
  function compile(type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }

  function setup(pic) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, [
      "attribute vec2 pos; varying mediump vec2 uv;",
      "void main(){ uv = vec2(pos.x, -pos.y)*0.5+0.5; gl_Position=vec4(pos,0.,1.); }"
    ].join("\n")));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, [
      "precision mediump float; varying mediump vec2 uv;",
      "uniform sampler2D tex; uniform float t, strength; uniform int mode;",
      "void main(){",
      "  vec4 c = texture2D(tex,uv);",
      "  if(mode==0){",
      "    float x = uv.x+0.45*uv.y;",
      "    float pos = fract(t*0.4)*1.9-0.2;",
      "    float band = 1.0-smoothstep(0.0,0.2,abs(x-pos));",
      "    vec3 hue = 0.5+0.5*cos(6.28318*(x+vec3(0.0,0.33,0.67)));",
      "    c.rgb = mix(c.rgb,hue,band*strength);",
      "  }else if(mode==1){",
      "    c.rgb *= 1.0-strength*(0.5+0.5*cos(6.28318*gl_FragCoord.y/8.0));",
      "  }else{",
      "    float pulse = 1.0-smoothstep(0.0,0.30,fract(t*0.65+0.25));",
      "    c.rgb = mix(c.rgb,vec3(1.0,0.98,0.85),strength*pulse);",
      "  }",
      "  gl_FragColor = c;",
      "}"
    ].join("\n")));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const pos = gl.getAttribLocation(p, "pos");
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    const clock = gl.getUniformLocation(p, "t"), value = gl.getUniformLocation(p, "strength"), mode = gl.getUniformLocation(p, "mode");
    draw = () => {
      gl.uniform1f(clock, (time % 20));
      gl.uniform1f(value, Number(level.value) / 100);
      gl.uniform1i(mode, effect);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    status.textContent = "WebGL · Live preview";
    card.hidden = true;
    view.hidden = false;
    update();
  }
  const pic = new Image();
  pic.onload = () => {
    try { setup(pic); }
    catch { fallback(); }
  };
  pic.onerror = fallback;
  pic.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(card.firstElementChild));
})();
