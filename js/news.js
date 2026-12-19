// Новости батальонов: плашки-сводки, бегущая строка и блок карточек
(function () {
  const NG = window.NG;
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const stamp = (d) => {
    const [day, month, year] = d.split(' ');
    return +year * 400 + MONTHS.indexOf(month) * 32 + +day;
  };

  NG.news = NG.battalions
    .flatMap((b) => b.news.map(([title, date, text], i) => ({ b, title, date, text, i })))
    .sort((x, y) => stamp(y.date) - stamp(x.date));
  const link = (n) => `battalion.html?id=${n.b.id}#news`;

  NG.newsCard = (n, i, withName) => `
    <li data-reveal style="--i:${i}${withName ? `;--accent:${n.b.color}` : ''}">
      <div class="news__pic">${NG.scene(n.b.scene, n.b.color, n.b.id + 'n' + n.i)}</div>
      ${withName ? `<a class="news__from" href="${link(n)}">${NG.emblem(n.b.id)}${n.b.name}</a>` : ''}
      <time>${n.date}</time><h3>${n.title}</h3><p>${n.text}</p>
    </li>`;

  // Бегущая строка
  document.querySelectorAll('[data-newsline]').forEach((el) => {
    const items = NG.news
      .slice(0, 10)
      .map((n) => `<li style="--accent:${n.b.color}"><a href="${link(n)}">${NG.emblem(n.b.id)}${n.title}</a></li>`)
      .join('');
    el.className = 'newsline';
    el.setAttribute('aria-label', 'Сводка новостей');
    el.innerHTML = `<strong>Сводка</strong><div class="newsline__view"><div class="newsline__run"><ul>${items}</ul><ul aria-hidden="true" inert>${items}</ul></div></div>`;
  });

  // Карточки на главной: по одной самой свежей от трёх разных батальонов
  document.querySelectorAll('[data-newscards]').forEach((el) => {
    const seen = new Set();
    const fresh = NG.news.filter((n) => !seen.has(n.b.id) && seen.add(n.b.id)).slice(3, 6);
    el.innerHTML = fresh.map((n, i) => NG.newsCard(n, i, true)).join('');
  });

  // Плашки, которые сами сменяют новости. Под курсором и в фокусе останавливаются.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PERIOD = 7000;
  document.querySelectorAll('[data-dispatch]').forEach((el, k, all) => {
    const queue = NG.news.filter((_, i) => i % all.length === k);
    let at = 0;
    const paint = () => {
      const n = queue[at];
      el.href = link(n);
      el.style.setProperty('--accent', n.b.color);
      el.innerHTML = `<span class="dispatch__pic">${NG.scene(n.b.scene, n.b.color, n.b.id + 'n' + n.i)}</span><span class="dispatch__text"><small><b>${n.b.name}</b> ${n.date}</small><strong>${n.title}</strong></span><i class="dispatch__bar"></i>`;
    };
    el.style.setProperty('--period', PERIOD + 'ms');
    paint();
    if (calm) return;
    el.addEventListener('animationend', (e) => {
      if (!e.target.classList.contains('dispatch__bar')) return;
      el.classList.add('swap');
      setTimeout(() => {
        at = (at + 1) % queue.length;
        paint();
        el.classList.remove('swap');
      }, 320);
    });
  });
})();
