// Главная: подстановка графики и живое небо на первом экране
(function () {
  const NG = window.NG;
  const $$ = (s) => document.querySelectorAll(s);

  $$('[data-emblem3d]').forEach((el) => (el.innerHTML = NG.emblem3d(el.dataset.emblem3d)));
  $$('[data-emblem]').forEach((el) => (el.innerHTML = NG.emblem(el.dataset.emblem)));
  $$('[data-icon]').forEach((el) => (el.innerHTML = NG.icon(el.dataset.icon)));
  $$('[data-portrait]').forEach((el) => (el.innerHTML = NG.portrait(el.dataset.portrait, NG.color('tint'), 'guard')));
  $$('[data-scene]').forEach((el) => el.insertAdjacentHTML('afterbegin', NG.scene(el.dataset.scene, el.dataset.color || NG.color('tint'), 'home')));
  NG.battalionGrid(document.querySelector('[data-battalions]'));

  const cv = document.querySelector('.hero__sky');
  const ctx = cv.getContext('2d');
  const gold = document.documentElement.dataset.palette === 'yellow';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, ridges, embers, pods = [], flashes = [], nextPod = 0.6, last = 0, running = false, mx = 0, sx = 0;

  const rand = (a, b) => a + Math.random() * (b - a);
  const newEmber = (any) => ({ x: rand(0, w), y: any ? rand(0, h) : h + 10, r: rand(0.6, 2.4), v: rand(10, 46), p: rand(0, 6.3) });

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ridges = [[0.72, 0.16, 110, '#121315', 10], [0.84, 0.12, 70, '#0b0c0d', 22], [0.94, 0.07, 46, '#060607', 40]].map(([y, amp, step, fill, depth]) => {
      const pts = [];
      for (let x = -80; x < w + 160; x += step * rand(0.4, 1.2)) pts.push([x, h * (y - Math.random() * amp)]);
      return { pts, fill, depth };
    });
    embers = Array.from({ length: Math.min(90, w / 14) | 0 }, () => newEmber(true));
    if (calm || !running) draw(0);
  }

  function draw(dt) {
    ctx.fillStyle = '#08090a';
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.92, 0, w * 0.5, h * 0.92, Math.max(w, h) * 0.62);
    glow.addColorStop(0, gold ? 'rgba(255,190,40,.26)' : 'rgba(0,110,205,.55)');
    glow.addColorStop(0.5, gold ? 'rgba(160,110,20,.08)' : 'rgba(0,80,160,.2)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    sx += (mx - sx) * 0.05;

    // Планета за горизонтом
    ctx.beginPath();
    ctx.arc(w * 0.86 - sx * 6, h * 0.24, Math.min(w, h) * 0.17, 0, 7);
    const disc = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.42);
    disc.addColorStop(0, '#08090a');
    disc.addColorStop(1, gold ? '#211d12' : '#0c2440');
    ctx.fillStyle = disc;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.86 - sx * 6, h * 0.24, Math.min(w, h) * 0.17, 0.5, 2.6);
    ctx.strokeStyle = gold ? 'rgba(255,208,43,.35)' : 'rgba(98,178,247,.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Десантные капсулы и вспышки от посадки
    pods = pods.filter((p) => {
      p.t += dt / p.d;
      const x = p.x + p.dx * p.t, y = -60 + (p.ground + 60) * p.t;
      const tx = x - p.dx * 0.24, ty = y - (p.ground + 60) * 0.24;
      const g = ctx.createLinearGradient(x, y, tx, ty);
      g.addColorStop(0, 'rgba(255,224,130,.95)');
      g.addColorStop(1, 'rgba(255,170,30,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = p.s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      if (p.t >= 1) flashes.push({ x, y, t: 0, s: p.s });
      return p.t < 1;
    });
    flashes = flashes.filter((f) => {
      f.t += dt / 0.9;
      const r = 26 * f.s * (0.5 + f.t), a = Math.max(0, 1 - f.t);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r * 2);
      g.addColorStop(0, `rgba(255,232,160,${a})`);
      g.addColorStop(0.3, `rgba(255,170,30,${a * 0.5})`);
      g.addColorStop(1, 'rgba(255,150,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(f.x - r * 2, f.y - r * 2, r * 4, r * 4);
      return f.t < 1;
    });

    for (const r of ridges) {
      ctx.fillStyle = r.fill;
      ctx.beginPath();
      ctx.moveTo(-100, h);
      for (const [x, y] of r.pts) ctx.lineTo(x - sx * r.depth, y);
      ctx.lineTo(w + 100, h);
      ctx.fill();
    }

    ctx.fillStyle = NG.color('signal');
    embers.forEach((e, i) => {
      e.y -= e.v * dt;
      e.p += dt;
      if (e.y < -10) embers[i] = newEmber();
      ctx.globalAlpha = (0.25 + 0.35 * Math.abs(Math.sin(e.p))) * Math.min(1, e.y / (h * 0.5) + 0.15);
      ctx.fillRect(e.x + Math.sin(e.p) * 14 - sx * 18, e.y, e.r, e.r);
    });
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    nextPod -= dt;
    if (nextPod <= 0) {
      nextPod = rand(0.7, 2.4);
      pods.push({ x: rand(w * 0.05, w), dx: rand(-260, -120), ground: h * rand(0.68, 0.8), t: 0, d: rand(0.9, 1.6), s: rand(1.4, 3.2) });
    }
    draw(dt);
    requestAnimationFrame(tick);
  }

  resize();
  new ResizeObserver(resize).observe(cv);
  if (calm) return;
  new IntersectionObserver(([e]) => {
    const was = running;
    running = e.isIntersecting;
    if (running && !was) {
      last = performance.now();
      requestAnimationFrame(tick);
    }
  }).observe(cv);
  addEventListener('pointermove', (e) => (mx = e.clientX / innerWidth - 0.5), { passive: true });
})();
