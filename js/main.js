'use strict';

const one = (s, scope = document) => scope.querySelector(s);
const all = (s, scope = document) => Array.from(scope.querySelectorAll(s));
const mast = one('.mast');
const menu = one('.mobile-menu');
const nav = one('#navigation');
const compact = matchMedia('(max-width:1020px)');

function toggleMenu(open) {
  mast.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  for (const node of all('main, footer')) node.inert = open;
  if (open) one('a', nav).focus({ preventScroll:true });
}
menu.addEventListener('click', () => toggleMenu(!mast.classList.contains('menu-open')));
mast.addEventListener('click', event => {
  if (event.target.closest('a, [data-cv]')) toggleMenu(false);
});
compact.addEventListener('change', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mast.classList.contains('menu-open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function highlight(name) {
  for (const link of all('a',nav)) {
    if (link.dataset.section === name) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
if (one('.home')) {
  const sections = all('main > section');
  let queued = false, active = '';
  function updateSection() {
    queued = false;
    const marker = mast.offsetHeight + Math.min(190,innerHeight * .25);
    let id = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) id = section.id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) id = 'contact';
    if (id !== active) {
      active = id;
      highlight(id);
    }
  }
  function queueUpdate() {
    if (!queued) requestAnimationFrame(updateSection);
    queued = true;
  }
  addEventListener('scroll',queueUpdate,{passive:true});
  addEventListener('resize',queueUpdate);
  addEventListener('pageshow',queueUpdate);
  updateSection();
} else highlight('projects');

// The two native dialogs support Escape, focus return and outside clicks.
const picker = one('#cv-picker');
const viewer = one('#viewer');
for (const b of all('[data-cv]')) b.addEventListener('click', () => picker.showModal());
for (const d of [picker,viewer]) {
  one('.close-dialog',d).addEventListener('click',() => d.close());
  d.addEventListener('click',event => {
    if (event.target !== d) return;
    const r = d.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) d.close();
  });
}
function swipe(target, go) {
  let x, y;
  target.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { x = undefined; return; }
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  },{passive:true});
  target.addEventListener('touchend', e => {
    if (x === undefined) return;
    const dx = e.changedTouches[0].clientX - x;
    const dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)*1.8) go(dx < 0 ? 1 : -1);
    x = undefined;
  },{passive:true});
}
function carousel(element, swipeZone, go) {
  one('.previous',element).addEventListener('click',() => go(-1));
  one('.next',element).addEventListener('click',() => go(1));
  element.addEventListener('keydown',e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  swipe(swipeZone,go);
}

const hero = one('#hero');
if (hero) {
  const slides = all('.shot',hero);
  const rotation = one('.photo-rotation',hero);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const photoDelay = 30_000;
  let current = 0;
  let timer;
  let playing = !motion.matches;

  function schedulePhoto() {
    clearTimeout(timer);
    if (playing && !document.hidden && slides.length > 1) {
      timer = setTimeout(() => showPhoto(1), photoDelay);
    }
  }
  function setRotation(enabled) {
    playing = enabled;
    const label = enabled ? 'Pause slideshow' : 'Play slideshow';
    rotation.setAttribute('aria-label', label);
    rotation.title = label;
    one('path',rotation).setAttribute('d', enabled
      ? 'M5 4h5v16H5z M14 4h5v16h-5z'
      : 'M6 3l15 9-15 9z');
    one('.photo-label',hero).setAttribute('aria-live', enabled ? 'off' : 'polite');
    schedulePhoto();
  }
  function showPhoto(dir) {
    current = (current + dir + slides.length) % slides.length;
    slides.forEach((img,i) => {
      img.classList.toggle('current',i===current);
      img.setAttribute('aria-hidden',String(i!==current));
    });
    const next = slides[current];
    one('.photo-label span:first-of-type').textContent = next.dataset.name;
    one('.photo-label span:last-of-type').textContent = next.dataset.sub;
    one('.slide-number b',hero).textContent = String(current + 1).padStart(2,'0');
    schedulePhoto();
  }
  carousel(hero, hero, showPhoto);
  rotation.addEventListener('click', () => setRotation(!playing));
  motion.addEventListener('change', () => setRotation(!motion.matches));
  document.addEventListener('visibilitychange', schedulePhoto);
  setRotation(playing);

  const filters = all('[data-filter]');
  function filterProjects(selected) {
    const value = selected.dataset.filter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b===selected)));
    let count = 0;
    for (const card of all('[data-kind]')) {
      card.hidden = !(value === 'All' || card.dataset.kind === value);
      if (!card.hidden) count++;
    }
    one('#results').textContent = count + (count===1 ? ' project' : ' projects') + ' shown';
  }
  filters.forEach(b => b.addEventListener('click',() => filterProjects(b)));
  const more = one('.more');
  function showAll(expanded) {
    const list = all('.cert');
    list.forEach((c,i) => { c.hidden = !expanded && i>=4; });
    more.setAttribute('aria-expanded',String(expanded));
    one('span',more).textContent = expanded ? 'Show fewer certifications' : 'Show all ' + list.length + ' certifications';
  }
  showAll(false);
  more.addEventListener('click',() => {
    const expanded = more.getAttribute('aria-expanded') === 'true';
    showAll(!expanded);
    if (expanded) one('#certifications').scrollIntoView();
  });

  function revealBookmark() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.matches('details')) {
      target.open = true;
      target.scrollIntoView();
    } else if (target.matches('[data-kind][hidden]')) {
      filterProjects(filters[0]);
      target.scrollIntoView();
    }
  }
  addEventListener('hashchange',revealBookmark);
  revealBookmark();

  const copy = one('.copy');
  let clearNotice;
  copy.addEventListener('click',async () => {
    const address = one('.addresses a');
    const status = one('.addresses [role=status]');
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = 'Email copied';
    } catch {
      const selection = getSelection();
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Email selected. Use Copy.';
    }
    clearTimeout(clearNotice);
    clearNotice = setTimeout(() => {status.textContent = '';},2700);
  });
}

// Enlarge project photos without navigating away. Load YouTube only on request.
const stage = one('.stage',viewer);
const caption = one('.media-text',viewer);
const options = one('.photo-options',viewer);
const photos = all('.zoomable');
let position = 0;
function showImage(index) {
  position = (index + photos.length) % photos.length;
  const link = photos[position];
  const img = new Image();
  img.src = link.href;
  img.alt = one('img',link).alt;
  stage.replaceChildren(img);
  caption.textContent = (position+1) + ' / ' + photos.length + '   ·   ' + one('figcaption',link.closest('figure')).textContent;
}
photos.forEach((a,i) => a.addEventListener('click',e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  viewer.classList.remove('video');
  options.hidden = false;
  showImage(i);
  viewer.showModal();
}));
carousel(viewer,stage,dir => { if (!options.hidden && photos.length) showImage(position+dir); });
for (const a of all('[data-video]')) {
  a.addEventListener('click',event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || location.protocol === 'file:') return;
    event.preventDefault();
    viewer.classList.add('video');
    options.hidden = true;
    const video = document.createElement('iframe');
    video.title = a.dataset.title + ' demonstration';
    video.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    video.allowFullscreen = true;
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    video.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.video + '?autoplay=1&rel=0';
    const direct = document.createElement('a');
    direct.href = a.href;
    direct.target = '_blank';
    direct.rel = 'noopener';
    direct.textContent = 'Open on YouTube';
    caption.replaceChildren(a.dataset.title,direct);
    stage.replaceChildren(video);
    viewer.showModal();
  });
}
viewer.addEventListener('close',() => {stage.replaceChildren();caption.replaceChildren();});

// Independent of the navigation and media controls. No libraries or network requests.
(() => {
  'use strict';
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine) and (forced-colors: none)');
  const contrast = matchMedia('(forced-colors: active)');
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const hero = document.querySelector('#hero');
  const photos = hero?.querySelector('.photos');
  const canvas = document.createElement('canvas');
  canvas.id = 'mesh';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d', {alpha:true});
  const pointer = document.createElement('div');
  pointer.id = 'aero-pointer';
  pointer.setAttribute('aria-hidden', 'true');
  document.body.append(pointer);
  const glass = [
    '.btn','.icon-btn','.filters','.numbers','.project','.cert','.papers article',
    '.degree','.addresses','.addresses>div','summary','.cv-item','.photo-controls',
    '.pp-gallery figure','.pp-facts','.extras','.pp-table','h1','.section-title h2'
  ].join(',');
  const clearVars = node => {
    for (const name of ['--lx','--ly','--tilt-x','--tilt-y','--pull-x','--pull-y']) node.style.removeProperty(name);
  };
  const light = {x:0,y:0,glow:0};
  const mouse = {x:0,y:0,active:false,kind:'',down:false};
  let target = null;
  let hovered = null;
  let tracking = false;
  let updateId = 0;
  let lastX = 0;
  let stillTimer;
  let photoActive = false;

  function restorePointer() {
    root.classList.remove('glass-pointer');
    tracking = false;
    pointer.className = '';
    clearTimeout(stillTimer);
  }
  function clearHover() {
    if (hovered) clearVars(hovered);
    hovered = null;
    if (photoActive) {
      photos.style.removeProperty('--slide-x');
      photos.style.removeProperty('--slide-y');
      photoActive = false;
    }
  }
  function reflect() {
    updateId = 0;
    if (!mouse.active || reduced.matches || !target) return;
    const {x,y} = mouse;
    const control = target.closest('a,button,summary');
    const panel = target.closest(glass);
    const overPhoto = !!hero && hero.contains(target) && mouse.kind === 'mouse';
    const rect = panel?.getBoundingClientRect();
    if (panel !== hovered) {
      if (hovered) clearVars(hovered);
      hovered = panel;
    }
    if (panel && rect.width && rect.height) {
      const dx = x - rect.left, dy = y - rect.top;
      const u = clamp(dx / rect.width,0,1) * 2 - 1;
      const v = clamp(dy / rect.height,0,1) * 2 - 1;
      panel.style.setProperty('--lx',Math.round(dx) + 'px');
      panel.style.setProperty('--ly',Math.round(dy) + 'px');
      panel.style.setProperty('--tilt-x', (u * 2.25).toFixed(2) + 'deg');
      panel.style.setProperty('--tilt-y', (-v * 2.25).toFixed(2) + 'deg');
      panel.style.setProperty('--pull-x', (u * 2.7).toFixed(2) + 'px');
      panel.style.setProperty('--pull-y', (v * 2 - 1.5).toFixed(2) + 'px');
    }
    if (overPhoto) {
      photos.style.setProperty('--slide-x', ((.5 - x / innerWidth) * 12).toFixed(2) + 'px');
      photos.style.setProperty('--slide-y', ((.5 - y / innerHeight) * 9).toFixed(2) + 'px');
    } else if (photoActive) {
      photos.style.removeProperty('--slide-x');
      photos.style.removeProperty('--slide-y');
    }
    photoActive = overPhoto;
    if (mouse.kind !== 'mouse' || !fine.matches || target.closest('dialog,iframe,input,textarea,[contenteditable]')) {
      if (tracking) restorePointer();
      return;
    }
    // The tip follows the real pointer without smoothing. Only the tail flexes.
    const angle = tracking ? clamp((x - lastX)*.28,-9,9) : 0;
    pointer.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    pointer.style.setProperty('--angle', angle.toFixed(1) + 'deg');
    pointer.classList.toggle('hot', !!control);
    pointer.classList.toggle('pressed', mouse.down);
    if (!tracking) root.classList.add('glass-pointer');
    tracking = true;
    lastX = x;
    clearTimeout(stillTimer);
    stillTimer = setTimeout(() => pointer.style.removeProperty('--angle'),100);
  }
  function requestReflection() {
    if (!updateId && !reduced.matches) updateId = requestAnimationFrame(reflect);
  }

  // A projected grid of dots. Each row recedes toward the horizon and bends
  // along several waves. The pointer displaces the same surface locally.
  let width, height, rows, columns, step, phase = 0, scrollPhase = 0;
  let frame = 0, previous = 0, until = 0, ripple = -5000, originX = 0, originY = 0;
  function sizeMesh() {
    if (!ctx || contrast.matches) return;
    width = root.clientWidth;
    height = innerHeight;
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2900000/(width*height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    // Keep the point budget bounded on high resolution displays.
    step = Math.max(width < 720 ? 5.6 : 6.7,Math.sqrt(width*height/26500));
    rows = Math.ceil(1.04 * height / step);
    columns = Math.ceil(1.32 * width / step);
    scrollPhase = scrollY / Math.max(height,1);
    draw(performance.now());
    wake(3900);
  }
  function draw(now) {
    if (!ctx || !height || contrast.matches) return;
    const {sin,cos,abs} = Math;
    const t = phase + scrollPhase * .57;
    const small = width <= 720;
    const amp = Math.min(height, width * (small ? 1.25 : .81));
    const radius = Math.min(250, Math.max(130, width * .16));
    const radius2 = radius * radius;
    const age = (now-ripple)/1050;
    const ring = age >= 0 && age < 1;
    const sparkle = light.glow > .012;
    const skew = clamp(width/height,.85,2.1);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = '#dedede';
    for (let j = 0; j < rows; j++) {
      const z = j / rows;
      const depth = z * (.66 + .34 * z);
      const spacing = step * (.83 + .53 * z);
      const size = (.94 + z * .84) * (small ? .86 : 1);
      const baseline = height * (.135 + depth * 1.05);
      const drift = .06 * width * sin(z*5 + t*.37);
      const angleA = z * 7.1 + t * .62;
      const angleB = z * 10.2 - t * .38;
      const angleC = z * 13.1 + t * .32;
      const fade = Math.min(1,z*6) * (.52 + .48*z);
      const start = Math.floor(columns/2 - (width*.5 + drift + 34)/spacing);
      const end = Math.ceil(columns/2 + (width*.5 - drift + 34)/spacing);
      for (let i = start; i < end; i++) {
        let x = (i-columns*.5) * spacing + width*.5 + drift;
        const u = x / width;
        const a = u * (5.8 + skew) - angleA - 1.15;
        const b = u * (9.8 + skew) + angleB + .25;
        const c = u * 16 - angleC + 1.58;
        const ridge = sin(a) * .115 + sin(b) * .065 + sin(c)*.031;
        let y = baseline + amp * ridge;
        if (y < -38 || y > height + 38) continue;
        // Light grazing a folded ridge picks out its contour.
        const slope = abs(1.02 - .82*cos(a) + .66*cos(b) - .40*cos(c));
        const edge = Math.max(0,1 - slope*.95);
        const depthLight = .225 + .285 * edge + .095 * sin(a + b*.5);
        let alpha = fade * depthLight * (small ? .83 : 1);
        let extent = size;
        if (sparkle) {
          const dx = x - light.x, dy = y - light.y;
          const d2 = dx*dx + dy*dy;
          if (d2 < radius2) {
            const gain = (1-d2/radius2)**2 * light.glow;
            y -= gain * 28;
            x -= dx * gain * .22;
            alpha += gain * .39;
            extent += gain * .63;
          }
        }
        if (ring) {
          const dist = Math.sqrt((x-originX)**2 + (y-originY)**2);
          const offset = (dist - age*radius*1.56)/27;
          if (abs(offset)<2.3) {
            const amount = (1-age)*Math.exp(-offset*offset);
            alpha += amount*.59;
            y -= amount*15;
          }
        }
        if (alpha < .018) continue;
        ctx.globalAlpha = Math.min(1,alpha);
        ctx.fillRect(x,y,extent,extent);
      }
    }
    ctx.globalAlpha = 1;
  }
  // Rest between interactions. Reduced motion draws one still frame per resize.
  function wake(ms) {
    if (!ctx || !height || reduced.matches || contrast.matches || document.hidden) return;
    until = performance.now() + ms;
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(now) {
    frame = 0;
    if (document.hidden || contrast.matches || reduced.matches) return;
    const elapsed = now-previous;
    if (elapsed >= (width < 720 ? 40 : 32)) {
      previous = now;
      const dt = Math.min(80,elapsed);
      phase += dt * .00032 * clamp((until-now)/1600,0,1);
      const eased = 1-Math.exp(-dt/92);
      light.x += (mouse.x-light.x)*eased;
      light.y += (mouse.y-light.y)*eased;
      light.glow += ((mouse.active ? 1 : 0)-light.glow)*eased;
      scrollPhase += (scrollY/height-scrollPhase)*eased;
      draw(now);
    }
    if (now < until) frame = requestAnimationFrame(tick);
  }
  function reset() {
    target = null;
    mouse.active = mouse.down = false;
    restorePointer();
    clearHover();
    wake(1350);
  }
  function receive(e) {
    if (reduced.matches || contrast.matches || !e.isPrimary) return;
    if (!mouse.active) {
      light.x = e.clientX;
      light.y = e.clientY;
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.kind = e.pointerType;
    mouse.active = true;
    target = e.target;
    if (e.type === 'pointerdown') {
      mouse.down = true;
      ripple = performance.now();
      originX = mouse.x; originY = mouse.y;
    }
    requestReflection();
    wake(2900);
  }
  document.addEventListener('pointermove',receive,{passive:true});
  document.addEventListener('pointerdown',receive,{passive:true});
  document.addEventListener('pointerup',e => {
    mouse.down = false;
    if (e.pointerType !== 'mouse') reset();
    else requestReflection();
  },{passive:true});
  document.addEventListener('pointercancel',reset);
  document.addEventListener('close', reset, true);
  document.addEventListener('pointerout',e => { if (!e.relatedTarget) reset(); });
  addEventListener('blur',reset);
  addEventListener('scroll',() => {
    if (reduced.matches || contrast.matches) return;
    if (tracking) {
      target = document.elementFromPoint(mouse.x,mouse.y);
      if (target) requestReflection();
    }
    wake(1800);
  },{passive:true});
  addEventListener('resize',sizeMesh);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) reset();
    else wake(1900);
  });
  for (const pref of [fine,reduced,contrast]) pref.addEventListener('change', () => {
    reset();
    light.glow = 0;
    ripple = -5000;
    sizeMesh();
  });
  sizeMesh();
})();
