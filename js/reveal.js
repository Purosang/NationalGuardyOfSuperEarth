// Появление при прокрутке, параллакс и наклон объёмного герба
(function () {
  const NG = window.NG;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const io = new IntersectionObserver(
    (items) => {
      for (const it of items) {
        if (!it.isIntersecting) continue;
        it.target.classList.add('in');
        io.unobserve(it.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
  );
  NG.scan = (root) => (root || document).querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el));
  NG.scan();

  if (calm) return;

  // data-parallax="x" двигает блок вбок, "y" по вертикали. data-speed задаёт силу в пикселях.
  const layers = [...document.querySelectorAll('[data-parallax]')];
  const tilts = [...document.querySelectorAll('.emb3d')];
  let mx = 0, my = 0, cx = 0, cy = 0, queued = false;

  const offset = (box) => (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
  const near = (box) => box.bottom > -200 && box.top < innerHeight + 200;

  function frame() {
    queued = false;
    cx += (mx - cx) * 0.09;
    cy += (my - cy) * 0.09;
    const layerBoxes = layers.map((el) => el.parentElement.getBoundingClientRect());
    const tiltBoxes = tilts.map((el) => el.getBoundingClientRect());

    layers.forEach((el, i) => {
      if (!near(layerBoxes[i])) return;
      const shift = (offset(layerBoxes[i]) * (+el.dataset.speed || 120)).toFixed(1) + 'px';
      if (el.dataset.parallax === 'x') el.style.setProperty('--px', shift);
      else el.style.translate = '0 ' + shift;
    });
    tilts.forEach((el, i) => {
      if (!near(tiltBoxes[i])) return;
      el.style.setProperty('--ry', (cx * 34 - 17 + offset(tiltBoxes[i]) * 30).toFixed(2) + 'deg');
      el.style.setProperty('--rx', (4 - cy * 18).toFixed(2) + 'deg');
    });
    if (Math.abs(mx - cx) + Math.abs(my - cy) > 0.002) ask();
  }
  function ask() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
    ask();
  }, { passive: true });
  ask();
})();
