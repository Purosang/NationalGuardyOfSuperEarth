// Страница командующего гвардией, с ?id=... командира подразделения: путь и вкладка с медалями, которые качаются, крутятся и звенят
(function () {
  const NG = window.NG;
  const main = document.getElementById('main');
  const id = NG.param('id') || 'guard';
  const g = Object.hasOwn(NG.leaders, id) && NG.leaders[id];
  if (!g) {
    NG.notFound(main, 'Такого командира нет', 'general.html', 'Командующий гвардией');
    return;
  }
  const unit = NG.battalion(id);
  const color = unit ? unit.color : NG.color('tint');
  if (unit) {
    document.title = `${g.name}. Национальная гвардия Супер Земли`;
    main.style.cssText = `--tint:${color};--accent:${color}`;
    document.querySelectorAll('.menu__list [aria-current]').forEach((a) => a.removeAttribute('aria-current'));
  }
  const crumbs = unit
    ? `<li><a href="battalions.html">Батальоны</a></li><li><a href="battalion.html?id=${id}">${unit.name}</a></li><li aria-current="page">Командир</li>`
    : '<li aria-current="page">Командующий</li>';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const glide = calm ? 'auto' : 'smooth';

  const chapter = ([name, years, rows]) =>
    `<h2 class="era" data-reveal>${name}<small>${years}</small></h2><ol class="history">${rows
      .map(([date, place, rank, title, text]) => `<li data-reveal><div><h3>${title}</h3><span>${date}</span><span>${place}</span><b class="won">${rank}</b></div><p>${text}</p></li>`)
      .join('')}</ol>`;
  const hang = (m, i) =>
    `<button class="hang" type="button" data-i="${i}" aria-pressed="false"><span class="hang__swing">${NG.ribbon(m.ribbon)}${NG.medalFront(m)}</span><span class="hang__name">${m.name}</span></button>`;

  main.innerHTML = `
    <header class="gen-hero">
      <div class="gen-hero__bg" data-parallax="y" data-speed="-90">${NG.scene(unit ? unit.scene : 'convoy', color, 'general')}</div>
      <div class="wrap">
        <nav class="crumbs" aria-label="Путь по сайту"><ol><li><a href="index.html">Главная</a></li>${crumbs}</ol></nav>
        <div class="gen-hero__in">
          <div class="gen-hero__text">
            <h1>${g.name}</h1>
            <p>${g.rank}</p>
            <div class="bars-row" role="group" aria-label="Орденские планки">${g.medals
              .map((m, i) => `<button type="button" data-bar="${i}" aria-label="${m.name}" title="${m.name}">${NG.ribbonBar(m.ribbon)}</button>`)
              .join('')}</div>
          </div>
          <div class="gen-hero__pic hud">${NG.portrait(g.look, color, id)}</div>
        </div>
      </div>
    </header>

    <div class="wrap gen-body">
      <div class="tabs" role="tablist" aria-label="Разделы о командире">
        <button type="button" role="tab" id="tab-path" aria-controls="path">Путь</button>
        <button type="button" role="tab" id="tab-medals" aria-controls="honours">Почести <b>${g.medals.length}</b></button>
      </div>

      <section id="path" role="tabpanel" aria-labelledby="tab-path">
        ${g.path.map(chapter).join('')}
        <p class="history__note">Войны, планеты и исход сражений взяты из вселенной Helldivers. ${g.note}</p>
      </section>

      <section id="honours" role="tabpanel" aria-labelledby="tab-medals" hidden>
        <p class="lead">Проведите по медалям, и они закачаются. Нажмите на любую, чтобы снять её с планшета, раскрутить и прочитать оборот.</p>
        <div class="cabinet">
          <div class="board hud panel" role="group" aria-label="Медали">
            ${g.medals.map(hang).join('')}
            <button class="hang hang--empty" type="button" data-empty><span class="hang__swing">${NG.ribbon(['#1c1e22', '#2a2d32', '#1c1e22'])}<svg class="md" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="none" stroke="#5a5e66" stroke-width="3" stroke-dasharray="10 12"/></svg></span><span class="hang__name">${g.empty[0]}</span></button>
          </div>
          <div class="stand hud panel">
            <div class="stand__view" tabindex="0" role="img" aria-describedby="stand-tip">
              <div class="stand__rib"></div>
              <div class="stand__tilt"><div class="stand__spin"></div></div>
            </div>
            <div class="stand__tools">
              <button type="button" class="btn btn--ghost" data-flip>Перевернуть</button>
              <button type="button" class="square square--dark hud" data-sound aria-pressed="true" aria-label="Звон медалей">${NG.icon('horn')}</button>
            </div>
            <p class="stand__tip" id="stand-tip">Потяните медаль в сторону, чтобы раскрутить</p>
            <div class="stand__text" aria-live="polite"></div>
          </div>
        </div>
      </section>
    </div>`;

  /* ---------- Вкладки ---------- */
  const tabs = [...main.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const bar = main.querySelector('.tabs');
  function tab(n, focus) {
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', i === n);
      t.tabIndex = i === n ? 0 : -1;
      panels[i].hidden = i !== n;
    });
    if (focus) tabs[n].focus();
    if (n) ask();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => tab(i));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      tab(1 - i, true);
    });
  });

  /* ---------- Звон: у каждого металла свой ---------- */
  const TONE = { gold: 1180, silver: 1480, bronze: 880, iron: 420, tin: 640 };
  let sound = true, ctx;
  function ring(metal, v) {
    if (!sound) return;
    try {
      ctx = ctx || new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime, dull = metal === 'iron' || metal === 'tin';
      [1, 2.76, 5.4].forEach((k, i) => {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.frequency.value = TONE[metal] * k * (0.985 + Math.random() * 0.03);
        a.gain.setValueAtTime((v * 0.09) / (i + 1), t);
        a.gain.exponentialRampToValueAtTime(0.0001, t + (dull ? 0.22 : 1.1) / (i + 1));
        o.connect(a).connect(ctx.destination);
        o.start(t);
        o.stop(t + 1.2);
      });
    } catch {}
  }
  main.querySelector('[data-sound]').addEventListener('click', (e) => {
    sound = !sound;
    e.currentTarget.setAttribute('aria-pressed', sound);
    ring('silver', 1);
  });

  /* ---------- Планшет: каждая медаль висит как маятник ---------- */
  const hangs = [...main.querySelectorAll('.hang')].map((el) => ({ el, swing: el.querySelector('.hang__swing'), a: 0, v: 0 }));
  hangs.forEach((h) => {
    h.el.addEventListener('pointermove', (e) => {
      if (calm) return;
      h.v = clamp(h.v + e.movementX * 4, -150, 150);
      ask();
    });
  });
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const d = scrollY - lastY;
    lastY = scrollY;
    if (calm || panels[1].hidden) return;
    hangs.forEach((h, i) => (h.v = clamp(h.v + d * (i % 2 ? 0.3 : -0.3), -60, 60)));
    ask();
  }, { passive: true });

  /* ---------- Стенд: одна медаль крупно, в объёме ---------- */
  const view = main.querySelector('.stand__view');
  const spin = main.querySelector('.stand__spin');
  const tilt = main.querySelector('.stand__tilt');
  const rib = main.querySelector('.stand__rib');
  const text = main.querySelector('.stand__text');
  let now = -1; // какая медаль на стенде
  let rot = 0, vel = 0, goal = 0; // угол, скорость и сторона, к которой медаль вернётся
  let drag = null, look = { x: 0, y: 0 }, nod = 0, turned = 0, warned = false;

  function sparks(n) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      const a = Math.random() * 6.28, r = 110 + Math.random() * 120;
      s.className = 'spark';
      s.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--t:${0.5 + Math.random() * 0.6}s`;
      s.addEventListener('animationend', () => s.remove());
      tilt.append(s);
    }
  }
  function pick(i, loud) {
    const m = g.medals[i];
    hangs.forEach((h, n) => {
      h.el.classList.toggle('is-on', n === i);
      if (g.medals[n]) h.el.setAttribute('aria-pressed', n === i);
    });
    if (i !== now) {
      now = i;
      rib.innerHTML = NG.ribbon(m.ribbon);
      spin.innerHTML = NG.medalBack(m) + [-6, -4, -2, 0, 2, 4, 6].map((z) => NG.medalEdge(m, z)).join('') + NG.medalFront(m);
      view.setAttribute('aria-label', `${m.name}. ${m.live}. На обороте: ${m.back.filter(Boolean).join(' ')}`);
      text.innerHTML = `<h3>${m.name}</h3><span>${m.date}</span><p class="stand__what">${m.what}</p><p>${m.story}</p>`;
      goal = vel = turned = 0;
      rot = loud && !calm ? -360 : 0;
    }
    if (loud) {
      ring(m.metal, 1);
      sparks(m.metal === 'iron' ? 5 : 16);
    }
    ask();
  }
  function turn(by) {
    goal = Math.round(goal / 180) * 180 + by;
    vel = 0;
    if (calm) rot = goal;
    ring(g.medals[now].metal, 0.6);
    ask();
  }

  view.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, t: performance.now(), moved: 0 };
    view.setPointerCapture(e.pointerId);
    view.classList.add('is-held');
    vel = 0;
  });
  view.addEventListener('pointermove', (e) => {
    const b = view.getBoundingClientRect();
    look = { x: clamp((e.clientX - b.left) / b.width - 0.5, -0.5, 0.5), y: clamp((e.clientY - b.top) / b.height - 0.5, -0.5, 0.5) };
    if (drag) {
      const d = (e.clientX - drag.x) * 0.7, t = performance.now();
      drag.moved += Math.abs(d);
      turned += Math.abs(d);
      rot += d;
      vel = vel * 0.6 + (d / Math.max(8, t - drag.t)) * 400;
      drag.x = e.clientX;
      drag.t = t;
    }
    ask();
  });
  function release(e) {
    if (!drag) return;
    const tap = drag.moved < 4 && e.type === 'pointerup';
    if (performance.now() - drag.t > 120 || calm) vel = 0;
    drag = null;
    view.classList.remove('is-held');
    if (e.pointerType === 'touch') look = { x: 0, y: 0 };
    if (tap) return turn(180);
    vel = clamp(vel, -2600, 2600);
    if (Math.abs(vel) > 500) ring(g.medals[now].metal, 0.7);
    if (Math.abs(vel) > 1500) sparks(12);
    goal = Math.round(rot / 180) * 180;
    if (calm) rot = goal;
    ask();
  }
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', release);
  view.addEventListener('pointerleave', () => {
    if (!drag) look = { x: 0, y: 0 };
    ask();
  });
  view.addEventListener('keydown', (e) => {
    const by = { Enter: 180, ' ': 180, ArrowRight: 180, ArrowLeft: -180 }[e.key];
    if (!by) return;
    e.preventDefault();
    turn(by);
  });
  main.querySelector('[data-flip]').addEventListener('click', () => turn(180));

  main.querySelector('.board').addEventListener('click', (e) => {
    const el = e.target.closest('.hang');
    if (!el) return;
    if (!calm) hangs.find((h) => h.el === el).v += 110;
    if ('empty' in el.dataset) {
      NG.toast(g.empty[1]);
      return ask();
    }
    pick(+el.dataset.i, true);
    if (innerWidth <= 1000) view.parentElement.scrollIntoView({ block: 'start', behavior: glide });
  });
  main.querySelector('.bars-row').addEventListener('click', (e) => {
    const b = e.target.closest('[data-bar]');
    if (!b) return;
    tab(1);
    pick(+b.dataset.bar, true);
    (innerWidth <= 1000 ? view.parentElement : bar).scrollIntoView({ block: 'start', behavior: glide });
  });

  /* ---------- Кадр ---------- */
  let queued = false, last = 0;
  function ask() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(frame);
  }
  function frame(t) {
    queued = false;
    if (panels[1].hidden) return;
    const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
    last = t;
    let busy = false;

    for (const h of hangs) {
      h.v += (-46 * h.a - 2.1 * h.v) * dt;
      h.a = clamp(h.a + h.v * dt, -20, 20);
      if (Math.abs(h.a) + Math.abs(h.v) > 0.15) busy = true;
      else h.a = h.v = 0;
      h.swing.style.transform = `rotate(${h.a.toFixed(2)}deg)`;
      h.swing.style.setProperty('--gl', (h.a * 9).toFixed(1) + 'px');
    }

    if (!drag) {
      if (Math.abs(vel) > 90) {
        vel *= Math.exp(-dt * 1.6);
        rot += vel * dt;
        turned += Math.abs(vel * dt);
        goal = Math.round((rot + vel * 0.3) / 180) * 180;
        busy = true;
      } else {
        vel = 0;
        const to = goal + look.x * 44;
        rot += (to - rot) * (1 - Math.exp(-dt * 6));
        if (Math.abs(to - rot) > 0.1) busy = true;
      }
    }
    if (turned > 3600 && !warned) {
      warned = true;
      NG.toast('Десять оборотов. Штаб просит вернуть медаль, пока не улетела.');
    }
    const want = -look.y * 26;
    nod += (want - nod) * (1 - Math.exp(-dt * 8));
    if (Math.abs(want - nod) > 0.1) busy = true;
    tilt.style.transform = `rotateX(${nod.toFixed(2)}deg)`;
    spin.style.transform = `rotateY(${rot.toFixed(2)}deg)`;
    spin.style.setProperty('--gl', (Math.sin((rot * Math.PI) / 180) * 260).toFixed(1) + 'px');
    rib.style.transform = `rotate(${clamp(vel * 0.004, -5, 5).toFixed(2)}deg)`;
    if (busy) ask();
  }

  pick(0);
  tab(/medals$/.test(location.hash) ? 1 : 0);
})();
