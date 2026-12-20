// Общие части страниц: колонка, меню, кнопки, подвал, диалоги
(function () {
  const NG = window.NG;
  const page = document.body.dataset.page;

  const LINKS = [
    ['index.html', 'Главная', 'home'],
    ['general.html', 'Командующий', 'general'],
    ['battalions.html', 'Батальоны', 'battalions'],
    ['vacancies.html', 'Вакансии', 'vacancies'],
    ['enlist.html', 'Вступить', 'enlist'],
  ];

  const html = (s) => {
    const t = document.createElement('template');
    t.innerHTML = s.trim();
    return t.content;
  };

  document.body.prepend(
    html(`
    <a class="skip" href="#main">К содержанию</a>
    <header class="rail">
      <a class="rail__logo" href="index.html" aria-label="Национальная гвардия, на главную">${NG.emblem('guard')}</a>
      <button class="rail__menu square square--main" type="button" data-menu-open aria-label="Открыть меню">${NG.icon('menu')}</button>
      <button class="rail__lang square square--dark hud" type="button" data-lang aria-label="Язык: русский">RU</button>
    </header>
    ${page === 'enlist' ? '' : '<a class="fab-join btn" href="enlist.html">Вступить</a>'}
    <dialog class="menu" aria-label="Меню">
      <div class="menu__in">
        <button class="menu__close square square--main" type="button" data-menu-close aria-label="Закрыть меню">${NG.icon('close')}</button>
        <div class="menu__emb">${NG.emblem('guard')}</div>
        <nav class="menu__list" aria-label="Разделы сайта">
          ${LINKS.map(([h, t, p]) => `<a href="${h}"${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
        </nav>
        <p class="menu__note">Вы вправе выбрать любой раздел. Министерство Правды уже знает какой.</p>
      </div>
    </dialog>`)
  );

  document.body.append(
    html(`
    <button class="fab-discord square square--dark hud" type="button" data-discord aria-label="Discord">${NG.icon('chat')}</button>
    <div class="toast" role="status"></div>
    <dialog class="dialog hud" id="dlg-discord" aria-labelledby="dlg-d">
      <h2 id="dlg-d">Канал ещё разворачивают</h2>
      <p>Ссылки пока нет: связисты тянут кабель через три сектора. Это кнопка-заглушка фан-сайта, она никуда не ведёт и ничего не отправляет.</p>
      <form method="dialog"><button class="btn">Понятно</button></form>
    </dialog>
    <dialog class="dialog hud" id="dlg-policy" aria-labelledby="dlg-p">
      <h2 id="dlg-p">Политика данных</h2>
      <p>Сайт не спрашивает имя, возраст и почту. Ответы анкеты живут только на открытой странице и исчезают, когда вы её закрываете.</p>
      <p>До закрытия вкладки браузер помнит две мелочи: громкость и место в гимне, а также выбранную палитру.</p>
      <p>Шрифты загружаются с серверов Google Fonts, поэтому Google видит обычный сетевой запрос вашего браузера.</p>
      <form method="dialog"><button class="btn">Одобряю</button></form>
    </dialog>`)
  );

  const footer = document.querySelector('.footer');
  if (footer) {
    const contact = (ico, label, text) =>
      `<li class="contact hud">${NG.icon(ico)}<span><small>${label}</small>${text}</span></li>`;
    const social = (ico, label) =>
      `<button class="square square--dark hud" type="button" data-discord aria-label="${label}">${NG.icon(ico)}</button>`;
    footer.innerHTML = `
      <div class="wrap">
        <div class="footer__grid">
          <div class="footer__brand">${NG.emblem('guard')}<strong>Национальная гвардия Супер Земли</strong></div>
          <ul class="footer__contacts">
            ${contact('pin', 'Призывной пункт', 'Проспект Единогласия, 1, Супер Земля')}
            ${contact('radio', 'Связь', 'Частота 104,7. Говорите громко и одобрительно')}
            ${contact('clock', 'Часы приёма', 'Круглосуточно. Враг не берёт выходных')}
          </ul>
          <div class="footer__social">
            ${social('chat', 'Discord')}${social('tv', 'Видеоканал')}${social('horn', 'Рупор')}${social('news', 'Сводки')}
          </div>
        </div>
        <div class="footer__end">
          <p class="footer__fan">Фан-проект, не связан с Arrowhead Game Studios и Sony</p>
          <p>© 2026 Все батальоны, имена и тексты вымышлены</p>
          <button class="footer__policy" type="button" data-policy>Политика данных</button>
        </div>
      </div>`;
  }

  const menu = document.querySelector('.menu');
  const toast = document.querySelector('.toast');
  const langLines = [
    'Других одобренных языков не обнаружено.',
    'Запрос на другой язык передан в Министерство Правды.',
    'Министерство Правды благодарит вас за любовь к русскому.',
  ];
  let langN = 0;
  let toastTimer;

  NG.toast = function (text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3600);
  };

  document.addEventListener('click', (e) => {
    const hit = (sel) => e.target.closest(sel);
    if (hit('[data-menu-open]')) menu.showModal();
    else if (hit('[data-menu-close]')) menu.close();
    else if (hit('[data-lang]')) NG.toast(langLines[langN++ % langLines.length]);
    else if (hit('[data-discord]')) document.getElementById('dlg-discord').showModal();
    else if (hit('[data-policy]')) document.getElementById('dlg-policy').showModal();
  });
})();
