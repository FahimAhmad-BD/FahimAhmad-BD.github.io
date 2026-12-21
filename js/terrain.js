/* Background terrain: a translucent field of dots that rolls slowly like a
   landscape and swells under the pointer. Drawn on the GPU with WebGL. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.className = 'terrain-bg';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return; // Without WebGL the page keeps its plain black background.
  document.body.prepend(cv);

  const VS = `
    attribute vec2 g;
    uniform float time, aspect, dpr, swell, fade;
    uniform vec2 mouse;
    varying float a;
    float land(vec2 p) {
      float h = sin(p.x * 0.85 + time * 0.16 + sin(p.y * 0.7) * 1.3) * 0.46;
      h += sin(p.y * 1.25 - time * 0.12 + p.x * 0.55) * 0.34;
      h += sin((p.x * 1.1 - p.y * 0.9) * 1.35 + time * 0.10) * 0.22;
      float r = 1.0 - abs(sin(p.x * 0.62 + p.y * 0.48 + sin(p.y * 0.9 + time * 0.07) * 0.8));
      return h + r * r * r * 0.62;
    }
    void main() {
      float z = mix(0.45, 8.5, pow(g.y, 1.2));
      float x = g.x * max(aspect, 0.9) * (1.45 + z * 0.70);
      float y = land(vec2(x, z)) - 2.35;
      const float c = 0.848, s = 0.530;             // camera pitched 32 degrees down
      float vy = y * c + z * s, vz = z * c - y * s;
      vec2 p = vec2(x / aspect, vy) * 1.55 / vz;
      p.y += 0.02;
      vec2 d = (p - mouse) * vec2(aspect, 1.0);
      float near = exp(-dot(d, d) * 7.0) * swell;
      p.y += near * 0.10;
      gl_Position = vec4(p, 0.0, 1.0);
      gl_PointSize = clamp(7.5 / vz, 1.7, 2.7) * dpr;
      float haze = smoothstep(8.6, 4.2, z);
      a = (0.10 + 0.42 * haze) * smoothstep(0.0, 0.22, 1.0 - g.y) * fade + near * 0.32;
    }`;
  const FS = `
    precision mediump float;
    varying float a;
    void main() {
      float r = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(0.86, 0.92, 0.97, a * smoothstep(0.62, 0.30, r));
    }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(prog);
  const u = n => gl.getUniformLocation(prog, n);
  const U = { time: u('time'), aspect: u('aspect'), dpr: u('dpr'), swell: u('swell'), fade: u('fade'), mouse: u('mouse') };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const loc = gl.getAttribLocation(prog, 'g');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let W = 0, H = 0, dpr = 1, count = 0, mx = 0, my = 0, tx = 0, ty = 0, swell = 0, want = 0, last = 0, raf = 0, idle = 0;

  function size() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    const cols = Math.round(Math.min(230, Math.max(90, W / 6.6))), rows = 116;
    const pts = new Float32Array(cols * rows * 2);
    for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      pts[i++] = c / (cols - 1) * 2 - 1; pts[i++] = r / (rows - 1);
    }
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    count = cols * rows;
    draw(last);
  }

  function draw(t) {
    // Full strength behind the first screen, quieter behind the reading sections.
    const fade = 1 - 0.40 * Math.min(1, scrollY / (H * 0.8));
    gl.uniform1f(U.time, 12 + t / 1000);
    gl.uniform1f(U.aspect, W / H);
    gl.uniform1f(U.dpr, dpr);
    gl.uniform1f(U.swell, swell);
    gl.uniform1f(U.fade, fade);
    gl.uniform2f(U.mouse, mx, my);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
  }

  function loop(t) {
    raf = document.hidden ? 0 : requestAnimationFrame(loop);
    if (t - last < 30) return; // about 30 frames a second is smooth enough here
    last = t;
    mx += (tx - mx) * 0.12; my += (ty - my) * 0.12; swell += (want - swell) * 0.07;
    draw(t);
  }

  const point = e => {
    tx = e.clientX / W * 2 - 1; ty = 1 - e.clientY / H * 2;
    if (swell < 0.02) { mx = tx; my = ty; }
    // Quieter over text, so it never competes with reading.
    want = e.target.closest && e.target.closest('p, li, h1, h2, h3, dl, table') ? 0.35 : 1;
    clearTimeout(idle);
    if (e.pointerType !== 'mouse') idle = setTimeout(() => { want = 0; }, 700);
  };
  addEventListener('resize', () => { if (innerWidth !== W || innerHeight > H) size(); });
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.remove(); });
  size();
  if (still) { addEventListener('scroll', () => draw(0), { passive: true }); return; }
  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', point, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { want = 0; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) raf = requestAnimationFrame(loop); });
  raf = requestAnimationFrame(loop);
})();
