// Блоки, которые встречаются на нескольких страницах
(function () {
  const NG = window.NG;

  NG.battalionCell = (b, i) => `
    <li class="bat-cell${b.lead ? ' bat-cell--lead' : ''}" style="--accent:${b.color};--i:${b.lead ? 0 : i < 2 ? 1 : (i + 1) % 3}" data-reveal="fade">
      <a href="battalion.html?id=${b.id}">
        <span class="bat-cell__emb">${NG.emblem(b.id)}</span>
        <strong>${b.name}</strong>
        <span class="bat-cell__text">${b.short}</span>
        <span class="bat-cell__num">${b.num}</span>
      </a>
    </li>`;

  NG.battalionGrid = (el) => {
    el.innerHTML = NG.battalions.map(NG.battalionCell).join('');
  };

  const iconRow = (keys, dict) =>
    keys.map((k) => `<span title="${dict[k].name}">${NG.icon(dict[k].icon)}</span>`).join('');

  NG.vacancyCard = (v, i) => {
    const cat = NG.categories[v.cat];
    return `
    <li class="vac-card hud panel" data-cat="${v.cat}" data-reveal style="--i:${i % 3}">
      <a href="vacancy.html?id=${v.id}">
        <span class="vac-card__cat">${NG.icon(cat.icon)}${cat.name}</span>
        <h3>${v.title}</h3>
        <span class="vac-card__sub">${NG.icon(v.subIcon)}${v.sub}</span>
        <span class="vac-card__icons" aria-hidden="true">${iconRow(v.citizens, NG.citizens)}<i></i>${iconRow(v.ranks, NG.ranks)}</span>
        <span class="plate">${v.contract}</span>
        <p>${v.short}</p>
        <span class="vac-card__more">Детали${NG.icon('arrow')}</span>
      </a>
    </li>`;
  };

  NG.param = (name) => new URLSearchParams(location.search).get(name);

  NG.notFound = (el, title, href, label) => {
    el.innerHTML = `<div class="wrap missing"><h1 class="page-title">${title}</h1><p class="lead">Либо ссылка устарела, либо вам ещё рано это знать.</p><a class="btn" href="${href}">${label}</a></div>`;
  };
})();
