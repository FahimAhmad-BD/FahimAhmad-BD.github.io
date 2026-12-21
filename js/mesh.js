/* Background lattice: a triangulated mesh that flexes away from the pointer
   and springs back. It redraws only while something is moving. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const cv = document.createElement('canvas');
  cv.className = 'mesh-bg';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const cx = cv.getContext('2d');
  if (!cx) return;

  const REACH = 210, PUSH = 34, STIFF = 0.045, DAMP = 0.86;
  let W, H, nodes, links, px = 0, py = 0, on = 0, target = 0, raf = 0, idle = 0;

  // Fixed pseudo-random offsets, so the lattice looks the same on every visit.
  const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) - 0.5; };

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = Math.max(92, Math.sqrt(W * H / 170));
    const rowH = gap * 0.866, cols = Math.ceil(W / gap) + 3, rows = Math.ceil(H / rowH) + 3;
    nodes = []; links = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const x = (c - 1 + (r % 2) / 2) * gap + noise(i + 1) * gap * 0.5;
      const y = (r - 1) * rowH + noise(i + 500) * gap * 0.5;
      nodes.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, lit: 0 });
      if (c) links.push([i, i - 1]);
      if (r) {
        const up = i - cols, side = r % 2 ? 1 : -1;
        links.push([i, up]);
        if (c + side >= 0 && c + side < cols) links.push([i, up + side]);
      }
    }
    draw();
  }

  function step() {
    let moving = Math.abs(target - on) > 0.005;
    on += (target - on) * 0.08;
    for (const n of nodes) {
      const dx = n.hx - px, dy = n.hy - py, d = Math.hypot(dx, dy) || 1;
      const near = d < REACH ? (1 - d / REACH) * on : 0;
      n.vx = (n.vx + (n.hx + dx / d * near * PUSH - n.x) * STIFF) * DAMP;
      n.vy = (n.vy + (n.hy + dy / d * near * PUSH - n.y) * STIFF) * DAMP;
      n.x += n.vx; n.y += n.vy;
      n.lit += (near - n.lit) * 0.12;
      if (Math.abs(n.vx) + Math.abs(n.vy) > 0.02 || Math.abs(near - n.lit) > 0.01) moving = true;
    }
    return moving;
  }

  function draw() {
    cx.clearRect(0, 0, W, H);
    cx.lineWidth = 1;
    cx.strokeStyle = 'rgba(135,216,255,0.075)';
    cx.beginPath();
    for (const [a, b] of links) { cx.moveTo(nodes[a].x, nodes[a].y); cx.lineTo(nodes[b].x, nodes[b].y); }
    cx.stroke();
    for (const [a, b] of links) {
      const l = (nodes[a].lit + nodes[b].lit) / 2;
      if (l < 0.02) continue;
      cx.strokeStyle = `rgba(135,216,255,${(l * 0.5).toFixed(3)})`;
      cx.beginPath(); cx.moveTo(nodes[a].x, nodes[a].y); cx.lineTo(nodes[b].x, nodes[b].y); cx.stroke();
    }
    for (const n of nodes) {
      cx.fillStyle = `rgba(135,216,255,${(0.2 + n.lit * 0.7).toFixed(3)})`;
      cx.beginPath(); cx.arc(n.x, n.y, 1.3 + n.lit * 1.6, 0, 6.2832); cx.fill();
    }
  }

  function tick() {
    raf = 0;
    const moving = step();
    draw();
    if (moving && !document.hidden) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (!raf && !still.matches) raf = requestAnimationFrame(tick); };
  const point = e => {
    px = e.clientX; py = e.clientY;
    // Dim the highlight over text so it never competes with reading.
    target = e.target.closest && e.target.closest('p, li, h1, h2, h3, dl, table') ? 0.4 : 1;
    clearTimeout(idle);
    if (e.pointerType !== 'mouse') idle = setTimeout(release, 700);
    wake();
  };
  const release = () => { target = 0; wake(); };

  addEventListener('pointermove', point, { passive: true });
  addEventListener('pointerdown', point, { passive: true });
  document.documentElement.addEventListener('pointerleave', release);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  // Mobile address bars change the height while scrolling: rebuild only when it matters.
  addEventListener('resize', () => { if (innerWidth !== W || innerHeight > H) build(); });
  build();
})();
