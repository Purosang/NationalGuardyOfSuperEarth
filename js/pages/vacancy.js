// Страница вакансии: собирается из данных по ?id=...
(function () {
  const NG = window.NG;
  const main = document.getElementById('main');
  const v = NG.vacancy(NG.param('id'));
  if (!v) {
    NG.notFound(main, 'Такой вакансии нет', 'vacancies.html', 'Все вакансии');
    return;
  }
  document.title = `${v.title}. Национальная гвардия Супер Земли`;

  const cat = NG.categories[v.cat];
  const block = (title, rows) => `<section class="box hud panel" data-reveal><h2>${title}</h2><ul>${rows}</ul></section>`;
  const iconRows = (keys, dict) => keys.map((k) => `<li>${NG.icon(dict[k].icon)}${dict[k].name}</li>`).join('');
  const bullets = (title, items) =>
    `<section class="box box--text hud panel" data-reveal><h2>${title}</h2><ul class="bullets">${items.map((t) => `<li>${t}</li>`).join('')}</ul></section>`;
  const others = NG.vacancies.filter((x) => x !== v);
  const similar = [...others.filter((x) => x.cat === v.cat), ...others.filter((x) => x.cat !== v.cat)].slice(0, 3);
  const ticker = '<span>Открыта вакансия</span>'.repeat(8);

  main.innerHTML = `
    <header class="vac-hero">
      <div class="vac-hero__art">${NG.trooper(NG.color('signal'))}</div>
      <div class="wrap">
        <nav class="crumbs" aria-label="Путь по сайту"><ol><li><a href="index.html">Главная</a></li><li><a href="vacancies.html">Вакансии</a></li><li aria-current="page">${v.title}</li></ol></nav>
        <h1>${v.title}</h1>
        <p>${v.short}</p>
      </div>
    </header>

    <div class="wrap vac-body">
      <div class="vac-body__main">
        <section class="box box--text hud panel" data-reveal><h2>Описание</h2>${v.about.map((p) => `<p>${p}</p>`).join('')}</section>
        <div class="vac-body__pair">
          ${block('Открыта в бригадах', v.bats.map((id) => {
            const b = NG.battalion(id);
            const u = NG.unit(v.unit);
            const mine = u && u.host === id ? `</li><li><a href="battalion.html?id=${u.id}"><span style="color:${u.color}">${NG.emblem(u.id)}</span>${u.kind} «${u.name}»</a>` : '';
            return `<li><a href="battalion.html?id=${id}"><span style="color:${b.color}">${NG.emblem(id)}</span>${b.name}</a>${mine}</li>`;
          }).join(''))}
          <div class="vac-body__stack">
            ${block('Доступно для граждан', iconRows(v.citizens, NG.citizens))}
            ${block('Доступно для званий', iconRows(v.ranks, NG.ranks))}
          </div>
        </div>
        ${bullets('Требования', v.req)}
        ${bullets('Обязанности', v.duties)}
        ${bullets('Что вы получите', v.perks)}
      </div>

      <aside class="vac-side" aria-label="Коротко о вакансии">
        <div class="ticker"><span class="sr-only">Открыта вакансия</span><div aria-hidden="true">${ticker}${ticker}</div></div>
        <div class="vac-side__card hud panel">
          <p>${NG.icon(cat.icon)}${cat.name}</p>
          <p>${NG.icon(v.subIcon)}${v.sub}</p>
          <div class="vac-side__title"><small>Вакансия</small><strong>${v.title}</strong></div>
          <span class="plate">${v.contract}</span>
          <div class="vac-side__pay"><small>Оплата</small><span>${v.pay}${/\d/.test(v.pay) ? ' <em>кредитов свободы</em>' : ''}</span></div>
        </div>
        <a class="btn btn--wide" href="enlist.html">Вступить</a>
      </aside>
    </div>

    <section class="wrap vac-more">
      <div class="sec-head" data-reveal><h2>Другие вакансии</h2></div>
      <ul class="vac-grid">${similar.map(NG.vacancyCard).join('')}</ul>
    </section>`;
})();
