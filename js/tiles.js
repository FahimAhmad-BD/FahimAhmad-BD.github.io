/* Tiles: a light and a slight tilt that follow the mouse. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.glass-card').forEach(card => {
    // Only compact tiles tilt. Wide cards, videos and the CV menu stay flat.
    const canTilt = !still && !card.matches('.hero-glass, .hero-photo-badge') && !card.querySelector('iframe, .cv-dropdown');
    let box = null, frame = 0, x = 0, y = 0;
    const paint = () => {
      frame = 0;
      if (!box) return;
      const px = (x - box.left) / box.width, py = (y - box.top) / box.height;
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      if (canTilt && box.width < 620) {
        const max = 7 * Math.min(1, 260 / Math.max(box.width, box.height)); // big tiles tilt less
        card.style.setProperty('--ry', ((px - 0.5) * max).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * max).toFixed(2) + 'deg');
      }
    };
    card.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      box = card.getBoundingClientRect();
      if (canTilt && box.width < 620) card.classList.add('tilt');
      card.classList.add('lit');
    });
    card.addEventListener('pointermove', e => {
      if (!box) return;
      x = e.clientX; y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      box = null;
      card.classList.remove('lit');
      card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg');
    });
    // The page moves under a still pointer while scrolling, so measure again.
    addEventListener('scroll', () => { if (box) box = card.getBoundingClientRect(); }, { passive: true });
  });
})();
