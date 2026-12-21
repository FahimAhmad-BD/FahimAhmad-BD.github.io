/* Hero photo carousel and the "show all certifications" toggle. */
(() => {
  const imgs = [...document.querySelectorAll('.hs-img')];
  const cap = document.querySelector('.hs-cap-text');
  if (imgs.length && cap) {
    let i = 0, timer = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = n => {
      imgs[i].classList.remove('is-on');
      i = (n + imgs.length) % imgs.length;
      const img = imgs[i];
      img.loading = 'eager';
      img.classList.add('is-on');
      cap.textContent = img.dataset.cap;
    };
    const auto = () => { clearInterval(timer); if (!still) timer = setInterval(() => show(i + 1), 6500); };
    document.querySelectorAll('.hs-nav').forEach(b => b.addEventListener('click', () => { show(i + +b.dataset.step); auto(); }));
    imgs.slice(1).forEach(im => { im.loading = 'eager'; }); // fetch the rest after the first paints
    auto();
  }

  const sec = document.getElementById('certifications');
  const btn = sec && sec.querySelector('.cert-more');
  if (btn) {
    const label = btn.querySelector('.cm-text'), all = label.textContent;
    sec.classList.add('certs-collapsed');
    btn.addEventListener('click', () => {
      const open = sec.classList.toggle('certs-collapsed') === false;
      btn.setAttribute('aria-expanded', open);
      label.textContent = open ? 'Show fewer' : all;
      if (!open) sec.scrollIntoView({ block: 'start' });
    });
  }
})();
