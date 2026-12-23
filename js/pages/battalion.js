// Страница бригады: собирается из данных по ?id=...
(function () {
  const NG = window.NG;
  const main = document.getElementById('main');
  const asked = NG.unit(NG.param('id')); // адрес части внутри бригады открывает её бригаду
  const b = NG.battalion(asked ? asked.host : NG.param('id'));
  if (!b) {
    NG.notFound(main, 'Такой бригады нет', 'battalions.html', 'Все бригады');
    return;
  }

  document.title = `${b.name}. Национальная гвардия Супер Земли`;
  document.body.style.setProperty('--accent', b.color);

  const list = NG.battalions;
  const at = list.indexOf(b);
  const prev = list[(at + list.length - 1) % list.length];
  const next = list[(at + 1) % list.length];
  const jobs = NG.vacancies.filter((v) => v.bats.includes(b.id));
  const c = b.commander;
  const units = NG.units.filter((u) => u.host === b.id);

  const SECTIONS = [
    ['about', 'О бригаде'],
    ['symbols', 'Символика'],
    ['history', 'Боевой путь'],
    ['honors', 'Награды и память'],
    ['commander', 'Командир'],
    ['structure', 'Структура'],
    ['vacancies', 'Вакансии'],
    ['news', 'Новости'],
  ];
  const section = (id, body) =>
    `<section id="${id}" class="bat-sec"><div class="sec-head" data-reveal><h2>${SECTIONS.find((s) => s[0] === id)[1]}</h2></div>${body}</section>`;
  const KIND = [[/медицин/i, 'heart'], [/связи|радио/i, 'radio'], [/снабжен|подвоз/i, 'pot'], [/ремонт/i, 'wrench'], [/сап[ёе]р|подрыв/i, 'bridge'], [/танк|самоход|вездеход/i, 'gear'], [/артиллер|орбитальный|гаубич|огневой/i, 'shell'], [/зенит|ракет|дрон/i, 'flak'], [/развед|снайпер|наблюд|оптич|прожектор|навед/i, 'eye'], [/капсул|десант/i, 'capsule'], [/челнок|космос/i, 'ship'], [/абордаж|досмотр/i, 'hook'], [/лыж|горн|ледокол|выживан/i, 'snow'], [/пещер|нор$|биолог|химич/i, 'bug'], [/охран/i, 'shield']];
  const group = (title, items) => `
    <h3 class="units__title" data-reveal>${title}</h3>
    <ul class="units">${items.map((t, i) => `<li data-reveal style="--i:${i % 2}">${NG.icon((KIND.find(([re]) => re.test(t)) || [0, 'target'])[1])}<span>${t}</span></li>`).join('')}</ul>`;
  // Часть со своим именем: герб, командир и сложенный боевой путь
  const unitCard = (u) => `
    <article class="unit hud panel" id="unit-${u.id}" style="--accent:${u.color}" data-reveal>
      <header class="unit__head">${NG.emblem(u.id)}<div><small>${u.kind}</small><h3>${u.name}</h3><em>${u.motto}</em></div></header>
      <div class="unit__body">
        <div class="unit__pic">${NG.portrait(u.commander.look, u.color, u.id)}</div>
        <div>
          ${u.about.slice(0, 2).map((p) => `<p>${p}</p>`).join('')}
          <p class="unit__boss"><small>Командир, ${u.commander.rank.toLowerCase()}</small><strong>${u.commander.name}</strong></p>
          <p>${u.commander.bio[0]}</p>
        </div>
      </div>
      <details><summary>Боевой путь</summary><ol>${u.history.map(([, date, place, title, , text]) => `<li><strong>${title}</strong><small>${date}. ${place}</small><p>${text}</p></li>`).join('')}</ol></details>
      <details><summary>Награды и память</summary><ol>${u.honors.map(([t, text]) => `<li><strong>${t}</strong><p>${text}</p></li>`).join('')}</ol></details>
    </article>`;
  const symbol = (art, label, i, style) =>
    `<li data-reveal style="--i:${i}"><div class="symbol hud panel" style="${style || ''}">${art}</div>${label}</li>`;

  // Одна эпоха боевого пути. Если части тогда ещё не было, эпоха пропускается
  const TONE = { Поражение: 'lost', Потери: 'lost', Отход: 'lost', Победа: 'won', Удержали: 'won' };
  const era = (key) => {
    const rows = b.history.filter((h) => h[0] === key);
    if (!rows.length) return '';
    const [name, years] = NG.eras[key];
    return `<h3 class="era" data-reveal>${name}<small>${years}</small></h3><ol class="history">${rows
      .map(([, date, place, title, end, text]) => `<li data-reveal><div><h4>${title}</h4><span>${date}</span><span>${place}</span><b class="${TONE[end] || ''}">${end}</b></div><p>${text}</p></li>`)
      .join('')}</ol>`;
  };

  // Две ленты картинок, которые едут навстречу друг другу
  const KINDS = [b.scene, 'night', b.scene, 'drop', b.scene, 'convoy', 'shells'];
  const reel = (row) => {
    const tiles = KINDS.map((k, i) => `<img src="${NG.sceneUrl(k, b.color, b.id + row + i)}" alt="" width="320" height="180" decoding="async">`).join('');
    return `<div class="reel__row" data-parallax="x" data-speed="${row ? 160 : -160}"><div class="reel__run">${tiles}${tiles}</div></div>`;
  };

  main.innerHTML = `
    <header class="bat-hero">
      <div class="bat-hero__bg" data-parallax="y" data-speed="-90">${NG.scene(b.scene, b.color, b.id)}</div>
      <div class="bat-hero__ghost" aria-hidden="true">${NG.emblem(b.id)}</div>
      <div class="wrap">
        <nav class="crumbs" aria-label="Путь по сайту"><ol><li><a href="index.html">Главная</a></li><li><a href="battalions.html">Бригады</a></li><li aria-current="page">${b.name}</li></ol></nav>
        <div class="bat-hero__in">
          <div class="bat-hero__main">
            <div class="bat-hero__emb">${NG.emblem(b.id)}</div>
            <h1>${b.name}</h1>
            <p>${b.full}</p>
          </div>
          <dl class="bat-card hud panel">
            <div class="bat-card__row"><dt>Номер части</dt><dd class="bat-card__num">${b.num}</dd></div>
            <div><dt>Командир</dt><dd class="bat-card__name">${c.name}</dd></div>
            <div><dt>Подчинение</dt><dd><ol class="bat-card__tree">${b.lead ? `<li style="color:var(--title)">${NG.icon('star')}<span>Президент Супер Земли</span></li>` : `<li style="color:var(--tint)">${NG.emblem('guard')}<span>Национальная гвардия</span></li>`}<li>${NG.emblem(b.id)}<span>${b.name}</span></li></ol></dd></div>
            <div><dt>Девиз</dt><dd>${b.motto}</dd></div>
          </dl>
        </div>
      </div>
    </header>

    <div class="reel" aria-hidden="true">${reel(0)}${reel(1)}</div>

    <div class="wrap bat-body">
      <div class="bat-body__main">
        ${section('about', b.about.map((p, i) => `<p class="${i ? '' : 'bat-first'}" data-reveal>${p}</p>`).join(''))}

        ${section('symbols', `<ul class="symbols">
          ${symbol(NG.emblem(b.id), 'Парадный шеврон', 0)}
          ${symbol(NG.emblem(b.id, '', true), 'Полевой шеврон', 1, `color:${b.field};--emb-bg:#1d1f1e`)}
          ${NG.cloth ? symbol(NG.cloth(b, 'gonfalon'), 'Хоругвь', 2) + symbol(NG.cloth(b, 'flag'), 'Флаг', 3) : ''}
        </ul>`)}

        ${section('history', `${[1, 0, 2].map(era).join('')}
          <p class="history__note">Войны, планеты и исход сражений взяты из вселенной Helldivers. Бригады, люди и их участие вымышлены.${b.lead ? '' : ' До осени 2185 года бригада была батальоном: после битвы за Супер Землю гвардию расширили.'}</p>`)}

        ${section('honors', `<ul class="honors">${b.honors.map(([t, text], i) => `<li class="hud panel" data-reveal style="--i:${i}">${NG.icon('star')}<h3>${t}</h3><p>${text}</p></li>`).join('')}</ul>`)}

        ${section('commander', `<div class="boss">
          <div class="boss__pic hud" data-reveal="left">${NG.portrait(c.look, b.color, b.id)}</div>
          <div data-reveal><h3>${c.name}</h3><span class="boss__rank">${c.rank}</span>${c.bio.map((p) => `<p>${p}</p>`).join('')}${
            NG.leaders[b.id] ? `<div class="boss__links"><a class="btn" href="general.html?id=${b.id}">Путь командира</a><a class="btn btn--ghost" href="general.html?id=${b.id}#medals">Награды</a></div>` : ''
          }</div>
        </div>`)}

        ${section('structure', `
          ${group('Боевые подразделения', b.structure.combat)}
          ${group('Обеспечение', b.structure.support)}
          ${units.map(unitCard).join('')}`)}

        ${section('vacancies', `<ul class="vac-grid vac-grid--two">${jobs.map(NG.vacancyCard).join('')}</ul>`)}

        ${section('news', `<ul class="news">${NG.news.filter((n) => n.b === b).map((n, i) => NG.newsCard(n, i)).join('')}</ul>`)}
      </div>

      <nav class="toc panel" aria-label="Разделы страницы">
        <strong>Разделы</strong>
        <ol>${SECTIONS.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('')}</ol>
      </nav>
    </div>

    <nav class="bat-next" aria-label="Другие бригады">
      <a href="battalion.html?id=${prev.id}" style="--accent:${prev.color}"><span class="bat-next__emb">${NG.emblem(prev.id)}</span><span><small>Предыдущая</small>${prev.name}</span></a>
      <a href="battalion.html?id=${next.id}" style="--accent:${next.color}"><span><small>Следующая</small>${next.name}</span><span class="bat-next__emb">${NG.emblem(next.id)}</span></a>
    </nav>`;

  // Активный пункт меню «Разделы»
  const toc = main.querySelector('.toc');
  const links = [...toc.querySelectorAll('a')];
  const secs = SECTIONS.map(([id]) => document.getElementById(id));
  let current = -1;
  function mark() {
    let i = 0;
    secs.forEach((s, n) => {
      if (s.getBoundingClientRect().top < innerHeight * 0.4) i = n;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
    if (i === current) return;
    current = i;
    links.forEach((a, n) => (n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (innerWidth <= 1100) toc.scrollTo({ left: links[i].offsetLeft - 20, behavior: 'smooth' });
  }
  addEventListener('scroll', mark, { passive: true });
  mark();
  if (asked) document.getElementById('unit-' + asked.id).scrollIntoView();
  else if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
})();
