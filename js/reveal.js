// Движение на странице: появление блоков, заголовки по словам, параллакс, герб, который следит за курсором
(function () {
  const NG = window.NG;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- Заголовки выезжают по словам ---------- */
  function split(el) {
    let n = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const frag = document.createDocumentFragment();
      for (const part of node.data.split(/(\s+)/)) {
        if (!part.trim()) {
          frag.append(part && ' ');
          continue;
        }
        const w = document.createElement('span');
        const inner = document.createElement('span');
        w.className = 'word';
        inner.textContent = part;
        inner.style.setProperty('--w', n++);
        w.append(inner);
        frag.append(w);
      }
      node.replaceWith(frag);
    }
  }
  if (!calm) document.querySelectorAll('.hero h1, .page-title, .home-title, .about h2, .general h2, .sec-head h2').forEach((el) => (el.closest('.hero, [data-reveal]') ? split(el) : 0));

  /* ---------- Появление при прокрутке ---------- */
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

  /* ---------- Подсветка под курсором ---------- */
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const el = e.target.closest?.('.vac-card, .option, .bat-grid');
    if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--sx', e.clientX - b.left + 'px');
    el.style.setProperty('--sy', e.clientY - b.top + 'px');
  }, { passive: true });

  if (calm) return;

  /* ---------- Кадр ---------- */
  // data-parallax="x" двигает блок вбок, "y" по вертикали. data-speed задаёт силу в пикселях.
  const layers = [...document.querySelectorAll('[data-parallax]')];
  const tilts = document.getElementsByClassName('emb3d'); // живой список: герб анкеты появляется позже
  const TURN = 40; // наибольший поворот вбок, градусы
  const NOD = 26; // наибольший наклон вверх и вниз

  const flyer = document.querySelector('.flyer');
  const from = document.querySelector('.hero__emb');
  const to = document.querySelector('.about__slot');
  const heroText = document.querySelector('.hero__text');
  const wide = matchMedia('(min-width: 861px)');

  let mouse = null;
  let queued = false;
  let last = 0;

  const offset = (box) => (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
  const near = (box) => box.bottom > -200 && box.top < innerHeight + 200;

  // Герб перелетает из первого экрана в блок «О гвардии» и делает один оборот
  function fly() {
    if (!flyer || !wide.matches) return;
    const p = clamp(scrollY / (innerHeight * 0.85), 0, 1);
    const e = p * p * (3 - 2 * p);
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const scale = lerp(a.width, b.width, e) / flyer.offsetWidth;
    flyer.style.transform = `translate(${lerp(a.left, b.left, e).toFixed(1)}px, ${lerp(a.top, b.top, e).toFixed(1)}px) scale(${scale.toFixed(4)})`;
    flyer.style.setProperty('--spin', (e * 360).toFixed(1) + 'deg');
    flyer.style.visibility = b.bottom < -100 ? 'hidden' : '';
    heroText.style.opacity = clamp(1 - p * 1.7, 0, 1).toFixed(3);
    heroText.style.translate = `0 ${(-p * 90).toFixed(1)}px`;
  }

  function frame(now) {
    queued = false;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let busy = false;

    const boxes = layers.map((el) => el.parentElement.getBoundingClientRect());
    layers.forEach((el, i) => {
      if (!near(boxes[i])) return;
      const shift = (offset(boxes[i]) * (+el.dataset.speed || 120)).toFixed(1) + 'px';
      if (el.dataset.parallax === 'x') el.style.setProperty('--px', shift);
      else el.style.translate = '0 ' + shift;
    });

    fly();

    // Герб смотрит точно на курсор: угол считается от центра самого герба, одинаково во все стороны
    for (const el of tilts) {
      const b = el.getBoundingClientRect();
      if (!b.width || !near(b)) continue;
      let ry, rx;
      if (mouse) {
        const x = b.left + b.width / 2, y = b.top + b.height / 2;
        const left = innerWidth > 860 ? 76 : 0;
        ry = clamp((mouse.x - x) / Math.max(1, mouse.x < x ? x - left : innerWidth - x), -1, 1) * TURN;
        rx = clamp((y - mouse.y) / (innerHeight / 2), -1, 1) * NOD;
      } else {
        ry = Math.sin(now / 1400) * 16; // курсора нет: лёгкое покачивание
        rx = Math.sin(now / 1900) * 5;
        busy = true;
      }
      const k = 1 - Math.exp(-dt * 11);
      el._ry = lerp(el._ry || 0, ry, k);
      el._rx = lerp(el._rx || 0, rx, k);
      el.style.setProperty('--ry', el._ry.toFixed(2) + 'deg');
      el.style.setProperty('--rx', el._rx.toFixed(2) + 'deg');
      if (Math.abs(el._ry - ry) + Math.abs(el._rx - rx) > 0.05) busy = true;
    }
    if (busy) ask();
  }
  function ask() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  NG.wake = ask;

  if (flyer) document.documentElement.classList.add('flies');
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => {
    if (!wide.matches && flyer) {
      flyer.removeAttribute('style');
      heroText.removeAttribute('style');
    }
    ask();
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mouse = { x: e.clientX, y: e.clientY };
    ask();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    mouse = null;
    ask();
  });
  ask();
})();
